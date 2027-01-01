// @vitest-environment jsdom
import { expect, test, vi } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { OutboundLink } from '../frontend/src/components/OutboundLink';

test('middle click sends the outbound click event', () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const gtag = vi.fn();
  (window as { gtag?: (...args: unknown[]) => void }).gtag = gtag;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(React.createElement(OutboundLink, { href: 'https://example.com/', target: '_blank', trackLabel: 'Example' }, 'Example'));
  });
  const a = container.querySelector('a')!;
  act(() => { a.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, button: 1 })); });
  const outbound = gtag.mock.calls.filter(c => c[1] === 'click' && (c[2] as { event_category?: string }).event_category === 'outbound');
  expect(outbound).toHaveLength(1);
});
