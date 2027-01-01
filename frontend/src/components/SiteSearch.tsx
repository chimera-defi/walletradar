'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  Wallet,
  FileText,
  BookOpen,
  HelpCircle,
  ArrowRight,
  Command,
  Laptop,
  CreditCard,
  ArrowUpDown,
  QrCode,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SearchItem, SearchResultType, searchItems } from '@/lib/search-data';
import { trackSearch } from '@/lib/analytics';

const typeMeta: Record<SearchResultType, { icon: React.ReactNode; label: string; iconClass: string }> = {
  wallet: { icon: <Wallet className="h-4 w-4" />, label: 'Wallet', iconClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  doc: { icon: <FileText className="h-4 w-4" />, label: 'Documentation', iconClass: 'bg-sky-500/10 text-sky-700 dark:text-sky-400' },
  article: { icon: <BookOpen className="h-4 w-4" />, label: 'Article', iconClass: 'bg-violet-500/10 text-violet-700 dark:text-violet-400' },
  page: { icon: <FileText className="h-4 w-4" />, label: 'Page', iconClass: 'bg-muted text-foreground' },
  faq: { icon: <HelpCircle className="h-4 w-4" />, label: 'FAQ', iconClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' },
};

const categoryColors: Record<string, string> = {
  software: 'text-emerald-700 dark:text-emerald-400',
  hardware: 'text-sky-700 dark:text-sky-400',
  cards: 'text-violet-700 dark:text-violet-400',
  ramps: 'text-amber-700 dark:text-amber-400',
  'qr-payments': 'text-sky-700 dark:text-sky-400',
  comparison: 'text-sky-700 dark:text-sky-400',
  guide: 'text-emerald-700 dark:text-emerald-400',
  research: 'text-violet-700 dark:text-violet-400',
  basics: 'text-emerald-700 dark:text-emerald-400',
  security: 'text-amber-700 dark:text-amber-400',
  technical: 'text-violet-700 dark:text-violet-400',
};

const categoryIcons: Record<string, React.ReactNode> = {
  software: <Wallet className="h-3 w-3" />,
  hardware: <Laptop className="h-3 w-3" />,
  cards: <CreditCard className="h-3 w-3" />,
  ramps: <ArrowUpDown className="h-3 w-3" />,
  'qr-payments': <QrCode className="h-3 w-3" />,
};

const FILTERS: { key: SearchResultType | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'wallet', label: 'Wallets' },
  { key: 'doc', label: 'Docs' },
  { key: 'article', label: 'Articles' },
  { key: 'faq', label: 'FAQ' },
];

const QUICK_LINKS = [
  { label: 'Software Wallets', url: '/docs/software-wallets', icon: <Wallet className="h-4 w-4" /> },
  { label: 'Hardware Wallets', url: '/docs/hardware-wallets', icon: <Laptop className="h-4 w-4" /> },
  { label: 'Crypto Cards', url: '/docs/crypto-cards', icon: <CreditCard className="h-4 w-4" /> },
  { label: 'All Docs', url: '/docs', icon: <FileText className="h-4 w-4" /> },
];

export function SiteSearch() {
  const [searchData, setSearchData] = useState<SearchItem[]>([]);
  const [indexState, setIndexState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState<SearchResultType | 'all'>('all');
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Retry a failed index load each time the dialog is reopened.
  useEffect(() => {
    if (isOpen) setIndexState((s) => (s === 'error' ? 'idle' : s));
  }, [isOpen]);

  // Load the search index lazily the first time the dialog opens.
  useEffect(() => {
    if (!isOpen || indexState !== 'idle') return;
    setIndexState('loading');
    fetch('/search-index.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: SearchItem[]) => {
        setSearchData(data);
        setIndexState('ready');
      })
      .catch(() => setIndexState('error'));
  }, [isOpen, indexState]);

  const filteredData = useMemo(
    () => (activeFilter === 'all' ? searchData : searchData.filter(item => item.type === activeFilter)),
    [searchData, activeFilter]
  );

  const results = useMemo(() => searchItems(filteredData, query), [filteredData, query]);

  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('walletradar-recent-searches');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.filter((entry): entry is string => typeof entry === 'string').slice(0, 5));
        }
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  const saveRecentSearch = useCallback((searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setRecentSearches((prev) => {
      const updated = [searchQuery, ...prev.filter((s) => s !== searchQuery)].slice(0, 5);
      localStorage.setItem('walletradar-recent-searches', JSON.stringify(updated));
      return updated;
    });
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Cmd/Ctrl + K to open
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      // Escape to close
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    if (!isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setActiveFilter('all');
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  useEffect(() => {
    if (resultsRef.current && results.length > 0) {
      const buttons = resultsRef.current.querySelectorAll('button');
      const selectedElement = buttons[selectedIndex] as HTMLElement | undefined;
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex, results]);

  const navigateToResult = useCallback(
    (item: SearchItem) => {
      if (query.trim()) trackSearch(query.trim());
      saveRecentSearch(query);
      setIsOpen(false);
      router.push(item.url);
    },
    [query, router, saveRecentSearch]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        navigateToResult(results[selectedIndex]);
      }
    },
    [results, selectedIndex, navigateToResult]
  );

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 min-w-11 min-h-11 px-3 py-1.5 text-sm text-muted-foreground bg-muted/50 border border-border rounded-lg hover:border-muted-foreground/50 hover:text-foreground transition-colors"
        aria-label="Search site"
      >
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-xs font-medium bg-muted rounded-sm border border-border">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-card/80 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {isOpen && (
        <div className="fixed inset-x-4 top-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-2xl z-50">
          <div className="bg-card border border-border rounded-xl shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search wallets, docs, articles..."
                className="flex-1 max-lg:min-h-11 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-hidden text-base"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
              />
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 max-lg:inline-flex max-lg:h-11 max-lg:w-11 max-lg:items-center max-lg:justify-center text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close search"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-border">
              {FILTERS.map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => setActiveFilter(filter.key)}
                  className={cn(
                    'px-3 py-1 max-lg:inline-flex max-lg:min-h-11 max-lg:min-w-11 max-lg:items-center max-lg:justify-center text-xs font-medium rounded-full whitespace-nowrap transition-colors',
                    activeFilter === filter.key
                      ? 'bg-sky-500/20 text-sky-700 dark:text-sky-400 border border-sky-500/50'
                      : 'bg-muted/50 text-muted-foreground border border-border hover:border-muted-foreground/50'
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div ref={resultsRef} className="max-h-[60vh] overflow-y-auto">
              {query.trim() === '' ? (
                <div className="p-4">
                  {recentSearches.length > 0 ? (
                    <>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                        Recent Searches
                      </p>
                      <div className="space-y-1">
                        {recentSearches.map((search, index) => (
                          <button
                            key={index}
                            onClick={() => setQuery(search)}
                            className="w-full flex items-center gap-3 px-3 py-2 max-lg:min-h-11 text-left text-sm text-muted-foreground hover:bg-muted/50 rounded-lg transition-colors"
                          >
                            <Search className="h-4 w-4 text-muted-foreground" />
                            {search}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <Search className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground text-sm">
                        Search for wallets, documentation, articles, and FAQ
                      </p>
                      <p className="text-muted-foreground text-xs mt-2">
                        Try &quot;Rabby&quot;, &quot;hardware wallet&quot;, or &quot;seed phrase&quot;
                      </p>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                      Quick Links
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {QUICK_LINKS.map((link) => (
                        <button
                          key={link.url}
                          onClick={() => {
                            setIsOpen(false);
                            router.push(link.url);
                          }}
                          className="flex items-center gap-2 px-3 py-2 max-lg:min-h-11 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors"
                        >
                          {link.icon}
                          {link.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : results.length > 0 ? (
                <div className="p-2">
                  {results.map((item, index) => (
                    <button
                      key={item.id}
                      onClick={() => navigateToResult(item)}
                      className={cn(
                        'w-full flex items-start gap-3 px-3 py-3 text-left rounded-lg transition-colors',
                        selectedIndex === index ? 'bg-sky-500/10 border border-sky-500/30' : 'hover:bg-muted/50 border border-transparent'
                      )}
                    >
                      <div className={cn('p-2 rounded-lg flex-shrink-0', typeMeta[item.type].iconClass)}>
                        {typeMeta[item.type].icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground truncate">{item.title}</span>
                          {item.score && (
                            <span className="text-xs px-1.5 py-0.5 rounded-sm bg-muted text-muted-foreground">
                              {item.score}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate mt-0.5">{item.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">{typeMeta[item.type].label}</span>
                          {item.category && (
                            <>
                              <span className="text-muted-foreground">&middot;</span>
                              <span className={cn('text-xs flex items-center gap-1', categoryColors[item.category] || 'text-muted-foreground')}>
                                {categoryIcons[item.category]}
                                {item.category === 'qr-payments' ? 'QR Payments' : item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <ArrowRight
                        className={cn(
                          'h-4 w-4 flex-shrink-0 mt-1 transition-opacity',
                          selectedIndex === index ? 'opacity-100 text-sky-700 dark:text-sky-400' : 'opacity-0'
                        )}
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Search className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">
                    {indexState === 'loading' || indexState === 'idle'
                      ? 'Loading search index...'
                      : indexState === 'error'
                        ? 'Search index could not be loaded. Try again later.'
                        : <>No results found for &quot;{query}&quot;</>}
                  </p>
                  <p className="text-muted-foreground text-xs mt-2">
                    Try different keywords or browse categories
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-2 border-t border-border text-xs text-muted-foreground">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-muted rounded-sm border border-border">
                    &uarr;
                  </kbd>
                  <kbd className="px-1.5 py-0.5 bg-muted rounded-sm border border-border">
                    &darr;
                  </kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-muted rounded-sm border border-border">
                    Enter
                  </kbd>
                  Select
                </span>
              </div>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-muted rounded-sm border border-border">
                  Esc
                </kbd>
                Close
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
