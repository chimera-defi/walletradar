import type { FilterState } from '@/components/WalletFilters';

export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.search) count++;
  if (filters.minScore > 0) count++;
  if (filters.maxScore < 100) count++;
  if (filters.recommendation.length) count++;
  if (filters.platforms.length) count++;
  if (filters.license.length) count++;
  if (filters.features.length) count++;
  if (filters.accountTypes.length) count++;
  if (filters.active.length) count++;
  if (filters.funding.length) count++;
  if (filters.airGap !== null) count++;
  if (filters.secureElement !== null) count++;
  if (filters.openSource.length) count++;
  if (filters.priceMin > 0 || filters.priceMax < 500) count++;
  if (filters.connectivity.length) count++;
  if (filters.cardType.length) count++;
  if (filters.custody.length) count++;
  if (filters.cardStatus.length) count++;
  if (filters.verification.length) count++;
  if (filters.region.length) count++;
  if (filters.businessSupport !== null) count++;
  if (filters.noAnnualFee !== null) count++;
  if (filters.cashBackMin > 0) count++;
  return count;
}

export function applyRangeFilter(
  filters: FilterState,
  range: 'score' | 'price',
  values: readonly [number, number],
): FilterState {
  const [min, max] = values;
  if (range === 'score') {
    return { ...filters, minScore: min, maxScore: Math.max(min, max) };
  }
  return { ...filters, priceMin: min, priceMax: Math.max(min, max) };
}
