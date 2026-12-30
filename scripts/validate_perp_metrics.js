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
  divWarn: 0.25, divFail: 1.0, // cross-source, relative to the smaller value
  clockMs: 5 * 60000, // tolerated clock skew for observations dated after now
  sumWarn: 0.05, sumFail: 0.2, // aggregate vs sum of constituents
};
const FAIL_STATES = new Set(['STALE', 'CONFLICTING', 'UNCONFIRMED']);
const DAY = 86400000;
const WINDOWS = Object.freeze({ open_interest: 'snapshot', volume_24h: 'rolling-24h' });
const KEYS = Object.keys(WINDOWS);

/** Date-only strings cover the whole UTC day; full ISO timestamps with an offset are points. */
function span(s) {
  if (typeof s !== 'string') return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const start = Date.parse(`${s}T00:00:00Z`);
    if (Number.isNaN(start) || new Date(start).toISOString().slice(0, 10) !== s) return null;
    return [start, Date.parse(`${s}T23:59:59Z`)];
  }
  const iso = /^(\d{4})-(\d{2})-(\d{2})[Tt](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:[Zz]|[+-](?:[01]\d|2[0-3]):?[0-5]\d)$/.exec(s);
  if (!iso) return null;
  const t = Date.parse(s.toUpperCase());
  if (Number.isNaN(t)) return null;
  const day = Date.parse(`${iso[1]}-${iso[2]}-${iso[3]}T00:00:00Z`);
  if (Number.isNaN(day) || new Date(day).toISOString().slice(0, 10) !== `${iso[1]}-${iso[2]}-${iso[3]}`) return null;
  return [t, t];
}
function skewMinutes(a, b) {
  const x = span(a); const y = span(b);
  if (!x || !y) return Infinity;
  const gapMs = Math.max(0, x[0] - y[1], y[0] - x[1]);
  if (gapMs > 0 && (x[1] > x[0] || y[1] > y[0])) {
    // closest edges may hug a UTC day boundary: a date-only span's end edge sits at
    // 23:59:59, so the gap to next-morning point understates a cross-day skew
    const left = x[0] - y[1] >= y[0] - x[1] ? [x[0], y[1]] : [y[0], x[1]];
    const day = (t) => Math.floor(t / DAY);
    if (day(left[0]) !== day(left[1])) return Infinity;
  }
  return gapMs / 60000;
}
const rel = (v, ref) => (ref === 0 ? (v === 0 ? 0 : Infinity) : Math.abs(v - ref) / ref);
/** Cross-source divergence relative to the smaller value, so an under-claim diverges like an over-claim.
 * A zero primary against a nonzero independent stays at 100% (percent below the independent value). */
const divergence = (v, ref) => (v === 0 ? (ref === 0 ? 0 : 1) : Math.abs(v - ref) / Math.min(v, ref));
const finiteNonNegative = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const text = (s) => typeof s === 'string' && s.trim().length > 0;

/** Source identity for independence: trimmed, lowercased, inner whitespace collapsed. */
const normSource = (s) => (typeof s === 'string' ? s.trim().toLowerCase().replace(/\s+/g, ' ') : '');

/** Direct API calls (tests included) must pass a real instant, not undefined or a non-finite value. */
function requireClock(now) {
  if (!Number.isFinite(now)) throw new Error('invalid validation clock: use a finite instant with an explicit timezone');
}

/**
 * The one independent comparator used by both confirmation and hard divergence.
 * Eligible only for a finite nonnegative value from a nonempty, distinct source with a
 * timely valid observation, an asserted timestamp match and at most 60 minutes of skew.
 */
function independentComparator(m, ind, now) {
  if (!ind) return null;
  const problems = [];
  if (!finiteNonNegative(ind.value)) problems.push('value is not finite and nonnegative');
  const source = normSource(ind.source);
  if (!source) problems.push('source is empty');
  else if (source === normSource(m.source)) problems.push(`source "${ind.source}" is not independent`);
  const at = span(ind.observed_at);
  if (!at) problems.push(`observed_at "${ind.observed_at}" is not a date`);
  else if ((now - at[1]) / 3600000 > T.staleHours) problems.push(`observation is older than ${T.staleHours}h`);
  else if (at[0] - now > T.clockMs) problems.push('observation is future-dated');
  if (ind.timestamp_matched !== true) problems.push('timestamp is not matched');
  else if ([span(m.observed_at), at].some((interval) => interval && interval[0] !== interval[1])) problems.push('date-only timestamp cannot establish an intraday match');
  else if (skewMinutes(m.observed_at, ind.observed_at) > T.skewMinutes) problems.push(`timestamps skew more than ${T.skewMinutes}m`);
  return problems.length ? { eligible: false, reason: problems.join('; ') } : { eligible: true, value: ind.value, source: ind.source };
}

/** Validate one metric. rec = venue record; key = 'open_interest' | 'volume_24h'. Returns { state, issues }. */
function validateMetric(rec, key, now, { previous } = {}) {
  requireClock(now);
  if (!KEYS.includes(key)) throw new Error(`unknown metric "${key}"`);
  if (!rec || typeof rec !== 'object') return { state: 'UNCONFIRMED', issues: ['FAIL missing venue record'] };
  const m = rec[key];
  const issues = [];
  let state = 'ESTIMATED';
  const fail = (s, msg) => { issues.push(`FAIL ${msg}`); if (!FAIL_STATES.has(state)) state = s; };
  const warn = (msg) => issues.push(`WARN ${msg}`);
  if (!m || !finiteNonNegative(m.value) || !m.observed_at || !text(m.source) || !m.window) {
    return { state: 'UNCONFIRMED', issues: ['FAIL missing or invalid value, observed_at, source or window'] };
  }
  if (m.window !== WINDOWS[key]) {
    return { state: 'UNCONFIRMED', issues: [`FAIL expected window "${WINDOWS[key]}"`] };
  }
  const ind = rec.independent && rec.independent[key];
  // One eligible independent comparator gates both confirmation and hard divergence.
  const comparator = independentComparator(m, ind, now);
  const confirmed = !!(comparator && comparator.eligible && divergence(m.value, comparator.value) <= T.divWarn);
  const at = span(m.observed_at);
  if (!at) fail('UNCONFIRMED', `observed_at "${m.observed_at}" is not a date`);
  else if (at[0] - now > T.clockMs) fail('UNCONFIRMED', `observed_at "${m.observed_at}" is in the future`);
  else if ((now - at[1]) / 3600000 > T.staleHours) fail('STALE', `observed ${m.observed_at}, older than ${T.staleHours}h`);
  else if (at[0] > now) warn(`observed_at "${m.observed_at}" is ahead of the clock; not verifiable yet`);

  const tracked = rec.market_count;
  const zeroMarkets = tracked === 0
    || (tracked !== null && (!Number.isInteger(tracked) || tracked < 0));
  if (m.value > 0 && zeroMarkets && rec.aggregate_only !== true) {
    if (confirmed) warn('0 tracked markets, but a fresh, timestamp-matched independent source agrees within 25%');
    else fail('UNCONFIRMED', 'value > 0 with 0 tracked markets and no documented aggregate-only source');
  }
  const oiSpan = rec.open_interest ? span(rec.open_interest.observed_at) : null;
  const oiUsable = !oiSpan || (oiSpan[0] <= now && now - oiSpan[1] <= T.staleHours * 3600000);
  if (key === 'volume_24h' && turnoverAllowed(rec) && oiUsable) { // skewed timestamps: no ratio check; date-only is still a valid comparison
    const r = m.value / rec.open_interest.value;
    if (r > T.ratioFail && !confirmed) fail('UNCONFIRMED', `volume/OI ${r.toFixed(0)}x > ${T.ratioFail}x without independent confirmation`);
    else if (r > T.ratioWarn) warn(`volume/OI ${r.toFixed(0)}x > ${T.ratioWarn}x`);
  }
  if (comparator) {
    if (!comparator.eligible) {
      if (!finiteNonNegative(ind.value)) warn('independent value is missing or not a finite non-negative number');
      else warn(`independent comparator ignored: ${comparator.reason}`);
    } else {
      const d = divergence(m.value, comparator.value);
      if (d > T.divFail) fail('CONFLICTING', `diverges ${(d * 100).toFixed(0)}% from ${comparator.source}`);
      else if (d > T.divWarn) warn(`diverges ${(d * 100).toFixed(0)}% from ${comparator.source}`);
    }
  }
  if (previous != null && at) {
    const prior = span(previous.observed_at);
    const currentDay = Math.floor(at[0] / DAY) * DAY;
    if (!prior || prior[0] < currentDay - DAY || prior[1] >= currentDay
        || !finiteNonNegative(previous.value)
        || (previous.window != null && previous.window !== m.window)) {
      warn('ignored history: expected a non-negative value for the prior UTC day and the same window');
    } else if (previous.value >= 0) {
      const j = previous.value === 0 ? (m.value === 0 ? 1 : Infinity) : m.value / previous.value;
      if ((j > T.jump || j < 1 / T.jump) && !confirmed) fail('UNCONFIRMED', `${j === Infinity ? 'infinite' : j.toFixed(1)}x jump since ${previous.observed_at}, quarantined`);
    }
  }
  if (state === 'ESTIMATED' && confirmed && !issues.length) state = 'VERIFIED';
  return { state, issues };
}

/** Turnover and rankings only compare valid metrics observed close together. */
function turnoverAllowed(rec, now) {
  if (!rec || typeof rec !== 'object') return false;
  const oi = rec.open_interest;
  const vol = rec.volume_24h;
  if (!oi || !vol || !finiteNonNegative(oi.value) || oi.value <= 0 || !finiteNonNegative(vol.value)
      || !text(oi.source) || !text(vol.source)
      || oi.window !== WINDOWS.open_interest || vol.window !== WINDOWS.volume_24h) return false;
  if (now !== undefined) {
    const oiAt = span(oi.observed_at);
    const volAt = span(vol.observed_at);
    if (!oiAt || !volAt || oiAt[0] !== oiAt[1] || volAt[0] !== volAt[1]) return false;
    if (oiAt[0] > now || volAt[0] > now || now - oiAt[0] > T.staleHours * 3600000 || now - volAt[0] > T.staleHours * 3600000) return false;
  }
  return skewMinutes(oi.observed_at, vol.observed_at) <= T.skewMinutes;
}

/** Namespace identity {platform, namespace, parent}: unique, and a parent must exist as a venue's platform. */
function validateNamespaces(venues) {
  const issues = [];
  const seen = new Set();
  const names = new Set();
  for (const v of venues) {
    if (!v) continue;
    if (names.has(v.venue)) issues.push(`FAIL duplicate venue name "${v.venue}"`);
    names.add(v.venue);
  }
  const wellFormed = venues.filter((v) => v && v.namespace && typeof v.namespace === 'object');
  const platforms = new Set(wellFormed.filter((v) => !v.namespace.parent).map((v) => v.namespace.platform));
  for (const v of venues) {
    if (!v || !v.namespace || typeof v.namespace !== 'object') {
      issues.push(`FAIL ${(v && v.venue) || '<unknown>'}: missing namespace`);
      continue;
    }
    const { platform, namespace, parent } = v.namespace;
    if (!platform || typeof platform !== 'string') issues.push(`FAIL ${v.venue || '<unknown>'}: missing namespace platform`);
    if (typeof namespace !== 'string') {
      issues.push(`FAIL ${v.venue || '<unknown>'}: missing namespace id`);
      continue;
    }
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
  for (const v of venues) {
    if (!v || !v.namespace || typeof v.namespace !== 'object') throw new Error(`${(v && v.venue) || '<unknown>'}: missing namespace`);
  }
  const parents = venues.filter((v) => !v.namespace.parent);
  for (const v of venues) {
    if (!v.namespace.parent) continue;
    const inside = parents.filter((p) => p.namespace.platform === v.namespace.parent && p.scope !== 'core');
    if (inside.length) throw new Error(`${v.venue} is inside ${inside.map((p) => p.venue).join(', ')} (scope "${inside[0].scope}"): parent+child would double count`);
  }
  return venues.reduce((s, v) => {
    const metric = v[key];
    if (!metric || !finiteNonNegative(metric.value)) throw new Error(`${v.venue} has no valid ${key}`);
    return s + metric.value;
  }, 0);
}

/** Published aggregate vs the sum of its constituents. */
function checkConstituents(total, parts) {
  if (!finiteNonNegative(total) || !Array.isArray(parts) || !parts.length || !parts.every(finiteNonNegative)) return 'fail';
  const sum = parts.reduce((a, b) => a + b, 0);
  if (!finiteNonNegative(sum)) return 'fail';
  if (total === 0) return sum === 0 ? 'ok' : 'fail';
  const d = rel(sum, total);
  return d > T.sumFail ? 'fail' : d > T.sumWarn ? 'warn' : 'ok';
}

function fmt(v) {
  const [n, u] = v >= 1e9 ? [v / 1e9, 'B'] : v >= 1e6 ? [v / 1e6, 'M'] : [v / 1e3, 'K'];
  return `~$${n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(n >= 1e1 && u === 'B' ? 2 : 0) : n.toFixed(2)}${u}`;
}
const render = (value, state) => (FAIL_STATES.has(state) ? 'N/A' : fmt(value));

function parseCell(cell) {
  const s = stripMarkdown(cell).replace(/[‖†‡§¶]/g, '').trim();
  if (s === 'N/A') return 'N/A';
  const m = /^~?\$(\d+(?:\.\d+)?)([BMK]?)$/.exec(s);
  if (!m) return null;
  const value = Number(m[1]) * { B: 1e9, M: 1e6, K: 1e3, '': 1 }[m[2]];
  return finiteNonNegative(value) ? value : null;
}

/** history = { "<venue>": { open_interest|volume_24h: { value, observed_at } } } from the prior day; absent = no jump check. */
function validateAll(data, now, history = {}) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Array.isArray(data.venues)) {
    return { results: [], namespaceIssues: ['FAIL venues must be an array'], aggregateIssues: [] };
  }
  const hist = history && typeof history === 'object' && !Array.isArray(history) ? history : {};
  const results = data.venues.map((v) => {
    const prev = (v && hist[v.venue]) || {};
    return {
      venue: (v && v.venue) || '<unknown>',
      open_interest: validateMetric(v, 'open_interest', now, { previous: prev.open_interest }),
      volume_24h: validateMetric(v, 'volume_24h', now, { previous: prev.volume_24h }),
      turnover: turnoverAllowed(v, now),
    };
  });
  const aggregateIssues = [];
  for (const key of ['open_interest', 'volume_24h']) {
    try { aggregate(data.venues, key); } catch (e) { aggregateIssues.push(`FAIL ${key}: ${e.message}`); }
  }
  if (Object.hasOwn(data, 'aggregates') && !Array.isArray(data.aggregates)) {
    aggregateIssues.push('FAIL aggregates must be an array');
  }
  const resultsByVenue = new Map(results.map((r) => [r.venue, r]));
  // Optional published totals: data.aggregates = [{ name, key, total, venues: [venue names] }]
  for (const a of Array.isArray(data.aggregates) ? data.aggregates : []) {
    if (!a || typeof a !== 'object') {
      aggregateIssues.push('FAIL malformed aggregate entry');
      continue;
    }
    const label = `${a.name} ${a.key}`;
    if (!KEYS.includes(a.key)) {
      aggregateIssues.push(`FAIL ${label}: unknown metric`);
      continue;
    }
    if (!Array.isArray(a.venues) || !a.venues.length) {
      aggregateIssues.push(`FAIL ${label}: ${Array.isArray(a.venues) ? 'constituent list must be non-empty' : 'venues must be an array'}`);
      continue;
    }
    const names = a.venues;
    if (new Set(names).size !== names.length) {
      aggregateIssues.push(`FAIL ${label}: duplicate constituent`);
      continue;
    }
    const missing = [];
    const parts = names.map((n) => {
      const venue = data.venues.find((v) => v && v.venue === n);
      const metric = venue && venue[a.key];
      if (!metric || !finiteNonNegative(metric.value)) { missing.push(n); return 0; }
      return metric.value;
    });
    if (missing.length) {
      aggregateIssues.push(`FAIL ${label}: missing or invalid constituent ${missing.join(', ')}`);
      continue;
    }
    const unpublishable = names.filter((n) => {
      const r = resultsByVenue.get(n);
      return !r || FAIL_STATES.has(r[a.key].state);
    });
    if (unpublishable.length) {
      aggregateIssues.push(`FAIL ${label}: constituent ${unpublishable.join(', ')} is not publishable`);
      continue;
    }
    const c = checkConstituents(a.total, parts);
    if (c !== 'ok') aggregateIssues.push(`${c === 'fail' ? 'FAIL' : 'WARN'} ${label}: total ${a.total} vs sum of parts ${parts.reduce((x, y) => x + y, 0)}`);
  }
  return { results, namespaceIssues: validateNamespaces(data.venues), aggregateIssues };
}

/** The published table must show N/A exactly where the validator fails, and the recorded value (within 10%) elsewhere. */
function checkTable(markdown, data, results) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.venues) || !Array.isArray(results)) return ['malformed venue data'];
  const lines = markdown.split('\n');
  const h = lines.findIndex((l, i) => l.startsWith('|') && /^\|[\s:|-]+\|$/.test((lines[i + 1] || '').trim()));
  if (h < 0) return ['no comparison table'];
  const { header, rows } = parseTable(lines, h);
  const labels = header.map(stripMarkdown);
  const venueLabel = labels.includes('Venue') ? 'Venue' : 'Name';
  const badCols = [venueLabel, 'Open Interest', '24h Volume'].filter((name) => labels.filter((c) => c === name).length !== 1);
  if (badCols.length) return [`missing or duplicate metric column: ${badCols.join(', ')}`];
  const idx = {
    venue: labels.indexOf(venueLabel),
    open_interest: labels.indexOf('Open Interest'),
    volume_24h: labels.indexOf('24h Volume'),
  };
  const errors = [];
  const isRowFor = (row, venue) => stripMarkdown(row[idx.venue]) === venue || stripMarkdown(row[idx.venue]).startsWith(`${venue} `);
  // A row belongs to the longest venue name it matches, so "Foo Pro" is not read as a second "Foo" row.
  const named = data.venues.filter((v) => v && typeof v.venue === 'string' && v.venue);
  const venueFor = (row) => named.filter((v) => isRowFor(row, v.venue)).sort((a, b) => b.venue.length - a.venue.length)[0];
  for (const v of data.venues) {
    if (!v || typeof v.venue !== 'string' || !v.venue) { errors.push('<unknown>: malformed venue entry'); continue; }
    const matches = rows.filter((r) => venueFor(r) === v);
    const row = matches[0];
    if (!row) { errors.push(`${v.venue}: no table row`); continue; }
    if (matches.length > 1) errors.push(`${v.venue}: ${matches.length} table rows, expected one`);
    const res = results.find((r) => r.venue === v.venue);
    if (!res) { errors.push(`${v.venue}: no validation result`); continue; }
    for (const key of ['open_interest', 'volume_24h']) {
      const got = parseCell(row[idx[key]]);
      const failed = FAIL_STATES.has(res[key].state);
      const recorded = v[key] && v[key].value;
      if (failed && got !== 'N/A') errors.push(`${v.venue} ${key}: ${res[key].state} but table shows "${row[idx[key]]}", expected N/A`);
      else if (!failed && (typeof recorded !== 'number' || !Number.isFinite(recorded))) errors.push(`${v.venue} ${key}: missing recorded value`);
      else if (!failed && (got === 'N/A' || got === null || rel(got, recorded) > 0.1)) errors.push(`${v.venue} ${key}: table "${row[idx[key]]}" does not match recorded ${fmt(recorded)}`);
    }
  }
  for (const row of rows) {
    if (!named.some((v) => isRowFor(row, v.venue))) errors.push(`${stripMarkdown(row[idx.venue])}: no recorded metrics`);
  }
  return errors;
}

/** Date.parse rolls 2026-02-30 over to March 2; require the leading YYYY-MM-DD to be a real calendar day. */
function realCalendarDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (!m) return true; // not an ISO calendar prefix; Date.parse decides
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
}
function main(argv) {
  const known = new Set(['--json', '--now']);
  let sawNow = false;
  let rawNow = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (!known.has(argv[i])) {
      console.error(`Unknown argument: ${argv[i]}`);
      console.error('Usage: validate_perp_metrics.js [--now ISO] [--json]');
      return 2;
    }
    if (argv[i] === '--now') {
      if (sawNow) {
        console.error('Duplicate argument: --now');
        return 2;
      }
      sawNow = true;
      rawNow = argv[i + 1];
      i += 1;
    }
  }
  const root = path.join(__dirname, '..', 'data', 'tables');
  let data;
  try {
    data = JSON.parse(fs.readFileSync(path.join(root, 'perp_metrics.json'), 'utf8'));
  } catch (e) {
    console.error(`Cannot read perp_metrics.json: ${e.message}`);
    return 1;
  }
  if (!data || typeof data !== 'object' || !Array.isArray(data.venues)) {
    console.error('perp_metrics.json must be an object with a venues array');
    return 1;
  }
  if (!data.venues.length) {
    console.error('perp_metrics.json has no venues');
    return 1;
  }
  if (!data.venues.every((v) => v && typeof v === 'object' && typeof v.venue === 'string' && v.venue && v.namespace && typeof v.namespace === 'object')) {
    console.error('perp_metrics.json has malformed venue entries (each needs venue and namespace)');
    return 1;
  }
  let now;
  if (sawNow) {
    // span() covers a date-only --now as that whole UTC day and requires a zone on full timestamps
    // (zone-less Date.parse would read host-local time), so the clock is the same on every machine.
    const at = rawNow && !rawNow.startsWith('--') ? span(rawNow) : null;
    now = at ? at[1] : NaN;
    if (!Number.isFinite(now)) {
      console.error('--now needs a valid ISO timestamp with a timezone (e.g. 2026-12-06T05:50:00Z) or a date');
      return 2;
    }
  } else {
    now = typeof data.as_of === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.as_of) && realCalendarDay(data.as_of)
      ? Date.parse(`${data.as_of}T23:59:59Z`) : NaN;
    if (!Number.isFinite(now)) {
      console.error('perp_metrics.json as_of is missing or not a date');
      return 2;
    }
  }
  const hp = path.join(root, 'perp_metrics.history.json');
  let history = {};
  if (fs.existsSync(hp)) {
    try {
      history = JSON.parse(fs.readFileSync(hp, 'utf8'));
    } catch (e) {
      console.error(`Cannot read perp_metrics.history.json: ${e.message}`);
      return 1;
    }
    if (!history || typeof history !== 'object' || Array.isArray(history)) {
      console.error('perp_metrics.history.json must be an object keyed by venue');
      return 1;
    }
  }
  const { results, namespaceIssues, aggregateIssues } = validateAll(data, now, history);
  let markdown;
  try {
    markdown = fs.readFileSync(path.join(root, 'PERP_DEXES.md'), 'utf8');
  } catch (e) {
    console.error(`Cannot read PERP_DEXES.md: ${e.message}`);
    return 1;
  }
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
module.exports = { validateMetric, validateNamespaces, validateAll, aggregate, checkConstituents, turnoverAllowed, render, checkTable, skewMinutes, main, T };
