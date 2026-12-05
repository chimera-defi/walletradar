import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

const root = path.resolve(__dirname, '..');

describe('llms.txt', () => {
  it('lists every article slug under Articles with a canonical URL', () => {
    const text = readFileSync(path.join(root, 'frontend', 'public', 'llms.txt'), 'utf8');
    const section = text.split(/^## Articles\s*$/m)[1]?.split(/^## /m)[0] ?? '';
    const links = [...section.matchAll(/^- \[.+\]\(https:\/\/walletradar\.org\/articles\/([^/\s]+)\/\): \S/gm)];
    const slugs = readdirSync(path.join(root, 'articles'))
      .filter(file => file.endsWith('.md'))
      .map(file => file.slice(0, -3));
    expect(links.map(([, slug]) => slug).sort()).toEqual(slugs.sort());
  });
});
