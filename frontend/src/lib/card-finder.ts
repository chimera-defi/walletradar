import { estimateEarnings, type EarningsEstimate } from './card-economics';
import type { CryptoCard } from '@/types/wallets';

export type FinderRegion = 'US' | 'EU';

export interface CardFinderInput {
  region: FinderRegion;
  monthlySpend: number;
  foreignSharePct: number;
}

export type RangeEstimate = Extract<EarningsEstimate, { kind: 'range' }>;

export interface RankedCard {
  card: CryptoCard;
  estimate: RangeEstimate;
  /** Source fee/reward cells the estimate is based on, including caps and tiers. */
  assumptions: string[];
}

export interface UnestimatedCard {
  card: CryptoCard;
  reason: string;
}

export interface CardFinderResult {
  ranked: RankedCard[];
  noEstimate: UnestimatedCard[];
  excludedCount: number;
}

export function isCardEligible(card: CryptoCard, region: FinderRegion): boolean {
  if (card.status === 'inactive' || card.status === 'launching' || card.applicationStatus === 'closed') return false;
  return region === 'US'
    ? card.usAvailability === 'supported'
    : card.regionCodes.includes('EU');
}

export function findCards(cards: CryptoCard[], input: CardFinderInput): CardFinderResult {
  const ranked: RankedCard[] = [];
  const noEstimate: UnestimatedCard[] = [];
  let excludedCount = 0;
  const estimateInput = { monthlySpend: input.monthlySpend, foreignSharePct: input.foreignSharePct };

  for (const card of cards) {
    if (!isCardEligible(card, input.region)) {
      excludedCount += 1;
      continue;
    }
    const estimate = estimateEarnings(card, estimateInput);
    if (estimate.kind === 'range') {
      ranked.push({
        card,
        estimate,
        assumptions: [card.cashBack, card.bestFor].filter((text): text is string => Boolean(text?.trim())),
      });
    } else if (estimate.kind === 'uncomputable') {
      noEstimate.push({ card, reason: estimate.reason });
    } else {
      excludedCount += 1;
    }
  }

  ranked.sort((a, b) =>
    b.estimate.conservative - a.estimate.conservative ||
    b.estimate.best - a.estimate.best ||
    a.card.name.localeCompare(b.card.name));
  noEstimate.sort((a, b) => a.card.name.localeCompare(b.card.name));

  return { ranked, noEstimate, excludedCount };
}

export function formatUsd(value: number): string {
  return `${value < 0 ? '-' : ''}$${Math.abs(value).toLocaleString('en-US')}`;
}

export function formatEstimateRange(estimate: RangeEstimate): string {
  const best = formatUsd(estimate.best);
  const conservative = formatUsd(estimate.conservative);
  return best === conservative ? best : `${conservative} to ${best}`;
}
