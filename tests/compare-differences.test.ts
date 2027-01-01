/**
 * Tests for frontend/src/lib/compare-differences.ts
 * Run with: bunx vitest run tests/compare-differences.test.ts
 */
import { describe, expect, it } from 'vitest';
import { displayValueKey, hasRowDifferences } from '../frontend/src/lib/compare-differences';

describe('hasRowDifferences', () => {
  it('returns false when every displayed value matches', () => {
    expect(hasRowDifferences(['Ledger', 'Ledger'])).toBe(false);
    expect(hasRowDifferences([true, true, true])).toBe(false);
    expect(hasRowDifferences([null, undefined])).toBe(false);
  });

  it('returns true when values differ', () => {
    expect(hasRowDifferences(['Ledger', 'Trezor'])).toBe(true);
    expect(hasRowDifferences([true, false])).toBe(true);
    expect(hasRowDifferences([null, 'Ledger'])).toBe(true);
  });

  it('treats Unknown and Verify as values, never as matches for a real value', () => {
    expect(hasRowDifferences(['Unknown', 'Ledger'])).toBe(true);
    expect(hasRowDifferences(['Verify', 'Ledger'])).toBe(true);
    expect(hasRowDifferences(['Unknown', 'Verify'])).toBe(true);
    expect(hasRowDifferences(['Unknown', 'Unknown'])).toBe(false);
    expect(hasRowDifferences(['Verify', 'Verify'])).toBe(false);
  });

  it('returns false with fewer than two products', () => {
    expect(hasRowDifferences([])).toBe(false);
    expect(hasRowDifferences(['Ledger'])).toBe(false);
  });

  it('compares rendered elements by displayed content', () => {
    const el = (props: Record<string, unknown>) => ({ $$typeof: Symbol.for('react.element'), type: 'a', props });
    const visit = (href: string) => el({ href, children: 'Visit' });
    expect(hasRowDifferences([visit('https://a.example'), visit('https://b.example')])).toBe(true);
    expect(hasRowDifferences([visit('https://a.example'), visit('https://a.example')])).toBe(false);
    expect(hasRowDifferences([visit('https://a.example'), '-'])).toBe(true);
  });

  it('distinguishes elements whose props render differently', () => {
    const el = (props: Record<string, unknown>) => ({ $$typeof: Symbol.for('react.element'), type: 'span', props });
    expect(hasRowDifferences([el({ labels: ['a', 'b'] }), el({ labels: ['a', 'b'] })])).toBe(false);
    expect(hasRowDifferences([el({ labels: ['a', 'b'] }), el({ labels: ['a'] })])).toBe(true);
  });

  it('treats non-rendering children as equivalent', () => {
    const el = (props: Record<string, unknown>) => ({ $$typeof: Symbol.for('react.element'), type: 'span', props });
    expect(hasRowDifferences([el({}), el({ children: null })])).toBe(false);
    expect(hasRowDifferences([el({ children: false }), el({ children: [null, false] })])).toBe(false);
    expect(hasRowDifferences([el({ children: 0 }), el({})])).toBe(true);
    expect(hasRowDifferences([el({ children: '' }), el({})])).toBe(false);
    expect(hasRowDifferences([el({ children: [' ', false] }), el({ children: null })])).toBe(false);
  });

  it('normalizes whitespace and empty placeholders', () => {
    expect(displayValueKey(' Ledger ')).toBe('s:Ledger');
    expect(hasRowDifferences(['', null, undefined, '-'])).toBe(false);
  });
});
