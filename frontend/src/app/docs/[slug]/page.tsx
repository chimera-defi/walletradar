import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { cn } from '@/lib/utils';
import { ArrowLeft, Clock, BookOpen, ExternalLink, Rss } from 'lucide-react';
import Link from 'next/link';
import { getAllDocuments, getDocumentBySlug, getDocumentSlugs, extractTableOfContents, getDetailsDocument } from '@/lib/markdown';
import { calculateReadingTime, formatReadingTime, optimizeMetaDescription, generateKeywords, getOgImagePath, markdownToPlainText, extractFAQsFromMarkdown, generateFAQSchema, generateBreadcrumbSchema, serializeJsonLd } from '@/lib/seo';
import { EnhancedMarkdownRenderer } from '@/components/EnhancedMarkdownRenderer';
import { TableOfContents } from '@/components/TableOfContents';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SocialShare } from '@/components/SocialShare';
import { brand } from '@/lib/brand';
import { parseMarkdownTable } from '@/lib/wallet-data';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

const comparisonItemTypes: Partial<Record<string, string>> = {
  'software-wallets': 'SoftwareApplication',
  'hardware-wallets': 'Product',
  'crypto-cards': 'FinancialProduct',
  ramps: 'Service',
  'qr-payments': 'Service',
  'perp-dexes': 'Service',
  lending: 'FinancialProduct',
  launchpads: 'Service',
  'prediction-markets': 'Service',
};

// Generate static params for all documents
export async function generateStaticParams() {
  const slugs = getDocumentSlugs();
  return slugs.map((slug) => ({ slug }));
}

// Generate metadata for each page
export async function generateMetadata({ params: paramsPromise }: PageProps): Promise<Metadata> {
  const params = await paramsPromise;
  const document = getDocumentBySlug(params.slug);
  
  if (!document) {
    return {
      title: 'Not Found',
    };
  }

  const pageUrl = `${brand.baseUrl}/docs/${params.slug}/`;
  const rawDescription = document.description || 
    `${document.title}. ${document.title.includes('Comparison') ? 'Wallets, cards, ramps and related products compared by score, security and developer experience.' : `A ${document.category} page for developers.`}`;
  const enhancedDescription = optimizeMetaDescription(rawDescription);

  // Generate dynamic keywords based on content
  const dynamicKeywords = generateKeywords(document.title, document.category, document.content);

  // Get page-specific OG image with cache-busting version parameter
  // Increment ogImageVersion when images are updated to bust Twitter/social media caches
  const ogImagePath = getOgImagePath(params.slug);
  const ogImageUrl = `${brand.baseUrl}${ogImagePath}?${brand.ogImageVersion}`;

  return {
    title: document.title,
    description: enhancedDescription,
    keywords: dynamicKeywords,
    openGraph: {
      title: document.title,
      description: enhancedDescription,
      url: pageUrl,
      type: 'article',
      publishedTime: document.lastUpdated || undefined,
      authors: ['Chimera DeFi'],
      tags: document.category === 'comparison' ? ['crypto', 'wallet', 'comparison', 'DeFi'] : ['crypto', 'wallet', 'guide'],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: document.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: document.title,
      description: enhancedDescription,
      creator: brand.twitterHandle,
      site: brand.twitterHandle,
      images: [ogImageUrl],
    },
    alternates: {
      canonical: pageUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function DocumentPage({ params: paramsPromise }: PageProps) {
  const params = await paramsPromise;
  const document = getDocumentBySlug(params.slug);
  
  if (!document) {
    notFound();
  }

  const detailsContent = getDetailsDocument(document.slug);
  const toc = extractTableOfContents(document.content);
  // The first H1 is stripped from the body (the page title replaces it), so give the title its id and drop it from the TOC.
  const titleHeadingId = toc.find(item => item.level === 1)?.id;
  const filteredToc = toc.filter(item => item.level <= 2 && item.id !== titleHeadingId);
  if (detailsContent) {
    const detailsToc = extractTableOfContents(detailsContent);
    const detailsTitleId = detailsToc.find(item => item.level === 1)?.id;
    filteredToc.push(
      { id: 'details', title: 'Details', level: 2 },
      ...detailsToc.filter(item => item.level === 2 && item.id !== detailsTitleId).map(item => ({ ...item, level: 3 })),
    );
  }
  // FAQ schema and reading time cover the whole page, details included.
  const fullContent = detailsContent ? `${document.content}\n\n${detailsContent}` : document.content;

  // Page URL and description
  const pageUrl = `${brand.baseUrl}/docs/${params.slug}/`;
  const rawDescription = document.description || 
    `${document.title}. ${document.title.includes('Comparison') ? 'Wallets, cards, ramps and related products compared by score, security and developer experience.' : `A ${document.category} page for developers.`}`;
  const enhancedDescription = optimizeMetaDescription(rawDescription);
  const summaryText = document.description || enhancedDescription;

  const isTablePage = ['software-wallets', 'hardware-wallets', 'crypto-cards', 'ramps'].includes(document.slug);
  const hasWideTable = ['prediction-markets', 'perp-dexes', 'lending', 'launchpads'].includes(document.slug);

  // Parse lastUpdated to ISO format
  const parseDate = (dateStr?: string): string => {
    if (!dateStr) return new Date().toISOString();
    try {
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        return date.toISOString();
      }
    } catch {
      // Fallback to current date if parsing fails
    }
    return new Date().toISOString();
  };

  // Breadcrumb structured data - use helper for consistency
  const breadcrumbSchema = generateBreadcrumbSchema([
    { label: 'Home', href: '/' },
    { label: 'Docs', href: '/docs' },
    { label: document.title, href: `/docs/${params.slug}` },
  ], brand.baseUrl);

  // Extract FAQs from markdown content and generate FAQ schema
  const faqs = extractFAQsFromMarkdown(fullContent);
  const faqSchema = faqs.length > 0 ? generateFAQSchema(faqs) : null;

  const speakableSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: document.title,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.speakable-summary'],
    },
  };

  // Article structured data for comparison pages
  const articleSchema = document.category === 'comparison' ? {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: document.title,
    description: enhancedDescription,
    articleBody: markdownToPlainText(document.content),
    author: {
      '@type': 'Organization',
      name: 'Chimera DeFi',
      url: `${brand.baseUrl}/`,
    },
    publisher: {
      '@type': 'Organization',
      name: brand.displayName,
      logo: {
        '@type': 'ImageObject',
        url: `${brand.baseUrl}/logo.svg`,
      },
    },
    datePublished: parseDate(document.lastUpdated),
    dateModified: parseDate(document.lastUpdated),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
  } : null;

  // Use only primary-table data rows for both the items and their count.
  const itemType = comparisonItemTypes[document.slug];
  const comparisonRows = itemType ? parseMarkdownTable(document.content).slice(1) : [];
  const itemListSchema = itemType ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: document.title,
    description: enhancedDescription,
    numberOfItems: comparisonRows.length,
    itemListElement: comparisonRows.map(([nameCell], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': itemType,
        name: markdownToPlainText(nameCell?.match(/\*\*([^*]+)\*\*/)?.[1] ?? nameCell ?? ''),
        description: `Featured in ${document.title}`,
      },
    })),
  } : null;

  return (
    <>
      <script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      {articleSchema && (
        <script
          id="article-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }}
        />
      )}
      {itemListSchema && (
        <script
          id="itemlist-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }}
        />
      )}
      {faqSchema && (
        <script
          id="faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
        />
      )}
      <script
        id="speakable-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(speakableSchema) }}
      />
      <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb Navigation */}
      <Breadcrumbs
        items={[
          { label: 'Docs', href: '/docs' },
          { label: document.title, href: `/docs/${params.slug}` },
        ]}
      />
      
      <div className={hasWideTable ? undefined : 'lg:grid lg:grid-cols-[1fr_250px] lg:gap-8'}>
        {/* Main Content */}
        <article className="min-w-0">
          {/* Header */}
          <header className="mb-8 pb-6 border-b border-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3 flex-wrap">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span className="capitalize">{document.category}</span>
              {document.lastUpdated && (
                <>
                  <span aria-hidden="true">•</span>
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <time dateTime={parseDate(document.lastUpdated)}>{document.lastUpdated}</time>
                </>
              )}
              {/* A comparison table is scanned, not read, so it gets no reading time. */}
              {!isTablePage && !hasWideTable && document.slug !== 'qr-payments' && (
                <>
                  <span aria-hidden="true">•</span>
                  <span>{formatReadingTime(calculateReadingTime(fullContent))}</span>
                </>
              )}
            </div>
            <h1 id={titleHeadingId} className="text-3xl md:text-4xl font-bold mb-4 text-foreground">{document.title}</h1>
            <p className="text-lg text-muted-foreground mb-3 speakable-summary">{summaryText}</p>
            {/* Social Sharing - Header (hidden on phones for wide tables; the footer keeps it) */}
            <div className={hasWideTable ? 'hidden sm:block' : undefined}>
              <SocialShare
                url={pageUrl}
                title={document.title}
                description={enhancedDescription}
                size="large"
              />
            </div>
          </header>

          {/* Contents: phones have no sidebar, and wide-table docs have none at any width. */}
          {filteredToc.length > 1 && (
            <details className={cn('md-section mb-6', !hasWideTable && 'lg:hidden')}>
              <summary className="md-section-summary font-semibold">On this page</summary>
              <nav aria-label="On this page" className="md-section-body">
                {filteredToc.map((item) => (
                  <a key={item.id} href={`#${item.id}`} className={`toc-link level-${item.level}`}>
                    {item.title}
                  </a>
                ))}
              </nav>
            </details>
          )}

          {/* Content */}
          <EnhancedMarkdownRenderer
            content={document.content}
            showExpandableSections={true}
            skipFirstH1={true}
            detailsPart={['changelog', 'contributing'].includes(document.slug)}
            wideTables={hasWideTable}
          />

          {detailsContent && (
            <section id="details" className="mt-12 pt-8 border-t border-border scroll-mt-24">
              <h2 className="text-2xl font-bold mb-6 text-foreground">Details</h2>
              <EnhancedMarkdownRenderer
                content={detailsContent}
                showExpandableSections={true}
                skipFirstH1={true}
                wideTables={hasWideTable}
                detailsPart
              />
            </section>
          )}

          {/* Merchant Feed (collapsible, near footer) */}
          {isTablePage && (
            <details className="md-section mt-8 rounded-lg border border-border bg-card/50 overflow-hidden" id="merchant-feed">
              <summary className="flex items-center gap-3 p-3 cursor-pointer bg-muted/30 hover:bg-muted/50 transition-colors md-section-summary">
                <Rss className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden />
                <span className="font-semibold text-foreground">Product feed (hardware prices, XML)</span>
              </summary>
              <div className="p-4 border-t border-border text-sm text-muted-foreground space-y-2">
                {document.slug === 'hardware-wallets' ? (
                  <>
                    <p>
                      <a href={`${brand.baseUrl}/merchant-center.xml`} className="text-sky-700 dark:text-sky-400 hover:text-sky-300 underline">
                        merchant-center.xml
                      </a>
                      {': verified USD pricing for hardware wallets. Exclusions: '}
                      <a href="https://github.com/chimera-defi/walletradar/blob/main/docs/MERCHANT_FEED.md" className="text-sky-700 dark:text-sky-400 hover:text-sky-300 underline" target="_blank" rel="noopener noreferrer">
                        MERCHANT_FEED.md
                      </a>
                    </p>
                  </>
                ) : (
                  <p>
                    Merchant feed not available for this category. The feed covers hardware wallets only.{' '}
                    <Link href="/docs/hardware-wallets#merchant-feed" className="text-sky-700 dark:text-sky-400 hover:text-sky-300 underline">
                      See Hardware Wallets
                    </Link>
                    {' for '}
                    <a href={`${brand.baseUrl}/merchant-center.xml`} className="text-sky-700 dark:text-sky-400 hover:text-sky-300 underline">
                      merchant-center.xml
                    </a>
                    .
                  </p>
                )}
              </div>
            </details>
          )}

          {/* Footer Navigation */}
          <footer className="mt-12 pt-8 border-t border-border">
            {/* Social Sharing - Footer */}
            <div className="mb-6 pb-6 border-b border-border">
              <SocialShare
                url={pageUrl}
                title={document.title}
                description={enhancedDescription}
                size="large"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/"
                className="inline-flex max-lg:min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
              <div className="flex items-center gap-4 text-sm">
                <a
                  href="https://walletbeat.fyi?utm_source=walletradar&utm_medium=comparison"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-lg:min-h-11 items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  WalletBeat
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://ethereum.org/en/wallets/find-wallet/?utm_source=walletradar&utm_medium=comparison"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-lg:min-h-11 items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  Ethereum.org
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </footer>
        </article>

        {/* Sidebar TOC (wide-table docs move it below so the table spans the page) */}
        {hasWideTable ? (
          <aside className="mt-12 pt-8 border-t border-border">
            <div>
              <p className="font-semibold text-sm mb-3 text-foreground">Related</p>
              <RelatedDocuments currentSlug={params.slug} />
            </div>
          </aside>
        ) : (
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <TableOfContents items={filteredToc} />
              <div className="mt-8 pt-8 border-t border-border">
                <p className="font-semibold text-sm mb-3 text-foreground">Related</p>
                <RelatedDocuments currentSlug={params.slug} />
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
    </>
  );
}

function RelatedDocuments({ currentSlug }: { currentSlug: string }) {
  const documents = getAllDocuments();
  const currentDoc = documents.find(d => d.slug === currentSlug);
  
  // Smart related document selection
  const getRelatedDocs = () => {
    const candidates = documents.filter((doc) => {
      // Exclude current document
      if (doc.slug === currentSlug) return false;
      return true;
    });

    // Score documents by relevance
    const scored = candidates.map(doc => {
      let score = 0;
      
      // Same category = high relevance
      if (currentDoc && doc.category === currentDoc.category) {
        score += 10;
      }
      
      // Hardware/software matching
      const currentIsHardware = currentSlug.includes('hardware');
      const docIsHardware = doc.slug.includes('hardware');
      if (currentIsHardware === docIsHardware) {
        score += 5;
      }
      
      // Comparison pages should link to guides and vice versa
      if (currentDoc?.category === 'comparison' && doc.category === 'guide') {
        score += 3;
      }
      if (currentDoc?.category === 'guide' && doc.category === 'comparison') {
        score += 3;
      }
      
      // Research pages are always relevant
      if (doc.category === 'research') {
        score += 2;
      }
      
      // Boost by order (lower order = more important)
      score += Math.max(0, 5 - doc.order);
      
      return { doc, score };
    });

    // Sort by score descending, then by order
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.doc.order - b.doc.order;
    });

    return scored.slice(0, 5).map(s => s.doc);
  };

  const related = getRelatedDocs();

  return (
    <ul className="space-y-2">
      {related.map((doc) => (
        <li key={doc.slug}>
          <Link
            href={`/docs/${doc.slug}`}
            className="block max-lg:flex max-lg:min-h-11 max-lg:flex-col max-lg:justify-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="line-clamp-2">{doc.title}</span>
            <span className="text-xs text-muted-foreground capitalize">
              {doc.category}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
