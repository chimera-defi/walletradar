import { afterEach, describe, expect, it, vi } from 'vitest';
import path from 'node:path';

// articles.ts resolves articles/ from frontend/, so run these checks with that cwd.
const root = process.cwd();
afterEach(() => process.chdir(root));

async function loadArticles() {
  process.chdir(path.join(root, 'frontend'));
  vi.resetModules();
  return import('../frontend/src/lib/articles');
}

describe('getArticleBySlug', () => {
  it('reads a real article', async () => {
    const { getArticleBySlug } = await loadArticles();
    const article = getArticleBySlug('best-crypto-card');
    expect(article?.title).toBeTruthy();
  });

  it('does not read outside articles/ with .. segments', async () => {
    const { getArticleBySlug } = await loadArticles();
    expect(getArticleBySlug('../AGENTS')).toBeNull();
    expect(getArticleBySlug('../../etc/passwd')).toBeNull();
  });

  it('does not read outside articles/ with an absolute path', async () => {
    const { getArticleBySlug } = await loadArticles();
    expect(getArticleBySlug('/etc/passwd')).toBeNull();
  });

  it('does not follow an articles/ symlink out of the tree', async () => {
    const link = path.join(root, 'articles', 'sec-link-check.md');
    const fs = await import('node:fs');
    try {
      fs.symlinkSync('/etc/passwd', link);
      const { getArticleBySlug } = await loadArticles();
      expect(getArticleBySlug('sec-link-check')).toBeNull();
    } finally {
      fs.rmSync(link, { force: true });
    }
  });
});
