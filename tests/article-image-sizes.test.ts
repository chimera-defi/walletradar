/**
 * The markdown renderer gives next/image real dimensions from
 * frontend/src/lib/article-image-sizes.json. Keep it in sync with the files.
 * Fix drift with: cd frontend && bun run generate-image-sizes
 */
import fs from 'fs';
import path from 'path';
import os from 'node:os';
import { describe, it, expect } from 'vitest';
import sizes from '../frontend/src/lib/article-image-sizes.json';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { pngSize } = require('../frontend/scripts/generate-image-sizes.js');
const root = path.resolve(__dirname, '..');
const pub = path.join(root, 'frontend', 'public');
const manifest = sizes as Record<string, { width: number; height: number }>;

describe('article image sizes', () => {
  it('matches the PNG header of every listed file', () => {
    expect(Object.keys(manifest).length).toBeGreaterThan(0);
    for (const [src, size] of Object.entries(manifest)) {
      const head = fs.readFileSync(path.join(pub, src)).subarray(0, 24);
      expect({ src, width: head.readUInt32BE(16), height: head.readUInt32BE(20) }).toEqual({ src, ...size });
    }
  });

  it('lists every /articles/ image referenced from articles/*.md', () => {
    const dir = path.join(root, 'articles');
    for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.md'))) {
      const text = fs.readFileSync(path.join(dir, f), 'utf8');
      for (const m of text.matchAll(/!\[[^\]]*\]\((\/articles\/[^)\s]+)\)/g)) {
        expect(manifest[m[1]], `${f}: ${m[1]}`).toBeDefined();
      }
    }
  });
  it('rejects truncated or non-PNG inputs instead of inventing dimensions', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'png-size-'));
    const fake = path.join(dir, 'fake.png');
    const tiny = path.join(dir, 'tiny.png');
    fs.writeFileSync(fake, 'not a png, but long enough for offsets');
    fs.writeFileSync(tiny, 'x');
    expect(() => pngSize(fake)).toThrow(/invalid PNG header/);
    expect(() => pngSize(tiny)).toThrow(/invalid PNG header/);
  });
});
