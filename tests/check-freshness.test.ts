import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const { parseLastUpdated, ageDays, classify } = require('../scripts/check_freshness.js');
const script = new URL('../scripts/check_freshness.js', import.meta.url).pathname;

describe('check_freshness', () => {
  it('parses the Last Updated line (null when missing or malformed) and computes age in days', () => {
    expect(parseLastUpdated('x\n**Last Updated:** October 17, 2026 | link').toISOString().slice(0, 10)).toBe('2026-10-17');
    expect(parseLastUpdated('nothing')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** Smarch 3, 2026')).toBeNull();
    const d = parseLastUpdated('**Last Updated:** October 1, 2026');
    expect(ageDays(d, new Date('2026-10-31T00:00:00Z'))).toBe(30);
  });
  it('classifies by age', () => {
    expect(classify(30)).toBe('fresh');
    expect(classify(31)).toBe('warn');
    expect(classify(91)).toBe('stale');
    expect(classify(null)).toBe('missing');
  });
});

describe('check_freshness edge cases', () => {
  it('rejects impossible calendar dates in Last Updated', () => {
    expect(parseLastUpdated('**Last Updated:** February 30, 2026')).toBeNull();
    expect(parseLastUpdated('**Last Updated:** April 31, 2026')).toBeNull();
  });
  it('exits 2 for missing or invalid --today args', () => {
    for (const args of [['--today', 'nope'], ['--today'], ['--today', '2026-02-31']]) {
      const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
      expect(r.status, JSON.stringify(args)).toBe(2);
      expect(r.stderr).toMatch(/--today/);
    }
  });
});
