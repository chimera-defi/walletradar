import feeText from './fee-text.js';

/**
 * Parsers and a yearly-earnings estimate for the free-text fee/cashback cells in CRYPTO_CARDS.md.
 *
 * The cells are prose ("Up to 20% (1% base)", "$0-$25/mo", "1% (min $0.4)"). Every parser returns null
 * instead of guessing. Estimates use only explicitly stated caps and paired tier terms;
 * they exclude one-off issuance fees and token price moves.
 */

interface Range {
  min: number;
  max: number;
}

interface CashbackRate {
  /** Lowest stated rate, or null when only an "up to" ceiling is given */
  min: number | null;
  max: number;
}

const clean = (cell: string) => cell.replace(/~~/g, '').replace(/,/g, '').trim();
const NUM = /\d+(?:\.\d+)?/g;

/** Cashback phrase for product page copy; a range or tier list already states its ceiling, so no "up to". */
export function formatCashbackPhrase(cell: string): string {
  const cashback = cell.replace(/^up to\s+/i, '');
  const upTo = /^[\d.]+%?\s*[-–—\/]\s*[\d.]+%/.test(cashback) ? '' : 'up to ';
  return `${upTo}${cashback}`;
}

/** Largest percentage in a cashback cell (1-1.5% -> 1.5, Up to 20% (1% base) -> 20). Null if none. */
export function parseCashbackMax(cell: string): number | null {
  // A cell that mentions a one-time welcome or new-customer offer is unknown, never a sortable recurring maximum.
  const text = clean(cell);
  if (/\b(?:welcome|promo\w*|one-time|new[- ](?:business|user|customer|member))\b/i.test(text)) return null;
  const nums = [...text.matchAll(/(\d+(?:\.\d+)?)\s*%/g)].map(m => parseFloat(m[1]));
  return nums.length ? Math.max(...nums) : null;
}

export function parseCashback(cell: string): CashbackRate | null {
  const text = clean(cell);
  if (!text || /tbd/i.test(text) || text.includes('*')) return null;
  if (/\d(?:\.\d+)?\s*%\s*(?:\+|&|\/|\bor\b|\band\b)\s*\d/i.test(text)) return null;
  const max = parseCashbackMax(text);
  if (max === null) return null;
  if (/^up to/i.test(text)) {
    const base = /\((\d+(?:\.\d+)?)\s*%\s*base\)/i.exec(text);
    return { min: base ? parseFloat(base[1]) : null, max };
  }
  // Ranges like 2-3% or 0-4.5%: lowest number before the first % sign group.
  const head = text.replace(/\(.*?\)/g, '');
  const nums = [...head.matchAll(NUM)].map(m => parseFloat(m[0])).filter(n => n <= max);
  return nums.length ? { min: Math.min(...nums), max } : null;
}

interface AnnualFee extends Range {
  /** True when the cell also mentions a one-off fee (issuance, activation, setup) that is not included */
  oneOffExcluded: boolean;
}

/** Annual fee in USD. Monthly fees are x12; one-off fees in parentheses are flagged, not amortized; a bare one-off fee or any non-USD non-zero fee returns null. */
export function parseAnnualFee(cell: string): AnnualFee | null {
  const text = clean(cell);
  if (!text || /tbd/i.test(text)) return null;
  const oneOffExcluded = /one-off|issuance|activation|setup|\bKYC\b/i.test(text);
  const main = feeText.stripParentheticals(text);
  // A one-off phrase outside parentheses means the number is not a yearly fee.
  if (/one-off/i.test(main)) return null;
  // Prefixed dollars (A$ AU$ C$ CA$ NZ$ HK$ S$ etc.) are not USD; US$ and bare $ are.
  const foreignDollar = /\b(?:AU|CA|NZ|NT|MX|HK|A|C|S|R)\$/i;
  const hasUsd = /\$|\bUSD\b/i.test(main.replace(/\b(?:AU|CA|NZ|NT|MX|HK|A|C|S|R)\$/gi, ' '));
  const foreignIn = (s: string) =>
    /[£€¥₹₩₽]/.test(s) ||
    foreignDollar.test(s) ||
    /\b(?:EUR|GBP|CAD|AUD|CHF|JPY|INR|NZD|HKD|SGD|MXN|BRL)\b/i.test(s);
  const hasForeign = foreignIn(main);
  if (hasUsd && hasForeign) return null;
  // A non-USD symbol on a non-zero amount is not a USD fee (zero is currency-neutral).
  if (hasForeign && [...main.matchAll(NUM)].some(m => parseFloat(m[0]) !== 0)) return null;
  // Recurring non-USD fees in parentheses are not one-off notes and cannot be priced in USD.
  const foreignParenthetical = [...text.matchAll(/\((.*?)\)/g)].some(([, note]) =>
    !/one-off|issuance|activation|setup|\bKYC\b/i.test(note) &&
    foreignIn(note) && [...note.matchAll(NUM)].some(m => parseFloat(m[0]) !== 0));
  if (foreignParenthetical) return null;
  const nums = [...main.matchAll(NUM)].map(m => parseFloat(m[0]));
  if (!nums.length) return null;
  const mult = /(?:\/|\bper\b)\s*mo/i.test(main) ? 12 : 1;
  return { min: Math.min(...nums) * mult, max: Math.max(...nums) * mult, oneOffExcluded };
}

/** Foreign-exchange fee percent. Compound or conditional cells (2% + 2% processing, 1% (min $0.4), Up to) return null. */
export function parseFxFee(cell: string): Range | null {
  const text = clean(cell);
  if (!/^~?\d+(\.\d+)?(\s*-\s*\d+(\.\d+)?)?\s*%$/.test(text)) return null;
  const nums = [...text.matchAll(NUM)].map(m => parseFloat(m[0]));
  return { min: Math.min(...nums), max: Math.max(...nums) };
}

interface EarningsInput {
  monthlySpend: number;
  /** Share of spend in a foreign currency, 0-100 */
  foreignSharePct: number;
}

export type EarningsEstimate =
  | { kind: 'none'; reason: string }
  | { kind: 'uncomputable'; reason: string }
  | {
      kind: 'range';
      /** Net per year in USD: best case (top rate, lowest fees) and conservative (lowest stated rate or 0, highest fees) */
      best: number;
      conservative: number;
      /** True when no minimum cashback rate is stated, so the conservative case assumes 0% rewards */
      minRateUnstated: boolean;
      oneOffExcluded: boolean;
    };

interface EarningsCard {
  status: string;
  /** 'closed': new signups are permanently closed (lifecycle data); checked before any rate is parsed */
  applicationStatus?: string;
  /** Reason the generic estimate cannot apply to this program; checked before any rate is parsed */
  estimateBlock?: string;
  cashBack: string;
  annualFee: string;
  fxFee: string;
  bestFor?: string;
}

interface SpendThreshold {
  text: string;
  minYearly: number;
  maxYearly: number;
  fallback: number | null;
}

interface RewardCap {
  text: string;
  minYearly: number;
  maxYearly: number;
}

const parseAmount = (s: string) => Number(s.replace(/,/g, ''));
const periodMonths = (p?: string) => (p && /^y/i.test(p) ? 1 : 12);

function parseSpendThreshold(text: string): SpendThreshold | null {
  const m = /\b(?:on\s+(?:the\s+)?)?first\s+\$([\d,]+(?:\.\d+)?)(?:\s*-\s*\$?([\d,]+(?:\.\d+)?))?(?:\s+of\s+spend)?(?:\s*\/\s*|\s+per\s+)(mo|month|yr|year)\b(?:\s*[,;]?\s*(?:and\s+)?then\s+(\d+(?:\.\d+)?)%)?/i.exec(text);
  if (!m) return null;
  const mult = periodMonths(m[3]);
  const low = parseAmount(m[1]);
  const high = m[2] ? parseAmount(m[2]) : low;
  return {
    text: m[0],
    minYearly: Math.min(low, high) * mult,
    maxYearly: Math.max(low, high) * mult,
    fallback: m[4] ? Number(m[4]) : null,
  };
}

function parseRewardCap(text: string): RewardCap | null {
  let m = /(?:cashback|rewards?)\s+capped\s+at\s+\$([\d,]+(?:\.\d+)?)(?:\s*-\s*\$?([\d,]+(?:\.\d+)?))?(?:\s*\/\s*|\s+per\s+)(mo|month|yr|year)\b/i.exec(text);
  if (!m) {
    m = /monthly\s+caps?\s*(?:of|is|at|:)?\s*\$([\d,]+(?:\.\d+)?)(?:\s*-\s*\$?([\d,]+(?:\.\d+)?))?(?:\s*\/\s*(mo|month|yr|year)|\s+per\s+(mo|month|yr|year))?/i.exec(text);
  }
  if (!m) {
    m = /\$([\d,]+(?:\.\d+)?)(?:\s*-\s*\$?([\d,]+(?:\.\d+)?))?\s*(?:\/\s*(mo|month|yr|year)|per\s+(mo|month|yr|year))?\s+monthly\s+cap\b/i.exec(text);
  }
  if (!m) return null;
  const mult = periodMonths(m[3] ?? m[4]);
  const low = parseAmount(m[1]);
  const high = m[2] ? parseAmount(m[2]) : low;
  return {
    text: m[0],
    minYearly: Math.min(low, high) * mult,
    maxYearly: Math.max(low, high) * mult,
  };
}

export function estimateEarnings(card: EarningsCard, input: EarningsInput): EarningsEstimate {
  if (card.status === 'inactive') return { kind: 'none', reason: 'Discontinued' };
  if (card.applicationStatus === 'closed') return { kind: 'none', reason: card.estimateBlock ?? 'New signups closed' };
  if (card.estimateBlock) return { kind: 'uncomputable', reason: card.estimateBlock };
  const rate = parseCashback(card.cashBack);
  if (!rate) return { kind: 'uncomputable', reason: 'Cashback is TBD or not a plain rate' };
  const fee = parseAnnualFee(card.annualFee);
  if (!fee) return { kind: 'uncomputable', reason: 'Annual fee is TBD or not in USD' };
  const fx = parseFxFee(card.fxFee);
  if (!fx) return { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate' };

  const terms = `${card.cashBack} ${card.bestFor ?? ''}`;
  // Explicit two-tier wording pairs each rate with its actual plan fee, monthly or yearly.
  const plans = /(?:\b[\w-]+\s+)?(\d+(?:\.\d+)?)%\s+free,\s*(?:\b[\w-]+\s+)?(\d+(?:\.\d+)?)%\s+at\s+\$(\d+(?:\.\d+)?)(?:\s*\/\s*|\s+per\s+)(mo(?:nth)?|year|yr)\b/i.exec(terms);
  const planFeeYearly = plans ? Number(plans[3]) * (plans[4].toLowerCase().startsWith('m') ? 12 : 1) : null;
  const threshold = parseSpendThreshold(terms);
  const cap = parseRewardCap(terms);

  let rest = terms;
  for (const matched of [plans?.[0], threshold?.text, cap?.text]) {
    if (matched) rest = rest.replace(matched, ' ');
  }
  if (/\b(?:on|per|first)\s+\$\d/i.test(rest)) {
    return { kind: 'uncomputable', reason: 'Cashback spend conditions are incomplete' };
  }
  if (cap && /\bcap(?:ped|s)?\b/i.test(rest)) {
    return { kind: 'uncomputable', reason: 'Cashback cap is incomplete' };
  }
  const categorySatisfied = /\bcategor\w*/i.test(rest) && threshold !== null &&
    threshold.fallback !== null && rate.min !== null && rate.min === threshold.fallback;
  const conditionText = categorySatisfied ? rest.replace(/\bcategor\w*/gi, ' ') : rest;
  const hasConditions = /\b(?:cap(?:ped|s)?|tiers?|tiered|stak\w*|M-Score|limit\w*|categor\w*|bands?|holdings?|upgrade|ATMs?|withdraw\w*)\b|\bmax\s+\$|\b(?:on|per|first)\s+\$\d/i.test(conditionText);
  if (hasConditions || (/\b(?:tiers?|tiered)\b/i.test(conditionText) && !plans) ||
      /\b(?:stak\w*|M-Score|limit\w*)\b|\bmax\s+\$/i.test(conditionText) || /\*/.test(card.cashBack)) {
    return { kind: 'uncomputable', reason: 'Cashback caps or tier requirements are incomplete' };
  }
  if (plans && (Number(plans[1]) !== rate.min || Number(plans[2]) !== rate.max ||
      fee.min !== 0 || planFeeYearly === null || Math.abs(fee.max - planFeeYearly) > 0.001 ||
      (threshold && (threshold.fallback === null || threshold.fallback >= Number(plans[2]))))) {
    return { kind: 'uncomputable', reason: 'Cashback and fee tiers do not match' };
  }
  const yearly = Math.max(0, input.monthlySpend) * 12;
  const foreign = yearly * Math.min(100, Math.max(0, input.foreignSharePct)) / 100;
  const rewardFor = (pct: number, bestCase: boolean) => {
    let gross = yearly * pct / 100;
    if (threshold) {
      const limit = bestCase ? threshold.maxYearly : threshold.minYearly;
      const eligible = Math.min(yearly, limit);
      gross = eligible * pct / 100 + Math.max(0, yearly - eligible) * (threshold.fallback ?? 0) / 100;
    }
    if (cap) gross = Math.min(gross, bestCase ? cap.maxYearly : cap.minYearly);
    return gross;
  };
  const minRate = rate.min ?? threshold?.fallback ?? 0;
  const bestValues = plans && planFeeYearly !== null
    ? [rewardFor(Number(plans[1]), true), rewardFor(Number(plans[2]), true) - planFeeYearly]
    : [rewardFor(rate.max, true) - fee.min];
  const conservativeValues = plans && planFeeYearly !== null
    ? [rewardFor(Number(plans[1]), false), rewardFor(Number(plans[2]), false) - planFeeYearly]
    : [rewardFor(minRate, false) - fee.max];
  const best = Math.max(...bestValues) - foreign * fx.min / 100;
  const conservative = Math.min(...conservativeValues) - foreign * fx.max / 100;
  return {
    kind: 'range',
    best: Math.round(best),
    conservative: Math.round(conservative),
    minRateUnstated: !plans && rate.min === null && threshold?.fallback == null,
    oneOffExcluded: fee.oneOffExcluded,
  };
}

export const EARNINGS_CAVEAT =
  'Estimates use stated USD reward caps, rate thresholds and paired plan fees when computable; eligibility, one-off fees and token price moves are excluded. Monthly spend is assumed constant. Not advice.';
