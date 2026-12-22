import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const frontend = path.resolve(__dirname, '../frontend');

describe('article slugs', () => {
  it('rejects path traversal and still loads a normal article', async () => {
    const previous = process.cwd();
    process.chdir(frontend);
    vi.resetModules();
    try {
      const { getArticleBySlug } = await import('../frontend/src/lib/articles');
      expect(getArticleBySlug('../CHANGELOG')).toBeNull();
      expect(getArticleBySlug('../../package')).toBeNull();
      expect(getArticleBySlug('best-crypto-card')?.title).toBeTruthy();
    } finally {
      process.chdir(previous);
    }
  });
});
