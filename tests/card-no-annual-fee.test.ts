import { describe, expect, it } from 'vitest';
import type { CryptoCard } from '../frontend/src/types/wallets';
import { filterCryptoCards } from '../frontend/src/lib/wallet-filtering';

const card = (annualFee: string, id = annualFee): CryptoCard => ({
  id, name: annualFee, score: 50, methodologyVersion: 'v', scoreBreakdown: [], cardType: 'debit', custody: 'cefi',
  businessSupport: 'no', region: 'US', regionCode: 'US', regionCodes: ['US'], usAvailability: 'supported', lastVerified: null,
  cashBack: '1%', cashBackMax: 1, annualFee, fxFee: '0%', rewards: 'x', provider: 'C', providerUrl: null,
  status: 'active', bestFor: '', recommendation: 'situational', type: 'card',
});

describe('filterCryptoCards noAnnualFee', () => {
  it('accepts exact zero fees with currency symbols or notes', () => {
    const free = ['$0', '€0', '£0', '0', 'Free', '0%', '$0 (Lite)', '$0 ($10 activation)', '$0 annual ($12 KYC, $80 card)', '$0/yr', '$0 per year'];
    expect(filterCryptoCards(free.map((fee) => card(fee)), { noAnnualFee: true }).map((c) => c.annualFee)).toEqual(free);
  });

  it('rejects fee ranges and non-zero amounts that merely start with $0', () => {
    const paid = ['$0-$199/yr', '$0-$199/yr (base)', '$0.50', '$0.4)', '$10', '$99', '$0-$14.99/mo', ''];
    expect(filterCryptoCards(paid.map((fee) => card(fee)), { noAnnualFee: true })).toEqual([]);
  });
});
