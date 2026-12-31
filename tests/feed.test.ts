import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildArticlesFeed, escapeXml } from '../frontend/src/lib/feed';
import type { Article } from '../frontend/src/lib/articles';

const root = process.cwd();

afterEach(() => process.chdir(root));

function article(overrides: Partial<Article> = {}): Article {
  return {
    slug: 'test-article',
    title: 'Test Article',
    description: 'Test description',
    content: '',
    category: 'guide',
    lastUpdated: '2026-12-25',
    hasExplicitLastUpdated: true,
    author: 'Wallet Radar',
    wallets: [],
    tags: [],
    ...overrides,
  };
}

function itemBlocks(xml: string): string[] {
  return xml.match(/<item>[\s\S]*?<\/item>/g) || [];
}

function useFrontendCwd() {
  process.chdir(path.join(root, 'frontend'));
  vi.resetModules();
}

describe('escapeXml', () => {
  it('escapes XML markup characters and strips characters XML cannot represent', () => {
    expect(escapeXml('5 < 7 & 9 > 4 "quoted" \'single\'')).toBe(
      '5 &lt; 7 &amp; 9 &gt; 4 &quot;quoted&quot; &apos;single&apos;'
    );
    expect(escapeXml('bad\u0000\u0008text')).toBe('badtext');
  });
});

describe('buildArticlesFeed', () => {
  it('builds an RSS 2.0 channel with absolute article links and dates', () => {
    const xml = buildArticlesFeed([
      article({ slug: 'test-article', tags: ['wallets', 'wallets'] }),
    ]);

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"')).toBe(true);
    expect(xml).toContain('<title>Wallet Radar Articles</title>');
    expect(xml).toContain('<link>https://walletradar.org/articles/</link>');
    expect(xml).toContain('<atom:link href="https://walletradar.org/feed.xml" rel="self" type="application/rss+xml" />');
    expect(xml).toContain('<link>https://walletradar.org/articles/test-article/</link>');
    expect(xml).toContain('<guid isPermaLink="true">https://walletradar.org/articles/test-article/</guid>');
    expect(xml).toContain('<pubDate>Fri, 25 Dec 2026 00:00:00 GMT</pubDate>');
    expect(xml).toContain('<lastBuildDate>Fri, 25 Dec 2026 00:00:00 GMT</lastBuildDate>');
    expect(xml.match(/<category>wallets<\/category>/g)).toHaveLength(1);
    expect(xml.trimEnd().endsWith('</rss>')).toBe(true);
  });

  it('escapes article text and category values', () => {
    const xml = buildArticlesFeed([
      article({
        title: 'Rabby & "MetaMask" <Guide> \'ok\'',
        description: '5 < 7 & 9 > 4',
        tags: ['a&b'],
      }),
    ]);

    expect(xml).toContain('Rabby &amp; &quot;MetaMask&quot; &lt;Guide&gt; &apos;ok&apos;');
    expect(xml).toContain('5 &lt; 7 &amp; 9 &gt; 4');
    expect(xml).toContain('<category>a&amp;b</category>');
    expect(xml).not.toContain('5 < 7');
  });

  it('omits pubDate when lastUpdated was a fallback or is not a real calendar date', () => {
    const xml = buildArticlesFeed([
      article({ slug: 'valid-date' }),
      article({ slug: 'fallback-date', hasExplicitLastUpdated: false }),
      article({ slug: 'invalid-date', lastUpdated: '2026-02-30' }),
    ]);
    const blocks = itemBlocks(xml);

    expect(blocks).toHaveLength(3);
    expect(blocks[0]).toContain('valid-date');
    expect(blocks[0]).toContain('<pubDate>');
    expect(blocks[1]).toContain('fallback-date');
    expect(blocks[1]).not.toContain('<pubDate>');
    expect(blocks[2]).toContain('invalid-date');
    expect(blocks[2]).not.toContain('<pubDate>');
    expect(buildArticlesFeed([article({ hasExplicitLastUpdated: false })])).not.toContain('<lastBuildDate>');
  });

  it('does not crash or split strings into single-char categories on malformed fields', () => {
    const xml = buildArticlesFeed([
      article({
        title: 123 as unknown as string,
        description: null as unknown as string,
        category: 5 as unknown as Article['category'],
        tags: 'wallet,security' as unknown as string[],
      }),
      article({ tags: [123, 'wallets'] as unknown as string[] }),
    ]);

    expect(xml.match(/<item>/g)).toHaveLength(2);
    expect(xml).not.toContain('<category>w</category>');
    expect(xml.match(/<category>wallets<\/category>/g)).toHaveLength(1);
    expect(escapeXml(123 as unknown as string)).toBe('');
  });
});

describe('article dates', () => {
  it('marks frontmatter dates explicit and fallback dates implicit', async () => {
    const slug = 'feed-missing-date-test';
    const file = path.join(root, 'articles', `${slug}.md`);
    fs.writeFileSync(file, '---\ntitle: Feed test\ndescription: Feed test\ncategory: guide\n---\n\n# Feed test\n');

    try {
      useFrontendCwd();
      const { getArticleBySlug } = await import('../frontend/src/lib/articles');
      expect(getArticleBySlug('best-crypto-card')?.hasExplicitLastUpdated).toBe(true);
      const missing = getArticleBySlug(slug);
      expect(missing?.lastUpdated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(missing?.hasExplicitLastUpdated).toBe(false);
    } finally {
      fs.rmSync(file, { force: true });
    }
  });
});

describe('feed route', () => {
  it('is force-static and serves the articles as an RSS response', async () => {
    useFrontendCwd();
    const route = await import('../frontend/src/app/feed.xml/route');
    const response = route.GET();
    const xml = await response.text();

    expect(route.dynamic).toBe('force-static');
    expect(response.headers.get('content-type')).toContain('application/rss+xml');
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('<item>');
    expect(xml).toContain('https://walletradar.org/articles/best-crypto-card/');
  });
});

describe('feed autodiscovery', () => {
  it('is in the shared layout head instead of page-level metadata alternates', () => {
    const layout = fs.readFileSync(path.join(root, 'frontend/src/app/layout.tsx'), 'utf8');
    expect(layout).toMatch(/<link\s+rel="alternate"\s+type="application\/rss\+xml"[^>]*feed\.xml/);
  });
});
