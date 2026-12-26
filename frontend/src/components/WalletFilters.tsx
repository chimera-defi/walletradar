'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  Search,
  X,
  Filter,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { applyRangeFilter, countActiveFilters } from '@/lib/wallet-filter-state';

// Types matching wallet-data.ts (client-side version)
export interface FilterState {
  search: string;
  minScore: number;
  maxScore: number;
  recommendation: string[];
  platforms: string[];
  license: string[];
  features: string[];
  accountTypes: string[];
  active: string[];
  funding: string[];
  // Hardware
  airGap: boolean | null;
  secureElement: boolean | null;
  openSource: string[];
  priceMin: number;
  priceMax: number;
  connectivity: string[];
  // Cards
  cardType: string[];
  custody: string[];
  cardStatus: string[];
  verification: string[];
  region: string[];
  businessSupport: boolean | null;
  noAnnualFee: boolean | null;
  cashBackMin: number;
}

export interface SortState {
  field: string;
  direction: 'asc' | 'desc';
}

interface WalletFiltersProps {
  type: 'software' | 'hardware' | 'cards' | 'ramps';
  filters: FilterState;
  sort: SortState;
  onFiltersChange: (filters: FilterState) => void;
  onSortChange: (sort: SortState) => void;
  resultCount: number;
  totalCount: number;
  className?: string;
}

// Filter option definitions
const RECOMMENDATION_OPTIONS = [
  { value: 'recommended', label: 'Recommended', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  { value: 'situational', label: 'Situational', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  { value: 'avoid', label: 'Avoid', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
];

const PLATFORM_OPTIONS = [
  { value: 'mobile', label: 'Mobile', icon: '📱' },
  { value: 'browser', label: 'Browser Extension', icon: '🌐' },
  { value: 'desktop', label: 'Desktop', icon: '💻' },
  { value: 'web', label: 'Web App', icon: '🔗' },
];

const LICENSE_OPTIONS = [
  { value: 'open', label: 'Open Source' },
  { value: 'partial', label: 'Partial' },
  { value: 'closed', label: 'Closed' },
];

const OPEN_SOURCE_OPTIONS = LICENSE_OPTIONS.map(l => ({
  ...l,
  label: l.value === 'open' ? 'Fully Open' : l.value === 'partial' ? 'Partial' : 'Closed',
}));

const FEATURE_OPTIONS = [
  { value: 'txSimulation', label: 'Transaction Simulation' },
  { value: 'scamAlerts', label: 'Scam Alerts' },
  { value: 'hardwareSupport', label: 'Hardware Wallet Support' },
  { value: 'testnets', label: 'Testnet Support' },
  { value: 'bugBounty', label: 'Active Bug Bounty (where evaluated)' },
];

const ACCOUNT_TYPE_OPTIONS = [
  { value: 'EOA', label: 'EOA (Standard)' },
  { value: 'Safe', label: 'Safe Multi-sig' },
  { value: 'EIP-4337', label: 'EIP-4337 (Smart Wallet)' },
  { value: 'EIP-7702', label: 'EIP-7702 (Upgraded EOA)' },
];

const ACTIVITY_OPTIONS = [
  { value: 'active', label: 'Active (< 30 days)' },
  { value: 'slow', label: 'Slow (1-4 months)' },
  { value: 'inactive', label: 'Inactive (4+ months)' },
  { value: 'private', label: 'Private Repo' },
];

const FUNDING_OPTIONS = [
  { value: 'sustainable', label: 'Sustainable' },
  { value: 'vc', label: 'VC-Dependent' },
  { value: 'risky', label: 'Risky/Unknown' },
];

const CONNECTIVITY_OPTIONS = [
  { value: 'USB-C', label: 'USB-C' },
  { value: 'USB', label: 'USB' },
  { value: 'Bluetooth', label: 'Bluetooth' },
  { value: 'QR', label: 'QR Code' },
  { value: 'NFC', label: 'NFC' },
  { value: 'MicroSD', label: 'MicroSD' },
];

const CARD_TYPE_OPTIONS = [
  { value: 'debit', label: 'Debit' },
  { value: 'credit', label: 'Credit' },
  { value: 'prepaid', label: 'Prepaid' },
  { value: 'business', label: 'Business' },
];

const REGION_OPTIONS = [
  { value: 'US', label: 'United States' },
  { value: 'EU', label: 'Europe' },
  { value: 'UK', label: 'United Kingdom' },
  { value: 'CA', label: 'Canada' },
  { value: 'AU', label: 'Australia' },
  { value: 'Global', label: 'Global' },
];

const CUSTODY_OPTIONS = [
  { value: 'self', label: '🔐 Self-Custody Spend', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  { value: 'exchange', label: '🏦 Exchange', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  { value: 'cefi', label: '📋 CeFi / Card Platform', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
];

const CARD_STATUS_OPTIONS = [
  { value: 'active', label: '✅ Active', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  { value: 'verify', label: '⚠️ Verify', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  { value: 'launching', label: '🔄 Launching', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  { value: 'inactive', label: '❌ Inactive', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
];

const VERIFICATION_OPTIONS = [
  { value: 'fresh', label: 'Checked within 60 days' },
  { value: 'stale', label: 'Stale (over 60 days)' },
  { value: 'unknown', label: 'Not verified' },
];

const SORT_OPTIONS = {
  software: [
    { value: 'score', label: 'Score' },
    { value: 'name', label: 'Name' },
    { value: 'chains', label: 'Chain Count' },
    { value: 'releasesPerMonth', label: 'Release Frequency' },
  ],
  hardware: [
    { value: 'score', label: 'Score' },
    { value: 'name', label: 'Name' },
    { value: 'price', label: 'Price' },
  ],
  cards: [
    { value: 'score', label: 'Score' },
    { value: 'name', label: 'Name' },
    { value: 'cashBackMax', label: 'Cashback Rate' },
    { value: 'lastVerified', label: 'Last Verified' },
  ],
  ramps: [
    { value: 'score', label: 'Score' },
    { value: 'name', label: 'Name' },
  ],
};

type FilterOption = { value: string; label: string; icon?: string; color?: string };
type MultiKey =
  | 'recommendation' | 'platforms' | 'license' | 'features' | 'accountTypes'
  | 'active' | 'funding' | 'openSource' | 'connectivity' | 'cardType'
  | 'custody' | 'cardStatus' | 'verification' | 'region';
type ToggleKey = 'airGap' | 'secureElement' | 'businessSupport' | 'noAnnualFee';
type FilterField =
  | { kind: 'multi'; key: MultiKey; label: string; options: FilterOption[] }
  | { kind: 'toggle'; key: ToggleKey; label: string }
  | { kind: 'range'; range: 'score' | 'price'; label: string; min: number; max: number; suffix?: string }
  | { kind: 'cashback' };

const COMMON_FIELDS: FilterField[] = [
  { kind: 'range', range: 'score', label: 'Score Range', min: 0, max: 100 },
  { kind: 'multi', key: 'recommendation', label: 'Recommendation', options: RECOMMENDATION_OPTIONS },
  { kind: 'multi', key: 'active', label: 'Activity Status', options: ACTIVITY_OPTIONS },
];

const TYPE_FIELDS: Record<'software' | 'hardware' | 'cards' | 'ramps', FilterField[]> = {
  software: [
    { kind: 'multi', key: 'platforms', label: 'Platforms', options: PLATFORM_OPTIONS },
    { kind: 'multi', key: 'license', label: 'License', options: LICENSE_OPTIONS },
    { kind: 'multi', key: 'features', label: 'Features', options: FEATURE_OPTIONS },
    { kind: 'multi', key: 'accountTypes', label: 'Account Types', options: ACCOUNT_TYPE_OPTIONS },
    { kind: 'multi', key: 'funding', label: 'Funding', options: FUNDING_OPTIONS },
  ],
  hardware: [
    { kind: 'toggle', key: 'airGap', label: 'Air-Gapped' },
    { kind: 'toggle', key: 'secureElement', label: 'Secure Element' },
    { kind: 'multi', key: 'openSource', label: 'Open Source', options: OPEN_SOURCE_OPTIONS },
    { kind: 'multi', key: 'connectivity', label: 'Connectivity', options: CONNECTIVITY_OPTIONS },
    { kind: 'range', range: 'price', label: 'Price Range', min: 0, max: 500, suffix: '$' },
  ],
  cards: [
    { kind: 'multi', key: 'cardType', label: 'Card Type', options: CARD_TYPE_OPTIONS },
    { kind: 'multi', key: 'custody', label: 'Custody', options: CUSTODY_OPTIONS },
    { kind: 'multi', key: 'cardStatus', label: 'Status', options: CARD_STATUS_OPTIONS },
    { kind: 'multi', key: 'verification', label: 'Last Verified', options: VERIFICATION_OPTIONS },
    { kind: 'multi', key: 'region', label: 'Region', options: REGION_OPTIONS },
    { kind: 'toggle', key: 'businessSupport', label: 'Business Support' },
    { kind: 'toggle', key: 'noAnnualFee', label: 'No Annual Fee' },
    { kind: 'cashback' },
  ],
  ramps: [],
};

// Initial filter state
export const initialFilterState: FilterState = {
  search: '',
  minScore: 0,
  maxScore: 100,
  recommendation: [],
  platforms: [],
  license: [],
  features: [],
  accountTypes: [],
  active: [],
  funding: [],
  airGap: null,
  secureElement: null,
  openSource: [],
  priceMin: 0,
  priceMax: 500,
  connectivity: [],
  cardType: [],
  custody: [],
  cardStatus: [],
  verification: [],
  region: [],
  businessSupport: null,
  noAnnualFee: null,
  cashBackMin: 0,
};

// Multi-select dropdown component
function MultiSelect({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: { value: string; label: string; icon?: string; color?: string }[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter(v => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={cn(
          'w-full flex items-center justify-between px-3 py-2 max-lg:min-h-11 text-sm border rounded-lg',
          'bg-background text-foreground border-border',
          'hover:border-primary/50 transition-colors',
          selected.length > 0 && 'border-primary'
        )}
      >
        <span className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          {label}
          {selected.length > 0 && (
            <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-sm">
              {selected.length}
            </span>
          )}
        </span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-background border border-border rounded-lg shadow-lg max-h-60 overflow-auto">
          {options.map(option => (
            <button
              key={option.value}
              onClick={() => toggleOption(option.value)}
              className={cn(
                'w-full flex items-center justify-between px-3 py-2 max-lg:min-h-11 text-sm',
                'hover:bg-muted transition-colors',
                selected.includes(option.value) && 'bg-primary/10'
              )}
            >
              <span className="flex items-center gap-2">
                {option.icon && <span>{option.icon}</span>}
                <span className={option.color || ''}>{option.label}</span>
              </span>
              {selected.includes(option.value) && (
                <Check className="h-4 w-4 text-primary" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Toggle button component
function ToggleButton({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | null;
  onChange: (value: boolean | null) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex border border-border rounded-lg overflow-hidden">
        <button
          onClick={() => onChange(value === true ? null : true)}
          aria-pressed={value === true}
          aria-label={`${label}: yes`}
          className={cn(
            'px-3 py-1 max-lg:min-h-11 max-lg:min-w-11 text-xs transition-colors',
            value === true
              ? 'bg-green-600 text-white'
              : 'bg-background hover:bg-muted'
          )}
        >
          Yes
        </button>
        <button
          onClick={() => onChange(value === false ? null : false)}
          aria-pressed={value === false}
          aria-label={`${label}: no`}
          className={cn(
            'px-3 py-1 max-lg:min-h-11 max-lg:min-w-11 text-xs transition-colors',
            value === false
              ? 'bg-red-600 text-white'
              : 'bg-background hover:bg-muted'
          )}
        >
          No
        </button>
      </div>
    </div>
  );
}

// Range slider component
function RangeSlider({
  label,
  min,
  max,
  value,
  onChange,
  suffix = '',
}: {
  label: string;
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  suffix?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-sm font-medium">
          {value[0]}{suffix} - {value[1]}{suffix}
        </span>
      </div>
      <div className="flex gap-2">
        <input
          type="range"
          aria-label={`${label} minimum`}
          min={min}
          max={max}
          value={value[0]}
          onChange={e => onChange([parseInt(e.target.value), value[1]])}
          className="flex-1 max-lg:min-h-11"
        />
        <input
          type="range"
          aria-label={`${label} maximum`}
          min={min}
          max={max}
          value={value[1]}
          onChange={e => onChange([value[0], parseInt(e.target.value)])}
          className="flex-1 max-lg:min-h-11"
        />
      </div>
    </div>
  );
}

export function WalletFilters({
  type,
  filters,
  sort,
  onFiltersChange,
  onSortChange,
  resultCount,
  totalCount,
  className,
}: WalletFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const updateFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      onFiltersChange({ ...filters, [key]: value });
    },
    [filters, onFiltersChange]
  );

  const clearFilters = useCallback(() => {
    onFiltersChange(initialFilterState);
  }, [onFiltersChange]);

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const sortOptions = SORT_OPTIONS[type];
  const itemLabel = type === 'cards' ? 'cards' : type === 'ramps' ? 'ramps' : 'wallets';
  const renderField = (field: FilterField) => {
    if (field.kind === 'multi') {
      return (
        <MultiSelect
          key={field.key}
          label={field.label}
          options={field.options}
          selected={filters[field.key]}
          onChange={values => updateFilter(field.key, values)}
        />
      );
    }
    if (field.kind === 'toggle') {
      return (
        <ToggleButton
          key={field.key}
          label={field.label}
          value={filters[field.key]}
          onChange={value => updateFilter(field.key, value)}
        />
      );
    }
    if (field.kind === 'range') {
      const value: [number, number] = field.range === 'score'
        ? [filters.minScore, filters.maxScore]
        : [filters.priceMin, filters.priceMax];
      return (
        <RangeSlider
          key={field.range}
          label={field.label}
          min={field.min}
          max={field.max}
          value={value}
          onChange={([min, max]) => onFiltersChange(applyRangeFilter(filters, field.range, [min, max]))}
          suffix={field.suffix}
        />
      );
    }
    return (
      <div key="cashBackMin" className="space-y-2">
        <label htmlFor="filter-cashback-min" className="text-sm text-muted-foreground">
          Min Cashback: {filters.cashBackMin}%
        </label>
        <input
          id="filter-cashback-min"
          type="range"
          min={0}
          max={10}
          value={filters.cashBackMin}
          onChange={e => updateFilter('cashBackMin', parseInt(e.target.value))}
          className="w-full max-lg:min-h-11"
        />
      </div>
    );
  };

  return (
    <div className={cn('space-y-3', className)}>
      {/* Top row: Search, Sort, Advanced toggle */}
      <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder={`Search ${itemLabel}...`}
            aria-label={`Search ${itemLabel}`}
            value={filters.search}
            onChange={e => updateFilter('search', e.target.value)}
            className="w-full pl-10 pr-10 py-2 max-lg:min-h-11 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-primary focus:border-transparent"
          />
          {filters.search && (
            <button
              onClick={() => updateFilter('search', '')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 max-lg:inline-flex max-lg:min-h-11 max-lg:min-w-11 max-lg:items-center max-lg:justify-center text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Sort dropdown */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sort.field}
            aria-label="Sort by"
            onChange={e => onSortChange({ ...sort, field: e.target.value })}
            className="min-w-0 flex-1 px-3 py-2 max-lg:min-h-11 border border-border rounded-lg bg-background text-foreground text-sm sm:flex-none"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                Sort by {option.label}
              </option>
            ))}
          </select>
          <button
            onClick={() =>
              onSortChange({
                ...sort,
                direction: sort.direction === 'asc' ? 'desc' : 'asc',
              })
            }
            className="p-2 max-lg:inline-flex max-lg:min-h-11 max-lg:min-w-11 max-lg:items-center max-lg:justify-center border border-border rounded-lg hover:bg-muted transition-colors"
            title={sort.direction === 'asc' ? 'Ascending' : 'Descending'}
            aria-label={`Sort direction: ${sort.direction === 'asc' ? 'ascending' : 'descending'}. Activate to reverse.`}
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>
        </div>

        {/* Advanced filters toggle */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          aria-expanded={showAdvanced}
          className={cn(
            'flex items-center gap-2 px-4 py-2 max-lg:min-h-11 border rounded-lg transition-colors',
            showAdvanced || activeFilterCount > 0
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border hover:bg-muted'
          )}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="text-sm">Filters</span>
          {activeFilterCount > 0 && (
            <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-sm">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Clear all */}
        {activeFilterCount > 0 && (
          <button
            onClick={clearFilters}
            className="px-4 py-2 max-lg:min-h-11 text-sm text-muted-foreground hover:text-foreground border border-border rounded-lg hover:bg-muted transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {resultCount} of {totalCount} {itemLabel}
      </div>

      {/* Advanced filters panel */}
      {showAdvanced && (
        <div className="p-4 border border-border rounded-lg bg-muted/30 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {COMMON_FIELDS.map(renderField)}
          </div>

          {type === 'ramps' ? (
            <div className="pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Ramp filters use score range and recommendation filters above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-border">
              {TYPE_FIELDS[type].map(renderField)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
