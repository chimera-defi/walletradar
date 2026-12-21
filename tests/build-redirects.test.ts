import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const scriptSource = path.resolve(__dirname, '../frontend/scripts/build-redirects.js');

function runRedirects(entries: unknown[]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-redirects-'));
  const frontend = path.join(root, 'frontend');
  fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'out', 'victim'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'out', 'evil.example'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'redirects'), { recursive: true });
  fs.writeFileSync(path.join(frontend, 'out', 'index.html'), '<title>Home</title>');
  fs.writeFileSync(path.join(frontend, 'out', 'victim', 'index.html'), '<title>Victim</title>');
  fs.writeFileSync(path.join(frontend, 'out', 'evil.example', 'index.html'), '<title>Evil</title>');
  fs.writeFileSync(path.join(frontend, 'redirects', 'test.json'), JSON.stringify(entries));
  const script = path.join(frontend, 'scripts', 'build-redirects.js');
  fs.copyFileSync(scriptSource, script);
  const result = spawnSync(process.execPath, [script], { cwd: frontend, encoding: 'utf8' });
  return { result, frontend };
}

describe('build-redirects path handling', () => {
  it('refuses a from path that escapes out/', () => {
    const { result, frontend } = runRedirects([{ from: '/../escaped/', to: '/victim/' }]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/must not contain dot segments/);
    expect(fs.existsSync(path.join(frontend, 'escaped', 'index.html'))).toBe(false);
    fs.rmSync(path.dirname(frontend), { recursive: true, force: true });
  });

  it('refuses a protocol-relative redirect target even when a matching local file exists', () => {
    const { result, frontend } = runRedirects([{ from: '/old/', to: '//evil.example/' }]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/must be local paths/);
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
    fs.rmSync(path.dirname(frontend), { recursive: true, force: true });
  });

  it.each(['/\t/evil.example/', '/%09/evil.example/', '/\\evil.example/'])('refuses a redirect target with control or backslash characters: %j', (to) => {
    const { result, frontend } = runRedirects([{ from: '/old/', to }]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/must be local paths/);
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
    fs.rmSync(path.dirname(frontend), { recursive: true, force: true });
  });

  it.each(['/%2e%2e/victim/', '/%2e%2e/escaped/'])('rejects encoded traversal in redirect targets: %j', (to) => {
    const { result, frontend } = runRedirects([{ from: '/old/', to }]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/must not contain dot segments/);
    expect(fs.existsSync(path.join(frontend, 'out', 'old', 'index.html'))).toBe(false);
    fs.rmSync(path.dirname(frontend), { recursive: true, force: true });
  });

  it('still builds a normal stub and Amplify rule', () => {
    const { result, frontend } = runRedirects([{ from: '/old/', to: '/victim/#details' }]);
    expect(result.status, result.stderr).toBe(0);
    const html = fs.readFileSync(path.join(frontend, 'out', 'old', 'index.html'), 'utf8');
    expect(html).toContain('data-redirect-stub');
    expect(html).toContain('location.replace("/victim/#details")');
    fs.rmSync(path.dirname(frontend), { recursive: true, force: true });
  });
});

function fixture(entries: object[]) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'redirects-'));
  fs.mkdirSync(path.join(tmp, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'out', 'target'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'redirects'), { recursive: true });
  fs.copyFileSync(path.resolve(__dirname, '../frontend/scripts/build-redirects.js'), path.join(tmp, 'scripts', 'build-redirects.js'));
  fs.writeFileSync(path.join(tmp, 'out', 'target', 'index.html'), '<html><title>Target</title></html>');
  fs.writeFileSync(path.join(tmp, 'redirects', 'x.json'), JSON.stringify(entries));
  return tmp;
}

function run(tmp: string) {
  return spawnSync(process.execPath, [path.join(tmp, 'scripts', 'build-redirects.js')], { cwd: tmp, encoding: 'utf8' });
}

it('builds a valid redirect stub', () => {
  const tmp = fixture([{ from: '/old/', to: '/target/' }]);
  const result = run(tmp);
  expect(result.status).toBe(0);
  expect(fs.readFileSync(path.join(tmp, 'out', 'old', 'index.html'), 'utf8')).toContain('data-redirect-stub');
});

it('rejects dot-segment traversal instead of writing outside out/', () => {
  const tmp = fixture([{ from: '/../escaped/', to: '/target/' }]);
  const result = run(tmp);
  expect(result.status).toBe(1);
  expect(result.stderr).toMatch(/must not contain dot segments/);
  expect(fs.existsSync(path.join(tmp, 'escaped', 'index.html'))).toBe(false);
});

it('rejects encoded traversal in redirect targets', () => {
  const tmp = fixture([{ from: '/old/', to: '/%2e%2e/escaped/' }]);
  const result = run(tmp);
  expect(result.status).toBe(1);
  expect(result.stderr).toMatch(/must not contain dot segments/);
});
