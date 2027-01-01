import { describe, expect, it } from 'vitest';
import { rehypeCollapsible } from '../frontend/src/lib/rehype-collapsible';
import type { Root } from 'hast';

const text = (value: string) => ({ type: 'text' as const, value });
const p = (value: string) => ({ type: 'element' as const, tagName: 'p', properties: {}, children: [text(value)] });
const h = (level: number, value: string) => ({
  type: 'element' as const,
  tagName: `h${level}`,
  properties: { id: value.toLowerCase() },
  children: [text(value)],
});

describe('rehypeCollapsible', () => {
  it('keeps an absorbed subsection inside its details and closes it at the next sibling heading', () => {
    const tree: Root = {
      type: 'root',
      children: [
        p('intro'),
        h(2, 'Keep'),
        p('inside'),
        h(3, 'Sub'),
        p('subtext'),
        h(2, 'Next'),
        p('tail'),
      ],
    };
    const collapse = (level: number, value: string) => level === 2 && value === 'Keep';
    rehypeCollapsible({ collapse, absorbs: value => value === 'Keep' })(tree);

    expect(tree.children.map(node => (node.type === 'element' ? node.tagName : node.type))).toEqual([
      'p',
      'details',
      'h2',
      'p',
    ]);
    const details = tree.children[1];
    if (details.type !== 'element') throw new Error('expected details');
    const body = details.children[1];
    if (body.type !== 'element') throw new Error('expected body');
    expect(body.children.map(node => (node.type === 'element' ? node.tagName : node.type))).toEqual([
      'p',
      'h3',
      'p',
    ]);
    const summary = details.children[0];
    if (summary.type !== 'element') throw new Error('expected summary');
    expect(summary.children[0]).toMatchObject({
      tagName: 'h2',
      properties: { id: 'keep' },
      children: [{ value: 'Keep' }],
    });
  });

  it('does not pass a stale parent after a non-absorbing section closes', () => {
    const tree: Root = {
      type: 'root',
      children: [h(2, 'Keep'), h(3, 'Sub'), p('tail')],
    };
    const collapse = (level: number, _text: string, parent: string) =>
      level === 2 && _text === 'Keep' ? true : level === 3 && parent === 'Keep';
    rehypeCollapsible({ collapse, absorbs: () => false })(tree);

    expect(tree.children.map(node => (node.type === 'element' ? node.tagName : node.type))).toEqual([
      'details',
      'h3',
      'p',
    ]);
    const details = tree.children[0];
    if (details.type !== 'element') throw new Error('expected details');
    const body = details.children[1];
    if (body.type !== 'element') throw new Error('expected body');
    expect(body.children).toEqual([]);
  });

  it('passes an uncollapsed enclosing H2 as parent', () => {
    const tree: Root = {
      type: 'root',
      children: [h(2, 'Overview'), p('x'), h(3, 'Sub'), h(2, 'Next'), h(3, 'Sub2')],
    };
    const collapse = (level: number, _text: string, parent: string) => level === 3 && parent === 'Overview';
    rehypeCollapsible({ collapse, absorbs: () => true })(tree);

    expect(tree.children.map(node => (node.type === 'element' ? node.tagName : node.type))).toEqual([
      'h2',
      'p',
      'details',
      'h2',
      'h3',
    ]);
  });
});
