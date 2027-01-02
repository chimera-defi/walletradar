import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { expect, it } from 'vitest';

const css = readFileSync(new URL('../frontend/src/app/globals.css', import.meta.url), 'utf8');

it('layers md-section defaults so caller utilities override their margin, padding and background', () => {
  const root = postcss.parse(css);
  const topLevel = root.nodes.filter((node) => node.type === 'rule').map((rule) => rule.selector);
  expect(topLevel).not.toContain('.md-section');
  expect(topLevel).not.toContain('.md-section-summary');

  const components = root.nodes.find((node) => node.type === 'atrule' && node.name === 'layer' && node.params === 'components');
  expect(components?.type).toBe('atrule');
  const selectors = components?.nodes.filter((node) => node.type === 'rule').map((rule) => rule.selector) ?? [];
  expect(selectors).toContain('.md-section');
  expect(selectors).toContain('.md-section-summary');
});
