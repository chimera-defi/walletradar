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
  it('allows 0 markets for a documented aggregate-only source, or an independent source within 25%', () => {
    expect(v.validateMetric(rec({ market_count: 0, aggregate_only: true }), 'open_interest', NOW).state).toBe('ESTIMATED');
    const ind = { open_interest: { value: 70e6, observed_at: 'x', source: 'i', timestamp_matched: false } };
    expect(v.validateMetric(rec({ market_count: 0, independent: ind }), 'open_interest', NOW).state).toBe('ESTIMATED');
  });
  it('warns above 20x and fails above 50x volume/OI', () => {
    expect(v.validateMetric(rec({ volume_24h: vol(72e6 * 30) }), 'volume_24h', NOW).issues[0]).toMatch(/^WARN/);
    expect(v.validateMetric(rec({ volume_24h: vol(72e6 * 60) }), 'volume_24h', NOW).state).toBe('UNCONFIRMED');
  });
  it('cross-source: >25% warns, >100% fails only when timestamp-matched, within 25% and matched is VERIFIED', () => {
    const ind = (value: number, matched: boolean) => ({ volume_24h: { value, observed_at: 'x', source: 'i', timestamp_matched: matched } });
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
    const { results, namespaceIssues } = v.validateAll(data, Date.parse(`${data.as_of}T23:59:59Z`));
    expect(namespaceIssues).toEqual([]);
    expect(data.venues.length).toBe(20);
    expect(v.checkTable(fs.readFileSync('data/tables/PERP_DEXES.md', 'utf8'), data, results)).toEqual([]);
    expect(results.find((r: any) => r.venue === 'Vest Markets').volume_24h.state).toBe('UNCONFIRMED');
  });
});
