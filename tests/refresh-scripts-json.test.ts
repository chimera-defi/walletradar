/**
 * Offline regression test for the refresh scripts' machine-readable output.
 * A disappeared/private repo must degrade to null fields, not invalid JSON.
 * Run with: bunx vitest run tests/refresh-scripts-json.test.ts
 */
import { afterEach, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = path.resolve(__dirname, '..');

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const SOFTWARE_TABLE = `# x
| Wallet | Score | Core | Rel/Mo | RPC | GitHub | Active | Chains | Devices | Testnets | License | API | Audits | Funding | Tx Sim | Scam | Account | ENS/Naming | HW | Best For | Rec |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**Gone**](https://x) | 1 | ✅ Full | 1 | ✅ Full | [repo](https://github.com/o/x) | ✅ Active | /chains/eth | 📱 | ✅ | ✅ MIT | ✅ Open | ✅ 2026 | 🟢 Self | ✅ | ✅ Full | EOA | Full | ✅ | test | 🟢 |
`;

const HARDWARE_TABLE = `# x
| Wallet | Score | GitHub | Air-Gap | Open Source | Secure Elem | Display | Price | Conn | Activity | Founded | Funding | Rec |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**GoneHW**](https://x) | 1 | [repo](https://github.com/o/x) | ✅ Full | ✅ Full | ✅ SE | LCD | ~$1 | QR | ✅ Active | 2020 | 🟢 Self | 🟢 |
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

describe('refresh scripts JSON output', () => {
  it('software refresh emits valid JSON with null unknowns when a repo disappears', () => {
    const data = runRefresh('refresh-github-data.sh', 'SOFTWARE_WALLETS.md', SOFTWARE_TABLE);
    expect(data.wallets).toHaveLength(1);
    expect(data.wallets[0]).toMatchObject({ lastCommit: 'Unknown', daysAgo: null, stars: null, issues: null, status: '?' });
  });

  it('hardware refresh emits valid JSON with null unknowns when a repo disappears', () => {
    const data = runRefresh('refresh-hardware-wallet-data.sh', 'HARDWARE_WALLETS.md', HARDWARE_TABLE);
    expect(data.wallets).toHaveLength(1);
    expect(data.wallets[0]).toMatchObject({ lastCommit: 'Unknown', daysAgo: null, stars: null, issues: null, status: '?' });
    expect(data.closed_source_note).toContain('Arculus');
  });
});
