// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { SiteSearch } from '../frontend/src/components/SiteSearch';

vi.mock('../frontend/node_modules/next/navigation.js', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const items = Array.from({ length: 30 }, (_, i) => ({
  id: `r${i}`, title: `Rabby result ${i}`, description: `d${i}`, content: `rabby ${i}`,
  type: 'doc' as const, url: `/x/${i}`,
}));

let scrollCalls: Element[] = [];
beforeEach(() => {
  scrollCalls = [];
  (Element.prototype as unknown as { scrollIntoView: (arg?: unknown) => void }).scrollIntoView = function (this: Element) { scrollCalls.push(this); };
  globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => items } as Response);
  localStorage.clear();
});
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ''; });

describe('SiteSearch keyboard scroll', () => {
  it('scrolls the highlighted result into view', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => { root.render(React.createElement(SiteSearch)); });

    const open = document.querySelector('[aria-label="Search site"]') as HTMLElement;
    await act(async () => { open.click(); });

    const input = document.querySelector('input[type="text"]') as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    setter.call(input, 'rabby');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
    await act(async () => { input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); });
    await act(async () => { input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); });

    const resultButtons = Array.from(document.querySelectorAll('button')).filter((b) => b.textContent?.includes('Rabby result'));
    expect(resultButtons.length).toBeGreaterThan(0);
    const highlighted = resultButtons.find((b) => b.className.includes('border-sky-500/30'));
    expect(highlighted).toBeTruthy();
    expect(scrollCalls.length).toBeGreaterThan(0);
    const last = scrollCalls[scrollCalls.length - 1];
    expect(last === highlighted).toBe(true);
  });

  it('scrolls the first result into view when a new query keeps the same result count', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => { root.render(React.createElement(SiteSearch)); });

    const open = document.querySelector('[aria-label="Search site"]') as HTMLElement;
    await act(async () => { open.click(); });

    const input = document.querySelector('input[type="text"]') as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    const search = async (value: string) => {
      setter.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
    };

    await search('rabby');
    scrollCalls = [];
    await search('result');

    const resultButtons = Array.from(document.querySelectorAll('button')).filter((b) => b.textContent?.includes('Rabby result'));
    expect(resultButtons.length).toBe(20);
    expect(scrollCalls[scrollCalls.length - 1]).toBe(resultButtons[0]);
  });
});
