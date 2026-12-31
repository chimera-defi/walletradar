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

export const PICKER_PARAM_KEYS = ['kind', 'platform', 'connectivity', 'priority', 'budget'] as const;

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

function hasOption<T extends string>(options: PickerOption<T>[], value: unknown): value is T {
  return typeof value === 'string' && options.some((option) => option.value === value);
}

export function isPickerComplete(answers: PickerAnswers): boolean {
  if (answers.kind === 'software') {
    return hasOption(PLATFORM_OPTIONS, answers.platform) && hasOption(SOFTWARE_PRIORITY_OPTIONS, answers.softwarePriority);
  }
  if (answers.kind === 'hardware') {
    return hasOption(CONNECTIVITY_OPTIONS, answers.connectivity)
      && hasOption(HARDWARE_PRIORITY_OPTIONS, answers.hardwarePriority)
      && hasOption(BUDGET_OPTIONS, answers.budget);
  }
  return false;
}

function partialFilters(answers: PickerAnswers): Partial<FilterState> | null {
  if (answers.kind === 'software') {
    const filters: Partial<FilterState> = {};
    if (hasOption(PLATFORM_OPTIONS, answers.platform)) filters.platforms = [answers.platform];
    if (hasOption(SOFTWARE_PRIORITY_OPTIONS, answers.softwarePriority)) {
      if (answers.softwarePriority === 'open') filters.license = ['open'];
      if (answers.softwarePriority === 'simulation') filters.features = ['txSimulation'];
      if (answers.softwarePriority === 'smart-accounts') filters.accountTypes = ['EIP-4337', 'EIP-7702'];
    }
    return filters;
  }
  if (answers.kind === 'hardware') {
    const filters: Partial<FilterState> = {};
    if (hasOption(CONNECTIVITY_OPTIONS, answers.connectivity)) filters.connectivity = [answers.connectivity];
    if (hasOption(HARDWARE_PRIORITY_OPTIONS, answers.hardwarePriority)) {
      if (answers.hardwarePriority === 'open') filters.openSource = ['open'];
      if (answers.hardwarePriority === 'airgap') filters.airGap = true;
      if (answers.hardwarePriority === 'secure') filters.secureElement = true;
    }
    if (hasOption(BUDGET_OPTIONS, answers.budget)) {
      if (answers.budget === 'under-100') Object.assign(filters, { priceMin: 0, priceMax: 99 });
      if (answers.budget === '100-200') Object.assign(filters, { priceMin: 100, priceMax: 200 });
    }
    return filters;
  }
  return null;
}

export function answersToFilters(answers: PickerAnswers): Partial<FilterState> | null {
  if (!isPickerComplete(answers)) return null;
  return partialFilters(answers);
}

function optionValue<T extends string>(options: PickerOption<T>[], value: string | null): T | undefined {
  return options.find((option) => option.value === value)?.value;
}

export function parsePickerAnswers(params: { get(name: string): string | null }): PickerAnswers {
  const kind = optionValue(KIND_OPTIONS, params.get('kind'));
  if (kind === 'software') {
    const answers: PickerAnswers = { kind };
    const platform = optionValue(PLATFORM_OPTIONS, params.get('platform'));
    const priority = optionValue(SOFTWARE_PRIORITY_OPTIONS, params.get('priority'));
    if (platform) answers.platform = platform;
    if (priority) answers.softwarePriority = priority;
    return answers;
  }
  if (kind === 'hardware') {
    const answers: PickerAnswers = { kind };
    const connectivity = optionValue(CONNECTIVITY_OPTIONS, params.get('connectivity'));
    const priority = optionValue(HARDWARE_PRIORITY_OPTIONS, params.get('priority'));
    const budget = optionValue(BUDGET_OPTIONS, params.get('budget'));
    if (connectivity) answers.connectivity = connectivity;
    if (priority) answers.hardwarePriority = priority;
    if (budget) answers.budget = budget;
    return answers;
  }
  return {};
}

export function pickerAnswersToQuery(answers: PickerAnswers): string {
  const params = new URLSearchParams();
  if (answers.kind) params.set('kind', answers.kind);
  if (answers.kind === 'software') {
    if (answers.platform) params.set('platform', answers.platform);
    if (answers.softwarePriority) params.set('priority', answers.softwarePriority);
  }
  if (answers.kind === 'hardware') {
    if (answers.connectivity) params.set('connectivity', answers.connectivity);
    if (answers.hardwarePriority) params.set('priority', answers.hardwarePriority);
    if (answers.budget) params.set('budget', answers.budget);
  }
  return params.toString();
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

function countMatches(kind: PickerKind, filters: Partial<FilterState>, data: PickerData): number {
  const options = toFilterOptions(filters);
  return kind === 'software'
    ? filterSoftwareWallets(data.softwareWallets, options).length
    : filterHardwareWallets(data.hardwareWallets, options).length;
}

export function getPickerResult(answers: PickerAnswers, data: PickerData): PickerResult | null {
  const filters = answersToFilters(answers);
  if (!filters || (answers.kind !== 'software' && answers.kind !== 'hardware')) return null;
  const count = countMatches(answers.kind, filters, data);
  const tab: ExploreTab = answers.kind;
  return { tab, filters, count, href: exploreHref(tab, filters), empty: count === 0 };
}

export interface PickerDropOption {
  key: keyof PickerAnswers;
  question: string;
  answer: string;
  answers: PickerAnswers;
  count: number;
}

export function getPickerDropOptions(answers: PickerAnswers, data: PickerData): PickerDropOption[] {
  if (answers.kind !== 'software' && answers.kind !== 'hardware') return [];
  const kind = answers.kind;
  const fields: { key: keyof PickerAnswers; question: string; options: PickerOption<string>[]; selected?: string }[] =
    kind === 'software'
      ? [
          { key: 'platform', question: 'usage', options: PLATFORM_OPTIONS, selected: answers.platform },
          { key: 'softwarePriority', question: 'priority', options: SOFTWARE_PRIORITY_OPTIONS, selected: answers.softwarePriority },
        ]
      : [
          { key: 'connectivity', question: 'connectivity', options: CONNECTIVITY_OPTIONS, selected: answers.connectivity },
          { key: 'hardwarePriority', question: 'priority', options: HARDWARE_PRIORITY_OPTIONS, selected: answers.hardwarePriority },
          { key: 'budget', question: 'budget', options: BUDGET_OPTIONS, selected: answers.budget },
        ];

  return fields.flatMap((field) => {
    if (!field.selected) return [];
    const selectedOption = field.options.find((option) => option.value === field.selected);
    if (!selectedOption) return [];
    const nextAnswers = { ...answers };
    delete nextAnswers[field.key];
    const filters = partialFilters(nextAnswers);
    if (!filters) return [];
    return [{
      key: field.key,
      question: field.question,
      answer: selectedOption.label,
      answers: nextAnswers,
      count: countMatches(kind, filters, data),
    }];
  });
}
