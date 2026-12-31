import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const scriptsDir = path.join(root, 'scripts');

type Run = {
  cmd: string;
  args: string[];
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  allowed?: number[];
};

function run({ cmd, args, cwd = root, env, allowed = [0] }: Run) {
  const res = spawnSync(cmd, args, {
    cwd,
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', ...env },
    encoding: 'utf8',
    timeout: 30_000,
  });
  const label = `${cmd} ${args.join(' ')}`;
  expect(res.error, label).toBeUndefined();
  expect(res.signal, label).toBeNull();
  expect(allowed, `${label}\nstderr: ${res.stderr}`).toContain(res.status);
  expect(res.stderr, label).not.toMatch(/ReferenceError|TypeError|SyntaxError|Traceback|Cannot find module|is not defined/);
  return res;
}

const PY_IMPORT = `import importlib.util, sys
path = sys.argv[1]
spec = importlib.util.spec_from_file_location("script_entrypoint", path)
mod = importlib.util.module_from_spec(spec)
sys.modules["script_entrypoint"] = mod
spec.loader.exec_module(mod)
`;

const JS_CASES: Record<string, Run> = {
  'apply_activity.js': { cmd: 'node', args: ['scripts/apply_activity.js'] },
  'check_external_links.js': { cmd: 'node', args: ['scripts/check_external_links.js', '--help'], allowed: [2] },
  'check_freshness.js': { cmd: 'node', args: ['scripts/check_freshness.js'] },
  'refresh_perp_metrics.js': { cmd: 'node', args: ['scripts/refresh_perp_metrics.js', '--from-json', '--dry'] },
  'refresh_prediction_metrics.js': { cmd: 'node', args: ['scripts/refresh_prediction_metrics.js', '--from-json', '--dry'] },
  'sync_table_scores.js': { cmd: 'node', args: ['scripts/sync_table_scores.js'], allowed: [0, 1] },
  'tier_drift.js': { cmd: 'node', args: ['scripts/tier_drift.js', '--dry-run'] },
  'validate_perp_metrics.js': { cmd: 'node', args: ['scripts/validate_perp_metrics.js'], allowed: [0, 1] },
  'verify-crypto-cards.js': { cmd: 'node', args: ['scripts/verify-crypto-cards.js', '--help'] },
};

const PY_CASES: Record<string, Run> = {
  'generate_merchant_feed.py': { cmd: 'python3', args: ['-B', 'scripts/generate_merchant_feed.py', '--help'] },
  'validate_merchant_feed.py': { cmd: 'python3', args: ['-B', 'scripts/validate_merchant_feed.py'] },
  'verify-ramps.py': {
    cmd: 'python3',
    args: ['-B', '-c', PY_IMPORT, path.join(scriptsDir, 'verify-ramps.py')],
  },
  'test_validate_merchant_feed.py': { cmd: 'python3', args: ['-B', 'scripts/test_validate_merchant_feed.py'] },
};

const SH_CASES: Record<string, Run> = {
};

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

const SOFTWARE_TABLE = `# x
| Wallet | Score | Rec | Best For | Active | Chains | Devices | Core | RPC | License | API | Audits | Tx Sim | Account | Rel/Mo | Testnets | Scam | ENS/Naming | HW | Funding | GitHub |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**Gone**](https://x) | 1 | 🟢 | test | ✅ Active | Multi-chain | 📱 | ✅ Full | ✅ Full | ✅ MIT | ✅ Open | ✅ 2026 | ✅ | EOA | 1 | ✅ | ✅ Full | Full | ✅ | 🟢 Self | [repo](https://github.com/o/x) |
`;

const HARDWARE_TABLE = `# x
| Wallet | Score | Rec | Activity | Secure Elem | Air-Gap | Open Source | Display | Price | Conn | Founded | Funding | GitHub |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [**GoneHW**](https://x) | 1 | 🟢 | ✅ Active | ✅ SE | ✅ Full | ✅ Full | LCD | ~$1 | QR | 2020 | 🟢 Self | [repo](https://github.com/o/x) |
`;

function runRefreshFixture(script: string, tableFile: string, table: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'startup-refresh-'));
  try {
    fs.mkdirSync(path.join(dir, 'scripts', 'lib'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'data', 'tables'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'bin'));
    fs.copyFileSync(path.join(scriptsDir, script), path.join(dir, 'scripts', script));
    fs.copyFileSync(path.join(scriptsDir, 'lib', 'github-refresh.sh'), path.join(dir, 'scripts', 'lib', 'github-refresh.sh'));
    fs.writeFileSync(path.join(dir, 'data', 'tables', tableFile), table);
    const fakeCurl = path.join(dir, 'bin', 'curl');
    fs.writeFileSync(fakeCurl, FAKE_CURL);
    fs.chmodSync(fakeCurl, 0o755);
    return run({
      cmd: 'bash',
      args: [path.join(dir, 'scripts', script), '--json'],
      cwd: dir,
      env: { PATH: `${path.join(dir, 'bin')}:${process.env.PATH}` },
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe('scripts entrypoints start without crashing', () => {
  const entrypoints = fs
    .readdirSync(scriptsDir)
    .filter((name) => /\.(js|py|sh)$/.test(name))
    .sort();

  it('covers every script entrypoint (scripts/*.js, *.py, *.sh)', () => {
    const covered = [
      ...Object.keys(JS_CASES),
      ...Object.keys(PY_CASES),
      ...Object.keys(SH_CASES),
      'refresh-github-data.sh',
      'refresh-hardware-wallet-data.sh',
    ].sort();
    expect(covered).toEqual(entrypoints);
  });

  for (const [name, spec] of Object.entries(JS_CASES)) {
    it(`${name} starts offline without writing`, () => {
      run(spec);
    });
  }

  for (const [name, spec] of Object.entries(PY_CASES)) {
    it(`${name} starts offline without writing`, () => {
      run(spec);
    });
  }

  for (const [name, spec] of Object.entries(SH_CASES)) {
    it(`${name} parses without running side effects`, () => {
      run(spec);
    });
  }

  it('refresh-github-data.sh starts offline against a fixture', () => {
    const out = runRefreshFixture('refresh-github-data.sh', 'SOFTWARE_WALLETS.md', SOFTWARE_TABLE);
    expect(JSON.parse(out.stdout).wallets).toHaveLength(1);
  });

  it('refresh-hardware-wallet-data.sh starts offline against a fixture', () => {
    const out = runRefreshFixture('refresh-hardware-wallet-data.sh', 'HARDWARE_WALLETS.md', HARDWARE_TABLE);
    expect(JSON.parse(out.stdout).wallets).toHaveLength(1);
  });

  it('verify-crypto-cards.js rejects inherited card keys', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'startup-cards-'));
    try {
      fs.mkdirSync(path.join(dir, 'playwright'), { recursive: true });
      fs.writeFileSync(
        path.join(dir, 'playwright', 'index.js'),
        "module.exports = { chromium: { launch: async () => ({ close: async () => {} }) } };\n"
      );
      const out = run({
        cmd: 'node',
        args: ['scripts/verify-crypto-cards.js', 'constructor'],
        env: { NODE_PATH: dir },
      });
      expect(out.stdout).toContain('Unknown card: constructor');
      expect(out.stdout).not.toContain('Verifying: Object');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('verify-crypto-cards.js keeps the Chromium sandbox enabled', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'startup-cards-'));
    try {
      fs.mkdirSync(path.join(dir, 'playwright'), { recursive: true });
      const capture = path.join(dir, 'args.json');
      fs.writeFileSync(
        path.join(dir, 'playwright', 'index.js'),
        `const fs = require('fs');
module.exports = { chromium: { launch: async (opts) => {
  fs.writeFileSync(${JSON.stringify(capture)}, JSON.stringify(opts));
  return { close: async () => {} };
} } };
`
      );
      run({
        cmd: 'node',
        args: ['scripts/verify-crypto-cards.js', 'unknown-card'],
        env: { NODE_PATH: dir },
      });
      const opts = JSON.parse(fs.readFileSync(capture, 'utf8'));
      const args: string[] = opts.args || [];
      expect(args).not.toContain('--no-sandbox');
      expect(args).not.toContain('--disable-setuid-sandbox');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
