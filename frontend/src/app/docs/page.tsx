import type { Metadata } from 'next';
import { getAllDocuments } from '@/lib/markdown';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DocsContent } from './DocsContent';
import { brand, withBrand } from '@/lib/brand';
import { generateBreadcrumbSchema, generateItemListSchema, serializeJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Documentation',
  description: 'Comparison tables, guides and the scoring method for crypto wallets, cards, ramps and related products.',
  keywords: [
    'crypto product documentation',
    'wallet comparison guides',
    'hardware wallet reviews',
    'crypto card comparison',
    'ramp comparison',
    'developer crypto guide',
  ],
  openGraph: {
    title: withBrand('Documentation'),
    description: 'Comparison tables, guides and the scoring method for crypto wallets, cards, ramps and related products.',
    url: `${brand.baseUrl}/docs/`,
    type: 'website',
    locale: 'en_US',
    siteName: brand.displayName,
    images: [
      {
        url: `${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`,
        width: 1200,
        height: 630,
        alt: `${brand.displayName} Documentation`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: withBrand('Documentation'),
    description: 'Comparison tables, guides and the scoring method for crypto products.',
    creator: brand.twitterHandle,
    site: brand.twitterHandle,
    images: [`${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`],
  },
  alternates: {
    canonical: `${brand.baseUrl}/docs/`,
  },
};

export default function DocsPage() {
  const documents = getAllDocuments();

  const breadcrumbSchema = generateBreadcrumbSchema([
    { label: 'Home', href: '/' },
    { label: 'Docs', href: '/docs' },
  ], brand.baseUrl);
  const itemListSchema = generateItemListSchema('Documentation', documents.map((d) => ({ name: d.title, href: `/docs/${d.slug}` })), brand.baseUrl);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }}
      />
      <Breadcrumbs items={[{ label: 'Docs', href: '/docs' }]} />

      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">Documentation</h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Comparison tables, guides and the scoring method for wallets, cards, ramps and related crypto products.
          The method is published and the data links to its sources.
        </p>
      </header>

      <DocsContent documents={documents} />
    </div>
  );
}
