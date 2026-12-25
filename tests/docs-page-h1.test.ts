import { createRequire } from 'node:module';
import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type * as DocsPageModule from '../frontend/src/app/docs/[slug]/page';

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
}));

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

let DocumentPage: typeof DocsPageModule.default;

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
  vi.resetModules();
  ({ default: DocumentPage } = await import('../frontend/src/app/docs/[slug]/page'));
  spy.mockRestore();
});

describe('docs page title heading', () => {
  it('renders one H1 with a unique id when an HTML block precedes it (README)', async () => {
    const element = await DocumentPage({ params: Promise.resolve({ slug: 'readme' }) });
    const html = renderToStaticMarkup(element);

    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html.match(/id="wallet-radar"/g)).toHaveLength(1);
  });
});