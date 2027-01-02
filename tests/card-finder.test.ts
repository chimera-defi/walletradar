import path from 'path';
import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_CARD_FINDER_INPUT,
  findCards,
  parseCardFinderParams,
  serializeCardFinderParams,
  type FinderRegion,
} from '../frontend/src/lib/card-finder';
import type { CryptoCard } from '../frontend/src/types/wallets';

function card(overrides: Partial<CryptoCard>): CryptoCard {
  return {
    id: 'card', name: 'Card', attributes: undefined,
    score: 80, methodologyVersion: '1', scoreBreakdown: [],
    cardType: 'debit', custody: 'self', businessSupport: 'no',
    region: 'US', regionCode: 'US', regionCodes: ['US'],
    usAvailability: 'supported', lastVerified: null,
    cashBack: '2%', cashBackMax: 2, annualFee: '$0', fxFee: '0%',
    rewards: 'Cash', provider: 'Card', providerUrl: 'https://example.com',
    status: 'active', bestFor: '', recommendation: 'recommended', type: 'card',
    ...overrides,
  };
}

describe('card finder', () => {
  it('ranks eligible cards by estimated yearly value', () => {
    const cards = [
      card({ id: 'low', name: 'Low', cashBack: '1%' }),
      card({ id: 'high', name: 'High', cashBack: '5%' }),
      card({ id: 'mid', name: 'Mid', cashBack: '3%', annualFee: '$10/yr' }),
    ];
    const result = findCards(cards, { region: 'US', monthlySpend: 1000, foreignSharePct: 0 });
    expect(result.ranked.map(r => r.card.id)).toEqual(['high', 'mid', 'low']);
    expect(result.ranked[0].estimate.best).toBe(600);
    expect(result.noEstimate).toEqual([]);
  });

  it('changes estimated values when monthly spend changes', () => {
    const cards = [card({ cashBack: '2%' })];
    const low = findCards(cards, { region: 'US', monthlySpend: 1000, foreignSharePct: 0 }).ranked[0].estimate;
    const high = findCards(cards, { region: 'US', monthlySpend: 3000, foreignSharePct: 0 }).ranked[0].estimate;
    expect(low.best).toBe(240);
    expect(high.best).toBe(720);
  });

  it('excludes inactive and closed cards and uses usAvailability for US eligibility', () => {
    const cards = [
      card({ id: 'inactive', name: 'Inactive', status: 'inactive' }),
      card({ id: 'closed', name: 'Closed', applicationStatus: 'closed' }),
      card({ id: 'soon', name: 'Launching', status: 'launching' }),
      card({ id: 'ussum', name: 'US Flag Only', regionCodes: ['US'], usAvailability: 'excluded' }),
      card({ id: 'usok', name: 'US Supported', regionCodes: ['EU'], usAvailability: 'supported' }),
      card({ id: 'eu', name: 'EU Card', regionCodes: ['EU'], usAvailability: 'excluded' }),
    ];
    const us = findCards(cards, { region: 'US', monthlySpend: 1000, foreignSharePct: 0 });
    expect(us.ranked.map(r => r.card.id)).toEqual(['usok']);
    expect(us.excludedCount).toBe(5);
    const eu = findCards(cards, { region: 'EU' as FinderRegion, monthlySpend: 1000, foreignSharePct: 0 });
    expect(eu.ranked.map(r => r.card.id)).toEqual(['eu', 'usok']);
    expect(eu.excludedCount).toBe(4);
  });

  it('lists cards with no computable estimate separately with the reason', () => {
    const cards = [
      card({ id: 'ok', name: 'OK' }),
      card({ id: 'tbd', name: 'TBD', cashBack: 'TBD' }),
      card({ id: 'blocked', name: 'Blocked', estimateBlock: 'Rewards not verified' }),
    ];
    const result = findCards(cards, { region: 'US', monthlySpend: 1000, foreignSharePct: 0 });
    expect(result.ranked.map(r => r.card.id)).toEqual(['ok']);
    expect(result.noEstimate.map(r => [r.card.id, r.reason])).toEqual([
      ['blocked', 'Rewards not verified'],
      ['tbd', 'Cashback is TBD or not a plain rate'],
    ]);
  });

  it('shows source reward terms as assumptions, including caps and tiers', () => {
    const cards = [card({ cashBack: 'Up to 2% (1% base)', bestFor: 'cashback capped at $50/mo' })];
    const result = findCards(cards, { region: 'US', monthlySpend: 1000, foreignSharePct: 0 });
    expect(result.ranked[0].assumptions).toEqual(['Up to 2% (1% base)', 'cashback capped at $50/mo']);
  });

  it('ranks real card data differently for US and EU and changes values with spend', async () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const { parseCryptoCards } = await import('../frontend/src/lib/wallet-data');
    const cards = parseCryptoCards(new Date('2026-12-21T00:00:00Z'));
    spy.mockRestore();

    const us = findCards(cards, { region: 'US', monthlySpend: 1000, foreignSharePct: 20 });
    const eu = findCards(cards, { region: 'EU', monthlySpend: 1000, foreignSharePct: 20 });
    expect(us.ranked.length).toBeGreaterThan(0);
    expect(eu.ranked.length).toBeGreaterThan(0);
    expect(us.ranked.map(r => r.card.id)).not.toEqual(eu.ranked.map(r => r.card.id));
    expect(us.noEstimate.length).toBeGreaterThan(0);

    const bigger = findCards(cards, { region: 'US', monthlySpend: 5000, foreignSharePct: 20 });
    const values = (r: ReturnType<typeof findCards>) => new Map(r.ranked.map(x => [x.card.id, x.estimate.best]));
    const smallValues = values(us);
    expect(bigger.ranked.some(x => smallValues.get(x.card.id) !== x.estimate.best)).toBe(true);
  });

  it('normalizes non-finite, out-of-range and invalid inputs before ranking', () => {
    const usCard = card({ id: 'us', cashBack: '2%' });
    const euCard = card({ id: 'eu', regionCodes: ['EU'], usAvailability: 'excluded' });

    const capped = findCards([usCard], { region: 'US', monthlySpend: 2_000_000, foreignSharePct: 0 });
    expect(capped.ranked[0].estimate.best).toBe(240_000);

    const nonFinite = findCards([usCard], { region: 'US', monthlySpend: Infinity, foreignSharePct: 0 });
    expect(Number.isFinite(nonFinite.ranked[0].estimate.best)).toBe(true);
    expect(nonFinite.ranked[0].estimate.best).toBe(240);

    const invalidRegion = findCards([euCard], { region: 'XX' as FinderRegion, monthlySpend: 1000, foreignSharePct: 0 });
    expect(invalidRegion.ranked).toEqual([]);
    expect(invalidRegion.excludedCount).toBe(1);
  });

  it('parses and serializes finder params as a round trip', () => {
    const input = { region: 'EU' as FinderRegion, monthlySpend: 2500, foreignSharePct: 35 };
    const query = serializeCardFinderParams(input);
    expect(query).toBe('region=EU&spend=2500&foreign=35');
    expect(parseCardFinderParams(query)).toEqual(input);
    expect(parseCardFinderParams(new URLSearchParams(query))).toEqual(input);
    expect(parseCardFinderParams(serializeCardFinderParams(DEFAULT_CARD_FINDER_INPUT))).toEqual(DEFAULT_CARD_FINDER_INPUT);
  });

  it('falls back to defaults for missing or invalid finder params', () => {
    expect(parseCardFinderParams('')).toEqual(DEFAULT_CARD_FINDER_INPUT);
    expect(parseCardFinderParams('region=XX&spend=abc&foreign=-5')).toEqual(DEFAULT_CARD_FINDER_INPUT);
    expect(parseCardFinderParams('region=US&spend=-1&foreign=101')).toEqual(DEFAULT_CARD_FINDER_INPUT);
    expect(parseCardFinderParams('region=EU&spend=0&foreign=100')).toEqual({
      region: 'EU', monthlySpend: 0, foreignSharePct: 100,
    });
    expect(parseCardFinderParams('region=eu&spend=Infinity&foreign=20.5')).toEqual({
      region: 'US', monthlySpend: 1000, foreignSharePct: 20.5,
    });
    expect(parseCardFinderParams('region=US&spend=0x10&foreign=0b101')).toEqual(DEFAULT_CARD_FINDER_INPUT);
  });
});
