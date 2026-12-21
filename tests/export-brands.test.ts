import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const script = path.resolve(__dirname, '../frontend/scripts/export-brands.js');

function runExport(profiles: unknown[]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-brand-export-'));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
    name: 'brand-export-fixture',
    private: true,
    scripts: {
      build: 'node -e "require(\'fs\').mkdirSync(\'out\',{recursive:true});require(\'fs\').writeFileSync(\'out/index.html\',\'ok\')"',
    },
  }));
  fs.writeFileSync(path.join(dir, 'brand-exports.json'), JSON.stringify(profiles));
  fs.mkdirSync(path.join(dir, 'victim'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'victim', 'keep.txt'), 'keep');
  const result = spawnSync(process.execPath, [script], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, npm_config_user_agent: '', npm_execpath: '' },
  });
  return { dir, result };
}

describe('export-brands profile ids', () => {
  it('refuses an id that escapes out-brands before deleting anything', () => {
    const { dir, result } = runExport([{ id: '../victim', displayName: 'Evil', baseUrl: 'https://example.com' }]);

    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/Invalid profile at index 0/);
    expect(fs.readFileSync(path.join(dir, 'victim', 'keep.txt'), 'utf8')).toBe('keep');
    expect(fs.existsSync(path.join(dir, 'out-brands'))).toBe(false);
  });

  it('still exports a normal id inside out-brands', () => {
    const { dir, result } = runExport([{ id: 'example', displayName: 'Example', baseUrl: 'https://example.com' }]);

    expect(result.status, result.stderr).toBe(0);
    expect(fs.readFileSync(path.join(dir, 'out-brands', 'example', 'index.html'), 'utf8')).toBe('ok');
  });
});
