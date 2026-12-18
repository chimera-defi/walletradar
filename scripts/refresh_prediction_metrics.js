#!/usr/bin/env node
/**
 * Refresh the metric columns of data/tables/PREDICTION_MARKETS.md from DefiLlama's free API.
 *   node scripts/refresh_prediction_metrics.js [--dry]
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

function usd(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '-';
  const a = Math.abs(n);
  const f = (v, s) => `~$${Number(v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2))}${s}`;
  // Switch unit at 999.5 of the unit below, so a value that rounds to 1000 reads ~$1M, not ~$1000K.
  if (a >= 999.5e6) return f(n / 1e9, 'B');
  if (a >= 999.5e3) return f(n / 1e6, 'M');
  if (a >= 999.5) return f(n / 1e3, 'K');
  return a === 0 ? '$0' : `~$${Math.round(n)}`;
}

const month = (sec) => new Date(sec * 1000).toISOString().slice(0, 7);

function raiseText(raises) {
  const r = (raises || []).filter((x) => x.date).sort((a, b) => a.date - b.date).pop();
  if (!r || !r.amount) return '-';
  const val = r.valuation ? `, ${usd(Number(r.valuation) * 1e6)} valuation` : '';
  return `${usd(r.amount * 1e6)}${r.round ? ` ${r.round}` : ''}${val} (${month(r.date)})`;
}

async function fetchVenue(slug) {
  const v = await get(`${API}/summary/dexs/${slug}?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true`);
  await sleep(1500);
  const p = await get(`${API}/protocol/${slug}`);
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

  const note = `> **Metrics:** Vol is trading volume and Listed is the month DefiLlama first listed the venue. Both, and the latest raise, come from [DefiLlama](https://defillama.com/protocols/prediction%20market) as of ${day}. A dash means the value is not available from DefiLlama for that venue. Volume is DefiLlama's figure and may differ from the venue's own.`;
  const out = lines.join('\n');
  return /^> \*\*Metrics:\*\*/m.test(out)
    ? out.replace(/^> \*\*Metrics:\*\*.*$/m, note)
    : out.replace(/(\n> Facts were read[^\n]*\n)/, `$1\n${note}\n`);
}

async function main() {
  const out = { as_of: new Date().toISOString(), source: 'https://api.llama.fi (DefiLlama)', venues: {} };
  for (const [name, slug] of Object.entries(SLUGS)) {
    // Any failure (including 429/403) aborts before anything is written, so a good table is never overwritten.
    out.venues[name] = await fetchVenue(slug);
  }
  const md = patchTable(fs.readFileSync(MD, 'utf8'), out.venues, out.as_of.slice(0, 10));
  if (process.argv.includes('--dry')) {
    console.log(md);
    return;
  }
  fs.writeFileSync(JSON_OUT, `${JSON.stringify(out, null, 2)}\n`);
  fs.writeFileSync(MD, md);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
module.exports = { usd, month, raiseText, get, fetchVenue, patchTable, SLUGS, COLS };
