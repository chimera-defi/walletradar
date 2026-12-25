import { createRequire } from 'node:module';
import { expect, it } from 'vitest';
import { EnhancedMarkdownRenderer } from '../frontend/src/components/EnhancedMarkdownRenderer';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

it('names task checkboxes in tight and loose lists', () => {
  for (const content of ['- [ ] One\n- [ ] Two', '- [ ] One\n\n- [ ] Two']) {
    const html = renderToStaticMarkup(React.createElement(EnhancedMarkdownRenderer, { content }));
    expect(html.match(/<input[^>]*aria-label="(One|Two)"/g)).toHaveLength(2);
  }
});
