'use client';

import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import articleImageSizes from '@/lib/article-image-sizes.json';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import { cn } from '@/lib/utils';
import { CHAIN_ICONS } from '@/lib/chain-icons';
import { addReferrerTracking, isExternalLink, getExternalLinkTitle } from '@/lib/link-utils';
import { buildAnchorMap, resolveMarkdownLink, safeMarkdownImageSrc } from '@/lib/markdown-links';
import { detectTableType, getHeaderTooltip, getHeaderTooltipLink, normalizeHeaderKey, TOOLTIP_LINK_LABEL } from '@/lib/table-header-tooltips';
import { compareTableCells } from '@/lib/table-sort';
import { rehypeCollapsible, type CollapsibleOptions } from '@/lib/rehype-collapsible';
import { OutboundLink } from '@/components/OutboundLink';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { ProductLink } from '@/components/ProductLink';
import { Search, X, ChevronDown, ChevronUp } from 'lucide-react';
import { HeaderTooltip } from '@/components/Tooltip';

interface EnhancedMarkdownRendererProps {
  content: string;
  className?: string;
  showExpandableSections?: boolean;
  skipFirstH1?: boolean;
  wideTables?: boolean;
  /** The Details half of a docs page: every H2 starts collapsed. */
  detailsPart?: boolean;
}

const FAQ_HEADING = /Frequently.*Asked.*Questions|FAQ/i;

// Sections that start collapsed on docs pages and articles, matched against the heading text.
const COLLAPSIBLE_HEADINGS: RegExp[] = [
  /Security.*(Deep.*Dive|Audits|Features)/i,
  /Changelog/i,
  /Contributing/i,
  /Additional.*Chains/i,
  /Legend/i,
  /Pros.*Cons/i,
  /Quick.*Summary/i,
  FAQ_HEADING,
];

const collapseByPattern: CollapsibleOptions['collapse'] = (level, text) =>
  level <= 3 && COLLAPSIBLE_HEADINGS.some(p => p.test(text));

// Details part: every H2 is a section; each review under "Detailed ... Reviews" is its own.
const collapseDetails: CollapsibleOptions['collapse'] = (level, _text, parent) =>
  level === 2 || (level === 3 && /Detailed.*Reviews?/i.test(parent));

// A pattern section ends at the next heading (Legend stays a sibling); only the FAQ keeps its questions.
const BY_PATTERN: CollapsibleOptions = { collapse: collapseByPattern, absorbs: text => FAQ_HEADING.test(text) };
const DETAILS_PART: CollapsibleOptions = { collapse: collapseDetails, absorbs: () => true };

/** Open every <details> around the #hash target and scroll to it. */
function revealHash(hash: string) {
  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    /* keep raw value */
  }
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  let opened = false;
  for (let node = target.closest('details'); node; node = node.parentElement?.closest('details') ?? null) {
    opened ||= !node.open;
    node.open = true;
  }
  if (opened) requestAnimationFrame(() => target.scrollIntoView());
}

function useRevealHash() {
  useEffect(() => {
    const onHash = () => revealHash(window.location.hash);
    // Next <Link> and a repeated click on the current hash fire no hashchange.
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      if (!anchor || anchor.origin !== window.location.origin) return;
      const path = (p: string) => p.replace(/\/$/, '');
      if (path(anchor.pathname) === path(window.location.pathname)) setTimeout(() => revealHash(anchor.hash));
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('click', onClick, true);
    };
  }, []);
}

// Long table text is clamped to three lines; the full text stays in the DOM.
function ClampedCell({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="w-56">
      <div className={cn('wrap-break-word', !isOpen && 'line-clamp-3')} onFocus={() => setIsOpen(true)}>{children}</div>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="max-lg:min-h-11 min-w-11 min-h-6 text-xs font-medium text-primary underline"
      >
        {isOpen ? 'Show less' : 'Show more'}
      </button>
    </div>
  );
}

// A floor for mid-length text, so a narrow column cannot stack it ten lines high.
function clampTableCell(content: React.ReactNode, length: number): React.ReactNode {
  return length > 90 ? <ClampedCell>{content}</ClampedCell>
    : length > 35 ? <div className="min-w-40">{content}</div> : content;
}

interface TableRow {
  cells: string[];
  rawCells: string[];
  scoreTone: 'green' | 'yellow' | 'red' | 'neutral' | null;
}

interface ParsedTable {
  headers: string[];
  rows: TableRow[];
  scoreColumnIndex: number | null;
}

function parseRecommendationTone(cell: string): TableRow['scoreTone'] {
  if (cell.includes('🟢')) return 'green';
  if (cell.includes('🟡')) return 'yellow';
  if (cell.includes('🔴')) return 'red';
  if (cell.includes('⚪')) return 'neutral';
  return null;
}

// Split a table row on pipes that are not escaped by an odd number of backslashes.
function splitTablePipes(line: string): string[] {
  const parts: string[] = [];
  let start = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] !== '|') continue;
    let backslashes = 0;
    for (let j = i - 1; j >= 0 && line[j] === '\\'; j--) backslashes++;
    if (backslashes % 2 === 0) {
      parts.push(line.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(line.slice(start));
  return parts;
}

function parseMarkdownTable(tableContent: string): ParsedTable | null {
  const lines = tableContent.trim().split('\n').filter(line => line.trim());
  if (lines.length < 3) return null;

  const headerLine = lines[0];
  const headers = splitTablePipes(headerLine)
    .map(cell => cell.trim())
    .filter(cell => cell.length > 0);
  const recColumnIndex = headers.findIndex((header) => {
    const key = normalizeHeaderKey(header);
    return key === 'rec' || key === 'recommendation';
  });
  const scoreColumnIndex = headers.findIndex((header) => normalizeHeaderKey(header).includes('score'));

  const hasMergedRecommendation = recColumnIndex !== -1 && scoreColumnIndex !== -1;
  const mergedHeaders = hasMergedRecommendation
    ? headers.filter((_, index) => index !== recColumnIndex)
    : headers;
  const mergedScoreColumnIndex = hasMergedRecommendation
    ? (scoreColumnIndex > recColumnIndex ? scoreColumnIndex - 1 : scoreColumnIndex)
    : scoreColumnIndex;

  const rows: TableRow[] = [];
  for (let i = 2; i < lines.length; i++) {
    const line = lines[i];
    if (!line.includes('|')) continue;

    const rawCells = splitTablePipes(line).slice(1, -1);
    const cells = rawCells.map(cell => {
      return cell
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/~~([^~]+)~~/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .trim();
    });

    if (cells.length > 0) {
      const rowTone = hasMergedRecommendation
        ? parseRecommendationTone(String(rawCells[recColumnIndex] || ''))
        : null;
      const mergedRawCells = hasMergedRecommendation
        ? rawCells.filter((_, index) => index !== recColumnIndex).map(c => c.trim())
        : rawCells.map(c => c.trim());
      const mergedCells = hasMergedRecommendation
        ? cells.filter((_, index) => index !== recColumnIndex)
        : cells;

      rows.push({
        cells: mergedCells,
        rawCells: mergedRawCells,
        scoreTone: rowTone,
      });
    }
  }

  const normalizedScoreColumnIndex = mergedScoreColumnIndex >= 0 ? mergedScoreColumnIndex : null;
  return mergedHeaders.length > 0 && rows.length > 0
    ? { headers: mergedHeaders, rows, scoreColumnIndex: normalizedScoreColumnIndex }
    : null;
}

const KEY_COLUMNS: Record<string, string[]> = {
  lenders: ['LTV (named market)', 'Rate'],
  launchpads: ['Trading Fee', 'Creator Gets'],
  venues: ['24h Vol', '30d Vol'],
  'perp DEXes': ['Taker', 'Maker'],
};

function prioritizeColumns(table: ParsedTable, title?: string): ParsedTable {
  const keyHeaders = title ? KEY_COLUMNS[title] : undefined;
  if (!keyHeaders || table.headers.length === 0) return table;
  const keyIndices = keyHeaders
    .map(header => table.headers.findIndex(h => h.trim().toLowerCase() === header.toLowerCase()))
    .filter(index => index > 0);
  if (keyIndices.length === 0) return table;
  const order = [
    0,
    ...keyIndices,
    ...table.headers.map((_, index) => index).filter(index => index !== 0 && !keyIndices.includes(index)),
  ];
  return {
    headers: order.map(index => table.headers[index]),
    rows: table.rows.map(row => ({
      cells: order.map(index => row.cells[index]),
      rawCells: order.map(index => row.rawCells[index]),
      scoreTone: row.scoreTone,
    })),
    scoreColumnIndex: table.scoreColumnIndex === null ? null : order.indexOf(table.scoreColumnIndex),
  };
}

const PLAIN_TEXT_CELL = /^[^\\`*_\[\]<>~&@#\n\r]*$/;
const CELL_AUTOLINK = /(https?:\/\/|www\.)/;
const tableCellCache = new Map<string, React.ReactNode>();
const tableCellParagraph = ({ children }: { children?: React.ReactNode }) => <>{children}</>;

function tableCellImage({ src, alt, title, width, height }: React.ComponentProps<'img'>) {
  const safeSrc = safeMarkdownImageSrc(src);
  if (!safeSrc) return null;
  const label = alt || title || CHAIN_ICONS.find(icon => icon.src === safeSrc)?.alt
    || safeSrc.split('/').pop()?.split('.')[0] || '';
  const size = pixelSize(width) ?? 16;
  return <Image src={safeSrc} alt={label} title={title} width={size}
    height={pixelSize(height) ?? size} unoptimized className="inline-block" />;
}

const tableCellBaseComponents = {
  p: tableCellParagraph,
  img: tableCellImage,
  source: MarkdownSource,
};
const tableCellMarkdownComponents = { ...tableCellBaseComponents, a: MarkdownAnchor };
const tableCellProductComponents = { ...tableCellBaseComponents, a: ProductCellAnchor };

function renderTableCell(cell: string, productLink: boolean): React.ReactNode {
  if (cell && PLAIN_TEXT_CELL.test(cell) && !CELL_AUTOLINK.test(cell) && !/^[-+>]/.test(cell)) {
    return cell;
  }
  const key = `${productLink ? 'p' : 'm'}\0${cell}`;
  const cached = tableCellCache.get(key);
  if (cached !== undefined) return cached;
  const node = (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, rehypeSanitize]}
      components={productLink ? tableCellProductComponents : tableCellMarkdownComponents}
    >
      {cell}
    </ReactMarkdown>
  );
  tableCellCache.set(key, node);
  return node;
}

function SearchableTable({ tableContent, title, productLinks, wideTables = false }: { tableContent: string; title?: string; productLinks: boolean; wideTables?: boolean }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<number | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const parsedTable = useMemo(() => {
    const parsed = parseMarkdownTable(tableContent);
    return parsed ? prioritizeColumns(parsed, title) : null;
  }, [tableContent, title]);

  const filteredRows = useMemo(() => {
    if (!parsedTable) return [];
    if (!searchQuery.trim()) return parsedTable.rows;

    const query = searchQuery.toLowerCase();
    return parsedTable.rows.filter(row =>
      row.cells.some(cell => cell.toLowerCase().includes(query))
    );
  }, [parsedTable, searchQuery]);

  const sortedRows = useMemo(() => {
    if (sortColumn === null) return filteredRows;

    const header = parsedTable?.headers[sortColumn];
    return [...filteredRows].sort((a, b) =>
      compareTableCells(a.cells[sortColumn] || '', b.cells[sortColumn] || '', sortDirection, header)
    );
  }, [filteredRows, sortColumn, sortDirection, parsedTable]);

  const handleSort = (columnIndex: number) => {
    if (sortColumn === columnIndex) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnIndex);
      setSortDirection('desc');
    }
  };

  const handleClear = () => {
    setSearchQuery('');
    setSortColumn(null);
  };

  if (!parsedTable) {
    return (
      <div className="prose-wallet">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeSanitize]} components={markdownComponents}>
          {tableContent}
        </ReactMarkdown>
      </div>
    );
  }

  const hasFilters = searchQuery.trim() || sortColumn !== null;
  const totalCount = parsedTable.rows.length;
  const filteredCount = sortedRows.length;
  const tableType = detectTableType(title);

  return (
    <div className="searchable-table mb-8">
      <div className="flex flex-col sm:flex-row gap-3 mb-4 p-3 sm:p-4 bg-muted/50 rounded-lg border border-border">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder={`Search ${title || 'wallets'}... (${['perp DEXes', 'lenders', 'launchpads', 'venues'].includes(title || '') ? 'name, chain, token' : 'name, score, features'})`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full ${searchQuery ? 'pr-10' : 'pr-4 sm:pr-10'} pl-9 sm:pl-10 py-2 max-lg:min-h-11 text-sm border border-border rounded-md bg-background text-foreground placeholder:text-muted-foreground placeholder:text-xs sm:placeholder:text-sm focus:outline-hidden focus:ring-2 focus:ring-primary focus:border-transparent`}
            aria-label="Search table"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 max-lg:right-0 max-lg:inline-flex max-lg:h-11 max-lg:w-11 max-lg:items-center max-lg:justify-center text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {hasFilters && (
          <button
            onClick={handleClear}
            className="max-lg:inline-flex max-lg:min-h-11 max-lg:items-center px-4 py-2 text-sm text-muted-foreground hover:text-foreground border border-border rounded-md hover:bg-muted transition-colors whitespace-nowrap"
          >
            Clear Filters
          </button>
        )}
      </div>

      {hasFilters && (
        <p className="text-sm text-muted-foreground mb-3">
          Showing {filteredCount} of {totalCount} {title || 'items'}
          {searchQuery && <> matching &quot;{searchQuery}&quot;</>}
          {sortColumn !== null && <> • Sorted by {parsedTable.headers[sortColumn]} ({sortDirection})</>}
        </p>
      )}

      {productLinks && <AffiliateDisclosure />}
      <div className={cn('table-wrapper overflow-x-auto -mx-4 px-4', wideTables && 'table-scroll-wide')} role="region" aria-label="Comparison table, scrollable" tabIndex={0}>
        <table className="w-full border-collapse text-sm table-sticky-first">
          <thead className="bg-muted">
            <tr>
              {parsedTable.headers.map((header, index) => {
                const tooltip = getHeaderTooltip(header, tableType);
                const tooltipLinkHref = tableType ? getHeaderTooltipLink(header, tableType) : undefined;
                return (
                  <th
                    key={index}
                    onClick={() => handleSort(index)}
                    className="px-3 py-2 text-left font-semibold border-b border-border whitespace-nowrap cursor-pointer hover:bg-muted/80 transition-colors select-none group"
                    title={tooltip ? undefined : `Click to sort by ${header}`}
                  >
                    <div className="flex items-center gap-1.5">
                      {tooltip ? (
                        <HeaderTooltip
                          label={header}
                          tooltip={tooltip}
                          linkHref={tooltipLinkHref}
                          linkLabel={TOOLTIP_LINK_LABEL}
                          className="max-lg:min-h-11 max-lg:-my-3"
                        />
                      ) : (
                        <span>{header}</span>
                      )}
                      {sortColumn === index ? (
                        <span className="text-primary flex-shrink-0">
                          {sortDirection === 'asc' ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </span>
                      ) : (
                        <span className="text-muted-foreground/40 group-hover:text-muted-foreground/70 flex-shrink-0 transition-colors">
                          <div className="flex flex-col -space-y-1">
                            <ChevronUp className="h-2 w-2" />
                            <ChevronDown className="h-2 w-2" />
                          </div>
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={parsedTable.headers.length}
                  className="px-3 py-8 text-center text-muted-foreground"
                >
                  No results match &quot;{searchQuery}&quot;. Try a different search term.
                </td>
              </tr>
            ) : (
              sortedRows.map((row) => (
                <tr key={parsedTable.rows.indexOf(row)} className="border-b border-border hover:bg-muted/50">
                  {row.rawCells.map((cell, cellIndex) => {
                    const isScoreCell = parsedTable.scoreColumnIndex === cellIndex;
                    const scoreToneClass = row.scoreTone === 'green'
                      ? 'bg-green-500'
                      : row.scoreTone === 'yellow'
                      ? 'bg-yellow-500'
                      : row.scoreTone === 'red'
                      ? 'bg-red-500'
                      : row.scoreTone === 'neutral'
                      ? 'bg-muted-foreground'
                      : '';
                    const scoreTextClass = row.scoreTone === 'green'
                      ? 'text-green-800 dark:text-green-400 font-semibold'
                      : row.scoreTone === 'yellow'
                      ? 'text-yellow-800 dark:text-yellow-400 font-semibold'
                      : row.scoreTone === 'red'
                      ? 'text-red-600 dark:text-red-400 font-semibold'
                      : row.scoreTone === 'neutral'
                      ? 'text-muted-foreground font-semibold'
                      : '';

                    const content = cell.trim() === '-' ? (
                      <span>-</span>
                    ) : (
                      renderTableCell(cell, productLinks && cellIndex === 0)
                    );
                    const length = cellIndex > 0 && !isScoreCell
                      ? row.cells[cellIndex].replace(/<[^>]*>/g, '').length
                      : 0;

                    return (
                      <td key={cellIndex} className="px-3 py-2" data-column={parsedTable.headers[cellIndex]}>
                        <div className={cn(isScoreCell && 'flex items-center gap-2', isScoreCell && scoreTextClass)}>
                          {isScoreCell && row.scoreTone && (
                            <span
                              className={cn(
                                'inline-block h-2.5 w-2.5 rounded-full ring-1 ring-border/60 flex-shrink-0',
                                scoreToneClass
                              )}
                              aria-hidden="true"
                            />
                          )}
                          {clampTableCell(content, length)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// A row with more cells than the header loses the excess: GFM drops them. Escape the
// extra cell pipes so every cell's text stays in the DOM inside the last column.
function escapeExcessTablePipes(content: string): string {
  const lines = content.split('\n');
  const out: string[] = [];
  let fence = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(```|~~~)/);
    if (fenceMatch) {
      if (!fence) fence = fenceMatch[1];
      else if (fence === fenceMatch[1]) fence = '';
      out.push(line);
      continue;
    }
    if (fence) { out.push(line); continue; }
    const trimmed = line.trim();
    const isHeader = trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim());
    if (!isHeader) { out.push(line); continue; }
    const headerParts = splitTablePipes(trimmed);
    if (headerParts[0].trim() === '') headerParts.shift();
    if (headerParts.length && headerParts[headerParts.length - 1].trim() === '' && trimmed.endsWith('|')) headerParts.pop();
    const headerCells = headerParts.length;
    out.push(line);
    i++;
    out.push(lines[i]);
    i++;
    while (i < lines.length && lines[i].trim().startsWith('|')) {
      const row = lines[i];
      const parts = splitTablePipes(row);
      const wrapped = parts.length >= 2 && parts[0].trim() === '' && parts[parts.length - 1].trim() === '';
      const cells = wrapped ? parts.slice(1, -1) : [];
      if (wrapped && cells.length > headerCells) {
        const kept = cells.slice(0, headerCells);
        const excess = cells.slice(headerCells);
        out.push('|' + kept.join('|') + excess.map(cell => '\\|' + cell).join('') + '|');
      } else {
        out.push(row);
      }
      i++;
    }
    i--;
  }
  return out.join('\n');
}

function extractMainTable(content: string, enableTableSearch: boolean, wideTables: boolean) {
  if (!enableTableSearch) {
    return { contentWithoutMainTable: content, mainTable: null, tableTitle: null };
  }

  const lines = content.split('\n');
  for (let headerIndex = 0; headerIndex < lines.length - 1; headerIndex++) {
    const isTableHeader = lines[headerIndex].trim().startsWith('|')
      && /^\|[\s:|-]+\|$/.test(lines[headerIndex + 1].trim());
    if (!isTableHeader) continue;
    let end = headerIndex + 2;
    while (end < lines.length && lines[end].trim().startsWith('|')) end++;
    const tableLines = lines.slice(headerIndex, end);
    if (tableLines.length <= 5) continue;

    const before = lines.slice(0, headerIndex);
    let headingIndex = -1;
    for (let i = before.length - 1; i >= 0; i--) {
      if (before[i].trim() === '') continue;
      if (/^#{1,3}\s+/.test(before[i])) headingIndex = i;
      break;
    }
    const heading = headingIndex >= 0 ? before[headingIndex] : '';
    const title = heading ? heading.replace(/^#{1,3}\s+/, '').trim() : '';
    const firstHeader = tableLines[0].split('|').map(cell => cell.trim()).filter(Boolean)[0] || '';
    const tableTitle = title.includes('Hardware') ? 'hardware wallets'
      : title.includes('Perp') ? 'perp DEXes'
      : title.includes('Lending') || firstHeader === 'Lender' ? 'lenders'
      : title.includes('Launchpad') || firstHeader === 'Launchpad' ? 'launchpads'
      : firstHeader === 'Venue' && /prediction markets/i.test(content) ? 'venues'
      : firstHeader === 'Card' ? 'cards'
      : firstHeader === 'Provider' ? (title.includes('Ramp') ? 'ramps' : 'providers')
      : 'wallets';
    // Only the comparison table gets search and reordering; long legend tables stay plain.
    // A table heading a collapsed section stays inside it, as a plain table.
    if (collapseByPattern(2, title, '')) continue;
    if (!/comparison/i.test(title) && !(firstHeader === 'Venue' && /prediction markets/i.test(content))) continue;
    const mainTable = tableLines.join('\n').trim();

    if (wideTables) {
      const prose = before.slice(0, headingIndex >= 0 ? headingIndex : before.length).join('\n').trim();
      const lead = heading ? `${heading}\n\n` : '';
      const rest = lines.slice(end).join('\n').replace(/^\n+/, '');
      return {
        contentWithoutMainTable: `${prose ? `${prose}\n\n` : ''}${lead}<!-- TABLE_PLACEHOLDER -->\n\n${rest}`,
        mainTable,
        tableTitle,
      };
    }

    return {
      contentWithoutMainTable: [...before, '<!-- TABLE_PLACEHOLDER -->', ...lines.slice(end)].join('\n'),
      mainTable,
      tableTitle,
    };
  }

  return { contentWithoutMainTable: content, mainTable: null, tableTitle: null };
}

// productLinks: category pages only; article tables keep plain links (docs/AFFILIATE_LINKS.md).
function MarkdownContent({ content, className, enableTableSearch = false, productLinks = false, wideTables = false, collapsible }: { content: string; className?: string; enableTableSearch?: boolean; productLinks?: boolean; wideTables?: boolean; collapsible?: CollapsibleOptions }) {
  const { contentWithoutMainTable, mainTable, tableTitle } = useMemo(
    () => extractMainTable(content, enableTableSearch, wideTables),
    [content, enableTableSearch, wideTables]
  );

  const rehypePlugins: React.ComponentProps<typeof ReactMarkdown>['rehypePlugins'] = [
    rehypeRaw,
    rehypeSanitize,
    rehypeSlug,
    ...(collapsible ? [[rehypeCollapsible, collapsible] as [typeof rehypeCollapsible, CollapsibleOptions]] : []),
  ];

  const components = collapsible === DETAILS_PART ? detailsComponents : markdownComponents;

  if (mainTable) {
    const parts = contentWithoutMainTable.split('<!-- TABLE_PLACEHOLDER -->');

    return (
      <div className={cn('prose-wallet', className)}>
        {parts.map((part, index) => (
          <div key={index}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={rehypePlugins}
              components={components}
            >
              {part}
            </ReactMarkdown>
            {index === 0 && mainTable && (
              <SearchableTable tableContent={mainTable} title={tableTitle || undefined} productLinks={productLinks} wideTables={wideTables} />
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('prose-wallet', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={rehypePlugins}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

const AnchorMapContext = createContext<Map<string, string> | undefined>(undefined);

// First-column product links in comparison tables can carry an affiliate link (outbound-links.json).
function ProductCellAnchor({ href, children }: { href?: string; children?: React.ReactNode }) {
  if (!href || !/^https?:\/\//i.test(href)) return <MarkdownAnchor href={href}>{children}</MarkdownAnchor>;
  return (
    <ProductLink href={href} place="table" markdownTracking className="text-primary hover:underline">
      {children}
    </ProductLink>
  );
}

function MarkdownAnchor({ href, children }: { href?: string; children?: React.ReactNode }) {
  const anchors = useContext(AnchorMapContext);
  if (!href) return <span>{children}</span>;
  const link = resolveMarkdownLink(href, anchors);

  if (link.kind === 'hash') {
    return <a href={link.href}>{children}</a>;
  }
  if (link.kind === 'internal') {
    return <Link href={link.href}>{children}</Link>;
  }
  const isHttp = isExternalLink(link.href);
  const finalHref = isHttp ? addReferrerTracking(link.href) : link.href;
  return (
    <OutboundLink
      href={finalHref}
      trackLabel={typeof children === 'string' ? children : undefined}
      target={isHttp ? '_blank' : undefined}
      rel={isHttp ? 'noopener noreferrer' : undefined}
      title={isHttp ? getExternalLinkTitle(link.href) : undefined}
      className="text-primary hover:underline"
    >
      {children}
    </OutboundLink>
  );
}

// next/image throws on a non-finite size, so only a positive whole number counts.
function pixelSize(value: string | number | undefined): number | undefined {
  const size = Number(value);
  return Number.isSafeInteger(size) && size > 0 ? size : undefined;
}

// <picture><source srcset> is fetched too; apply the same-origin rule to every candidate.
function MarkdownSource({ src, srcSet }: React.ComponentProps<'source'>) {
  const safe = (value: string) => safeMarkdownImageSrc(value.trim().split(/\s+/)[0]) !== undefined;
  if (src && !safe(src)) return null;
  if (srcSet && !String(srcSet).split(',').every(safe)) return null;
  return <source src={src} srcSet={srcSet} />;
}

// Loose task lists wrap the checkbox in a paragraph, so look one level into <p> too.
function labelCheckbox(children: React.ReactNode, label: string): React.ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<{ children?: React.ReactNode }>(child)) return child;
    if (child.type === 'input') return cloneElement(child as React.ReactElement<{ 'aria-label'?: string }>, { 'aria-label': label });
    const tag = (child.props as { node?: { tagName?: string } }).node?.tagName ?? child.type;
    return tag === 'p' ? cloneElement(child, undefined, labelCheckbox(child.props.children, label)) : child;
  });
}

const markdownComponents = {
  img: ({ src, alt, title, width, height }: React.ComponentProps<'img'>) => {
    // Restrict to same-origin: only / or relative paths (blocks external URLs from markdown)
    const safeSrc = safeMarkdownImageSrc(src);
    if (!safeSrc) return null;
    // Same-origin PNGs under /articles/ have known dimensions (article-image-sizes.json),
    // so next/image can reserve space. Anything else gets a 16:9 placeholder box with auto height.
    const known = (articleImageSizes as Record<string, { width: number; height: number }>)[safeSrc];
    // An explicit size marks a small inline icon (chain logos in tables): keep it in the text line.
    const size = pixelSize(width) ?? pixelSize(height);
    if (size) {
      return (
        <Image
          src={safeSrc}
          alt={alt || title || ''}
          title={title}
          width={size}
          height={pixelSize(height) ?? size}
          unoptimized
          loading="lazy"
          className="inline-block max-w-full h-auto"
        />
      );
    }
    return (
      <Image
        src={safeSrc}
        alt={alt || 'Image'}
        title={title}
        width={known?.width ?? 1200}
        height={known?.height ?? 675}
        unoptimized
        loading="lazy"
        sizes="(min-width: 768px) 768px, 100vw"
        className="max-w-full h-auto rounded-lg"
      />
    );
  },
  source: MarkdownSource,
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="table-wrapper" role="region" aria-label="Table, scrollable" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
  a: MarkdownAnchor,
  pre: ({ children }: { children?: React.ReactNode }) => (
    <pre className="relative group">
      {children}
    </pre>
  ),
  del: ({ children }: { children?: React.ReactNode }) => (
    <del className="text-muted-foreground">{children}</del>
  ),
  li: ({ node, children, ...props }: React.ComponentProps<'li'> & { node?: Parameters<typeof hastText>[0] }) => {
    if (!props.className?.includes('task-list-item')) return <li {...props}>{children}</li>;
    const label = (node ? hastText(node) : '').trim() || 'Task item';
    return (
      <li {...props}>
        {labelCheckbox(children, label)}
      </li>
    );
  },
};

// Tables in the Details part get the comparison table's treatment of long text.
function hastText(node: { value?: string; children?: unknown[] }): string {
  return node.value ?? node.children?.map(child => hastText(child as typeof node)).join('') ?? '';
}
const detailsComponents = {
  ...markdownComponents,
  td: ({ node, children, ...props }: React.ComponentProps<'td'> & { node?: Parameters<typeof hastText>[0] }) => {
    const length = node ? hastText(node).length : 0;
    return (
      <td {...props}>
        {clampTableCell(children, length)}
      </td>
    );
  },
};

export function EnhancedMarkdownRenderer({
  content,
  className,
  showExpandableSections = true,
  skipFirstH1 = false,
  wideTables = false,
  detailsPart = false
}: EnhancedMarkdownRendererProps) {
  useRevealHash();

  // Strip the title H1 if requested (the page title replaces it). It may follow an HTML block (README),
  // but not another heading or a code fence.
  const processedContent = skipFirstH1
    ? content.replace(/^((?:(?!#|```|~~~)[^\n]*\n)*)#[ \t]+[^\n]+(?:\n+|$)/, '$1')
    : content;

  const isComparisonPage = wideTables || (processedContent.includes('Complete') &&
    (processedContent.includes('Comparison') || processedContent.includes('Hardware Wallet')));

  const anchorMap = buildAnchorMap(content);
  const escapedContent = escapeExcessTablePipes(processedContent);

  return (
    <AnchorMapContext.Provider value={anchorMap}>
      <MarkdownContent
        content={escapedContent}
        className={className}
        enableTableSearch={isComparisonPage && !detailsPart}
        productLinks={showExpandableSections}
        wideTables={wideTables}
        collapsible={showExpandableSections ? (detailsPart ? DETAILS_PART : BY_PATTERN) : undefined}
      />
    </AnchorMapContext.Provider>
  );
}
