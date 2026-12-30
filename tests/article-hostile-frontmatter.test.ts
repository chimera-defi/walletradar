import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { renderToStaticMarkup } from '../frontend/node_modules/react-dom/server';

const root = process.cwd();
afterEach(() => process.chdir(root));

describe('article page with hostile frontmatter', () => {
  it('renders and builds metadata without throwing on non-string YAML fields', async () => {
    const slug = 'zz-hostile-frontmatter-probe';
    // The loader reads ../articles from the cwd; a temp tree keeps the probe away from tests that list the real folder.
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-article-'));
    fs.mkdirSync(path.join(tmp, 'frontend'));
    fs.mkdirSync(path.join(tmp, 'articles'));
    const file = path.join(tmp, 'articles', `${slug}.md`);
    fs.writeFileSync(file, `---
title: {a: 1}
description: 5
category: 5
lastUpdated: "not-a-date"
author: {x: 1}
tags: 5
wallets: 5
---

# probe
`);
    process.chdir(path.join(tmp, 'frontend'));
    try {
      const page = await import('../frontend/src/app/articles/[slug]/page');
      const meta = await page.generateMetadata({ params: Promise.resolve({ slug }) } as never);
      expect(meta.title).toBeTruthy();
      const html = renderToStaticMarkup(await page.default({ params: Promise.resolve({ slug }) } as never));
      expect(html).toContain('zz-hostile-frontmatter-probe');
    } finally {
      process.chdir(root);
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
