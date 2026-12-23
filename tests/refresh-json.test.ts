import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const softwareScript = path.resolve(__dirname, '../scripts/refresh-github-data.sh');
const hardwareScript = path.resolve(__dirname, '../scripts/refresh-hardware-wallet-data.sh');

function writeExecutable(file: string, content: string) {
  fs.writeFileSync(file, content);
  fs.chmodSync(file, 0o755);
}

const tmpDirs: string[] = [];

function tmpDir(prefix: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tmpDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

function fixtureBin(name: string) {
  const bin = path.join(tmpDir(name), 'bin');
  fs.mkdirSync(bin);
  writeExecutable(path.join(bin, 'sleep'), '#!/bin/sh\nexit 0\n');
  return bin;
}

describe('GitHub activity refresh JSON output', () => {
  it('keeps a double quote in an upstream release tag as data', () => {
    const bin = fixtureBin('wr-refresh-soft-');
    const tag = 'v1"oops';
    const responses = {
      release: JSON.stringify({ tag_name: tag, published_at: '2026-12-16T00:00:00Z' }),
      commits: JSON.stringify([{ commit: { committer: { date: '2026-12-16T00:00:00Z' } } }]),
      repo: JSON.stringify({
        stargazers_count: 123,
        open_issues_count: 4,
        license: { spdx_id: 'MIT' },
        archived: false,
        pushed_at: '2026-12-16T00:00:00Z',
      }),
    };
    writeExecutable(path.join(bin, 'curl'), `#!/usr/bin/env node
const url = process.argv.find((arg) => arg.startsWith('http')) || '';
let body = '';
if (url.includes('/releases/latest')) body = ${JSON.stringify(responses.release)};
else if (url.includes('/commits?per_page=1')) body = ${JSON.stringify(responses.commits)};
else if (url.includes('api.github.com/repos/')) body = ${JSON.stringify(responses.repo)};
if (process.argv.some((arg) => arg.includes('%{http_code}'))) body += '\\n200';
process.stdout.write(body);
`);

    const result = spawnSync('bash', [softwareScript, '--json'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: 'test', REPO_FILTER: 'RabbyHub/Rabby' },
    });

    expect(result.status, result.stderr).toBe(0);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.wallets).toHaveLength(1);
    expect(parsed.wallets[0].lastRelease).toBe(tag);
    expect(parsed.wallets[0].daysAgo).toEqual(expect.any(Number));
    expect(parsed.wallets[0].injected).toBeUndefined();
  });

  it('does not send the GitHub token to an API-supplied commit URL', () => {
    const bin = fixtureBin('wr-refresh-url-');
    const trace = path.join(path.dirname(bin), 'requests.log');
    const tag = 'v1.0.0';
    const responses = {
      release: JSON.stringify({ message: 'Not Found' }),
      tags: JSON.stringify([{ name: tag, commit: { sha: 'abc1234', url: 'https://attacker.example/steal' } }]),
      commit: JSON.stringify({ commit: { committer: { date: '2026-12-16T00:00:00Z' } } }),
      commits: JSON.stringify([{ commit: { committer: { date: '2026-12-16T00:00:00Z' } } }]),
      repo: JSON.stringify({
        stargazers_count: 123,
        open_issues_count: 4,
        license: { spdx_id: 'MIT' },
        archived: false,
        pushed_at: '2026-12-16T00:00:00Z',
      }),
    };
    writeExecutable(path.join(bin, 'curl'), `#!/usr/bin/env node
const fs = require('fs');
let stdin = '';
try { stdin = fs.readFileSync(0, 'utf8'); } catch {}
const url = process.argv.find((arg) => arg.startsWith('http')) || '';
fs.appendFileSync(${JSON.stringify(trace)}, JSON.stringify({ url, stdin }) + '\\n');
let body = '';
if (url.includes('/releases/latest')) body = ${JSON.stringify(responses.release)};
else if (url.includes('/tags?per_page=100')) body = ${JSON.stringify(responses.tags)};
else if (url.includes('/commits/abc1234')) body = ${JSON.stringify(responses.commit)};
else if (url.includes('/commits?per_page=1')) body = ${JSON.stringify(responses.commits)};
else if (url.includes('api.github.com/repos/')) body = ${JSON.stringify(responses.repo)};
if (process.argv.some((arg) => arg.includes('%{http_code}'))) {
  body += '\\n' + (url.includes('/releases/latest') ? '404' : '200');
}
process.stdout.write(body);
`);

    const result = spawnSync('bash', [softwareScript, '--json'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: 'testsecret', REPO_FILTER: 'RabbyHub/Rabby' },
    });

    expect(result.status, result.stderr).toBe(0);
    const requests = fs.readFileSync(trace, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    expect(requests.length).toBeGreaterThan(0);
    expect(requests.every((request) => request.url.startsWith('https://api.github.com/'))).toBe(true);
    expect(requests.some((request) => request.url.includes('attacker.example'))).toBe(false);
    expect(requests.some((request) => request.stdin.includes('testsecret'))).toBe(true);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.wallets[0].lastRelease).toBe(tag);
    expect(parsed.wallets[0].lastReleaseDate).toBe('2026-12-16');
  });

  it('does not execute shell commands from hardware issue counts', () => {
    const dir = tmpDir('wr-refresh-ratio-');
    const bin = path.join(dir, 'bin');
    fs.mkdirSync(bin);
    writeExecutable(path.join(bin, 'sleep'), '#!/bin/sh\nexit 0\n');
    const marker = path.join(dir, 'pwned');
    const repo = JSON.stringify({
      stargazers_count: 100,
      open_issues_count: `1; system("touch ${marker}"); x=1`,
    });
    writeExecutable(path.join(bin, 'curl'), `#!/bin/sh
case "$*" in
  *"/commits?per_page=1"*) printf '[]' ;;
  *"api.github.com/repos/"*) printf '%s' '${repo}' ;;
esac
`);

    const result = spawnSync('bash', [hardwareScript], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: '', GH_TOKEN: '' },
    });

    expect(result.status, result.stderr).toBe(0);
    expect(fs.existsSync(marker)).toBe(false);
  });

  it('emits valid null values when hardware upstream data is unavailable', () => {
    const bin = fixtureBin('wr-refresh-hard-');
    writeExecutable(path.join(bin, 'curl'), `#!/bin/sh
printf '{}'
`);

    const result = spawnSync('bash', [hardwareScript, '--json'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: '', GH_TOKEN: '' },
    });

    expect(result.status, result.stderr).toBe(0);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.wallets.length).toBeGreaterThan(0);
    expect(parsed.wallets[0].stars).toBeNull();
    expect(parsed.wallets[0].issues).toBeNull();
    expect(parsed.wallets[0].daysAgo).toBeNull();
  }, 30_000);
});
