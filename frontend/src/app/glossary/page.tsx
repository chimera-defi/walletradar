import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { extractDefinedTerms, getGlossaryDocument } from '@/lib/markdown';
import { EnhancedMarkdownRenderer } from '@/components/EnhancedMarkdownRenderer';
import { optimizeMetaDescription, generateBreadcrumbSchema, serializeJsonLd } from '@/lib/seo';
import { brand } from '@/lib/brand';

export const metadata: Metadata = {
  title: 'Glossary',
  description: `Definitions of key wallet and crypto terms used across ${brand.displayName}.`,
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
