import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const script = path.resolve(__dirname, '../frontend/scripts/export-brands.js');

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

function run(profiles: unknown[]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-'));
  tmpDirs.push(dir);
  fs.mkdirSync(path.join(dir, 'victim'));
  fs.writeFileSync(path.join(dir, 'victim', 'keep.txt'), 'keep');
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
    name: 'x',
    scripts: { build: 'node -e "const fs=require(\'fs\');fs.mkdirSync(\'out\');fs.writeFileSync(\'out/index.html\',\'ok\');fs.writeFileSync(\'out/llms.txt\',\'https://walletradar.org/docs/\')"' },
  }));
  fs.writeFileSync(path.join(dir, 'brand-exports.json'), JSON.stringify(profiles));
  const result = spawnSync(process.execPath, [script], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, npm_config_user_agent: '', npm_execpath: '' },
  });
  return { result, dir };
}

describe('export-brands profile ids', () => {
  it('refuses a profile id that escapes out-brands without deleting the target', () => {
    const { result, dir } = run([{ id: '../victim', displayName: 'Evil', baseUrl: 'https://example.com' }]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/Invalid profile at index 0/);
    expect(fs.readFileSync(path.join(dir, 'victim', 'keep.txt'), 'utf8')).toBe('keep');
  });

  it('still exports a normal profile id inside out-brands', () => {
    const { result, dir } = run([{ id: 'example', displayName: 'Example', baseUrl: 'https://example.com' }]);
    expect(result.status, result.stderr).toBe(0);
    expect(fs.existsSync(path.join(dir, 'out-brands', 'example', 'index.html'))).toBe(true);
  });

  it('patches the full base URL including its path', () => {
    const { result, dir } = run([{ id: 'sub', displayName: 'Wallet Radar', baseUrl: 'https://example.com/sub' }]);
    expect(result.status, result.stderr).toBe(0);
    expect(fs.readFileSync(path.join(dir, 'out-brands', 'sub', 'llms.txt'), 'utf8')).toBe('https://example.com/sub/docs/');
  });
});
