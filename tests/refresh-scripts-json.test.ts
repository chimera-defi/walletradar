/**
 * Offline regression test for the refresh scripts' machine-readable output.
 * A disappeared/private repo must degrade to null fields, not invalid JSON.
 * Run with: bunx vitest run tests/refresh-scripts-json.test.ts
 */
import { afterEach, describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import fs, { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os, { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { applyToMarkdown } = require('../scripts/apply_activity.js');
const root = path.resolve(__dirname, '..');
const softwareScript = path.resolve(__dirname, '../scripts/refresh-github-data.sh');
const hardwareScript = path.resolve(__dirname, '../scripts/refresh-hardware-wallet-data.sh');
const maliciousTag = 'v1" , "injected": true, "x":"';

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const SOFTWARE_TABLE = `# x
| Wallet | Score | Rec | Best For | Active | Chains | Devices | Core | RPC | License | API | Audits | Tx Sim | Account | Rel/Mo | Testnets | Scam | ENS/Naming | HW | Funding | GitHub |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**Gone**](https://x) | 1 | 🟢 | test | ✅ Active | /chains/eth | 📱 | ✅ Full | ✅ Full | ✅ MIT | ✅ Open | ✅ 2026 | ✅ | EOA | 1 | ✅ | ✅ Full | Full | ✅ | 🟢 Self | [repo](https://github.com/o/x) |
`;

const HARDWARE_TABLE = `# x
| Wallet | Score | Rec | Activity | Secure Elem | Air-Gap | Open Source | Display | Price | Conn | Founded | Funding | GitHub |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**GoneHW**](https://x) | 1 | 🟢 | ✅ Active | ✅ SE | ✅ Full | ✅ Full | LCD | ~$1 | QR | 2020 | 🟢 Self | [repo](https://github.com/o/x) |
`;

const FAKE_CURL = `#!/bin/sh
url=""
for a in "$@"; do url="$a"; done
case "$url" in
  *releases/latest) printf '{}\\n404\\n' ;;
  *'/repos/o/x/tags?per_page=100') printf '[]\\n' ;;
  *'/repos/o/x/commits?per_page=1') printf '[]\\n' ;;
  *'/repos/o/x') printf '{}\\n' ;;
  *) printf '' ;;
esac
`;

function runRefresh(script: string, tableFile: string, table: string) {
  const dir = mkdtempSync(path.join(tmpdir(), 'refresh-json-'));
  tmpDirs.push(dir);
  mkdirSync(path.join(dir, 'scripts'));
  mkdirSync(path.join(dir, 'data', 'tables'), { recursive: true });
  mkdirSync(path.join(dir, 'bin'));
  copyFileSync(path.join(root, 'scripts', script), path.join(dir, 'scripts', script));
  // Both refresh scripts source their shared GitHub helpers from scripts/lib.
  mkdirSync(path.join(dir, 'scripts', 'lib'));
  copyFileSync(path.join(root, 'scripts', 'lib', 'github-refresh.sh'), path.join(dir, 'scripts', 'lib', 'github-refresh.sh'));
  writeFileSync(path.join(dir, 'data', 'tables', tableFile), table);
  const fakeCurl = path.join(dir, 'bin', 'curl');
  writeFileSync(fakeCurl, FAKE_CURL);
  chmodSync(fakeCurl, 0o755);

  const output = execFileSync('bash', [path.join(dir, 'scripts', script), '--json'], {
    encoding: 'utf8',
    env: { ...process.env, PATH: `${path.join(dir, 'bin')}:${process.env.PATH}` },
  });
  return JSON.parse(output) as { wallets: Record<string, unknown>[]; closed_source_note?: string };
}

function writeExecutable(file: string, content: string) {
  writeFileSync(file, content);
  chmodSync(file, 0o755);
}

function tmpDir(prefix: string) {
  const dir = mkdtempSync(path.join(os.tmpdir(), prefix));
  tmpDirs.push(dir);
  return dir;
}

function fixtureBin(name: string) {
  const bin = path.join(tmpDir(name), 'bin');
  mkdirSync(bin);
  writeExecutable(path.join(bin, 'sleep'), '#!/bin/sh\nexit 0\n');
  return bin;
}


describe('refresh scripts JSON output', () => {
  it('software refresh emits valid JSON with null unknowns when a repo disappears', () => {
    const data = runRefresh('refresh-github-data.sh', 'SOFTWARE_WALLETS.md', SOFTWARE_TABLE);
    expect(data.wallets).toHaveLength(1);
    expect(data.wallets[0]).toMatchObject({ lastCommit: 'Unknown', daysAgo: null, stars: null, issues: null, status: '?' });
  }, 30_000);

  it('hardware refresh emits valid JSON with null unknowns when a repo disappears', () => {
    const data = runRefresh('refresh-hardware-wallet-data.sh', 'HARDWARE_WALLETS.md', HARDWARE_TABLE);
    expect(data.wallets).toHaveLength(1);
    expect(data.wallets[0]).toMatchObject({ lastCommit: 'Unknown', daysAgo: null, stars: null, issues: null, status: '?' });
    expect(data.closed_source_note).toContain('Arculus');
  }, 30_000);
});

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
  }, 30_000);

  it('keeps a pipe in an upstream release tag instead of splitting it', () => {
    const bin = fixtureBin('wr-refresh-pipe-');
    const tag = 'v1|beta';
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
    expect(parsed.wallets[0].lastRelease).toBe(tag);
    expect(parsed.wallets[0].lastReleaseDate).toBe('2026-12-16');
  }, 30_000);

  it('escapes a pipe in an upstream release tag inside the Markdown table', () => {
    const bin = fixtureBin('wr-refresh-md-pipe-');
    const tag = 'v1|beta';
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
    writeExecutable(path.join(bin, 'curl'), `#!/bin/sh
for a in "$@"; do url="$a"; done
case "$url" in
  *releases/latest*) printf '%s\\n%s' '${responses.release}' '200' ;;
  *commits*) printf '%s\\n%s' '${responses.commits}' '200' ;;
  *api.github.com/repos/*) printf '%s\\n%s' '${responses.repo}' '200' ;;
  *) printf '{}' ;;
esac
`);

    const result = spawnSync('bash', [softwareScript, '--markdown'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: 'test', REPO_FILTER: 'RabbyHub/Rabby' },
    });

    expect(result.status, result.stderr).toBe(0);
    const row = result.stdout.split('\n').find((line) => line.startsWith('| **Rabby** |'));
    expect(row).toContain('v1\\|beta (2026-12-16)');
    expect(row!.replace(/\\\|/g, '').split('|')).toHaveLength(13);
  }, 30_000);

  it('escapes pipes and newlines in upstream star and issue counts inside the Markdown table', () => {
    const bin = fixtureBin('wr-refresh-md-stars-');
    const responses = {
      release: JSON.stringify({ tag_name: 'v1', published_at: '2026-12-16T00:00:00Z' }),
      commits: JSON.stringify([{ commit: { committer: { date: '2026-12-16T00:00:00Z' } } }]),
      repo: JSON.stringify({
        stargazers_count: '7|9\n| **Injected** | x |',
        open_issues_count: '1\n',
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

    const result = spawnSync('bash', [softwareScript, '--markdown'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: 'test', REPO_FILTER: 'RabbyHub/Rabby' },
    });

    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).not.toContain('\n| **Injected** |');
    const rows = result.stdout.split('\n').filter((line) => line.startsWith('| **'));
    expect(rows).toHaveLength(1);
    expect(rows[0].replace(/\\\|/g, '').split('|')).toHaveLength(13);
  }, 30_000);

  it('escapes a backslash before a pipe so GFM cannot consume the pipe escape', () => {
    const bin = fixtureBin('wr-refresh-md-backslash-');
    const responses = {
      release: JSON.stringify({ tag_name: 'v1', published_at: '2026-12-16T00:00:00Z' }),
      commits: JSON.stringify([{ commit: { committer: { date: '2026-12-16T00:00:00Z' } } }]),
      repo: JSON.stringify({
        stargazers_count: '7\\|9',
        open_issues_count: 1,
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

    const result = spawnSync('bash', [softwareScript, '--markdown'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: 'test', REPO_FILTER: 'RabbyHub/Rabby' },
    });

    expect(result.status, result.stderr).toBe(0);
    const row = result.stdout.split('\n').find((line) => line.startsWith('| **Rabby** |'));
    expect(row).toContain('7' + '\\'.repeat(3) + '|9');
  }, 30_000);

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
  }, 30_000);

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
  }, 30_000);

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

describe('refresh-github-data JSON output', () => {
  it('escapes network-controlled release tags into valid JSON', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refresh-'));
    tmpDirs.push(dir);
    const bin = path.join(dir, 'bin');
    fs.mkdirSync(bin);
    const fakeCurl = path.join(bin, 'curl');
    const release = JSON.stringify({ tag_name: maliciousTag, published_at: '2026-12-01T00:00:00Z' });
    fs.writeFileSync(fakeCurl, `#!/bin/bash
for arg in "$@"; do
  case "$arg" in
    *releases/latest*) printf '%s\\n%s' '${release.replace(/'/g, "'\\''")}' '200'; exit 0 ;;
    *commits*) echo '[{"commit":{"committer":{"date":"2026-12-01T00:00:00Z"}}}]'; exit 0 ;;
    *api.github.com/repos/*) echo '{"stargazers_count":5,"open_issues_count":1,"license":{"spdx_id":"MIT"},"archived":false,"pushed_at":"2026-12-01T00:00:00Z"}'; exit 0 ;;
  esac
done
echo '{}'
`);
    fs.chmodSync(fakeCurl, 0o755);
    const result = spawnSync('bash', [softwareScript, '--json'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, REPO_FILTER: 'RabbyHub/Rabby', GITHUB_TOKEN: '', GH_TOKEN: '' },
    });
    expect(result.status, result.stderr).toBe(0);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.wallets).toHaveLength(1);
    expect(parsed.wallets[0].lastRelease).toBe(maliciousTag);
    expect(parsed.wallets[0].injected).toBeUndefined();
  }, 30_000);
});

describe('refresh-hardware-wallet-data JSON output', () => {
  it('escapes network-controlled API values into valid JSON', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refresh-hw-'));
    tmpDirs.push(dir);
    fs.mkdirSync(path.join(dir, 'scripts', 'lib'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'data', 'tables'), { recursive: true });
    fs.copyFileSync(hardwareScript, path.join(dir, 'scripts', 'refresh-hardware-wallet-data.sh'));
    fs.copyFileSync(path.resolve(__dirname, '../scripts/lib/github-refresh.sh'), path.join(dir, 'scripts', 'lib', 'github-refresh.sh'));
    fs.writeFileSync(path.join(dir, 'data', 'tables', 'HARDWARE_WALLETS.md'), `# x
| Wallet | Score | Rec | Activity | Secure Elem | Air-Gap | Open Source | Display | Price | Conn | Founded | Funding | GitHub |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**Keystone 3 Pro**](https://keyst.one/) | 92 | 🟢 | ✅ Active | ✅ 3× SE | ✅ Full | ✅ Full | Touch Color | ~$149 | QR | 2017 | 🟡 VC | [keystone3-firmware](https://github.com/KeystoneHQ/keystone3-firmware) |
`);
    const bin = path.join(dir, 'bin');
    fs.mkdirSync(bin);
    const fakeCurl = path.join(bin, 'curl');
    const maliciousStars = '5" , "injected": true, "x":"';
    fs.writeFileSync(fakeCurl, `#!/bin/bash
for arg in "$@"; do
  case "$arg" in
    *HEAD.atom*) echo '<updated>2026-12-01T00:00:00Z</updated>'; exit 0 ;;
    *api.github.com/repos/*) printf '%s' '${JSON.stringify({ stargazers_count: maliciousStars, open_issues_count: 1 }).replace(/'/g, "'\\''")}'; exit 0 ;;
  esac
done
echo '{}'
`);
    fs.chmodSync(fakeCurl, 0o755);
    const fakeSleep = path.join(bin, 'sleep');
    fs.writeFileSync(fakeSleep, '#!/bin/bash\nexit 0\n');
    fs.chmodSync(fakeSleep, 0o755);
    const result = spawnSync('bash', [path.join(dir, 'scripts', 'refresh-hardware-wallet-data.sh'), '--json'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: '', GH_TOKEN: '' },
    });
    expect(result.status, result.stderr).toBe(0);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.wallets.length).toBeGreaterThan(0);
    expect(parsed.wallets[0].stars).toBeNull();
    expect(parsed.wallets[0].injected).toBeUndefined();
  }, 30_000);

  it('escapes network-controlled star and issue counts inside the hardware Markdown table', () => {
    const bin = fixtureBin('wr-refresh-hardware-md-');
    const dir = path.dirname(bin);
    fs.mkdirSync(path.join(dir, 'scripts', 'lib'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'data', 'tables'), { recursive: true });
    fs.copyFileSync(hardwareScript, path.join(dir, 'scripts', 'refresh-hardware-wallet-data.sh'));
    fs.copyFileSync(path.resolve(__dirname, '../scripts/lib/github-refresh.sh'), path.join(dir, 'scripts', 'lib', 'github-refresh.sh'));
    fs.writeFileSync(path.join(dir, 'data', 'tables', 'HARDWARE_WALLETS.md'), HARDWARE_TABLE);
    writeExecutable(path.join(bin, 'curl'), `#!/bin/sh
for a in "$@"; do
  case "$a" in
    *HEAD.atom*) printf '<updated>2026-12-16T00:00:00Z</updated>' ;;
    *api.github.com/repos/*) printf '%s\n200' '{"stargazers_count":"7|9\\n| **Injected** | x |","open_issues_count":"1\\n"}' ;;
    *) printf '{}' ;;
  esac
done
`);
    const result = spawnSync('bash', [path.join(dir, 'scripts', 'refresh-hardware-wallet-data.sh'), '--markdown'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: '', GH_TOKEN: '' },
    });
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).not.toContain('\n| **Injected** |');
    const rows = result.stdout.split('\n').filter((line) => line.startsWith('| **'));
    expect(rows).toHaveLength(1);
    expect(rows[0].replace(/\\\|/g, '').split('|')).toHaveLength(10);
  }, 30_000);

  it('normalizes abbreviated fallback counts exactly', () => {
    const bin = fixtureBin('wr-refresh-count-');
    const dir = path.dirname(bin);
    fs.mkdirSync(path.join(dir, 'scripts', 'lib'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'data', 'tables'), { recursive: true });
    fs.copyFileSync(hardwareScript, path.join(dir, 'scripts', 'refresh-hardware-wallet-data.sh'));
    fs.copyFileSync(path.resolve(__dirname, '../scripts/lib/github-refresh.sh'), path.join(dir, 'scripts', 'lib', 'github-refresh.sh'));
    fs.writeFileSync(path.join(dir, 'data', 'tables', 'HARDWARE_WALLETS.md'), HARDWARE_TABLE);
    writeExecutable(path.join(bin, 'curl'), `#!/bin/sh
for a in "$@"; do
  case "$a" in
    *HEAD.atom*) printf '<updated>2026-12-16T00:00:00Z</updated>'; exit 0 ;;
    *r.jina.ai/*issues*) printf 'Open 8.03k'; exit 0 ;;
    *r.jina.ai/*) printf 'Star 2.01k'; exit 0 ;;
    *api.github.com/repos/*) printf '{"message":"API rate limit exceeded"}\n429'; exit 0 ;;
  esac
done
printf '{}\n200'
`);
    const result = spawnSync('bash', [path.join(dir, 'scripts', 'refresh-hardware-wallet-data.sh'), '--json'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GITHUB_TOKEN: '', GH_TOKEN: '' },
    });
    expect(result.status, result.stderr).toBe(0);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.wallets[0]).toMatchObject({ stars: 2010, issues: 8030 });
  }, 30_000);
});

const FAIL_SOFTWARE_TABLE = `# x
| Wallet | Score | Rec | Best For | Active | Chains | Devices | Core | RPC | License | API | Audits | Tx Sim | Account | Rel/Mo | Testnets | Scam | ENS/Naming | HW | Funding | GitHub |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**Rabby**](https://rabby.io/) | 86 | x | x | ✅ | x | x | ✅ | ✅ | x | x | x | x | x | ~4 | x | x | x | x | x | [Rabby](https://github.com/RabbyHub/Rabby) |
`;

const FAIL_HARDWARE_TABLE = `# x
| Wallet | Score | Rec | Activity | Secure Elem | Air-Gap | Open Source | Display | Price | Conn | Founded | Funding | GitHub |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**Keystone 3 Pro**](https://keyst.one/) | 92 | 🟢 | ✅ Active | ✅ 3× SE | ✅ Full | ✅ Full | Touch Color | ~$149 | QR | 2017 | 🟡 VC | [keystone3-firmware](https://github.com/KeystoneHQ/keystone3-firmware) |
`;

const FAILED_API = `#!/bin/sh
for a in "$@"; do url="$a"; done
case "$url" in
  *HEAD.atom*) printf '' ;;
  *api.github.com/repos/*) printf '{"message":"You have exceeded a secondary rate limit"}\\n429' ;;
  *) printf '' ;;
esac
`;

function runSandbox(script: string, tableFile: string, table: string, fakeCurl: string) {
  const dir = mkdtempSync(path.join(tmpdir(), 'refresh-fail-'));
  tmpDirs.push(dir);
  mkdirSync(path.join(dir, 'scripts', 'lib'), { recursive: true });
  mkdirSync(path.join(dir, 'data', 'tables'), { recursive: true });
  const dataFile = path.join(dir, 'data', 'activity.json');
  const previous = '{"generated":"2026-12-14","wallets":[]}\n';
  writeFileSync(dataFile, previous);
  mkdirSync(path.join(dir, 'bin'));
  copyFileSync(path.join(root, 'scripts', script), path.join(dir, 'scripts', script));
  copyFileSync(path.join(root, 'scripts', 'lib', 'github-refresh.sh'), path.join(dir, 'scripts', 'lib', 'github-refresh.sh'));
  const tablePath = path.join(dir, 'data', 'tables', tableFile);
  writeFileSync(tablePath, table);
  const fake = path.join(dir, 'bin', 'curl');
  writeFileSync(fake, fakeCurl);
  chmodSync(fake, 0o755);
  const fakeSleep = path.join(dir, 'bin', 'sleep');
  writeFileSync(fakeSleep, '#!/bin/sh\nexit 0\n');
  chmodSync(fakeSleep, 0o755);
  const result = spawnSync('bash', [path.join(dir, 'scripts', script), '--json'], {
    encoding: 'utf8',
    env: { ...process.env, PATH: `${path.join(dir, 'bin')}:${process.env.PATH}`, GITHUB_TOKEN: 'test-token', GH_TOKEN: '' },
  });
  return { result, table, tablePath, dataFile, previous };
}

describe('refresh scripts: failed fetch leaves data unchanged', () => {
  it.each([
    ['refresh-github-data.sh', 'SOFTWARE_WALLETS.md', FAIL_SOFTWARE_TABLE],
    ['refresh-hardware-wallet-data.sh', 'HARDWARE_WALLETS.md', FAIL_HARDWARE_TABLE],
  ])('%s aborts on a 429 instead of emitting degraded rows', (script, tableFile, table) => {
    const { result, tablePath, dataFile, previous } = runSandbox(script, tableFile, table, FAILED_API);
    expect(result.status).not.toBe(0);
    // The workflow only moves the JSON into place on success, so failed data stays unchanged.
    if (result.status === 0) writeFileSync(dataFile, result.stdout);
    expect(readFileSync(dataFile, 'utf8')).toBe(previous);
    expect(readFileSync(tablePath, 'utf8')).toBe(table);
  }, 30_000);

  it('refresh-github-data.sh aborts when only the commits endpoint returns 500', () => {
    const commitsDown = `#!/bin/sh
for a in "$@"; do url="$a"; done
case "$url" in
  *"/commits?"*) printf '{"message":"Server Error"}\\n500' ;;
  *"/releases/latest"*) printf '{"tag_name":"v1.0.0","published_at":"2026-12-01T00:00:00Z"}\\n200' ;;
  *"api.github.com/repos/"*) printf '{"stargazers_count":1,"open_issues_count":0,"license":{"spdx_id":"MIT"},"archived":false,"pushed_at":"2026-12-01T00:00:00Z"}\\n200' ;;
  *) printf '' ;;
esac
`;
    const { result, tablePath, dataFile, previous } = runSandbox('refresh-github-data.sh', 'SOFTWARE_WALLETS.md', FAIL_SOFTWARE_TABLE, commitsDown);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/GitHub API request failed for RabbyHub\/Rabby/);
    expect(readFileSync(dataFile, 'utf8')).toBe(previous);
    expect(readFileSync(tablePath, 'utf8')).toBe(FAIL_SOFTWARE_TABLE);
  }, 30_000);

  it('a disappeared repo still degrades to unknown without changing the table', () => {
    const goneApi = `#!/bin/sh
for a in "$@"; do url="$a"; done
case "$url" in
  *releases/latest*) printf '{}\\n404' ;;
  *tags*) printf '[]' ;;
  *commits*) printf '[]' ;;
  *api.github.com/repos/*) printf '{"message":"Not Found"}\\n404' ;;
  *) printf '' ;;
esac
`;
    const { result, table } = runSandbox('refresh-github-data.sh', 'SOFTWARE_WALLETS.md', FAIL_SOFTWARE_TABLE, goneApi);
    expect(result.status, result.stderr).toBe(0);
    const data = JSON.parse(result.stdout) as { wallets: Record<string, unknown>[] };
    expect(data.wallets[0]).toMatchObject({ lastCommit: 'Unknown', daysAgo: null, status: '?' });
    expect(applyToMarkdown(table, data.wallets).text).toBe(table);
  }, 30_000);
});
