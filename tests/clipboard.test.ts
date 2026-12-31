/**
 * Tests for frontend/src/lib/clipboard.ts
 * Run with: bunx vitest run tests/clipboard.test.ts
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyTextToClipboard } from '../frontend/src/lib/clipboard';

function stubClipboard(execCommandResult: boolean) {
  let appended = 0;
  let removed = 0;
  const textarea = {
    value: '',
    style: {} as Record<string, string>,
    focused: false,
    selected: false,
    parentNode: null as unknown,
    focus() { this.focused = true; },
    select() { this.selected = true; },
  };
  const body = {
    appendChild(el: typeof textarea) {
      appended += 1;
      el.parentNode = body;
    },
    removeChild(el: typeof textarea) {
      removed += 1;
      el.parentNode = null;
    },
  };
  vi.stubGlobal('document', {
    body,
    createElement: vi.fn(() => textarea),
    execCommand: vi.fn(() => execCommandResult),
  });
  return { textarea, getAppended: () => appended, getRemoved: () => removed };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('copyTextToClipboard', () => {
  it('uses the async Clipboard API when it succeeds', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const { getAppended } = stubClipboard(false);
    await expect(copyTextToClipboard('hello')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello');
    expect(getAppended()).toBe(0);
  });

  it('falls back to execCommand when the Clipboard API is unavailable', async () => {
    vi.stubGlobal('navigator', {});
    const { textarea, getAppended, getRemoved } = stubClipboard(true);
    await expect(copyTextToClipboard('hello')).resolves.toBe(true);
    expect(getAppended()).toBe(1);
    expect(textarea.value).toBe('hello');
    expect(textarea.focused).toBe(true);
    expect(textarea.selected).toBe(true);
    expect(getRemoved()).toBe(1);
  });

  it('falls back to execCommand when the Clipboard API rejects', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
    });
    const { textarea, getAppended, getRemoved } = stubClipboard(true);
    await expect(copyTextToClipboard('hello')).resolves.toBe(true);
    expect(getAppended()).toBe(1);
    expect(textarea.value).toBe('hello');
    expect(getRemoved()).toBe(1);
  });

  it('restores focus to the previously focused element after fallback copy', async () => {
    vi.stubGlobal('navigator', {});
    const trigger = { focus: vi.fn() };
    const { getRemoved } = stubClipboard(true);
    (globalThis as unknown as { document: { activeElement: unknown } }).document.activeElement = trigger;
    await expect(copyTextToClipboard('hello')).resolves.toBe(true);
    expect(getRemoved()).toBe(1);
    expect(trigger.focus).toHaveBeenCalledTimes(1);
  });

  it('returns false and cleans up when every copy path fails', async () => {
    vi.stubGlobal('navigator', {});
    const { getRemoved } = stubClipboard(false);
    await expect(copyTextToClipboard('hello')).resolves.toBe(false);
    expect(getRemoved()).toBe(1);
  });
});
