// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { Tooltip } from '../frontend/src/components/Tooltip';

let root: ReturnType<typeof createRoot> | null = null;

afterEach(() => {
  root?.unmount();
  document.body.innerHTML = '';
  root = null;
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function mountTrigger(): Promise<HTMLElement> {
  const host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root!.render(React.createElement(Tooltip, { content: 'tip content' }));
  });
  return host.querySelector('span') as HTMLElement;
}

const tooltip = () => document.querySelector('[role="tooltip"]');

describe('Tooltip Escape', () => {
  it('closes when Escape is pressed inside the tooltip after hover-open', async () => {
    const trigger = await mountTrigger();
    await act(async () => { trigger.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); });
    await act(async () => { await sleep(80); });
    expect(tooltip()).toBeTruthy();
    await act(async () => { tooltip()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    await act(async () => { await sleep(20); });
    expect(tooltip()).toBeNull();
  });

  it('closes when Escape is pressed inside the tooltip after click-open', async () => {
    const trigger = await mountTrigger();
    await act(async () => { trigger.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    await act(async () => { await sleep(80); });
    expect(tooltip()).toBeTruthy();
    await act(async () => { tooltip()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    await act(async () => { await sleep(20); });
    expect(tooltip()).toBeNull();
  });

  it('still opens on focus after an Escape close', async () => {
    const trigger = await mountTrigger();
    await act(async () => { trigger.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); });
    await act(async () => { await sleep(80); });
    await act(async () => { tooltip()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    await act(async () => { await sleep(20); });
    (document.activeElement as HTMLElement | null)?.blur();
    await act(async () => { trigger.focus(); });
    await act(async () => { await sleep(20); });
    expect(tooltip()).toBeTruthy();
  });

  it('opens on the next genuine focus if the Escape refocus does not fire a focus event', async () => {
    const trigger = await mountTrigger();
    await act(async () => { trigger.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); });
    await act(async () => { await sleep(80); });
    const originalFocus = trigger.focus.bind(trigger);
    trigger.focus = () => {};
    await act(async () => { tooltip()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    await act(async () => { await sleep(20); });
    expect(tooltip()).toBeNull();
    trigger.focus = originalFocus;
    (document.activeElement as HTMLElement | null)?.blur();
    await act(async () => { trigger.focus(); });
    await act(async () => { await sleep(20); });
    expect(tooltip()).toBeTruthy();
  });
});
