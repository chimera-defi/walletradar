import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const scriptSource = path.resolve(__dirname, '../frontend/scripts/build-redirects.js');

const tmpDirs: string[] = [];

afterEach(() => {
  for (const root of tmpDirs.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

function runRedirects(entries: unknown[], setup?: (frontend: string) => void) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'redirects-'));
  tmpDirs.push(root);
  const frontend = path.join(root, 'frontend');
  fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'out', 'victim'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'out', 'evil.example'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'redirects'), { recursive: true });
  fs.writeFileSync(path.join(frontend, 'out', 'index.html'), '<title>Home</title>');
  fs.writeFileSync(path.join(frontend, 'out', 'victim', 'index.html'), '<title>Victim</title>');
  fs.writeFileSync(path.join(frontend, 'out', 'evil.example', 'index.html'), '<title>Evil</title>');
  fs.writeFileSync(path.join(frontend, 'redirects', 'test.json'), JSON.stringify(entries));
  if (setup) setup(frontend);
  const script = path.join(frontend, 'scripts', 'build-redirects.js');
  fs.copyFileSync(scriptSource, script);
  const result = spawnSync(process.execPath, [script], { cwd: frontend, encoding: 'utf8' });
  return { result, frontend };
}

describe('build-redirects path handling', () => {
  it('refuses a from path that escapes out/', () => {
    const { result, frontend } = runRedirects([{ from: '/../escaped/', to: '/victim/' }]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/must be local paths/);
    expect(fs.existsSync(path.join(frontend, 'escaped', 'index.html'))).toBe(false);
  });

  it('refuses a protocol-relative redirect target', () => {
    const { result, frontend } = runRedirects([{ from: '/old/', to: '//evil.example/' }]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/must be local paths/);
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
  });

  it.each(['/\t/evil.example/', '/%09/evil.example/', '/\\evil.example/'])('refuses a redirect target with control or backslash characters: %j', (to) => {
    const { result, frontend } = runRedirects([{ from: '/old/', to }]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/must be local paths/);
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
  });

  const listing = (dir: string): string[] => {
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
  };

  it.each([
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
  ])('adversarial redirect entry never writes outside out/: %j', (entries) => {
    const { result, frontend } = runRedirects(entries);
    const outside = listing(frontend).filter((p) => !p.startsWith('out') && p !== 'redirects' && p !== 'scripts');
    const outListing = listing(path.join(frontend, 'out'));
    const wroteOutside = outside.filter((p) => !['redirects', 'scripts', 'redirects/test.json', 'scripts/build-redirects.js'].includes(p) && !p.startsWith('redirects/') && !p.startsWith('scripts/'));
    expect(wroteOutside, `status=${result.status} stderr=${result.stderr} out=${outListing.join(',')}`).toEqual([]);
  });

  it('writes no stub or rule file when a later entry is invalid', () => {
    const { result, frontend } = runRedirects([
      { from: '/old/', to: '/victim/' },
      { from: '/../escaped/', to: '/victim/' },
    ]);
    expect(result.status).not.toBe(0);
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
    expect(fs.existsSync(path.join(frontend, 'out', 'amplify-redirects.json'))).toBe(false);
  });

  it('refuses duplicate from paths that resolve to the same stub', () => {
    const { result, frontend } = runRedirects([
      { from: '/old/', to: '/victim/' },
      { from: '/old//', to: '/evil.example/' },
    ]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/duplicate "from"/);
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
  });

  it('still builds a normal stub and Amplify rule', () => {
    const { result, frontend } = runRedirects([{ from: '/old/', to: '/victim/#details' }]);
    expect(result.status).toBe(0);
    const html = fs.readFileSync(path.join(frontend, 'out', 'old', 'index.html'), 'utf8');
    expect(html).toContain('data-redirect-stub');
    expect(html).toContain('location.replace("/victim/#details")');
  });

  it('refuses to write amplify-redirects.json through a symlink escaping out/', () => {
    const escape = fs.mkdtempSync(path.join(os.tmpdir(), 'redirect-escape-'));
    tmpDirs.push(escape);
    const victim = path.join(escape, 'victim.json');
    fs.writeFileSync(victim, 'ORIGINAL');
    const { result, frontend } = runRedirects([{ from: '/old/', to: '/victim/' }], (f) => {
      fs.symlinkSync(victim, path.join(f, 'out', 'amplify-redirects.json'));
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/amplify-redirects\.json resolves outside out\//);
    expect(fs.readFileSync(victim, 'utf8')).toBe('ORIGINAL');
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
  });

  it('refuses to write amplify-redirects.json through a dangling symlink in a symlinked directory escaping out/', () => {
    const escape = fs.mkdtempSync(path.join(os.tmpdir(), 'redirect-escape-'));
    tmpDirs.push(escape);
    const victim = path.join(escape, 'victim.json');
    const { result, frontend } = runRedirects([{ from: '/old/', to: '/victim/' }], (f) => {
      fs.symlinkSync(escape, path.join(f, 'out', 'dirlink'));
      fs.symlinkSync(path.join(f, 'out', 'dirlink', 'victim.json'), path.join(f, 'out', 'amplify-redirects.json'));
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/amplify-redirects\.json resolves outside out\//);
    expect(fs.existsSync(victim)).toBe(false);
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
  });

  it('refuses a redirect through a symlinked directory escaping out/', () => {
    const escape = fs.mkdtempSync(path.join(os.tmpdir(), 'redirect-escape-'));
    tmpDirs.push(escape);
    const { result, frontend } = runRedirects([{ from: '/old/', to: '/victim/' }], (f) => {
      fs.symlinkSync(escape, path.join(f, 'out', 'old'));
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/resolves outside out\//);
    expect(fs.existsSync(path.join(escape, 'index.html'))).toBe(false);
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
    expect(fs.existsSync(path.join(frontend, 'out', 'amplify-redirects.json'))).toBe(false);
  });
});
