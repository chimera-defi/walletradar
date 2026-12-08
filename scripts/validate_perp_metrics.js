#!/usr/bin/env node
/**
 * Fail-closed validator for the perp DEX numbers (data/tables/perp_metrics.json -> PERP_DEXES.md).
 *   bun scripts/validate_perp_metrics.js [--now ISO] [--json]
 * The default clock is the end of as_of in UTC for repeatable snapshot checks.
 * STALE, CONFLICTING and UNCONFIRMED render N/A.
 */
const fs = require('node:fs');
const path = require('node:path');
const { parseTable, stripMarkdown } = require('../frontend/src/lib/table-parse.js');

const T = {
  staleHours: 24, skewMinutes: 60, jump: 5,
  ratioWarn: 20, ratioFail: 50, // 24h volume / open interest
  divWarn: 0.25, divFail: 1.0, // relative to the independent value
  clockMs: 5 * 60000, // positive clock skew is warning-only within this grace
  sumWarn: 0.05, sumFail: 0.2, // aggregate vs sum of constituents
};
const DAY = 86400000;
const WINDOWS = Object.freeze({ open_interest: 'snapshot', volume_24h: 'rolling-24h' });
const KEYS = Object.keys(WINDOWS);
const FAIL_STATES = new Set(['STALE', 'CONFLICTING', 'UNCONFIRMED']);
const amount = (n) => Number.isFinite(n) && n >= 0;
const text = (s) => typeof s === 'string' && s.trim().length > 0;
const rel = (v, ref) => ref === 0 ? (v === 0 ? 0 : Infinity) : Math.abs(v - ref) / ref;

/** A UTC calendar day or an ISO point with an explicit offset. Reject normalized impossible dates. */
function span(s) {
  if (typeof s !== 'string') return null;
  const match = /^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.exec(s);
  if (!match || match[0] !== s) return null;
  const start = Date.parse(`${match[1]}T00:00:00Z`);
  if (!Number.isFinite(start) || new Date(start).toISOString().slice(0, 10) !== match[1]) return null;
  if (s === match[1]) return { start, end: start + DAY - 1, exact: false };
  const point = Date.parse(s);
  return Number.isFinite(point) ? { start: point, end: point, exact: true } : null;
}
function skewMinutes(a, b) {
  const x = span(a); const y = span(b);
  return x?.exact && y?.exact ? Math.abs(x.start - y.start) / 60000 : Infinity;
}
function requireClock(now) {
  if (!Number.isFinite(now)) throw new Error('invalid validation clock: use a finite instant with an explicit timezone');
}
function freshPoint(at, now) {
  return at?.exact && at.start <= now && now - at.start <= T.staleHours * 3600000;
}
function metricShape(m, key) {
  return !!m && amount(m.value) && text(m.source) && m.window === WINDOWS[key];
}

/** Math inputs must be usable on their own, not just within an hour of each other. */
function turnoverInputs(rec, now) {
  return metricShape(rec.open_interest, 'open_interest') && rec.open_interest.value > 0
    && metricShape(rec.volume_24h, 'volume_24h')
    && freshPoint(span(rec.open_interest.observed_at), now) && freshPoint(span(rec.volume_24h.observed_at), now)
    && skewMinutes(rec.open_interest.observed_at, rec.volume_24h.observed_at) <= T.skewMinutes;
}

function validateMetric(rec, key, now, { previous, previousOI } = {}) {
  requireClock(now);
  if (!KEYS.includes(key)) throw new Error(`unknown metric "${key}"`);
  const m = rec[key];
  const issues = [];
  let state = 'ESTIMATED';
  const fail = (s, msg) => { issues.push(`FAIL ${msg}`); if (!FAIL_STATES.has(state)) state = s; };
  const warn = (msg) => issues.push(`WARN ${msg}`);
  if (!m || !amount(m.value)) return { state: 'UNCONFIRMED', issues: ['FAIL expected a finite non-negative numeric value'] };
  if (!text(m.source) || m.window !== WINDOWS[key]) {
    return { state: 'UNCONFIRMED', issues: [`FAIL expected a source and window "${WINDOWS[key]}"`] };
  }
  const at = span(m.observed_at);
  if (!at) return { state: 'UNCONFIRMED', issues: ['FAIL invalid observed_at (expected UTC date or ISO timestamp with offset)'] };
  if (at.start > now && (!at.exact || at.start - now > T.clockMs)) fail('UNCONFIRMED', `future observed_at "${m.observed_at}" is outside allowed clock grace`);
  else if (at.start > now) warn(`future observed_at "${m.observed_at}" within clock grace; display only`);
  else if (now - at.end > T.staleHours * 3600000) fail('STALE', `observed ${m.observed_at}, older than ${T.staleHours}h`);
  if (FAIL_STATES.has(state)) return { state, issues };

  const ind = rec.independent?.[key];
  let confirmed = false;
  if (ind != null) {
    const indAt = span(ind.observed_at);
    const comparable = metricShape(ind, key) && ind.source.trim().toLowerCase() !== m.source.trim().toLowerCase()
      && ind.timestamp_matched === true && freshPoint(at, now) && freshPoint(indAt, now)
      && skewMinutes(m.observed_at, ind.observed_at) <= T.skewMinutes;
    const d = amount(ind.value) ? rel(m.value, ind.value) : null;
    if (!comparable) {
      warn(`independent source is not comparable (value, source, window, freshness or timestamp match)${d != null && d > T.divWarn ? `; divergence ${(d * 100).toFixed(0)}%` : ''}`);
    } else if (d > T.divFail) fail('CONFLICTING', `diverges ${(d * 100).toFixed(0)}% from ${ind.source}`);
    else if (d > T.divWarn) warn(`diverges ${(d * 100).toFixed(0)}% from ${ind.source}`);
    else confirmed = true;
  }
  if (m.value > 0 && rec.market_count === 0 && rec.aggregate_only !== true) {
    if (confirmed) warn('0 tracked markets, but a fresh, timestamp-matched independent source agrees within 25%');
    else fail('UNCONFIRMED', 'value > 0 with 0 tracked markets and no documented aggregate-only source');
  }
  if (key === 'volume_24h' && turnoverInputs(rec, now)
      && !FAIL_STATES.has(validateMetric(rec, 'open_interest', now, { previous: previousOI }).state)) {
    const r = m.value / rec.open_interest.value;
    if (r > T.ratioFail && !confirmed) fail('UNCONFIRMED', `volume/OI ${r.toFixed(0)}x > ${T.ratioFail}x without independent confirmation`);
    else if (r > T.ratioWarn) warn(`volume/OI ${r.toFixed(0)}x > ${T.ratioWarn}x`);
  }
  if (previous != null && at.start <= now) {
    const prior = span(previous.observed_at);
    const currentDay = Math.floor(at.start / DAY) * DAY;
    if (!prior || prior.start < currentDay - DAY || prior.end >= currentDay || !amount(previous.value)
        || (previous.window != null && previous.window !== m.window)) {
      warn('ignored history: expected a non-negative value for the prior UTC day and the same window');
    } else if (previous.value > 0) {
      const j = m.value / previous.value;
      if ((j > T.jump || j < 1 / T.jump) && !confirmed) fail('UNCONFIRMED', `${j.toFixed(1)}x jump since ${previous.observed_at}, quarantined`);
    }
  }
  if (state === 'ESTIMATED' && confirmed && !issues.length) state = 'VERIFIED';
  return { state, issues };
}

function usableTurnover(rec, now, getResult) {
  return turnoverInputs(rec, now) && KEYS.every((key) => !FAIL_STATES.has(getResult(key).state));
}
function turnoverAllowed(rec, now = Date.now()) {
  requireClock(now);
  return usableTurnover(rec, now, (key) => validateMetric(rec, key, now));
}

/** Each platform has one root; an explicitly scoped core is disjoint from its named children. */
function validateNamespaces(venues) {
  const issues = [];
  const names = new Set(); const ids = new Set(); const roots = new Set();
  const children = [];
  for (const v of venues) {
    if (!text(v.venue) || names.has(v.venue)) issues.push(`FAIL missing or duplicate venue name "${v.venue}"`);
    names.add(v.venue);
    const n = v.namespace;
    if (!n || !text(n.platform) || n.platform !== n.platform.trim()
        || typeof n.namespace !== 'string' || n.namespace !== n.namespace.trim()
        || (n.parent != null && !text(n.parent))) {
      issues.push(`FAIL ${v.venue}: invalid namespace metadata`);
      continue;
    }
    const id = JSON.stringify([n.platform, n.namespace]);
    if (ids.has(id)) issues.push(`FAIL duplicate namespace ${n.platform}/${n.namespace} (${v.venue})`);
    ids.add(id);
    if (n.parent != null) {
      children.push(v);
      if (n.platform !== n.parent || !n.namespace || v.scope !== 'venue') issues.push(`FAIL ${v.venue}: invalid child namespace or scope`);
    } else {
      if (roots.has(n.platform)) issues.push(`FAIL multiple roots for platform "${n.platform}"`);
      roots.add(n.platform);
      if (!['core', 'all', 'venue'].includes(v.scope)) issues.push(`FAIL ${v.venue}: unknown root scope "${v.scope}"`);
    }
  }
  for (const v of children) {
    if (!roots.has(v.namespace.parent)) issues.push(`FAIL ${v.venue}: parent "${v.namespace.parent}" is not a listed platform`);
  }
  return issues;
}

function assertDisjoint(venues) {
  const roots = new Map(venues.filter((v) => v.namespace.parent == null).map((v) => [v.namespace.platform, v]));
  for (const v of venues) {
    const p = roots.get(v.namespace.parent);
    if (p && p.scope !== 'core') throw new Error(`${v.venue} is inside ${p.venue} (scope "${p.scope}"): parent+child would double count`);
  }
}

function sumEligible(venues, key, now, getResult, totalAt) {
  let earliest = totalAt?.start ?? Infinity;
  let latest = totalAt?.start ?? -Infinity;
  let sum = 0;
  for (const v of venues) {
    const m = v[key];
    if (FAIL_STATES.has(getResult(v).state)) throw new Error(`${v.venue} ${key} is not publishable`);
    const at = span(m.observed_at);
    if (!freshPoint(at, now)) throw new Error(`${v.venue} ${key} needs a fresh exact timestamp`);
    earliest = Math.min(earliest, at.start);
    latest = Math.max(latest, at.start);
    sum += m.value;
  }
  if (!amount(sum)) throw new Error('invalid constituent sum');
  if (latest - earliest > T.skewMinutes * 60000) throw new Error('constituent/total timestamps exceed allowed skew');
  return sum;
}

/** Safe sum for a complete, namespace-validated set of venues. */
function aggregate(venues, key, now = Date.now()) {
  requireClock(now);
  if (!KEYS.includes(key) || !venues.length) throw new Error('aggregate needs a known metric and non-empty venues');
  const issues = validateNamespaces(venues);
  if (issues.length) throw new Error(issues.join(' | '));
  assertDisjoint(venues);
  return sumEligible(venues, key, now, (v) => validateMetric(v, key, now));
}

function checkConstituents(total, parts) {
  if (!amount(total) || !parts.length || !parts.every(amount)) return 'fail';
  const sum = parts.reduce((a, b) => a + b, 0);
  if (!amount(sum)) return 'fail';
  const d = rel(sum, total);
  return d > T.sumFail ? 'fail' : d > T.sumWarn ? 'warn' : 'ok';
}

function fmt(v) {
  const [n, u] = v >= 1e9 ? [v / 1e9, 'B'] : v >= 1e6 ? [v / 1e6, 'M'] : [v / 1e3, 'K'];
  return `~$${n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(u === 'B' ? 2 : 0) : n.toFixed(2)}${u}`;
}
const render = (value, state) => (FAIL_STATES.has(state) || !amount(value) ? 'N/A' : fmt(value));

function parseCell(cell) {
  const s = stripMarkdown(cell).replace(/[‖†‡§¶]/g, '').trim();
  if (s === 'N/A') return 'N/A';
  const m = /^~?\$(\d+(?:\.\d+)?)([BMK]?)$/.exec(s);
  if (!m) return null;
  const n = Number(m[1]) * { B: 1e9, M: 1e6, K: 1e3, '': 1 }[m[2]];
  return amount(n) ? n : null;
}

/** Optional history is keyed by venue and metric, with value and observed_at from the prior UTC day. */
function validateAll(data, now, history = {}) {
  requireClock(now);
  const results = data.venues.map((v) => {
    const prev = Object.hasOwn(history, v.venue) ? history[v.venue] || {} : {};
    const result = {
      venue: v.venue,
      open_interest: validateMetric(v, 'open_interest', now, { previous: prev.open_interest }),
      volume_24h: validateMetric(v, 'volume_24h', now, { previous: prev.volume_24h, previousOI: prev.open_interest }),
    };
    return { ...result, turnover: usableTurnover(v, now, (key) => result[key]) };
  });
  const namespaceIssues = validateNamespaces(data.venues);
  const aggregateIssues = [];
  // Check topology on the whole table, without treating the whole table as a publishable sum.
  if (!namespaceIssues.length) {
    try { assertDisjoint(data.venues); } catch (e) { aggregateIssues.push(`FAIL ${e.message}`); }
  }
  const registered = new Map(data.venues.map((v, i) => [v.venue, [v, results[i]]]));
  if (Object.hasOwn(data, 'aggregates') && !Array.isArray(data.aggregates)) {
    aggregateIssues.push('FAIL aggregates must be an array');
    return { results, namespaceIssues, aggregateIssues };
  }
  for (const a of data.aggregates || []) {
    const label = `${a?.name ?? '<unnamed>'} ${a?.key ?? '<unknown>'}`;
    try {
      if (namespaceIssues.length) throw new Error('invalid venue catalog');
      if (!a || !text(a.name) || !KEYS.includes(a.key) || !amount(a.total)) throw new Error('invalid aggregate name, metric or total');
      if (!Array.isArray(a.venues) || !a.venues.length) throw new Error('expected a non-empty constituent list');
      if (new Set(a.venues).size !== a.venues.length) throw new Error('duplicate constituent');
      const totalAt = span(a.observed_at);
      if (a.window !== WINDOWS[a.key] || !freshPoint(totalAt, now)) throw new Error('total needs the metric window and a fresh exact timestamp');
      const subset = a.venues.map((name) => {
        if (!registered.has(name)) throw new Error(`unknown constituent "${name}"`);
        return registered.get(name)[0];
      });
      assertDisjoint(subset);
      const sum = sumEligible(subset, a.key, now, (v) => registered.get(v.venue)[1][a.key], totalAt);
      const c = checkConstituents(a.total, [sum]);
      if (c !== 'ok') aggregateIssues.push(`${c === 'fail' ? 'FAIL' : 'WARN'} ${label}: total ${a.total} vs sum of parts ${sum}`);
    } catch (e) { aggregateIssues.push(`FAIL ${label}: ${e.message}`); }
  }
  return { results, namespaceIssues, aggregateIssues };
}

/** Comparison cells must show N/A for failed metrics and recorded values (within 10%) everywhere else. */
function checkTable(markdown, data, results) {
  const lines = markdown.split('\n');
  const h = lines.findIndex((l, i) => l.startsWith('|') && /^\|[\s:|-]+\|$/.test((lines[i + 1] || '').trim()));
  if (h < 0) return ['no comparison table'];
  const { header, rows } = parseTable(lines, h);
  const labels = header.map(stripMarkdown);
  if (['Open Interest', '24h Volume'].some((name) => labels.filter((c) => c === name).length !== 1)) return ['missing or duplicate metric columns'];
  const idx = { open_interest: labels.indexOf('Open Interest'), volume_24h: labels.indexOf('24h Volume') };
  const errors = [];
  const byVenue = new Map(data.venues.map((v, i) => [v.venue, [v, results[i]]]));
  const seen = new Set();
  for (const row of rows) {
    const label = stripMarkdown(row[0]);
    const name = byVenue.has(label) ? label : label.replace(/ \([^()]+\)$/, '');
    if (!byVenue.has(name)) { errors.push(`${label}: unknown table venue`); continue; }
    if (seen.has(name)) { errors.push(`${name}: duplicate table row`); continue; }
    seen.add(name);
    const [v, res] = byVenue.get(name);
    for (const key of KEYS) {
      const got = parseCell(row[idx[key]]);
      const failed = FAIL_STATES.has(res[key].state);
      if (failed && got !== 'N/A') errors.push(`${name} ${key}: ${res[key].state} but table shows "${row[idx[key]]}", expected N/A`);
      else if (!failed && (typeof got !== 'number' || rel(got, v[key].value) > 0.1)) errors.push(`${name} ${key}: table "${row[idx[key]]}" does not match recorded ${fmt(v[key].value)}`);
    }
  }
  for (const name of byVenue.keys()) if (!seen.has(name)) errors.push(`${name}: no table row`);
  return errors;
}

function main(argv) {
  const root = path.join(__dirname, '..', 'data', 'tables');
  const data = JSON.parse(fs.readFileSync(path.join(root, 'perp_metrics.json'), 'utf8'));
  const ni = argv.indexOf('--now');
  const at = span(ni >= 0 ? argv[ni + 1] : data.as_of);
  if (!at || at.exact !== (ni >= 0)) throw new Error(ni >= 0 ? 'invalid --now: expected an ISO timestamp with offset' : 'invalid as_of: expected a UTC calendar date');
  const hp = path.join(root, 'perp_metrics.history.json');
  const history = fs.existsSync(hp) ? JSON.parse(fs.readFileSync(hp, 'utf8')) : {};
  const { results, namespaceIssues, aggregateIssues } = validateAll(data, at.end, history);
  const tableErrors = checkTable(fs.readFileSync(path.join(root, 'PERP_DEXES.md'), 'utf8'), data, results);
  const errs = [...namespaceIssues, ...aggregateIssues.filter((i) => i.startsWith('FAIL')), ...tableErrors];
  if (argv.includes('--json')) console.log(JSON.stringify({ results, namespaceIssues, aggregateIssues, tableErrors }, null, 1));
  else {
    for (const r of results) {
      for (const k of KEYS) {
        if (r[k].state !== 'ESTIMATED' || r[k].issues.length) {
          console.log(`${r[k].state.padEnd(11)} ${r.venue} ${k}\n    ${r[k].issues.join('\n    ') || 'ok'}`);
        }
      }
    }
    for (const w of aggregateIssues.filter((i) => i.startsWith('WARN'))) console.log(w);
    for (const e of errs) console.log(`ERROR ${e}`);
    console.log(`${results.length} venues, ${errs.length} errors`);
  }
  return errs.length ? 1 : 0;
}
if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch (e) { console.error(`ERROR ${e.message}`); process.exitCode = 1; }
}
module.exports = { validateMetric, validateNamespaces, validateAll, aggregate, checkConstituents, turnoverAllowed, render, checkTable, skewMinutes, T };
