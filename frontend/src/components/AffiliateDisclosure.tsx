import Link from 'next/link';
import { hasAffiliateLinks, resolveOutbound } from '@/lib/outbound';

/** Shown when `href` (one product link or several) includes a paid one; without `href`, for a whole list when any paid link is on. */
export function AffiliateDisclosure({ href }: { href?: string | (string | null)[] }) {
  const shown = href === undefined ? hasAffiliateLinks : [href].flat().some(url => typeof url === 'string' && resolveOutbound(url).sponsored);
  if (!shown) return null;
  return (
    <p className="col-span-full text-xs text-muted-foreground">
      Wallet Radar may earn a commission from links marked “paid link”, at no extra cost to you.{' '}
      <Link href="/docs/about/" className="underline">They never change a score, rank or inclusion.</Link>
    </p>
  );
}
