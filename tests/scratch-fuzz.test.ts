import { describe, expect, it } from 'vitest';
import { resolveMarkdownLink, safeMarkdownImageSrc } from '../frontend/src/lib/markdown-links';
import { brand } from '../frontend/src/lib/brand';

const base = new URL(brand.baseUrl);
const origin = (href: string) => new URL(href, base).origin;

const prefixes = ['', '/', '//', '///', '\\', '/\\', '\\/', '/\t', '\t', ' /', '/%2f', '%2f', '/\\t', '/%09', '\\t'];
const hosts = ['evil.example', 'evil.example/x', '@evil.example', 'walletradar.org@evil.example', 'walletradar.org\\@evil.example'];

describe('fuzz', () => {
  it('internal links never resolve offsite', () => {
    const bad: string[] = [];
    for (const p of prefixes) for (const h of hosts) {
      const href = p + h;
      const r = resolveMarkdownLink(href);
      if (r.kind === 'internal' && origin(r.href) !== base.origin) bad.push(`${JSON.stringify(href)} -> ${r.href}`);
    }
    expect(bad).toEqual([]);
  });

  it('kept image srcs never resolve offsite', () => {
    const bad: string[] = [];
    for (const p of prefixes) for (const h of hosts) {
      for (const mid of ['', 'frontend/public/', './frontend/public/', '../frontend/public/']) {
        const src = p + mid + h;
        const safe = safeMarkdownImageSrc(src);
        if (safe && origin(safe) !== base.origin && !/^[a-z][a-z0-9+.-]*:/i.test(safe)) bad.push(`${JSON.stringify(src)} -> ${safe}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
