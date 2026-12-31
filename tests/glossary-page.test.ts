import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it, vi } from 'vitest';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

describe('glossary page', () => {
  it('uses the page meta description in its DefinedTermSet schema', async () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    vi.resetModules();
    try {
      const page = await import('../frontend/src/app/glossary/page');
      const html = renderToStaticMarkup(React.createElement(page.default));
      const schemaJson = /id="definedterm-schema"[^>]*>([^<]+)</.exec(html)?.[1];
      expect(schemaJson).toBeTruthy();
      const schema = JSON.parse(schemaJson!);
      expect(schema['@type']).toBe('DefinedTermSet');
      expect(schema.description).toBe(page.metadata.description);
    } finally {
      spy.mockRestore();
    }
  });
});
