import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, Clock, User, Calendar, Tag } from 'lucide-react';
import Link from 'next/link';
import { getArticleBySlug, getArticleSlugs, getRelatedArticles, type Article } from '@/lib/articles';
import { calculateReadingTime, formatReadingTime, optimizeMetaDescription, extractFAQsFromMarkdown, generateFAQSchema, generateBreadcrumbSchema, generateArticleSchema, getOgImagePath, serializeJsonLd } from '@/lib/seo';
import { EnhancedMarkdownRenderer } from '@/components/EnhancedMarkdownRenderer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SponsorSlot } from '@/components/SponsorSlot';
import { SocialShare } from '@/components/SocialShare';
import { brand } from '@/lib/brand';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const slugs = getArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

function JsonLd({ id, schema }: { id: string; schema: object }) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStrings(value: unknown): string[] {
  return Array.isArray(value) && value.every((item): item is string => typeof item === 'string')
    ? value
    : [];
}

function articleDateLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

function normalizeArticle(raw: Article): Article {
  return {
    ...raw,
    title: asText(raw.title),
    description: asText(raw.description),
    author: asText(raw.author),
    category: typeof raw.category === 'string' ? raw.category : 'guide',
    lastUpdated: typeof raw.lastUpdated === 'string' ? raw.lastUpdated : '',
    slug: asText(raw.slug),
    content: asText(raw.content),
    wallets: asStrings(raw.wallets),
    tags: asStrings(raw.tags),
  };
}

export async function generateMetadata({ params: paramsPromise }: PageProps): Promise<Metadata> {
  const params = await paramsPromise;
  const article = getArticleBySlug(params.slug);

  if (!article) {
    return {
      title: 'Article Not Found',
      description: 'The article you requested could not be found.',
      robots: { index: false, follow: false },
    };
  }

  const safeArticle = normalizeArticle(article);

  const pageUrl = `${brand.baseUrl}/articles/${params.slug}/`;
  const enhancedDescription = optimizeMetaDescription(safeArticle.description);
  const ogImagePath = getOgImagePath(safeArticle.slug);
  const ogImageUrl = `${brand.baseUrl}${ogImagePath}?${brand.ogImageVersion}`;

  return {
    title: safeArticle.title,
    description: enhancedDescription,
    keywords: [...(safeArticle.wallets || []), ...(safeArticle.tags || []), 'crypto wallet', 'ethereum', 'web3'].join(', '),
    openGraph: {
      title: safeArticle.title,
      description: enhancedDescription,
      url: pageUrl,
      type: 'article',
      publishedTime: safeArticle.lastUpdated,
      authors: [safeArticle.author],
      tags: safeArticle.tags,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: safeArticle.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: safeArticle.title,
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

export default async function ArticlePage({ params: paramsPromise }: PageProps) {
  const params = await paramsPromise;
  const article = getArticleBySlug(params.slug);

  if (!article) {
    notFound();
  }

  const safeArticle = normalizeArticle(article);

  const pageUrl = `${brand.baseUrl}/articles/${params.slug}/`;
  const enhancedDescription = optimizeMetaDescription(safeArticle.description);
  const relatedArticles = getRelatedArticles(params.slug, 3);

  const breadcrumbSchema = generateBreadcrumbSchema([
    { label: 'Home', href: '/' },
    { label: 'Articles', href: '/articles' },
    { label: safeArticle.title, href: `/articles/${params.slug}` },
  ], brand.baseUrl);

  const faqs = extractFAQsFromMarkdown(safeArticle.content);
  const faqSchema = faqs.length > 0 ? generateFAQSchema(faqs) : null;

  const articleSchema = generateArticleSchema({
    title: safeArticle.title,
    description: enhancedDescription,
    pageUrl,
    datePublished: safeArticle.lastUpdated,
    dateModified: safeArticle.lastUpdated,
    author: {
      '@type': 'Organization',
      name: safeArticle.author,
    },
    keywords: [...(safeArticle.wallets || []), ...(safeArticle.tags || [])].join(', '),
  });

  return (
    <>
      <JsonLd id="breadcrumb-schema" schema={breadcrumbSchema} />
      <JsonLd id="article-schema" schema={articleSchema} />
      {faqSchema && <JsonLd id="faq-schema" schema={faqSchema} />}

      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs
          items={[
            { label: 'Articles', href: '/articles' },
            { label: safeArticle.title, href: `/articles/${params.slug}` },
          ]}
        />

        <div className="lg:grid lg:grid-cols-[1fr_250px] lg:gap-8 mt-6">
          <article className="min-w-0">
            <header className="mb-8 pb-6 border-b border-border">
              <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium capitalize">
                  {safeArticle.category}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  <time dateTime={safeArticle.lastUpdated}>{articleDateLabel(safeArticle.lastUpdated)}</time>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>{formatReadingTime(calculateReadingTime(safeArticle.content))}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-4 w-4" />
                  <span>{safeArticle.author}</span>
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-bold mb-4">{safeArticle.title}</h1>
              <p className="text-lg text-muted-foreground mb-4">{safeArticle.description}</p>

              {safeArticle.tags && safeArticle.tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap mb-4">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  {safeArticle.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-1 rounded-md bg-muted text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <SocialShare
                url={pageUrl}
                title={safeArticle.title}
                description={enhancedDescription}
                size="large"
              />
            </header>

            <EnhancedMarkdownRenderer
              content={safeArticle.content.trimStart()}
              showExpandableSections={false}
              skipFirstH1={true}
            />

            <footer className="mt-12 pt-8 border-t border-border">
              <div className="mb-6">
                <SocialShare
                  url={pageUrl}
                  title={safeArticle.title}
                  description={enhancedDescription}
                  size="large"
                />
              </div>

              <Link
                href="/articles"
                className="inline-flex max-lg:min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Articles
              </Link>
            </footer>
            <div className="mt-8"><SponsorSlot place="article" /></div>
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-lg border border-border p-4">
                <h3 className="font-semibold text-sm mb-2">About the Author</h3>
                <p className="text-sm text-muted-foreground">
                  {safeArticle.author} - Expert analysis of crypto wallets for developers
                </p>
              </div>

              {relatedArticles.length > 0 && (
                <div className="rounded-lg border border-border p-4">
                  <h3 className="font-semibold text-sm mb-3">Related Articles</h3>
                  <ul className="space-y-3">
                    {relatedArticles.map((related) => (
                      <li key={related.slug}>
                        <Link
                          href={`/articles/${related.slug}`}
                          className="text-sm hover:text-primary transition-colors block"
                        >
                          <span className="line-clamp-2">{related.title}</span>
                          <span className="text-xs text-muted-foreground capitalize mt-1 block">
                            {related.category}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {safeArticle.wallets && safeArticle.wallets.length > 0 && (
                <div className="rounded-lg border border-border p-4">
                  <h3 className="font-semibold text-sm mb-3">Featured Wallets</h3>
                  <ul className="space-y-2">
                    {safeArticle.wallets.map((wallet) => (
                      <li key={wallet} className="text-sm text-muted-foreground">
                        {wallet}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
