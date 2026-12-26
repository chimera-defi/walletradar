import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

const read = (slug: string) => fs.readFileSync(path.resolve(__dirname, `../articles/${slug}.md`), 'utf8');

const articles = [
  'rabby-vs-metamask',
  'best-wallet-for-ethereum-developers',
  'most-secure-hardware-wallet',
  'how-wallet-radar-works',
  'trezor-safe-5-vs-onekey-pro-2',
];

describe('long articles are concise and consistent', () => {
  it('states one verdict that matches the Rabby/MetaMask table', () => {
    const text = read('rabby-vs-metamask');
    expect(text).toContain('**MetaMask (87/100) is the higher-scoring wallet and the overall winner on the table**');
    expect(text).toContain('**Verdict: MetaMask is the overall winner on the table.** Use Rabby as the primary development wallet and keep MetaMask for compatibility testing.');
    expect(text).not.toContain('Overall Winner:** 🏆 **Rabby');
    expect(text).not.toContain('Use both.');
    expect(text).not.toContain('```');
    expect(text).toContain('### Can I use both Rabby and MetaMask at the same time?');
    expect(text).toContain('### Will Rabby replace MetaMask?');
  });

  it('keeps emoji out of article headings', () => {
    for (const slug of articles) {
      const headings = read(slug).split('\n').filter((line) => /^#{1,6}\s/.test(line));
      for (const heading of headings) {
        expect(heading, `${slug}: ${heading}`).not.toMatch(/\p{Extended_Pictographic}/u);
      }
    }
  });

  it('replaces code-block setup trees with tables', () => {
    for (const slug of ['rabby-vs-metamask', 'best-wallet-for-ethereum-developers', 'most-secure-hardware-wallet', 'trezor-safe-5-vs-onekey-pro-2']) {
      expect(read(slug)).not.toContain('```');
    }
    expect(read('best-wallet-for-ethereum-developers')).toContain('| Mobile-First dApp | Rainbow (Ethereum mobile) or Trust (multi-chain mobile) |');
    expect(read('most-secure-hardware-wallet')).toContain('| Enterprise/High Net Worth | Multi-sig: 2-of-3 or 3-of-5.');
  });

  it('states the how-it-works limits once', () => {
    const text = read('how-wallet-radar-works');
    expect(text).toContain('- Each table has its own categories and weights.');
    expect(text).not.toContain('so scores are only comparable inside one table');
    expect(text).toContain('TBD cells use a default, so the score is computed from a default, not from a sourced fact.');
    expect(text).not.toContain('The score is then computed from a default, not from a sourced fact.');
    expect(text).toContain('- **QR payment provider scores are older estimates** and are not recomputed.');
  });

  it('folds the OneKey comparison pros and cons into the comparison table', () => {
    const text = read('trezor-safe-5-vs-onekey-pro-2');
    expect(text).not.toContain('## Pros & Cons');
    expect(text).toContain('| Duress PIN | ❌ (details table) | Not stated (no row in details table) |');
    expect(text).toContain('### Which should I buy, Trezor Safe 5 or OneKey Pro 2?');
  });
});
