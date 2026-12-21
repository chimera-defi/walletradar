import { describe, expect, it } from 'vitest';
import { safeMarkdownImageSrc } from '../frontend/src/lib/markdown-links';

describe('safeMarkdownImageSrc', () => {
  it('keeps same-origin paths and rewrites frontend/public paths', () => {
    expect(safeMarkdownImageSrc('/articles/a.png')).toBe('/articles/a.png');
    expect(safeMarkdownImageSrc('articles/a.png')).toBe('articles/a.png');
    expect(safeMarkdownImageSrc('./frontend/public/og-image.png')).toBe('/og-image.png');
    expect(safeMarkdownImageSrc('../frontend/public/og-image.png')).toBe('/og-image.png');
  });

  it.each([
    'https://evil.example/pixel.png',
    '//evil.example/pixel.png',
    '/\\evil.example/pixel.png',
    '/\\/evil.example/pixel.png',
    '\\\\evil.example/pixel.png',
    'data:image/svg+xml,<svg/>',
    ' https://evil.example/pixel.png',
    '/articles/\t.png',
  ])('drops a src that is not a same-origin path: %j', (src) => {
    expect(safeMarkdownImageSrc(src)).toBeUndefined();
  });
});
