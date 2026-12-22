import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { EnhancedMarkdownRenderer } from '../frontend/src/components/EnhancedMarkdownRenderer';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

function renderMarkdown(content: string): string {
  return renderToStaticMarkup(React.createElement(EnhancedMarkdownRenderer, { content, showExpandableSections: false }));
}

describe('raw HTML in markdown', () => {
  it.each([
    '<script>alert(1)</script>',
    '<iframe src="https://evil.example"></iframe>',
    '<object data="https://evil.example"></object>',
  ])('removes active or embedded content: %s', (content) => {
    const html = renderMarkdown(content);

    expect(html).not.toContain('<script');
    expect(html).not.toContain('<iframe');
    expect(html).not.toContain('<object');
  });

  it('still renders the same-origin chain icons the tables use', () => {
    const html = renderMarkdown('<img src="/chains/ethereum.svg" width="16" height="16">');

    expect(html).toContain('src="/chains/ethereum.svg"');
  });

  it('strips event handlers from allowed elements', () => {
    const html = renderMarkdown('<img src="/chains/ethereum.svg" onerror="alert(1)">');

    expect(html).toContain('src="/chains/ethereum.svg"');
    expect(html).not.toContain('onerror');
  });

  it('strips javascript: URLs from raw HTML', () => {
    const html = renderMarkdown('<a href="javascript:alert(1)">click</a>');

    expect(html).not.toContain('javascript:');
  });

  it('blocks external images inside the searchable comparison table', () => {
    const content = [
      '## Complete Comparison Table',
      '',
      '| Wallet | Chains |',
      '| --- | --- |',
      '| A | <img src="https://evil.example/pixel.png"> |',
      '| B | <img src="/chains/eth.svg"> |',
      '| C | x |',
      '| D | x |',
      '',
    ].join('\n');
    const html = renderMarkdown(content);

    expect(html).toContain('searchable-table');
    expect(html).not.toContain('evil.example');
    expect(html).toContain('src="/chains/eth.svg"');
  });

  it('still renders ordinary markdown links', () => {
    expect(renderMarkdown('[example](https://example.com)')).toContain('href="https://example.com/?utm_source=walletradar');
  });
});
