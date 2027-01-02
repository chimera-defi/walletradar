import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { OutboundLink } from '../frontend/src/components/OutboundLink';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

function render(href: string, props: Record<string, unknown> = {}) {
  return renderToStaticMarkup(React.createElement(OutboundLink, { href, ...props }, 'link'));
}

describe('OutboundLink href validation', () => {
  it.each(['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'java\nscript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox(1)'])(
    'does not render an anchor for %j',
    (href) => {
      const html = render(href, { className: 'x' });
      expect(html).toBe('<span class="x">link</span>');
    },
  );

  it.each(['//evil.example/', ' //evil.example/', '/\\evil.example/'])('does not render a protocol-relative anchor for %j', (href) => {
    expect(render(href)).not.toContain('<a');
  });

  it('renders a span instead of throwing for a non-string href', () => {
    for (const href of [undefined, null, 42]) {
      expect(render(href as unknown as string)).toBe('<span>link</span>');
    }
  });

  it('keeps https, mailto and tel links and adds rel for new tabs', () => {
    expect(render('https://example.com', { target: '_blank' })).toContain('href="https://example.com"');
    expect(render('https://example.com', { target: '_blank' })).toContain('rel="noopener noreferrer"');
    expect(render('mailto:a@example.com')).toContain('href="mailto:a@example.com"');
    expect(render('tel:+1234567890')).toContain('href="tel:+1234567890"');
  });
});
