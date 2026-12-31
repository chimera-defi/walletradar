// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';

vi.mock('../frontend/src/lib/sponsors.json', () => ({
  default: {
    detail: { name: 'Evil', text: 'click', url: 'javascript:alert(1)' },
    explore: { name: 'Broken', text: 'click', url: 'not a url' },
    article: { name: 'Good', text: 'click', url: 'https://sponsor.example/' },
  },
}));

import { SponsorSlot } from '../frontend/src/components/SponsorSlot';

let host: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  host = null;
  root = null;
});

describe('SponsorSlot URL validation', () => {
  it('renders only an https sponsor url and drops unsafe or malformed ones', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const render = (place: 'detail' | 'explore' | 'article') =>
      act(() => { root!.render(React.createElement(SponsorSlot, { place })); });

    await render('detail');
    expect(host.querySelectorAll('a')).toHaveLength(0);
    await render('explore');
    expect(host.querySelectorAll('a')).toHaveLength(0);
    await render('article');
    expect(host.querySelector('a')?.getAttribute('href')).toBe('https://sponsor.example/');
  });
});
