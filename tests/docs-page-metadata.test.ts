import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/markdown', () => ({ getAllDocuments: () => [] }));
vi.mock('@/components/Breadcrumbs', () => ({ Breadcrumbs: () => null }));
vi.mock('../frontend/src/app/docs/DocsContent', () => ({ DocsContent: () => null }));

describe('DocsPage metadata', () => {
  it('keeps the site-wide Open Graph site name and locale', async () => {
    const { metadata } = await import('../frontend/src/app/docs/page');
    const { brand } = await import('../frontend/src/lib/brand');
    expect(metadata.openGraph?.siteName).toBe(brand.displayName);
    expect(metadata.openGraph?.locale).toBe('en_US');
  });
});
