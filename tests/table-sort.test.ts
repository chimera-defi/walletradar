import { describe, expect, it } from 'vitest';
import { cellNumber } from '../frontend/src/lib/table-sort';

describe('cellNumber', () => {
  it('compares money values by magnitude', () => {
    expect(cellNumber('~$651M')).toBe(651e6);
    expect(cellNumber('~$5.40B')).toBe(5.4e9);
  });

  it('uses the leading amount instead of digits in parenthetical fee notes', () => {
    expect(cellNumber('$0 ($10 activation)')).toBe(0);
    expect(cellNumber('$0 ($20 issuance waived for a limited time)')).toBe(0);
    expect(cellNumber('$0 ($10-$100 issuance)')).toBe(0);
    expect(cellNumber('$0 (€9.99 issuance)')).toBe(0);
  });

  it('handles signed values and non-numeric cells', () => {
    expect(cellNumber('−0.0001% (rebate)')).toBeCloseTo(-0.0001);
    expect(cellNumber('2-3%')).toBe(2);
    expect(cellNumber('No BTC market')).toBeNaN();
  });
});
