import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { AttributeChips, AttributeList, walletAttributeViews } from '../frontend/src/components/AttributeBadges';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

describe('AttributeBadges value lookup', () => {
  it('does not treat Object.prototype members as known attribute values', () => {
    const attr = {
      value: 'constructor',
      sourceUrl: 'https://example.com/source',
      retrieved: '2026-01-01',
      sourceKind: 'official_page',
    };
    const views = walletAttributeViews({ bugBounty: attr });
    const list = renderToStaticMarkup(React.createElement(AttributeList, { views }));
    const chips = renderToStaticMarkup(React.createElement(AttributeChips, { views }));
    expect(list).toContain('Not evaluated');
    expect(list).not.toContain('example.com/source');
    expect(chips).not.toContain('Bounty');
  });
});
