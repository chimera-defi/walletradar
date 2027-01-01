import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { afterEach, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { processTable } = require('../scripts/sync_table_scores.js');
const { SCORING_METHODOLOGY_VERSION, recommendationEmoji } = require('../frontend/src/lib/scoring.js');

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

// Tied scores in unsorted order: bands used to follow file order, so a second pass moved them.
it('reaches its fixed point in one --write pass', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-'));
  tmpDirs.push(tmpRoot);
  const file = path.join(tmpRoot, 'T.md');
  const header = '| Provider | Score | Rec |';
  fs.writeFileSync(file, [header, '| --- | --- | --- |', ...['D', 'C', 'B', 'A', 'E'].map((n) => `| **${n}** | 50 | 🟡 |`)].join('\n') + '\n');
  const config = {
    label: 'ramps',
    file,
    header,
    compute: (row: Record<string, string>) => ({ score: Number(row.Score), recommendation: 'situational', signals: { status: 'active' } }),
    updateCells: (row: Record<string, string>, info: { recommendation: string }) => { row.Rec = recommendationEmoji(info.recommendation); return row; },
  };
  processTable(config, { write: true });
  const once = fs.readFileSync(file, 'utf8');
  expect(once.split('\n')[2]).toContain('**A**');
  expect(processTable(config, { write: true }).changed).toBe(false);
  expect(fs.readFileSync(file, 'utf8')).toBe(once);
});

it('refuses a malformed row with the wrong column count without touching the file', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-'));
  tmpDirs.push(tmpRoot);
  const file = path.join(tmpRoot, 'T.md');
  const header = '| Provider | Score | Rec |';
  const original = [header, '| --- | --- | --- |', '| **A** | 50 | 🟡 |', '| **Broken** | 50 |'].join('\n') + '\n';
  fs.writeFileSync(file, original);
  const config = {
    label: 'ramps',
    file,
    header,
    compute: (row: Record<string, string>) => ({ score: Number(row.Score), recommendation: 'situational', signals: { status: 'active' } }),
    updateCells: (row: Record<string, string>, info: { recommendation: string }) => { row.Rec = recommendationEmoji(info.recommendation); return row; },
  };
  expect(() => processTable(config, { write: true })).toThrow(/2 columns, expected 3/);
  expect(fs.readFileSync(file, 'utf8')).toBe(original);
});

it('rejects a header with no separator instead of silently reporting zero rows', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-'));
  tmpDirs.push(tmpRoot);
  const file = path.join(tmpRoot, 'T.md');
  const header = '| Provider | Score | Rec |';
  fs.writeFileSync(file, `${header}\n`);
  const config = {
    label: 'ramps',
    file,
    header,
    compute: (row: Record<string, string>) => ({ score: Number(row.Score), recommendation: 'situational', signals: { status: 'active' } }),
    updateCells: (row: Record<string, string>, info: { recommendation: string }) => { row.Rec = recommendationEmoji(info.recommendation); return row; },
  };
  expect(() => processTable(config, { write: true })).toThrow(/separator/);
  expect(fs.readFileSync(file, 'utf8')).toBe(`${header}\n`);
  for (const badSep of ['| |', '| --- |', '| --- | --- |']) {
    fs.writeFileSync(file, `${header}\n${badSep}\n`);
    expect(() => processTable(config, { write: true }), badSep).toThrow(/separator/);
    expect(fs.readFileSync(file, 'utf8')).toBe(`${header}\n${badSep}\n`);
  }
});
// Two generated blocks share HARDWARE_WALLETS_DETAILS.md: the companies block used to be
// built from the file on disk, so its write dropped the snapshot block written just before it.
it('one --write pass leaves every generated block in sync, also where two share a file', () => {
  const { execFileSync, spawnSync } = require('node:child_process');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-all-'));
  tmpDirs.push(root);
  const repo = path.resolve(__dirname, '..');
  for (const dir of ['scripts', 'frontend/src/lib', 'data']) {
    fs.cpSync(path.join(repo, dir), path.join(root, dir), { recursive: true });
  }
  // Make both generated blocks of the hardware details page stale, so one pass must rewrite both.
  const details = path.join(root, 'data', 'tables', 'HARDWARE_WALLETS_DETAILS.md');
  let text = fs.readFileSync(details, 'utf8');
  for (const name of ['SNAPSHOT', 'COMPANIES']) {
    const start = `<!-- GENERATED_HARDWARE_${name}_START -->`;
    const end = `<!-- GENERATED_HARDWARE_${name}_END -->`;
    expect(text).toContain(start);
    text = text.slice(0, text.indexOf(start)) + `${start}\nstale\n${end}` + text.slice(text.indexOf(end) + end.length);
  }
  fs.writeFileSync(details, text);
  const script = path.join(root, 'scripts', 'sync_table_scores.js');
  const asOf = ['--as-of', '2026-12-18T00:00:00Z'];
  execFileSync(process.execPath, [script, '--write', ...asOf], { encoding: 'utf8' });
  const check = spawnSync(process.execPath, [script, ...asOf], { encoding: 'utf8' });
  expect(check.stdout).not.toContain('drift');
  expect(check.status).toBe(0);
});

function copySyncRepo() {
  const { spawnSync } = require('node:child_process');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-articles-'));
  tmpDirs.push(root);
  const repo = path.resolve(__dirname, '..');
  for (const dir of ['scripts', 'frontend/src/lib', 'data', 'articles']) {
    fs.cpSync(path.join(repo, dir), path.join(root, dir), { recursive: true });
  }
  const script = path.join(root, 'scripts', 'sync_table_scores.js');
  return { root, script, spawnSync };
}

function changeTableCell(root: string, table: string, name: string, column: string, value: string) {
  const file = path.join(root, 'data', 'tables', table);
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const headerIndex = lines.findIndex((line) => line.startsWith('|') && line.includes('| Score |'));
  const header = lines[headerIndex].trim().slice(1, -1).split('|').map((cell) => cell.trim());
  const colIndex = header.indexOf(column);
  expect(colIndex).toBeGreaterThanOrEqual(0);
  const rowIndex = lines.findIndex((line) => line.startsWith('|') && line.includes(name));
  expect(rowIndex).toBeGreaterThan(headerIndex);
  const parts = lines[rowIndex].split('|');
  parts[colIndex + 1] = ` ${value} `;
  lines[rowIndex] = parts.join('|');
  fs.writeFileSync(file, lines.join('\n'));
}

// Drift must fail the check; --write syncs article values but leaves verdicts, row-win claims and lastUpdated alone.
it('catches article drift and reports affected claims without rewriting them', () => {
  const { root, script, spawnSync } = copySyncRepo();
  const asOf = ['--as-of', '2026-12-18T00:00:00Z'];
  changeTableCell(root, 'SOFTWARE_WALLETS.md', '**Rabby**', 'Tx Sim', '❌');
  const article = path.join(root, 'articles', 'rabby-vs-metamask.md');
  const before = fs.readFileSync(article, 'utf8');
  const verdictLine = before.split('\n').find((line) => line.includes('Verdict: Rabby is the higher-scoring wallet'));
  expect(verdictLine).toBeTruthy();

  const drift = spawnSync(process.execPath, [script, ...asOf], { encoding: 'utf8' });
  expect(drift.status).not.toBe(0);
  expect(drift.stdout).toContain('article:rabby-vs-metamask.md: drift');
  expect(drift.stdout).toContain('review article:rabby-vs-metamask.md');
  expect(fs.readFileSync(article, 'utf8')).toBe(before);

  const write = spawnSync(process.execPath, [script, '--write', ...asOf], { encoding: 'utf8' });
  expect(write.status).toBe(0);
  const after = fs.readFileSync(article, 'utf8');
  expect(after).not.toBe(before);
  expect(after).not.toContain('Rabby Wallet (86/100)');
  const originalDate = before.match(/^lastUpdated: .+$/m)?.[0];
  expect(originalDate).toBeTruthy();
  expect(after.match(/^lastUpdated: .+$/m)?.[0]).toBe(originalDate);
  expect(after).toContain(verdictLine);

  const clean = spawnSync(process.execPath, [script, ...asOf], { encoding: 'utf8' });
  expect(clean.status).toBe(0);
  expect(clean.stdout).not.toContain('drift');
});

it('flags stale prose prices while --write syncs price cells', () => {
  const { root, script, spawnSync } = copySyncRepo();
  const asOf = ['--as-of', '2026-12-18T00:00:00Z'];
  changeTableCell(root, 'HARDWARE_WALLETS.md', '**Trezor Safe 7**', 'Price', '~$999');
  const write = spawnSync(process.execPath, [script, '--write', ...asOf], { encoding: 'utf8' });
  expect(write.status).toBe(0);
  expect(write.stdout).toContain('review article:trezor-vs-ledger.md line 17:');
  const article = fs.readFileSync(path.join(root, 'articles', 'trezor-vs-ledger.md'), 'utf8');
  expect(article).toContain('lower table price (~$79 vs ~$179)');
  const hardware = fs.readFileSync(path.join(root, 'articles', 'most-secure-hardware-wallet.md'), 'utf8');
  expect(hardware).toContain('| **Price** | ~$999 | ~$219 | ~$149 |');
});

// Every lowered prose score must come back (including markdown-link mentions) or be left as a review line.
it('restores linked prose scores and reports unparseable score mentions', () => {
  const { root, script, spawnSync } = copySyncRepo();
  const asOf = ['--as-of', '2026-12-18T00:00:00Z'];
  const files = ['most-secure-hardware-wallet.md', 'rabby-vs-metamask.md'].map((name) => path.join(root, 'articles', name));
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8')
      .replace(/\((\d{1,3})-(\d{1,3})\/100\)/g, (_m, a, b) => `(${Number(a) - 1}-${Number(b) - 1}/100)`)
      .replace(/\((\d{1,3})\/100\)/g, (_m, n) => `(${Number(n) - 1}/100)`);
    fs.writeFileSync(file, text);
  }
  const write = spawnSync(process.execPath, [script, '--write', ...asOf], { encoding: 'utf8' });
  expect(write.status).toBe(0);
  const hardware = fs.readFileSync(files[0], 'utf8');
  expect(hardware).toContain('[ColdCard Mk5](/wallets/hardware/coldcard-mk5) (85/100)');
  expect(hardware).toContain('Ledger scores lower (50-58/100)');
  expect(write.stdout).toContain('review article:most-secure-hardware-wallet.md line 195:');
  expect(write.stdout).toContain('review article:most-secure-hardware-wallet.md line 240:');
  expect(fs.readFileSync(files[1], 'utf8')).not.toContain('(85/100)');
});

it('reports a clean run when articles already match the tables', () => {
  const { script, spawnSync } = copySyncRepo();
  const run = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  expect(run.status).toBe(0);
  expect(run.stdout).toContain('article:best-crypto-card.md: clean');
  expect(run.stdout).toContain('article:rabby-vs-metamask.md: clean');
  expect(run.stdout).not.toContain('drift');
});

it('syncs a table fee that starts with "Up to" instead of truncating it to the first word', () => {
  const { root, script, spawnSync } = copySyncRepo();
  const asOf = ['--as-of', '2026-12-18T00:00:00Z'];
  changeTableCell(root, 'CRYPTO_CARDS.md', '**Meow Card**', 'FX Fee', 'Up to 2.5% (1.5% on non-USD payments + 1% purchase fee)');
  const write = spawnSync(process.execPath, [script, '--write', ...asOf], { encoding: 'utf8' });
  expect(write.status).toBe(0);
  const article = fs.readFileSync(path.join(root, 'articles', 'best-crypto-card.md'), 'utf8');
  const row = article.split('\n').find((line) => line.startsWith('|') && line.includes('**Meow Card**'));
  expect(row).toBeTruthy();
  const cells = row!.split('|').map((cell) => cell.trim());
  expect(cells[5]).toBe('Up to 2.5%');
});

it('syncs a whole multi-word fee value instead of only its first word', () => {
  const { root, script, spawnSync } = copySyncRepo();
  const asOf = ['--as-of', '2026-12-18T00:00:00Z'];
  changeTableCell(root, 'CRYPTO_CARDS.md', '**Reap**', 'FX Fee', 'Not published');
  const write = spawnSync(process.execPath, [script, '--write', ...asOf], { encoding: 'utf8' });
  expect(write.status).toBe(0);
  const article = fs.readFileSync(path.join(root, 'articles', 'best-crypto-card.md'), 'utf8');
  const row = article.split('\n').find((line) => line.startsWith('|') && line.includes('**Reap**'));
  expect(row).toBeTruthy();
  const cells = row!.split('|').map((cell) => cell.trim());
  expect(cells[5]).toBe('Not published');
  const clean = spawnSync(process.execPath, [script, ...asOf], { encoding: 'utf8' });
  expect(clean.status).toBe(0);
  expect(clean.stdout).not.toContain('drift');
});

it('replaces mixed multi-word fee values whole without leftovers or truncation', () => {
  const { root, script, spawnSync } = copySyncRepo();
  const asOf = ['--as-of', '2026-12-18T00:00:00Z'];
  const articlePath = path.join(root, 'articles', 'best-crypto-card.md');
  const original = fs.readFileSync(articlePath, 'utf8');
  const withIssuer = original.replace(
    '| **Reap** | 60 | Hong Kong, Mexico | TBD | 2% | TBD |',
    '| **Reap** | 60 | Hong Kong, Mexico | TBD | 2% per issuer | TBD |',
  );
  expect(withIssuer).not.toBe(original);
  fs.writeFileSync(articlePath, withIssuer);
  changeTableCell(root, 'CRYPTO_CARDS.md', '**Reap**', 'FX Fee', 'See terms');
  changeTableCell(root, 'CRYPTO_CARDS.md', '**Meow Card**', 'FX Fee', 'TBD or 0%');
  const write = spawnSync(process.execPath, [script, '--write', ...asOf], { encoding: 'utf8' });
  expect(write.status).toBe(0);
  const article = fs.readFileSync(articlePath, 'utf8');
  const reap = article.split('\n').find((line) => line.startsWith('|') && line.includes('**Reap**'));
  const meow = article.split('\n').find((line) => line.startsWith('|') && line.includes('**Meow Card**'));
  expect(reap!.split('|').map((cell) => cell.trim())[5]).toBe('See terms');
  expect(meow!.split('|').map((cell) => cell.trim())[5]).toBe('TBD or 0%');
});

it('syncs the methodology version in table scoring notes', () => {
  const { root, script, spawnSync } = copySyncRepo();
  const tables = ['SOFTWARE_WALLETS.md', 'HARDWARE_WALLETS.md', 'CRYPTO_CARDS.md', 'RAMPS.md'];
  for (const name of tables) {
    const file = path.join(root, 'data', 'tables', name);
    const text = fs.readFileSync(file, 'utf8');
    const stale = text.replace(/\(methodology `[^`]+`\)/g, '(methodology `1999-01-01`)');
    expect(stale).not.toBe(text);
    fs.writeFileSync(file, stale);
  }
  const write = spawnSync(process.execPath, [script, '--write'], { encoding: 'utf8' });
  expect(write.status).toBe(0);
  for (const name of tables) {
    const text = fs.readFileSync(path.join(root, 'data', 'tables', name), 'utf8');
    expect(text).toContain(`(methodology \`${SCORING_METHODOLOGY_VERSION}\`)`);
  }
  const check = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  expect(check.status).toBe(0);
  expect(check.stdout).not.toContain('drift');
});

it('replaces a parenthetical fee cell with the source fee instead of prepending to it', () => {
  const { root, script, spawnSync } = copySyncRepo();
  const asOf = ['--as-of', '2026-12-18T00:00:00Z'];
  const articlePath = path.join(root, 'articles', 'best-crypto-card.md');
  const original = fs.readFileSync(articlePath, 'utf8');
  const withNote = original.replace(
    '| **Reap** | 60 | Hong Kong, Mexico | TBD | 2% | TBD |',
    '| **Reap** | 60 | Hong Kong, Mexico | TBD | (see terms) | TBD |',
  );
  expect(withNote).not.toBe(original);
  fs.writeFileSync(articlePath, withNote);
  const write = spawnSync(process.execPath, [script, '--write', ...asOf], { encoding: 'utf8' });
  expect(write.status).toBe(0);
  const article = fs.readFileSync(articlePath, 'utf8');
  const reap = article.split('\n').find((line) => line.startsWith('|') && line.includes('**Reap**'));
  expect(reap!.split('|').map((cell) => cell.trim())[5]).toBe('2%');
});
