import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { assertSafeOutputPath } = require('../frontend/scripts/safe-output-path.js');

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'og-safe-'));
  const outDir = path.join(root, 'public');
  const outside = path.join(root, 'outside');
  fs.mkdirSync(path.join(outDir, 'og', 'articles'), { recursive: true });
  fs.mkdirSync(outside);
  return { root, outDir, outside };
}

describe('assertSafeOutputPath', () => {
  it('accepts a regular path under the output directory', () => {
    const { root, outDir } = fixture();
    try {
      expect(assertSafeOutputPath(path.join(outDir, 'og', 'ok.png'), outDir))
        .toBe(path.join(outDir, 'og', 'ok.png'));
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('rejects symlinked files, symlinked parent directories and traversal', () => {
    const { root, outDir, outside } = fixture();
    try {
      const fileLink = path.join(outDir, 'og', 'file.png');
      fs.symlinkSync(path.join(outside, 'target.png'), fileLink);
      expect(() => assertSafeOutputPath(fileLink, outDir)).toThrow(/symlink/i);

      const dirLink = path.join(outDir, 'linked');
      fs.symlinkSync(outside, dirLink);
      expect(() => assertSafeOutputPath(path.join(dirLink, 'x.png'), outDir)).toThrow(/outside output directory|symlink/i);

      expect(() => assertSafeOutputPath(path.join(root, 'escape.png'), outDir)).toThrow(/outside output directory/i);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('accepts a path whose parent directories do not exist yet', () => {
    const { root, outDir } = fixture();
    try {
      expect(assertSafeOutputPath(path.join(outDir, 'og', 'new', 'ok.png'), outDir))
        .toBe(path.join(outDir, 'og', 'new', 'ok.png'));
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('rejects a symlinked parent directory that resolves inside the output directory', () => {
    const { root, outDir } = fixture();
    try {
      const dirLink = path.join(outDir, 'linked-inside');
      fs.symlinkSync(path.join(outDir, 'og'), dirLink);
      expect(() => assertSafeOutputPath(path.join(dirLink, 'x.png'), outDir)).toThrow(/symlink/i);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
