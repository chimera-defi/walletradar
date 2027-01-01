import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');
const root = process.cwd();
afterEach(() => process.chdir(root));

describe('ArticlesPage slug validation', () => {
  it('omits an article whose slug escapes /articles/ in links and schema', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-articles-page-'));
    fs.mkdirSync(path.join(tmp, 'frontend'));
    fs.mkdirSync(path.join(tmp, 'articles'));
    const article = (title: string) =>
      `---\ntitle: ${title}\ndescription: d\ncategory: guide\nlastUpdated: "2026-01-01"\n---\nbody\n`;
    fs.writeFileSync(path.join(tmp, 'articles', '..?.md'), article('Hostile'));
    fs.writeFileSync(path.join(tmp, 'articles', 'safe-guide.md'), article('Safe'));
    process.chdir(path.join(tmp, 'frontend'));
    try {
      vi.resetModules();
      const { default: ArticlesPage } = await import('../frontend/src/app/articles/page');
      const html = renderToStaticMarkup(React.createElement(ArticlesPage));
      expect(html).not.toContain('href="/articles/..?"');
      expect(html).not.toContain('https://walletradar.org/?');
      expect(html).toContain('href="/articles/safe-guide"');
      expect(html).toContain('https://walletradar.org/articles/safe-guide');
    } finally {
      process.chdir(root);
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
