/**
 * Tests for frontend/src/lib/seo.ts pure utility functions.
 * Run with: bunx vitest run tests/seo.test.ts
 */
import { describe, it, expect } from 'vitest';
import {
  getOgImagePath,
  getSocialShareUrls,
  calculateReadingTime,
  formatReadingTime,
  formatArticleDate,
  optimizeMetaDescription,
  extractFAQsFromMarkdown,
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateArticleSchema,
  generateWalletProductSchema,
  markdownToPlainText,
  serializeJsonLd,
} from '../frontend/src/lib/seo';

describe('getOgImagePath', () => {
  it('returns the article-specific SVG for article slugs and the default for everything else', () => {
    expect(getOgImagePath('rabby-vs-metamask')).toBe('/og/articles/rabby-vs-metamask.png');
    expect(getOgImagePath('best-ethereum-wallet')).toBe('/og/articles/best-ethereum-wallet.png');
    expect(getOgImagePath('software-wallets')).toBe('/og-image.png');
    expect(getOgImagePath('unknown-page')).toBe('/og-image.png');
    expect(getOgImagePath('')).toBe('/og-image.png');
  });
});

describe('getSocialShareUrls', () => {
  it('URL-encodes the page URL and title, and builds a mailto link without a description', () => {
    const url = 'https://walletradar.org/docs/rabby?a=1&b=2';
    const urls = getSocialShareUrls(url, 'Best Wallet 2025');
    expect(urls.twitter).toContain(encodeURIComponent(url));
    expect(urls.twitter).toContain(encodeURIComponent('Best Wallet 2025'));
    expect(urls.email).toContain('mailto:');
  });
});

describe('calculateReadingTime / formatReadingTime', () => {
  const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');

  it('is at least 1 minute, ~1 per 200 words, and ignores fenced code blocks', () => {
    expect(calculateReadingTime('')).toBe(1);
    expect(calculateReadingTime(words(200))).toBe(1);
    expect(calculateReadingTime(words(400))).toBe(2);
    expect(calculateReadingTime(`Hello world\n\`\`\`\n${'longword '.repeat(500)}\`\`\``)).toBe(1);
  });

  it('formats minutes as "N min read"', () => {
    expect(formatReadingTime(1)).toBe('1 min read');
    expect(formatReadingTime(5)).toBe('5 min read');
  });
});

describe('formatArticleDate', () => {
  it('keeps the calendar day for date-only strings and returns unparseable values unchanged', () => {
    expect(formatArticleDate('2026-01-15')).toBe('Jan 15, 2026');
    expect(formatArticleDate('2026-12-05')).toBe('Dec 5, 2026');
    expect(formatArticleDate('not-a-date')).toBe('not-a-date');
  });
});

describe('optimizeMetaDescription', () => {
  it('returns short text unchanged', () => {
    expect(optimizeMetaDescription('Short description.')).toBe('Short description.');
  });

  it('truncates long text to maxLength with an ellipsis', () => {
    const result = optimizeMetaDescription('A'.repeat(200), 160);
    expect(result.endsWith('...')).toBe(true);
    expect(result.length).toBeLessThanOrEqual(160);
  });
});

describe('extractFAQsFromMarkdown', () => {
  it('returns an empty array when there is no FAQ section', () => {
    expect(extractFAQsFromMarkdown('# Just a heading\n\nSome content.')).toEqual([]);
  });

  it('extracts question/answer pairs and strips markdown bold from answers', () => {
    const content = `
## Frequently Asked Questions

### What is Rabby Wallet?

**Rabby** offers **transaction simulation** for safety.

### Is it free?

Yes, Rabby is free to use.
`;
    const faqs = extractFAQsFromMarkdown(content);
    expect(faqs).toHaveLength(2);
    expect(faqs[0].question).toBe('What is Rabby Wallet?');
    expect(faqs[0].answer).not.toContain('**');
    expect(faqs[0].answer).toContain('transaction simulation');
    expect(faqs[1].question).toBe('Is it free?');
  });

  it.each([
    '---',
    '* * *',
    '## Scoring Methodology',
    '#### Scoring Methodology',
    '**Last Updated:** October 17, 2026 | [Scoring Methodology](./details.md)',
    '**Last Updated**: October 17, 2026',
  ])('stops the answer before %s', (boundary) => {
    const content = `## FAQ\n\n### Is it free?\n\nYes.\n\n${boundary}\n\nFooter text.`;
    expect(extractFAQsFromMarkdown(content)).toEqual([
      { question: 'Is it free?', answer: 'Yes.' },
    ]);
  });

  it('uses the visible answer to bold questions under an FAQ heading', () => {
    const content = `## FAQ

**Does it support custom networks?**${'  '}
Yes, see [the guide](/docs/ramps/) and the \`Networks\` menu.

**Is this question unanswered?**

<!-- **Hidden question?**
A hidden answer. -->

\`\`\`md
### Example question?
Not an FAQ entry.
\`\`\`

---

**Related question?**
Outside the FAQ.
`;
    expect(extractFAQsFromMarkdown(content)).toEqual([
      { question: 'Does it support custom networks?', answer: 'Yes, see the guide and the Networks menu.' },
    ]);
  });
});

describe('schema generators', () => {
  it('generateBreadcrumbSchema builds a BreadcrumbList with absolute URLs and 1-based positions', () => {
    const schema = generateBreadcrumbSchema(
      [
        { label: 'Home', href: '/' },
        { label: 'Software Wallets', href: '/docs/software-wallets' },
        { label: 'Wallet tab', href: '/explore?tab=software' },
      ],
      'https://walletradar.org/'
    );
    expect(schema['@type']).toBe('BreadcrumbList');
    expect(schema.itemListElement).toHaveLength(3);
    expect(schema.itemListElement[0].position).toBe(1);
    expect(schema.itemListElement[0].item).toBe('https://walletradar.org/');
    expect(schema.itemListElement[1].position).toBe(2);
    expect(schema.itemListElement[1].item).toBe('https://walletradar.org/docs/software-wallets/');
    expect(schema.itemListElement[2].item).toBe('https://walletradar.org/explore/?tab=software');
  });

  it('generateFAQSchema builds a FAQPage with Question/acceptedAnswer pairs', () => {
    const schema = generateFAQSchema([{ question: 'Is Rabby safe?', answer: 'Yes, it has passed audits.' }]);
    expect(schema['@type']).toBe('FAQPage');
    expect(schema.mainEntity[0]['@type']).toBe('Question');
    expect(schema.mainEntity[0].name).toBe('Is Rabby safe?');
    expect(schema.mainEntity[0].acceptedAnswer.text).toBe('Yes, it has passed audits.');
  });

  it('does not present an editorial score as an aggregate user rating', () => {
    const schema = generateWalletProductSchema({ name: 'Example Wallet', score: 80 }, 'software', 'https://walletradar.org/wallets/software/example-wallet/');
    expect(schema).not.toHaveProperty('aggregateRating');
  });

  it('describes a QR payment provider as a QR payment service', () => {
    const schema = generateWalletProductSchema({ name: 'Example Pay', score: 80 }, 'qr-payments', 'https://walletradar.org/wallets/qr-payments/example-pay/');
    expect(schema).toMatchObject({ '@type': 'Service', serviceType: 'Crypto QR payment provider' });
  });

  it('offers a hardware wallet in the currency it is sold in', () => {
    const offer = (prices: { price?: number; priceEur?: number; priceText?: string }) => {
      const schema = generateWalletProductSchema({ name: 'Example Key', score: 80, ...prices }, 'hardware', 'https://walletradar.org/wallets/hardware/example-key/');
      return (schema as { offers: object }).offers;
    };
    expect(offer({ price: 99 })).toMatchObject({ price: '99', priceCurrency: 'USD' });
    expect(offer({ priceEur: 149 })).toMatchObject({ price: '149', priceCurrency: 'EUR' });
    const rangeOffer = offer({ price: 65, priceText: '$30-100' });
    expect(rangeOffer).toMatchObject({
      '@type': 'AggregateOffer',
      lowPrice: '30',
      highPrice: '100',
      priceCurrency: 'USD',
    });
    expect(rangeOffer).not.toHaveProperty('price');
  });

  it('omits software-only features from the card schema', () => {
    const schema = generateWalletProductSchema({ name: 'Example Card', score: 80, features: ['Cashback'] }, 'cards', 'https://walletradar.org/wallets/cards/example-card/');
    expect(schema['@type']).toBe('FinancialProduct');
    expect(schema).not.toHaveProperty('featureList');
  });

  it('drops markdown images instead of leaving their alt text behind', () => {
    expect(markdownToPlainText('See ![a chart](chart.png) and [the docs](https://example.com).')).toBe('See and the docs.');
    expect(markdownToPlainText('Text [![alt](img.png)](https://example.com) after.')).toBe('Text after.');
  });

  it('generateArticleSchema keeps the docs and article field order', () => {
    const base = {
      title: 'Rabby vs MetaMask',
      description: 'Compare two wallets.',
      pageUrl: 'https://walletradar.org/articles/rabby-vs-metamask/',
      datePublished: '2026-01-15T00:00:00.000Z',
      dateModified: '2026-01-15T00:00:00.000Z',
    };
    expect(serializeJsonLd(generateArticleSchema({
      ...base,
      author: { '@type': 'Organization', name: 'Chimera DeFi', url: 'https://walletradar.org/' },
      articleBody: 'Body',
    }))).toBe('{"@context":"https://schema.org","@type":"Article","headline":"Rabby vs MetaMask","description":"Compare two wallets.","articleBody":"Body","author":{"@type":"Organization","name":"Chimera DeFi","url":"https://walletradar.org/"},"publisher":{"@type":"Organization","name":"Wallet Radar","logo":{"@type":"ImageObject","url":"https://walletradar.org/logo.svg"}},"datePublished":"2026-01-15T00:00:00.000Z","dateModified":"2026-01-15T00:00:00.000Z","mainEntityOfPage":{"@type":"WebPage","@id":"https://walletradar.org/articles/rabby-vs-metamask/"}}');
    expect(serializeJsonLd(generateArticleSchema({
      ...base,
      author: { '@type': 'Organization', name: 'Chimera DeFi' },
      keywords: 'Rabby, MetaMask',
    }))).toContain('"mainEntityOfPage":{"@type":"WebPage","@id":"https://walletradar.org/articles/rabby-vs-metamask/"},"keywords":"Rabby, MetaMask"}');
  });

  it('escapes HTML script delimiters without changing the parsed data', () => {
    const schema = { name: '</script><tag>' };
    const json = serializeJsonLd(schema);
    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual(schema);
  });
});
