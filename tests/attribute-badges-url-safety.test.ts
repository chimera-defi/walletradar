import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { AttributeList, walletAttributeViews } from '../frontend/src/components/AttributeBadges';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

describe('AttributeBadges source links', () => {
  it('does not render unsafe schemes from source or evidence URLs', () => {
    const attr = {
      value: 'active',
      sourceUrl: 'data:text/html,<script>alert(1)</script>',
      evidenceUrl: ' /\\evil.example/',
      retrieved: '2026-01-01',
      sourceKind: 'official_page',
    };
    const html = renderToStaticMarkup(
      React.createElement(AttributeList, { views: walletAttributeViews({ bugBounty: attr }) })
    );
    expect(html).not.toContain('data:text/html');
    expect(html).not.toContain('evil.example');
  });
});
