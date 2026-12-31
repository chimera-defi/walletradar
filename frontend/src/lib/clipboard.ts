export async function copyTextToClipboard(text: string): Promise<boolean> {
  let fallbackInput: HTMLTextAreaElement | null = null;
  let previousFocus: HTMLElement | null = null;

  try {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Permission denied or no focus: fall through to execCommand.
      }
    }

    previousFocus = document.activeElement as HTMLElement | null;
    fallbackInput = document.createElement('textarea');
    fallbackInput.value = text;
    fallbackInput.style.position = 'fixed';
    fallbackInput.style.opacity = '0';
    document.body.appendChild(fallbackInput);
    fallbackInput.focus();
    fallbackInput.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    if (fallbackInput?.parentNode) {
      fallbackInput.parentNode.removeChild(fallbackInput);
    }
    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    }
  }
}
