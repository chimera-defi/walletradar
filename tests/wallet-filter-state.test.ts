import { describe, expect, it } from 'vitest';
import { applyRangeFilter, countActiveFilters } from '../frontend/src/lib/wallet-filter-state';

const DEFAULT_FILTERS = {
  search: '',
  minScore: 0,
  maxScore: 100,
  recommendation: [] as string[],
  platforms: [] as string[],
  license: [] as string[],
  features: [] as string[],
  accountTypes: [] as string[],
  active: [] as string[],
  funding: [] as string[],
  airGap: null as boolean | null,
  secureElement: null as boolean | null,
  openSource: [] as string[],
  priceMin: 0,
  priceMax: 500,
  connectivity: [] as string[],
  cardType: [] as string[],
  custody: [] as string[],
  cardStatus: [] as string[],
  verification: [] as string[],
  region: [] as string[],
  businessSupport: null as boolean | null,
  noAnnualFee: null as boolean | null,
  cashBackMin: 0,
};

describe('countActiveFilters', () => {
  it('counts nothing for the default filters', () => {
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0);
  });

  it('counts a price range change like the other range filters', () => {
    expect(countActiveFilters({ ...DEFAULT_FILTERS, priceMin: 100 })).toBe(1);
    expect(countActiveFilters({ ...DEFAULT_FILTERS, priceMax: 200 })).toBe(1);
    expect(countActiveFilters({ ...DEFAULT_FILTERS, priceMin: 100, priceMax: 200 })).toBe(1);
  });
});

describe('applyRangeFilter', () => {
  it('applies both ends of a score range in one update', () => {
    const next = applyRangeFilter(DEFAULT_FILTERS, 'score', [80, 100]);
    expect(next.minScore).toBe(80);
    expect(next.maxScore).toBe(100);
  });

  it('applies both ends of a price range in one update', () => {
    const next = applyRangeFilter(DEFAULT_FILTERS, 'price', [150, 300]);
    expect(next.priceMin).toBe(150);
    expect(next.priceMax).toBe(300);
  });

  it('never leaves a range inverted when the minimum is dragged past the maximum', () => {
    const score = applyRangeFilter(DEFAULT_FILTERS, 'score', [80, 50]);
    expect(score.minScore).toBe(80);
    expect(score.maxScore).toBeGreaterThanOrEqual(score.minScore);

    const price = applyRangeFilter(DEFAULT_FILTERS, 'price', [300, 100]);
    expect(price.priceMin).toBe(300);
    expect(price.priceMax).toBeGreaterThanOrEqual(price.priceMin);
  });

  it('keeps unrelated fields untouched', () => {
    const base = { ...DEFAULT_FILTERS, search: 'ledger', region: ['EU'] };
    const next = applyRangeFilter(base, 'score', [60, 90]);
    expect(next.search).toBe('ledger');
    expect(next.region).toEqual(['EU']);
  });
});
