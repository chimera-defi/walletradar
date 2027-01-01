import type { Element, ElementContent, Root, RootContent } from 'hast';

export interface CollapsibleOptions {
  /** Whether the section under this heading starts collapsed; `parent` is the text of the enclosing H2. */
  collapse: (level: number, text: string, parent: string) => boolean;
  /** Whether a section keeps its subsections; if not, it ends at the next heading of any level. */
  absorbs: (text: string) => boolean;
}

const headingLevel = (node: RootContent): number =>
  node.type === 'element' && /^h[1-6]$/.test(node.tagName) ? Number(node.tagName[1]) : 0;

const textOf = (node: RootContent): string =>
  node.type === 'text' ? node.value : node.type === 'element' ? node.children.map(textOf).join('') : '';

const element = (tagName: string, className: string, children: ElementContent[]): Element =>
  ({ type: 'element', tagName, properties: { className: [className] }, children });

/**
 * Wrap a heading and its section in a native
 * <details>, so the text stays in the static HTML. Run after rehype-slug: heading ids are untouched.
 */
export function rehypeCollapsible({ collapse, absorbs }: CollapsibleOptions) {
  return (tree: Root) => {
    const root: RootContent[] = [];
    const open: { level: number; absorbs: boolean; text: string; children: ElementContent[] }[] = [];
    const outline: { level: number; text: string; collapsed: boolean }[] = [];
    for (const node of tree.children) {
      const level = headingLevel(node);
      const text = level ? textOf(node).trim() : '';
      if (level) {
        while (open.length && (open[open.length - 1].level >= level || !open[open.length - 1].absorbs)) open.pop();
        while (outline.length && outline[outline.length - 1].level >= level) outline.pop();
      }
      /** `parent` is the text of the nearest still-open enclosing H2, never a stale closed section. */
      const sectionParent = open.findLast(section => section.level === 2)?.text ?? '';
      const outlineParent = outline.findLast(heading => heading.level === 2 && !heading.collapsed)?.text ?? '';
      const parent = sectionParent || outlineParent;
      const target: RootContent[] = open.length ? open[open.length - 1].children : root;
      const collapsedSection = level !== 0 && collapse(level, text, parent);
      if (collapsedSection) {
        const body = element('div', 'md-section-body', []);
        target.push(element('details', 'md-section', [element('summary', 'md-section-summary', [node as Element]), body]));
        open.push({ level, absorbs: absorbs(text), text, children: body.children });
      } else {
        target.push(node);
      }
      if (level) outline.push({ level, text, collapsed: collapsedSection });
    }
    tree.children = root;
  };
}
