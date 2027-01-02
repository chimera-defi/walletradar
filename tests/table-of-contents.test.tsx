// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { TableOfContents } from '../frontend/src/components/TableOfContents';

function mount(items: { id: string; title: string; level: number }[]) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => { root.render(React.createElement(TableOfContents, { items })); });
  return { host, root };
}

describe('TableOfContents active link', () => {
  it('highlights the section in view, not a later one sharing the trigger band', () => {
    const els: Element[] = [];
    let cb: ((entries: unknown[]) => void) | null = null;
    (globalThis as { IntersectionObserver: unknown }).IntersectionObserver = class {
      constructor(c: (entries: unknown[]) => void) { cb = c; }
      observe(el: Element) { els.push(el); }
      disconnect() {}
      unobserve() {}
    };
    document.body.innerHTML = '<h2 id="a">A</h2><h2 id="b">B</h2><h2 id="c">C</h2>';
    const items = [
      { id: 'a', title: 'A', level: 2 },
      { id: 'b', title: 'B', level: 2 },
      { id: 'c', title: 'C', level: 2 },
    ];
    const { host, root } = mount(items);
    const links = host.querySelectorAll('a');
    const active = () => [...links].filter(l => l.className.includes('text-primary')).map(l => l.getAttribute('href'));
    act(() => {
      cb!([
        { isIntersecting: true, target: els[0], boundingClientRect: { top: 0 } },
        { isIntersecting: true, target: els[1], boundingClientRect: { top: 10 } },
      ]);
    });
    expect(active()).toEqual(['#a']);
    act(() => {
      cb!([
        { isIntersecting: true, target: els[2], boundingClientRect: { top: 5 } },
        { isIntersecting: false, target: els[0], boundingClientRect: { top: -500 } },
      ]);
    });
    expect(active()).toEqual(['#c']);
    act(() => { root.unmount(); });
    host.remove();
  });

  it('moves to a still-visible heading when the active one leaves the band alone', () => {
    const els: Element[] = [];
    let cb: ((entries: unknown[]) => void) | null = null;
    (globalThis as { IntersectionObserver: unknown }).IntersectionObserver = class {
      constructor(c: (entries: unknown[]) => void) { cb = c; }
      observe(el: Element) { els.push(el); }
      disconnect() {}
      unobserve() {}
    };
    document.body.innerHTML = '<h2 id="a">A</h2><h2 id="b">B</h2>';
    const { host, root } = mount([
      { id: 'a', title: 'A', level: 2 },
      { id: 'b', title: 'B', level: 2 },
    ]);
    const active = () => [...host.querySelectorAll('a')].filter(l => l.className.includes('text-primary')).map(l => l.getAttribute('href'));
    act(() => {
      cb!([
        { isIntersecting: true, target: els[0], boundingClientRect: { top: 0 } },
        { isIntersecting: true, target: els[1], boundingClientRect: { top: 10 } },
      ]);
    });
    expect(active()).toEqual(['#a']);
    // Real observer: only the heading that changed state is delivered, so B (still in the band) is absent here.
    act(() => {
      cb!([{ isIntersecting: false, target: els[0], boundingClientRect: { top: -500 } }]);
    });
    expect(active()).toEqual(['#b']);
    act(() => { root.unmount(); });
    host.remove();
  });
});
