// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { FAQ } from '../frontend/src/components/FAQ';

let host: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  host = null;
  root = null;
});

describe('FAQ category filter', () => {
  it('does not open an unrelated question at the same index after filtering', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root!.render(React.createElement(FAQ)); });

    const accordionButtons = () =>
      Array.from(document.querySelectorAll('button[aria-expanded]')) as HTMLButtonElement[];

    await act(async () => { accordionButtons()[1].click(); });
    expect(accordionButtons()[1].getAttribute('aria-expanded')).toBe('true');

    const technical = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent === 'Technical'
    ) as HTMLButtonElement;
    await act(async () => { technical.click(); });

    expect(accordionButtons()).toHaveLength(2);
    expect(accordionButtons().filter((button) => button.getAttribute('aria-expanded') === 'true')).toHaveLength(0);
  });

  it('labels the comparison category as Comparison', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root!.render(React.createElement(FAQ)); });

    const labels = Array.from(document.querySelectorAll('button')).map((button) => button.textContent);
    expect(labels).toContain('Comparison');
    expect(labels).not.toContain('About Wallet Radar');
  });

  it('lets an open answer grow beyond a fixed height cap', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root!.render(React.createElement(FAQ)); });

    const firstButton = document.querySelector('button[aria-expanded]') as HTMLButtonElement;
    const firstPanel = firstButton.nextElementSibling as HTMLDivElement;

    expect(firstPanel.className).toContain('grid-rows-[1fr]');
    expect(firstPanel.className).not.toMatch(/\bmax-h-\d/);
  });

  it('hides a collapsed answer from assistive technology', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root!.render(React.createElement(FAQ)); });

    const firstButton = document.querySelector('button[aria-expanded]') as HTMLButtonElement;
    const firstPanel = firstButton.nextElementSibling as HTMLDivElement;

    // First question opens by default, so its answer must stay exposed.
    expect(firstButton.getAttribute('aria-expanded')).toBe('true');
    expect(firstPanel.hasAttribute('aria-hidden')).toBe(false);

    await act(async () => { firstButton.click(); });
    expect(firstButton.getAttribute('aria-expanded')).toBe('false');
    expect(firstPanel.getAttribute('aria-hidden')).toBe('true');

    await act(async () => { firstButton.click(); });
    expect(firstButton.getAttribute('aria-expanded')).toBe('true');
    expect(firstPanel.hasAttribute('aria-hidden')).toBe(false);
  });
});
