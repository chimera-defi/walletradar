'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Shield, Cpu, CreditCard, ArrowLeftRight, LayoutGrid, List, GitCompare, Share2, ArrowUp } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  WalletFilters,
  initialFilterState,
  type FilterState,
  type SortState,
} from '@/components/WalletFilters';
import { SponsorSlot } from '@/components/SponsorSlot';
import { WalletTable } from '@/components/WalletTable';
import type { CryptoCard, HardwareWallet, Ramp, SoftwareWallet, WalletData } from '@/types/wallets';
import {
  filterCryptoCards,
  filterHardwareWallets,
  filterRamps,
  filterSoftwareWallets,
  sortWallets,
  type FilterOptions,
  type SortField,
} from '@/lib/wallet-filtering';
import {
  DEFAULT_SORTS,
  FILTER_PARAM_KEYS,
  SORT_PARAM_KEYS,
  clearControlledQueryParams,
  normalizeFilterState,
  normalizeSortState,
  parseFilterState,
  parseSearchParam,
  parseSortState,
  resolveFilterState,
  serializeFilterState,
  serializeSortState,
  type ExploreTab,
} from '@/lib/explore-url-state';
import { QUICK_PRESETS, TAB_RESULT_LABELS, type PresetConfig } from '@/lib/explore-presets';
import { getFinderLink } from '@/lib/finder-links';

const ComparisonTool = dynamic(
  () => import('@/components/ComparisonTool').then((module) => module.ComparisonTool),
  { ssr: false }
);

interface ExploreContentProps {
  softwareWallets: SoftwareWallet[];
  hardwareWallets: HardwareWallet[];
  cryptoCards: CryptoCard[];
  ramps: Ramp[];
}

type TabType = ExploreTab;
type ViewMode = 'grid' | 'table';
type TabState = { filters: FilterState; sort: SortState };

const MAX_COMPARE_ITEMS = 4;

function isTabType(value: string | null): value is TabType {
  return value === 'software' || value === 'hardware' || value === 'cards' || value === 'ramps';
}

function isViewMode(value: string | null): value is ViewMode {
  return value === 'grid' || value === 'table';
}

// Retired ids that old links still carry (data/card-lifecycle.json aliases). cryptospend now means the AU program only.
const ID_ALIASES: Record<string, string> = { cryptospend: 'wayex-au' };

const TABS: TabType[] = ['software', 'hardware', 'cards', 'ramps'];
type SelectParam = 'sw' | 'hw' | 'cd' | 'rp';
const SELECT_PARAM_KEYS: Record<TabType, SelectParam> = {
  software: 'sw',
  hardware: 'hw',
  cards: 'cd',
  ramps: 'rp',
};

const TAB_META = [
  {
    id: 'software', label: 'Software', Icon: Shield,
    active: 'bg-indigo-500/15 text-indigo-800 border-indigo-500/60 dark:bg-indigo-500/25 dark:text-indigo-100 dark:border-indigo-400/60',
    idle: 'bg-muted text-muted-foreground border-transparent hover:text-foreground hover:border-indigo-500/40',
    badge: 'bg-indigo-500/20',
  },
  {
    id: 'hardware', label: 'Hardware', Icon: Cpu,
    active: 'bg-amber-500/15 text-amber-900 border-amber-500/60 dark:bg-amber-500/25 dark:text-amber-100 dark:border-amber-400/60',
    idle: 'bg-muted text-muted-foreground border-transparent hover:text-foreground hover:border-amber-500/40',
    badge: 'bg-amber-500/20',
  },
  {
    id: 'cards', label: 'Cards', Icon: CreditCard,
    active: 'bg-emerald-500/15 text-emerald-900 border-emerald-500/60 dark:bg-emerald-500/25 dark:text-emerald-100 dark:border-emerald-400/60',
    idle: 'bg-muted text-muted-foreground border-transparent hover:text-foreground hover:border-emerald-500/40',
    badge: 'bg-emerald-500/20',
  },
  {
    id: 'ramps', label: 'Ramps', Icon: ArrowLeftRight,
    active: 'bg-violet-500/15 text-violet-900 border-violet-500/60 dark:bg-violet-500/25 dark:text-violet-100 dark:border-violet-400/60',
    idle: 'bg-muted text-muted-foreground border-transparent hover:text-foreground hover:border-violet-500/40',
    badge: 'bg-violet-500/20',
  },
] as const;

function parseSelectedIds(value: string | null, validIds: Set<string>): string[] {
  if (!value) return [];
  const ids = value
    .split(',')
    .map((id) => id.trim())
    .map((id) => (validIds.has(id) ? id : ID_ALIASES[id] ?? id))
    .filter((id) => id.length > 0 && validIds.has(id));

  const uniqueIds: string[] = [];
  for (const id of ids) {
    if (!uniqueIds.includes(id)) uniqueIds.push(id);
  }

  return uniqueIds.slice(0, MAX_COMPARE_ITEMS);
}

function equalFilterStates(a: FilterState, b: FilterState) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function equalSortStates(a: SortState, b: SortState) {
  return a.field === b.field && a.direction === b.direction;
}

function toFilterOptions(filters: FilterState): FilterOptions {
  const opts: FilterOptions = {};

  if (filters.search) opts.search = filters.search;
  if (filters.minScore > 0) opts.minScore = filters.minScore;
  if (filters.maxScore < 100) opts.maxScore = filters.maxScore;

  if (filters.recommendation.length) {
    opts.recommendation = filters.recommendation as FilterOptions['recommendation'];
  }
  if (filters.platforms.length) {
    opts.platforms = filters.platforms as FilterOptions['platforms'];
  }
  if (filters.license.length) {
    opts.license = filters.license as FilterOptions['license'];
  }
  if (filters.features.length) {
    opts.features = filters.features as FilterOptions['features'];
  }
  if (filters.accountTypes.length) {
    opts.accountTypes = filters.accountTypes;
  }
  if (filters.active.length) {
    opts.active = filters.active as FilterOptions['active'];
  }
  if (filters.funding.length) {
    opts.funding = filters.funding as FilterOptions['funding'];
  }

  if (filters.airGap !== null) opts.airGap = filters.airGap;
  if (filters.secureElement !== null) opts.secureElement = filters.secureElement;

  if (filters.openSource.length) {
    // WalletFilters uses open/partial/closed labels; parser uses full/partial/closed.
    // We accept both values by mapping "open" -> "full".
    const mapped = filters.openSource.map(v => (v === 'open' ? 'full' : v));
    opts.openSource = mapped as FilterOptions['openSource'];
  }

  if (filters.priceMin > 0 || filters.priceMax < 500) {
    opts.priceRange = { min: filters.priceMin, max: filters.priceMax };
  }
  if (filters.connectivity.length) opts.connectivity = filters.connectivity;

  if (filters.cardType.length) opts.cardType = filters.cardType as FilterOptions['cardType'];
  if (filters.custody.length) opts.custody = filters.custody as FilterOptions['custody'];
  if (filters.cardStatus.length) opts.cardStatus = filters.cardStatus as FilterOptions['cardStatus'];
  if (filters.region.length) opts.region = filters.region;
  if (filters.verification.length) opts.verification = filters.verification as FilterOptions['verification'];
  if (filters.businessSupport !== null) opts.businessSupport = filters.businessSupport;
  if (filters.noAnnualFee !== null) opts.noAnnualFee = filters.noAnnualFee;
  if (filters.cashBackMin > 0) opts.cashBackMin = filters.cashBackMin;

  return opts;
}

export function ExploreContent({
  softwareWallets,
  hardwareWallets,
  cryptoCards,
  ramps,
}: ExploreContentProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const topAnchorRef = useRef<HTMLDivElement | null>(null);
  // Query string the filter/sort state was last read from; state is stale while it differs from the URL.
  const [hydratedQuery, setHydratedQuery] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const updateUrlParams = useCallback((mutate: (params: URLSearchParams) => void, mode: 'push' | 'replace' = 'push') => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    const nextQuery = params.toString();
    const currentQuery = searchParams.toString();
    if (nextQuery === currentQuery) return;
    const href = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    if (mode === 'replace') {
      router.replace(href, { scroll: false });
      return;
    }
    // Hold the URL sync until this entry lands, or its replace would swallow the new history entry.
    setHydratedQuery(null);
    router.push(href, { scroll: false });
  }, [pathname, router, searchParams]);

  const [tabStates, setTabStates] = useState<Record<TabType, TabState>>(() => ({
    software: { filters: initialFilterState, sort: DEFAULT_SORTS.software },
    hardware: { filters: initialFilterState, sort: DEFAULT_SORTS.hardware },
    cards: { filters: initialFilterState, sort: DEFAULT_SORTS.cards },
    ramps: { filters: initialFilterState, sort: DEFAULT_SORTS.ramps },
  }));

  const idSets = useMemo<Record<TabType, Set<string>>>(() => ({
    software: new Set(softwareWallets.map((wallet) => wallet.id)),
    hardware: new Set(hardwareWallets.map((wallet) => wallet.id)),
    cards: new Set(cryptoCards.map((card) => card.id)),
    ramps: new Set(ramps.map((ramp) => ramp.id)),
  }), [softwareWallets, hardwareWallets, cryptoCards, ramps]);

  const tabParam = searchParams.get('tab');
  const activeTab: TabType = isTabType(tabParam) ? tabParam : 'software';
  const viewParam = searchParams.get('view');
  const viewMode: ViewMode = isViewMode(viewParam) ? viewParam : 'grid';
  const compareParam = searchParams.get('compare');
  const showComparison = compareParam === '1' || compareParam === 'true';

  const hasTypedSelections = Object.values(SELECT_PARAM_KEYS).some((key) => searchParams.has(key));
  const legacySelected = searchParams.get('selected');

  const selectedByTab = useMemo<Record<TabType, string[]>>(() => {
    const entries = TABS.map((tab) => [
      tab,
      hasTypedSelections
        ? parseSelectedIds(searchParams.get(SELECT_PARAM_KEYS[tab]), idSets[tab])
        : activeTab === tab ? parseSelectedIds(legacySelected, idSets[tab]) : [],
    ]);
    return Object.fromEntries(entries) as Record<TabType, string[]>;
  }, [activeTab, hasTypedSelections, legacySelected, searchParams, idSets]);

  const setActiveTab = useCallback((nextTab: TabType) => {
    updateUrlParams((params) => {
      params.set('tab', nextTab);
    });
  }, [updateUrlParams]);

  const setViewMode = useCallback((nextViewMode: ViewMode) => {
    updateUrlParams((params) => {
      if (nextViewMode === 'grid') params.delete('view');
      else params.set('view', nextViewMode);
    });
  }, [updateUrlParams]);

  const setShowComparison = useCallback((nextShow: boolean) => {
    updateUrlParams((params) => {
      if (nextShow) params.set('compare', '1');
      else params.delete('compare');
    });
  }, [updateUrlParams]);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setShowBackToTop(false);
        return;
      }

      const threshold = Math.min(window.innerHeight * 2.5, maxScroll * 0.7);
      setShowBackToTop(maxScroll > window.innerHeight * 1.5 && window.scrollY > threshold);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const searchParam = parseSearchParam(searchParams.get('search'));

    // A tab with no filter param has no filters, so reset it; otherwise back/forward cannot clear them.
    // The shared search goes to the active tab only when no tab carries its own filter param.
    const parsed = Object.fromEntries(
      TABS.map((tab) => [tab, parseFilterState(searchParams.get(FILTER_PARAM_KEYS[tab]))])
    );
    const hasAnyFilterParam = Object.values(parsed).some(Boolean);

    setTabStates((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const tab of TABS) {
        const filters = resolveFilterState(
          tab,
          searchParams.get(FILTER_PARAM_KEYS[tab]),
          activeTab,
          searchParam,
          hasAnyFilterParam
        );
        const sort = parseSortState(searchParams.get(SORT_PARAM_KEYS[tab]), tab);
        if (!equalFilterStates(prev[tab].filters, filters) || !equalSortStates(prev[tab].sort, sort)) {
          next[tab] = { filters, sort };
          changed = true;
        }
      }
      return changed ? next : prev;
    });

    setHydratedQuery(searchParams.toString());
  }, [activeTab, searchParams]);

  useEffect(() => {
    // On load and on back/forward the URL changes before the state does; writing now would overwrite it.
    if (hydratedQuery !== searchParams.toString()) return;

    const params = new URLSearchParams(searchParams.toString());
    clearControlledQueryParams(params);
    params.set('tab', activeTab);
    if (viewMode !== 'grid') params.set('view', viewMode);

    let activeSearch = '';
    for (const tab of TABS) {
      const selected = selectedByTab[tab];
      if (selected.length) params.set(SELECT_PARAM_KEYS[tab], selected.join(','));

      const canonicalFilters = normalizeFilterState(tabStates[tab].filters);
      const serializedFilters = serializeFilterState(canonicalFilters);
      if (serializedFilters) params.set(FILTER_PARAM_KEYS[tab], serializedFilters);

      const canonicalSort = normalizeSortState(tabStates[tab].sort, tab);
      const serializedSort = serializeSortState(canonicalSort, tab);
      if (serializedSort) params.set(SORT_PARAM_KEYS[tab], serializedSort);

      if (tab === activeTab) activeSearch = canonicalFilters.search;
    }

    if (showComparison && TABS.some((tab) => selectedByTab[tab].length > 0)) params.set('compare', '1');
    if (activeSearch) params.set('search', activeSearch);

    const nextQuery = params.toString();
    const currentQuery = searchParams.toString();
    if (nextQuery !== currentQuery) {
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
    }
  }, [
    activeTab,
    viewMode,
    showComparison,
    selectedByTab,
    tabStates,
    pathname,
    router,
    searchParams,
    hydratedQuery,
  ]);

  const allByTab = useMemo<Record<TabType, WalletData[]>>(() => ({
    software: softwareWallets,
    hardware: hardwareWallets,
    cards: cryptoCards,
    ramps: ramps,
  }), [softwareWallets, hardwareWallets, cryptoCards, ramps]);

  const filteredByTab = useMemo<Record<TabType, WalletData[]>>(() => ({
    software: sortWallets(
      filterSoftwareWallets(softwareWallets, toFilterOptions(tabStates.software.filters)),
      tabStates.software.sort.field as SortField,
      tabStates.software.sort.direction
    ),
    hardware: sortWallets(
      filterHardwareWallets(hardwareWallets, toFilterOptions(tabStates.hardware.filters)),
      tabStates.hardware.sort.field as SortField,
      tabStates.hardware.sort.direction
    ),
    cards: sortWallets(
      filterCryptoCards(cryptoCards, toFilterOptions(tabStates.cards.filters)),
      tabStates.cards.sort.field as SortField,
      tabStates.cards.sort.direction
    ),
    ramps: sortWallets(
      filterRamps(ramps, toFilterOptions(tabStates.ramps.filters)),
      tabStates.ramps.sort.field as SortField,
      tabStates.ramps.sort.direction
    ),
  }), [softwareWallets, hardwareWallets, cryptoCards, ramps, tabStates]);

  const selectedWalletsByTab = useMemo<Record<TabType, WalletData[]>>(() => ({
    software: softwareWallets.filter((w) => selectedByTab.software.includes(w.id)),
    hardware: hardwareWallets.filter((w) => selectedByTab.hardware.includes(w.id)),
    cards: cryptoCards.filter((w) => selectedByTab.cards.includes(w.id)),
    ramps: ramps.filter((w) => selectedByTab.ramps.includes(w.id)),
  }), [softwareWallets, hardwareWallets, cryptoCards, ramps, selectedByTab]);

  const totalSelectedCount = TABS.reduce((sum, tab) => sum + selectedByTab[tab].length, 0);

  useEffect(() => {
    if (!showComparison || totalSelectedCount > 0) return;
    updateUrlParams((params) => {
      params.delete('compare');
    }, 'replace');
  }, [showComparison, totalSelectedCount, updateUrlParams]);

  const updateTabState = useCallback((tab: TabType, patch: Partial<TabState>) => {
    setTabStates((prev) => ({ ...prev, [tab]: { ...prev[tab], ...patch } }));
  }, []);

  const toggleSelectionParam = useCallback((
    param: SelectParam,
    currentIds: string[],
    id: string
  ) => {
    const nextIds = currentIds.includes(id)
      ? currentIds.filter((value) => value !== id)
      : currentIds.length < MAX_COMPARE_ITEMS
      ? [...currentIds, id]
      : currentIds;

    updateUrlParams((params) => {
      if (nextIds.length > 0) params.set(param, nextIds.join(','));
      else params.delete(param);
    });
  }, [updateUrlParams]);

  const clearSelectionParam = useCallback((param: SelectParam) => {
    updateUrlParams((params) => {
      params.delete(param);
    });
  }, [updateUrlParams]);

  const toggleSelect = useCallback((id: string) => {
    toggleSelectionParam(SELECT_PARAM_KEYS[activeTab], selectedByTab[activeTab], id);
  }, [activeTab, selectedByTab, toggleSelectionParam]);

  const tabData = {
    wallets: filteredByTab[activeTab],
    totalCount: allByTab[activeTab].length,
    filters: tabStates[activeTab].filters,
    setFilters: (filters: FilterState) => updateTabState(activeTab, { filters }),
    sort: tabStates[activeTab].sort,
    setSort: (sort: SortState) => updateTabState(activeTab, { sort }),
    selected: selectedByTab[activeTab],
    toggleSelect,
    selectedWallets: selectedWalletsByTab[activeTab],
    allWallets: allByTab[activeTab],
    clearSelected: () => clearSelectionParam(SELECT_PARAM_KEYS[activeTab]),
  };
  const hasSelectedWallets = tabData.selected.length > 0;
  const activePresets = QUICK_PRESETS[activeTab];
  const finderLink = getFinderLink(activeTab);
  const resultAnnouncement = `${tabData.wallets.length} of ${tabData.totalCount} ${TAB_RESULT_LABELS[activeTab]} match current filters`;

  const formatTabCount = (filteredCount: number, totalCount: number) =>
    filteredCount < totalCount ? `${filteredCount}/${totalCount}` : `${totalCount}`;

  const pushTabState = useCallback(
    (tab: TabType, filters: FilterState, sort: SortState) => {
      const canonicalFilters = normalizeFilterState(filters);
      const canonicalSort = normalizeSortState(sort, tab);

      updateUrlParams((params) => {
        params.set('tab', tab);

        if (viewMode !== 'grid') params.set('view', viewMode);
        else params.delete('view');

        const serializedFilters = serializeFilterState(canonicalFilters);
        if (serializedFilters) params.set(FILTER_PARAM_KEYS[tab], serializedFilters);
        else params.delete(FILTER_PARAM_KEYS[tab]);

        const serializedSort = serializeSortState(canonicalSort, tab);
        if (serializedSort) params.set(SORT_PARAM_KEYS[tab], serializedSort);
        else params.delete(SORT_PARAM_KEYS[tab]);

        const activeSearch = canonicalFilters.search;
        if (activeSearch) params.set('search', activeSearch);
        else params.delete('search');
      });
    },
    [updateUrlParams, viewMode]
  );

  const applyPreset = useCallback((preset: PresetConfig) => {
    const nextFilters = normalizeFilterState({ ...initialFilterState, ...preset.filters });
    const nextSort = normalizeSortState(preset.sort || DEFAULT_SORTS[activeTab], activeTab);
    updateTabState(activeTab, { filters: nextFilters, sort: nextSort });
    pushTabState(activeTab, nextFilters, nextSort);
  }, [activeTab, pushTabState, updateTabState]);

  const resetActiveTab = useCallback(() => {
    updateTabState(activeTab, { filters: initialFilterState, sort: DEFAULT_SORTS[activeTab] });
    pushTabState(activeTab, initialFilterState, DEFAULT_SORTS[activeTab]);
  }, [activeTab, pushTabState, updateTabState]);

  const tabDefs = TAB_META.map((tab) => ({
    ...tab,
    count: formatTabCount(filteredByTab[tab.id].length, allByTab[tab.id].length),
    selected: selectedByTab[tab.id].length,
  }));

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const ids = tabDefs.map((t) => t.id);
    const i = ids.indexOf(activeTab);
    const next =
      event.key === 'Home' ? 0
      : event.key === 'End' ? ids.length - 1
      : event.key === 'ArrowRight' ? (i + 1) % ids.length
      : (i - 1 + ids.length) % ids.length;
    setActiveTab(ids[next]);
    document.getElementById(`tab-${ids[next]}`)?.focus();
  };

  const scrollToTopAnchor = useCallback(() => {
    topAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div ref={topAnchorRef} className="space-y-4">
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div role="tablist" aria-label="Wallet categories" className="flex w-full gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0" onKeyDown={handleTabKeyDown}>
          {tabDefs.map(({ id, label, count, selected, Icon, active, idle, badge }) => (
            <button
              key={id}
              id={`tab-${id}`}
              role="tab"
              type="button"
              aria-selected={activeTab === id}
              aria-controls="tabpanel-wallets"
              tabIndex={activeTab === id ? 0 : -1}
              onClick={() => setActiveTab(id)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-colors sm:px-4 sm:justify-start',
                activeTab === id ? active : idle
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label} ({count})</span>
              {selected > 0 && (
                <span className={cn('animate-fade-in text-xs px-1.5 py-0.5 rounded-sm', badge)} aria-label={`${selected} selected`}>
                  {selected}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex border border-border rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 max-lg:inline-flex max-lg:min-h-11 max-lg:min-w-11 max-lg:items-center max-lg:justify-center transition-colors',
                viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
              )}
              title="Grid view"
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={cn(
                'p-2 max-lg:inline-flex max-lg:min-h-11 max-lg:min-w-11 max-lg:items-center max-lg:justify-center transition-colors',
                viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
              )}
              title="Table view"
              aria-label="Table view"
              aria-pressed={viewMode === 'table'}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {/* Compare button */}
          <button
            onClick={() => setShowComparison(!showComparison)}
            disabled={!hasSelectedWallets}
            className={cn(
              'inline-flex max-lg:min-h-11 items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors',
              hasSelectedWallets
                ? showComparison
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-primary text-primary hover:bg-primary/10'
                : 'border border-border text-muted-foreground cursor-not-allowed'
            )}
          >
            <GitCompare className="h-4 w-4" />
            Compare {hasSelectedWallets && `(${tabData.selected.length})`}
          </button>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {resultAnnouncement}
      </p>

      {showComparison && hasSelectedWallets && (
        <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">
          <Share2 className="h-4 w-4 shrink-0" />
          <span>This page’s link saves your comparison.</span>
        </div>
      )}

      {/* Tab panel */}
      <div
        key={activeTab}
        id="tabpanel-wallets"
        role="tabpanel"
        aria-label={`${activeTab} wallets`}
        className="space-y-6 animate-fade-in"
      >

      {/* Comparison panel */}
      {showComparison && hasSelectedWallets && (
        <div className="border border-primary/20 bg-primary/5 rounded-lg p-4">
          <ComparisonTool
            type={activeTab}
            selectedWallets={tabData.selectedWallets as WalletData[]}
            allWallets={tabData.allWallets as WalletData[]}
            onRemove={tabData.toggleSelect}
            onClear={tabData.clearSelected}
            onAdd={tabData.toggleSelect}
            onClose={() => setShowComparison(false)}
          />
        </div>
      )}

      {finderLink && (
        <p className="text-sm">
          <Link
            href={finderLink.href}
            className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-primary hover:underline"
          >
            {finderLink.label} <span aria-hidden="true">&rarr;</span>
          </Link>
        </p>
      )}

      <div className="glass-card p-3 md:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-foreground">
            Quick presets <span className="block text-xs font-normal text-muted-foreground sm:inline sm:text-sm">— one click sets the filters.</span>
          </p>
          <button
            onClick={resetActiveTab}
            className="text-sm max-lg:inline-flex max-lg:min-h-11 max-lg:items-center text-muted-foreground hover:text-foreground transition-colors"
          >
            Reset this tab
          </button>
        </div>

        <div className="mt-2 flex gap-2 overflow-x-auto pb-1 sm:mt-3 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 xl:grid-cols-4">
          {activePresets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset)}
              className="w-60 shrink-0 snap-start rounded-xl border border-border bg-background/60 px-3 py-2 text-left transition-all hover:border-primary/40 hover:bg-primary/5 hover:-translate-y-0.5 hover:shadow-md sm:w-auto"
            >
              <div className="flex items-center gap-2">
                <span className="text-base leading-none">{preset.icon}</span>
                <span className="text-sm font-semibold text-foreground">{preset.label}</span>
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{preset.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <WalletFilters
        type={activeTab}
        filters={tabData.filters}
        sort={tabData.sort}
        onFiltersChange={tabData.setFilters}
        onSortChange={tabData.setSort}
        resultCount={tabData.wallets.length}
        totalCount={tabData.totalCount}
      />

      {/* Wallet table/grid */}
      <WalletTable
        wallets={tabData.wallets as WalletData[]}
        selectedIds={tabData.selected}
        onToggleSelect={tabData.toggleSelect}
        viewMode={viewMode}
        type={activeTab as 'software' | 'hardware' | 'cards' | 'ramps'}
        onResetFilters={resetActiveTab}
      />

      </div>{/* end tabpanel */}

      <SponsorSlot place="explore" />

      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTopAnchor}
          className="fixed bottom-6 right-6 z-40 inline-flex max-lg:min-h-11 items-center gap-2 rounded-full border border-border bg-background/95 px-3 py-2 text-sm font-medium shadow-lg transition-colors hover:bg-muted"
          aria-label="Back to top"
        >
          <ArrowUp className="h-4 w-4" />
          Back to top
        </button>
      )}
    </div>
  );
}
