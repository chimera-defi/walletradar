import Link from 'next/link';
import { hasAffiliateLinks, resolveOutbound } from '@/lib/outbound';

/** Shown for one product link (`href`), or for a whole list when any paid link is on. */
export function AffiliateDisclosure({ href }: { href?: string }) {
  if (href ? !resolveOutbound(href).sponsored : !hasAffiliateLinks) return null;
  return (
    <p className="col-span-full text-xs text-muted-foreground">
      Wallet Radar may earn a commission from links marked “paid link”, at no extra cost to you.{' '}
      <Link href="/docs/about/" className="underline">They never change a score, rank or inclusion.</Link>
    </p>
  );
}
