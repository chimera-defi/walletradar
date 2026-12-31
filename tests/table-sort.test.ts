import { describe, expect, it } from 'vitest';
import { cellNumber, compareTableCells } from '../frontend/src/lib/table-sort';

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

  it('uses an earlier percentage over a later dollar amount', () => {
    expect(cellNumber('1.7% + $0.10 (1.02% with Emerald)')).toBeCloseTo(1.7);
    expect(cellNumber('1% (min $0.4)')).toBe(1);
    const fees = ['1.5% + 1% cross-border', '1.7% + $0.10 (1.02% with Emerald)', '1% (min $0.4)'];
    expect([...fees].sort((a, b) => compareTableCells(a, b, 'asc'))).toEqual(['1% (min $0.4)', '1.5% + 1% cross-border', '1.7% + $0.10 (1.02% with Emerald)']);
  });

  it('handles signed percentages, ranges and non-numeric cells', () => {
    expect(cellNumber('−0.0001% (rebate)')).toBeCloseTo(-0.0001);
    expect(cellNumber('2-3%')).toBe(2);
    expect(cellNumber('40x')).toBe(40);
    expect(cellNumber('No BTC market')).toBeNaN();
  });

  it('converts mixed currencies for price and fee ordering', () => {
    expect(cellNumber('~€129')).toBeCloseTo(149.64);
    expect(cellNumber('From €1 (SEPA on-ramp; varies by method)')).toBeCloseTo(1.16);
    expect(cellNumber('~₹100')).toBeCloseTo(1.2);
    const prices = ['~$149', '~€129', '~$160', '~€381', '~$399'];
    expect([...prices].sort((a, b) => compareTableCells(a, b, 'asc'))).toEqual(['~$149', '~€129', '~$160', '~$399', '~€381']);
    const fees = ['~₹100', '~$1.00', '~€2.49', '~$5.00', '~$30.00'];
    expect([...fees].sort((a, b) => compareTableCells(a, b, 'asc'))).toEqual(['~$1.00', '~₹100', '~€2.49', '~$5.00', '~$30.00']);
  });
});

describe('compareTableCells', () => {
  it('puts unknown cells last in both directions and keeps digit names alphabetical', () => {
    const money = ['TBD', '?', '-', '~$651M', '~$5.40B', '$0'];
    expect([...money].sort((a, b) => compareTableCells(a, b, 'desc'))).toEqual(['~$5.40B', '~$651M', '$0', 'TBD', '?', '-']);
    expect([...money].sort((a, b) => compareTableCells(a, b, 'asc'))).toEqual(['$0', '~$651M', '~$5.40B', '-', '?', 'TBD']);

    const names = ['Trezor Safe 3', 'Ledger Nano X', 'Blockstream Jade'];
    expect([...names].sort((a, b) => compareTableCells(a, b, 'asc'))).toEqual(['Blockstream Jade', 'Ledger Nano X', 'Trezor Safe 3']);
    expect([...names].sort((a, b) => compareTableCells(a, b, 'desc'))).toEqual(['Trezor Safe 3', 'Ledger Nano X', 'Blockstream Jade']);

    expect(compareTableCells('2025-10', '2025-09', 'asc')).toBeGreaterThan(0);
    expect(compareTableCells('2025-10', '2025-09', 'desc')).toBeLessThan(0);
  });
});

describe('compareTableCells word-prefixed counts', () => {
  it('keeps a name that starts with a digit alphabetical', () => {
    const names = ['Zerion', '1inch', 'Rabby'];
    expect([...names].sort((a, b) => compareTableCells(a, b, 'desc'))).toEqual(['Zerion', 'Rabby', '1inch']);
  });

  it('sorts country counts in both directions with unknown cells last', () => {
    const cells = ['175+ countries (excl. CN, IN)', 'Unknown', 'Over 18 countries', '🌍 Global (130+ countries; wirex.one)', 'FR'];
    expect([...cells].sort((a, b) => compareTableCells(a, b, 'asc'))).toEqual([
      'Over 18 countries',
      '🌍 Global (130+ countries; wirex.one)',
      '175+ countries (excl. CN, IN)',
      'FR',
      'Unknown',
    ]);
    expect([...cells].sort((a, b) => compareTableCells(a, b, 'desc'))).toEqual([
      '175+ countries (excl. CN, IN)',
      '🌍 Global (130+ countries; wirex.one)',
      'Over 18 countries',
      'FR',
      'Unknown',
    ]);
  });
});

describe('status icon columns', () => {
  it('ranks checks, warnings, private/risky and crosses by meaning, not code point', () => {
    const cells = ['❌ Closed', '✅ Full', '⚠️ Partial', '🔒 Private repo', 'TBD'];
    expect([...cells].sort((a, b) => compareTableCells(a, b, 'desc'))).toEqual(['✅ Full', '⚠️ Partial', '❌ Closed', '🔒 Private repo', 'TBD']);
    expect([...cells].sort((a, b) => compareTableCells(a, b, 'asc'))).toEqual(['🔒 Private repo', '❌ Closed', '⚠️ Partial', '✅ Full', 'TBD']);
    const api = ['❌ Closed', '🌐 Public', '✅ Open', '⚠️ Limited'];
    expect([...api].sort((a, b) => compareTableCells(a, b, 'desc'))).toEqual(['✅ Open', '🌐 Public', '⚠️ Limited', '❌ Closed']);
    const launch = ['❌ Discontinued', '🔄 Launching soon', '⚠️ Waitlist'];
    expect([...launch].sort((a, b) => compareTableCells(a, b, 'desc'))).toEqual(['⚠️ Waitlist', '🔄 Launching soon', '❌ Discontinued']);
    const recommendations = ['🟡 Situational', '🔴 Avoid', '🟢 Recommended'];
    expect([...recommendations].sort((a, b) => compareTableCells(a, b, 'desc'))).toEqual(['🟢 Recommended', '🟡 Situational', '🔴 Avoid']);
  });
});

describe('cash back column', () => {
  it('ranks by the highest rate, ignoring dollar caps', () => {
    const cells = ['Up to 1.5% (cashback capped at $50/mo)', 'Up to 20% (1% base)', '2-10% (capped at $5-$600/mo)', '6%'];
    expect([...cells].sort((a, b) => compareTableCells(a, b, 'desc', 'Cash Back'))).toEqual([cells[1], cells[2], cells[3], cells[0]]);
  });
});
