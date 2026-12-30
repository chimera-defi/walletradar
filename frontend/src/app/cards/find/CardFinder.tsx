'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { EARNINGS_CAVEAT } from '@/lib/card-economics';
import {
  CARD_FINDER_LIMITS,
  DEFAULT_CARD_FINDER_INPUT,
  findCards,
  formatEstimateRange,
  normalizeCardFinderInput,
  parseCardFinderParams,
  serializeCardFinderParams,
  type CardFinderInput,
  type FinderRegion,
  type RangeEstimate,
} from '@/lib/card-finder';
import type { CryptoCard } from '@/types/wallets';

function estimateNote(estimate: RangeEstimate): string {
  const notes: string[] = [];
  if (estimate.minRateUnstated) notes.push('low end assumes 0% rewards');
  if (estimate.oneOffExcluded) notes.push('excludes one-off fees');
  return notes.join('; ');
}

export function CardFinder({ cards }: { cards: CryptoCard[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const lastQueryRef = useRef<string | null>(null);
  const [region, setRegion] = useState<FinderRegion>(DEFAULT_CARD_FINDER_INPUT.region);
  const [spendText, setSpendText] = useState(String(DEFAULT_CARD_FINDER_INPUT.monthlySpend));
  const [foreignText, setForeignText] = useState(String(DEFAULT_CARD_FINDER_INPUT.foreignSharePct));

  const monthlySpend = Math.min(
    CARD_FINDER_LIMITS.monthlySpend.max,
    Math.max(CARD_FINDER_LIMITS.monthlySpend.min, Number(spendText) || 0),
  );
  const foreignSharePct = Math.min(
    CARD_FINDER_LIMITS.foreignSharePct.max,
    Math.max(CARD_FINDER_LIMITS.foreignSharePct.min, Number(foreignText) || 0),
  );

  const writeQuery = (next: CardFinderInput) => {
    const query = serializeCardFinderParams(next);
    lastQueryRef.current = query;
    if (query === searchParams.toString()) return;
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  useEffect(() => {
    const currentQuery = searchParams.toString();
    if (currentQuery === lastQueryRef.current) return;
    const parsed = parseCardFinderParams(searchParams);
    const normalized = normalizeCardFinderInput(parsed);
    const normalizedQuery = serializeCardFinderParams(normalized);
    setRegion(normalized.region);
    setSpendText(String(normalized.monthlySpend));
    setForeignText(String(normalized.foreignSharePct));
    lastQueryRef.current = normalizedQuery;
    if (currentQuery && currentQuery !== normalizedQuery) {
      router.replace(`${pathname}?${normalizedQuery}`, { scroll: false });
    }
  }, [searchParams, pathname, router]);

  const result = useMemo(
    () => findCards(cards, { region, monthlySpend, foreignSharePct }),
    [cards, region, monthlySpend, foreignSharePct],
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-4 rounded-lg border border-border bg-card p-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-foreground">Region</span>
          <select
            value={region}
            onChange={e => {
              const nextRegion = e.target.value as FinderRegion;
              setRegion(nextRegion);
              writeQuery({ region: nextRegion, monthlySpend, foreignSharePct });
            }}
            className="rounded-md border border-border bg-background px-3 py-2 text-foreground"
          >
            <option value="US">United States</option>
            <option value="EU">European Union</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-foreground">Monthly spend (USD)</span>
          <input
            type="number"
            min={0}
            max={1000000}
            step={100}
            value={spendText}
            onChange={e => {
              const nextText = e.target.value;
              setSpendText(nextText);
              const nextSpend = Math.min(
                CARD_FINDER_LIMITS.monthlySpend.max,
                Math.max(CARD_FINDER_LIMITS.monthlySpend.min, Number(nextText) || 0),
              );
              writeQuery({ region, monthlySpend: nextSpend, foreignSharePct });
              const rawSpend = Number(nextText);
              if (Number.isFinite(rawSpend) && (rawSpend < CARD_FINDER_LIMITS.monthlySpend.min || rawSpend > CARD_FINDER_LIMITS.monthlySpend.max)) {
                setSpendText(String(nextSpend));
              }
            }}
            className="w-40 rounded-md border border-border bg-background px-3 py-2 text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-foreground">Foreign-currency spend (%)</span>
          <input
            type="number"
            min={0}
            max={100}
            step={5}
            value={foreignText}
            onChange={e => {
              const nextText = e.target.value;
              setForeignText(nextText);
              const nextForeign = Math.min(
                CARD_FINDER_LIMITS.foreignSharePct.max,
                Math.max(CARD_FINDER_LIMITS.foreignSharePct.min, Number(nextText) || 0),
              );
              writeQuery({ region, monthlySpend, foreignSharePct: nextForeign });
              const rawForeign = Number(nextText);
              if (Number.isFinite(rawForeign) && (rawForeign < CARD_FINDER_LIMITS.foreignSharePct.min || rawForeign > CARD_FINDER_LIMITS.foreignSharePct.max)) {
                setForeignText(String(nextForeign));
              }
            }}
            className="w-40 rounded-md border border-border bg-background px-3 py-2 text-foreground"
          />
        </label>
      </div>

      <p className="text-sm text-muted-foreground">
        {result.ranked.length} cards with an estimate · {result.noEstimate.length} without · {result.excludedCount} unavailable in this region
      </p>

      {result.ranked.length > 0 && (
        <section aria-labelledby="ranked-heading">
          <h2 id="ranked-heading" className="mb-3 text-xl font-semibold text-foreground">Ranked by the low end of the estimate</h2>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="px-4 py-3 font-medium">Card</th>
                  <th className="px-4 py-3 font-medium">Est. net per year</th>
                  <th className="px-4 py-3 font-medium">Rewards terms</th>
                  <th className="px-4 py-3 font-medium">Fees</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {result.ranked.map(({ card, estimate, assumptions }) => {
                  const note = estimateNote(estimate);
                  return (
                    <tr key={card.id} className="align-top">
                      <td className="px-4 py-3">
                        <Link href={`/wallets/cards/${card.id}/`} className="font-medium text-primary hover:underline">
                          {card.name}
                        </Link>
                        <div className="text-xs text-muted-foreground">{card.region}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-foreground">{formatEstimateRange(estimate)}</div>
                        {note && <div className="text-xs text-muted-foreground">{note}</div>}
                      </td>
                      <td className="px-4 py-3">
                        <ul className="space-y-1 text-muted-foreground">
                          {assumptions.map(text => <li key={text}>{text}</li>)}
                        </ul>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <div>Annual: {card.annualFee}</div>
                        <div>FX: {card.fxFee}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{EARNINGS_CAVEAT}</p>
        </section>
      )}

      {result.noEstimate.length > 0 && (
        <section aria-labelledby="no-estimate-heading">
          <h2 id="no-estimate-heading" className="mb-3 text-xl font-semibold text-foreground">No estimate</h2>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {result.noEstimate.map(({ card, reason }) => (
              <li key={card.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 text-sm">
                <Link href={`/wallets/cards/${card.id}/`} className="font-medium text-primary hover:underline">
                  {card.name}
                </Link>
                <span className="text-muted-foreground">{reason}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
