// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { SocialShare } from '../frontend/src/components/SocialShare';

vi.mock('@/lib/clipboard', () => ({ copyTextToClipboard: vi.fn(async () => true) }));

let host: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  vi.useRealTimers();
  host = null;
  root = null;
});

describe('SocialShare copy link', () => {
  it('keeps the Copied indicator for 2s after the most recent copy, not the first', async () => {
    vi.useFakeTimers();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root!.render(React.createElement(SocialShare, {
        url: 'https://walletradar.org/docs/software-wallets/',
        title: 'Software Wallets',
        size: 'large',
      }));
    });

    const copyButton = () => host!.querySelector('button[aria-label="Copy link"]') as HTMLButtonElement;

    await act(async () => { copyButton().click(); });
    expect(copyButton().title).toBe('Copied!');

    await act(async () => { vi.advanceTimersByTime(1500); });
    await act(async () => { copyButton().click(); });
    expect(copyButton().title).toBe('Copied!');

    // 600ms after the second copy (2.1s after the first): a timer from the
    // first click would already have cleared the indicator.
    await act(async () => { vi.advanceTimersByTime(600); });
    expect(copyButton().title).toBe('Copied!');

    await act(async () => { vi.advanceTimersByTime(1400); });
    expect(copyButton().title).toBe('Copy link');
  });
});
