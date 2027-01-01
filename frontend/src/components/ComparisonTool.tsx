'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Image from 'next/image';
import { X, Download, Share2, Check, Minus, AlertTriangle, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { Github } from './BrandIcons';
import { cn, getScoreColorClasses } from '@/lib/utils';
import { copyTextToClipboard } from '@/lib/clipboard';
import { ScoreBreakdownBar, getScoreBreakdownShortLabel } from '@/components/ScoreBreakdownBar';
import { CHAIN_ICONS } from '@/lib/chain-icons';
import { commonTooltips } from '@/lib/tooltip-content';
import { estimateEarnings, EARNINGS_CAVEAT, type EarningsEstimate } from '@/lib/card-economics';
import { FreshnessBadge } from '@/components/FreshnessBadge';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { ProductLink } from '@/components/ProductLink';
import { OutboundLink } from '@/components/OutboundLink';
import { hasRowDifferences } from '@/lib/compare-differences';
import type { CryptoCard, HardwareWallet, Ramp, ScoreBreakdownEntry, SoftwareWallet, SupportedChains, WalletData } from '@/types/wallets';

function ChainSupportDisplay({ chains }: { chains: SupportedChains }) {
  return (
    <div className="flex items-center gap-0.5 flex-wrap">
      {CHAIN_ICONS.map(({ key, src, alt }) => 
        chains[key] && (
          <Image
            key={key}
            src={src}
            alt={alt}
            width={14}
            height={14}
            className="inline-block"
            title={alt}
          />
        )
      )}
      {chains.other && (
        <span className="text-xs text-muted-foreground" title={commonTooltips.chains.other}>Other</span>
      )}
    </div>
  );
}

interface ComparisonToolProps {
  type: 'software' | 'hardware' | 'cards' | 'ramps';
  selectedWallets: WalletData[];
  allWallets: WalletData[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onAdd: (id: string) => void;
  onClose?: () => void;
}

type ScoreBreakdownRow = {
  key: string;
  label: string;
  values: (ScoreBreakdownEntry | null)[];
};

function buildScoreBreakdownRows(wallets: { scoreBreakdown: ScoreBreakdownEntry[] }[]): ScoreBreakdownRow[] {
  const order: string[] = [];
  const labels = new Map<string, string>();

  wallets.forEach((wallet) => {
    wallet.scoreBreakdown.forEach((entry) => {
      if (!labels.has(entry.key)) {
        labels.set(entry.key, entry.label);
        order.push(entry.key);
      }
    });
  });

  return order.map((key) => ({
    key,
    label: labels.get(key) || key,
    values: wallets.map((wallet) => wallet.scoreBreakdown.find((entry) => entry.key === key) || null),
  }));
}

function ScoreBreakdownValue({ entry }: { entry: ScoreBreakdownEntry | null }) {
  if (!entry || entry.max <= 0) {
    return <span className="text-muted-foreground">-</span>;
  }

  const pct = Math.max(0, Math.min(100, Math.round((entry.score / entry.max) * 100)));
  const fillClass = pct >= 80 ? 'bg-green-500' : pct >= 60 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="mx-auto w-full max-w-[120px] space-y-1" title={`${entry.label}: ${entry.score}/${entry.max}${entry.note ? `\n${entry.note}` : ''}`}>
      <div className="text-xs font-medium">
        {entry.score}/{entry.max}
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div className={`h-full ${fillClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function ScoreBreakdownLegendRow({
  breakdown,
  valueColSpan,
}: {
  breakdown: ScoreBreakdownEntry[];
  valueColSpan: number;
}) {
  if (breakdown.length === 0) return null;
  const legendBreakdown = breakdown.map((entry) => ({
    ...entry,
    score: entry.max,
    note: '',
  }));

  return (
    <tr className="border-b border-border/60 bg-muted/20">
      <td className="sticky left-0 z-10 border-r border-border bg-muted/20 py-2 px-4 text-xs font-medium text-muted-foreground">
        Category Weights
      </td>
      <td className="py-2 px-4" colSpan={valueColSpan}>
        <ScoreBreakdownBar
          breakdown={legendBreakdown}
          showLegend
          className="max-w-3xl"
          barClassName="h-1.5"
        />
      </td>
    </tr>
  );
}

function buildScoreDeltaVsNext(values: { score: number; name: string }[]) {
  return values.map((wallet, index) => {
    const next = values[index + 1];
    if (!next) {
      return <span key={`delta-${wallet.name}`} className="text-muted-foreground">—</span>;
    }

    const delta = wallet.score - next.score;
    const tone = delta > 0 ? 'text-green-700 dark:text-green-400' : delta < 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground';
    const prefix = delta > 0 ? '+' : '';

    return (
      <span key={`delta-${wallet.name}`} className={cn('font-semibold', tone)}>
        {prefix}{delta}
      </span>
    );
  });
}

function ComparisonRow({
  label,
  values,
  highlight = false,
  isBoolean = false,
}: {
  label: string;
  values: (string | number | boolean | null | undefined | React.ReactNode)[];
  highlight?: boolean;
  isBoolean?: boolean;
}) {
  const numericValues = values.map(v =>
    typeof v === 'number' ? v : typeof v === 'boolean' ? (v ? 1 : 0) : null
  );
  const rankedValues = numericValues.filter((v): v is number => v !== null);
  const maxValue = rankedValues.length ? Math.max(...rankedValues) : null;
  const minValue = rankedValues.length ? Math.min(...rankedValues) : null;
  const hasBest = maxValue !== null && minValue !== null && maxValue > minValue && maxValue > 0;
  const hasWorst = minValue !== null && maxValue !== null && minValue < maxValue;

  return (
    <tr className={cn('border-b border-border', highlight && 'bg-muted/30')}>
      <td
        className={cn(
          'sticky left-0 z-10 border-r border-border py-3 px-4 font-medium text-sm text-muted-foreground whitespace-nowrap',
          highlight ? 'bg-muted/30' : 'bg-background'
        )}
      >
        {label}
      </td>
      {values.map((value, idx) => {
        const isMax = hasBest && numericValues[idx] === maxValue;
        const isMin = hasWorst && numericValues[idx] === minValue;

        return (
          <td
            key={idx}
            className={cn(
              'py-3 px-4 text-center',
              isMax && 'bg-green-100 dark:bg-green-900/40 font-medium',
              isMin && 'bg-red-100 dark:bg-red-900/30'
            )}
          >
            {isBoolean ? (
              value === true ? (
                <Check className="h-5 w-5 text-green-600 mx-auto" />
              ) : value === false ? (
                <X className="h-5 w-5 text-red-600 dark:text-red-400 mx-auto" />
              ) : (
                <Minus className="h-5 w-5 text-muted-foreground mx-auto" />
              )
            ) : typeof value === 'number' ? (
              <div>
                <span className={cn('font-semibold', isMax && 'text-green-700 dark:text-green-400', isMin && 'text-red-600 dark:text-red-400')}>
                  {value}
                </span>
                {isMax && <span className="block text-[10px] uppercase tracking-wide text-green-700 dark:text-green-400">★ Best</span>}
                {isMin && <span className="block text-[10px] uppercase tracking-wide text-red-600">Worst</span>}
              </div>
            ) : value === 'full' || value === 'open' || value === 'recommended' || value === 'active' ? (
              <span className="inline-flex items-center gap-1 text-green-700 dark:text-green-400">
                <Check className="h-4 w-4" />
                {value}
              </span>
            ) : value === 'partial' || value === 'situational' || value === 'slow' ? (
              <span className="inline-flex items-center gap-1 text-yellow-700 dark:text-yellow-400">
                <AlertTriangle className="h-4 w-4" />
                {value}
              </span>
            ) : value === 'avoid' || value === 'closed' || value === 'none' || value === 'inactive' ? (
              <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                <X className="h-4 w-4" />
                {value}
              </span>
            ) : React.isValidElement(value) ? (
              value
            ) : value ? (
              <span>{String(value)}</span>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </td>
        );
      })}
    </tr>
  );
}

function SectionHeader({
  title,
  isOpen,
  onToggle,
  colSpan,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  colSpan: number;
}) {
  return (
    <tr className="bg-muted/50">
      <td colSpan={colSpan} className="py-2 px-4">
        <button
          onClick={onToggle}
          className="flex items-center gap-2 font-semibold text-sm w-full"
        >
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          {title}
        </button>
      </td>
    </tr>
  );
}

interface BaseItem {
  id: string;
  name: string;
  score: number;
  scoreBreakdown: ScoreBreakdownEntry[];
}

type SectionMap = Record<string, boolean>;
type RowValue = string | number | boolean | null | undefined | React.ReactNode;

interface ComparisonRowSpec<T> {
  label: string;
  values: (items: T[]) => RowValue[];
  highlight?: boolean;
  isBoolean?: boolean;
}

interface ComparisonSectionSpec<T> {
  key: string;
  title: string;
  rows: ComparisonRowSpec<T>[];
  footer?: (colSpan: number) => React.ReactNode;
}

interface ComparisonTableScaffoldProps<T extends BaseItem> {
  items: T[];
  onRemove: (id: string) => void;
  sections: ComparisonSectionSpec<T>[];
  breakdownPrefix: string;
  renderItemName?: (item: T) => React.ReactNode;
  showDifferences?: boolean;
}

function ComparisonTableScaffold<T extends BaseItem>({
  items,
  onRemove,
  sections: sectionSpecs,
  breakdownPrefix,
  renderItemName,
  showDifferences = false,
}: ComparisonTableScaffoldProps<T>) {
  const [sections, setSections] = useState<SectionMap>(() =>
    Object.fromEntries([...sectionSpecs.map(s => s.key), 'breakdown'].map(k => [k, true]))
  );

  const toggle = (section: string) => {
    setSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const colSpan = items.length + 1;
  const breakdownRows = useMemo(() => buildScoreBreakdownRows(items), [items]);
  const filtering = showDifferences && items.length >= 2;
  const visibleSections = useMemo(() => {
    if (!filtering) return sectionSpecs;
    return sectionSpecs
      .map(spec => ({ ...spec, rows: spec.rows.filter(row => hasRowDifferences(row.values(items))) }))
      .filter(spec => spec.rows.length > 0);
  }, [filtering, sectionSpecs, items]);
  const breakdownDisplayRows = useMemo(
    () => breakdownRows.map(row => ({
      row,
      values: row.values.map((entry, idx) => (
        <ScoreBreakdownValue
          key={`${breakdownPrefix}-breakdown-${row.key}-${items[idx]?.id || idx}`}
          entry={entry}
        />
      )),
    })),
    [breakdownRows, breakdownPrefix, items]
  );
  const visibleBreakdownRows = filtering
    ? breakdownDisplayRows.filter(row => hasRowDifferences(row.values))
    : breakdownDisplayRows;
  const showBreakdownSection = !filtering || visibleBreakdownRows.length > 0;

  return (
    <table className="w-full">
      <thead>
        <tr className="border-b border-border bg-background">
          <th className="sticky left-0 top-0 z-20 bg-background border-r border-border py-4 px-4 text-left w-48">Feature</th>
          {items.map(item => (
            <th
              key={item.id}
              data-compare-column
              tabIndex={0}
              className="sticky top-0 z-10 bg-background py-4 px-4 text-center min-w-[140px] outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  {renderItemName ? renderItemName(item) : <span className="font-bold">{item.name}</span>}
                  <button
                    onClick={() => onRemove(item.id)}
                    className="p-1 hover:bg-muted rounded-sm"
                    title="Remove from comparison"
                    aria-label={`Remove ${item.name} from comparison`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div
                  className={cn(
                    'w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg',
                    getScoreColorClasses(item.score)
                  )}
                >
                  {item.score}
                </div>
              </div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {visibleSections.map(section => {
          const isOpen = sections[section.key];
          return (
            <React.Fragment key={section.key}>
              <SectionHeader title={section.title} isOpen={isOpen} onToggle={() => toggle(section.key)} colSpan={colSpan} />
              {isOpen && (
                <>
                  {section.rows.map(row => (
                    <ComparisonRow
                      key={row.label}
                      label={row.label}
                      values={row.values(items)}
                      highlight={row.highlight}
                      isBoolean={row.isBoolean}
                    />
                  ))}
                  {section.footer?.(colSpan)}
                </>
              )}
            </React.Fragment>
          );
        })}
        {showBreakdownSection && (
          <SectionHeader
            title="Score Breakdown"
            isOpen={sections.breakdown}
            onToggle={() => toggle('breakdown')}
            colSpan={colSpan}
          />
        )}
        {showBreakdownSection && sections.breakdown && (
          <ScoreBreakdownLegendRow breakdown={items[0]?.scoreBreakdown ?? []} valueColSpan={items.length} />
        )}
        {showBreakdownSection && sections.breakdown && visibleBreakdownRows.map(({ row, values }) => (
          <ComparisonRow
            key={`${breakdownPrefix}-breakdown-${row.key}`}
            label={getScoreBreakdownShortLabel(row.label)}
            values={values}
          />
        ))}
      </tbody>
    </table>
  );
}

function githubValue(item: { id: string; github: string | null }) {
  return item.github ? (
    <OutboundLink key={item.id} href={item.github} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
      <Github className="h-4 w-4" />View
    </OutboundLink>
  ) : 'Private';
}

function websiteValue(item: { id: string; url: string | null }) {
  return item.url ? (
    <ProductLink key={item.id} href={item.url} place="compare" className="text-primary hover:underline inline-flex items-center gap-1">
      <ExternalLink className="h-4 w-4" />Visit
    </ProductLink>
  ) : '-';
}

const section = <T,>(
  key: string,
  title: string,
  rows: ComparisonRowSpec<T>[],
  footer?: (colSpan: number) => React.ReactNode
): ComparisonSectionSpec<T> => ({ key, title, rows, footer });

type ComparisonProps<T> = { items: T[]; onRemove: (id: string) => void; showDifferences?: boolean };

const SOFTWARE_SECTIONS: ComparisonSectionSpec<SoftwareWallet>[] = [
  section<SoftwareWallet>('general', 'General', [
    { label: 'Score Delta (vs next)', values: items => buildScoreDeltaVsNext(items) },
    { label: 'Score', values: items => items.map(w => w.score), highlight: true },
    { label: 'Recommendation', values: items => items.map(w => w.recommendation) },
    { label: 'Best For', values: items => items.map(w => w.bestFor) },
    { label: 'Chain Support', values: items => items.map(w => <ChainSupportDisplay key={w.id} chains={w.chains} />) },
    { label: 'Mobile App', values: items => items.map(w => w.devices.mobile), isBoolean: true },
    { label: 'Browser Extension', values: items => items.map(w => w.devices.browser), isBoolean: true },
    { label: 'Desktop App', values: items => items.map(w => w.devices.desktop), isBoolean: true },
  ]),
  section<SoftwareWallet>('security', 'Security & Trust', [
    { label: 'License', values: items => items.map(w => w.licenseType) },
    { label: 'Open Source', values: items => items.map(w => w.license) },
    { label: 'Security Audits', values: items => items.map(w => w.audits) },
    { label: 'Funding', values: items => items.map(w => `${w.funding} (${w.fundingSource})`) },
    { label: 'Tx Simulation', values: items => items.map(w => w.txSimulation), isBoolean: true },
    { label: 'Scam Alerts', values: items => items.map(w => w.scamAlerts) },
  ]),
  section<SoftwareWallet>('features', 'Features', [
    { label: 'Custom RPC', values: items => items.map(w => w.rpc) },
    { label: 'Testnet Support', values: items => items.map(w => w.testnets), isBoolean: true },
    { label: 'Account Types', values: items => items.map(w => w.accountTypes.join(', ')) },
    { label: 'ENS/Naming', values: items => items.map(w => w.ensNaming) },
    { label: 'Hardware Wallet Support', values: items => items.map(w => w.hardwareSupport), isBoolean: true },
  ]),
  section<SoftwareWallet>('development', 'Development Activity', [
    { label: 'Activity Status', values: items => items.map(w => w.active) },
    { label: 'Releases/Month', values: items => items.map(w => w.releasesPerMonth) },
    { label: 'GitHub', values: items => items.map(githubValue) },
  ]),
];

function SoftwareWalletComparison({ items, onRemove, showDifferences }: ComparisonProps<SoftwareWallet>) {
  return <ComparisonTableScaffold items={items} onRemove={onRemove} sections={SOFTWARE_SECTIONS} breakdownPrefix="software" showDifferences={showDifferences} />;
}

const HARDWARE_SECTIONS: ComparisonSectionSpec<HardwareWallet>[] = [
  section<HardwareWallet>('general', 'General', [
    { label: 'Score Delta (vs next)', values: items => buildScoreDeltaVsNext(items) },
    { label: 'Score', values: items => items.map(w => w.score), highlight: true },
    { label: 'Recommendation', values: items => items.map(w => w.recommendation) },
    { label: 'Price', values: items => items.map(w => w.priceText) },
    { label: 'Display', values: items => items.map(w => w.display) },
    { label: 'Connectivity', values: items => items.map(w => w.connectivity.join(', ')) },
  ]),
  section<HardwareWallet>('security', 'Security', [
    { label: 'Air-Gapped', values: items => items.map(w => w.airGap), isBoolean: true },
    { label: 'Secure Element', values: items => items.map(w => w.secureElement), isBoolean: true },
    { label: 'SE Type', values: items => items.map(w => w.secureElementType || '-') },
    { label: 'Open Source', values: items => items.map(w => w.openSource) },
  ]),
  section<HardwareWallet>('features', 'Development', [
    { label: 'Activity Status', values: items => items.map(w => w.active) },
    { label: 'GitHub', values: items => items.map(githubValue) },
    { label: 'Website', values: items => items.map(websiteValue) },
  ]),
];

function HardwareWalletComparison({ items, onRemove, showDifferences }: ComparisonProps<HardwareWallet>) {
  return <ComparisonTableScaffold items={items} onRemove={onRemove} sections={HARDWARE_SECTIONS} breakdownPrefix="hardware" showDifferences={showDifferences} />;
}

function formatEstimate(e: EarningsEstimate): string {
  if (e.kind === 'none') return `No estimate (${e.reason})`;
  if (e.kind === 'uncomputable') return `Not computable: ${e.reason}`;
  const usd = (n: number) => `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US')}`;
  const range = e.best === e.conservative ? usd(e.best) : `${usd(e.conservative)} to ${usd(e.best)}`;
  return range + (e.minRateUnstated ? ' (min assumes 0% rewards)' : '') + (e.oneOffExcluded ? ' + excl. one-off fees' : '');
}

function cardSections(monthlySpend: number, foreignSharePct: number): ComparisonSectionSpec<CryptoCard>[] {
  return [
    section<CryptoCard>('general', 'General', [
      { label: 'Score Delta (vs next)', values: items => buildScoreDeltaVsNext(items) },
      { label: 'Score', values: items => items.map(c => c.score), highlight: true },
      { label: 'Card Type', values: items => items.map(c => c.cardType) },
      { label: 'Custody', values: items => items.map(c => c.custody) },
      { label: 'Region', values: items => items.map(c => c.region) },
      { label: 'Business Support', values: items => items.map(c => c.businessSupport === 'yes'), isBoolean: true },
      { label: 'Status', values: items => items.map(c => c.status) },
      { label: 'Last verified', values: items => items.map(c => <FreshnessBadge key={c.id} lastVerified={c.lastVerified} />) },
    ]),
    section<CryptoCard>('rewards', 'Rewards', [
      { label: 'Cashback', values: items => items.map(c => c.cashBack) },
      { label: 'Max Cashback %', values: items => items.map(c => c.cashBackMax), highlight: true },
      { label: 'Reward Token', values: items => items.map(c => c.rewards) },
      { label: 'Best For', values: items => items.map(c => c.bestFor) },
      {
        label: 'Est. net per year (USD)',
        values: items => items.map(c => formatEstimate(estimateEarnings(c, { monthlySpend, foreignSharePct }))),
        highlight: true,
      },
    ], colSpan => (
      <tr><td colSpan={colSpan} className="px-4 py-2 text-xs text-muted-foreground">{EARNINGS_CAVEAT}</td></tr>
    )),
    section<CryptoCard>('fees', 'Fees', [
      { label: 'Annual Fee', values: items => items.map(c => c.annualFee) },
      { label: 'FX Fee', values: items => items.map(c => c.fxFee) },
      {
        label: 'Apply',
        values: items => items.map(c => {
          // Closed signups never show Apply; the link, if any, is the migration notice.
          const closed = c.applicationStatus === 'closed';
          const href = closed ? c.noticeUrl : c.providerUrl;
          return href ? (
            <ProductLink key={c.id} href={href} place="compare" className="text-primary hover:underline inline-flex items-center gap-1">
              <ExternalLink className="h-4 w-4" />{closed ? (c.noticeLabel ?? 'Migration notice') : 'Apply'}
            </ProductLink>
          ) : '-';
        }),
      },
    ]),
  ];
}

function CryptoCardComparison({ items, onRemove, showDifferences }: ComparisonProps<CryptoCard>) {
  const [spendText, setSpendText] = useState('1000');
  const [foreignText, setForeignText] = useState('20');
  const monthlySpend = Math.min(1000000, Math.max(0, Number(spendText) || 0));
  const foreignSharePct = Math.min(100, Math.max(0, Number(foreignText) || 0));
  return (
    <>
      <div className="flex flex-wrap items-end gap-4 mb-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-muted-foreground">Monthly spend (USD)</span>
          <input
            type="number" min={0} max={1000000} step={100} value={spendText}
            onChange={e => setSpendText(e.target.value)}
            className="w-32 rounded-md border border-border bg-card px-2 py-1 text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-muted-foreground" title="Share of spend in a currency other than the card's own settlement currency. It describes currency, not geography.">Non-settlement-currency spend (%)</span>
          <input
            type="number" min={0} max={100} step={5} value={foreignText}
            onChange={e => setForeignText(e.target.value)}
            className="w-24 rounded-md border border-border bg-card px-2 py-1 text-foreground"
          />
        </label>
      </div>
      <ComparisonTableScaffold
        items={items}
        onRemove={onRemove}
        sections={cardSections(monthlySpend, foreignSharePct)}
        breakdownPrefix="cards"
        showDifferences={showDifferences}
      />
    </>
  );
}

const RAMP_SECTIONS: ComparisonSectionSpec<Ramp>[] = [
  section<Ramp>('general', 'General', [
    { label: 'Score Delta (vs next)', values: items => buildScoreDeltaVsNext(items) },
    { label: 'Score', values: items => items.map(r => r.score), highlight: true },
    { label: 'Recommendation', values: items => items.map(r => r.recommendation) },
    { label: 'Type', values: items => items.map(r => r.rampType) },
    { label: 'On-Ramp', values: items => items.map(r => r.onRamp), isBoolean: true },
    { label: 'Off-Ramp', values: items => items.map(r => r.offRamp), isBoolean: true },
    { label: 'Coverage', values: items => items.map(r => r.coverage) },
    { label: 'Founded', values: items => items.map(r => r.foundedYear ?? '-') },
    { label: 'Funding', values: items => items.map(r => `${r.funding} (${r.fundingSource})`) },
    { label: 'Best For', values: items => items.map(r => r.bestFor) },
  ]),
  section<Ramp>('features', 'Features', [
    { label: 'Dev UX', values: items => items.map(r => r.devUx) },
    { label: 'Status', values: items => items.map(r => r.status) },
  ]),
  section<Ramp>('fees', 'Fees', [
    { label: 'Fee Model', values: items => items.map(r => r.feeModel) },
    { label: 'Min Fee', values: items => items.map(r => r.minFee) },
  ]),
  section<Ramp>('links', 'Links', [
    { label: 'Website', values: items => items.map(websiteValue) },
  ]),
];

function RampComparison({ items, onRemove, showDifferences }: ComparisonProps<Ramp>) {
  return (
    <ComparisonTableScaffold
      items={items}
      onRemove={onRemove}
      sections={RAMP_SECTIONS}
      breakdownPrefix="ramps"
      showDifferences={showDifferences}
      renderItemName={(item) =>
        item.url ? (
          <ProductLink href={item.url} place="compare" className="font-bold text-foreground hover:text-primary hover:underline">
            {item.name}
          </ProductLink>
        ) : (
          <span className="font-bold">{item.name}</span>
        )
      }
    />
  );
}

function toCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^\s*[=+\-@]/.test(str)) str = `'${str}`;
  if (!/[",\r\n]/.test(str)) return str;
  return `"${str.replaceAll('"', '""')}"`;
}

/** Keep one column per product: duplicate selected ids would render duplicate comparison columns. */
export function uniqueWalletsById<T extends { id: string }>(wallets: T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const wallet of wallets) {
    if (seen.has(wallet.id)) continue;
    seen.add(wallet.id);
    unique.push(wallet);
  }
  return unique;
}

export function generateComparisonCsv(wallets: WalletData[], type: ComparisonToolProps['type']): string {
  let rows: string[][] = [];

  if (type === 'software') {
    const typed = wallets as SoftwareWallet[];
    rows = [
      ['Name', 'Score', 'Recommendation', 'Best For', 'Mobile', 'Browser', 'Desktop', 'License', 'Audits', 'Funding', 'Activity'],
      ...typed.map((wallet) => [
        wallet.name,
        wallet.score,
        wallet.recommendation,
        wallet.bestFor,
        wallet.devices.mobile ? 'yes' : 'no',
        wallet.devices.browser ? 'yes' : 'no',
        wallet.devices.desktop ? 'yes' : 'no',
        wallet.licenseType,
        wallet.audits,
        `${wallet.funding} (${wallet.fundingSource})`,
        wallet.active,
      ].map(String)),
    ];
  }

  if (type === 'hardware') {
    const typed = wallets as HardwareWallet[];
    rows = [
      ['Name', 'Score', 'Recommendation', 'Price', 'Display', 'Connectivity', 'AirGap', 'SecureElement', 'OpenSource', 'Activity'],
      ...typed.map((wallet) => [
        wallet.name,
        wallet.score,
        wallet.recommendation,
        wallet.priceText,
        wallet.display,
        wallet.connectivity.join(' / '),
        wallet.airGap ? 'yes' : 'no',
        wallet.secureElement ? 'yes' : 'no',
        wallet.openSource,
        wallet.active,
      ].map(String)),
    ];
  }

  if (type === 'cards') {
    const typed = wallets as CryptoCard[];
    rows = [
      ['Name', 'Score', 'CardType', 'Custody', 'Region', 'Cashback', 'AnnualFee', 'FXFee', 'Status', 'BusinessSupport', 'LastVerified'],
      ...typed.map((card) => [
        card.name,
        card.score,
        card.cardType,
        card.custody,
        card.region,
        card.cashBack,
        card.annualFee,
        card.fxFee,
        card.status,
        card.businessSupport,
        card.lastVerified ?? '',
      ].map(String)),
    ];
  }

  if (type === 'ramps') {
    const typed = wallets as Ramp[];
    rows = [
      ['Name', 'Score', 'Recommendation', 'Type', 'OnRamp', 'OffRamp', 'Coverage', 'FeeModel', 'MinFee', 'DevUX', 'Status'],
      ...typed.map((ramp) => [
        ramp.name,
        ramp.score,
        ramp.recommendation,
        ramp.rampType,
        ramp.onRamp ? 'yes' : 'no',
        ramp.offRamp ? 'yes' : 'no',
        ramp.coverage,
        ramp.feeModel,
        ramp.minFee,
        ramp.devUx,
        ramp.status,
      ].map(String)),
    ];
  }

  return rows.map((row) => row.map(toCsvCell).join(',')).join('\n');
}

const PRODUCT_NOUNS: Record<ComparisonToolProps['type'], { one: string; many: string }> = {
  software: { one: 'wallet', many: 'wallets' },
  hardware: { one: 'wallet', many: 'wallets' },
  cards: { one: 'card', many: 'cards' },
  ramps: { one: 'ramp', many: 'ramps' },
};

export function ComparisonTool({
  type,
  selectedWallets,
  allWallets,
  onRemove,
  onClear,
  onAdd,
  onClose,
}: ComparisonToolProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDifferences, setShowDifferences] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const comparisonContainerRef = useRef<HTMLDivElement | null>(null);

  const noun = PRODUCT_NOUNS[type];
  const selectedIds = selectedWallets.map(w => w.id);
  const availableWallets = allWallets.filter(w => !selectedIds.includes(w.id));
  // Duplicate selected ids (hand-edited compare URLs) must not render duplicate columns.
  const uniqueSelected = useMemo(() => uniqueWalletsById(selectedWallets), [selectedWallets]);

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const timer = setTimeout(() => setCopyStatus('idle'), 2500);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  const handleExport = () => {
    const csv = generateComparisonCsv(uniqueSelected, type);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wallet-comparison-${type}-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyLink = async () => {
    const link = window.location.href;
    try {
      const copied = await copyTextToClipboard(link);
      if (!copied) throw new Error('Copy command failed');
      setCopyStatus('success');
    } catch {
      setCopyStatus('error');
    }
  };

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      if (showAddModal) {
        setShowAddModal(false);
      } else {
        onClose?.();
      }
      return;
    }

    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

    const columns = comparisonContainerRef.current?.querySelectorAll<HTMLElement>('[data-compare-column]');
    if (!columns || columns.length === 0) return;

    const ordered = Array.from(columns);
    const focused = document.activeElement as HTMLElement | null;
    const currentIndex = ordered.findIndex((col) => col === focused);
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = currentIndex === -1
      ? (direction === 1 ? 0 : ordered.length - 1)
      : (currentIndex + direction + ordered.length) % ordered.length;

    ordered[nextIndex]?.focus();
    event.preventDefault();
  }, [onClose, showAddModal]);

  if (uniqueSelected.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-border rounded-lg">
        <p className="text-lg text-muted-foreground mb-2">
          No {noun.many} selected for comparison
        </p>
        <p className="text-sm text-muted-foreground">
          Click the + button on any {noun.one} to add it to the comparison
        </p>
      </div>
    );
  }

  return (
    <div ref={comparisonContainerRef} tabIndex={0} onKeyDown={handleKeyDown} className="space-y-4 outline-hidden">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Comparing {uniqueSelected.length} {noun.many}
          </span>
          <label className={cn('inline-flex items-center gap-2 text-sm', uniqueSelected.length < 2 && 'opacity-50')}>
            <input
              type="checkbox"
              checked={uniqueSelected.length >= 2 && showDifferences}
              disabled={uniqueSelected.length < 2}
              onChange={event => setShowDifferences(event.target.checked)}
              className="h-4 w-4"
            />
            <span>Only show differences</span>
          </label>
          {uniqueSelected.length < 4 && availableWallets.length > 0 && (
            <button
              onClick={() => setShowAddModal(true)}
              className="text-sm text-primary hover:underline"
            >
              + Add more
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <button
            onClick={handleExport}
            className="shrink-0 inline-flex items-center gap-2 px-2.5 py-1.5 text-xs sm:text-sm border border-border rounded-lg hover:bg-muted transition-colors sm:px-3"
          >
            <Download className="h-4 w-4" />
            <span className="sm:hidden">Export</span>
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={handleCopyLink}
            className="shrink-0 inline-flex items-center gap-2 px-2.5 py-1.5 text-xs sm:text-sm border border-border rounded-lg hover:bg-muted transition-colors sm:px-3"
          >
            <Share2 className="h-4 w-4" />
            <span className="sm:hidden">Copy link</span>
            <span className="hidden sm:inline">Copy comparison link</span>
          </button>
          {copyStatus === 'success' && (
            <span className="basis-full text-xs sm:text-sm text-green-700 dark:text-green-400 animate-fade-in">
              ✓ Link copied
            </span>
          )}
          {copyStatus === 'error' && (
            <span className="basis-full text-xs sm:text-sm text-red-600 dark:text-red-400 animate-fade-in">
              Copy failed, copy URL manually
            </span>
          )}
          <button
            onClick={onClear}
            className="shrink-0 inline-flex items-center gap-2 px-2.5 py-1.5 text-xs sm:text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors sm:px-3"
          >
            <X className="h-4 w-4" />
            <span className="sm:hidden">Clear</span>
            <span className="hidden sm:inline">Clear All</span>
          </button>
        </div>
      </div>

      {type !== 'software' && <AffiliateDisclosure />}
      <p className="text-xs text-muted-foreground sm:hidden">
        Swipe horizontally to compare all columns.
      </p>
      <div className="max-h-[70vh] overflow-x-auto overflow-y-auto overscroll-contain [WebkitOverflowScrolling:touch] border border-border rounded-lg sm:max-h-none sm:overflow-visible">
        {type === 'software' && (
          <SoftwareWalletComparison
            items={uniqueSelected as SoftwareWallet[]}
            onRemove={onRemove}
            showDifferences={showDifferences}
          />
        )}
        {type === 'hardware' && (
          <HardwareWalletComparison
            items={uniqueSelected as HardwareWallet[]}
            onRemove={onRemove}
            showDifferences={showDifferences}
          />
        )}
        {type === 'cards' && (
          <CryptoCardComparison
            items={uniqueSelected as CryptoCard[]}
            onRemove={onRemove}
            showDifferences={showDifferences}
          />
        )}
        {type === 'ramps' && (
          <RampComparison
            items={uniqueSelected as Ramp[]}
            onRemove={onRemove}
            showDifferences={showDifferences}
          />
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background border border-border rounded-lg p-6 max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Add to Comparison</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-muted rounded-sm"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2">
              {availableWallets.map(wallet => (
                <button
                  key={wallet.id}
                  onClick={() => {
                    onAdd(wallet.id);
                    if (uniqueSelected.length >= 3) {
                      setShowAddModal(false);
                    }
                  }}
                  className="w-full flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                        getScoreColorClasses(wallet.score)
                      )}
                    >
                      {wallet.score}
                    </div>
                    <span className="font-medium">{wallet.name}</span>
                  </div>
                  <Check className="h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
