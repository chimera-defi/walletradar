import { describe, expect, it } from 'vitest';
import scoring from '../frontend/src/lib/scoring';

const fees = (annual: string) =>
  scoring.computeCardScore(['X', '', 'Debit', '', '', '', '', annual, '', '', '✅'])
    .breakdown.find((e: { key: string }) => e.key === 'fees')!.score;

describe('monthly card fees', () => {
  it('annualises only the monthly part, including abbreviated ranges', () => {
    expect(fees('$0-25/mo')).toBe(fees('$300/yr'));
    expect(fees('$5/mo or $50/yr')).toBe(fees('$60/yr'));
  });
});
