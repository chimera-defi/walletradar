// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { SearchFilter } from '../frontend/src/components/SearchFilter';
import type { MarkdownDocument } from '../frontend/src/lib/markdown';

const documents: MarkdownDocument[] = [
  { slug: 'a', title: 'Comparison Doc', description: 'desc a', content: 'body a', category: 'comparison', order: 1 },
  { slug: 'b', title: 'Guide Doc', description: 'desc b', content: 'body b', category: 'guide', order: 2 },
  { slug: 'c', title: 'Other Doc', description: 'desc c', content: 'body c', category: 'other', order: 3 },
];

let host: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  host = null;
  root = null;
});

describe('SearchFilter category filter', () => {
  it('offers an Other option and filters other-category documents to it', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    let filtered: MarkdownDocument[] = documents;
    await act(async () => {
      root!.render(React.createElement(SearchFilter, {
        documents,
        onFilter: (docs: MarkdownDocument[]) => { filtered = docs; },
      }));
    });

    const select = host.querySelector('select') as HTMLSelectElement;
    const values = Array.from(select.options).map(option => option.value);
    expect(values).toContain('other');

    await act(async () => {
      select.value = 'other';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(filtered.map(doc => doc.slug)).toEqual(['c']);
  });
});
