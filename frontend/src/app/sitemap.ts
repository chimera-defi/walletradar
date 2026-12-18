import { MetadataRoute } from 'next';
import { getAllDocuments } from '@/lib/markdown';
import { getAllWalletData } from '@/lib/wallet-data';
import { getAllArticles } from '@/lib/articles';
import { getCardPairs } from '@/lib/card-comparisons';
import { brand } from '@/lib/brand';

const baseUrl = brand.baseUrl;

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const documents = getAllDocuments();
  const articles = getAllArticles();
  const currentDate = new Date();
  const lastModifiedFor = (date: string | undefined) => {
    const parsed = date ? new Date(date) : currentDate;
    return Number.isNaN(parsed.getTime()) ? currentDate : parsed;
  };

  // Static pages with high priority
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/explore/`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/articles/`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/docs/`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/glossary/`,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/companies/`,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/merchant-center.xml`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.2,
    },
    {
      url: `${baseUrl}/llms.txt`,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.2,
    },
  ];

  // Article pages - high priority for SEO/AEO content
  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => {
    // Comparison articles get higher priority
    const priority = article.category === 'comparison' ? 0.9 : 0.85;

    return {
      url: `${baseUrl}/articles/${article.slug}/`,
      lastModified: lastModifiedFor(article.lastUpdated),
      changeFrequency: 'monthly' as const,
      priority,
    };
  });

  // Document pages - these have substantial unique content
  const documentRoutes: MetadataRoute.Sitemap = documents.map((doc) => {
    // Higher priority for comparison tables, lower for other docs
    const isComparisonTable = ['software-wallets', 'hardware-wallets', 'crypto-cards', 'ramps', 'qr-payments', 'perp-dexes', 'lending', 'launchpads', 'prediction-markets'].includes(doc.slug);

    const changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] =
      doc.category === 'comparison' ? 'weekly' : 'monthly';

    return {
      url: `${baseUrl}/docs/${doc.slug}/`,
      lastModified: lastModifiedFor(doc.lastUpdated),
      changeFrequency,
      priority: isComparisonTable ? 0.9 : 0.7,
    };
  });

  const { software, hardware, cards, ramps, qrPayments } = getAllWalletData();
  const walletRoutes = (
    [
      ['software', software, 0.7],
      ['hardware', hardware, 0.7],
      ['cards', cards, 0.6],
      ['ramps', ramps, 0.6],
      ['qr-payments', qrPayments, 0.6],
    ] as const
  ).flatMap(([type, items, priority]) => items.map(wallet => ({
    url: `${baseUrl}/wallets/${type}/${wallet.id}/`,
    lastModified: currentDate,
    changeFrequency: 'weekly' as const,
    priority,
  })));

  return [
    ...staticRoutes,
    ...articleRoutes,
    ...documentRoutes,
    ...walletRoutes,
    ...getCardPairs().map(({ slug }) => ({ url: `${baseUrl}/compare/${slug}/`, lastModified: currentDate, changeFrequency: 'weekly' as const, priority: 0.8 })),
  ];
}
