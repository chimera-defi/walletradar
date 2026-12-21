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
});
