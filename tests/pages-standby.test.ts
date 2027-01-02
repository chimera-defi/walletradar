import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const scriptSource = path.resolve(__dirname, '../frontend/scripts/pages-standby.mjs');
const ymlSource = path.resolve(__dirname, '../customHttp.yml');
const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe('pages-standby', () => {
  it('handles a checkout path with spaces and injects the CSP meta tag', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pages standby '));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    const scriptDir = path.join(frontend, 'scripts');
    const out = path.join(frontend, 'out');
    fs.mkdirSync(scriptDir, { recursive: true });
    fs.mkdirSync(out, { recursive: true });
    fs.copyFileSync(scriptSource, path.join(scriptDir, 'pages-standby.mjs'));
    fs.copyFileSync(path.resolve(__dirname, '../frontend/scripts/safe-output-path.js'), path.join(scriptDir, 'safe-output-path.js'));
    fs.copyFileSync(ymlSource, path.join(root, 'customHttp.yml'));
    fs.writeFileSync(path.join(out, 'index.html'), '<html><head><title>x</title></head><body>ok</body></html>');

    const result = spawnSync(process.execPath, [path.join(scriptDir, 'pages-standby.mjs')], { encoding: 'utf8' });

    expect(result.status, result.stderr).toBe(0);
    expect(fs.readFileSync(path.join(out, 'CNAME'), 'utf8')).toBe('walletradar.org\n');
    expect(fs.existsSync(path.join(out, '.nojekyll'))).toBe(true);
    expect(fs.readFileSync(path.join(out, 'index.html'), 'utf8')).toContain('http-equiv="Content-Security-Policy"');
  });

  it('does not mistake a <header> for a <head>', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-standby-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    const scriptDir = path.join(frontend, 'scripts');
    const out = path.join(frontend, 'out');
    fs.mkdirSync(scriptDir, { recursive: true });
    fs.mkdirSync(out, { recursive: true });
    fs.copyFileSync(scriptSource, path.join(scriptDir, 'pages-standby.mjs'));
    fs.copyFileSync(path.resolve(__dirname, '../frontend/scripts/safe-output-path.js'), path.join(scriptDir, 'safe-output-path.js'));
    fs.copyFileSync(ymlSource, path.join(root, 'customHttp.yml'));
    const html = '<html><body><header>h</header></body></html>';
    fs.writeFileSync(path.join(out, 'index.html'), html);

    const result = spawnSync(process.execPath, [path.join(scriptDir, 'pages-standby.mjs')], { encoding: 'utf8' });

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('no <head>');
    expect(fs.readFileSync(path.join(out, 'index.html'), 'utf8')).toBe(html);
  });

  it('refuses to write through a symlinked page', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-standby-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    const scriptDir = path.join(frontend, 'scripts');
    const out = path.join(frontend, 'out');
    fs.mkdirSync(scriptDir, { recursive: true });
    fs.mkdirSync(out, { recursive: true });
    fs.copyFileSync(scriptSource, path.join(scriptDir, 'pages-standby.mjs'));
    fs.copyFileSync(path.resolve(__dirname, '../frontend/scripts/safe-output-path.js'), path.join(scriptDir, 'safe-output-path.js'));
    fs.copyFileSync(ymlSource, path.join(root, 'customHttp.yml'));
    const outside = path.join(root, 'outside.html');
    fs.writeFileSync(outside, '<html><head></head></html>');
    fs.symlinkSync(outside, path.join(out, 'index.html'));

    const result = spawnSync(process.execPath, [path.join(scriptDir, 'pages-standby.mjs')], { encoding: 'utf8' });

    expect(result.status).not.toBe(0);
    expect(fs.readFileSync(outside, 'utf8')).toBe('<html><head></head></html>');
  });
});
