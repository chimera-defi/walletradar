import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { expect, it } from 'vitest';

function fixture(writeImage = true) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'compare-images-'));
  const dir = path.join(tmp, 'out', 'compare', 'a-vs-b');
  fs.mkdirSync(path.join(tmp, 'scripts'), { recursive: true });
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.resolve(__dirname, '../frontend/scripts/export-compare-images.js'), path.join(tmp, 'scripts', 'export-compare-images.js'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<html></html>');
  if (writeImage) fs.writeFileSync(path.join(dir, 'image'), 'png');
  return { tmp, dir };
}

function run(tmp: string) {
  return spawnSync(process.execPath, [path.join(tmp, 'scripts', 'export-compare-images.js')], { cwd: tmp, encoding: 'utf8' });
}

it('is idempotent when retried on the same export', () => {
  const { tmp, dir } = fixture();
  expect(run(tmp).status).toBe(0);
  expect(run(tmp).status).toBe(0);
  expect(fs.readFileSync(path.join(dir, 'image.png'), 'utf8')).toBe('png');
});

it('still fails when neither image form exists', () => {
  const { tmp } = fixture(false);
  const result = run(tmp);
  expect(result.status).toBe(1);
  expect(result.stderr).toMatch(/Missing compare image/);
});
