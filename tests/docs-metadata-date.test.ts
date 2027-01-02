import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type * as DocsPageModule from '../frontend/src/app/docs/[slug]/page';

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
}));

let generateMetadata: typeof DocsPageModule.generateMetadata;

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
  vi.resetModules();
  ({ generateMetadata } = await import('../frontend/src/app/docs/[slug]/page'));
  spy.mockRestore();
});

describe('docs page metadata dates', () => {
  it('publishes the document last-updated date as ISO 8601', async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ slug: 'hardware-wallets' }) });
    expect(metadata.openGraph?.publishedTime).toBe('2026-12-29T00:00:00.000Z');
  });
});
