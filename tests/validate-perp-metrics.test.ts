import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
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
  it('stale after 24h; a missing field is UNCONFIRMED; >5x jump is quarantined', () => {
    expect(v.validateMetric(rec({ volume_24h: vol(1e8, '2026-12-04T05:00:00Z') }), 'volume_24h', NOW).state).toBe('STALE');
    expect(v.validateMetric(rec({ volume_24h: undefined }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    const prev = { value: 10e6, observed_at: '2026-12-05' };
    expect(v.validateMetric(rec(), 'volume_24h', NOW, { previous: prev }).state).toBe('UNCONFIRMED');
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
  it('a fresh, agreeing but unmatched independent source does not confirm; a future-dated one does not either', () => {
    const base = { market_count: 0, volume_24h: vol(8.15e9), open_interest: oi(72e6) };
    const indv = (at: string, matched: boolean) => ({ volume_24h: { value: 8e9, observed_at: at, source: 'i', timestamp_matched: matched } });
    expect(v.validateMetric(rec({ ...base, independent: indv('2026-12-06T05:50:00Z', false) }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ ...base, independent: indv('2030-01-01', true) }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(rec({ ...base, independent: indv('2026-12-06T06:03:00Z', true) }), 'volume_24h', NOW).state).toBe('ESTIMATED');
  });
  it('checkTable rejects publishing a failed metric and a mismatched valid one', () => {
    const data = { venues: [rec({ venue: 'Vest', market_count: 0, aggregate_only: true, volume_24h: vol(8.15e9) })] };
    const { results } = v.validateAll(data, NOW);
    const table = (oiCell: string, volCell: string) => `| Name | Open Interest | 24h Volume |\n|---|---|---|\n| Vest | ${oiCell} | ${volCell} |`;
    expect(v.checkTable(table('~$72M', 'N/A'), data, results)).toEqual([]);
    expect(v.checkTable(table('~$72M', '~$8.15B'), data, results).join()).toMatch(/Vest volume_24h: UNCONFIRMED/);
    expect(v.checkTable(table('~$10M', 'N/A'), data, results).join()).toMatch(/does not match recorded/);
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
});

describe('validate_perp_metrics edge cases', () => {
  it('treats non-finite, negative and missing values as UNCONFIRMED', () => {
    for (const value of [Infinity, -Infinity, NaN, -1]) {
      const metric = { value, observed_at: '2026-12-06T05:45:00Z', source: 's', window: 'rolling-24h' };
      expect(v.validateMetric(rec({ volume_24h: metric }), 'volume_24h', NOW).state, String(value)).toBe('UNCONFIRMED');
    }
  });

  it('checkTable returns errors rather than throwing on empty or malformed markdown', () => {
    const data = { venues: [rec({ venue: 'X' })] };
    const { results } = v.validateAll(data, NOW);
    expect(v.checkTable('', data, results).join()).toMatch(/no table header/);
    expect(v.checkTable('| Name |\n|---|\n| X |', data, results).join()).toMatch(/missing column/);
    expect(v.checkTable('| Name | Open Interest | 24h Volume |\n|---|---|---|\n| X | ~$72M | ~$100M |', { venues: [rec({ venue: 'X', volume_24h: undefined })] }, results).length).toBeGreaterThan(0);
    expect(v.checkTable(null as any, data, results).join()).toMatch(/not a string/);
  });

  it('validateAll reports malformed data and aggregates instead of throwing', () => {
    const now = NOW;
    for (const data of [{}, { venues: null }, { venues: [null] }, { venues: [{ venue: 'X' }] }]) {
      expect(() => v.validateAll(data as any, now)).not.toThrow();
      const out = v.validateAll(data as any, now);
      expect(out.namespaceIssues.concat(out.aggregateIssues).join()).toMatch(/FAIL/);
    }
    const base = rec({ venue: 'X' });
    expect(v.validateAll({ venues: [{ ...base, open_interest: undefined }], aggregates: [{ name: 'all', key: 'open_interest', total: 5, venues: ['X'] }] } as any, now).aggregateIssues.join()).toMatch(/missing venue\/metric/);
    expect(v.validateAll({ venues: [base], aggregates: { bad: true } } as any, now).aggregateIssues.join()).toMatch(/must be an array/);
    expect(v.validateAll({ venues: [base], aggregates: [null] } as any, now).aggregateIssues.join()).toMatch(/invalid aggregate/);
  });

  it('rejects impossible calendar dates in --now and observed_at, and malformed aggregates/results', () => {
    expect(v.parseIsoInstant('2026-02-31')).toBeNull();
    expect(v.parseIsoInstant('12345')).toBeNull();
    expect(v.parseIsoInstant('2026-12-06')).not.toBeNull();
    expect(v.parseIsoInstant('2026-12-06T05:45:00Z')).not.toBeNull();
    const metric = { value: 1e6, observed_at: '2026-02-31', source: 's', window: 'w' };
    expect(v.validateMetric(rec({ volume_24h: metric }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    expect(v.validateMetric(null as any, 'volume_24h', NOW).state).toBe('UNCONFIRMED');
    const base = rec({ venue: 'X' });
    const badAgg = v.validateAll({ venues: [base], aggregates: [{ name: 'a', key: 'open_interest', total: -1, venues: ['X'] }] } as any, NOW);
    expect(badAgg.aggregateIssues.join()).toMatch(/invalid aggregate/);
    const badKey = v.validateAll({ venues: [base], aggregates: [{ name: 'a', key: 'bogus', total: 0, venues: [] }] } as any, NOW);
    expect(badKey.aggregateIssues.join()).toMatch(/invalid aggregate/);
    expect(v.checkTable('| Name | Open Interest | 24h Volume |\n|---|---|---|\n| X | ~$72M | ~$100M |', { venues: [base] }, [{ venue: 'X' }] as any).join()).toMatch(/no validation result/);
  });

  it('exits 2 on a missing or unparseable --now instead of validating against NaN', () => {
    const { execFileSync } = require('node:child_process') as typeof import('node:child_process');
    for (const args of [['--now', 'bogus'], ['--now'], ['--now', '2026-02-31'], ['--now', '12345']]) {
      let error: any;
      try {
        execFileSync('node', ['scripts/validate_perp_metrics.js', ...args], { encoding: 'utf8', stdio: 'pipe' });
      } catch (e) {
        error = e;
      }
      expect(error?.status, args.join(' ')).toBe(2);
      expect(String(error?.stderr)).toMatch(/Invalid --now/);
    }
  });
});
