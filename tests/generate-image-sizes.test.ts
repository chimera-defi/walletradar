import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const script = path.resolve(__dirname, '../frontend/scripts/generate-image-sizes.js');

const tmpDirs: string[] = [];

afterEach(() => {
  for (const root of tmpDirs.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

describe('generate-image-sizes validation', () => {
  it('rejects a non-PNG or truncated .png without writing sizes', () => {
    for (const content of [Buffer.from('not a png file but longer than 24 bytes'), Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.from('89504e470d0a1a0a0000000d49484452' + '00'.repeat(17), 'hex'), Buffer.from('89504e470d0a1a0a0000000d494844520000000100000001', 'hex'), Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489', 'hex')]) {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-sizes-'));
      tmpDirs.push(root);
      const frontend = path.join(root, 'frontend');
      fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
      fs.mkdirSync(path.join(frontend, 'public', 'articles'), { recursive: true });
      fs.mkdirSync(path.join(frontend, 'src', 'lib'), { recursive: true });
      fs.copyFileSync(script, path.join(frontend, 'scripts', 'generate-image-sizes.js'));
      fs.writeFileSync(path.join(frontend, 'public', 'articles', 'bad.png'), content);
      const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'generate-image-sizes.js')], {
        encoding: 'utf8',
      });
      expect(result.status).not.toBe(0);
      expect(result.stderr).toMatch(/Invalid PNG/);
      expect(fs.existsSync(path.join(frontend, 'src', 'lib', 'article-image-sizes.json'))).toBe(false);
    }
  });
});
