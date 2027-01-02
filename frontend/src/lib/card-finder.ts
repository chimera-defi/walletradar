import { estimateEarnings, type EarningsEstimate } from './card-economics';
import type { CryptoCard } from '@/types/wallets';

export type FinderRegion = 'US' | 'EU';

export interface CardFinderInput {
  region: FinderRegion;
  monthlySpend: number;
  foreignSharePct: number;
}

export const DEFAULT_CARD_FINDER_INPUT: CardFinderInput = {
  region: 'US',
  monthlySpend: 1000,
  foreignSharePct: 20,
};

export const CARD_FINDER_LIMITS = {
  monthlySpend: { min: 0, max: 1000000 },
  foreignSharePct: { min: 0, max: 100 },
} as const;

function isFinderRegion(value: string | null): value is FinderRegion {
  return value === 'US' || value === 'EU';
}

function parseBoundedNumber(raw: string | null, min: number, max: number, fallback: number): number {
  if (raw === null) return fallback;
  const trimmed = raw.trim();
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(trimmed)) return fallback;
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < min || value > max) return fallback;
  return value;
}

export function normalizeCardFinderInput(input: Partial<CardFinderInput> = {}): CardFinderInput {
  const region = input.region === 'US' || input.region === 'EU' ? input.region : DEFAULT_CARD_FINDER_INPUT.region;
  const rawSpend = input.monthlySpend;
  const monthlySpend = typeof rawSpend === 'number' && Number.isFinite(rawSpend)
    ? Math.min(CARD_FINDER_LIMITS.monthlySpend.max, Math.max(CARD_FINDER_LIMITS.monthlySpend.min, rawSpend))
    : DEFAULT_CARD_FINDER_INPUT.monthlySpend;
  const rawForeign = input.foreignSharePct;
  const foreignSharePct = typeof rawForeign === 'number' && Number.isFinite(rawForeign)
    ? Math.min(CARD_FINDER_LIMITS.foreignSharePct.max, Math.max(CARD_FINDER_LIMITS.foreignSharePct.min, rawForeign))
    : DEFAULT_CARD_FINDER_INPUT.foreignSharePct;
  return { region, monthlySpend, foreignSharePct };
}

export function parseCardFinderParams(params: URLSearchParams | string): CardFinderInput {
  const search = typeof params === 'string' ? new URLSearchParams(params) : params;
  const region = search.get('region');
  return {
    region: isFinderRegion(region) ? region : DEFAULT_CARD_FINDER_INPUT.region,
    monthlySpend: parseBoundedNumber(
      search.get('spend'),
      CARD_FINDER_LIMITS.monthlySpend.min,
      CARD_FINDER_LIMITS.monthlySpend.max,
      DEFAULT_CARD_FINDER_INPUT.monthlySpend,
    ),
    foreignSharePct: parseBoundedNumber(
      search.get('foreign'),
      CARD_FINDER_LIMITS.foreignSharePct.min,
      CARD_FINDER_LIMITS.foreignSharePct.max,
      DEFAULT_CARD_FINDER_INPUT.foreignSharePct,
    ),
  };
}

export function serializeCardFinderParams(input: Partial<CardFinderInput>): string {
  const normalized = normalizeCardFinderInput(input);
  const params = new URLSearchParams({
    region: normalized.region,
    spend: String(normalized.monthlySpend),
    foreign: String(normalized.foreignSharePct),
  });
  return params.toString();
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
  const normalized = normalizeCardFinderInput(input);
  const ranked: RankedCard[] = [];
  const noEstimate: UnestimatedCard[] = [];
  let excludedCount = 0;
  const estimateInput = { monthlySpend: normalized.monthlySpend, foreignSharePct: normalized.foreignSharePct };

  for (const card of cards) {
    if (!isCardEligible(card, normalized.region)) {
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
