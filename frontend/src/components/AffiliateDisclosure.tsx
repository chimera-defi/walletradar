import Link from 'next/link';

export function AffiliateDisclosure({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="col-span-full text-xs text-muted-foreground">
      Links marked “affiliate” may earn Wallet Radar a commission, at no extra cost to you.{' '}
      <Link href="/docs/about/" className="underline">They never change a score, rank or inclusion.</Link>
    </p>
  );
}
