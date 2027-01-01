/**
 * DeFiLlama API Integration
 * Fetches chain TVL data for wallet chain support context
 */

interface ChainTVL {
  name: string;
  tvl: number;
}

interface ChainData {
  name: string;
  tvl: number;
  tvlFormatted: string;
  isEVM: boolean;
}

// Cache for chain data
let cachedChainData: ChainData[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour
const MAX_RESPONSE_BYTES = 10 * 1024 * 1024;

async function readJsonLimited(response: Response): Promise<unknown> {
  if (!response.body) {
    const text = await response.text();
    if (new TextEncoder().encode(text).byteLength > MAX_RESPONSE_BYTES) {
      throw new Error(`DeFiLlama response exceeds ${MAX_RESPONSE_BYTES} bytes`);
    }
    return JSON.parse(text);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_RESPONSE_BYTES) {
        await reader.cancel().catch(() => {});
        throw new Error(`DeFiLlama response exceeds ${MAX_RESPONSE_BYTES} bytes`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(body));
}

/**
 * Format TVL as human-readable string
 */
function formatTVL(tvl: number): string {
  // Switch units before rounding would display 1000.00 of the smaller unit.
  if (tvl >= 999.995e9) {
    return `$${(tvl / 1e12).toFixed(2)}T`;
  }
  if (tvl >= 999.995e6) {
    return `$${(tvl / 1e9).toFixed(2)}B`;
  }
  if (tvl >= 999.995e3) {
    return `$${(tvl / 1e6).toFixed(2)}M`;
  }
  if (tvl >= 999.995) {
    return `$${(tvl / 1e3).toFixed(2)}K`;
  }
  return `$${tvl.toFixed(2)}`;
}

/**
 * Known EVM chain IDs from DeFiLlama
 */
const EVM_CHAINS = new Set([
  'ethereum',
  'bsc',
  'polygon',
  'arbitrum',
  'optimism',
  'avalanche',
  'fantom',
  'cronos',
  'gnosis',
  'base',
  'linea',
  'scroll',
  'zksync era',
  'polygon zkevm',
  'manta',
  'mantle',
  'blast',
  'mode',
  'metis',
  'kava',
  'celo',
  'moonbeam',
  'moonriver',
  'aurora',
  'harmony',
  'klaytn',
  'evmos',
  'canto',
  'dogechain',
  'fuse',
  'boba',
  'oasis',
  'milkomeda',
  'thundercore',
  'iotex',
  'wanchain',
  'sx',
  'velas',
  'smartbch',
  'palm',
  'nahmii',
]);

/**
 * Fetch all chains with TVL from DeFiLlama
 */
async function fetchChainsTVL(): Promise<ChainData[]> {
  // Return cached data if fresh
  if (cachedChainData && Date.now() - cacheTimestamp < CACHE_DURATION) {
    return cachedChainData;
  }

  try {
    const response = await fetch('https://api.llama.fi/v2/chains', {
      next: { revalidate: 3600 }, // Cache for 1 hour in Next.js
      signal: AbortSignal.timeout(10_000),
    } as RequestInit & { next?: { revalidate?: number } });

    if (!response.ok) {
      throw new Error(`DeFiLlama API error: ${response.status}`);
    }

    const data = await readJsonLimited(response) as unknown[];
    if (!Array.isArray(data)) {
      throw new Error('DeFiLlama API returned a non-array response');
    }

    // Validate each chain record from the untrusted API before using it.
    // One malformed row must not poison the whole batch.
    const isValidChain = (chain: unknown): chain is ChainTVL =>
      typeof chain === 'object' &&
      chain !== null &&
      !Array.isArray(chain) &&
      typeof (chain as ChainTVL).name === 'string' &&
      (chain as ChainTVL).name.length > 0 &&
      typeof (chain as ChainTVL).tvl === 'number' &&
      Number.isFinite((chain as ChainTVL).tvl);

    // Sort by TVL and add rank
    const sortedChains = data
      .filter(isValidChain)
      .filter(chain => chain.tvl > 0)
      .sort((a, b) => b.tvl - a.tvl)
      .map((chain) => ({
        name: chain.name,
        tvl: chain.tvl,
        tvlFormatted: formatTVL(chain.tvl),
        isEVM: EVM_CHAINS.has(chain.name.toLowerCase()),
      }));

    // Update cache
    cachedChainData = sortedChains;
    cacheTimestamp = Date.now();

    return sortedChains;
  } catch (error) {
    console.error('Failed to fetch DeFiLlama chains:', error);
    // Return cached data even if stale
    if (cachedChainData) {
      return cachedChainData;
    }
    return [];
  }
}

/**
 * Pre-computed chain stats for static generation
 * This can be called at build time
 */
export async function getChainStats(): Promise<{
  evmChains: number;
  evmTVL: string;
  topChains: { name: string; tvl: string }[];
}> {
  const chains = await fetchChainsTVL();
  const evmChains = chains.filter(chain => chain.isEVM);

  const evmTVL = evmChains.reduce((sum, chain) => sum + chain.tvl, 0);

  return {
    evmChains: evmChains.length,
    evmTVL: formatTVL(evmTVL),
    topChains: evmChains.slice(0, 10).map(chain => ({
      name: chain.name,
      tvl: chain.tvlFormatted,
    })),
  };
}
