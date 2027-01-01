import { describe, expect, it, vi } from 'vitest';

vi.mock('@/app/explore/ExploreContent', () => ({ ExploreContent: () => null }));
vi.mock('@/components/SocialShare', () => ({ SocialShare: () => null }));
vi.mock('@/lib/defillama', () => ({
  getChainStats: vi.fn(async () => ({ evmChains: 0, evmTVL: '$0.00', topChains: [] })),
}));
vi.mock('@/lib/wallet-data', () => ({
  parseSoftwareWallets: () => [],
  parseHardwareWallets: () => [],
  parseCryptoCards: () => [],
  parseRamps: () => [],
}));
vi.mock('@/lib/markdown', () => ({
  getAllDocuments: () => [],
  getWalletStats: () => ({ lastUpdated: 'December 21, 2026' }),
}));

function textOf(node: unknown): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (typeof node === 'object' && 'props' in node) {
    return textOf((node as { props?: { children?: unknown } }).props?.children);
  }
  return '';
}

describe('ExplorePage chain stats', () => {
  it('shows the unavailable fallback when DeFiLlama returns no chains', async () => {
    const { default: ExplorePage } = await import('../frontend/src/app/explore/page');
    const text = textOf(await ExplorePage());
    expect(text).toContain('Live chain stats are temporarily unavailable');
    expect(text).not.toContain('Total EVM Chains');
    expect(text).not.toContain('undefined');
  });
});

describe('ExplorePage metadata', () => {
  it('points the OG image at the explore-specific PNG', async () => {
    const { metadata } = await import('../frontend/src/app/explore/page');
    const images = metadata.openGraph.images as Array<{ url: string }>;
    expect(images[0].url).toContain('/og-explore.png');
    expect(images[0].url).not.toContain('/og-image.png');
  });

  it('keeps the site-wide Open Graph site name and locale', async () => {
    const { metadata } = await import('../frontend/src/app/explore/page');
    const { brand } = await import('../frontend/src/lib/brand');
    expect(metadata.openGraph?.siteName).toBe(brand.displayName);
    expect(metadata.openGraph?.locale).toBe('en_US');
  });
});
