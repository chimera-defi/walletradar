import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const scriptSource = path.resolve(__dirname, '../frontend/scripts/build-redirects.js');

const tmpRoots: string[] = [];

afterEach(() => {
  for (const root of tmpRoots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

function runRedirects(entries: unknown[]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-redirects-'));
  tmpRoots.push(root);
  const frontend = path.join(root, 'frontend');
  fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'out', 'victim'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'redirects'), { recursive: true });
  fs.writeFileSync(path.join(frontend, 'out', 'victim', 'index.html'), '<title>Victim</title>');
  fs.writeFileSync(path.join(frontend, 'redirects', 'test.json'), JSON.stringify(entries));
  fs.copyFileSync(scriptSource, path.join(frontend, 'scripts', 'build-redirects.js'));
  const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'build-redirects.js')], { cwd: frontend, encoding: 'utf8' });
  return { result, frontend };
}

function listing(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string, rel: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const r = path.posix.join(rel, e.name);
      out.push(r);
      if (e.isDirectory()) walk(path.join(d, e.name), r);
    }
  };
  walk(dir, '');
  return out.sort();
}

const cases: unknown[][] = [
  [{ from: '/%2e%2e/escaped/', to: '/victim/' }],
  [{ from: '/.%2e/escaped/', to: '/victim/' }],
  [{ from: '/foo/%2e%2e%2fescaped/', to: '/victim/' }],
  [{ from: '/..%5cescaped/', to: '/victim/' }],
  [{ from: '/%00escaped/', to: '/victim/' }],
  [{ from: '/old/', to: '/%2e%2e/escaped/' }],
  [{ from: '/old/', to: '/victim/..%2f..%2fescaped/' }],
  [{ from: '/old/', to: '/victim/%2e%2e/%2e%2e/escaped/' }],
  [{ from: '/old/', to: '/%252e%252e/escaped/' }],
  [{ from: '/old/', to: '/victim/#/../../escaped/' }],
  [{ from: '/old/', to: '/victim/?x/../../escaped' }],
  [{ from: '/old/', to: '/C:/escaped/' }],
];

describe('adversarial redirect entries never write outside out/', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c]))('%s', (_label, entries) => {
    const { result, frontend } = runRedirects(entries as unknown[]);
    const outside = listing(frontend).filter((p) => !p.startsWith('out') && p !== 'redirects' && p !== 'scripts');
    const outListing = listing(path.join(frontend, 'out'));
    const wroteOutside = outside.filter((p) => !['redirects', 'scripts', 'redirects/test.json', 'scripts/build-redirects.js'].includes(p) && !p.startsWith('redirects/') && !p.startsWith('scripts/'));
    expect(wroteOutside, `status=${result.status} stderr=${result.stderr} out=${outListing.join(',')}`).toEqual([]);
  });
});
