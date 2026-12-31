import { afterEach, expect, test, vi } from 'vitest';
import { countClick } from '../frontend/src/lib/analytics';

afterEach(() => {
  vi.unstubAllGlobals();
});

test('countClick sends a GA4 product_click event and makes no /click.txt request', () => {
  const gtag = vi.fn();
  const fetch = vi.fn();
  vi.stubGlobal('window', { gtag, dataLayer: [] });
  vi.stubGlobal('fetch', fetch);

  countClick('trezor.io', 'table');

  expect(gtag).toHaveBeenCalledTimes(1);
  expect(gtag).toHaveBeenCalledWith('event', 'product_click', { link_domain: 'trezor.io', link_place: 'table' });
  expect(fetch).not.toHaveBeenCalled();
});

test('countClick queues the event when gtag is not loaded yet', () => {
  const dataLayer: unknown[] = [];
  vi.stubGlobal('window', { dataLayer });

  countClick('ledger.com', 'detail');

  // gtag.js only drains pre-load queue entries pushed as an `arguments`
  // object; a plain Array entry is silently dropped (verified against the
  // real gtag.js), so the queued entry must not be an Array.
  expect(dataLayer).toHaveLength(1);
  expect(Array.isArray(dataLayer[0])).toBe(false);
  expect(Array.from(dataLayer[0] as ArrayLike<unknown>)).toEqual([
    'event',
    'product_click',
    { link_domain: 'ledger.com', link_place: 'detail' },
  ]);
});
