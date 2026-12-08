// Targeted, deterministic mutations. Do not edit the input validator or execute repo/network writes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cases = require('./perp-metrics-hardening.cjs');

const validatorPath = path.resolve(__dirname, '../scripts/validate_perp_metrics.js');
const original = fs.readFileSync(validatorPath, 'utf8');
const mutations = [
  ['remove primary future rejection',
    'if (at.start > now && (!at.exact || at.start - now > T.clockMs))',
    'if (false)',
    'primary future beyond grace is quarantined instead of VERIFIED'],
  ['remove primary grace warning',
    'else if (at.start > now) warn(',
    'else if (false) warn(',
    'primary grace boundary is warning-only and never groups future points'],
  ['accept negative monetary inputs',
    'Number.isFinite(n) && n >= 0',
    'Number.isFinite(n)',
    'negative primary volume is quarantined and only N/A may publish'],
  ['accept non-finite monetary inputs',
    'Number.isFinite(n) && n >= 0',
    "typeof n === 'number' && !(n < 0)",
    'primary amount rejects NaN, infinities and strings, but accepts zero'],
  ['let JS normalize invalid dates',
    ' || new Date(start).toISOString().slice(0, 10) !== match[1]',
    '',
    'dates reject overflow, non-ISO or zone-less times, and invalid clocks'],
  ['drop the actual independent time difference',
    '&& skewMinutes(m.observed_at, ind.observed_at) <= T.skewMinutes',
    '',
    'claimed match requires measured skew of at most 60 minutes'],
  ['allow the independent point after now',
    'at.start <= now && now - at.start',
    'now - at.start',
    'future independent point does not confirm even within grace'],
  ['ignore independent freshness',
    ' && now - at.start <= T.staleHours * 3600000',
    '',
    'stale, malformed, wrong-window or future independent observations only warn'],
  ['allow an unmatched point to veto publication',
    'if (!comparable) {',
    'if (!comparable && !(d > T.divFail)) {',
    'stale, malformed, wrong-window or future independent observations only warn'],
  ['treat a date-only stamp as exact',
    'end: start + DAY - 1, exact: false',
    'end: start + DAY - 1, exact: true',
    'date-only stamps allow display but not corroboration, turnover or sums'],
  ['use quarantined OI in ratios',
    "&& !FAIL_STATES.has(validateMetric(rec, 'open_interest', now, { previous: previousOI }).state)",
    '',
    'turnover skips zero, bad, quarantined or misaligned open interest'],
  ['allow same-day history',
    ' || prior.end >= currentDay',
    '',
    'history uses only the prior UTC day and compatible, non-negative values'],
  ['allow duplicate constituents',
    "if (new Set(a.venues).size !== a.venues.length) throw new Error('duplicate constituent');",
    '',
    'named totals fail on missing, duplicate or empty constituents'],
  ['silently omit an unknown constituent',
    'const subset = a.venues.map((name) => {',
    'const subset = a.venues.filter((name) => registered.has(name)).map((name) => {',
    'named totals fail on missing, duplicate or empty constituents'],
  ['include a quarantined constituent',
    'if (FAIL_STATES.has(getResult(v).state)) throw new Error(',
    'if (false) throw new Error(',
    'declared totals reject failed rows, including a history quarantine'],
  ['ignore the total/constituent skew',
    'if (latest - earliest > T.skewMinutes * 60000)',
    'if (false)',
    'declared totals require matched windows and a common 60-minute span'],
  ['allow platform-wide parent + child totals',
    "if (p && p.scope !== 'core') throw new Error(",
    'if (false) throw new Error(',
    'named sums refuse overlapping or duplicate namespace, accept explicitly disjoint core and child'],
  ['accept malformed numeric cells via substring matching',
    'const m = /^~?\\$(\\d+(?:\\.\\d+)?)([BMK]?)$/.exec(s);',
    'const m = /\\$(\\d+(?:\\.\\d+)?)([BMK]?)/.exec(s);',
    'table rejects negative cells, unofficial N/A, missing headers and duplicate or unknown rows'],
  ['allow a failed row to retain a published number',
    "if (failed && got !== 'N/A') errors.push(",
    "if (false) errors.push(",
    'unchanged 20-row snapshot keeps both Vest cells N/A and does not build a sum'],
];

let killed = 0;
const validator = require(validatorPath);
for (const test of Object.values(cases)) test(validator); // A broken control must never count as a kill.
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'perp-mutations-'));
try {
  fs.mkdirSync(path.join(temp, 'scripts'));
  fs.mkdirSync(path.join(temp, 'frontend/src/lib'), { recursive: true });
  fs.copyFileSync(path.resolve(__dirname, '../frontend/src/lib/table-parse.js'), path.join(temp, 'frontend/src/lib/table-parse.js'));
  for (const [i, [label, from, to, testName]] of mutations.entries()) {
    assert.equal(original.split(from).length - 1, 1, `Mutation anchor must be unique: ${label}`);
    const file = path.join(temp, 'scripts', `mutant-${i}.js`);
    fs.writeFileSync(file, original.replace(from, () => to)); // keep literal $ in replacement
    const mutant = require(file); // Syntax/require errors are harness failures, not kills.
    assert.equal(typeof cases[testName], 'function', testName);
    try {
      cases[testName](mutant);
      console.error(`SURVIVED ${label}`);
    } catch (e) {
      if (e.code !== 'ERR_ASSERTION') throw e; // Only a test assertion counts.
      killed++;
      console.log(`KILLED ${label}`);
    }
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
console.log(`${killed}/${mutations.length} targeted mutants killed`);
process.exitCode = killed === mutations.length ? 0 : 1;
