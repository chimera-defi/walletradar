import { createRequire } from 'node:module';
import { expect, it } from 'vitest';
import { EnhancedMarkdownRenderer } from '../frontend/src/components/EnhancedMarkdownRenderer';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

it('keeps the prose before the comparison table above it on wide-table docs', () => {
  const content = [
    'intro prose line',
    '',
    '## Complete XYZ Comparison',
    '',
    '| A | B |',
    '| --- | --- |',
    '| 1 | 2 |',
    '| 3 | 4 |',
    '| 5 | 6 |',
    '| 7 | 8 |',
    '',
    'after table prose',
  ].join('\n');
  const html = renderToStaticMarkup(
    React.createElement(EnhancedMarkdownRenderer, { content, showExpandableSections: true, skipFirstH1: true, wideTables: true })
  );
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const intro = text.indexOf('intro prose line');
  const heading = text.indexOf('Complete XYZ Comparison');
  const cell = text.indexOf('A B 1 2');
  const after = text.indexOf('after table prose');
  expect(intro).toBeGreaterThan(-1);
  expect(heading).toBeGreaterThan(intro);
  expect(cell).toBeGreaterThan(heading);
  expect(after).toBeGreaterThan(cell);
});
