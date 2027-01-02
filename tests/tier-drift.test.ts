import { afterEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parseTierTable, diffTiers, renderReport } = require('../scripts/tier_drift.js');

const repo = path.resolve(__dirname, '..');
const script = path.join(repo, 'scripts', 'tier_drift.js');
const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

function makeRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tier-drift-'));
  tmpDirs.push(root);
  fs.mkdirSync(path.join(root, 'data', 'tables'), { recursive: true });
  const git = (args: string[], date: string) => {
    const res = spawnSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, GIT_AUTHOR_DATE: `${date}T12:00:00Z`, GIT_COMMITTER_DATE: `${date}T12:00:00Z` },
    });
    expect(res.status, res.stderr).toBe(0);
  };
  git(['init', '-q'], '2026-10-01');
  git(['config', 'user.email', 'test@example.com'], '2026-10-01');
  git(['config', 'user.name', 'Test'], '2026-10-01');
  return { root, git };
}

const software = (rows: string[]) => [
  '# Software',
  '',
  '| Wallet | Score | Rec | Best For |',
  '| --- | --- | --- | --- |',
  ...rows,
  '',
].join('\n');

describe('tier drift', () => {
  it('parses Rec tiers, falls back to the emoji in Score, and strips links/bold', () => {
    expect(parseTierTable(software([
      '| [**Alpha**](https://a.example) | 80 | 🟢 | A |',
      '| [**Beta**](https://b.example) | 50 | 🔴 | B |',
    ]))).toEqual({ Alpha: '🟢', Beta: '🔴' });

    const qr = [
      '| Provider | Score | Best For |',
      '| --- | --- | --- |',
      '| [**Flexa**](https://flexa.co/) | 88 🟢 | Retail |',
      '| [**Old**](https://old.example) | 40 🔴 | Legacy |',
      '',
    ].join('\n');
    expect(parseTierTable(qr)).toEqual({ Flexa: '🟢', Old: '🔴' });
  });

  it('reports changed tiers plus additions and removals', () => {
    expect(diffTiers({ Alpha: '🟢', Beta: '🔴' }, { Alpha: '🟡', Gamma: '🟢' })).toEqual([
      { product: 'Alpha', from: '🟢', to: '🟡' },
      { product: 'Beta', from: '🔴', to: null },
      { product: 'Gamma', from: null, to: '🟢' },
    ]);
  });

  it('reads month-boundary snapshots from git history and reports drift', () => {
    const { root, git } = makeRepo();
    const table = path.join(root, 'data', 'tables', 'SOFTWARE_WALLETS.md');
    fs.writeFileSync(table, software([
      '| [**Alpha**](https://a.example) | 80 | 🟢 | A |',
      '| [**Beta**](https://b.example) | 50 | 🔴 | B |',
    ]));
    git(['add', '.'], '2026-10-20');
    git(['commit', '-q', '-m', 'october'], '2026-10-20');

    fs.writeFileSync(table, software([
      '| [**Alpha**](https://a.example) | 80 | 🟢 | A |',
      '| [**Beta**](https://b.example) | 55 | 🟡 | B |',
    ]));
    git(['add', '.'], '2026-11-15');
    git(['commit', '-q', '-m', 'november'], '2026-11-15');

    fs.writeFileSync(table, software([
      '| [**Alpha**](https://a.example) | 65 | 🟡 | A |',
      '| [**Gamma**](https://g.example) | 85 | 🟢 | C |',
    ]));
    git(['add', '.'], '2026-12-10');
    git(['commit', '-q', '-m', 'december'], '2026-12-10');

    const report = renderReport(root, new Date('2026-12-20T00:00:00Z'), 2);
    expect(report).toContain('### 2026-11-01 → 2026-12-01');
    expect(report).toContain('### 2026-12-01 → 2026-12-20');
    expect(report).toContain('| Beta | 🔴 avoid | 🟡 situational |');
    expect(report).toContain('| Alpha | 🟢 recommended | 🟡 situational |');
    expect(report).toContain('| Beta | 🟡 situational | — (absent) |');
    expect(report).toContain('| Gamma | — (absent) | 🟢 recommended |');
  });

  it('writes docs/TIER_DRIFT.md unless --dry-run is given', () => {
    const { root, git } = makeRepo();
    const table = path.join(root, 'data', 'tables', 'RAMPS.md');
    fs.writeFileSync(table, '| Provider | Score | Rec | Best For |\n| --- | --- | --- | --- |\n| [**One**](https://one.example) | 80 | 🟢 | x |\n');
    git(['add', '.'], '2026-10-20');
    git(['commit', '-q', '-m', 'october'], '2026-10-20');
    fs.writeFileSync(table, '| Provider | Score | Rec | Best For |\n| --- | --- | --- | --- |\n| [**One**](https://one.example) | 50 | 🟡 | x |\n');
    git(['add', '.'], '2026-11-20');
    git(['commit', '-q', '-m', 'november'], '2026-11-20');

    const res = spawnSync(process.execPath, [script, '--root', root, '--as-of', '2026-12-20', '--months', '2'], { encoding: 'utf8' });
    expect(res.status, res.stderr).toBe(0);
    const out = fs.readFileSync(path.join(root, 'docs', 'TIER_DRIFT.md'), 'utf8');
    expect(out).toContain('| One | 🟢 recommended | 🟡 situational |');

    const dry = spawnSync(process.execPath, [script, '--root', root, '--as-of', '2026-12-20', '--months', '2', '--dry-run'], { encoding: 'utf8' });
    expect(dry.status, dry.stderr).toBe(0);
    expect(dry.stdout).toContain('| One | 🟢 recommended | 🟡 situational |');
  });

  it('rejects missing or flag-like --root/--out values instead of using cwd or writing a flag-named file', () => {
    const { root, git } = makeRepo();
    fs.writeFileSync(path.join(root, 'data', 'tables', 'RAMPS.md'), '| Provider | Score | Rec |\n| --- | --- | --- |\n| [**One**](https://one.example) | 80 | 🟢 |\n');
    git(['add', '.'], '2026-10-20');
    git(['commit', '-q', '-m', 'october'], '2026-10-20');

    const swallowed = spawnSync(process.execPath, [script, '--root', root, '--as-of', '2026-12-20', '--out', '--dry-run'], { encoding: 'utf8', cwd: root });
    expect(swallowed.status).toBe(2);
    expect(swallowed.stderr).toMatch(/Missing value for --out/);
    expect(fs.existsSync(path.join(root, '--dry-run'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'docs', 'TIER_DRIFT.md'))).toBe(false);

    const missingOut = spawnSync(process.execPath, [script, '--root', root, '--as-of', '2026-12-20', '--out'], { encoding: 'utf8', cwd: root });
    expect(missingOut.status).toBe(2);
    expect(missingOut.stderr).toMatch(/Missing value for --out/);

    const missingRoot = spawnSync(process.execPath, [script, '--root', '--dry-run'], { encoding: 'utf8', cwd: root });
    expect(missingRoot.status).toBe(2);
    expect(missingRoot.stderr).toMatch(/Missing value for --root/);
    expect(fs.existsSync(path.join(root, 'docs', 'TIER_DRIFT.md'))).toBe(false);
  });
});
