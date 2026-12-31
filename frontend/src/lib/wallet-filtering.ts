import { cardFreshness } from '@/lib/card-freshness';
import { parseAnnualFee } from '@/lib/card-economics';
import type { CryptoCard, CustodyType, HardwareWallet, Ramp, SoftwareWallet, WalletData } from '@/types/wallets';

/**
 * Client-safe filtering/sorting utilities for wallet data.
 *
 * Note: This file intentionally has NO node-only imports (fs/path),
 * so it can be used from `use client` components (e.g. `/explore`).
 */

export interface FilterOptions {
  // Software wallet filters
  recommendation?: ('recommended' | 'situational' | 'avoid' | 'not-for-dev')[];
  platforms?: ('mobile' | 'browser' | 'desktop' | 'web')[];
  license?: ('open' | 'partial' | 'closed')[];
  features?: ('txSimulation' | 'scamAlerts' | 'hardwareSupport' | 'testnets' | 'bugBounty')[];
  accountTypes?: string[];
  active?: ('active' | 'slow' | 'inactive' | 'private')[];
  funding?: ('sustainable' | 'vc' | 'risky')[];

  // Hardware wallet filters
  airGap?: boolean;
  secureElement?: boolean;
  openSource?: ('full' | 'partial' | 'closed')[];
  priceRange?: { min: number; max: number };
  connectivity?: string[];

  // Card filters
  cardType?: ('credit' | 'debit' | 'prepaid' | 'business')[];
  region?: string[];
  businessSupport?: boolean;
  noAnnualFee?: boolean;
  cashBackMin?: number;
  custody?: CustodyType[];
  cardStatus?: ('active' | 'verify' | 'launching' | 'inactive')[];
  /** Last-verified freshness: fresh, stale (older than 60 days) or unknown (no check recorded) */
  verification?: ('fresh' | 'stale' | 'unknown')[];

  // Common
  minScore?: number;
  maxScore?: number;
  search?: string;
}

export type SortField =
  | 'score'
  | 'name'
  | 'chains'
  | 'releasesPerMonth'
  | 'price'
  | 'cashBackMax'
  | 'lastVerified';
type SortDirection = 'asc' | 'desc';

function passesScoreFilter(score: number, filters: FilterOptions): boolean {
  if (filters.minScore !== undefined && score < filters.minScore) return false;
  if (filters.maxScore !== undefined && score > filters.maxScore) return false;
  return true;
}

function passesRecommendationFilter(recommendation: string, allowed: FilterOptions['recommendation'], excludeNotForDev = false): boolean {
  if (!allowed?.length) return true;
  const candidates = excludeNotForDev ? allowed.filter(r => r !== 'not-for-dev') : allowed;
  if (!candidates.length) return true;
  return candidates.includes(recommendation as never);
}

export function filterSoftwareWallets(
  wallets: SoftwareWallet[],
  filters: FilterOptions
): SoftwareWallet[] {
  return wallets.filter(wallet => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        wallet.name.toLowerCase().includes(searchLower) ||
        wallet.bestFor.toLowerCase().includes(searchLower) ||
        wallet.fundingSource.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Score filter
    if (!passesScoreFilter(wallet.score, filters)) return false;

    // Recommendation filter
    if (!passesRecommendationFilter(wallet.recommendation, filters.recommendation)) return false;

    // Platform filter
    if (filters.platforms?.length) {
      const hasPlatform = filters.platforms.some(platform => {
        switch (platform) {
          case 'mobile': return wallet.devices.mobile;
          case 'browser': return wallet.devices.browser;
          case 'desktop': return wallet.devices.desktop;
          case 'web': return wallet.devices.web;
          default: return false;
        }
      });
      if (!hasPlatform) return false;
    }

    // License filter
    if (filters.license?.length && !filters.license.includes(wallet.license)) {
      return false;
    }

    // Features filter
    if (filters.features?.length) {
      const hasFeature = filters.features.every(feature => {
        switch (feature) {
          case 'txSimulation': return wallet.txSimulation;
          case 'scamAlerts': return wallet.scamAlerts !== 'none';
          case 'hardwareSupport': return wallet.hardwareSupport;
          case 'testnets': return wallet.testnets;
          // Positive-only: wallets with no or unevaluated bounty data are excluded, not judged.
          case 'bugBounty': return wallet.attributes?.bugBounty?.value === 'active';
          default: return true;
        }
      });
      if (!hasFeature) return false;
    }

    // Account types filter
    if (filters.accountTypes?.length) {
      const hasAccountType = filters.accountTypes.some(type =>
        wallet.accountTypes.includes(type)
      );
      if (!hasAccountType) return false;
    }

    // Activity filter
    if (filters.active?.length && !filters.active.includes(wallet.active)) {
      return false;
    }

    // Funding filter
    if (filters.funding?.length && !filters.funding.includes(wallet.funding)) {
      return false;
    }

    return true;
  });
}

export function filterHardwareWallets(
  wallets: HardwareWallet[],
  filters: FilterOptions
): HardwareWallet[] {
  return wallets.filter(wallet => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        wallet.name.toLowerCase().includes(searchLower) ||
        wallet.display.toLowerCase().includes(searchLower) ||
        wallet.fundingSource.toLowerCase().includes(searchLower) ||
        (wallet.foundedYear !== null && String(wallet.foundedYear).includes(searchLower));
      if (!matchesSearch) return false;
    }

    // Score filter
    if (!passesScoreFilter(wallet.score, filters)) return false;

    // Recommendation filter
    if (!passesRecommendationFilter(wallet.recommendation, filters.recommendation, true)) return false;

    // Air gap filter
    if (filters.airGap !== undefined && wallet.airGap !== filters.airGap) {
      return false;
    }

    // Secure element filter
    if (filters.secureElement !== undefined && wallet.secureElement !== filters.secureElement) {
      return false;
    }

    // Open source filter
    if (filters.openSource?.length && !filters.openSource.includes(wallet.openSource)) {
      return false;
    }

    // Price range filter
    if (filters.priceRange) {
      if (wallet.price === null || wallet.price < filters.priceRange.min || wallet.price > filters.priceRange.max) {
        return false;
      }
    }

    // Connectivity filter
    if (filters.connectivity?.length) {
      const hasConnectivity = filters.connectivity.some(conn =>
        wallet.connectivity.includes(conn)
      );
      if (!hasConnectivity) return false;
    }

    // Activity filter
    if (filters.active?.length && !filters.active.includes(wallet.active)) {
      return false;
    }

    return true;
  });
}

// Maps card/ramp status to the 'active' filter values; 'verify' and 'launching' count as 'slow'.
const STATUS_TO_ACTIVE: Record<Ramp['status'], 'active' | 'slow' | 'inactive' | 'private'> = {
  'active': 'active',
  'verify': 'slow',
  'launching': 'slow',
  'inactive': 'inactive',
};

export function filterCryptoCards(
  cards: CryptoCard[],
  filters: FilterOptions
): CryptoCard[] {
  return cards.filter(card => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        card.name.toLowerCase().includes(searchLower) ||
        card.provider.toLowerCase().includes(searchLower) ||
        card.bestFor.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Score filter
    if (!passesScoreFilter(card.score, filters)) return false;

    // Recommendation filter
    if (!passesRecommendationFilter(card.recommendation, filters.recommendation, true)) return false;

    // Activity filter
    if (filters.active?.length && !filters.active.includes(STATUS_TO_ACTIVE[card.status])) return false;

    // Card type filter
    if (filters.cardType?.length && !filters.cardType.includes(card.cardType)) {
      return false;
    }

    // Custody filter
    if (filters.custody?.length && !filters.custody.includes(card.custody)) {
      return false;
    }

    // Region filter: US eligibility is explicit, never inferred from a region flag.
    if (filters.region?.length) {
      const matchesRegion = filters.region.some(code => (
        code === 'US'
          ? card.usAvailability === 'supported'
          : card.regionCodes.includes(code)
      ));
      if (!matchesRegion) return false;
    }

    // Business support filter
    if (filters.businessSupport !== undefined) {
      if (card.businessSupport !== (filters.businessSupport ? 'yes' : 'no')) return false;
    }

    // No annual fee filter
    if (filters.noAnnualFee !== undefined && filters.noAnnualFee) {
      const fee = parseAnnualFee(card.annualFee);
      const isFree = fee ? fee.max === 0 : card.annualFee.trim().toLowerCase() === 'free';
      if (!isFree) return false;
    }

    // Cashback min filter
    if (filters.cashBackMin !== undefined) {
      if (card.cashBackMax === null || card.cashBackMax < filters.cashBackMin) return false;
    }

    // Status filter
    if (filters.cardStatus?.length && !filters.cardStatus.includes(card.status)) {
      return false;
    }

    // Freshness filter
    if (filters.verification?.length && !filters.verification.includes(cardFreshness(card.lastVerified).state)) {
      return false;
    }

    return true;
  });
}

function matchesSearchTerm(haystack: string, needle: string): boolean {
  const n = needle.trim();
  if (!n) return true;
  // Short alphabetic tokens (e.g. "US") need word boundaries so they don't
  // match inside words like "focus" or "business".
  if (/^[a-z]{1,4}$/i.test(n)) {
    return new RegExp(`(^|[^a-z])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`, 'i').test(haystack);
  }
  return haystack.toLowerCase().includes(n.toLowerCase());
}

export function filterRamps(ramps: Ramp[], filters: FilterOptions): Ramp[] {
  return ramps.filter(ramp => {
    // Search filter
    if (filters.search) {
      const matchesSearch =
        matchesSearchTerm(ramp.name, filters.search) ||
        matchesSearchTerm(ramp.bestFor, filters.search) ||
        matchesSearchTerm(ramp.coverage, filters.search) ||
        matchesSearchTerm(ramp.feeModel, filters.search) ||
        matchesSearchTerm(ramp.fundingSource, filters.search) ||
        (ramp.foundedYear !== null && String(ramp.foundedYear).includes(filters.search.trim()));
      if (!matchesSearch) return false;
    }

    // Score filter
    if (!passesScoreFilter(ramp.score, filters)) return false;

    // Recommendation filter
    if (!passesRecommendationFilter(ramp.recommendation, filters.recommendation)) return false;

    // Status filter - map ramp status to filter active values
    if (filters.active?.length && !filters.active.includes(STATUS_TO_ACTIVE[ramp.status])) return false;

    return true;
  });
}

export function sortWallets<T extends WalletData>(
  wallets: T[],
  field: SortField,
  direction: SortDirection
): T[] {
  return [...wallets].sort((a, b) => {
    let aValue: number | string | null = 0;
    let bValue: number | string | null = 0;

    switch (field) {
      case 'score':
        aValue = a.score;
        bValue = b.score;
        break;
      case 'name':
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      case 'chains':
        if (a.type === 'software' && b.type === 'software') {
          // Count number of chain categories supported (more = higher value)
          const countChains = (w: SoftwareWallet) => {
            const c = w.chains;
            return [c.evm, c.bitcoin, c.solana, c.move, c.cosmos, c.polkadot, c.starknet, c.other].filter(Boolean).length;
          };
          aValue = countChains(a as SoftwareWallet);
          bValue = countChains(b as SoftwareWallet);
        }
        break;
      case 'releasesPerMonth':
        if (a.type === 'software' && b.type === 'software') {
          aValue = (a as SoftwareWallet).releasesPerMonth;
          bValue = (b as SoftwareWallet).releasesPerMonth;
        }
        break;
      case 'price':
        if (a.type === 'hardware' && b.type === 'hardware') {
          aValue = (a as HardwareWallet).price;
          bValue = (b as HardwareWallet).price;
        }
        break;
      case 'lastVerified':
        // ISO dates sort lexically; a missing date sorts as oldest.
        if (a.type === 'card' && b.type === 'card') {
          aValue = (a as CryptoCard).lastVerified ?? '';
          bValue = (b as CryptoCard).lastVerified ?? '';
        }
        break;
      case 'cashBackMax':
        if (a.type === 'card' && b.type === 'card') {
          aValue = (a as CryptoCard).cashBackMax;
          bValue = (b as CryptoCard).cashBackMax;
        }
        break;
    }

    // Unknown values (null price, releases/cashback) sort last in both directions.
    if (aValue === null || bValue === null) {
      if (aValue === bValue) return 0;
      return aValue === null ? 1 : -1;
    }

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return direction === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    return direction === 'asc'
      ? (aValue as number) - (bValue as number)
      : (bValue as number) - (aValue as number);
  });
}
