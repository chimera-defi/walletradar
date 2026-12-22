/**
 * Offline fixture tests for failed GitHub fetches in the weekly refresh scripts.
 * A 403/429/5xx must abort instead of writing unknown/blank data or a partial run.
 * Run with: bunx vitest run tests/refresh-failure-unchanged.test.ts
 */
import { afterEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { applyToMarkdown } = require('../scripts/apply_activity.js');
const root = path.resolve(__dirname, '..');

const SOFTWARE_TABLE = `# x
| Wallet | Score | Core | Rel/Mo | RPC | GitHub | Active | Chains | Devices | Testnets | License | API | Audits | Funding | Tx Sim | Scam | Account | ENS/Naming | HW | Best For | Rec |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**Rabby**](https://rabby.io/) | 86 | ✅ | ~4 | ✅ | [Rabby](https://github.com/RabbyHub/Rabby) | ✅ | x | x | x | x | x | x | x | x | x | x | x | x | x | x |
`;

const HARDWARE_TABLE = `# x
| Wallet | Score | GitHub | Air-Gap | Open Source | Secure Elem | Display | Price | Conn | Activity | Founded | Funding | Rec |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**Keystone 3 Pro**](https://keyst.one/) | 92 | [keystone3-firmware](https://github.com/KeystoneHQ/keystone3-firmware) | ✅ Full | ✅ Full | ✅ 3× SE | Touch Color | ~$149 | QR | ✅ Active | 2017 | 🟡 VC | 🟢 |
`;

const FAILED_API = `#!/bin/sh
for a in "$@"; do url="$a"; done
case "$url" in
  *HEAD.atom*) printf '' ;;
  *api.github.com/repos/*) printf '{"message":"You have exceeded a secondary rate limit"}\\n429' ;;
  *) printf '' ;;
esac
`;

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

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
    ['refresh-github-data.sh', 'SOFTWARE_WALLETS.md', SOFTWARE_TABLE],
    ['refresh-hardware-wallet-data.sh', 'HARDWARE_WALLETS.md', HARDWARE_TABLE],
  ])('%s aborts on a 429 instead of emitting degraded rows', (script, tableFile, table) => {
    const { result, tablePath, dataFile, previous } = runSandbox(script, tableFile, table, FAILED_API);
    expect(result.status).not.toBe(0);
    // The workflow only moves the JSON into place on success, so failed data stays unchanged.
    if (result.status === 0) writeFileSync(dataFile, result.stdout);
    expect(readFileSync(dataFile, 'utf8')).toBe(previous);
    expect(readFileSync(tablePath, 'utf8')).toBe(table);
  });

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
    const { result, tablePath, dataFile, previous } = runSandbox('refresh-github-data.sh', 'SOFTWARE_WALLETS.md', SOFTWARE_TABLE, commitsDown);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/GitHub API request failed for RabbyHub\/Rabby/);
    expect(readFileSync(dataFile, 'utf8')).toBe(previous);
    expect(readFileSync(tablePath, 'utf8')).toBe(SOFTWARE_TABLE);
  });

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
    const { result, table } = runSandbox('refresh-github-data.sh', 'SOFTWARE_WALLETS.md', SOFTWARE_TABLE, goneApi);
    expect(result.status, result.stderr).toBe(0);
    const data = JSON.parse(result.stdout) as { wallets: Record<string, unknown>[] };
    expect(data.wallets[0]).toMatchObject({ lastCommit: 'Unknown', daysAgo: null, status: '?' });
    expect(applyToMarkdown(table, data.wallets).text).toBe(table);
  });
});
