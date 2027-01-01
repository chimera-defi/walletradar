import { createRequire } from 'node:module';
import { expect, it } from 'vitest';

const t = createRequire(import.meta.url)('../frontend/src/lib/table-parse.js');
const doc = ['intro', '| Name | Score |', '| --- | :---: |', '| **A** | 90 |', '| ~~[B](x)~~ | 80 |', '', '| z |'];

it('splits, detects and parses the first table', () => {
  expect(t.splitRow(' | a | b c |  ')).toEqual(['a', 'b c']);
  expect(t.isSeparatorLine('| --- | :---: |')).toBe(true);
  const start = doc.findIndex(t.isFirstTableHeader);
  expect(t.parseTable(doc, start)).toEqual({ header: ['Name', 'Score'], rows: [['**A**', '90'], ['~~[B](x)~~', '80']] });
  expect(t.stripMarkdown('~~**[Bee](http://x)**~~ <br>  ok')).toBe('Bee ok');
});

it('rejects a duplicated column instead of resolving it first-wins in one helper and last-wins in another', () => {
  const header = ['Wallet', 'Score', 'Score'];
  expect(() => t.rowByHeader(header, ['A', '1', '99'])).toThrow('Duplicate column "Score"');
  expect(() => t.columnIndex(header, 'Score')).toThrow('Duplicate column "Score"');
  expect(t.columnIndex(['Wallet', 'Score'], 'Score')).toBe(1);
  expect(t.rowByHeader(['Wallet', 'Score'], ['A', '90'])).toEqual({ Wallet: 'A', Score: '90' });
});

it('reads only own row cells, not Object.prototype members', () => {
  const row = t.rowByHeader(['Wallet'], ['A']);
  expect(t.cellsByHeader(['Wallet', 'constructor', 'toString', '__proto__'], row)).toEqual(['A', '', '', '']);
  expect(t.cellsByHeader(['__proto__'], t.rowByHeader(['__proto__'], ['own']))).toEqual(['own']);
});
