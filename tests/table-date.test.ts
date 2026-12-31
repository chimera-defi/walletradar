import { describe, expect, it } from 'vitest';
import { normalizeTableDate, tableDateFromDocuments } from '../frontend/src/lib/table-date';

describe('table date', () => {
  it('normalizes calendar dates without build-host timezone drift', () => {
    expect(normalizeTableDate('December 26, 2026')).toBe('2026-12-26');
    expect(normalizeTableDate('2026-12-26')).toBe('2026-12-26');
  });

  it('returns undefined for unknown or invalid dates', () => {
    expect(normalizeTableDate(undefined)).toBeUndefined();
    expect(normalizeTableDate('')).toBeUndefined();
    expect(normalizeTableDate('not a date')).toBeUndefined();
    expect(normalizeTableDate('2026-02-30')).toBeUndefined();
    expect(normalizeTableDate('February 30, 2026')).toBeUndefined();
  });

  it('reads the date from the matching table document', () => {
    const docs = [
      { slug: 'software-wallets', lastUpdated: 'December 26, 2026' },
      { slug: 'ramps' },
    ];
    expect(tableDateFromDocuments(docs, 'software-wallets')).toBe('2026-12-26');
    expect(tableDateFromDocuments(docs, 'ramps')).toBeUndefined();
    expect(tableDateFromDocuments(docs, 'missing')).toBeUndefined();
  });
});
