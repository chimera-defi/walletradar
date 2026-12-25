import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const script = path.resolve(__dirname, '../frontend/scripts/export-compare-images.js');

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
    fs.writeFileSync(path.join(dir, 'image'), 'png');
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
    fs.writeFileSync(path.join(dir, 'image'), 'fresh');
    expect(run().status).toBe(0);
    expect(fs.readFileSync(path.join(dir, 'image.png'), 'utf8')).toBe('fresh');
  });
});
