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

it('puts perp fee columns before chain and model', () => {
  const content = [
    '## Perp DEX comparison (4 venues)',
    '',
    '| Venue | Chain | Model | Taker | Maker | Open Interest |',
    '| --- | --- | --- | --- | --- | --- |',
    '| Alpha | L1 | Book | 0.01% | 0% | $4M |',
    '| Beta | L2 | Pool | 0.02% | 0.01% | $3M |',
    '| Gamma | L3 | RFQ | 0.03% | 0.02% | $2M |',
    '| Delta | L4 | Hybrid | 0.04% | 0.03% | $1M |',
  ].join('\n');
  const html = renderToStaticMarkup(
    React.createElement(EnhancedMarkdownRenderer, { content, showExpandableSections: true, skipFirstH1: true, wideTables: true })
  );
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const taker = text.indexOf('Taker');
  const maker = text.indexOf('Maker');
  const chain = text.indexOf('Chain');
  const model = text.indexOf('Model');
  expect(taker).toBeGreaterThan(-1);
  expect(maker).toBeGreaterThan(-1);
  expect(chain).toBeGreaterThan(-1);
  expect(model).toBeGreaterThan(-1);
  expect(taker).toBeLessThan(chain);
  expect(maker).toBeLessThan(chain);
  expect(taker).toBeLessThan(model);
  expect(maker).toBeLessThan(model);
});

it('keeps an excess cell after a cell ending in a literal backslash', () => {
  const content = [
    '| A | B | C |',
    '| --- | --- | --- |',
    '| a | b | c\\\\| d |',
  ].join('\n');
  const html = renderToStaticMarkup(
    React.createElement(EnhancedMarkdownRenderer, { content, showExpandableSections: false })
  );
  expect(html.match(/<td>/g)).toHaveLength(3);
  expect(html).toContain('<td>c\\| d</td>');
});

it('keeps the last cell of a table row that omits its closing pipe', () => {
  const content = [
    '## Complete XYZ Comparison',
    '',
    '| A | B | C |',
    '| --- | --- | --- |',
    '| a | b | c |',
    '| d | e | f |',
    '| g | h | i |',
    '| j | k',
  ].join('\n');
  const html = renderToStaticMarkup(
    React.createElement(EnhancedMarkdownRenderer, { content, showExpandableSections: false })
  );
  expect(html).toContain('searchable-table');
  expect(html.match(/<td /g)).toHaveLength(11);
  expect(html).toContain('>k<');
});
