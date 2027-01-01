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

describe('Tooltip outside click', () => {
  it('closes immediately when clicking outside right after opening', async () => {
    const trigger = await mountTrigger();
    await act(async () => { trigger.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(tooltip()).toBeTruthy();
    await act(async () => { document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); });
    expect(tooltip()).toBeNull();
  });
});
