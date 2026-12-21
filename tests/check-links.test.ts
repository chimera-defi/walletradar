import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { expect, it } from 'vitest';

function fixture(html: string) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'check-links-'));
  fs.mkdirSync(path.join(tmp, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'out'), { recursive: true });
  fs.copyFileSync(path.resolve(__dirname, '../frontend/scripts/check-links.js'), path.join(tmp, 'scripts', 'check-links.js'));
  fs.writeFileSync(path.join(tmp, 'out', 'index.html'), html);
  return tmp;
}

function run(tmp: string) {
  return spawnSync(process.execPath, [path.join(tmp, 'scripts', 'check-links.js')], { cwd: tmp, encoding: 'utf8' });
}

it('accepts an internal link inside out/', () => {
  const tmp = fixture('<html><a href="/target/">x</a></html>');
  fs.mkdirSync(path.join(tmp, 'out', 'target'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'out', 'target', 'index.html'), '<html></html>');
  const result = run(tmp);
  expect(result.status).toBe(0);
});

it('reports malformed percent-encoding instead of crashing', () => {
  const tmp = fixture('<html><a href="/100%bad">x</a></html>');
  const result = run(tmp);
  expect(result.status).toBe(1);
  expect(result.stderr).toBe('');
  expect(result.stdout).toMatch(/missing target/);
  expect(result.stdout).not.toMatch(/URIError/);
});

it('does not resolve dot segments or encoded dot segments outside out/', () => {
  for (const href of ['../../../../../../../../etc/passwd', '/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/etc/passwd']) {
    const tmp = fixture(`<html><a href="/${href.replace(/^\//, '')}">x</a></html>`);
    const result = run(tmp);
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(/missing target/);
    expect(result.stdout).not.toMatch(/no broken internal links/);
  }
});
