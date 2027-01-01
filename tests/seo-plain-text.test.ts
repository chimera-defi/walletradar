import { describe, expect, it } from 'vitest';
import { markdownToPlainText, generateKeywords } from '../frontend/src/lib/seo';

describe('markdownToPlainText', () => {
  it('removes images completely instead of leaving a stray "!"', () => {
    const md = 'Before ![a chart](/img/chart.png) after';
    const text = markdownToPlainText(md);
    expect(text).toBe('Before after');
    expect(text).not.toContain('!');
  });

  it('strips code, formatting, table pipes and list markers while keeping link text', () => {
    const md = [
      '# Heading',
      '- **Bold** [link](https://example.com) and `code`',
      '```js',
      'const hidden = true;',
      '```',
      '> quote',
      '| A | B |',
      '---',
      '1. item',
    ].join('\n');
    const text = markdownToPlainText(md);
    expect(text).toContain('Heading');
    expect(text).toContain('Bold link and code');
    expect(text).not.toContain('https://');
    expect(text).not.toContain('const hidden');
    expect(text).not.toContain('|');
    expect(text).not.toContain('**');
  });

  it('keeps underscores inside identifiers while still stripping underscore emphasis', () => {
    const md = 'Set `swap_exact_tokens_for_tokens` and `utm_source=walletradar&utm_medium=comparison`, _italic_ and __bold__.';
    expect(markdownToPlainText(md)).toBe(
      'Set swap_exact_tokens_for_tokens and utm_source=walletradar&utm_medium=comparison, italic and bold.'
    );
  });
});

describe('markdownToPlainText HTML', () => {
  it('strips tags but keeps placeholders inside code spans', () => {
    const md = '<img src="/chains/eth.svg"> URI `bitcoin:<address>?amount=<value>` <b>now</b>';
    expect(markdownToPlainText(md)).toBe('URI bitcoin:<address>?amount=<value> now');
  });
});

describe('generateKeywords', () => {
  it('adds category and detected topic keywords, deduplicated and capped', () => {
    const kws = generateKeywords('Crypto Loans', 'comparison', 'Borrow against bitcoin with a DeFi lending protocol.');
    expect(kws).toContain('crypto loans');
    expect(kws).toContain('wallet comparison');
    expect(new Set(kws).size).toBe(kws.length);
    expect(kws.length).toBeLessThanOrEqual(15);
  });
});
