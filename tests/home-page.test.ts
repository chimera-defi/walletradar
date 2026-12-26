import { createRequire } from 'node:module';
import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type * as HomePageModule from '../frontend/src/app/page';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

let HomePage: typeof HomePageModule.default;
let html: string;

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
  vi.resetModules();
  ({ default: HomePage } = await import('../frontend/src/app/page'));
  spy.mockRestore();
  html = renderToStaticMarkup(React.createElement(HomePage));
});

describe('home page top picks and FAQ', () => {
  it('keeps one top picks section with card details, links and schema', () => {
    expect(html.match(/<h2[^>]*>Top Picks<\/h2>/g)).toHaveLength(1);
    expect(html).not.toContain('Current Top Scores');
    expect(html).not.toContain('Score comparison table');
    expect(html).toContain('href="/explore"');
    expect(html).toContain('href="/wallets/cards/');
    expect(html).toContain('href="/docs/crypto-cards"');
    expect(html).toContain('id="top-picks-schema"');
  });

  it('shows a short card best-for line and keeps the full text off the home page', () => {
    expect(html).toContain('>AVAX-cashback spend card<');
    expect(html).not.toContain('47 listed jurisdictions');
    expect(html).not.toContain('US card terms allow');
  });

  it('renders each FAQ badge inline with its question', () => {
    expect(html).toContain('class="flex-1 flex flex-wrap items-center gap-2"');
  });
});
