import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { afterEach, expect, it } from 'vitest';

const { applyToMarkdown, fmtDate } = createRequire(import.meta.url)('../scripts/apply_activity.js');
const root = path.resolve(__dirname, '..');

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

const entries = [
  { wallet: 'Specter DIY', repo: 'cryptoadvance/specter-diy', lastCommit: '2026-10-07', daysAgo: 33, stars: 592, issues: 128, status: '⚠️' },
  { wallet: 'Rabby', repo: 'RabbyHub/Rabby', lastCommit: '2026-11-05', daysAgo: 4, stars: '1931', issues: '159', status: '✅' },
  { wallet: 'Coinbase', repo: 'coinbase/coinbase-wallet-sdk', lastCommit: '2026-10-27', daysAgo: 13, stars: '1769', issues: '92', status: '✅' },
  { wallet: 'Bad', repo: 'x/bad', lastCommit: '?', daysAgo: '?', stars: '?', issues: '?', status: '?' },
];

it('formats ISO dates like the tables', () => {
  expect(fmtDate('2026-10-07')).toBe('Oct 7, 2026');
  expect(fmtDate('?')).toBeNull();
  expect(fmtDate('2026-13-99')).toBeNull();
  expect(fmtDate('2026-02-31')).toBeNull();
});

it('rewrites status cells by repo and keeps their style and notes', () => {
  const doc = [
    '| Wallet | GitHub | Active | Activity |',
    '|---|---|---|---|',
    '| [**Specter DIY**](https://s) | [s](https://github.com/cryptoadvance/specter-diy) | ✅ | ✅ Active (develop branch) |',
    '| ~~[**Old**](https://o)~~ | [s](https://github.com/cryptoadvance/specter-diy) | ❌ | ❌ Inactive |',
    '| [**Bad**](https://b) | [b](https://github.com/x/bad) | ✅ | ✅ Active |',
    '| [**Coinbase**](https://c) | [c](https://github.com/coinbase/coinbase-wallet-sdk) | ❌ | ❌ Inactive |',
    '| [**Ledger**](https://l) | Private | 🔒 | 🔒 Private |',
    '| [**Part**](https://p) | [s](https://github.com/cryptoadvance/specter-diy) | ⚠️ Partial | ⚠️ Partial |',
  ].join('\n');
  const { text, changed } = applyToMarkdown(doc, entries);
  const lines = text.split('\n');
  expect(changed).toBe(1);
  expect(lines[2]).toBe('| [**Specter DIY**](https://s) | [s](https://github.com/cryptoadvance/specter-diy) | ⚠️ | ⚠️ Slow (develop branch) |');
  expect(lines.slice(3)).toEqual(doc.split('\n').slice(3)); // struck-through, bad data, KEEP_STATUS, private and non-activity labels unchanged
});

it('skips malformed entries and dates instead of crashing or writing garbage', () => {
  const doc = '| Wallet | GitHub | Stars | Issues | Last Commit | Ratio |\n|---|---|---|---|---|---|\n| **X** | [a](https://github.com/a/b) | 1 | 1 | Oct 1, 2026 | 1.0% |';
  const { text, changed } = applyToMarkdown(doc, [null, { wallet: 'X', repo: 'a/b', status: '✅', daysAgo: 1, stars: 5, issues: 2, lastCommit: '2026-13-99' }] as any);
  expect(changed).toBe(1);
  expect(text.split('\n')[2]).toBe('| **X** | [a](https://github.com/a/b) | 5 | 2 | Oct 1, 2026 | 40.0% |');
});

it('ignores entries whose status is not an own emoji key', () => {
  const doc = '| Wallet | GitHub | Active |\n|---|---|---|\n| **X** | [x](https://github.com/x/y) | ✅ Active |';
  for (const status of ['constructor', 'toString', '__proto__']) {
    const { text, changed } = applyToMarkdown(doc, [
      { wallet: 'X', repo: 'x/y', lastCommit: '2026-12-01', daysAgo: 1, stars: 1, issues: 1, status },
    ]);
    expect(changed, status).toBe(0);
    expect(text).toBe(doc);
  }
});

it('updates repo-linked tables whose first column is not Wallet', () => {
  const doc = '| Repository | Last Commit | Status |\n|---|---|---|\n| [x](https://github.com/RabbyHub/Rabby) | Dec 18, 2026 | ✅ Active |';
  const { text, changed } = applyToMarkdown(doc, entries);
  expect(changed).toBe(1);
  expect(text.split('\n')[2]).toBe('| [x](https://github.com/RabbyHub/Rabby) | Nov 5, 2026 | ✅ Active |');
});

it('joins by bold name in a metrics table without repo links', () => {
  const doc = '| Wallet | Last Commit | Stars | Issues | Ratio |\n|---|---|---|---|---|\n| **Rabby** | Oct 15, 2026 | 1,914 | 140 | 7.3% |\n| **Phantom** | Private | - | - | - |';
  const { text } = applyToMarkdown(doc, entries);
  expect(text.split('\n').slice(2)).toEqual(['| **Rabby** | Nov 5, 2026 | 1,931 | 159 | 8.2% |', '| **Phantom** | Private | - | - | - |']);
});

it('ignores malformed rows and entries instead of throwing', () => {
  const doc = '| Wallet | GitHub | Active |\n|---|---|---|\n|\n| **Rabby** | [r](https://github.com/RabbyHub/Rabby) | ✅ |\n| only | two |';
  const out = applyToMarkdown(doc, [null, { wallet: 'Rabby', repo: 'RabbyHub/Rabby', status: '✅', daysAgo: 4 }, {}] as any);
  expect(out.text.split('\n')[3]).toBe('| **Rabby** | [r](https://github.com/RabbyHub/Rabby) | ✅ |');
  expect(out.text.split('\n')[2]).toBe('|');
  expect(out.text.split('\n')[4]).toBe('| only | two |');
  expect(applyToMarkdown(doc, null as any).changed).toBe(0);
});

it('rejects impossible ISO dates and malformed activity JSON roots', () => {
  expect(fmtDate('2026-13-01')).toBeNull();
  expect(fmtDate('2026-02-31')).toBeNull();
  expect(fmtDate('2026-00-10')).toBeNull();
  expect(fmtDate('2024-02-29')).toBe('Feb 29, 2024');
  expect(fmtDate('0099-01-01')).toBe('Jan 1, 0099');
  const fs = require('node:fs') as typeof import('node:fs');
  const os = require('node:os') as typeof import('node:os');
  const path = require('node:path') as typeof import('node:path');
  const { loadEntries } = require('../scripts/apply_activity.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'act-'));
  tmpDirs.push(dir);
  const f = path.join(dir, 'bad.json');
  fs.writeFileSync(f, '{"wallets":{}}');
  expect(() => loadEntries(f)).toThrow(/wallets must be an array/);
  fs.writeFileSync(f, '{bad json');
  expect(() => loadEntries(f)).toThrow(/bad\.json: .*JSON/);
});

it('does not write Infinity or imprecise numbers for huge star/issue counts', () => {
  const doc = '| Wallet | Last Commit | Stars | Issues | Ratio |\n|---|---|---|---|---|\n| **Rabby** | Nov 5, 2026 | 1,931 | 159 | 8.2% |';
  const huge = [{ wallet: 'Rabby', repo: 'x/y', lastCommit: '2026-11-05', daysAgo: 1, stars: '9'.repeat(400), issues: '9'.repeat(400), status: '✅' }];
  const out = applyToMarkdown(doc, huge as any);
  expect(out.changed).toBe(0);
  expect(out.text).toBe(doc);
});

function cliFixture() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'apply-activity-'));
  tmpDirs.push(tmp);
  fs.cpSync(path.join(root, 'scripts'), path.join(tmp, 'scripts'), { recursive: true });
  fs.cpSync(path.join(root, 'data'), path.join(tmp, 'data'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'frontend', 'src'), { recursive: true });
  fs.cpSync(path.join(root, 'frontend', 'src', 'lib'), path.join(tmp, 'frontend', 'src', 'lib'), { recursive: true });
  return tmp;
}

it('validates every activity file before writing any table', () => {
  const tmp = cliFixture();
  const softwarePath = path.join(tmp, 'data', 'tables', 'SOFTWARE_WALLETS.md');
  const lines = fs.readFileSync(softwarePath, 'utf8').split('\n');
  const header = lines.find((line) => line.startsWith('| Wallet | Score |'))!.split('|').slice(1, -1).map((cell) => cell.trim());
  const rowIndex = lines.findIndex((line) => line.startsWith('| [**Rabby'));
  const cells = lines[rowIndex].split('|').slice(1, -1).map((cell) => cell.trim());
  cells[header.indexOf('Active')] = '❌';
  lines[rowIndex] = `| ${cells.join(' | ')} |`;
  fs.writeFileSync(softwarePath, lines.join('\n'));
  const drifted = fs.readFileSync(softwarePath, 'utf8');
  fs.writeFileSync(path.join(tmp, 'data', 'hardware-activity.json'), '{bad json\n');

  const result = spawnSync(process.execPath, [path.join(tmp, 'scripts', 'apply_activity.js'), '--write'], { cwd: tmp, encoding: 'utf8' });
  expect(result.status).toBe(1);
  expect(result.stderr).toMatch(/hardware-activity\.json: invalid JSON/);
  expect(fs.readFileSync(softwarePath, 'utf8')).toBe(drifted);
});

it('refuses to read or write a symlinked table', () => {
  const tmp = cliFixture();
  const softwarePath = path.join(tmp, 'data', 'tables', 'SOFTWARE_WALLETS.md');
  const outside = path.join(tmp, 'outside.md');
  const content = '| Wallet | Active | GitHub |\n|---|---|---|\n| **Rabby** | ❌ | [r](https://github.com/RabbyHub/Rabby) |';
  fs.writeFileSync(outside, content);
  fs.rmSync(softwarePath);
  fs.symlinkSync(outside, softwarePath);
  const result = spawnSync(process.execPath, [path.join(tmp, 'scripts', 'apply_activity.js'), '--write'], { cwd: tmp, encoding: 'utf8' });
  expect(result.status).toBe(1);
  expect(result.stderr).toMatch(/symbolic|not a regular file/i);
  expect(fs.readFileSync(outside, 'utf8')).toBe(content);
});

it('reports malformed wallet entries without a stack trace', () => {
  const tmp = cliFixture();
  fs.writeFileSync(path.join(tmp, 'data', 'activity.json'), '{"wallets":[null]}\n');
  const result = spawnSync(process.execPath, [path.join(tmp, 'scripts', 'apply_activity.js'), '--write'], { cwd: tmp, encoding: 'utf8' });
  expect(result.status).toBe(1);
  expect(result.stderr).toMatch(/wallets\[0\] must be an object/);
  expect(result.stderr).not.toMatch(/TypeError|at loadEntries/);
});
