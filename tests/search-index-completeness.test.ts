/**
 * Search index completeness: every wallet table row is indexed, and every indexed href resolves to a generated route.
 * markdown.ts and wallet-data.ts resolve the repo root from process.cwd(), so cwd is pinned to frontend/ before import.
 * Run with: bunx vitest run tests/search-index-completeness.test.ts
 */
import path from 'path';
import { describe, it, expect, beforeAll, vi } from 'vitest';

const FRONTEND = path.resolve(__dirname, '../frontend');
type Index = typeof import('../frontend/src/lib/search-data.server');
type WalletData = typeof import('../frontend/src/lib/wallet-data');
type Markdown = typeof import('../frontend/src/lib/markdown');
type Articles = typeof import('../frontend/src/lib/articles');
type SearchItem = ReturnType<Index['getSearchData']>[number];

let index: Index;
let wallets: ReturnType<WalletData['getAllWalletData']>;
let docSlugs: string[];
let articleSlugs: Set<string>;
let pageUrls: Set<string>;
let items: ReturnType<Index['getSearchData']>;

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(FRONTEND);
  index = await import('../frontend/src/lib/search-data.server');
  const wd: WalletData = await import('../frontend/src/lib/wallet-data');
  const md: Markdown = await import('../frontend/src/lib/markdown');
  const articles: Articles = await import('../frontend/src/lib/articles');
  wallets = wd.getAllWalletData();
  docSlugs = md.getDocumentSlugs();
  articleSlugs = new Set(articles.getAllArticles().map((a) => a.slug));
  const { getCardPairs } = await import('../frontend/src/lib/card-comparisons');
  const { getHardwarePairs } = await import('../frontend/src/lib/hardware-comparisons');
  pageUrls = new Set(['/explore', '/find', '/companies', '/articles', '/docs', '/cards/find', ...getCardPairs().map(p => `/compare/${p.slug}`), ...getHardwarePairs().map(p => `/compare/${p.slug}`)]);
  items = index.getSearchData();
  spy.mockRestore();
});

function isWholeRoute(item: SearchItem): boolean {
  switch (item.type) {
    case 'wallet': {
      const match = item.url.match(/^\/wallets\/(software|hardware|cards|ramps|qr-payments)\/([^/]+)$/);
      if (!match || item.category !== match[1]) return false;
      const rows = match[1] === 'software' ? wallets.software
        : match[1] === 'hardware' ? wallets.hardware
          : match[1] === 'cards' ? wallets.cards
            : match[1] === 'ramps' ? wallets.ramps
              : wallets.qrPayments;
      return rows.some((wallet) => wallet.id === match[2]);
    }
    case 'doc': {
      if (item.url === '/glossary') return true;
      const match = item.url.match(/^\/docs\/([^/]+)$/);
      return match !== null && docSlugs.includes(match[1]);
    }
    case 'article': {
      const match = item.url.match(/^\/articles\/([^/]+)$/);
      return match !== null && articleSlugs.has(match[1]);
    }
    case 'page':
      return pageUrls.has(item.url);
    case 'faq':
      return item.url === '/#faq';
    default:
      return false;
  }
}

describe('search index', () => {
  it('indexes the navigation pages and every published card comparison', () => {
    expect(new Set(items.filter(i => i.type === 'page').map(i => i.url))).toEqual(pageUrls);
  });

  it('indexes every wallet table row, by category', () => {
    const count = (prefix: string) => items.filter((i) => i.id.startsWith(prefix)).length;
    expect(count('software-')).toBe(wallets.software.length);
    expect(count('hardware-')).toBe(wallets.hardware.length);
    expect(count('card-')).toBe(wallets.cards.length);
    expect(count('ramp-')).toBe(wallets.ramps.length);
    expect(count('qr-')).toBe(wallets.qrPayments.length);
  });

  it('has unique ids and unique wallet and doc urls', () => {
    const ids = items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    const walletUrls = items.filter((i) => i.type === 'wallet').map((i) => i.url);
    expect(new Set(walletUrls).size).toBe(walletUrls.length);
    const docUrls = items.filter((i) => i.type === 'doc').map((i) => i.url);
    expect(new Set(docUrls).size).toBe(docUrls.length);
  });

  it('matches every href as a whole generated route for its item type', () => {
    const dead = items.filter((item) => !isWholeRoute(item));
    expect(dead.map((i) => `${i.id} -> ${i.url}`)).toEqual([]);
  });

  it('indexes the current FAQ copy, including disclosures and account abstraction', () => {
    const faqText = items.filter((i) => i.type === 'faq').map((i) => i.content).join('\n');
    expect(faqText).toContain('paid link');
    expect(faqText).toContain('sponsor');
    expect(faqText).toContain('qr payment scores are older estimates');
    expect(faqText).toContain('erc-4337');
    expect(faqText).toContain('smart contract wallet (like safe)');
  });

  it('rejects malformed, extra-segment and wrong-table urls', () => {
    const sample = (type: SearchItem['type'], url: string, category?: string): SearchItem => ({
      id: 'sample', title: '', description: '', content: '', type, category, url,
    });
    const software = wallets.software[0];
    const qr = wallets.qrPayments[0];
    const docSlug = docSlugs[0];
    const articleSlug = articleSlugs.values().next().value;
    expect(software && qr && docSlug && articleSlug).toBeTruthy();

    const valid = [
      sample('wallet', `/wallets/software/${software.id}`, 'software'),
      sample('wallet', `/wallets/qr-payments/${qr.id}`, 'qr-payments'),
      sample('doc', `/docs/${docSlug}`),
      sample('doc', '/glossary'),
      sample('article', `/articles/${articleSlug}`),
      sample('faq', '/#faq', 'basics'),
    ];
    expect(valid.filter(isWholeRoute)).toEqual(valid);

    const malformed = [
      sample('wallet', `/wallets/software/${software.id}/extra`, 'software'),
      sample('wallet', `/wallets/software/${software.id}/`, 'software'),
      sample('wallet', `/wallets/software/${software.id}?x=1`, 'software'),
      sample('wallet', `/wallets/software/${qr.id}`, 'software'),
      sample('wallet', `/wallets/cards/${software.id}`, 'cards'),
      sample('wallet', `/wallets/other/${software.id}`, 'software'),
      sample('wallet', `wallets/software/${software.id}`, 'software'),
      sample('doc', `/docs/${docSlug}/extra`),
      sample('doc', `/docs/${docSlug}?x=1`),
      sample('doc', '/glossary/extra'),
      sample('article', `/articles/${articleSlug}/extra`),
      sample('article', `/articles/${articleSlug}?x=1`),
      sample('faq', '/faq'),
    ];
    expect(malformed.filter(isWholeRoute)).toEqual([]);
  });
});
