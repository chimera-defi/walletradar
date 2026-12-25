import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { extractDefinedTerms, getGlossaryDocument } from '@/lib/markdown';
import { EnhancedMarkdownRenderer } from '@/components/EnhancedMarkdownRenderer';
import { optimizeMetaDescription, generateBreadcrumbSchema, serializeJsonLd } from '@/lib/seo';
import { brand, withBrand } from '@/lib/brand';

const glossaryDescription = `Definitions of key wallet and crypto terms used across ${brand.displayName}.`;

export const metadata: Metadata = {
  title: 'Glossary',
  description: glossaryDescription,
  openGraph: {
    title: withBrand('Glossary'),
    description: glossaryDescription,
    url: `${brand.baseUrl}/glossary/`,
    type: 'website',
    locale: 'en_US',
    siteName: brand.displayName,
    images: [
      {
        url: `${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`,
        width: 1200,
        height: 630,
        alt: `${brand.displayName} Glossary`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: withBrand('Glossary'),
    description: glossaryDescription,
    creator: brand.twitterHandle,
    site: brand.twitterHandle,
    images: [`${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`],
  },
  alternates: { canonical: `${brand.baseUrl}/glossary/` },
};

export default function GlossaryPage() {
  const doc = getGlossaryDocument();

  if (!doc) {
    return (
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-foreground">Glossary</h1>
        <p className="text-muted-foreground mt-4">Glossary not found.</p>
      </div>
    );
  }

  const description = optimizeMetaDescription(doc.description || 'Definitions of key wallet and crypto terms.');

  const breadcrumbSchema = generateBreadcrumbSchema([
    { label: 'Home', href: '/' },
    { label: 'Glossary', href: '/glossary' },
  ], brand.baseUrl);

  const definedTermSchema = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: `${brand.displayName} Glossary`,
    description,
    url: `${brand.baseUrl}/glossary/`,
    hasDefinedTerm: extractDefinedTerms(doc.content).map(({ name, description: termDescription }) => ({
      '@type': 'DefinedTerm',
      name,
      description: termDescription,
    })),
  };

  return (
    <>
      <script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <script
        id="definedterm-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(definedTermSchema) }}
      />

      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs items={[{ label: 'Glossary', href: '/glossary' }]} />
        <article className="prose prose-invert max-w-3xl">
          <EnhancedMarkdownRenderer content={doc.content} />
        </article>
      </div>
    </>
  );
}
