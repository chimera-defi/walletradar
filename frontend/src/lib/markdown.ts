import { headingToId } from './markdown-links';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { brand } from './brand';

// Repo root (one level up from frontend). Document keys below are paths relative to it.
const CONTENT_DIR = path.join(process.cwd(), '..');

export interface MarkdownDocument {
  slug: string;
  title: string;
  description: string;
  content: string;
  lastUpdated?: string;
  category: 'comparison' | 'research' | 'guide' | 'other';
  order: number;
}

// Define the markdown files we want to process and their metadata
const DOCUMENT_CONFIG: Record<string, Omit<MarkdownDocument, 'slug' | 'content'>> = {
  'data/tables/SOFTWARE_WALLETS.md': {
    title: 'Software Wallet Comparison: MetaMask, Rabby, Phantom, Trust',
    description: 'Self-custody crypto wallets scored side by side for developers: MetaMask, Rabby, Phantom, Trust Wallet and more, by audits, chains, devices and scam protection.',
    category: 'comparison',
    order: 1,
  },
  'data/tables/HARDWARE_WALLETS.md': {
    title: 'Hardware Wallet Comparison: Trezor vs Ledger vs Tangem',
    description: 'Hardware (cold) wallets compared: Trezor, Ledger, Tangem, OneKey, Keystone and more, by open-source firmware, secure element, air-gap and price.',
    category: 'comparison',
    order: 2,
  },
  'data/tables/CRYPTO_CARDS.md': {
    title: 'Crypto Card Comparison: Debit, Credit and Business Cards',
    description: 'Crypto debit and credit cards compared by cashback, annual fee, FX fee, custody and region, with a column for cards that offer business accounts.',
    category: 'comparison',
    order: 3,
  },
  'data/tables/RAMPS.md': {
    title: 'Crypto On/Off-Ramp Comparison: Buy Crypto and Cash Out',
    description: 'Providers to buy crypto, or sell it and cash out to your bank, compared by fees, country coverage and developer API.',
    category: 'comparison',
    order: 4,
  },
  'data/tables/QR_PAYMENTS.md': {
    title: 'QR Payment Crypto Providers',
    description: 'QR code crypto payment providers for merchants, compared by fees, coverage and integration options.',
    category: 'comparison',
    order: 5,
  },
  'data/tables/PERP_DEXES.md': {
    title: 'Crypto Perp List: 20 Perp DEXes Compared (Hyperliquid, Lighter, Aster, dYdX)',
    description: 'Perp DEXes compared by taker and maker fees, open interest, 24h volume, airdrops, leverage, chain and US access: Hyperliquid, Lighter, Aster, dYdX and more.',
    category: 'comparison',
    order: 5.5,
  },
  'data/tables/LENDING.md': {
    title: 'Crypto Loans Compared: Borrow Against Bitcoin, DeFi and CeFi',
    description: 'Crypto lenders compared by collateral, what you borrow, rate type, LTV, who holds the collateral and US access: Aave, Morpho, Coinbase, Ledn, Strike and more.',
    category: 'comparison',
    order: 5.6,
  },
  'data/tables/LAUNCHPADS.md': {
    title: 'Token Launchpad Comparison: pump.fun, Raydium LaunchLab, Pons',
    description: 'Token launchpads compared by chain, launch model, cost to create, trading fee, creator share and graduation: pump.fun, Raydium LaunchLab, Pons and more.',
    category: 'comparison',
    order: 5.7,
  },
  'data/tables/PREDICTION_MARKETS.md': {
    title: 'Prediction Markets Comparison',
    description: 'Prediction markets compared by type, chain, collateral, US access and status: Kalshi, Polymarket, Opinion, Limitless and more.',
    category: 'comparison',
    order: 5.8,
  },
  'README.md': {
    title: 'Overview',
    description: 'Quick recommendations and data sources for the wallet research.',
    category: 'guide',
    order: 0,
  },
  'CONTRIBUTING.md': {
    title: 'Contributing Guide',
    description: 'How to add new wallets and contribute to the comparison',
    category: 'guide',
    order: 5,
  },
  'docs/site/ABOUT.md': {
    title: `About ${brand.displayName}`,
    description: `An independent, source-available research site that compares crypto products for developers.`,
    category: 'guide',
    order: 6,
  },
  'docs/site/DATA_SOURCES.md': {
    title: 'Data Sources & External Links',
    description: 'Why we link to wallet sites, how links are tracked and how to verify the data.',
    category: 'guide',
    order: 6.5,
  },
  'CHANGELOG.md': {
    title: 'Changelog',
    description: 'Significant changes to wallet statuses, recommendations and documentation structure.',
    category: 'guide',
    order: 7,
  },
};

function getMarkdownFiles(): string[] {
  return Object.keys(DOCUMENT_CONFIG);
}

let cachedDocuments: MarkdownDocument[] | null = null;
let cachedDocumentsKey = '';

function documentsCacheKey(files: string[]): string {
  return files
    .map((filename) => {
      try {
        const stat = fs.statSync(path.join(CONTENT_DIR, filename));
        return `${filename}:${stat.mtimeMs}:${stat.size}`;
      } catch {
        return `${filename}:missing`;
      }
    })
    .join('|');
}

export function getAllDocuments(): MarkdownDocument[] {
  const files = getMarkdownFiles();
  const key = documentsCacheKey(files);
  if (cachedDocuments && cachedDocumentsKey === key) {
    return cachedDocuments.slice();
  }

  const documents = files
    .map((filename) => {
      const filePath = path.join(CONTENT_DIR, filename);
      
      if (!fs.existsSync(filePath)) {
        return null;
      }
      
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const { content } = matter(fileContent);
      
      const config = DOCUMENT_CONFIG[filename];
      const slug = path.basename(filename, '.md').toLowerCase().replace(/_/g, '-');
      
      // Extract last updated from content if present
      const lastUpdatedMatch = content.match(/^\s*(?:\*\*)?Last [Uu]pdated:?(?:\*\*)?\s*([^\n|]+)/m);
      const lastUpdatedRaw = lastUpdatedMatch 
        ? lastUpdatedMatch[1].replace(/^\*+\s*/, '').replace(/\*+$/, '').trim() // Strip markdown bold/italic
        : undefined;
      
      // Extract just the date portion (e.g., "December 16, 2025" or "December 2025")
      // This handles formats like "December 16, 2025. Full validation..." or just "December 2025"
      const dateOnlyMatch = lastUpdatedRaw?.match(/^((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+(?:\d{1,2},?\s+)?\d{4})/i);
      const lastUpdated = dateOnlyMatch ? dateOnlyMatch[1] : lastUpdatedRaw;
      
      return {
        slug,
        content,
        lastUpdated,
        ...config,
      } as MarkdownDocument;
    })
    .filter((doc): doc is MarkdownDocument => doc !== null)
    .sort((a, b) => a.order - b.order);
  
  cachedDocuments = documents;
  cachedDocumentsKey = key;
  return documents.slice();
}

export function getDocumentBySlug(slug: string): MarkdownDocument | null {
  const documents = getAllDocuments();
  return documents.find((doc) => doc.slug === slug) || null;
}

// The narrative DETAILS doc of each category is rendered inside the category page (/docs/<slug>/#details).
const DETAILS_FILES: Record<string, string> = {
  'software-wallets': 'data/tables/SOFTWARE_WALLETS_DETAILS.md',
  'hardware-wallets': 'data/tables/HARDWARE_WALLETS_DETAILS.md',
  'crypto-cards': 'data/tables/CRYPTO_CARDS_DETAILS.md',
  'ramps': 'data/tables/RAMPS_DETAILS.md',
  'qr-payments': 'data/tables/QR_PAYMENTS_DETAILS.md',
  'prediction-markets': 'data/tables/PREDICTION_MARKETS_DETAILS.md',
};

function readContent(filename: string): string | null {
  const filePath = path.join(CONTENT_DIR, filename);
  if (!fs.existsSync(filePath)) return null;
  return matter(fs.readFileSync(filePath, 'utf-8')).content;
}

/** Markdown body of a category's DETAILS doc, or null when the category has none. */
export function getDetailsDocument(slug: string): string | null {
  const filename = DETAILS_FILES[slug];
  return filename ? readContent(filename) : null;
}

/** The glossary is served at /glossary/ only, so it is not part of DOCUMENT_CONFIG. */
export function getGlossaryDocument(): MarkdownDocument | null {
  const content = readContent('docs/site/GLOSSARY.md');
  if (content === null) return null;
  return {
    slug: 'glossary',
    title: 'Glossary',
    description: 'Definitions of key wallet and crypto terms.',
    content,
    category: 'guide',
    order: 6.7,
  };
}

export function getDocumentSlugs(): string[] {
  return getAllDocuments().map((doc) => doc.slug);
}

// Extract table of contents from markdown. Ids must match what rehype-slug
// (github-slugger) puts on the rendered headings, or the "On this page" links break.
export function extractTableOfContents(content: string): { id: string; title: string; level: number }[] {
  const headingRegex = /^(#{1,6})\s+(.+?)\s*#*\s*$/gm;
  const toc: { id: string; title: string; level: number }[] = [];
  const seen = new Map<string, number>();

  // Ignore "# comment" lines inside code fences.
  const body = content.replace(/^(```|~~~)[\s\S]*?^\1/gm, (block) => block.replace(/[^\n]/g, ' '));

  let match;
  while ((match = headingRegex.exec(body)) !== null) {
    const level = match[1].length;
    const title = match[2].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*~]/g, ''); // Remove links and inline formatting
    const base = headingToId(match[2]);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    if (level <= 3) toc.push({ id: count === 0 ? base : `${base}-${count}`, title, level });
  }

  return toc;
}

/** A glossary entry: a bold term line followed by its definition paragraph. */
export interface DefinedTerm {
  name: string;
  description: string;
}

/** Extract bold-lead glossary entries so structured data always matches the rendered page. */
export function extractDefinedTerms(content: string): DefinedTerm[] {
  const terms: DefinedTerm[] = [];
  const entries = Array.from(content.matchAll(/^\*\*(.+?)\*\*[ \t]*$/gm));

  entries.forEach((match, index) => {
    const name = match[1].trim();
    const start = (match.index ?? 0) + match[0].length;
    const end = entries[index + 1]?.index ?? content.length;
    // Stop at the next heading so a term never swallows the following section.
    const body = content.slice(start, end).split(/^#{1,6}\s/m)[0];
    const description = body
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (name && description) terms.push({ name, description });
  });

  return terms;
}

// Get statistics from the markdown content
export function getWalletStats(documents: MarkdownDocument[]): {
  softwareWallets: number;
  hardwareWallets: number;
  cryptoCards: number;
  ramps: number;
  lastUpdated: string;
} {
  const softwareDoc = documents.find(d => d.slug === 'software-wallets');
  const hardwareDoc = documents.find(d => d.slug === 'hardware-wallets');
  const cryptoCardDoc = documents.find(d => d.slug === 'crypto-cards');
  const rampsDoc = documents.find(d => d.slug === 'ramps');

  // Count wallets from tables by matching data rows with name + numeric score
  // Pattern: | **Name** | Score | or | [**Name**](url) | Score 🟢 | (handles links, emojis, strikethrough)
  // Software: | **Rabby** | 92 | ✅ |
  const softwareCount = softwareDoc?.content.match(/^\|\s*\*\*[A-Z][^*|]+\*\*\s*\|\s*\d+\s*\|/gm)?.length || 0;
  // Hardware: | **Trezor Safe 5** | 94 | or | ~~**Device**~~ | 50 |
  const hardwareCount = hardwareDoc?.content.match(/^\|\s*(?:~~)?\[?\*\*[A-Z][^*|]+\*\*\]?(?:\([^)]*\))?(?:~~)?\s*\|\s*\d+\s*\|/gm)?.length || 0;
  // Crypto cards: | [**1inch Card**](url) | 70 🟡 | (score followed by optional emoji)
  // Using [^|]* to match any chars (including emoji) before the pipe
  const cryptoCardCount = cryptoCardDoc?.content.match(/^\|\s*(?:~~)?\[?\*\*[A-Z0-9][^*|]+\*\*\]?(?:\([^)]*\))?(?:~~)?\s*\|\s*\d+[^|]*\|/gm)?.length || 0;
  // Ramps: | [**Transak**](url) | 92 🟢 | (score followed by optional emoji)
  const rampsCount = rampsDoc?.content.match(/^\|\s*(?:~~)?\[?\*\*[A-Z][^*|]+\*\*\]?(?:\([^)]*\))?(?:~~)?\s*\|\s*\d+[^|]*\|/gm)?.length || 0;

  const latestUpdate = documents
    .filter(d => d.lastUpdated)
    .map(d => d.lastUpdated!)
    .sort((a, b) => {
      const ta = Date.parse(a);
      const tb = Date.parse(b);
      if (!Number.isNaN(ta) && !Number.isNaN(tb) && ta !== tb) return ta - tb;
      return a.localeCompare(b);
    })
    .pop() || 'December 2025';

  return {
    softwareWallets: softwareCount,
    hardwareWallets: hardwareCount,
    cryptoCards: cryptoCardCount,
    ramps: rampsCount,
    lastUpdated: latestUpdate,
  };
}
