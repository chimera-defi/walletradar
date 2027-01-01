import { afterEach, describe, expect, it, vi } from 'vitest';
import { getChainStats } from '../frontend/src/lib/defillama';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('DeFiLlama response handling', () => {
  it('stops reading an oversized response instead of buffering all of it', async () => {
    const chunkSize = 64 * 1024;
    const totalBytes = 24 * 1024 * 1024;
    let sent = 0;
    let first = true;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (first) {
          first = false;
          const head = new TextEncoder().encode('[]');
          sent += head.byteLength;
          controller.enqueue(head);
          return;
        }
        if (sent >= totalBytes) {
          controller.close();
          return;
        }
        const chunk = new Uint8Array(chunkSize).fill(0x20);
        sent += chunk.byteLength;
        controller.enqueue(chunk);
      },
    });
    vi.stubGlobal('fetch', vi.fn(async () => new Response(stream, { status: 200 })));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const stats = await getChainStats();

    expect(stats.evmChains).toBe(0);
    expect(sent).toBeLessThan(totalBytes);
    expect(sent).toBeLessThan(12 * 1024 * 1024);
  });

  it('promotes TVL to the next unit when rounding would read 1000 of the smaller unit', async () => {
    const body = JSON.stringify([{ name: 'ethereum', tvl: 999_999_999 }]);
    vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { status: 200 })));

    const stats = await getChainStats();

    expect(stats.topChains[0]?.tvl).toBe('$1.00B');
  });

  it('skips invalid chain records instead of failing the whole batch', async () => {
    const body = JSON.stringify([
      { name: 12345, tvl: 1000 },
      { name: 'ethereum', tvl: 500_000_000_000 },
      { name: 'bsc', tvl: 'not a number' },
      { tvl: 100 },
      { name: 'ethereum', tvl: Infinity },
    ]);
    vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { status: 200 })));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const stats = await getChainStats();

    expect(stats.evmChains).toBe(1);
    expect(stats.topChains.map(c => c.name)).toContain('ethereum');
  });
});
