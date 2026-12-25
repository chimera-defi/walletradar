import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const css = readFileSync(new URL('../frontend/src/app/globals.css', import.meta.url), 'utf8');

it('keeps markdown list markers beside the item text with wrapped lines indented', () => {
  expect(css).toContain('.prose-wallet ul {\n  @apply list-disc list-outside mb-4 space-y-1 pl-5;\n}');
  expect(css).toContain('.prose-wallet ol {\n  @apply list-decimal list-outside mb-4 space-y-1 pl-5;\n}');
  expect(css).toContain('.prose-wallet li > p {\n  @apply mb-2;\n}');
  expect(css).toContain('.prose-wallet li > p:last-child {\n  @apply mb-0;\n}');
  expect(css).toContain('.prose-wallet ul.contains-task-list {\n  @apply list-inside pl-0;\n}');
});
