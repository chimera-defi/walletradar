const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const NOW = Date.parse('2026-12-07T06:00:00Z');
const RECENT = '2026-12-07T05:45:00Z';
const volume = (value = 100, observed_at = RECENT) => ({ value, observed_at, source: 'primary', window: 'rolling-24h' });
const oi = (value = 100, observed_at = RECENT) => ({ value, observed_at, source: 'primary', window: 'snapshot' });
const corroborate = (data = {}) => ({ volume_24h: { ...volume(), source: 'other', timestamp_matched: true, ...data } });
const venue = (o = {}) => ({ venue: 'X', namespace: { platform: 'x', namespace: '', parent: null },
  scope: 'venue', market_count: 10, volume_24h: volume(), open_interest: oi(), ...o });
const check = (v, overrides, now = NOW, options) => v.validateMetric(venue(overrides), 'volume_24h', now, options);
const total = (o = {}) => ({ name: 'Example total', key: 'volume_24h', total: 100, observed_at: RECENT,
  window: 'rolling-24h', venues: ['X'], ...o });
const checkTotal = (v, a, venues = [venue()], history) => v.validateAll({ venues, aggregates: [a] }, NOW, history).aggregateIssues;
const table = (...rows) => ['| Venue | Open Interest | 24h Volume |', '|---|---|---|', ...rows].join('\n');
const checkTable = (v, rows, venues = [venue()]) => {
  const data = { venues };
  return v.checkTable(table(...rows), data, v.validateAll(data, NOW).results);
};
const core = (scope = 'core') => venue({ scope });
const child = () => venue({ venue: 'HIP-3', namespace: { platform: 'x', namespace: 'hip3', parent: 'x' } });

const cases = {
  'primary future beyond grace is quarantined instead of VERIFIED'(v) {
    const invalid = check(v, { volume_24h: volume(100, '2026-12-08T06:00:00Z'), independent: corroborate() });
    assert.equal(invalid.state, 'UNCONFIRMED');
    assert.match(invalid.issues.join(), /FAIL future/);
    assert.equal(v.render(100, invalid.state), 'N/A');
  },
  'primary grace boundary is warning-only and never groups future points'(v) {
    const within = '2026-12-07T06:05:00Z';
    const result = check(v, { volume_24h: volume(100, within), independent: corroborate() });
    assert.equal(result.state, 'ESTIMATED');
    assert.match(result.issues.join(), /WARN future/);
    assert.equal(check(v, { volume_24h: volume(100, '2026-12-07T06:05:00.001Z') }).state, 'UNCONFIRMED');
    const rec = venue({ volume_24h: volume(100, within) });
    assert.equal(v.turnoverAllowed(rec, NOW), false);
    assert.throws(() => v.aggregate([rec], 'volume_24h', NOW), /fresh exact timestamp/);
    const nearMidnight = Date.parse('2026-12-06T23:59:00Z');
    assert.equal(check(v, { volume_24h: volume(100, '2026-12-07') }, nearMidnight).state, 'UNCONFIRMED');
  },
  'negative primary volume is quarantined and only N/A may publish'(v) {
    const rec = venue({ volume_24h: volume(-1) });
    const actual = check(v, rec);
    assert.equal(actual.state, 'UNCONFIRMED');
    assert.match(actual.issues.join(), /FAIL.*non-negative/);
    assert.equal(v.render(-1, actual.state), 'N/A');
    assert.deepEqual(checkTable(v, ['| X | ~$100 | N/A ‖ |'], [rec]), []);
    assert.match(checkTable(v, ['| X | ~$100 | ~$-0.01K |'], [rec]).join(), /expected N\/A/);
  },
  'primary amount rejects NaN, infinities and strings, but accepts zero'(v) {
    for (const value of [NaN, Infinity, -Infinity, '100', null, undefined]) {
      assert.equal(check(v, { volume_24h: { ...volume(), value } }).state, 'UNCONFIRMED', String(value));
    }
    assert.equal(v.validateMetric(venue({ open_interest: oi(-1) }), 'open_interest', NOW).state, 'UNCONFIRMED');
    assert.equal(check(v, { volume_24h: volume(0) }).state, 'ESTIMATED');
    const zero = { volume_24h: volume(0), independent: corroborate({ value: 0 }) };
    assert.equal(check(v, zero).state, 'VERIFIED');
    assert.equal(check(v, { independent: corroborate({ value: 0 }) }).state, 'CONFLICTING');
    assert.deepEqual(checkTable(v, ['| X | ~$100 | $0 |'], [venue(zero)]), []);
    assert.match(checkTable(v, ['| X | ~$100 | $0.01 |'], [venue(zero)]).join(), /does not match/);
  },
  'dates reject overflow, non-ISO or zone-less times, and invalid clocks'(v) {
    for (const observed_at of ['2026-02-29', '2026-11-31T05:45:00Z', '2026-99-99', '2026-12-07T05:45:00',
      '2026-12-07T~live', '2026-12-07T05:45:00Z\n', 'Dec 7, 2026', 1796622300000]) {
      assert.match(check(v, { volume_24h: volume(100, observed_at) }).issues.join(), /invalid observed_at/);
    }
    assert.equal(check(v, { volume_24h: volume(100, '2026-12-07T00:45:00-05:00'), independent: corroborate() }).state, 'VERIFIED');
    assert.throws(() => check(v, {}, NaN), /invalid validation clock/);
  },
  'freshness is inclusive at 24h and uses the end of a date-only day'(v) {
    assert.equal(check(v, { volume_24h: volume(100, '2026-12-06T06:00:00Z') }).state, 'ESTIMATED');
    assert.equal(check(v, { volume_24h: volume(100, '2026-12-06T05:59:59.999Z') }).state, 'STALE');
    assert.equal(check(v, { volume_24h: volume(100, '2026-12-06') }).state, 'ESTIMATED');
  },
  'claimed match requires measured skew of at most 60 minutes'(v) {
    const exactly = corroborate({ observed_at: '2026-12-07T04:45:00Z' });
    const outside = corroborate({ observed_at: '2026-12-07T04:44:59.999Z' });
    assert.equal(check(v, { independent: exactly }).state, 'VERIFIED');
    assert.equal(check(v, { independent: outside }).state, 'ESTIMATED');
    assert.equal(check(v, { independent: corroborate({ observed_at: '2026-12-07T04:00:00Z', value: 10 }) }).state, 'ESTIMATED');
  },
  'stale, malformed, wrong-window or future independent observations only warn'(v) {
    for (const input of [{ observed_at: '2026-12-06T05:40:00Z' }, { observed_at: '2026-12-07T06:00:00.001Z' },
      { observed_at: '2026-12-07' }, { observed_at: 'unknown' }, { window: 'daily-calendar' }, { window: undefined },
      { source: ' PRIMARY ' }, { source: undefined }, { timestamp_matched: 'true' }, { timestamp_matched: false },
      { value: -1 }, { value: Infinity }]) {
      const result = check(v, { independent: corroborate({ value: 10, ...input }) });
      assert.equal(result.state, 'ESTIMATED', JSON.stringify(input));
      assert.match(result.issues.join(), /WARN independent source is not comparable/);
      assert.equal(check(v, { market_count: 0, independent: corroborate(input) }).state, 'UNCONFIRMED', JSON.stringify(input));
    }
    // The independent point is only 45 minutes away, but is already 24h+ stale.
    const result = check(v, { volume_24h: volume(100, '2026-12-06T06:25:00Z'),
      independent: corroborate({ value: 10, observed_at: '2026-12-06T05:40:00Z' }) });
    assert.equal(result.state, 'ESTIMATED');
  },
  'future independent point does not confirm even within grace'(v) {
    const result = check(v, { market_count: 0, independent: corroborate({ observed_at: '2026-12-07T06:03:00Z' }) });
    assert.equal(result.state, 'UNCONFIRMED');
    assert.match(result.issues.join(), /not comparable/);
  },
  'date-only stamps allow display but not corroboration, turnover or sums'(v) {
    const rec = venue({ volume_24h: volume(100, '2026-12-07'), independent: corroborate() });
    assert.equal(check(v, rec).state, 'ESTIMATED');
    assert.equal(v.turnoverAllowed(rec, NOW), false);
    assert.throws(() => v.aggregate([rec], 'volume_24h', NOW), /fresh exact timestamp/);
  },
  'turnover skips zero, bad, quarantined or misaligned open interest'(v) {
    for (const open_interest of [oi(0), oi(-1), oi(Infinity), oi(1, '2026-12-07T04:44:59.999Z'), { ...oi(1), window: 'wrong' }]) {
      const rec = venue({ open_interest });
      assert.equal(check(v, rec).state, 'ESTIMATED');
      assert.equal(v.turnoverAllowed(rec, NOW), false);
    }
    const conflict = venue({ open_interest: oi(1), independent: { open_interest: { ...oi(0.1), source: 'other', timestamp_matched: true } } });
    assert.equal(check(v, conflict).state, 'ESTIMATED');
    assert.equal(v.turnoverAllowed(conflict, NOW), false);
    assert.equal(v.turnoverAllowed(venue({ open_interest: oi(100, '2026-12-07T04:45:00Z') }), NOW), true);
    assert.equal(check(v, { volume_24h: { ...volume(), window: 'snapshot' } }).state, 'UNCONFIRMED');
  },
  'history uses only the prior UTC day and compatible, non-negative values'(v) {
    const prev = (observed_at, value = 10, window = 'rolling-24h') => ({ observed_at, value, window });
    assert.equal(check(v, {}, NOW, { previous: prev('2026-12-06') }).state, 'UNCONFIRMED');
    for (const previous of [prev('2026-12-08'), prev('2026-12-07T05:44:59Z'), prev('2026-12-05'),
      prev('2026-12-06', -10), prev('2026-12-06', 10, 'snapshot')]) {
      const result = check(v, {}, NOW, { previous });
      assert.equal(result.state, 'ESTIMATED');
      assert.match(result.issues.join(), /ignored history/);
    }
  },
  'named totals fail on missing, duplicate or empty constituents'(v) {
    assert.deepEqual(checkTotal(v, total()), []);
    assert.match(checkTotal(v, total({ venues: ['X', 'Ghost'] })).join(), /unknown constituent "Ghost"/);
    assert.match(checkTotal(v, total({ venues: ['X', 'X'], total: 200 })).join(), /duplicate constituent/);
    assert.match(checkTotal(v, total({ venues: [], total: 0 })).join(), /non-empty/);
    assert.match(checkTotal(v, total({ key: 'weird' })).join(), /^FAIL/);
    assert.match(checkTotal(v, total({ total: -1 })).join(), /^FAIL/);
  },
  'declared totals reject failed rows, including a history quarantine'(v) {
    const bad = venue({ market_count: 0 });
    assert.match(checkTotal(v, total(), [bad]).join(), /not publishable/);
    assert.throws(() => v.aggregate([bad], 'volume_24h', NOW), /not publishable/);
    assert.match(checkTotal(v, total(), [venue()], { X: { volume_24h: { value: 10, observed_at: '2026-12-06' } } }).join(), /not publishable/);
  },
  'declared totals require matched windows and a common 60-minute span'(v) {
    assert.match(checkTotal(v, total({ observed_at: undefined })).join(), /fresh exact timestamp/);
    assert.match(checkTotal(v, total({ observed_at: '2026-12-07' })).join(), /fresh exact timestamp/);
    assert.match(checkTotal(v, total({ window: 'snapshot' })).join(), /metric window/);
    assert.match(checkTotal(v, total({ observed_at: '2026-12-07T04:00:00Z' })).join(), /allowed skew/);
    const early = venue({ volume_24h: volume(100, '2026-12-07T04:00:00Z') });
    const late = venue({ venue: 'Y', namespace: { platform: 'y', namespace: '', parent: null },
      volume_24h: volume(100, '2026-12-07T06:00:00Z') });
    const combined = total({ observed_at: '2026-12-07T05:00:00Z', venues: ['X', 'Y'], total: 200 });
    assert.match(checkTotal(v, combined, [early, late]).join(), /allowed skew/);
    assert.throws(() => v.aggregate([early, late], 'volume_24h', NOW), /allowed skew/);
  },
  'named sums refuse overlapping or duplicate namespace, accept explicitly disjoint core and child'(v) {
    const a = total({ total: 200, venues: ['X', 'HIP-3'] });
    assert.match(checkTotal(v, a, [child(), core('all')]).join(), /double count/);
    assert.deepEqual(checkTotal(v, a, [child(), core()]), []);
    assert.deepEqual(checkTotal(v, total({ venues: ['HIP-3'] }), [core(), child()]), []);
    assert.throws(() => v.aggregate([core('all'), child()], 'volume_24h', NOW), /double count/);
    assert.throws(() => v.aggregate([child()], 'volume_24h', NOW), /not a listed platform/);
    assert.throws(() => v.aggregate([core(), venue({ venue: 'Y' })], 'volume_24h', NOW), /duplicate namespace/);
    assert.match(v.validateNamespaces([core(), venue({ venue: 'Y', namespace: { platform: 'x', namespace: 'alt', parent: null } })]).join(), /multiple roots/);
    assert.match(v.validateNamespaces([venue({ namespace: null })]).join(), /invalid namespace/);
  },
  'aggregate arithmetic rejects invalid inputs and handles zero and threshold edges'(v) {
    assert.equal(v.checkConstituents(0, [0, 0]), 'ok');
    assert.equal(v.checkConstituents(0, [1]), 'fail');
    assert.equal(v.checkConstituents(100, [105]), 'ok');
    assert.equal(v.checkConstituents(100, [120]), 'warn');
    assert.equal(v.checkConstituents(100, [121]), 'fail');
    for (const parts of [[], [NaN], [-1], [Infinity], [Number.MAX_VALUE, Number.MAX_VALUE]]) {
      assert.equal(v.checkConstituents(100, parts), 'fail');
    }
  },
  'table rejects negative cells, unofficial N/A, missing headers and duplicate or unknown rows'(v) {
    assert.match(checkTable(v, ['| X | ~$100 | -$100 |']).join(), /does not match/);
    assert.match(checkTable(v, ['| X | ~$100 | $100 |', '| X | ~$100 | $100 |']).join(), /duplicate table row/);
    assert.match(checkTable(v, ['| X Copy | ~$100 | $100 |']).join(), /unknown table venue/);
    const bad = venue({ volume_24h: volume(-100) });
    assert.match(checkTable(v, ['| X | ~$100 | N/A $100 |'], [bad]).join(), /expected N\/A/);
    assert.deepEqual(v.checkTable('no table', { venues: [] }, []), ['no comparison table']);
  },
  'CLI fails closed with a malformed explicit clock'() {
    const script = path.join(__dirname, '../scripts/validate_perp_metrics.js');
    for (const args of [['--now'], ['--now', 'garbage'], ['--now', '2026-12-07T06:00:00'], ['--now', '2026-12-07']]) {
      const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
      assert.ifError(result.error);
      assert.equal(result.status, 1, args.join(' '));
      assert.match(result.stderr, /invalid --now/);
    }
  },
  'unchanged 20-row snapshot keeps both Vest cells N/A and does not build a sum'(v) {
    const root = path.join(__dirname, '../data/tables');
    const data = JSON.parse(fs.readFileSync(path.join(root, 'perp_metrics.json'), 'utf8'));
    const markdown = fs.readFileSync(path.join(root, 'PERP_DEXES.md'), 'utf8');
    const now = Date.parse(data.as_of + 'T23:59:59.999Z');
    const { results, namespaceIssues, aggregateIssues } = v.validateAll(data, now);
    assert.equal(results.length, 20);
    assert.deepEqual(namespaceIssues, []);
    assert.deepEqual(aggregateIssues, []);
    assert.deepEqual(v.checkTable(markdown, data, results), []);
    const vest = results.find((r) => r.venue === 'Vest Markets');
    assert.equal(vest.open_interest.state, 'UNCONFIRMED');
    assert.equal(vest.volume_24h.state, 'UNCONFIRMED');
    assert.equal(vest.turnover, false);
    const damaged = markdown.replace(/(\| \[\*\*Vest Markets\*\*\][^\n]* \| N\/A ‖ \|) N\/A ‖ \|/, '$1 ~$8.15B |');
    assert.notEqual(damaged, markdown);
    assert.match(v.checkTable(damaged, data, results).join(), /Vest Markets volume_24h.*expected N\/A/);
    assert.equal(results.find((r) => r.venue === 'Hyperliquid Core').volume_24h.state, 'ESTIMATED');
    assert.equal(results.find((r) => r.venue === 'tradeXYZ').volume_24h.state, 'ESTIMATED');
    assert.equal(results.some((r) => r.turnover), false);
  },
};

module.exports = cases;
if (require.main === module) {
  const test = require('node:test');
  const validator = require('../scripts/validate_perp_metrics.js');
  for (const [name, run] of Object.entries(cases)) test(name, () => run(validator));
}
