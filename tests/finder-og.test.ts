import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..');
const png = (name: string) => fs.readFileSync(path.join(root, 'frontend', 'public', name));
const page = (rel: string) => fs.readFileSync(path.join(root, 'frontend', 'src', 'app', rel, 'page.tsx'), 'utf8');

describe('finder page OG images', () => {
  it.each([
    ['og-find.png', 'find', '/og-find.png'],
    ['og-cards-find.png', 'cards/find', '/og-cards-find.png'],
  ])('%s is a valid 1200x630 PNG and its page points at it', (file, route, urlPath) => {
    const buf = png(file);
    expect(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true);
    expect(buf.toString('latin1', 12, 16)).toBe('IHDR');
    expect({ width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }).toEqual({ width: 1200, height: 630 });
    expect(buf.toString('latin1', buf.length - 8, buf.length - 4)).toBe('IEND');

    const source = page(route);
    expect(source).toContain(urlPath);
    expect(source).not.toContain('/og-image.png');
  });

  it('generates both images from the OG script', () => {
    const script = fs.readFileSync(path.join(root, 'frontend', 'scripts', 'generate-og-images.js'), 'utf8');
    expect(script).toContain("saveCanvas(generateFindImage(), 'og-find.png')");
    expect(script).toContain("saveCanvas(generateCardsFindImage(), 'og-cards-find.png')");
  });
});
