import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

const scriptSource = path.resolve(__dirname, '../frontend/scripts/verify-build-output.js');

function buildOut(entry: { from: string; to: string }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-verify-out-'));
  tmpDirs.push(root);
  const frontend = path.join(root, 'frontend');
  const out = path.join(frontend, 'out');
  const write = (rel: string, text: string) => {
    const file = path.join(out, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  };
  fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'redirects'), { recursive: true });
  fs.copyFileSync(scriptSource, path.join(frontend, 'scripts', 'verify-build-output.js'));
  const origin = 'https://walletradar.org';
  const page = (title: string, pathname: string) =>
    `<html><head><title>${title}</title><link rel="canonical" href="${origin}${pathname}"/><meta name="description" content="${title} description"/></head><body>${title}</body></html>`;
  const pages: [string, string, string][] = [
    ['index.html', 'Home', '/'],
    ['explore/index.html', 'Explore', '/explore/'],
    ['wallets/software/a/index.html', 'Software', '/wallets/software/a/'],
    ['wallets/hardware/bitbox02/index.html', 'Bitbox02', '/wallets/hardware/bitbox02/'],
    ['wallets/hardware/a/index.html', 'Hardware', '/wallets/hardware/a/'],
    ['wallets/cards/a/index.html', 'Cards', '/wallets/cards/a/'],
    ['wallets/qr-payments/bitpay/index.html', 'BitPay', '/wallets/qr-payments/bitpay/'],
    ['docs/a/index.html', 'Docs', '/docs/a/'],
    ['articles/a/index.html', 'Articles', '/articles/a/'],
    ['victim/index.html', 'Victim', '/victim/'],
  ];
  write('index.html', page('Home', '/').replace('<head>', '<head><meta http-equiv="Content-Security-Policy" content="default-src &#x27;self&#x27;; frame-ancestors &#x27;none&#x27;">'));
  write('404.html', 'Page Not Found');
  write('robots.txt', 'User-agent: *');
  write('sitemap.xml', '<urlset>' + pages.map(([, , pathname]) => `<url><loc>${origin}${pathname}</loc></url>`).join('') + '</urlset>');
  for (const [rel, title, pathname] of pages.slice(1)) write(rel, page(title, pathname));
  write('amplify-redirects.json', '[{},{}]');
  write('old/index.html', '<html data-redirect-stub></html>');
  fs.writeFileSync(
    path.join(root, 'customHttp.yml'),
    "applications:\n  - appRoot: frontend\n    customHeaders:\n      - pattern: '**/*'\n        headers:\n          - key: 'Content-Security-Policy'\n            value: \"default-src 'self'; frame-ancestors 'none'\"\n",
  );
  fs.writeFileSync(path.join(frontend, 'redirects', 'test.json'), JSON.stringify([entry]));
  return { frontend, root };
}

function run(frontend: string) {
  return spawnSync(process.execPath, [path.join(frontend, 'scripts', 'verify-build-output.js')], {
    cwd: frontend,
    encoding: 'utf8',
  });
}

describe('verify-build-output path handling', () => {
  it('refuses a redirect entry that resolves outside out/', () => {
    const { frontend } = buildOut({ from: '/../victim/', to: '/victim/' });
    fs.mkdirSync(path.join(frontend, 'victim'), { recursive: true });
    fs.writeFileSync(path.join(frontend, 'victim', 'index.html'), '<html data-redirect-stub></html>');

    const result = run(frontend);

    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/redirect stub path escapes out\/ for \/\.\.\/victim\//);
  });

  it('still accepts a normal redirect entry', () => {
    const { frontend } = buildOut({ from: '/old/', to: '/victim/' });

    const result = run(frontend);

    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toMatch(/Build output OK/);
  });

  it('reports a missing compare sitemap page cleanly', () => {
    const { frontend } = buildOut({ from: '/old/', to: '/victim/' });
    const sitemap = path.join(frontend, 'out', 'sitemap.xml');
    const xml = fs.readFileSync(sitemap, 'utf8').replace(
      '</urlset>',
      '<url><loc>https://walletradar.org/compare/a-vs-b/</loc></url></urlset>',
    );
    fs.writeFileSync(sitemap, xml);

    const result = run(frontend);

    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/<loc> has no built page: https:\/\/walletradar.org\/compare\/a-vs-b\//);
    expect(result.stderr).not.toMatch(/ENOENT/);
  });

  it('ignores symlinks inside out/ instead of reading outside it', () => {
    const { frontend, root } = buildOut({ from: '/old/', to: '/victim/' });
    fs.writeFileSync(path.join(root, 'secret.html'), '<html><head><title>Secret</title><link rel="canonical" href="https://evil.example/secret/"/></head></html>');
    fs.symlinkSync(path.join(root, 'secret.html'), path.join(frontend, 'out', 'evil.html'));
    fs.symlinkSync(root, path.join(frontend, 'out', 'dirlink.html'));

    const result = run(frontend);

    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toMatch(/Build output OK/);
    expect(result.stderr).not.toMatch(/evil\.example/);
  });
});
