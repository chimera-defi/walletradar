#!/usr/bin/env node
/**
 * Fail-closed validator for the perp DEX numbers (data/tables/perp_metrics.json -> PERP_DEXES.md).
 * A metric that fails renders N/A in the table; this script checks the table says so.
 *
 *   bun scripts/validate_perp_metrics.js [--now ISO] [--json]
 *
 * --now defaults to the end of the file's as_of day, so the check is repeatable; pass the real time to test staleness.
 * States: VERIFIED (independent source within 25%, timestamp-matched) | ESTIMATED | STALE | CONFLICTING | UNCONFIRMED.
 * STALE, CONFLICTING and UNCONFIRMED render N/A.
 */
const fs = require('node:fs');
const path = require('node:path');
const { parseTable, stripMarkdown } = require('../frontend/src/lib/table-parse.js');

const T = {
  staleHours: 24, skewMinutes: 60, jump: 5,
  ratioWarn: 20, ratioFail: 50, // 24h volume / open interest
  divWarn: 0.25, divFail: 1.0, // cross-source, relative to the independent value
  clockMs: 5 * 60000, // tolerated clock skew for observations dated after now
  sumWarn: 0.05, sumFail: 0.2, // aggregate vs sum of constituents
};
const FAIL_STATES = new Set(['STALE', 'CONFLICTING', 'UNCONFIRMED']);

function validCalendarDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  const d = new Date(0);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCFullYear(year, month - 1, day);
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

function parseIsoInstant(value) {
  if (typeof value !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/.exec(value);
  if (!m) return null;
  const [, y, mo, d, hh, mm, ss, tz] = m;
  if (!validCalendarDate(Number(y), Number(mo), Number(d))) return null;
  if (hh !== undefined) {
    if (Number(hh) > 23 || Number(mm) > 59 || (ss !== undefined && Number(ss) > 59)) return null;
    if (tz && (Number(tz.slice(1, 3)) > 23 || Number(tz.slice(-2)) > 59)) return null;
  }
  const t = Date.parse(value);
  return Number.isFinite(t) ? t : null;
}

/** Date-only strings cover the whole UTC day; anything else is a point. Returns [startMs, endMs] or null. */
function span(s) {
  if (typeof s !== 'string' || !s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, mo, d] = s.split('-').map(Number);
    if (!validCalendarDate(y, mo, d)) return null;
    return [Date.parse(`${s}T00:00:00Z`), Date.parse(`${s}T23:59:59Z`)];
  }
  const datePrefix = /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(s);
  if (datePrefix && !validCalendarDate(Number(datePrefix[1]), Number(datePrefix[2]), Number(datePrefix[3]))) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? [t, t] : null;
}
function skewMinutes(a, b) {
  const x = span(a); const y = span(b);
  if (!x || !y) return Infinity;
  return Math.max(0, x[0] - y[1], y[0] - x[1]) / 60000;
}
const rel = (v, ref) => Math.abs(v - ref) / ref;

/** Validate one metric. rec = venue record; key = 'open_interest' | 'volume_24h'. Returns { state, issues }. */
function validateMetric(rec, key, now, { previous } = {}) {
  const issues = [];
  let state = 'ESTIMATED';
  const fail = (s, msg) => { issues.push(`FAIL ${msg}`); if (!FAIL_STATES.has(state)) state = s; };
  const warn = (msg) => issues.push(`WARN ${msg}`);
  if (!rec || typeof rec !== 'object') {
    return { state: 'UNCONFIRMED', issues: ['FAIL missing or invalid value, observed_at, source or window'] };
  }
  const m = rec[key];
  if (!m || typeof m.value !== 'number' || !Number.isFinite(m.value) || m.value < 0 || !m.observed_at || !m.source || !m.window) {
    return { state: 'UNCONFIRMED', issues: ['FAIL missing or invalid value, observed_at, source or window'] };
  }
  const ind = rec.independent && rec.independent[key];
  // Confirmed needs agreement AND a matched, fresh independent timestamp; a stale or unmatched value only warns.
  const indAt = ind && span(ind.observed_at);
  const confirmed = !!(ind && ind.timestamp_matched && indAt && (now - indAt[1]) / 3600000 <= T.staleHours && indAt[0] - now <= T.clockMs && rel(m.value, ind.value) <= T.divWarn);
  const at = span(m.observed_at);
  if (!at) fail('UNCONFIRMED', `observed_at "${m.observed_at}" is not a date`);
  else if ((now - at[1]) / 3600000 > T.staleHours) fail('STALE', `observed ${m.observed_at}, older than ${T.staleHours}h`);

  if (m.value > 0 && rec.market_count === 0 && !rec.aggregate_only) {
    if (confirmed) warn('0 tracked markets, but a fresh, timestamp-matched independent source agrees within 25%');
    else fail('UNCONFIRMED', 'value > 0 with 0 tracked markets and no documented aggregate-only source');
  }
  if (key === 'volume_24h' && rec.open_interest && rec.open_interest.value > 0 && turnoverAllowed(rec)) { // skewed timestamps: no ratio check
    const r = m.value / rec.open_interest.value;
    if (r > T.ratioFail && !confirmed) fail('UNCONFIRMED', `volume/OI ${r.toFixed(0)}x > ${T.ratioFail}x without independent confirmation`);
    else if (r > T.ratioWarn) warn(`volume/OI ${r.toFixed(0)}x > ${T.ratioWarn}x`);
  }
  if (ind) {
    const d = rel(m.value, ind.value);
    if (d > T.divFail && ind.timestamp_matched) fail('CONFLICTING', `diverges ${(d * 100).toFixed(0)}% from ${ind.source}`);
    else if (d > T.divWarn) warn(`diverges ${(d * 100).toFixed(0)}% from ${ind.source}${ind.timestamp_matched ? '' : ' (not timestamp-matched, so warn only)'}`);
  }
  if (previous && previous.value > 0) {
    const j = m.value / previous.value;
    if ((j > T.jump || j < 1 / T.jump) && !confirmed) fail('UNCONFIRMED', `${j.toFixed(1)}x jump since ${previous.observed_at}, quarantined`);
  }
  if (state === 'ESTIMATED' && confirmed && !issues.length) state = 'VERIFIED';
  return { state, issues };
}

/** Turnover and rankings only compare metrics observed close together. */
function turnoverAllowed(rec) {
  return !!(rec.open_interest && rec.volume_24h) && skewMinutes(rec.open_interest.observed_at, rec.volume_24h.observed_at) <= T.skewMinutes;
}

/** Namespace identity {platform, namespace, parent}: unique, and a parent must exist as a venue's platform. */
function validateNamespaces(venues) {
  if (!Array.isArray(venues)) return ['FAIL venues must be an array'];
  const issues = [];
  const seen = new Set();
  const valid = [];
  for (const v of venues) {
    if (!v || typeof v !== 'object' || !v.namespace || typeof v.namespace !== 'object') {
      issues.push(`FAIL venue entry ${v && typeof v === 'object' && v.venue ? v.venue : '(unnamed)'} is missing a namespace`);
      continue;
    }
    valid.push(v);
  }
  const platforms = new Set(valid.filter((v) => !v.namespace.parent).map((v) => v.namespace.platform));
  for (const v of valid) {
    const { platform, namespace, parent } = v.namespace;
    const id = `${platform}/${namespace}`;
    if (seen.has(id)) issues.push(`FAIL duplicate namespace ${id} (${v.venue})`);
    seen.add(id);
    if (parent && !platforms.has(parent)) issues.push(`FAIL ${v.venue}: parent "${parent}" is not a listed platform`);
    if (parent && v.namespace.platform !== parent) issues.push(`FAIL ${v.venue}: platform must equal parent`);
  }
  return issues;
}

/** Sum a metric across venues; refuses when a child is listed beside a parent that includes it (scope other than "core"). */
function aggregate(venues, key) {
  const byPlatform = new Map(venues.filter((v) => !v.namespace.parent).map((v) => [v.namespace.platform, v]));
  for (const v of venues) {
    const p = v.namespace.parent && byPlatform.get(v.namespace.parent);
    if (p && p.scope !== 'core') throw new Error(`${v.venue} is inside ${p.venue} (scope "${p.scope}"): parent+child would double count`);
  }
  return venues.reduce((s, v) => s + v[key].value, 0);
}

/** Published aggregate vs the sum of its constituents. */
function checkConstituents(total, parts) {
  const d = rel(parts.reduce((a, b) => a + b, 0), total);
  return d > T.sumFail ? 'fail' : d > T.sumWarn ? 'warn' : 'ok';
}

function fmt(v) {
  const [n, u] = v >= 1e9 ? [v / 1e9, 'B'] : v >= 1e6 ? [v / 1e6, 'M'] : [v / 1e3, 'K'];
  return `~$${n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(n >= 1e1 && u === 'B' ? 2 : 0) : n.toFixed(2)}${u}`;
}
const render = (value, state) => (FAIL_STATES.has(state) ? 'N/A' : fmt(value));

function parseCell(cell) {
  const s = stripMarkdown(cell).replace(/[‖†‡§¶]/g, '').trim();
  if (/^N\/A/.test(s)) return 'N/A';
  const m = s.match(/\$([\d.]+)([BMK])/);
  return m ? Number(m[1]) * { B: 1e9, M: 1e6, K: 1e3 }[m[2]] : null;
}

/** history = { "<venue>": { open_interest|volume_24h: { value, observed_at } } } from the prior day; absent = no jump check. */
function validateAll(data, now, history = {}) {
  const venues = Array.isArray(data && data.venues) ? data.venues : [];
  const hist = history && typeof history === 'object' ? history : {};
  const aggregateIssues = [];
  if (!data || !Array.isArray(data.venues)) aggregateIssues.push('FAIL data.venues must be an array');
  const results = venues.map((raw) => {
    const v = raw && typeof raw === 'object' ? raw : {};
    const prev = hist[v.venue] && typeof hist[v.venue] === 'object' ? hist[v.venue] : {};
    return {
      venue: typeof v.venue === 'string' ? v.venue : '<invalid>',
      open_interest: validateMetric(v, 'open_interest', now, { previous: prev.open_interest }),
      volume_24h: validateMetric(v, 'volume_24h', now, { previous: prev.volume_24h }),
      turnover: turnoverAllowed(v),
    };
  });
  for (const key of ['open_interest', 'volume_24h']) {
    try { aggregate(venues, key); } catch (e) { aggregateIssues.push(`FAIL ${key}: ${e.message}`); }
  }
  // Optional published totals: data.aggregates = [{ name, key, total, venues: [venue names] }]
  if (data && data.aggregates !== undefined) {
    if (!Array.isArray(data.aggregates)) aggregateIssues.push('FAIL data.aggregates must be an array');
    else {
      for (const a of data.aggregates) {
        if (!a || typeof a !== 'object' || !Array.isArray(a.venues) || !['open_interest', 'volume_24h'].includes(a.key) || !Number.isFinite(a.total) || a.total < 0) {
          aggregateIssues.push(`FAIL invalid aggregate ${a && typeof a === 'object' && a.name ? a.name : '(unnamed)'}`);
          continue;
        }
        const missing = [];
        const parts = a.venues.map((n) => {
          const venue = venues.find((v) => v && typeof v === 'object' && v.venue === n);
          const value = venue && venue[a.key] && venue[a.key].value;
          if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) { missing.push(n); return 0; }
          return value;
        });
        if (missing.length) aggregateIssues.push(`FAIL ${a.name} ${a.key}: missing venue/metric for ${missing.join(', ')}`);
        const c = checkConstituents(a.total, parts);
        if (c !== 'ok') aggregateIssues.push(`${c === 'fail' ? 'FAIL' : 'WARN'} ${a.name} ${a.key}: total ${a.total} vs sum of parts ${parts.reduce((x, y) => x + y, 0)}`);
      }
    }
  }
  return { results, namespaceIssues: validateNamespaces(data && data.venues), aggregateIssues };
}

/** The published table must show N/A exactly where the validator fails, and the recorded value (within 10%) elsewhere. */
function checkTable(markdown, data, results) {
  if (typeof markdown !== 'string') return ['table: markdown is not a string'];
  const lines = markdown.split('\n');
  const h = lines.findIndex((l, i) => l.startsWith('|') && /^\|[\s:|-]+\|$/.test((lines[i + 1] || '').trim()));
  if (h < 0 || h + 1 >= lines.length) return ['table: no table header found'];
  const { header, rows } = parseTable(lines, h);
  const col = (name) => header.findIndex((c) => stripMarkdown(c) === name);
  const idx = { open_interest: col('Open Interest'), volume_24h: col('24h Volume') };
  const missingCols = Object.keys(idx).filter((key) => idx[key] < 0);
  if (missingCols.length) return [`table: missing column(s) ${missingCols.join(', ')}`];
  const errors = [];
  const venues = Array.isArray(data && data.venues) ? data.venues : [];
  const safeResults = Array.isArray(results) ? results : [];
  for (const v of venues) {
    if (!v || typeof v !== 'object') { errors.push('invalid venue entry in data'); continue; }
    const row = rows.find((r) => stripMarkdown(r[0]) === v.venue || stripMarkdown(r[0]).startsWith(`${v.venue} `));
    if (!row) { errors.push(`${v.venue}: no table row`); continue; }
    const res = safeResults.find((r) => r && typeof r === 'object' && r.venue === v.venue);
    if (!res) { errors.push(`${v.venue}: no validation result`); continue; }
    for (const key of Object.keys(idx)) {
      const got = parseCell(row[idx[key]]);
      const metricResult = res[key];
      if (!metricResult || typeof metricResult.state !== 'string') { errors.push(`${v.venue} ${key}: no validation result`); continue; }
      const failed = FAIL_STATES.has(metricResult.state);
      const recorded = v[key] && v[key].value;
      if (failed && got !== 'N/A') errors.push(`${v.venue} ${key}: ${metricResult.state} but table shows "${row[idx[key]]}", expected N/A`);
      else if (!failed && (got === 'N/A' || got === null || !Number.isFinite(recorded) || recorded <= 0 || rel(got, recorded) > 0.1)) errors.push(`${v.venue} ${key}: table "${row[idx[key]]}" does not match recorded ${Number.isFinite(recorded) ? fmt(recorded) : '(invalid)'}`);
    }
  }
  return errors;
}

function main(argv) {
  const root = path.join(__dirname, '..', 'data', 'tables');
  let data;
  try {
    data = JSON.parse(fs.readFileSync(path.join(root, 'perp_metrics.json'), 'utf8'));
  } catch (e) {
    console.error(`Cannot read perp_metrics.json: ${e.message}`);
    return 2;
  }
  const ni = argv.indexOf('--now');
  let now;
  if (ni >= 0) {
    const rawNow = argv[ni + 1];
    now = parseIsoInstant(rawNow);
    if (now === null) {
      console.error(`Invalid --now value: ${rawNow || '(missing)'} (expected ISO date)`);
      return 2;
    }
  } else {
    const asOf = data && typeof data.as_of === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.as_of) ? parseIsoInstant(data.as_of) : null;
    if (asOf === null) {
      console.error(`Invalid as_of value: ${data && data.as_of}`);
      return 2;
    }
    now = asOf + 86399000;
  }
  const hp = path.join(root, 'perp_metrics.history.json');
  let history = {};
  if (fs.existsSync(hp)) {
    try {
      history = JSON.parse(fs.readFileSync(hp, 'utf8'));
    } catch (e) {
      console.error(`Cannot read perp_metrics.history.json: ${e.message}`);
      return 2;
    }
  }
  let markdown;
  try {
    markdown = fs.readFileSync(path.join(root, 'PERP_DEXES.md'), 'utf8');
  } catch (e) {
    console.error(`Cannot read PERP_DEXES.md: ${e.message}`);
    return 2;
  }
  const { results, namespaceIssues, aggregateIssues } = validateAll(data, now, history);
  const tableErrors = checkTable(markdown, data, results);
  if (argv.includes('--json')) console.log(JSON.stringify({ results, namespaceIssues, aggregateIssues, tableErrors }, null, 1));
  else {
    for (const r of results) {
      for (const k of ['open_interest', 'volume_24h']) {
        const bad = r[k].state !== 'ESTIMATED' || r[k].issues.length;
        if (bad) console.log(`${r[k].state.padEnd(11)} ${r.venue} ${k}\n    ${r[k].issues.join('\n    ') || 'ok'}`);
      }
    }
    const errs = [...namespaceIssues, ...aggregateIssues.filter((i) => i.startsWith('FAIL')), ...tableErrors];
    for (const e of errs) console.log(`ERROR ${e}`);
    console.log(`${results.length} venues, ${errs.length} errors`);
  }
  return namespaceIssues.length + aggregateIssues.filter((i) => i.startsWith('FAIL')).length + tableErrors.length ? 1 : 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { validateMetric, validateNamespaces, validateAll, aggregate, checkConstituents, turnoverAllowed, render, checkTable, skewMinutes, parseIsoInstant, T };
