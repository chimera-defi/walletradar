import { initialFilterState, type FilterState } from '@/components/WalletFilters';
import type { HardwareWallet, SoftwareWallet } from '@/types/wallets';
import { filterHardwareWallets, filterSoftwareWallets, type FilterOptions } from '@/lib/wallet-filtering';
import {
  FILTER_PARAM_KEYS,
  normalizeFilterState,
  serializeFilterState,
  type ExploreTab,
} from '@/lib/explore-url-state';

export type PickerKind = 'software' | 'hardware';
export type SoftwarePlatform = 'mobile' | 'browser' | 'desktop' | 'web';
export type HardwareConnectivity = 'USB-C' | 'Bluetooth' | 'QR' | 'NFC';
export type SoftwarePriority = 'open' | 'simulation' | 'smart-accounts';
export type HardwarePriority = 'open' | 'airgap' | 'secure';
export type HardwareBudget = 'under-100' | '100-200' | 'any';

export interface PickerAnswers {
  kind?: PickerKind;
  platform?: SoftwarePlatform;
  connectivity?: HardwareConnectivity;
  softwarePriority?: SoftwarePriority;
  hardwarePriority?: HardwarePriority;
  budget?: HardwareBudget;
}

export interface PickerData {
  softwareWallets: SoftwareWallet[];
  hardwareWallets: HardwareWallet[];
}

export interface PickerOption<T extends string> {
  value: T;
  label: string;
}

export const KIND_OPTIONS: PickerOption<PickerKind>[] = [
  { value: 'software', label: 'Software wallet' },
  { value: 'hardware', label: 'Hardware wallet' },
];
export const PLATFORM_OPTIONS: PickerOption<SoftwarePlatform>[] = [
  { value: 'mobile', label: 'Mobile app' },
  { value: 'browser', label: 'Browser extension' },
  { value: 'desktop', label: 'Desktop app' },
  { value: 'web', label: 'Web app' },
];
export const CONNECTIVITY_OPTIONS: PickerOption<HardwareConnectivity>[] = [
  { value: 'USB-C', label: 'USB-C' },
  { value: 'Bluetooth', label: 'Bluetooth' },
  { value: 'QR', label: 'QR code' },
  { value: 'NFC', label: 'NFC' },
];
export const SOFTWARE_PRIORITY_OPTIONS: PickerOption<SoftwarePriority>[] = [
  { value: 'open', label: 'Open source' },
  { value: 'simulation', label: 'Transaction simulation' },
  { value: 'smart-accounts', label: 'Smart accounts' },
];
export const HARDWARE_PRIORITY_OPTIONS: PickerOption<HardwarePriority>[] = [
  { value: 'open', label: 'Open source' },
  { value: 'airgap', label: 'Air-gapped' },
  { value: 'secure', label: 'Secure element' },
];
export const BUDGET_OPTIONS: PickerOption<HardwareBudget>[] = [
  { value: 'under-100', label: 'Under $100' },
  { value: '100-200', label: '$100–$200' },
  { value: 'any', label: 'Any price' },
];

export function isPickerComplete(answers: PickerAnswers): boolean {
  if (answers.kind === 'software') return Boolean(answers.platform && answers.softwarePriority);
  if (answers.kind === 'hardware') return Boolean(answers.connectivity && answers.hardwarePriority && answers.budget);
  return false;
}

export function answersToFilters(answers: PickerAnswers): Partial<FilterState> | null {
  if (answers.kind === 'software') {
    if (!answers.platform || !answers.softwarePriority) return null;
    const filters: Partial<FilterState> = { platforms: [answers.platform] };
    if (answers.softwarePriority === 'open') filters.license = ['open'];
    if (answers.softwarePriority === 'simulation') filters.features = ['txSimulation'];
    if (answers.softwarePriority === 'smart-accounts') filters.accountTypes = ['EIP-4337', 'EIP-7702'];
    return filters;
  }
  if (answers.kind === 'hardware') {
    if (!answers.connectivity || !answers.hardwarePriority || !answers.budget) return null;
    const filters: Partial<FilterState> = { connectivity: [answers.connectivity] };
    if (answers.hardwarePriority === 'open') filters.openSource = ['open'];
    if (answers.hardwarePriority === 'airgap') filters.airGap = true;
    if (answers.hardwarePriority === 'secure') filters.secureElement = true;
    if (answers.budget === 'under-100') Object.assign(filters, { priceMin: 0, priceMax: 100 });
    if (answers.budget === '100-200') Object.assign(filters, { priceMin: 100, priceMax: 200 });
    return filters;
  }
  return null;
}

function toFilterOptions(filters: Partial<FilterState>): FilterOptions {
  const opts: FilterOptions = {};
  if (filters.platforms?.length) opts.platforms = filters.platforms as FilterOptions['platforms'];
  if (filters.license?.length) opts.license = filters.license as FilterOptions['license'];
  if (filters.features?.length) opts.features = filters.features as FilterOptions['features'];
  if (filters.accountTypes?.length) opts.accountTypes = filters.accountTypes;
  if (filters.airGap !== undefined && filters.airGap !== null) opts.airGap = filters.airGap;
  if (filters.secureElement !== undefined && filters.secureElement !== null) opts.secureElement = filters.secureElement;
  if (filters.openSource?.length) {
    opts.openSource = filters.openSource.map((v) => (v === 'open' ? 'full' : v)) as FilterOptions['openSource'];
  }
  if (filters.connectivity?.length) opts.connectivity = filters.connectivity;
  if (filters.priceMin !== undefined || filters.priceMax !== undefined) {
    opts.priceRange = {
      min: filters.priceMin ?? initialFilterState.priceMin,
      max: filters.priceMax ?? initialFilterState.priceMax,
    };
  }
  return opts;
}

export function exploreHref(tab: ExploreTab, filters: Partial<FilterState>): string {
  const state = normalizeFilterState({ ...initialFilterState, ...filters });
  const params = new URLSearchParams({ tab });
  const serialized = serializeFilterState(state);
  if (serialized) params.set(FILTER_PARAM_KEYS[tab], serialized);
  return `/explore?${params.toString()}`;
}

export interface PickerResult {
  tab: ExploreTab;
  filters: Partial<FilterState>;
  count: number;
  href: string;
  empty: boolean;
}

export function getPickerResult(answers: PickerAnswers, data: PickerData): PickerResult | null {
  const filters = answersToFilters(answers);
  if (!filters || (answers.kind !== 'software' && answers.kind !== 'hardware')) return null;
  const options = toFilterOptions(filters);
  const count = answers.kind === 'software'
    ? filterSoftwareWallets(data.softwareWallets, options).length
    : filterHardwareWallets(data.hardwareWallets, options).length;
  const tab: ExploreTab = answers.kind;
  return { tab, filters, count, href: exploreHref(tab, filters), empty: count === 0 };
}
