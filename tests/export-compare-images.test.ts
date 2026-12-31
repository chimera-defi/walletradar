import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const script = path.resolve(__dirname, '../frontend/scripts/export-compare-images.js');
const png1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/l0yWAAAAAElFTkSuQmCC', 'base64');
const png2 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

const tmpDirs: string[] = [];

afterEach(() => {
  for (const root of tmpDirs.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

describe('export-compare-images idempotence', () => {
  it('succeeds when run twice', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-compare-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    const dir = path.join(frontend, 'out', 'compare', 'demo');
    fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(script, path.join(frontend, 'scripts', 'export-compare-images.js'));
    fs.writeFileSync(path.join(dir, 'index.html'), 'ok');
    fs.writeFileSync(path.join(dir, 'image'), png1);
    const run = () =>
      spawnSync(process.execPath, [path.join(frontend, 'scripts', 'export-compare-images.js')], {
        encoding: 'utf8',
      });
    const first = run();
    const second = run();
    expect(first.status, first.stderr).toBe(0);
    expect(second.status, second.stderr).toBe(0);
    expect(fs.existsSync(path.join(dir, 'image.png'))).toBe(true);
    expect(fs.existsSync(path.join(dir, 'image'))).toBe(false);
    fs.writeFileSync(path.join(dir, 'image'), png2);
    expect(run().status).toBe(0);
    expect(fs.readFileSync(path.join(dir, 'image.png')).equals(png2)).toBe(true);
  });

  it('rejects a non-PNG or truncated compare image', () => {
    for (const content of [Buffer.from('not a png file but longer than 24 bytes'), Buffer.from([0x89, 0x50, 0x4e, 0x47])]) {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-compare-'));
      tmpDirs.push(root);
      const frontend = path.join(root, 'frontend');
      const dir = path.join(frontend, 'out', 'compare', 'demo');
      fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
      fs.mkdirSync(dir, { recursive: true });
      fs.copyFileSync(script, path.join(frontend, 'scripts', 'export-compare-images.js'));
      fs.writeFileSync(path.join(dir, 'index.html'), 'ok');
      fs.writeFileSync(path.join(dir, 'image'), content);
      const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'export-compare-images.js')], {
        encoding: 'utf8',
      });
      expect(result.status).not.toBe(0);
      expect(result.stderr).toMatch(/Invalid compare image/);
      expect(fs.existsSync(path.join(dir, 'image.png'))).toBe(false);
    }
  });
});
