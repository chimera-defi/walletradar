import { MetadataRoute } from 'next';
import { getAllDocuments } from '@/lib/markdown';
import { getAllWalletData } from '@/lib/wallet-data';
import { getAllArticles } from '@/lib/articles';
import { getCardPairs } from '@/lib/card-comparisons';
import { getHardwarePairs } from '@/lib/hardware-comparisons';
import { brand } from '@/lib/brand';
import { normalizeTableDate, tableDate } from '@/lib/table-date';

const baseUrl = brand.baseUrl;
const pathSegment = (value: string) => encodeURIComponent(value);

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const documents = getAllDocuments();
  const articles = getAllArticles();
  // Static pages with high priority
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: 'weekly' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/explore/`,
      changeFrequency: 'weekly' as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/articles/`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/docs/`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/glossary/`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/companies/`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
  ];

  // Article pages - high priority for SEO/AEO content
  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => {
    // Comparison articles get higher priority
    const priority = article.category === 'comparison' ? 0.9 : 0.85;

    return {
      url: `${baseUrl}/articles/${pathSegment(article.slug)}/`,
      lastModified: article.hasExplicitLastUpdated ? normalizeTableDate(article.lastUpdated) : undefined,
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
      url: `${baseUrl}/docs/${pathSegment(doc.slug)}/`,
      lastModified: normalizeTableDate(doc.lastUpdated),
      changeFrequency,
      priority: isComparisonTable ? 0.9 : 0.7,
    };
  });

  const { software, hardware, cards, ramps, qrPayments } = getAllWalletData();
  const walletRoutes = (
    [
      ['software', 'software-wallets', software, 0.7],
      ['hardware', 'hardware-wallets', hardware, 0.7],
      ['cards', 'crypto-cards', cards, 0.6],
      ['ramps', 'ramps', ramps, 0.6],
      ['qr-payments', 'qr-payments', qrPayments, 0.6],
    ] as const
  ).flatMap(([type, slug, items, priority]) => items.map(wallet => ({
    url: `${baseUrl}/wallets/${type}/${pathSegment(wallet.id)}/`,
    lastModified: tableDate(slug),
    changeFrequency: 'weekly' as const,
    priority,
  })));

  return [
    ...staticRoutes,
    ...articleRoutes,
    ...documentRoutes,
    ...walletRoutes,
    ...getCardPairs().map(({ slug }) => ({ url: `${baseUrl}/compare/${pathSegment(slug)}/`, lastModified: tableDate('crypto-cards'), changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...getHardwarePairs().map(({ slug }) => ({ url: `${baseUrl}/compare/${pathSegment(slug)}/`, lastModified: tableDate('hardware-wallets'), changeFrequency: 'weekly' as const, priority: 0.8 })),
    { url: `${baseUrl}/cards/find/`, lastModified: tableDate('crypto-cards'), changeFrequency: 'weekly' as const, priority: 0.7 },
    { url: `${baseUrl}/find/`, changeFrequency: 'weekly' as const, priority: 0.8 },
  ];
}
