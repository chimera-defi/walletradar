import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('gray-matter', () => ({ default: (source: string) => ({ data: {}, content: source }) }));

type Articles = typeof import('../frontend/src/lib/articles');
let articles: Articles;

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
  articles = await import('../frontend/src/lib/articles');
  spy.mockRestore();
});

describe('article slug handling', () => {
  it('refuses slugs that escape the articles directory', () => {
    for (const slug of ['../README', '../CHANGELOG', '..\\README', 'a/b', '..', '.']) {
      expect(articles.getArticleBySlug(slug), slug).toBeNull();
    }
  });

  it('still loads a real article slug', () => {
    expect(articles.getArticleBySlug('rabby-vs-metamask')?.slug).toBe('rabby-vs-metamask');
  });
});
