// @vitest-environment jsdom
import { expect, test, vi, beforeEach } from 'vitest';
vi.mock('../frontend/src/lib/outbound-links.json', () => ({ default: {
  'bitpay.com': { vendor: 'BitPay', link: 'https://tracking.example/bitpay' },
  'coingate.com': { vendor: 'CoinGate', link: null },
} }));
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { ProductLink } from '../frontend/src/components/ProductLink';

beforeEach(() => {
  document.body.innerHTML = '';
  (window as { gtag?: (...args: unknown[]) => void }).gtag = vi.fn();
});

function renderAndClick(href: string, button: number) {
  ((window as { gtag: ReturnType<typeof vi.fn> }).gtag as ReturnType<typeof vi.fn>).mockClear();
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(React.createElement(ProductLink, { href, place: 'table', markdownTracking: true }, 'CoinGate'));
  });
  const a = container.querySelector('a')!;
  act(() => { a.dispatchEvent(new MouseEvent(button === 0 ? 'click' : 'auxclick', { bubbles: true, button })); });
  return (window as { gtag: ReturnType<typeof vi.fn> }).gtag.mock.calls as unknown[][];
}

test('left and middle clicks on a docs-table link each send the outbound click event', () => {
  const left = renderAndClick('https://coingate.com/', 0);
  expect(left.filter(c => c[1] === 'click' && (c[2] as { event_category: string }).event_category === 'outbound').length).toBe(1);
  expect(left.some(c => c[1] === 'product_click')).toBe(true);

  const middle = renderAndClick('https://coingate.com/', 1);
  const outbound = middle.filter(c => c[1] === 'click' && (c[2] as { event_category: string }).event_category === 'outbound');
  expect(outbound.length).toBe(1);
  expect(middle.some(c => c[1] === 'product_click')).toBe(true);
});
