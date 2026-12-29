#!/usr/bin/env node
/**
 * Refresh data/tables/perp_metrics.json and the Open Interest / 24h Volume metric cells
 * (plus quoted dates and totals) in data/tables/PERP_DEXES.md from PerpDexList venue pages.
 *   node scripts/refresh_perp_metrics.js [--dry] [--from-json]
 * DefiLlama's free API serves open interest but puts derivatives volume behind its Pro plan;
 * PerpDexList explicitly allows machine reads of its pages (llms.txt, Accept: text/markdown).
 * One request at a time, 1.5 s apart. Any HTTP error (including 403/429) or a page without
 * metrics aborts before writing, except a venue page that declares its metrics unavailable:
 * that venue keeps its previous record, which the validator renders as N/A once stale.
 */
const fs = require('node:fs');
const path = require('node:path');
const { splitRow } = require('../frontend/src/lib/table-parse.js');
const { render, validateMetric } = require('./validate_perp_metrics.js');

const ROOT = path.join(__dirname, '..');
const MD = path.join(ROOT, 'data/tables/PERP_DEXES.md');
const JSON_OUT = path.join(ROOT, 'data/tables/perp_metrics.json');
const SITE = 'https://perpdexlist.com';
const BOARD_URL = `${SITE}/exchanges`;
const VENUES = [
  { venue: 'Hyperliquid Core', slug: 'hyperliquid' },
  { venue: 'tradeXYZ', slug: 'trade_xyz' },
  { venue: 'Aster', slug: 'asterdex' },
  { venue: 'Variational', slug: 'variational' },
  { venue: 'Lighter', slug: 'lighter' },
  { venue: 'edgeX', slug: 'edgex' },
  { venue: 'GRVT', slug: 'gravitymarkets' },
  { venue: 'ApeX Omni', slug: 'apex' },
  { venue: 'Vest Markets', slug: 'vest_exchange' },
  { venue: 'Ondo Perps', slug: 'ondo' },
  { venue: 'Pacifica', slug: 'pacifica' },
  { venue: 'Extended', slug: 'extended_starknet' },
  { venue: 'Veranta', slug: 'avantis' },
  { venue: 'Nado', slug: 'nado' },
  { venue: 'Phoenix', slug: 'phoenix' },
  { venue: 'GMX', slug: 'gmx' },
  { venue: 'dYdX', slug: 'dydx' },
  { venue: 'Paradex', slug: 'paradex' },
  { venue: 'Gains Network', slug: 'gains' },
  { venue: 'Hibachi', slug: 'hibachi' },
];
const COLS = ['Open Interest', '24h Volume'];
const FAIL_STATES = new Set(['STALE', 'CONFLICTING', 'UNCONFIRMED']);
const MAX_RESPONSE_BYTES = 10 * 1024 * 1024;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  const res = await fetch(url, {
    headers: { Accept: 'text/markdown', 'User-Agent': 'WalletRadar/1.0 (+https://walletradar.org)' },
    signal: AbortSignal.timeout(30_000),
    redirect: 'manual',
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  if (!res.body?.getReader) {
    const text = await res.text();
    if (Buffer.byteLength(text) > MAX_RESPONSE_BYTES) throw new Error(`response exceeds ${MAX_RESPONSE_BYTES} bytes: ${url}`);
    return text;
  }
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_RESPONSE_BYTES) {
      await reader.cancel().catch(() => {});
      throw new Error(`response exceeds ${MAX_RESPONSE_BYTES} bytes: ${url}`);
    }
    chunks.push(value);
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function parseUsd(s) {
  const m = /^\$?([\d,]+(?:\.\d+)?)([KMBT]?)$/i.exec(String(s || '').trim());
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ''));
  const mult = { '': 1, K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[m[2].toUpperCase()];
  return Number.isFinite(n) && mult ? n * mult : null;
}

function parseBoard(md) {
  const m = /(\d[\d,]*)\s+perpetual venues tracked,\s*\$([\d.,]+[KMBT]?)\s+of 24h volume and\s*\$([\d.,]+[KMBT]?)\s+of open interest/i.exec(md);
  if (!m) throw new Error('could not parse PerpDexList exchange board totals');
  const volume = parseUsd(`$${m[2]}`);
  const openInterest = parseUsd(`$${m[3]}`);
  if (volume === null || openInterest === null) throw new Error('could not parse PerpDexList board totals');
  return { venues: Number(m[1].replace(/,/g, '')), volume_24h: volume, open_interest: openInterest };
}

function parseVenuePage(md) {
  const flat = md.replace(/\s+/g, ' ');
  const unavailable = /venue metrics are unavailable/i.test(flat);
  const m = /24h volume \$([\d.,]+[KMTB]?), open interest \$([\d.,]+[KMTB]?)/i.exec(flat);
  const mc = /(\d[\d,]*)\s+markets tracked/i.exec(flat);
  let market_count = mc ? Number(mc[1].replace(/,/g, '')) : null;
  if (unavailable) {
    if (market_count === null) market_count = 0;
    return { openInterest: null, volume24h: null, market_count };
  }
  if (!m) throw new Error('could not parse venue volume/open interest');
  const volume24h = parseUsd(`$${m[1]}`);
  const openInterest = parseUsd(`$${m[2]}`);
  if (volume24h === null || openInterest === null) throw new Error('could not parse venue volume/open interest');
  return { openInterest, volume24h, market_count };
}

const isoNow = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
const DAYS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function longDate(day) {
  const [y, m, d] = day.split('-').map(Number);
  return `${DAYS[m - 1]} ${d}, ${y}`;
}
function shortUsd(n) {
  if (!Number.isFinite(n)) return 'N/A';
  const a = Math.abs(n);
  if (a >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `$${(n / 1e3).toFixed(2)}K`;
  return `$${n.toFixed(2)}`;
}

function cellFor(rec, key, now) {
  if (!rec) return 'N/A';
  const m = rec[key];
  const res = validateMetric(rec, key, now);
  if (FAIL_STATES.has(res.state) || !m || typeof m.value !== 'number' || !Number.isFinite(m.value)) return 'N/A';
  return render(m.value, res.state);
}

function patchTable(md, data, now) {
  const lines = md.split('\n');
  const start = lines.findIndex((line) => line.startsWith('| Venue |'));
  if (start === -1) throw new Error('PERP_DEXES.md comparison table not found');
  let end = start + 2;
  while (end < lines.length && lines[end].startsWith('|')) end++;
  const header = splitRow(lines[start]).map((s) => s.trim());
  const idx = { oi: header.indexOf('Open Interest'), vol: header.indexOf('24h Volume') };
  if (idx.oi < 0 || idx.vol < 0) throw new Error('PERP_DEXES.md metric columns not found');
  const byName = new Map(data.venues.map((v) => [v.venue, v]));
  const ROW_RE = /^\| \[\*\*([^*]+)\*\*\]/;
  for (let i = start + 2; i < end; i++) {
    const m = lines[i].match(ROW_RE);
    if (!m) continue;
    const rec = byName.get(m[1]);
    if (!rec) continue;
    const cells = splitRow(lines[i]);
    // Vest's N/A carries the ‖ footnote that says why.
    const mark = (v) => (v === 'N/A' && m[1] === 'Vest Markets' ? 'N/A ‖' : v);
    cells[idx.oi] = mark(cellFor(rec, 'open_interest', now));
    cells[idx.vol] = mark(cellFor(rec, 'volume_24h', now));
    lines[i] = `| ${cells.join(' | ')} |`;
  }
  return lines.join('\n');
}

function patchProse(md, data, board, day, fetchedAt) {
  const byName = new Map(data.venues.map((v) => [v.venue, v]));
  const hl = byName.get('Hyperliquid Core')?.open_interest?.value;
  const xyz = byName.get('tradeXYZ')?.open_interest?.value;
  const date = longDate(day);
  const time = typeof fetchedAt === 'string' && fetchedAt.length >= 16 ? fetchedAt.slice(11, 16) : '00:00';
  const venueCount = board?.venues ?? 47;
  const boardOi = board?.open_interest;
  let out = md;

  if (Number.isFinite(hl) && Number.isFinite(boardOi)) {
    out = out.replace(
      /(\*\*Hyperliquid has the most open interest\*\*: about )\$[\d.]+[KMB]( of the )\$[\d.]+[KMB]( across the )\d+( venues \[PerpDexList\]\(https:\/\/perpdexlist\.com\/\) tracked on )[A-Z][a-z]+ \d{1,2}, \d{4}\./,
      (_m, a, b, c, d) => `${a}${shortUsd(hl)}${b}${shortUsd(boardOi)}${c}${venueCount}${d}${date}.`,
    );
    const pct = boardOi > 0 ? Math.round((hl / boardOi) * 100) : null;
    if (pct !== null) {
      out = out.replace(
        /(- \*\*Deepest liquidity:\*\* Hyperliquid, with about )\d+%( of the open interest PerpDexList tracks\. tradeXYZ, second at )~?\$[\d.]+[KMB](,)/,
        (_m, a, b, c) => `${a}${pct}%${b}${Number.isFinite(xyz) ? render(xyz, 'ESTIMATED') : 'N/A'}${c}`,
      );
    }
    out = out.replace(
      /(\*\*Hyperliquid Core\*\* has the most open interest in the table, at about \*\*)\$[\d.]+[KMB](\*\* of the \*\*)\$[\d.]+[KMB](\*\* tracked across )\d+( venues on )[A-Z][a-z]+ \d{1,2}, \d{4}\.( \*\*tradeXYZ\*\* is second at about \*\*)\$[\d.]+[KMB](\*\*\.)/,
      (_m, a, b, c, d, e, f) => `${a}${shortUsd(hl)}${b}${shortUsd(boardOi)}${c}${venueCount}${d}${date}.${e}${Number.isFinite(xyz) ? shortUsd(xyz) : 'N/A'}${f}`,
    );
  }

  out = out.replace(
    /(the open-interest and 24h volume figures \()[^)]*(\))/,
    `$1${date}$2`,
  );
  out = out.replace(/across \d+ perpetual venues/, `across ${venueCount} perpetual venues`);
  out = out.replace(/^(\| \*\*Open Interest\*\* \| Total open positions on )[A-Z][a-z]+ \d{1,2}, \d{4}(, from )/m, `$1${date}$2`);
  out = out.replace(
    /open interest and volume were read on different days, so we show no turnover ratio or ranking by volume\./,
    'open interest and volume were read in the same pass.',
  );
  out = out.replace(
    /^(\| \*\*24h Volume\*\* \| Notional traded in the 24 hours before )[A-Z][a-z]+ \d{1,2}, \d{4} \(about \d{2}:\d{2} UTC\)(, from each venue's page on )/m,
    `$1${date} (about ${time} UTC)$2`,
  );
  out = out.replace(
    /^- ‖ .*$/m,
    `- ‖ PerpDexList reports no venue metrics for Vest (0 markets tracked), and no timestamp-matched independent source backs a figure, so open interest and volume are N/A.`,
  );
  if (Number.isFinite(hl) && Number.isFinite(xyz)) {
    out = out.replace(
      /^- Hyperliquid Core is the default Hyperliquid dex .*$/m,
      `- Hyperliquid Core is the default Hyperliquid dex (\`""\`), without HIP-3 deployers. Its open interest (${shortUsd(hl)} on ${date}) fits core only, so tradeXYZ (dex \`xyz\`, ${shortUsd(xyz)}) is a separate row. The rows do not overlap, but their sum is still not a full Hyperliquid total, because other HIP-3 deployers are left out.`,
    );
  }
  const sourceOld = /Read December 5, 2026 \(fees, leverage, access, open interest\), December 6, 2026 \(24h volume, airdrop\) and December 25, 2026 \(([^)]*)\)\./;
  if (sourceOld.test(out)) {
    out = out.replace(sourceOld, (_m, recheck) => `Read December 5, 2026 (fees, leverage, access), December 6, 2026 (airdrop), December 25, 2026 (${recheck}) and ${date} (open interest, 24h volume).`);
  } else {
    out = out.replace(
      /(Read December 5, 2026 \(fees, leverage, access\), December 6, 2026 \(airdrop\), December 25, 2026 \([^)]*\) and )[A-Z][a-z]+ \d{1,2}, \d{4}( \(open interest, 24h volume\)\.)/,
      `$1${date}$2`,
    );
  }
  out = out.replace(/\*\*Last Updated:\*\* [A-Z][a-z]+ \d{1,2}, \d{4}/, `**Last Updated:** ${date}`);
  return out;
}

function formatJson(out) {
  const head = Object.entries(out).filter(([k]) => k !== 'venues').map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)},`);
  const venues = (out.venues || []).map((v) => `  ${JSON.stringify(v).replace(/":/g, '": ').replace(/,"/g, ', "')}`);
  return `{\n${head.join('\n')}\n "venues": [\n${venues.join(',\n')}\n ]\n}\n`;
}

function patchMarkdown(md, data, board, day, fetchedAt, now) {
  // A zero board total would write $0.00 totals beside stale shares: refuse before any write.
  if (!(board?.open_interest > 0)) throw new Error('PerpDexList board open interest is not positive; nothing written');
  const withTable = patchTable(md, data, now);
  return patchProse(withTable, data, board, day, fetchedAt);
}

async function main() {
  const fromJson = process.argv.includes('--from-json');
  const dry = process.argv.includes('--dry');
  let out;
  if (fromJson) {
    out = JSON.parse(fs.readFileSync(JSON_OUT, 'utf8'));
  } else {
    const previousRaw = fs.existsSync(JSON_OUT) ? JSON.parse(fs.readFileSync(JSON_OUT, 'utf8')) : { venues: [] };
    const previous = new Map((previousRaw.venues || []).map((v) => [v.venue, v]));
    const board = parseBoard(await get(BOARD_URL));
    await sleep(1500);
    const fetchedAt = isoNow();
    const day = fetchedAt.slice(0, 10);
    const venues = [];
    for (const { venue, slug } of VENUES) {
      const url = `${SITE}/exchanges/${slug}`;
      const parsed = parseVenuePage(await get(url));
      await sleep(1500);
      const rec = JSON.parse(JSON.stringify(previous.get(venue) || { venue, namespace: null, scope: 'venue', market_count: null }));
      if (parsed.market_count !== null) rec.market_count = parsed.market_count;
      if (parsed.volume24h !== null && parsed.openInterest !== null) {
        const at = isoNow();
        rec.open_interest = { value: parsed.openInterest, observed_at: at, source: url, window: 'snapshot' };
        rec.volume_24h = { value: parsed.volume24h, observed_at: at, source: url, window: 'rolling-24h' };
      } else {
        // Unavailable page: drop provenance so the validator marks the figure UNCONFIRMED (N/A),
        // while keeping a finite value so the aggregate check does not crash.
        for (const key of ['open_interest', 'volume_24h']) {
          const prior = rec[key] && rec[key].value;
          rec[key] = { value: Number.isFinite(prior) && prior >= 0 ? prior : 0 };
        }
      }
      venues.push(rec);
    }
    // A PerpDexList layout change parses as nothing: keep last week's table instead of writing N/A everywhere.
    // Vest has no metrics at all, so a few misses are normal.
    const missed = venues.filter((v) => !v.open_interest?.observed_at).length;
    if (missed > 3) throw new Error(`${missed} venue pages did not parse; nothing written`);
    // Keep any extra existing venues untouched so nothing is lost.
    for (const old of previousRaw.venues || []) {
      if (!VENUES.some((v) => v.venue === old.venue)) venues.push(old);
    }
    out = {
      as_of: day,
      fetched_at: fetchedAt,
      source: `${SITE}/exchanges`,
      board,
      note: previousRaw.note,
      venues,
    };
  }
  const day = out.as_of;
  const now = Date.parse(out.fetched_at || `${day}T23:59:59Z`);
  const md = patchMarkdown(fs.readFileSync(MD, 'utf8'), out, out.board, day, out.fetched_at, now);
  const articleUpdates = patchArticles(out, out.board, day);
  if (dry) {
    console.log(md);
    return;
  }
  if (!fromJson) fs.writeFileSync(JSON_OUT, formatJson(out));
  fs.writeFileSync(MD, md);
  for (const { file, abs, before, after } of articleUpdates) {
    if (after === before) continue;
    fs.writeFileSync(abs, after);
    console.log(`Updated perp DEX figures in ${file} (${day})`);
  }
}

function shortDate(day) {
  const [y, m, d] = day.split('-').map(Number);
  return `${DAYS[m - 1].slice(0, 3)} ${d}, ${y}`;
}

function requiredFinite(value, label) {
  if (!Number.isFinite(value)) throw new Error(`perp article: missing ${label}`);
  return value;
}

function replaceOnce(md, re, replacer, label) {
  const flags = re.flags.includes('g') ? re.flags : `${re.flags}g`;
  const hits = md.match(new RegExp(re.source, flags));
  if (!hits) throw new Error(`perp article pattern not found: ${label}`);
  if (hits.length > 1) throw new Error(`perp article pattern matched ${hits.length} times: ${label}`);
  return md.replace(re, replacer);
}

function articleFigures(data, board, day) {
  const byName = new Map((data.venues || []).map((v) => [v.venue, v]));
  const now = Date.parse(data.fetched_at || `${day}T23:59:59Z`);
  // Match the table: a figure the validator fails (stale, unconfirmed, conflicting) is N/A there,
  // so the article must not print it with a fresh date; skip the whole article instead.
  const value = (name) => {
    const rec = byName.get(name);
    if (!rec) throw new Error(`perp article: missing ${name} open interest`);
    const state = validateMetric(rec, 'open_interest', now).state;
    if (FAIL_STATES.has(state)) throw new Error(`perp article: ${name} open interest is ${state}`);
    return requiredFinite(rec.open_interest?.value, `${name} open interest`);
  };
  return {
    hl: value('Hyperliquid Core'),
    tradeXyz: value('tradeXYZ'),
    lighter: value('Lighter'),
    aster: value('Aster'),
    dydx: value('dYdX'),
    boardOi: positiveBoardOi(board),
  };
}

function positiveBoardOi(board) {
  const boardOi = requiredFinite(board?.open_interest, 'board open interest');
  if (!(boardOi > 0)) throw new Error('perp article: board open interest is not positive');
  return boardOi;
}

function patchHyperliquidArticle(md, data, board, day) {
  const { hl, tradeXyz, lighter, aster, dydx, boardOi } = articleFigures(data, board, day);
  const date = longDate(day);
  const sdate = shortDate(day);
  const f = (v) => render(v, 'ESTIMATED');
  const pct = (v) => {
    const p = (v / boardOi) * 100;
    return p >= 1 ? `${Math.round(p)}%` : `${p.toFixed(1)}%`;
  };
  let out = md;
  out = replaceOnce(
    out,
    /(Hyperliquid Core \(the default dex, without HIP-3 deployers such as tradeXYZ\) had )~?\$[\d.,]+[KMB]?( of open interest on )[A-Z][a-z]+ \d{1,2}, \d{4}/,
    (_m, a, b) => `${a}${f(hl)}${b}${date}`,
    'quick answer Hyperliquid open interest',
  );
  out = replaceOnce(
    out,
    /(dYdX has the least open interest of the four \()~?\$[\d.,]+[KMB]?(\)\.)/,
    (_m, a, b) => `${a}${f(dydx)}${b}`,
    'quick answer dYdX open interest',
  );
  out = replaceOnce(
    out,
    /^(\| \*\*Open interest\*\* \| )~?\$[\d.,]+[KMB]?( \| )~?\$[\d.,]+[KMB]?( \| )~?\$[\d.,]+[KMB]?( \| )~?\$[\d.,]+[KMB]?( \|)$/m,
    (_m, a, b, c, d, e) => `${a}${f(hl)}${b}${f(lighter)}${c}${f(aster)}${d}${f(dydx)}${e}`,
    'comparison table open interest row',
  );
  out = replaceOnce(
    out,
    /^(- Open interest: \[PerpDexList\]\(https:\/\/perpdexlist\.com\/exchanges\), )[A-Z][a-z]+ \d{1,2}, \d{4}(\.)$/m,
    (_m, a, b) => `${a}${date}${b}`,
    'open interest bullet date',
  );
  out = replaceOnce(
    out,
    /^(\| Venue \| Open interest \()[A-Z][a-z]+ \d{1,2}, \d{4}(\) \| Share of the )\$[\d.,]+[KMB]?( PerpDexList tracks \|)$/m,
    (_m, a, b, c) => `${a}${sdate}${b}${shortUsd(boardOi)}${c}`,
    'open interest section heading',
  );
  if (boardOi > 0) {
    for (const [name, v] of [['Hyperliquid', hl], ['Aster', aster], ['Lighter', lighter], ['dYdX', dydx]]) {
      out = replaceOnce(
        out,
        new RegExp(`^(\\| ${name} \\| )~?\\$[\\d.,]+[KMB]?( \\| )~?[\\d.]+%( \\|)$`, 'm'),
        (_m, a, b, c) => `${a}${f(v)}${b}~${pct(v)}${c}`,
        `open interest section row ${name}`,
      );
    }
  }
  out = replaceOnce(
    out,
    /(tradeXYZ, second overall at )~?\$[\d.,]+[KMB]?(, runs on Hyperliquid)/,
    (_m, a, b) => `${a}${f(tradeXyz)}${b}`,
    'tradeXYZ open interest',
  );
  out = replaceOnce(
    out,
    /(Read December 5, 2026; open interest )[A-Z][a-z]+ \d{1,2}, \d{4}(\.)/,
    (_m, a, b) => `${a}${date}${b}`,
    'sources date',
  );
  return out;
}

function patchNewCategoriesArticle(md, data, board, day) {
  const { hl } = articleFigures(data, board, day);
  const date = longDate(day);
  return replaceOnce(
    md,
    /(Hyperliquid's own markets had the most open interest \(the total value of open positions\): )~?\$[\d.,]+[KMB]?( on )[A-Z][a-z]+ \d{1,2}, \d{4}(, per \[PerpDexList\])/,
    (_m, a, b, c) => `${a}${render(hl, 'ESTIMATED')}${b}${date}${c}`,
    'new categories Hyperliquid open interest',
  );
}

const ARTICLES = [
  { file: 'articles/hyperliquid-vs-lighter-vs-aster-vs-dydx.md', patch: patchHyperliquidArticle },
  { file: 'articles/new-categories-2026-12.md', patch: patchNewCategoriesArticle },
];

// A reworded article must not block the table: it is skipped, reported, and fails the run after the writes.
function patchArticles(data, board, day) {
  return ARTICLES.map(({ file, patch }) => {
    const abs = path.join(ROOT, file);
    const before = fs.readFileSync(abs, 'utf8');
    try {
      return { file, abs, before, after: patch(before, data, board, day) };
    } catch (error) {
      console.error(`${file} not updated: ${error.message}`);
      process.exitCode = 1;
      return { file, abs, before, after: before };
    }
  });
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
module.exports = {
  get, parseUsd, parseBoard, parseVenuePage, shortUsd, longDate, shortDate, formatJson,
  patchTable, patchProse, patchMarkdown, cellFor, VENUES, COLS,
  patchHyperliquidArticle, patchNewCategoriesArticle, patchArticles,
};
