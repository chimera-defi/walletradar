import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parseLastUpdated, parseIsoDate, ageDays, classify, FILES } = require('../scripts/check_freshness.js');

describe('check_freshness', () => {
  it('parses the Last Updated line (null when missing or malformed) and computes age in days', () => {
    expect(parseLastUpdated('x\n**Last Updated:** October 17, 2026 | link').toISOString().slice(0, 10)).toBe('2026-10-17');
    expect(parseLastUpdated('nothing')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** Smarch 3, 2026')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** February 31, 2026')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** December 0, 2026')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** April 31, 2026')).toBeNull();
    const d = parseLastUpdated('**Last Updated:** October 1, 2026');
    expect(ageDays(d, new Date('2026-10-31T00:00:00Z'))).toBe(30);
  });
  it('rejects malformed or impossible --today dates', () => {
    expect(parseIsoDate('2026-02-28')?.toISOString().slice(0, 10)).toBe('2026-02-28');
    expect(parseIsoDate('2026-02-31')).toBeNull();
    expect(parseIsoDate('not-a-date')).toBeNull();
    expect(parseIsoDate(undefined)).toBeNull();
  });

  it('classifies by age', () => {
    expect(classify(30)).toBe('fresh');
    expect(classify(31)).toBe('warn');
    expect(classify(91)).toBe('stale');
    expect(classify(null)).toBe('missing');
    expect(classify(NaN)).toBe('missing');
    expect(classify(Infinity)).toBe('missing');
  });
});

describe('check_freshness edge cases', () => {
  it('rejects impossible calendar dates and trailing-digit years', () => {
    expect(parseLastUpdated('**Last Updated:** February 31, 2026')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** February 29, 2025')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** February 29, 2024')?.toISOString().slice(0, 10)).toBe('2024-02-29');
    expect(parseLastUpdated('**Last Updated:** January 0, 2026')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** October 17, 20269')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** January 1, 0099')?.toISOString().slice(0, 10)).toBe('0099-01-01');
  });

  it('exits 2 with an error on a missing or invalid --today instead of reporting fresh', () => {
    const { execFileSync } = require('node:child_process') as typeof import('node:child_process');
    for (const args of [['--today', 'bogus'], ['--today', '2026-02-31'], ['--today']]) {
      let error: any;
      try {
        execFileSync('node', ['scripts/check_freshness.js', ...args], { encoding: 'utf8', stdio: 'pipe' });
      } catch (e) {
        error = e;
      }
      expect(error?.status, args.join(' ')).toBe(2);
      expect(String(error?.stderr)).toMatch(/Invalid --today/);
    }
  });
});

describe('check_freshness table coverage', () => {
  it('checks every comparison table the site renders', () => {
    const fs = require('node:fs') as typeof import('node:fs');
    const path = require('node:path') as typeof import('node:path');
    const source = fs.readFileSync(path.join(__dirname, '..', 'frontend', 'src', 'lib', 'markdown.ts'), 'utf8');
    const documentConfig = source.slice(0, source.indexOf('const DETAILS_FILES'));
    const tables = [...documentConfig.matchAll(/'(data\/tables\/[A-Z_]+\.md)'/g)].map((m) => path.basename(m[1]));
    expect(tables.length).toBeGreaterThan(0);
    for (const table of new Set(tables)) expect(FILES, table).toContain(table);
  });
});
