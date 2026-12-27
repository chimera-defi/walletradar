import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCardPairs } from '@/lib/card-comparisons';
import { getHardwarePairs } from '@/lib/hardware-comparisons';
import { brand } from '@/lib/brand';
import { generateBreadcrumbSchema, generateItemListSchema, serializeJsonLd } from '@/lib/seo';
import { FreshnessBadge } from '@/components/FreshnessBadge';
import { ProductLink } from '@/components/ProductLink';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [
    ...getCardPairs().map(({ slug }) => ({ slug })),
    ...getHardwarePairs().map(({ slug }) => ({ slug })),
  ];
}

function findCardPair(slug: string) {
  return getCardPairs().find(p => p.slug === slug);
}

function findHardwarePair(slug: string) {
  return getHardwarePairs().find(p => p.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cardPair = findCardPair(slug);
  if (cardPair) {
    const title = `${cardPair.a.name} vs ${cardPair.b.name}: Crypto Card Comparison`;
    const description = `Compare ${cardPair.a.name} and ${cardPair.b.name} on scores, fees, rewards and availability.`;
    const url = `${brand.baseUrl}/compare/${cardPair.slug}/`;
    const image = `${url}image.png`;
    return { title, description, alternates: { canonical: url }, openGraph: { type: 'website', siteName: brand.displayName, title, description, url, images: [{ url: image, width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image', title, description, images: [image] } };
  }
  const hardwarePair = findHardwarePair(slug);
  if (!hardwarePair) return {};
  const title = `${hardwarePair.a.name} vs ${hardwarePair.b.name}: Hardware Wallet Comparison`;
  const description = `Compare ${hardwarePair.a.name} and ${hardwarePair.b.name} on scores, security, open source, price and connectivity.`;
  const url = `${brand.baseUrl}/compare/${hardwarePair.slug}/`;
  const image = `${url}image.png`;
  return { title, description, alternates: { canonical: url }, openGraph: { type: 'website', siteName: brand.displayName, title, description, url, images: [{ url: image, width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image', title, description, images: [image] } };
}

export default async function ComparePage({ params }: Props) {
  const { slug } = await params;
  const cardPair = findCardPair(slug);
  if (cardPair) {
    const { a, b } = cardPair;
    const fields: [string, string | number, string | number][] = [
      ['Score', `${a.score}/100`, `${b.score}/100`], ['Type', a.cardType, b.cardType],
      ['Custody', a.custody, b.custody], ['Business support', a.businessSupport, b.businessSupport],
      ['Region', a.region, b.region], ['Cash back', a.cashBack, b.cashBack],
      ['Annual fee', a.annualFee, b.annualFee], ['FX fee', a.fxFee, b.fxFee],
      ['Rewards', a.rewards, b.rewards], ['Status', a.status, b.status], ['Best for', a.bestFor, b.bestFor],
    ];
    const breadcrumbSchema = generateBreadcrumbSchema([
      { label: 'Home', href: '/' },
      { label: 'Crypto Cards', href: '/docs/crypto-cards' },
      { label: `${a.name} vs ${b.name}`, href: `/compare/${cardPair.slug}` },
    ], brand.baseUrl);
    const itemListSchema = generateItemListSchema(`${a.name} vs ${b.name}`, [a, b].map(card => ({ name: card.name, href: `/wallets/cards/${card.id}` })), brand.baseUrl);
    return <main className="mx-auto max-w-5xl px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }} />
      <h1 className="text-3xl font-bold">{a.name} vs {b.name}</h1>
      <p className="mt-4 text-muted-foreground">Compare card data and scores from our <Link className="underline" href="/docs/crypto-cards/">crypto card table</Link>. Terms and availability can change; check the providers before deciding.</p>
      <div className="mt-8 overflow-x-auto"><table className="w-full text-left">
        <thead><tr><th className="border-b border-border p-3">Feature</th>{[a, b].map(card => <th className="border-b border-border p-3" key={card.id}><Link className="underline" href={`/wallets/cards/${card.id}/`}>{card.name}</Link></th>)}</tr></thead>
        <tbody>{fields.map(([label, left, right]) => <tr key={label}><th className="border-b border-border p-3">{label}</th><td className="border-b border-border p-3">{left}</td><td className="border-b border-border p-3">{right}</td></tr>)}</tbody>
      </table></div>
      <div className="mt-6"><h2 className="font-semibold">Last verified</h2>{[a, b].map(card => <p key={card.id} className="mt-2">{card.name}: <FreshnessBadge lastVerified={card.lastVerified} /></p>)}</div>
      <p className="mt-6">Sources: {[a, b].map((card, i) => <span key={card.id}>{i > 0 && ' · '}{card.providerUrl ? <ProductLink className="underline" href={card.providerUrl} place="compare">{card.name}</ProductLink> : card.name}</span>)}</p>
      <AffiliateDisclosure href={[a.providerUrl, b.providerUrl]} />
    </main>;
  }
  const hardwarePair = findHardwarePair(slug);
  if (!hardwarePair) notFound();
  const { a, b } = hardwarePair;
  const fields: [string, string | number, string | number][] = [
    ['Score', `${a.score}/100`, `${b.score}/100`], ['Activity', a.active, b.active],
    ['Recommendation', a.recommendation, b.recommendation],
    ['Secure element', a.secureElementType ?? (a.secureElement ? 'Yes' : 'No'), b.secureElementType ?? (b.secureElement ? 'Yes' : 'No')],
    ['Air-gap', a.airGap ? 'Yes' : 'No', b.airGap ? 'Yes' : 'No'],
    ['Open source', a.openSource, b.openSource], ['Display', a.display, b.display],
    ['Price', a.priceText, b.priceText], ['Connectivity', a.connectivity.join(', ') || 'Unknown', b.connectivity.join(', ') || 'Unknown'],
    ['Founded', a.foundedYear ?? 'Unknown', b.foundedYear ?? 'Unknown'],
    ['Funding', a.funding, b.funding],
  ];
  const breadcrumbSchema = generateBreadcrumbSchema([
    { label: 'Home', href: '/' },
    { label: 'Hardware Wallets', href: '/docs/hardware-wallets' },
    { label: `${a.name} vs ${b.name}`, href: `/compare/${hardwarePair.slug}` },
  ], brand.baseUrl);
  const itemListSchema = generateItemListSchema(`${a.name} vs ${b.name}`, [a, b].map(wallet => ({ name: wallet.name, href: `/wallets/hardware/${wallet.id}` })), brand.baseUrl);
  return <main className="mx-auto max-w-5xl px-4 py-12">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }} />
    <h1 className="text-3xl font-bold">{a.name} vs {b.name}</h1>
    <p className="mt-4 text-muted-foreground">Compare hardware wallet data and scores from our <Link className="underline" href="/docs/hardware-wallets/">hardware wallet table</Link>. Prices and firmware can change; check the vendors before deciding.</p>
    <div className="mt-8 overflow-x-auto"><table className="w-full text-left">
      <thead><tr><th className="border-b border-border p-3">Feature</th>{[a, b].map(wallet => <th className="border-b border-border p-3" key={wallet.id}><Link className="underline" href={`/wallets/hardware/${wallet.id}/`}>{wallet.name}</Link></th>)}</tr></thead>
      <tbody>{fields.map(([label, left, right]) => <tr key={label}><th className="border-b border-border p-3">{label}</th><td className="border-b border-border p-3">{left}</td><td className="border-b border-border p-3">{right}</td></tr>)}</tbody>
    </table></div>
    <p className="mt-6">Sources: {[a, b].map((wallet, i) => <span key={wallet.id}>{i > 0 && ' · '}{wallet.url ? <ProductLink className="underline" href={wallet.url} place="compare">{wallet.name}</ProductLink> : wallet.name}</span>)}</p>
    <AffiliateDisclosure href={[a.url, b.url]} />
  </main>;
}
