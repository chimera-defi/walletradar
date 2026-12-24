#!/usr/bin/env node
/**
 * Refresh the metric columns of data/tables/PREDICTION_MARKETS.md from DefiLlama's free API.
 *   node scripts/refresh_prediction_metrics.js [--dry] [--from-json]
 * Per venue: 24h / 30d / all-time volume (summary/dexs), first DefiLlama listing date (protocol.listedAt),
 * latest raise (protocol.raises). A value the API does not return is written as "-", never estimated.
 * Venues without a DefiLlama slug (Manifold, PredictIt) stay "-". One call at a time, 1.5 s apart.
 * Writes data/tables/prediction_markets_metrics.json (raw values, as-of time) and patches the table.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const MD = path.join(ROOT, 'data/tables/PREDICTION_MARKETS.md');
const JSON_OUT = path.join(ROOT, 'data/tables/prediction_markets_metrics.json');
const DETAILS = path.join(ROOT, 'data/tables/PREDICTION_MARKETS_DETAILS.md');
const API = 'https://api.llama.fi';
const SLUGS = {
  Polymarket: 'polymarket-international',
  Kalshi: 'kalshi',
  Limitless: 'limitless-exchange',
  Myriad: 'myriad-markets',
  Azuro: 'azuro',
  Opinion: 'opinion',
};
const COLS = ['24h Vol', '30d Vol', 'All-time Vol', 'Listed', 'Latest raise'];
const DROP_THRESHOLD = 0.05;
const ROW_RE = /^\| \[\*\*([^*]+)\*\*\]/;
const MAX_RESPONSE_BYTES = 10 * 1024 * 1024;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  if (!res.body?.getReader) return res.json();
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
  return JSON.parse(new TextDecoder().decode(body));
}

function usd(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return '-';
  const a = Math.abs(n);
  const f = (v, s) => `~$${Number(v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2))}${s}`;
  // Switch unit at 999.5 of the unit below, so a value that rounds to 1000 reads ~$1M, not ~$1000K.
  if (a >= 999.5e6) return f(n / 1e9, 'B');
  if (a >= 999.5e3) return f(n / 1e6, 'M');
  if (a >= 999.5) return f(n / 1e3, 'K');
  return a === 0 ? '$0' : `~$${Math.round(n)}`;
}

const month = (sec) => {
  if (!Number.isFinite(sec) || sec < 0) return '-';
  try {
    return new Date(sec * 1000).toISOString().slice(0, 7);
  } catch {
    return '-';
  }
};

/** Venues whose all-time volume fell by more than DROP_THRESHOLD against the previous snapshot. */
function volumeDrops(venues, previousVenues) {
  const drops = [];
  for (const [venue, m] of Object.entries(venues || {})) {
    const old = previousVenues?.[venue]?.volAll;
    const now = m?.volAll;
    if (typeof old === 'number' && old > 0 && typeof now === 'number' && (old - now) / old > DROP_THRESHOLD) {
      drops.push({ venue, old, new: now });
    }
  }
  return drops;
}

function volumeWarning({ venue, old, new: now }) {
  const pct = ((old - now) / old) * 100;
  return `WARNING: ${venue} all-time volume fell from ${usd(old)} to ${usd(now)} (-${pct.toFixed(1)}%)`;
}

function plainRound(round) {
  return typeof round === 'string' ? round.replace(/[^A-Za-z0-9 .&'+,:\/-]/g, '') : round;
}

function raiseText(raises) {
  const r = (raises || []).filter((x) => x.date).sort((a, b) => a.date - b.date).pop();
  if (!r || !r.amount) return '-';
  const val = r.valuation ? `, ${usd(Number(r.valuation) * 1e6)} valuation` : '';
  return `${usd(r.amount * 1e6)}${r.round ? ` ${plainRound(r.round)}` : ''}${val} (${month(r.date)})`;
}

async function fetchVenue(slug) {
  const v = await get(`${API}/summary/dexs/${slug}?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true`);
  // A 200 without volume fields is an error payload; writing it would blank good figures.
  if (v.total30d === undefined && v.total24h === undefined) throw new Error(`no volume fields for ${slug}`);
  await sleep(1500);
  const p = await get(`${API}/protocol/${slug}`);
  if (p.id === undefined && p.listedAt === undefined && p.raises === undefined) throw new Error(`no protocol fields for ${slug}`);
  await sleep(1500);
  return {
    slug,
    vol24h: v.total24h ?? null,
    vol30d: v.total30d ?? null,
    volAll: v.totalAllTime ?? null,
    listedAt: p.listedAt ?? null,
    raises: (p.raises || []).map(({ date, round, amount, valuation }) => ({ date, round, amount, valuation })),
  };
}

/** Add the metric columns to the venue table and fill each venue's cells; a venue with no data gets dashes. */
function patchTable(md, venues, day) {
  const cells = (m) =>
    m
      ? [usd(m.vol24h), usd(m.vol30d), usd(m.volAll), m.listedAt ? month(m.listedAt) : '-', raiseText(m.raises)]
      : ['-', '-', '-', '-', '-'];

  const lines = md.split('\n').map((line, i, all) => {
    if (line.startsWith('| Venue |')) return line.includes(COLS[0]) ? line : `${line} ${COLS.join(' | ')} |`;
    if (/^\|(?:\s*:?-{3,}:?\s*\|)+\s*$/.test(line)) {
      const header = all[i - 1] || '';
      if (!header.startsWith('| Venue |') || header.includes(COLS[0])) return line;
      if (line.trimEnd().split('|').length !== header.trimEnd().split('|').length) return line;
      return `${line.trimEnd()}${COLS.map((c) => '-'.repeat(c.length + 2)).join('|')}|`;
    }
    const m = line.match(/^\| \[\*\*([^*]+)\*\*\]/);
    if (!m) return line;
    const base = line.replace(/\|\s*$/, '').split(' | ').slice(0, 6).map((c) => c.trim());
    return `${base.join(' | ')} | ${cells(venues[m[1]]).join(' | ')} |`;
  });

  const start = lines.findIndex((line) => line.startsWith('| Venue |'));
  if (start === -1) return lines.join('\n');
  let end = start + 2;
  while (end < lines.length && lines[end].startsWith('|')) end++;
  const rows = [];
  for (let i = start + 2; i < end; i++) {
    const m = lines[i].match(ROW_RE);
    if (m) rows.push({ line: lines[i], venue: m[1], index: i });
  }
  const volume = (name) => {
    const v = venues[name]?.vol30d;
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  };
  rows.sort((a, b) => {
    const av = volume(a.venue);
    const bv = volume(b.venue);
    if (av === null && bv === null) return a.index - b.index;
    if (av === null) return 1;
    if (bv === null) return -1;
    return bv - av || a.index - b.index;
  });
  let row = 0;
  for (let i = start + 2; i < end; i++) if (ROW_RE.test(lines[i])) lines[i] = rows[row++].line;

  const note = `> **Metrics:** Vol is trading volume and Listed is the month DefiLlama first listed the venue. Both, and the latest raise, come from [DefiLlama](https://defillama.com/protocols/prediction%20market) as of ${day}. A dash means the value is not available from DefiLlama for that venue. Volume is DefiLlama's figure and may differ from the venue's own.`;
  const out = lines.join('\n');
  return /^> \*\*Metrics:\*\*/m.test(out)
    ? out.replace(/^> \*\*Metrics:\*\*.*$/m, note)
    : out.replace(/(\n> Facts were read[^\n]*\n)/, `$1\n${note}\n`);
}

function reorderDetails(md, orderedNames) {
  const first = md.search(/^## /m);
  if (first === -1) return md;
  const blocks = md.slice(first).split(/(?=^## )/m);
  const byName = new Map();
  for (const block of blocks) {
    const m = block.match(/^## (.+)$/m);
    if (m) byName.set(m[1].trim(), block);
  }
  const seen = new Set();
  const ordered = [];
  for (const name of orderedNames) {
    const block = byName.get(name);
    if (block !== undefined && !seen.has(name)) {
      ordered.push(block);
      seen.add(name);
    }
  }
  for (const block of blocks) {
    const m = block.match(/^## (.+)$/m);
    if (m && seen.has(m[1].trim())) continue;
    ordered.push(block);
  }
  return md.slice(0, first) + ordered.map((block) => block.trimEnd()).join('\n\n') + '\n';
}

async function main() {
  // --from-json re-patches the tables from the last fetch, with no network calls.
  const fromJson = process.argv.includes('--from-json');
  const out = fromJson
    ? JSON.parse(fs.readFileSync(JSON_OUT, 'utf8'))
    : { as_of: new Date().toISOString(), source: 'https://api.llama.fi (DefiLlama)', venues: {} };
  let previousVenues = {};
  if (!fromJson && fs.existsSync(JSON_OUT)) {
    try {
      previousVenues = JSON.parse(fs.readFileSync(JSON_OUT, 'utf8')).venues || {};
    } catch {
      previousVenues = {};
    }
  }
  const missing = fromJson ? Object.keys(SLUGS).filter((name) => !out.venues?.[name]) : [];
  if (missing.length) throw new Error(`${JSON_OUT} lacks ${missing.join(', ')}; nothing written`);
  for (const [name, slug] of fromJson ? [] : Object.entries(SLUGS)) {
    // Any failure (including 429/403) aborts before anything is written, so a good table is never overwritten.
    out.venues[name] = await fetchVenue(slug);
  }
  for (const drop of volumeDrops(out.venues, previousVenues)) console.log(volumeWarning(drop));
  const md = patchTable(fs.readFileSync(MD, 'utf8'), out.venues, out.as_of.slice(0, 10));
  if (process.argv.includes('--dry')) {
    console.log(md);
    return;
  }
  if (!fromJson) fs.writeFileSync(JSON_OUT, `${JSON.stringify(out, null, 2)}\n`);
  fs.writeFileSync(MD, md);
  if (fs.existsSync(DETAILS)) {
    const names = [...md.matchAll(/^\| \[\*\*([^*]+)\*\*\]/gm)].map((m) => m[1]);
    fs.writeFileSync(DETAILS, reorderDetails(fs.readFileSync(DETAILS, 'utf8'), names));
  }
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
module.exports = { usd, month, raiseText, volumeDrops, volumeWarning, get, fetchVenue, patchTable, reorderDetails, SLUGS, COLS };
