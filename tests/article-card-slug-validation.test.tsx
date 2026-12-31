import { describe, expect, it, vi } from 'vitest';
import path from 'node:path';
import { createRequire } from 'node:module';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

describe('ArticleCard slug validation', () => {
  it('links only to a safe slug and does not traverse out of /articles/', async () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    vi.resetModules();
    const { ArticleCard } = await import('../frontend/src/components/ArticleCard');
    spy.mockRestore();

    const safe = renderToStaticMarkup(
      React.createElement(ArticleCard, {
        slug: 'best-crypto-card',
        category: 'guide',
        title: 'T',
        description: 'D',
        lastUpdated: '2026-01-01',
      }),
    );
    expect(safe).toContain('href="/articles/best-crypto-card"');

    const unsafe = renderToStaticMarkup(
      React.createElement(ArticleCard, {
        slug: '../x',
        category: 'guide',
        title: 'T',
        description: 'D',
        lastUpdated: '2026-01-01',
      }),
    );
    expect(unsafe).not.toContain('href="/articles/../x"');
    expect(unsafe).not.toMatch(/<a /);
  });
});
