import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type * as MarkdownModule from '../frontend/src/lib/markdown';

vi.mock('gray-matter', () => ({
  default: (raw: string) => ({ content: raw.replace(/^---\n[\s\S]*?\n---\n/, '') }),
}));

let md: typeof MarkdownModule;

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
  vi.resetModules();
  md = await import('../frontend/src/lib/markdown');
  spy.mockRestore();
});

describe('extractTableOfContents', () => {
  it('strips markdown links and inline formatting from titles and ids', () => {
    const toc = md.extractTableOfContents('## Use [Rabby](https://rabby.io) `code`\n### **Bold** heading');
    expect(toc).toEqual([
      { id: 'use-rabby-code', title: 'Use Rabby code', level: 2 },
      { id: 'bold-heading', title: 'Bold heading', level: 3 },
    ]);
  });

  it('deduplicates repeated headings, ignores H4+ and fenced code blocks, and strips closing hashes', () => {
    const content = [
      '# Top', '## Same', '## Same', '#### Deep', '```md', '# Not a heading', '```',
      '### Tilde fence', '~~~', '## Also hidden', '~~~', '### Closed ###',
    ].join('\n');
    expect(md.extractTableOfContents(content)).toEqual([
      { id: 'top', title: 'Top', level: 1 },
      { id: 'same', title: 'Same', level: 2 },
      { id: 'same-1', title: 'Same', level: 2 },
      { id: 'tilde-fence', title: 'Tilde fence', level: 3 },
      { id: 'closed', title: 'Closed', level: 3 },
    ]);
  });
});

describe('extractDefinedTerms', () => {
  it('reads bold-lead entries, strips inline markdown and stops at the next heading', () => {
    const content = [
      '# Glossary',
      'Intro line.',
      '## Terms',
      '**EOA (Externally Owned Account)**  ',
      'Standard address controlled by a [private key](https://example.com).',
      '',
      '**Multi-sig**  ',
      'Requires `several` approvals.',
      '## Notes',
      'Trailing section.',
    ].join('\n');

    expect(md.extractDefinedTerms(content)).toEqual([
      { name: 'EOA (Externally Owned Account)', description: 'Standard address controlled by a private key.' },
      { name: 'Multi-sig', description: 'Requires several approvals.' },
    ]);
  });
});

describe('document lookups', () => {
  it('loads configured docs with slugs in order and finds them by slug', () => {
    const docs = md.getAllDocuments();
    expect(docs.length).toBeGreaterThan(8);
    expect(docs.map((d) => d.order)).toEqual([...docs.map((d) => d.order)].sort((a, b) => a - b));
    expect(md.getDocumentBySlug('software-wallets')?.category).toBe('comparison');
    expect(md.getDocumentBySlug('not-a-doc')).toBeNull();
    expect(md.getDocumentSlugs()).toContain('changelog');
  });

  it('returns details bodies for known categories only, and the glossary as a guide doc', () => {
    expect(md.getDetailsDocument('software-wallets')).toContain('Software');
    expect(md.getDetailsDocument('unknown')).toBeNull();
    const glossary = md.getGlossaryDocument();
    expect(glossary?.slug).toBe('glossary');
    expect(glossary?.content.length).toBeGreaterThan(0);
  });
});

describe('getWalletStats', () => {
  it('picks the most recent Last Updated date chronologically, not alphabetically', () => {
    const doc = (slug: string, lastUpdated: string) => ({
      slug, title: '', description: '', content: '', category: 'guide' as const, order: 0, lastUpdated,
    });
    const stats = md.getWalletStats([
      doc('software-wallets', 'December 5, 2026'),
      doc('hardware-wallets', 'September 30, 2026'),
    ]);
    expect(stats.lastUpdated).toBe('December 5, 2026');
    expect(md.getWalletStats([]).lastUpdated).toBe('December 2025');
  });
});

describe('Last Updated extraction', () => {
  it('only reads it from a line of its own, not prose that mentions it', () => {
    expect(md.getDocumentBySlug('data-sources')?.lastUpdated).toBeUndefined();
    expect(md.getDocumentBySlug('software-wallets')?.lastUpdated).toBe('December 24, 2026');
  });
});
