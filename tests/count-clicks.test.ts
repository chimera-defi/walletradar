import { describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const script = path.join(root, 'scripts/count_clicks.js');

function runCsv(content: string) {
  const file = path.join(mkdtempSync(path.join(tmpdir(), 'clicks-')), 'log.csv');
  writeFileSync(file, content);
  const res = spawnSync('node', [script, file], { encoding: 'utf8' });
  return { status: res.status, stdout: res.stdout, stderr: res.stderr };
}

describe('count_clicks', () => {
  it('counts only valid /click.txt rows by day, host and place, handling CSV quoting and a BOM', () => {
    const csv = [
      '\uFEFFRequest-Timestamp,cs_uri_stem,cs_uri_query',
      '2026-12-05T10:00:00Z,/click.txt,h=Rabby.io&p=table',
      '2026-12-05T11:00:00Z,/click.txt,"h=rabby.io&p=table&utm_source=a,b"',
      '1764932400000,/click.txt,h=trezor.io&p=compare',
      '2026-12-05,/click.txt,h=rabby.io&p=sponsor-detail',
      '2026-12-05,/click.txt,h=rabby.io&p=bad-place',
      '2026-12-05,/click.txt,h=not a host&p=table',
      '2026-12-05,/other,h=rabby.io&p=table',
      'not-a-date,/click.txt,h=rabby.io&p=table',
      '2026-12-06,/click.txt,h=rabby.io&p=detail',
    ].join('\r\n');
    const res = runCsv(csv);
    expect(res.status).toBe(0);
    expect(res.stdout.trim().split('\n')).toEqual([
      'day,host,place,clicks',
      '2025-12-05,trezor.io,compare,1',
      '2026-12-05,rabby.io,sponsor-detail,1',
      '2026-12-05,rabby.io,table,2',
      '2026-12-06,rabby.io,detail,1',
    ]);
  });

  it('parses escaped quotes and newlines inside quoted CSV fields', () => {
    const csv = 'date,path,query_string\n2026-12-05,"/click.txt","h=rabby.io&p=table&note=say ""hi"""\n';
    const res = runCsv(csv);
    expect(res.status).toBe(0);
    expect(res.stdout.trim().split('\n').at(-1)).toBe('2026-12-05,rabby.io,table,1');
  });

  it('fails cleanly on missing columns, malformed CSV and missing filename', () => {
    expect(runCsv('date,path\n2026-12-05,/click.txt\n').stderr).toContain('Missing required CSV columns: query_string');
    expect(runCsv('date,path,query_string\n2026-12-05,"/click.txt"oops\n').stderr).toContain('Malformed access-log CSV');
    const noArg = spawnSync('node', [script], { encoding: 'utf8' });
    expect(noArg.status).toBe(1);
    expect(noArg.stderr).toContain('Usage:');
  });
});
