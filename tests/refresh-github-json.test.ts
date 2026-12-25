import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const script = path.resolve(__dirname, '../scripts/refresh-github-data.sh');
const hardwareScript = path.resolve(__dirname, '../scripts/refresh-hardware-wallet-data.sh');
const maliciousTag = 'v1" , "injected": true, "x":"';

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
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
    const result = spawnSync('bash', [script, '--json'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, REPO_FILTER: 'RabbyHub/Rabby', GITHUB_TOKEN: '', GH_TOKEN: '' },
    });
    expect(result.status, result.stderr).toBe(0);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.wallets).toHaveLength(1);
    expect(parsed.wallets[0].lastRelease).toBe(maliciousTag);
    expect(parsed.wallets[0].injected).toBeUndefined();
  });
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
| Wallet | Score | GitHub | Air-Gap | Open Source | Secure Elem | Display | Price | Conn | Activity | Founded | Funding | Rec |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**Keystone 3 Pro**](https://keyst.one/) | 92 | [keystone3-firmware](https://github.com/KeystoneHQ/keystone3-firmware) | ✅ Full | ✅ Full | ✅ 3× SE | Touch Color | ~$149 | QR | ✅ Active | 2017 | 🟡 VC | 🟢 |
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
  });
});
