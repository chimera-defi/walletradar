import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const v = require('../scripts/validate_perp_metrics.js');
const NOW = Date.parse('2026-12-06T06:00:00Z');
const vol = (value: number, at = '2026-12-06T05:45:00Z') => ({ value, observed_at: at, source: 's', window: 'rolling-24h' });
const oi = (value: number, at = '2026-12-06T05:45:00Z') => ({ value, observed_at: at, source: 's', window: 'snapshot' });
const rec = (o: object = {}) => ({ venue: 'X', namespace: { platform: 'x', namespace: '', parent: null }, scope: 'venue', market_count: 10, open_interest: oi(72e6), volume_24h: vol(100e6), ...o });

describe('validate_perp_metrics', () => {
  it('fails Vest-like rows: 0 markets and 113x volume/OI render N/A', () => {
    const r = v.validateMetric(rec({ market_count: 0, volume_24h: vol(8.15e9) }), 'volume_24h', NOW);
    expect(r.state).toBe('UNCONFIRMED');
    expect(r.issues.filter((i: string) => i.startsWith('FAIL')).length).toBe(2);
    expect(v.render(8.15e9, r.state)).toBe('N/A');
  });
  it('allows 0 markets for a documented aggregate-only source, or a fresh matched independent source within 25%', () => {
    expect(v.validateMetric(rec({ market_count: 0, aggregate_only: true }), 'open_interest', NOW).state).toBe('ESTIMATED');
    const ind = { open_interest: { value: 70e6, observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: true } };
    expect(v.validateMetric(rec({ market_count: 0, independent: ind }), 'open_interest', NOW).state).toBe('ESTIMATED');
  });
  it('warns above 20x and fails above 50x volume/OI', () => {
    expect(v.validateMetric(rec({ volume_24h: vol(72e6 * 30) }), 'volume_24h', NOW).issues[0]).toMatch(/^WARN/);
    expect(v.validateMetric(rec({ volume_24h: vol(72e6 * 60) }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
  });
  it('cross-source: >25% warns, >100% fails only when timestamp-matched, within 25% and matched is VERIFIED', () => {
    const ind = (value: number, matched: boolean) => ({ volume_24h: { value, observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: matched } });
    expect(v.validateMetric(rec({ independent: ind(60e6, true) }), 'volume_24h', NOW).state).toBe('ESTIMATED');
    expect(v.validateMetric(rec({ independent: ind(30e6, false) }), 'volume_24h', NOW).state).toBe('ESTIMATED');
    expect(v.validateMetric(rec({ independent: ind(30e6, true) }), 'volume_24h', NOW).state).toBe('CONFLICTING');
    expect(v.validateMetric(rec({ independent: ind(95e6, true) }), 'volume_24h', NOW).state).toBe('VERIFIED');
  });
  it('fails >100% divergence when the independent value is far above the primary too', () => {
    const ind = (value: number) => ({ volume_24h: { value, observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: true } });
    expect(v.validateMetric(rec({ independent: ind(400e6) }), 'volume_24h', NOW).state).toBe('CONFLICTING');
    expect(v.validateMetric(rec({ independent: ind(7.2e9) }), 'volume_24h', NOW).issues.join()).toMatch(/FAIL diverges \d+% from i/);
  });
  it('requires time precision to confirm or contradict an intraday quote', () => {
    const state = (primary: string, other: string, value = 95e6) => v.validateMetric(rec({
      volume_24h: vol(100e6, primary),
      independent: { volume_24h: { value, observed_at: other, source: 'i', timestamp_matched: true } },
    }), 'volume_24h', NOW).state;
    for (const value of [95e6, 30e6]) {
      expect(state('2026-12-06', '2026-12-06T05:50:00Z', value)).toBe('ESTIMATED');
      expect(state('2026-12-06T05:45:00Z', '2026-12-06', value)).toBe('ESTIMATED');
    }
    expect(state('2026-12-06T05:45:00Z', '2026-12-06T04:45:00Z')).toBe('VERIFIED');
    expect(state('2026-12-06T05:45:00Z', '2026-12-06T04:44:59Z')).toBe('ESTIMATED');
  });
  it('rejects non-finite and negative metric values', () => {
    for (const value of [Infinity, -Infinity, NaN, -1]) {
      expect(v.validateMetric(rec({ open_interest: oi(value) }), 'open_interest', NOW).state, String(value)).toBe('UNCONFIRMED');
    }
  });
  it('stale after 24h; a missing field is UNCONFIRMED; >5x jump is quarantined', () => {
    expect(v.validateMetric(rec({ volume_24h: vol(1e8, '2026-12-04T05:00:00Z') }), 'volume_24h', NOW).state).toBe('STALE');
    expect(v.validateMetric(rec({ volume_24h: vol(1e8, '2030-01-01T00:00:00Z') }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ volume_24h: undefined }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    const prev = { value: 10e6, observed_at: '2026-12-05' };
    expect(v.validateMetric(rec(), 'volume_24h', NOW, { previous: prev }).state).toBe('UNCONFIRMED');
  });
  it('rejects a future-dated observed_at beyond the clock skew instead of treating it as fresh', () => {
    expect(v.validateMetric(rec({ volume_24h: vol(1e8, '2030-01-01') }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ volume_24h: vol(1e8, '2026-12-06') }), 'volume_24h', NOW).state).toBe('ESTIMATED');
    expect(v.validateMetric(rec({ volume_24h: vol(1e8, '2026-12-06T06:03:00Z') }), 'volume_24h', NOW).state).toBe('ESTIMATED');
    expect(v.validateMetric(rec({ volume_24h: vol(1e8, '2026-12-06T06:06:00Z') }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ volume_24h: vol(1e8, '2026-12-07') }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
  });
  it('never marks a future-dated primary observation VERIFIED, even inside the clock skew', () => {
    const independent = { volume_24h: { value: 95e6, observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: true } };
    expect(v.validateMetric(rec({ volume_24h: vol(1e8, '2026-12-06T06:03:00Z'), independent }), 'volume_24h', NOW).state).toBe('ESTIMATED');
  });
  it('skew over 60 minutes (or a date-only day far away) disables turnover', () => {
    expect(v.turnoverAllowed(rec())).toBe(true);
    expect(v.turnoverAllowed(rec({ open_interest: oi(72e6, '2026-12-05') }))).toBe(false);
    expect(v.turnoverAllowed(rec({ open_interest: oi(72e6, '2026-12-06') }))).toBe(true);
  });
  it('skewed OI and volume timestamps skip the volume/OI ratio instead of failing on it', () => {
    const skewed = rec({ open_interest: oi(72e6, '2026-12-05'), volume_24h: vol(72e6 * 60) });
    const r = v.validateMetric(skewed, 'volume_24h', NOW);
    expect(r.state).toBe('ESTIMATED');
    expect(r.issues).toEqual([]);
  });
  it('validateAll applies the 5x jump check from a history file, and runs aggregate and constituent checks', () => {
    const data = { venues: [rec()] };
    const hist = { X: { volume_24h: { value: 10e6, observed_at: '2026-12-05' } } };
    expect(v.validateAll(data, NOW, hist).results[0].volume_24h.state).toBe('UNCONFIRMED');
    expect(v.validateAll(data, NOW).results[0].volume_24h.state).toBe('ESTIMATED');
    const hl = rec({ venue: 'HL', namespace: { platform: 'hl', namespace: '', parent: null }, scope: 'all' });
    const xyz = rec({ venue: 'xyz', namespace: { platform: 'hl', namespace: 'xyz', parent: 'hl' } });
    expect(v.validateAll({ venues: [hl, xyz] }, NOW).aggregateIssues.join()).toMatch(/double count/);
    expect(v.validateAll({ venues: [{ ...hl, scope: 'core' }, xyz] }, NOW).aggregateIssues).toEqual([]);
    const agg = { venues: [rec()], aggregates: [{ name: 'all', key: 'open_interest', total: 100e6, venues: ['X'] }] };
    expect(v.validateAll(agg, NOW).aggregateIssues[0]).toMatch(/^FAIL all/);
  });
  it('a stale or unmatched independent value does not confirm a 0-market 113x row', () => {
    const base = { market_count: 0, volume_24h: vol(8.15e9), open_interest: oi(72e6) };
    const indv = (at: string, matched: boolean) => ({ volume_24h: { value: 8e9, observed_at: at, source: 'i', timestamp_matched: matched } });
    expect(v.validateMetric(rec({ ...base, independent: indv('2025-01-01', false) }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ ...base, independent: indv('2025-01-01', true) }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ ...base, independent: indv('2026-12-06T05:50:00Z', true) }), 'volume_24h', NOW).state).toBe('ESTIMATED');
  });
  it('a future-dated primary metric is not fresh and cannot be published', () => {
    const future = rec({ volume_24h: vol(100e6, '2030-01-01') });
    expect(v.validateMetric(future, 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    const ind = { volume_24h: { value: 100e6, observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: true } };
    expect(v.validateMetric(rec({ volume_24h: vol(100e6, '2030-01-01'), independent: ind }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ volume_24h: vol(100e6, '2026-12-06T06:03:00Z') }), 'volume_24h', NOW).state).toBe('ESTIMATED');
    expect(v.validateMetric(rec({ volume_24h: vol(100e6, '2026-12-06T06:06:00Z') }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    const closeInd = { volume_24h: { value: 100e6, observed_at: '2026-12-06T05:55:00Z', source: 'i', timestamp_matched: true } };
    expect(v.validateMetric(rec({ volume_24h: vol(100e6, '2026-12-06T06:06:00Z'), independent: closeInd }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
  });
  it('a fresh, agreeing but unmatched independent source does not confirm; a future-dated one does not either', () => {
    const base = { market_count: 0, volume_24h: vol(8.15e9), open_interest: oi(72e6) };
    const indv = (at: string, matched: boolean) => ({ volume_24h: { value: 8e9, observed_at: at, source: 'i', timestamp_matched: matched } });
    expect(v.validateMetric(rec({ ...base, independent: indv('2026-12-06T05:50:00Z', false) }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ ...base, independent: indv('2030-01-01', true) }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ ...base, independent: indv('2026-12-06T06:03:00Z', true) }), 'volume_24h', NOW).state).toBe('ESTIMATED');
  });
  it('rejects malformed metric values and impossible dates instead of passing them', () => {
    for (const value of [Infinity, -Infinity, -5, NaN]) {
      expect(v.validateMetric(rec({ open_interest: oi(value) }), 'open_interest', NOW).state).toBe('UNCONFIRMED');
    }
    expect(v.validateMetric(rec({ open_interest: oi(72e6, '2026-02-30') }), 'open_interest', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ open_interest: oi(72e6, '2026-02-30T00:00:00Z') }), 'open_interest', NOW).state).toBe('UNCONFIRMED');
    const stringInd = { volume_24h: { value: '100000000', observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: true } };
    expect(v.validateMetric(rec({ independent: stringInd }), 'volume_24h', NOW).state).toBe('ESTIMATED');
    expect(v.validateMetric(rec({ independent: stringInd }), 'volume_24h', NOW).issues.join()).toMatch(/^WARN independent value is missing or not a finite/);
  });
  it('main exits 2 on a missing or invalid --now value', () => {
    const script = new URL('../scripts/validate_perp_metrics.js', import.meta.url).pathname;
    for (const args of [['--now', 'nope'], ['--now'], ['--now', '2026-02-31'], ['--now', '2026-12-06T25:00:00Z']]) {
      const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
      expect(r.status).toBe(2);
      expect(r.stderr).toMatch(/--now/);
    }
  });
  it('reports missing aggregate constituents instead of crashing', () => {
    const data = {
      venues: [rec({ volume_24h: undefined })],
      aggregates: [{ name: 'all', key: 'volume_24h', total: 1e8, venues: ['X', 'Ghost'] }],
    };
    expect(() => v.validateAll(data, NOW)).not.toThrow();
    const out = v.validateAll(data, NOW);
    expect(out.aggregateIssues.join()).toMatch(/FAIL all volume_24h: missing or invalid constituent X, Ghost/);
    expect(out.aggregateIssues.join()).toMatch(/FAIL volume_24h: X has no valid volume_24h/);
  });
  it('aggregate checks reject a constituent venue that is missing from data, and table rows without recorded metrics', () => {
    const data = {
      venues: [rec()],
      aggregates: [{ name: 'all', key: 'open_interest', total: 72e6, venues: ['X', 'Ghost'] }],
    };
    expect(v.validateAll(data, NOW).aggregateIssues.join()).toMatch(/^FAIL all open_interest:.*Ghost/);
    const tableData = { venues: [rec({ venue: 'Vest', market_count: 0, aggregate_only: true, volume_24h: vol(8.15e9) })] };
    const { results } = v.validateAll(tableData, NOW);
    const table = `| Name | Open Interest | 24h Volume |\n|---|---|---|\n| Vest | ~$72M | N/A |\n| Ghost | ~$1M | ~$2M |`;
    expect(v.checkTable(table, tableData, results).join()).toMatch(/Ghost.*no recorded metrics/);
  });
  it('checkTable rejects publishing a failed metric and a mismatched valid one', () => {
    const data = { venues: [rec({ venue: 'Vest', market_count: 0, aggregate_only: true, volume_24h: vol(8.15e9) })] };
    const { results } = v.validateAll(data, NOW);
    const table = (oiCell: string, volCell: string) => `| Name | Open Interest | 24h Volume |\n|---|---|---|\n| Vest | ${oiCell} | ${volCell} |`;
    expect(v.checkTable(table('~$72M', 'N/A'), data, results)).toEqual([]);
    expect(v.checkTable(table('~$72M', '~$8.15B'), data, results).join()).toMatch(/Vest volume_24h: UNCONFIRMED/);
    expect(v.checkTable(table('~$10M', 'N/A'), data, results).join()).toMatch(/does not match recorded/);
    expect(v.checkTable(table('~$1.2.3B', 'N/A'), data, results).join()).toMatch(/Vest open_interest: table .* does not match/);
  });
  it('checkTable fails closed on a missing table, missing or duplicate metric columns and duplicate venue rows', () => {
    const data = { venues: [rec({ venue: 'Foo' }), rec({ venue: 'Foo Pro' })] };
    const { results } = v.validateAll(data, NOW);
    expect(v.checkTable('no table here', data, results)).toEqual(['no comparison table']);
    expect(v.checkTable('| Name | Open Interest |\n|---|---|\n| Foo | ~$72M |', data, results).join()).toMatch(/missing or duplicate metric column: 24h Volume/);
    expect(v.checkTable('| Name | Open Interest | 24h Volume | 24h Volume |\n|---|---|---|---|\n| Foo | ~$72M | ~$100M | ~$100M |', data, results).join()).toMatch(/duplicate metric column: 24h Volume/);
    const table = (...rows: string[]) => `| Name | Open Interest | 24h Volume |\n|---|---|---|\n${rows.join('\n')}`;
    expect(v.checkTable(table('| Foo | ~$72M | ~$100M |', '| Foo Pro | ~$72M | ~$100M |'), data, results)).toEqual([]);
    expect(v.checkTable(table('| Foo | ~$72M | ~$100M |', '| Foo Pro | ~$72M | ~$100M |', '| Foo | ~$1M | ~$1M |'), data, results).join()).toMatch(/Foo: 2 table rows, expected one/);
  });
  it('namespaces: a venue without namespace metadata is reported, not a crash', () => {
    const ok = rec({ venue: 'A', namespace: { platform: 'a', namespace: '', parent: null } });
    const bare = { ...rec({ venue: 'Bare' }), namespace: undefined };
    expect(() => v.validateNamespaces([ok, bare])).not.toThrow();
    expect(v.validateNamespaces([ok, bare])).toEqual(['FAIL Bare: missing namespace']);
    expect(v.validateNamespaces([rec({ venue: 'P', namespace: { platform: '', namespace: '', parent: null } })]).join()).toMatch(/P: missing namespace platform/);
    expect(v.validateNamespaces([rec({ venue: 'N', namespace: { platform: 'n', parent: null } })])).toEqual(['FAIL N: missing namespace id']);
    expect(v.validateNamespaces([rec({ venue: 'M', namespace: { platform: 'm', namespace: 123, parent: null } })]).join()).toMatch(/M: missing namespace id/);
  });
  it('a null or nameless venue record is reported instead of crashing validateAll or checkTable', () => {
    const data = { venues: [rec(), null, { ...rec(), venue: '' }], aggregates: [{ name: 'all', key: 'open_interest', total: 72e6, venues: ['X'] }] } as any;
    expect(() => v.validateAll(data, NOW)).not.toThrow();
    const { results, namespaceIssues } = v.validateAll(data, NOW);
    expect(namespaceIssues.join()).toMatch(/missing namespace/);
    const table = '| Name | Open Interest | 24h Volume |\n|---|---|---|\n| X | ~$72M | ~$100M |';
    expect(v.checkTable(table, data, results).filter((e: string) => /malformed venue entry/.test(e)).length).toBe(2);
  });
  it('fails closed instead of throwing when venues is missing or not an array', () => {
    for (const data of [null, {}, { venues: null }, { venues: 'X' }] as any[]) {
      expect(() => v.validateAll(data, NOW)).not.toThrow();
      expect(v.validateAll(data, NOW).namespaceIssues.join()).toMatch(/FAIL venues must be an array/);
      const table = '| Name | Open Interest | 24h Volume |\n|---|---|---|\n| X | ~$72M | ~$100M |';
      expect(() => v.checkTable(table, data, [])).not.toThrow();
      expect(v.checkTable(table, data, []).join()).toMatch(/malformed venue data/);
    }
  });
  it('checks aggregates without crashing when a malformed venue record precedes the constituent', () => {
    const data = { venues: [null, rec()], aggregates: [{ name: 'all', key: 'open_interest', total: 100e6, venues: ['X'] }] } as any;
    expect(() => v.validateAll(data, NOW)).not.toThrow();
    expect(v.validateAll(data, NOW).aggregateIssues.join()).toMatch(/FAIL all open_interest: total/);
  });
  it('namespaces: a venue name may appear only once', () => {
    const a = rec({ venue: 'Dup', namespace: { platform: 'a', namespace: '', parent: null } });
    const b = rec({ venue: 'Dup', namespace: { platform: 'b', namespace: '', parent: null } });
    expect(v.validateNamespaces([a, b])).toEqual(['FAIL duplicate venue name "Dup"']);
  });
  it('namespaces: parent must exist; parent+child aggregation is rejected unless the parent is core-only', () => {
    const hl = rec({ venue: 'HL', namespace: { platform: 'hl', namespace: '', parent: null }, scope: 'all' });
    const xyz = rec({ venue: 'xyz', namespace: { platform: 'hl', namespace: 'xyz', parent: 'hl' } });
    expect(v.validateNamespaces([hl, xyz])).toEqual([]);
    expect(v.validateNamespaces([xyz]).length).toBe(1);
    expect(() => v.aggregate([hl, xyz], 'open_interest')).toThrow(/double count/);
    expect(v.aggregate([{ ...hl, scope: 'core' }, xyz], 'open_interest')).toBe(144e6);
  });
  it('aggregate vs sum of constituents: >5% warn, >20% fail', () => {
    expect(v.checkConstituents(100, [60, 41])).toBe('ok');
    expect(v.checkConstituents(100, [60, 30])).toBe('warn');
    expect(v.checkConstituents(100, [60, 10])).toBe('fail');
    expect(v.checkConstituents(0, [10])).toBe('fail');
    expect(v.checkConstituents(0, [0])).toBe('ok');
  });
  it('rejects a published aggregate that names a venue not in the dataset', () => {
    const data = { venues: [rec()], aggregates: [{ name: 'all', key: 'open_interest', total: 72e6, venues: ['missing'] }] };
    expect(v.validateAll(data, NOW).aggregateIssues[0]).toMatch(/^FAIL all .*missing or invalid constituent missing/);
  });
  it('fails closed on non-finite, negative or missing aggregate totals and parts', () => {
    expect(v.checkConstituents(NaN, [1])).toBe('fail');
    expect(v.checkConstituents(undefined, [1])).toBe('fail');
    expect(v.checkConstituents(-100, [100])).toBe('fail');
    expect(v.checkConstituents(Infinity, [100])).toBe('fail');
    expect(v.checkConstituents(100, [NaN])).toBe('fail');
    const venues = [rec()];
    const bad = (a: object) => v.validateAll({ venues, aggregates: [a] }, NOW).aggregateIssues;
    expect(bad({ name: 'all', key: 'open_interest', venues: ['X'] }).join()).toMatch(/^FAIL all open_interest/);
    expect(bad({ name: 'all', key: 'open_interest', total: NaN, venues: ['X'] }).join()).toMatch(/^FAIL all open_interest/);
    expect(bad({ name: 'all', key: 'open_interest', total: 72e6 }).join()).toMatch(/venues must be an array|total .* vs sum of parts 0/);
    expect(bad({ name: 'all', key: 'open_interest', total: 72e6, venues: null }).join()).toMatch(/venues must be an array|total .* vs sum of parts 0/);
    expect(bad({ name: 'all', key: 'open_interest', total: 72e6, venues: ['X'] })).toEqual([]);
    const missingMetric = v.validateAll({
      venues: [rec({ open_interest: undefined })],
      aggregates: [{ name: 'all', key: 'open_interest', total: 72e6, venues: ['X'] }],
    }, NOW).aggregateIssues;
    expect(missingMetric.join()).toMatch(/has no valid open_interest|missing or non-numeric open_interest for X/);
  });
  it('the published table matches the validator: failed metrics show N/A, the rest match the data', () => {
    const data = JSON.parse(fs.readFileSync('data/tables/perp_metrics.json', 'utf8'));
    const { results, namespaceIssues, aggregateIssues } = v.validateAll(data, Date.parse(`${data.as_of}T23:59:59Z`));
    expect(namespaceIssues).toEqual([]);
    expect(aggregateIssues).toEqual([]);
    expect(data.venues.length).toBe(20);
    expect(v.checkTable(fs.readFileSync('data/tables/PERP_DEXES.md', 'utf8'), data, results)).toEqual([]);
    expect(results.find((r: any) => r.venue === 'Vest Markets').volume_24h.state).toBe('UNCONFIRMED');
  });
  // Regression: an independent comparator must be eligible before it can confirm or conflict.
  it.each([
    ['non-finite value', { value: null }],
    ['negative value', { value: -50e6 }],
    ['empty source', { source: '  ', value: 30e6 }],
    ['same source after normalization', { source: ' S ' }],
    ['stale observation', { observed_at: '2026-12-04T05:00:00Z', value: 30e6 }],
    ['invalid observation date', { observed_at: '2026-12-06T~live', value: 30e6 }],
    ['skew over 60m despite timestamp_matched', { observed_at: '2026-12-06T04:00:00Z' }],
  ] as Array<[string, Record<string, unknown>]>)('ineligible comparator (%s) warns only, never VERIFIED or CONFLICTING', (_name, over) => {
    const independent = { volume_24h: { value: 95e6, observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: true, ...over } };
    const r = v.validateMetric(rec({ independent }), 'volume_24h', NOW);
    expect(r.state).toBe('ESTIMATED');
    expect(r.state).not.toBe('VERIFIED');
    expect(r.state).not.toBe('CONFLICTING');
    expect(r.issues.length).toBeGreaterThan(0);
    expect(r.issues.every((i: string) => i.startsWith('WARN'))).toBe(true);
  });
  it('requires the metric window that matches its key', () => {
    expect(v.validateMetric(rec({ volume_24h: { value: 100e6, observed_at: '2026-12-06T05:45:00Z', source: 's', window: 'snapshot' } }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ open_interest: { value: 72e6, observed_at: '2026-12-06T05:45:00Z', source: 's', window: 'rolling-24h' } }), 'open_interest', NOW).state).toBe('UNCONFIRMED');
  });
  it('rejects an unknown metric key and a non-finite clock', () => {
    expect(() => v.validateMetric(rec(), 'turnover', NOW)).toThrow(/unknown metric/);
    expect(() => v.validateMetric(rec(), 'volume_24h', undefined)).toThrow(/validation clock/);
    expect(() => v.validateMetric(rec(), 'volume_24h', NaN)).toThrow(/validation clock/);
  });
  it('ignores history that is not from the prior UTC day or the same window', () => {
    const sameDay = rec({ volume_24h: vol(100e6, '2026-12-06T05:45:00Z') });
    expect(v.validateMetric(sameDay, 'volume_24h', NOW, { previous: { value: 10e6, observed_at: '2026-12-06' } }).state).toBe('ESTIMATED');
    const wrongWindow = v.validateMetric(sameDay, 'volume_24h', NOW, { previous: { value: 10e6, observed_at: '2026-12-05', window: 'snapshot' } });
    expect(wrongWindow.state).toBe('ESTIMATED');
    expect(wrongWindow.issues.join()).toMatch(/ignored history/);
    const tooOld = v.validateMetric(sameDay, 'volume_24h', NOW, { previous: { value: 10e6, observed_at: '2026-12-03' } });
    expect(tooOld.state).toBe('ESTIMATED');
    expect(tooOld.issues.join()).toMatch(/ignored history/);
  });
  it('rejects non-ISO or zone-less timestamps and blank sources', () => {
    for (const at of ['2026-12-06T05:45:00', '2026-12-06 05:45:00Z', 'Dec 6, 2026']) {
      expect(v.validateMetric(rec({ volume_24h: vol(100e6, at) }), 'volume_24h', NOW).state, at).toBe('UNCONFIRMED');
    }
    expect(v.validateMetric(rec({ volume_24h: vol(100e6, '2026-12-06T00:45:00-05:00') }), 'volume_24h', NOW).state).toBe('ESTIMATED');
    expect(v.validateMetric(rec({ volume_24h: { ...vol(100e6), source: '   ' } }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
  });
  it('confirms zero only against a fresh matched zero independent source', () => {
    const independent = { open_interest: { value: 0, observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: true } };
    const r = v.validateMetric(rec({ open_interest: oi(0), independent }), 'open_interest', NOW);
    expect(r.state).toBe('VERIFIED');
    expect(r.issues).toEqual([]);
    const disagree = { ...independent, open_interest: { ...independent.open_interest, value: 1 } };
    const d = v.validateMetric(rec({ open_interest: oi(0), independent: disagree }), 'open_interest', NOW);
    expect(d.state).toBe('CONFLICTING');
    expect(d.issues.join()).toMatch(/FAIL diverges Infinity% from i/);
  });
  it('fails a zero primary against a nonzero independent, not just a warning', () => {
    const ind = (value: number) => ({ volume_24h: { value, observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: true } });
    const r = v.validateMetric(rec({ volume_24h: vol(0), independent: ind(5) }), 'volume_24h', NOW);
    expect(r.state).toBe('CONFLICTING');
    expect(r.issues.join()).toMatch(/FAIL diverges Infinity% from i/);
    expect(v.validateMetric(rec({ volume_24h: vol(0.5), independent: ind(5) }), 'volume_24h', NOW).state).toBe('CONFLICTING');
  });
  it('requires strict booleans for aggregate_only and timestamp_matched flags', () => {
    const zeroMarkets = rec({ market_count: 0, aggregate_only: 'false' });
    expect(v.validateMetric(zeroMarkets, 'open_interest', NOW).state).toBe('UNCONFIRMED');
    const independent = { volume_24h: { value: 95e6, observed_at: '2026-12-06T05:50:00Z', source: 'i', timestamp_matched: 'false' } };
    const r = v.validateMetric(rec({ independent }), 'volume_24h', NOW);
    expect(r.state).toBe('ESTIMATED');
    expect(r.issues.join()).toMatch(/timestamp is not matched/);
  });
  it('rejects negative amounts and unofficial N/A cells in the published table', () => {
    const data = { venues: [rec({ venue: 'Vest', market_count: 0, aggregate_only: true, volume_24h: vol(8.15e9) })] };
    const { results } = v.validateAll(data, NOW);
    const table = (oiCell: string, volCell: string) => `| Name | Open Interest | 24h Volume |\n|---|---|---|\n| Vest | ${oiCell} | ${volCell} |`;
    expect(v.checkTable(table('~$72M', 'N/A'), data, results)).toEqual([]);
    expect(v.checkTable(table('-$72M', 'N/A'), data, results).join()).toMatch(/does not match recorded/);
    expect(v.checkTable(table('~$72M', 'N/A $8.15B'), data, results).join()).toMatch(/expected N\/A/);
  });
  it('a same-day date-only volume/OI ratio above 50x still fails: date-only timestamps do not disable the ratio gate', () => {
    const r = v.validateMetric(rec({ open_interest: oi(72e6, '2026-12-06'), volume_24h: vol(72e6 * 60, '2026-12-06') }), 'volume_24h', NOW);
    expect(r.state).toBe('UNCONFIRMED');
    expect(r.issues.join()).toMatch(/volume\/OI 60x/);
  });
  it('ignores invalid, mis-windowed or future open interest for turnover and volume/OI ratio', () => {
    for (const open_interest of [
      oi(0), oi(-1), oi(Infinity),
      { ...oi(72e6), window: 'rolling-24h' },
      { ...oi(72e6), source: ' ' },
      oi(1, '2026-12-06T06:03:00Z'),
      oi(1, '2026-12-06'),
    ]) {
      expect(v.turnoverAllowed(rec({ open_interest }), NOW), JSON.stringify(open_interest)).toBe(false);
    }
    const recWithBadOi = rec({ open_interest: { ...oi(1), window: 'rolling-24h' }, volume_24h: vol(100e6) });
    const r = v.validateMetric(recWithBadOi, 'volume_24h', NOW);
    expect(r.state).toBe('ESTIMATED');
    expect(r.issues).toEqual([]);
  });
  it('fails closed on non-array or malformed aggregate entries without throwing', () => {
    const venues = [rec()];
    expect(() => v.validateAll({ venues, aggregates: {} }, NOW)).not.toThrow();
    expect(v.validateAll({ venues, aggregates: {} }, NOW).aggregateIssues.join()).toMatch(/aggregates must be an array/);
    expect(() => v.validateAll({ venues, aggregates: [null] }, NOW)).not.toThrow();
    expect(v.validateAll({ venues, aggregates: [null] }, NOW).aggregateIssues.join()).toMatch(/malformed aggregate/);
    expect(v.validateAll({ venues, aggregates: [{ name: 'all', key: 'weird', total: 72e6, venues: ['X'] }] }, NOW).aggregateIssues.join()).toMatch(/unknown metric/);
  });
  it('rejects duplicate, empty or unpublishable aggregate constituents', () => {
    const venues = [rec()];
    const agg = (a: object, vs = venues) => v.validateAll({ venues: vs, aggregates: [a] }, NOW).aggregateIssues.join();
    expect(agg({ name: 'all', key: 'open_interest', total: 144e6, venues: ['X', 'X'] })).toMatch(/duplicate constituent/);
    expect(agg({ name: 'all', key: 'open_interest', total: 0, venues: [] })).toMatch(/non-empty/);
    expect(v.checkConstituents(0, [])).toBe('fail');
    expect(v.checkConstituents(100, [-50, 150])).toBe('fail');
    const stale = rec({ open_interest: oi(72e6, '2026-12-04T05:00:00Z'), volume_24h: vol(100e6, '2026-12-04T05:00:00Z') });
    expect(agg({ name: 'all', key: 'open_interest', total: 72e6, venues: ['X'] }, [stale])).toMatch(/not publishable/);
  });
});


describe('validate_perp_metrics command line', () => {
  it('treats a date-only --now as the end of that day', () => {
    const asOf = (require('../data/tables/perp_metrics.json') as { as_of: string }).as_of;
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      const baseline = v.main([]);
      expect(v.main(['--now', asOf])).toBe(baseline);
    } finally {
      log.mockRestore();
    }
  });

  it('rejects missing and unparseable --now values', () => {
    const { execFileSync } = require('node:child_process') as typeof import('node:child_process');
    for (const args of [['--now', 'bogus'], ['--now'], ['--now', '2026-02-30'], ['--now', '2026-02-30T12:00:00Z'], ['--now', '2026-12-06T05:50:00'], ['--now', '--json'], ['--now', '2026-12-28', '--now'], ['--now', '2026-12-28', '--now', 'bogus']]) {
      let error: any;
      try {
        execFileSync(process.execPath, ['scripts/validate_perp_metrics.js', ...args], { encoding: 'utf8', stdio: 'pipe' });
      } catch (e) {
        error = e;
      }
      expect(error?.status, args.join(' ')).toBe(2);
    }
  });
});
