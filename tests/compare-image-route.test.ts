import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/og', () => ({ ImageResponse: class extends Response {} }));

describe('compare image route', () => {
  it('returns 404 instead of throwing for an unknown comparison slug', async () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    vi.resetModules();
    const { GET } = await import('../frontend/src/app/compare/[slug]/image/route');
    spy.mockRestore();
    const response = await GET(new Request('http://localhost/compare/unknown/image'), {
      params: Promise.resolve({ slug: 'unknown' }),
    });
    expect(response.status).toBe(404);
  });
});
