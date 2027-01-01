import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

const scriptSource = path.resolve(__dirname, '../frontend/scripts/check-links.js');

function runCheckLinksWithFiles(files: Record<string, string>) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-check-links-'));
  tmpDirs.push(root);
  const frontend = path.join(root, 'frontend');
  fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(frontend, 'out'), { recursive: true });
  fs.copyFileSync(scriptSource, path.join(frontend, 'scripts', 'check-links.js'));
  fs.writeFileSync(path.join(frontend, 'secret.html'), '<span id="ok">outside</span>');
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(frontend, 'out', name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'check-links.js')], {
    cwd: frontend,
    encoding: 'utf8',
  });
  return result;
}

function runCheckLinks(href: string) {
  return runCheckLinksWithFiles({ 'index.html': `<a href="${href}">link</a>` });
}

describe('check-links path handling', () => {
  it.each(['/../secret.html#ok', '/%2e%2e/secret.html#ok', '../secret.html#ok'])(
    'does not resolve a link outside out/: %s',
    (href) => {
      const result = runCheckLinks(href);

      expect(result.status).not.toBe(0);
      expect(result.stdout).toMatch(/missing target/);
    },
  );

  it('resolves relative links from a non-index page against its directory', () => {
    const result = runCheckLinksWithFiles({
      'guide.html': '<p id="self">x</p><a href="other.html">other</a> <a href="?page=2#self">self</a>',
      'other.html': 'ok',
    });

    expect(result.status, result.stdout).toBe(0);
    expect(result.stdout).toMatch(/no broken internal links/);
  });

  it('still resolves a normal internal link', () => {
    const result = runCheckLinks('/');

    expect(result.status, result.stdout).toBe(0);
    expect(result.stdout).toMatch(/no broken internal links/);
  });

  it('does not resolve a symlink in out/ to a file outside out/', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-check-links-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(frontend, 'out'), { recursive: true });
    fs.copyFileSync(scriptSource, path.join(frontend, 'scripts', 'check-links.js'));
    fs.writeFileSync(path.join(frontend, 'secret.html'), '<span id="ok">outside</span>');
    fs.writeFileSync(path.join(frontend, 'out', 'index.html'), '<a href="/evil.html#ok">link</a>');
    fs.symlinkSync('../secret.html', path.join(frontend, 'out', 'evil.html'));

    const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'check-links.js')], {
      cwd: frontend,
      encoding: 'utf8',
    });

    expect(result.status).not.toBe(0);
    expect(result.stdout).toMatch(/missing target/);
  });
});
