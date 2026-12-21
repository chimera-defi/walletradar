import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { processTable } = require('../scripts/sync_table_scores.js');
const { recommendationEmoji } = require('../frontend/src/lib/scoring.js');
const root = path.resolve(__dirname, '..');

// Tied scores in unsorted order: bands used to follow file order, so a second pass moved them.
it('reaches its fixed point in one --write pass', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sync-')), 'T.md');
  const header = '| Provider | Score | Rec |';
  fs.writeFileSync(file, [header, '| --- | --- | --- |', ...['D', 'C', 'B', 'A', 'E'].map((n) => `| **${n}** | 50 | 🟡 |`)].join('\n') + '\n');
  const config = {
    label: 'ramps',
    file,
    header,
    compute: (cells: string[]) => ({ score: Number(cells[1]), recommendation: 'situational', signals: { status: 'active' } }),
    updateCells: (cells: string[], info: { recommendation: string }) => { cells[2] = recommendationEmoji(info.recommendation); return cells; },
  };
  processTable(config, { write: true });
  const once = fs.readFileSync(file, 'utf8');
  expect(once.split('\n')[2]).toContain('**A**');
  expect(processTable(config, { write: true }).changed).toBe(false);
  expect(fs.readFileSync(file, 'utf8')).toBe(once);
});

it('rejects a header with no separator instead of silently reporting zero rows', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sync-')), 'T.md');
  const header = '| Provider | Score | Rec |';
  fs.writeFileSync(file, `${header}\n`);
  const config = {
    label: 'ramps',
    file,
    header,
    compute: (cells: string[]) => ({ score: Number(cells[1]), recommendation: 'situational', signals: { status: 'active' } }),
    updateCells: (cells: string[], info: { recommendation: string }) => { cells[2] = recommendationEmoji(info.recommendation); return cells; },
  };
  expect(() => processTable(config, { write: true })).toThrow(/separator/);
  expect(fs.readFileSync(file, 'utf8')).toBe(`${header}\n`);
  for (const badSep of ['| |', '| --- |', '| --- | --- |']) {
    fs.writeFileSync(file, `${header}\n${badSep}\n`);
    expect(() => processTable(config, { write: true }), badSep).toThrow(/separator/);
    expect(fs.readFileSync(file, 'utf8')).toBe(`${header}\n${badSep}\n`);
  }
});

it('does not write earlier tables when a later table is malformed', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-transaction-'));
  fs.cpSync(path.join(root, 'scripts'), path.join(tmp, 'scripts'), { recursive: true });
  fs.cpSync(path.join(root, 'data'), path.join(tmp, 'data'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'frontend', 'src'), { recursive: true });
  fs.cpSync(path.join(root, 'frontend', 'src', 'lib'), path.join(tmp, 'frontend', 'src', 'lib'), { recursive: true });

  const softwarePath = path.join(tmp, 'data', 'tables', 'SOFTWARE_WALLETS.md');
  const lines = fs.readFileSync(softwarePath, 'utf8').split('\n');
  const rowIndex = lines.findIndex((line) => line.startsWith('| **') || line.startsWith('| [**'));
  const cells = lines[rowIndex].split('|').slice(1, -1).map((cell) => cell.trim());
  cells[1] = '0';
  lines[rowIndex] = `| ${cells.join(' | ')} |`;
  fs.writeFileSync(softwarePath, `${lines.join('\n')}`);
  const drifted = fs.readFileSync(softwarePath, 'utf8');
  fs.writeFileSync(path.join(tmp, 'data', 'tables', 'HARDWARE_WALLETS.md'), '');

  const result = spawnSync(process.execPath, [path.join(tmp, 'scripts', 'sync_table_scores.js'), '--write'], { cwd: tmp, encoding: 'utf8' });
  expect(result.status).toBe(1);
  expect(fs.readFileSync(softwarePath, 'utf8')).toBe(drifted);
});


it('rejects rows with the wrong column count instead of fabricating cells', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sync-shape-')), 'T.md');
  const header = '| Provider | Score | Rec |';
  fs.writeFileSync(file, [header, '| --- | --- | --- |', '| **A** | 50 |'].join('\n') + '\n');
  const config = {
    label: 'ramps',
    file,
    header,
    compute: (cells: string[]) => ({ score: Number(cells[1]), recommendation: 'situational', signals: { status: 'active' } }),
    updateCells: (cells: string[], info: { recommendation: string }) => { cells[2] = recommendationEmoji(info.recommendation); return cells; },
  };
  expect(() => processTable(config, { write: true })).toThrow(/row 1 has 2 columns, expected 3/);
  expect(fs.readFileSync(file, 'utf8')).toContain('| **A** | 50 |');
});
