import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const script = path.resolve(__dirname, '../frontend/scripts/export-brands.js');

describe('export-brands profile ids', () => {
  it('refuses a profile id that escapes out-brands without deleting the target', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-'));
    fs.mkdirSync(path.join(dir, 'victim'));
    fs.writeFileSync(path.join(dir, 'victim', 'keep.txt'), 'keep');
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
      name: 'x',
      scripts: { build: 'node -e "require(\'fs\').mkdirSync(\'out\')"' },
    }));
    fs.writeFileSync(path.join(dir, 'brand-exports.json'), JSON.stringify([
      { id: '../victim', displayName: 'Evil', baseUrl: 'https://example.com' },
    ]));
    const result = spawnSync(process.execPath, [script], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, npm_config_user_agent: '', npm_execpath: '' },
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/Invalid profile at index 0/);
    expect(fs.readFileSync(path.join(dir, 'victim', 'keep.txt'), 'utf8')).toBe('keep');
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
