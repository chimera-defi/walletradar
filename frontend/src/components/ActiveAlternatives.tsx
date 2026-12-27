import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { WalletData } from '@/types/wallets';
import type { WalletType } from '@/lib/wallet-data';

export function ActiveAlternatives({
  type,
  alternatives,
}: {
  type: WalletType;
  alternatives: WalletData[];
}) {
  if (alternatives.length === 0) return null;

  return (
    <section className="mt-8 rounded-xl border border-border bg-card p-4 sm:p-6" aria-labelledby="active-alternatives-heading">
      <h2 id="active-alternatives-heading" className="text-lg font-semibold mb-1">Active alternatives</h2>
      <p className="text-sm text-muted-foreground mb-4">
        This product is no longer active. Consider these active options in the same category, ranked by score.
      </p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {alternatives.map(item => (
          <li key={item.id} className="rounded-lg border border-border p-3">
            <Link
              href={`/wallets/${type}/${item.id}`}
              className="inline-flex items-center gap-1 font-medium text-foreground hover:text-primary hover:underline"
            >
              {item.name}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <p className="mt-1 text-xs text-muted-foreground">Score {item.score}/100</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
