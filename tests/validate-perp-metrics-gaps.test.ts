import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const v = require('../scripts/validate_perp_metrics.js');
const root = path.resolve(__dirname, '..');
const NOW = Date.parse('2026-12-06T06:00:00Z');
const vol = (value: number, at = '2026-12-06T05:45:00Z') => ({ value, observed_at: at, source: 's', window: 'rolling-24h' });
const oi = (value: number, at = '2026-12-06T05:45:00Z') => ({ value, observed_at: at, source: 's', window: 'snapshot' });
const rec = (o: object = {}) => ({ venue: 'X', namespace: { platform: 'x', namespace: '', parent: null }, scope: 'venue', market_count: 10, open_interest: oi(72e6), volume_24h: vol(100e6), ...o });

describe('validate_perp_metrics gaps', () => {
  it('fails an unparsable observed_at and treats invalid timestamps as infinite skew', () => {
    const bad = v.validateMetric(rec({ volume_24h: vol(100e6, 'not-a-date') }), 'volume_24h', NOW);
    expect(bad.state).toBe('UNCONFIRMED');
    expect(bad.issues.join()).toContain('is not a date');
    expect(v.skewMinutes('not-a-date', '2026-12-06T05:45:00Z')).toBe(Infinity);
    expect(v.turnoverAllowed(rec({ open_interest: oi(72e6, 'nope') }))).toBe(false);
  });

  it('quarantines a >5x drop as well as a jump, unless confirmed', () => {
    const prev = { value: 1e9, observed_at: '2026-12-05' };
    const r = v.validateMetric(rec(), 'volume_24h', NOW, { previous: prev });
    expect(r.state).toBe('UNCONFIRMED');
    expect(r.issues.join()).toContain('jump since');
  });

  it('reports duplicate namespaces and a child whose platform differs from its parent', () => {
    const hl = rec({ venue: 'HL', namespace: { platform: 'hl', namespace: '', parent: null } });
    const dup = rec({ venue: 'HL2', namespace: { platform: 'hl', namespace: '', parent: null } });
    const wrong = rec({ venue: 'xyz', namespace: { platform: 'xyz', namespace: 'x', parent: 'hl' } });
    const issues = v.validateNamespaces([hl, dup, wrong]);
    expect(issues.some((i: string) => i.includes('duplicate namespace hl/'))).toBe(true);
    expect(issues.some((i: string) => i.includes('platform must equal parent'))).toBe(true);
  });

  it('validateAll handles missing aggregate constituent venues and warning-level aggregate drift', () => {
    const data = {
      venues: [rec()],
      aggregates: [
        { name: 'all', key: 'open_interest', total: 100e6, venues: ['X', 'Missing'] },
        { name: 'near', key: 'open_interest', total: 76e6, venues: ['X'] },
      ],
    };
    const { aggregateIssues } = v.validateAll(data, NOW);
    expect(aggregateIssues.find((i: string) => i.startsWith('FAIL all'))).toBeTruthy();
    expect(aggregateIssues.find((i: string) => i.startsWith('WARN near'))).toBeTruthy();
  });

  it('checkTable reports a missing venue row', () => {
    const data = { venues: [rec({ venue: 'Ghost' })] };
    const { results } = v.validateAll(data, NOW);
    const table = '| Name | Open Interest | 24h Volume |\n|---|---|---|\n| Other | ~$72M | ~$100M |';
    expect(v.checkTable(table, data, results).join()).toContain('Ghost: no table row');
  });

  it('CLI supports --json and human output on the checked-in data and exits 0', () => {
    const json = JSON.parse(execFileSync('node', ['scripts/validate_perp_metrics.js', '--json'], { cwd: root, encoding: 'utf8' }));
    expect(json.results).toHaveLength(20);
    expect(json.namespaceIssues).toEqual([]);
    expect(json.tableErrors).toEqual([]);
    const human = execFileSync('node', ['scripts/validate_perp_metrics.js'], { cwd: root, encoding: 'utf8' });
    expect(human).toMatch(/20 venues, 0 errors/);
  });
});
