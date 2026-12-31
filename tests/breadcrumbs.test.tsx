// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { Breadcrumbs } from '../frontend/src/components/Breadcrumbs';

let host: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  host = null;
  root = null;
});

describe('Breadcrumbs', () => {
  it('does not render a second Home crumb when a caller includes Home in items', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(Breadcrumbs, {
          items: [
            { label: 'Home', href: '/' },
            { label: 'Articles', href: '/articles' },
          ],
        })
      );
    });

    const homeLinks = Array.from(host.querySelectorAll('a')).filter((a) => a.getAttribute('href') === '/');
    expect(homeLinks).toHaveLength(1);
  });
});
