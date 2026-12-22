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

  expect(dataLayer).toEqual([['event', 'product_click', { link_domain: 'ledger.com', link_place: 'detail' }]]);
});
