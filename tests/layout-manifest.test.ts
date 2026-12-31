import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..');

describe('layout manifest link', () => {
  it('is left to the manifest metadata route so the built head has one manifest link', () => {
    const layout = fs.readFileSync(path.join(root, 'frontend/src/app/layout.tsx'), 'utf8');
    expect(fs.existsSync(path.join(root, 'frontend/src/app/manifest.ts'))).toBe(true);
    expect(layout).not.toMatch(/<link[^>]*rel="manifest"/);
  });
});
