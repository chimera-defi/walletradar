import { brand } from './brand';

/** Prevent JSON-LD content from closing its enclosing HTML script element. */
export function serializeJsonLd(schema: object): string {
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

/** Page-specific OG image for an article slug, or the default og-image.png. */
export function getOgImagePath(slug: string): string {
  const imageMap: Record<string, string> = {
    'rabby-vs-metamask': '/og/articles/rabby-vs-metamask.png',
    'best-wallet-for-ethereum-developers': '/og/articles/best-wallet-for-ethereum-developers.png',
    'most-secure-hardware-wallet': '/og/articles/most-secure-hardware-wallet.png',
    'trezor-vs-ledger': '/og/articles/trezor-vs-ledger.png',
    'metamask-vs-rainbow': '/og/articles/metamask-vs-rainbow.png',
    'trust-wallet-vs-rabby': '/og/articles/trust-wallet-vs-rabby.png',
    'hardware-vs-software-wallets': '/og/articles/hardware-vs-software-wallets.png',
    'coldcard-vs-trezor-safe-7': '/og/articles/coldcard-vs-trezor-safe-7.png',
    'coinbase-wallet-vs-metamask': '/og/articles/coinbase-wallet-vs-metamask.png',
    'best-ethereum-wallet': '/og/articles/best-ethereum-wallet.png',
    'wallet-setup-guide': '/og/articles/wallet-setup-guide.png',
    'best-crypto-card': '/og/articles/best-crypto-card.png',
    'best-crypto-onramp': '/og/articles/best-crypto-onramp.png',
    'how-wallet-radar-works': '/og/articles/how-wallet-radar-works.png',
  };
  return Object.hasOwn(imageMap, slug) ? imageMap[slug] : '/og-image.png';
}

/** Social sharing URLs for the given page. */
export function getSocialShareUrls(
  pageUrl: string,
  title: string,
  description?: string
): {
  twitter: string;
  facebook: string;
  linkedin: string;
  email: string;
} {
  const encodedUrl = encodeURIComponent(pageUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedDesc = encodeURIComponent(description || '');

  return {
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodedDesc}%0A%0A${encodedUrl}`,
  };
}

/** Reading time in minutes at 200 words per minute, minimum 1. */
export function calculateReadingTime(content: string): number {
  const plainText = content
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]+`/g, '')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/[#*\-_=~>|]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const wordCount = plainText.split(/\s+/).filter(word => word.length > 0).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} min read`;
}

/** Format a calendar date without timezone drift (date-only strings stay on their day). */
export function formatArticleDate(value: string): string {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Truncate text for meta descriptions, preferring a sentence or word boundary. */
export function optimizeMetaDescription(text: string, maxLength: number = 160): string {
  if (text.length <= maxLength) return text;

  const truncated = text.substring(0, maxLength - 3);
  const lastPeriod = truncated.lastIndexOf('.');
  const lastSpace = truncated.lastIndexOf(' ');

  if (lastPeriod > maxLength * 0.7) return truncated.substring(0, lastPeriod + 1);
  if (lastSpace > maxLength * 0.7) return truncated.substring(0, lastSpace) + '...';
  return truncated + '...';
}

/** Keywords derived from the title, category and content. */
export function generateKeywords(
  title: string, 
  category: string, 
  content: string
): string[] {
  const baseKeywords = [
    'crypto wallet',
    'blockchain wallet',
    'Web3 wallet',
  ];
  const categoryKeywords: Record<string, string[]> = {
    comparison: [
      'wallet comparison',
      'wallet review',
      'best crypto wallet',
      'wallet ranking',
    ],
    guide: [
      'wallet guide',
      'crypto tutorial',
      'wallet setup',
    ],
    research: [
      'wallet research',
      'wallet analysis',
      'crypto security',
    ],
    other: [],
  };
  
  const contentKeywords: string[] = [];
  const contentLower = content.toLowerCase();
  const titleLower = title.toLowerCase();

  if (titleLower.includes('hardware') || contentLower.includes('hardware wallet')) {
    contentKeywords.push('hardware wallet', 'cold storage', 'crypto hardware');
  }
  if (titleLower.includes('software') || (!titleLower.includes('hardware') && contentLower.includes('browser extension'))) {
    contentKeywords.push('software wallet', 'hot wallet', 'browser wallet');
  }
  
  if (contentLower.includes('evm') || contentLower.includes('ethereum')) {
    contentKeywords.push('EVM wallet', 'Ethereum wallet');
  }
  
  if (contentLower.includes('metamask')) {
    contentKeywords.push('MetaMask alternative');
  }
  if (contentLower.includes('transaction simulation') || contentLower.includes('tx simulation')) {
    contentKeywords.push('transaction simulation wallet');
  }
  if (contentLower.includes('developer') || titleLower.includes('developer')) {
    contentKeywords.push('developer wallet', 'dApp testing wallet');
  }
  if (contentLower.includes('security audit')) {
    contentKeywords.push('audited wallet', 'secure crypto wallet');
  }
  if (contentLower.includes('trezor')) {
    contentKeywords.push('Trezor', 'Trezor alternative');
  }
  if (contentLower.includes('ledger')) {
    contentKeywords.push('Ledger', 'Ledger alternative');
  }
  if (contentLower.includes('rabby')) {
    contentKeywords.push('Rabby wallet');
  }
  
  if (titleLower.includes('ramp') || contentLower.includes('on-ramp') || contentLower.includes('off-ramp')) {
    contentKeywords.push('crypto ramp', 'on-ramp', 'off-ramp', 'fiat on-ramp', 'fiat off-ramp', 'crypto payment gateway');
  }

  if (titleLower.includes('qr') || contentLower.includes('qr payment') || contentLower.includes('qr code')) {
    contentKeywords.push('QR payment', 'crypto QR code', 'merchant crypto', 'crypto POS', 'Bitcoin QR', 'accept crypto');
  }

  if (titleLower.includes('perp') || contentLower.includes('perpetual futures')) {
    contentKeywords.push('perp DEX', 'perpetual DEX', 'decentralized perpetual exchange', 'perp DEX fees', 'Hyperliquid alternatives', 'on-chain perpetual futures');
  }

  if (titleLower.includes('loan') || titleLower.includes('lending')) {
    contentKeywords.push('crypto loans', 'crypto lending', 'borrow against bitcoin', 'bitcoin backed loan', 'DeFi lending', 'crypto loan LTV');
  }

  if (titleLower.includes('launchpad')) {
    contentKeywords.push('token launchpad', 'how to launch a token', 'pump.fun alternatives', 'bonding curve', 'Raydium LaunchLab', 'meme coin launchpad');
  }
  
  const allKeywords = [
    ...baseKeywords,
    ...(Object.hasOwn(categoryKeywords, category) ? categoryKeywords[category] : []),
    ...contentKeywords,
  ];

  return Array.from(new Set(allKeywords)).slice(0, 15);
}

/** Keywords for wallet profile pages. */
export function generateWalletKeywords(
  name: string,
  type: 'software' | 'hardware' | 'cards' | 'ramps' | 'qr-payments'
): string[] {
  const baseKeywords = [
    name,
    'wallet comparison',
    'crypto wallet',
    'developer wallet',
    'wallet score',
  ];

  const typeKeywords: Record<typeof type, string[]> = {
    software: ['software wallet', 'browser extension wallet', 'mobile wallet'],
    hardware: ['hardware wallet', 'cold storage', 'secure element'],
    cards: ['crypto card', 'cashback card', 'crypto credit card', 'crypto debit card'],
    ramps: ['crypto ramp', 'on-ramp', 'off-ramp', 'fiat on-ramp', 'fiat off-ramp'],
    'qr-payments': ['QR payment', 'crypto QR code', 'merchant crypto', 'crypto POS', 'Bitcoin QR'],
  };

  return Array.from(new Set([...baseKeywords, ...typeKeywords[type]])).slice(0, 15);
}

/** Strip markdown syntax for schema.org text fields. */
export function markdownToPlainText(content: string): string {
  return content
    .replace(/```[\s\S]*?```/g, '')
    // Drop HTML tags but keep code spans, where <address> is text.
    .replace(/(`[^`]+`)|<[a-zA-Z!\/][^<>]*>/g, (_, code) => code ?? '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, '')
    .replace(/\[([^\]]*)\]\([^\)]+\)/g, '$1')
    .replace(/^#{1,6}\s+(.+)$/gm, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/(^|[^\p{L}\p{N}_])__([^_]+)__(?=[^\p{L}\p{N}_]|$)/gu, '$1$2')
    .replace(/(^|[^\p{L}\p{N}_])_([^_]+)_(?=[^\p{L}\p{N}_]|$)/gu, '$1$2')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/^[-*_]{3,}$/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/^[\s]*[-*+]\s+/gm, '')
    .replace(/^[\s]*\d+\.\s+/gm, '')
    .replace(/\|/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+/g, ' ')
    .trim();
}

function absoluteUrl(href: string, baseUrl: string): string {
  const url = new URL(href, baseUrl);
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url.href;
}

/** BreadcrumbList schema for navigation and entity recognition. */
export function generateBreadcrumbSchema(
  breadcrumbs: Array<{ label: string; href: string }>,
  baseUrl: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      item: absoluteUrl(crumb.href, baseUrl),
    })),
  };
}

/** ItemList schema for an index page; hrefs are optional. */
export function generateItemListSchema(name: string, items: Array<{ name: string; href?: string }>, baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.href ? absoluteUrl(item.href, baseUrl) : undefined,
    })),
  };
}

/** Article schema shared by docs and article pages. */
export function generateArticleSchema(input: {
  title: string;
  description: string;
  pageUrl: string;
  datePublished: string;
  dateModified: string;
  author: { '@type': string; name: string; url?: string };
  articleBody?: string;
  keywords?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: input.description,
    ...(input.articleBody !== undefined ? { articleBody: input.articleBody } : {}),
    author: input.author,
    publisher: {
      '@type': 'Organization',
      name: brand.displayName,
      logo: {
        '@type': 'ImageObject',
        url: `${brand.baseUrl}/logo.svg`,
      },
    },
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': input.pageUrl,
    },
    ...(input.keywords !== undefined ? { keywords: input.keywords } : {}),
  };
}

/** FAQPage schema from question/answer pairs. */
export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/** Extract H3 or bold-line FAQ items from an FAQ section, ignoring comments and code fences. */
export function extractFAQsFromMarkdown(content: string): Array<{ question: string; answer: string }> {
  const faqs: Array<{ question: string; answer: string }> = [];

  // Find the FAQ section outside comments and code examples.
  const visible = content
    .replace(/\r\n/g, '\n')
    .replace(/<!--[\s\S]*?(?:-->|$)/g, '')
    .replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[`~]*[ \t]*$|(?![\s\S]))/gm, '');
  const faqSectionMatch = visible.split(/^ {0,3}##[ \t]+(?:FAQ|Frequently Asked Questions)(?:[ \t]+#+)?[ \t]*$/im);
  if (faqSectionMatch.length < 2) return [];

  // H3 headings can introduce questions. Other headings, rules, and update footers end the FAQ.
  const faqSection = faqSectionMatch[1].split(
    /^ {0,3}(?:(?:#{1,2}|#{4,6})(?:[ \t]|$)|\*\*Last Updated:?\*\*|(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$)/im,
  )[0];
  const questionRegex = /^ {0,3}(?:###[ \t]+(.+?)(?:[ \t]+#+)?|\*\*(.+\?)\*\*)[ \t]*$/gm;
  const matches = Array.from(faqSection.matchAll(questionRegex));

  for (const [i, match] of matches.entries()) {
    const question = markdownToPlainText(match[1] ?? match[2]);
    const answer = markdownToPlainText(faqSection.slice(match.index + match[0].length, matches[i + 1]?.index));
    if (question && answer) faqs.push({ question, answer });
  }

  return faqs;
}

interface WalletSchemaData {
  name: string;
  score: number;
  url?: string;
  github?: string;
  description?: string;
  company?: string;
  price?: number;
  /** Used in the hardware offer when there is no USD price. */
  priceEur?: number;
  priceText?: string;
  platforms?: string[];
  features?: string[];
  releaseFrequency?: number;
  openSource?: string | boolean;
  secureElement?: boolean;
  secureElementType?: string;
  connectivity?: string[];
  /** Activity column: only a sold-and-active product may claim InStock. */
  active?: 'active' | 'slow' | 'inactive' | 'private';
  /** Price cell carries the unverified marker, so no real offer exists. */
  priceUnverified?: boolean;
  /** Product is marked discontinued/not sold in the table, so it is not in stock. */
  discontinued?: boolean;
}

function parsePriceRange(priceText?: string) {
  const match = priceText?.match(/([$€])(\d+(?:\.\d+)?)\s*[-–]\s*[$€]?(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const first = Number(match[2]);
  const second = Number(match[3]);
  return {
    lowPrice: Math.min(first, second).toString(),
    highPrice: Math.max(first, second).toString(),
    priceCurrency: match[1] === '€' ? 'EUR' : 'USD',
  };
}

/** Product/SoftwareApplication/Service schema for a wallet profile page. */
export function generateWalletProductSchema(
  wallet: WalletSchemaData,
  type: 'software' | 'hardware' | 'cards' | 'ramps' | 'qr-payments',
  pageUrl: string
) {
  const baseSchema = {
    '@context': 'https://schema.org',
    name: wallet.name,
    url: pageUrl,
    description: wallet.description || `${wallet.name} - Developer-focused crypto wallet with score ${wallet.score}/100`,
  };

  if (type === 'software') {
    return {
      ...baseSchema,
      '@type': 'SoftwareApplication',
      applicationCategory: 'FinanceApplication',
      applicationSubCategory: 'Cryptocurrency Wallet',
      operatingSystem: wallet.platforms?.join(', ') || 'Web',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      featureList: wallet.features || [],
      downloadUrl: wallet.url,
      softwareVersion: 'Latest',
      releaseNotes: wallet.releaseFrequency
        ? `Approximately ${wallet.releaseFrequency} releases per month`
        : undefined,
      author: wallet.company ? {
        '@type': 'Organization',
        name: wallet.company,
      } : undefined,
      codeRepository: wallet.github,
      keywords: `crypto wallet, blockchain wallet, ${wallet.name}, web3 wallet`,
    };
  }

  if (type === 'hardware') {
    const priceRange = parsePriceRange(wallet.priceText);
    if (wallet.priceUnverified) {
      // No verified price in the table data: no real offer, so not a Product.
      return {
        ...baseSchema,
        '@type': 'Thing',
      };
    }
    if (!priceRange && wallet.price == null && wallet.priceEur == null) {
      // No real price anywhere in the table data: no offer, so not a Product.
      return {
        ...baseSchema,
        '@type': 'Thing',
      };
    }
    const inStock = !wallet.discontinued && wallet.active !== 'inactive';
    return {
      ...baseSchema,
      '@type': 'Product',
      category: 'Hardware Wallet',
      brand: wallet.company ? {
        '@type': 'Brand',
        name: wallet.company,
      } : {
        '@type': 'Brand',
        name: wallet.name.split(' ')[0],
      },
      offers: priceRange ? {
        '@type': 'AggregateOffer',
        ...priceRange,
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      } : {
        '@type': 'Offer',
        price: (wallet.price ?? wallet.priceEur)?.toString() || undefined,
        priceCurrency: wallet.price === undefined && wallet.priceEur !== undefined ? 'EUR' : 'USD',
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
      additionalProperty: [
        ...(wallet.secureElement ? [{
          '@type': 'PropertyValue',
          name: 'Secure Element',
          value: wallet.secureElementType || 'Yes',
        }] : []),
        ...(wallet.openSource ? [{
          '@type': 'PropertyValue',
          name: 'Open Source',
          value: typeof wallet.openSource === 'string' ? wallet.openSource : 'Yes',
        }] : []),
        ...(wallet.connectivity && wallet.connectivity.length > 0 ? [{
          '@type': 'PropertyValue',
          name: 'Connectivity',
          value: wallet.connectivity.join(', '),
        }] : []),
      ].filter(Boolean),
      material: 'Electronics',
      audience: {
        '@type': 'PeopleAudience',
        audienceType: 'Cryptocurrency Developers and Investors',
      },
    };
  }

  const provider = wallet.company ? {
    '@type': 'Organization',
    name: wallet.company,
  } : undefined;

  if (type === 'cards') {
    return {
      ...baseSchema,
      '@type': 'FinancialProduct',
      category: 'Crypto Credit Card',
      provider,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    };
  }

  return {
    ...baseSchema,
    '@type': 'Service',
    serviceType: type === 'qr-payments' ? 'Crypto QR payment provider' : 'Crypto On/Off Ramp',
    provider,
    ...(type === 'ramps' ? { areaServed: 'Global' } : {}),
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: wallet.url,
    },
  };
}
