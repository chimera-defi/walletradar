import { Suspense } from 'react';
import type { Metadata } from 'next';
import { parseCryptoCards } from '@/lib/wallet-data';
import { brand, withBrand } from '@/lib/brand';
import { generateBreadcrumbSchema, serializeJsonLd } from '@/lib/seo';
import { CardFinder } from './CardFinder';

const title = 'Crypto Card Finder';
const description = 'Pick your region, monthly spend and foreign-currency share to rank crypto cards by estimated yearly value.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title: withBrand(title),
    description,
    url: `${brand.baseUrl}/cards/find/`,
    type: 'website',
    images: [
      {
        url: `${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: withBrand(title),
    description,
    creator: brand.twitterHandle,
    site: brand.twitterHandle,
    images: [`${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`],
  },
  alternates: {
    canonical: `${brand.baseUrl}/cards/find/`,
  },
};

export default function CardFinderPage() {
  const cards = parseCryptoCards();
  const breadcrumbSchema = generateBreadcrumbSchema([
    { label: 'Home', href: '/' },
    { label: 'Crypto Cards', href: '/docs/crypto-cards' },
    { label: title, href: '/cards/find' },
  ], brand.baseUrl);

  return (
    <div className="container mx-auto px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-foreground">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Loading card finder...</p>}>
        <CardFinder cards={cards} />
      </Suspense>
    </div>
  );
}
