import { describe, expect, it } from 'vitest';
import { cellNumber } from '../frontend/src/lib/table-sort';

describe('cellNumber', () => {
  it('compares money by magnitude', () => {
    expect(cellNumber('~$651M')).toBe(651e6);
    expect(cellNumber('~$5.40B')).toBe(5.4e9);
    expect(cellNumber('~$7.1M')).toBeCloseTo(7.1e6);
  });

  it('uses the first amount and ignores parenthetical fees and issuance notes', () => {
    expect(cellNumber('$0 ($10 activation)')).toBe(0);
    expect(cellNumber('$0 ($20 issuance waived for a limited time)')).toBe(0);
    expect(cellNumber('$0 ($10-$100 issuance)')).toBe(0);
    expect(cellNumber('$0 (€9.99 issuance)')).toBe(0);
    expect(cellNumber('$0-$199/yr')).toBe(0);
    expect(cellNumber('$0-$29.99/mo')).toBe(0);
    expect(cellNumber('$0-$1M')).toBe(0);
    expect(cellNumber('$10-$1M')).toBe(10);
  });

  it('handles comma-grouped amounts and signed money', () => {
    expect(cellNumber('$1,234')).toBe(1234);
    expect(cellNumber('$12,345.67')).toBeCloseTo(12345.67);
    expect(cellNumber('1,875')).toBe(1875);
    expect(cellNumber('24,355')).toBe(24355);
    expect(cellNumber('1,000')).toBeGreaterThan(cellNumber('999'));
    expect(cellNumber('-1,234.5')).toBe(-1234.5);
    expect(cellNumber('−$5M')).toBe(-5e6);
    expect(cellNumber('$-5M')).toBe(-5e6);
  });

  it('handles signed percentages, ranges and non-numeric cells', () => {
    expect(cellNumber('−0.0001% (rebate)')).toBeCloseTo(-0.0001);
    expect(cellNumber('2-3%')).toBe(2);
    expect(cellNumber('40x')).toBe(40);
    expect(cellNumber('No BTC market')).toBeNaN();
  });
});
