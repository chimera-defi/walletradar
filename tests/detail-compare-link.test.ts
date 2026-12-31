import { describe, expect, it } from 'vitest';
import { buildCompareLinkHref, MAX_COMPARE_ITEMS } from '@/lib/compare-link';

describe('buildCompareLinkHref', () => {
  it('builds an explore compare URL for supported tabs', () => {
    expect(buildCompareLinkHref('hardware', ['trezor', 'ledger'])).toBe(
      '/explore?tab=hardware&hw=trezor,ledger&compare=1'
    );
    expect(buildCompareLinkHref('software', ['a'])).toBe('/explore?tab=software&sw=a&compare=1');
    expect(buildCompareLinkHref('cards', ['c'])).toBe('/explore?tab=cards&cd=c&compare=1');
    expect(buildCompareLinkHref('ramps', ['r'])).toBe('/explore?tab=ramps&rp=r&compare=1');
  });

  it('returns null for unsupported types', () => {
    expect(buildCompareLinkHref('qr-payments', ['x'])).toBeNull();
    expect(buildCompareLinkHref('perp-dexes', ['x'])).toBeNull();
    expect(buildCompareLinkHref('toString', ['x'])).toBeNull();
    expect(buildCompareLinkHref('constructor', ['x'])).toBeNull();
  });

  it('respects the maximum selection count and deduplicates', () => {
    const ids = ['a', 'b', 'a', 'c', 'd', 'e'];
    const href = buildCompareLinkHref('software', ids);
    expect(href).toBe(`/explore?tab=software&sw=a,b,c,d&compare=1`);
    expect(href?.split('sw=')[1].split('&')[0].split(',')).toHaveLength(MAX_COMPARE_ITEMS);
  });

  it('drops blank ids and returns null when nothing is selected', () => {
    expect(buildCompareLinkHref('hardware', ['', '  '])).toBeNull();
    expect(buildCompareLinkHref('hardware', [])).toBeNull();
  });
});
