import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/markdown', () => ({
  getAllDocuments: () => [],
}));
vi.mock('@/lib/wallet-data', () => ({
  getAllWalletData: () => ({ software: [], hardware: [], cards: [], ramps: [], qrPayments: [] }),
}));
vi.mock('@/lib/articles', () => ({
  getAllArticles: () => [
    {
      slug: 'no-date-article',
      title: 'No Date',
      description: 'x',
      content: 'x',
      category: 'guide',
      lastUpdated: '2026-12-31', // fabricated by getArticleBySlug when frontmatter missing
      hasExplicitLastUpdated: false,
      author: 'x',
    },
    {
      slug: 'dated-article',
      title: 'Dated',
      description: 'x',
      content: 'x',
      category: 'guide',
      lastUpdated: '2026-01-15',
      hasExplicitLastUpdated: true,
      author: 'x',
    },
    {
      slug: 'unsafe#slug?x=1',
      title: 'Unsafe',
      description: 'x',
      content: 'x',
      category: 'guide',
      lastUpdated: '2026-01-15',
      hasExplicitLastUpdated: true,
      author: 'x',
    },
  ],
}));
vi.mock('@/lib/card-comparisons', () => ({ getCardPairs: () => [] }));
vi.mock('@/lib/hardware-comparisons', () => ({ getHardwarePairs: () => [] }));
vi.mock('@/lib/brand', () => ({ brand: { baseUrl: 'https://example.com' } }));
vi.mock('@/lib/table-date', () => ({
  normalizeTableDate: (d: string | undefined) => d,
  tableDate: () => undefined,
}));

describe('sitemap', () => {
  it('omits lastModified for articles without an explicit lastUpdated', async () => {
    const { default: sitemap } = await import('../frontend/src/app/sitemap');
    const entries = sitemap();
    const article = entries.find((e: any) => e.url.includes('/articles/no-date-article/'));
    expect(article).toBeTruthy();
    expect(article.lastModified).toBeUndefined();
    const dated = entries.find((e: any) => e.url.includes('/articles/dated-article/'));
    expect(dated?.lastModified).toBe('2026-01-15');
  });

  it('percent-encodes article slugs in sitemap URLs', async () => {
    const { default: sitemap } = await import('../frontend/src/app/sitemap');
    const entries = sitemap();
    const unsafe = entries.find((e: any) => e.url.includes('/articles/unsafe'));
    expect(unsafe?.url).toBe('https://example.com/articles/unsafe%23slug%3Fx%3D1/');
  });
});
