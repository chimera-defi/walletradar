import type { Metadata } from 'next';
import { getAllArticles } from '@/lib/articles';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ArticleCard } from '@/components/ArticleCard';
import { brand, withBrand } from '@/lib/brand';
import { generateBreadcrumbSchema, generateItemListSchema, serializeJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Articles',
  description: 'Guides and head-to-head comparisons for crypto wallets: security, features and which wallet fits which use.',
  openGraph: {
    title: withBrand('Wallet Comparison Articles'),
    description: 'Guides and head-to-head comparisons for crypto wallets: security, features and which wallet fits which use.',
    url: `${brand.baseUrl}/articles/`,
    type: 'website',
    images: [
      {
        url: `${brand.baseUrl}/og-image.svg`,
        width: 1200,
        height: 630,
        alt: `${brand.displayName} Articles`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: withBrand('Wallet Comparison Articles'),
    description: 'Guides and head-to-head comparisons for crypto wallets.',
    creator: brand.twitterHandle,
    site: brand.twitterHandle,
    images: [`${brand.baseUrl}/og-image.svg`],
  },
  alternates: {
    canonical: `${brand.baseUrl}/articles/`,
  },
};

export default function ArticlesPage() {
  const articles = getAllArticles();
  const comparisonArticles = articles.filter(a => a.category === 'comparison');
  const guideArticles = articles.filter(a => a.category === 'guide');

  const renderArticleSection = (title: string, list: typeof articles, className = '') => (
    <section className={className}>
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-foreground">
        <span className="inline-block w-1 h-6 bg-sky-400 rounded-sm"></span>
        {title}
      </h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {list.map((article) => (
          <ArticleCard
            key={article.slug}
            slug={article.slug}
            category={article.category}
            title={article.title}
            description={article.description}
            lastUpdated={article.lastUpdated}
            content={article.content}
            wallets={article.wallets}
            variant="full"
          />
        ))}
      </div>
    </section>
  );

  const breadcrumbSchema = generateBreadcrumbSchema([
    { label: 'Home', href: '/' },
    { label: 'Articles', href: '/articles' },
  ], brand.baseUrl);
  const itemListSchema = generateItemListSchema('Articles', [...comparisonArticles, ...guideArticles].map((a) => ({ name: a.title, href: `/articles/${a.slug}` })), brand.baseUrl);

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
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Articles', href: '/articles' },
        ]}
      />

      {/* Header */}
      <div className="mt-6 mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">Wallet Comparison Articles</h1>
        <p className="text-lg text-muted-foreground max-w-3xl">
          Guides and head-to-head comparisons for choosing a crypto wallet.
          They cover features, security and developer experience for hardware and software wallets.
        </p>
      </div>

      {/* Comparison Articles */}
      {comparisonArticles.length > 0 && renderArticleSection('Comparisons', comparisonArticles, 'mb-16')}

      {/* Guide Articles */}
      {guideArticles.length > 0 && renderArticleSection('Guides', guideArticles)}

      {/* No articles fallback */}
      {articles.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No articles available yet. Check back soon!</p>
        </div>
      )}
    </div>
  );
}
