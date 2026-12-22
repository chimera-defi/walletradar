import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const scriptSource = path.resolve(__dirname, '../frontend/scripts/verify-build-output.js');

function buildOut(entry: { from: string; to: string }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-verify-out-'));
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
  write('index.html', '<title>Home</title>');
  write('404.html', 'Page Not Found');
  write('robots.txt', 'User-agent: *');
  write('sitemap.xml', '<urlset><url><loc>https://walletradar.org/</loc></url></urlset>');
  write('explore/index.html', '<title>Explore</title>');
  write('wallets/software/a/index.html', '<title>Software</title>');
  write('wallets/hardware/bitbox02/index.html', '<title>Bitbox02</title>');
  write('wallets/hardware/a/index.html', '<title>Hardware</title>');
  write('wallets/cards/a/index.html', '<title>Cards</title>');
  write('wallets/qr-payments/bitpay/index.html', '<title>BitPay</title>');
  write('docs/a/index.html', '<title>Docs</title>');
  write('articles/a/index.html', '<title>Articles</title>');
  write('amplify-redirects.json', '[{},{}]');
  write('old/index.html', '<html data-redirect-stub></html>');
  write('victim/index.html', '<title>Victim</title>');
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
});
