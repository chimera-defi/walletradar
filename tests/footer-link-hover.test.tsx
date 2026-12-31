// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { Footer } from '../frontend/src/components/Footer';

let host: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  host = null;
  root = null;
});

describe('Footer comparison links', () => {
  it('hovers with the brand colour and transition like every other footer link', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root!.render(React.createElement(Footer)); });

    const links = Array.from(host.querySelectorAll('footer a'));
    const off = links.filter(
      (a) => a.getAttribute('href')?.startsWith('/docs/') && !a.className.includes('hover:text-sky-400 transition-colors')
    );
    expect(off.map((a) => a.getAttribute('href'))).toEqual([]);
  });
});
