/**
 * SEO utility functions
 */

/** Prevent JSON-LD content from closing its enclosing HTML script element. */
export function serializeJsonLd(schema: object): string {
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

/**
 * Get page-specific OG image based on slug.
 * Falls back to the default og-image.png if no specific image exists.
 */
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
  return imageMap[slug] || '/og-image.png';
}

/**
 * Generate social sharing URLs for different platforms
 */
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

/**
 * Calculate reading time in minutes based on word count
 * Average reading speed: 200-250 words per minute
 */
export function calculateReadingTime(content: string): number {
  // Remove markdown syntax, HTML tags, and extra whitespace
  const plainText = content
    .replace(/```[\s\S]*?```/g, '') // Remove code blocks
    .replace(/`[^`]+`/g, '') // Remove inline code
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // Remove markdown links, keep text
    .replace(/[#*\-_=~>|]/g, '') // Remove markdown formatting
    .replace(/<[^>]+>/g, '') // Remove HTML tags
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();

  const wordCount = plainText.split(/\s+/).filter(word => word.length > 0).length;
  const readingTime = Math.ceil(wordCount / 200); // 200 words per minute average
  
  return Math.max(1, readingTime); // Minimum 1 minute
}

/**
 * Format reading time for display
 */
export function formatReadingTime(minutes: number): string {
  if (minutes === 1) {
    return '1 min read';
  }
  return `${minutes} min read`;
}

/**
 * Format an article date as a calendar date without timezone drift.
 * `new Date('2026-01-15')` is UTC midnight, so formatting it in a negative-offset
 * timezone (e.g. America/New_York) would show the previous day.
 */
export function formatArticleDate(value: string): string {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Truncate text to optimal length for meta descriptions (150-160 chars)
 */
export function optimizeMetaDescription(text: string, maxLength: number = 160): string {
  if (text.length <= maxLength) {
    return text;
  }
  
  // Try to cut at sentence boundary
  const truncated = text.substring(0, maxLength - 3);
  const lastPeriod = truncated.lastIndexOf('.');
  const lastSpace = truncated.lastIndexOf(' ');
  
  if (lastPeriod > maxLength * 0.7) {
    return truncated.substring(0, lastPeriod + 1);
  }
  
  if (lastSpace > maxLength * 0.7) {
    return truncated.substring(0, lastSpace) + '...';
  }
  
  return truncated + '...';
}

/**
 * Generate dynamic keywords based on document content and title
 */
export function generateKeywords(
  title: string, 
  category: string, 
  content: string
): string[] {
  // Base keywords that apply to all pages
  const baseKeywords = [
    'crypto wallet',
    'blockchain wallet',
    'Web3 wallet',
  ];
  
  // Category-specific keywords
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
  
  // Content-based keywords detection
  const contentKeywords: string[] = [];
  const contentLower = content.toLowerCase();
  const titleLower = title.toLowerCase();
  
  // Hardware vs Software detection
  if (titleLower.includes('hardware') || contentLower.includes('hardware wallet')) {
    contentKeywords.push('hardware wallet', 'cold storage', 'crypto hardware');
  }
  if (titleLower.includes('software') || (!titleLower.includes('hardware') && contentLower.includes('browser extension'))) {
    contentKeywords.push('software wallet', 'hot wallet', 'browser wallet');
  }
  
  // Platform detection
  if (contentLower.includes('evm') || contentLower.includes('ethereum')) {
    contentKeywords.push('EVM wallet', 'Ethereum wallet');
  }
  
  // Feature detection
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
  
  // Ramp detection
  if (titleLower.includes('ramp') || contentLower.includes('on-ramp') || contentLower.includes('off-ramp')) {
    contentKeywords.push('crypto ramp', 'on-ramp', 'off-ramp', 'fiat on-ramp', 'fiat off-ramp', 'crypto payment gateway');
  }

  // QR Payment detection
  if (titleLower.includes('qr') || contentLower.includes('qr payment') || contentLower.includes('qr code')) {
    contentKeywords.push('QR payment', 'crypto QR code', 'merchant crypto', 'crypto POS', 'Bitcoin QR', 'accept crypto');
  }

  // Perp DEX detection
  if (titleLower.includes('perp') || contentLower.includes('perpetual futures')) {
    contentKeywords.push('perp DEX', 'perpetual DEX', 'decentralized perpetual exchange', 'perp DEX fees', 'Hyperliquid alternatives', 'on-chain perpetual futures');
  }

  // Lending detection
  if (titleLower.includes('loan') || titleLower.includes('lending')) {
    contentKeywords.push('crypto loans', 'crypto lending', 'borrow against bitcoin', 'bitcoin backed loan', 'DeFi lending', 'crypto loan LTV');
  }

  // Launchpad detection
  if (titleLower.includes('launchpad')) {
    contentKeywords.push('token launchpad', 'how to launch a token', 'pump.fun alternatives', 'bonding curve', 'Raydium LaunchLab', 'meme coin launchpad');
  }
  
  // Combine and dedupe
  const allKeywords = [
    ...baseKeywords,
    ...(categoryKeywords[category] || []),
    ...contentKeywords,
  ];
  
  // Remove duplicates and limit to 15 keywords
  return Array.from(new Set(allKeywords)).slice(0, 15);
}

/**
 * Generate keywords for wallet profile pages.
 */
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

/**
 * Convert markdown content to plain text for schema.org articleBody
 * Preserves readability while removing markdown syntax
 */
export function markdownToPlainText(content: string): string {
  return content
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, '')
    // Remove inline code
    .replace(/`([^`]+)`/g, '$1')
    // Remove images before links, since image syntax contains link syntax
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, '')
    // Convert markdown links to text
    .replace(/\[([^\]]*)\]\([^\)]+\)/g, '$1')
    // Remove headers but keep text
    .replace(/^#{1,6}\s+(.+)$/gm, '$1')
    // Remove bold/italic
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    // Remove strikethrough
    .replace(/~~([^~]+)~~/g, '$1')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}$/gm, '')
    // Remove blockquotes
    .replace(/^>\s+/gm, '')
    // Remove list markers
    .replace(/^[\s]*[-*+]\s+/gm, '')
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Remove table formatting
    .replace(/\|/g, ' ')
    // Normalize whitespace
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Generate BreadcrumbList schema for improved navigation understanding by search engines and LLMs.
 * Helps with entity recognition and site structure comprehension.
 *
 * @param breadcrumbs - Array of breadcrumb items with label and href
 * @param baseUrl - Base URL of the site (e.g., 'https://walletradar.org')
 * @returns BreadcrumbList schema object
 *
 * @example
 * ```ts
 * const schema = generateBreadcrumbSchema([
 *   { label: 'Home', href: '/' },
 *   { label: 'Software Wallets', href: '/docs/software-wallets' },
 *   { label: 'Rabby Wallet', href: '/wallets/software/rabby-wallet' }
 * ], 'https://walletradar.org');
 * ```
 */
export function generateBreadcrumbSchema(
  breadcrumbs: Array<{ label: string; href: string }>,
  baseUrl: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => {
      const url = new URL(crumb.href, baseUrl);
      if (!url.pathname.endsWith('/')) url.pathname += '/';
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.label,
        item: url.href,
      };
    }),
  };
}

/** ItemList schema for an index page; hrefs are optional and resolved against baseUrl. */
export function generateItemListSchema(name: string, items: Array<{ name: string; href?: string }>, baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => {
      let url: string | undefined;
      if (item.href) {
        const parsed = new URL(item.href, baseUrl);
        if (!parsed.pathname.endsWith('/')) parsed.pathname += '/';
        url = parsed.href;
      }
      return { '@type': 'ListItem', position: index + 1, name: item.name, url };
    }),
  };
}

/**
 * Generate FAQ schema for a list of questions and answers.
 * Critical for AEO (Answer Engine Optimization) - helps LLMs extract Q&A pairs.
 *
 * @param faqs - Array of FAQ items with question and answer
 * @returns FAQPage schema object
 *
 * @example
 * ```ts
 * const schema = generateFAQSchema([
 *   {
 *     question: 'Is Rabby Wallet better than MetaMask?',
 *     answer: 'Rabby Wallet scores 86/100 vs MetaMask 80/100. Rabby offers transaction simulation and scam detection...'
 *   }
 * ]);
 * ```
 */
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

/**
 * Extract FAQ questions and answers from markdown content.
 * Supports "## FAQ" and "## Frequently Asked Questions" sections with H3 or bold-line questions.
 *
 * @param content - Markdown content containing FAQ section
 * @returns Array of FAQ items with question and answer
 *
 * @example
 * ```ts
 * const content = `
 * ## Frequently Asked Questions
 *
 * ### What is the best wallet?
 *
 * Rabby Wallet (86/100) is the best choice...
 * `;
 * const faqs = extractFAQsFromMarkdown(content);
 * // Returns: [{ question: 'What is the best wallet?', answer: 'Rabby Wallet (86/100)...' }]
 * ```
 */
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

/**
 * Interface for wallet data used in Product schema generation
 */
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

/**
 * Generate enhanced Product/SoftwareApplication schema for wallet profiles.
 * Includes rich metadata for better LLM comprehension and citation accuracy.
 *
 * @param wallet - Wallet data object
 * @param type - Product category
 * @param pageUrl - Full URL of the wallet profile page
 * @returns Product or SoftwareApplication schema object
 *
 * @example
 * ```ts
 * const schema = generateWalletProductSchema({
 *   name: 'Rabby Wallet',
 *   score: 86,
 *   url: 'https://rabby.io',
 *   platforms: ['Web', 'Desktop', 'Mobile'],
 *   features: ['Transaction Simulation', 'Scam Detection', 'Multi-chain Support']
 * }, 'software', 'https://walletradar.org/wallets/software/rabby-wallet');
 * ```
 */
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
        availability: 'https://schema.org/InStock',
      } : {
        '@type': 'Offer',
        price: (wallet.price ?? wallet.priceEur)?.toString() || undefined,
        priceCurrency: wallet.price === undefined && wallet.priceEur !== undefined ? 'EUR' : 'USD',
        availability: 'https://schema.org/InStock',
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

  if (type === 'cards') {
    return {
      ...baseSchema,
      '@type': 'FinancialProduct',
      category: 'Crypto Credit Card',
      provider: wallet.company ? {
        '@type': 'Organization',
        name: wallet.company,
      } : undefined,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    };
  }

  // QR payments and ramps are distinct services.
  return {
    ...baseSchema,
    '@type': 'Service',
    serviceType: type === 'qr-payments' ? 'Crypto QR payment provider' : 'Crypto On/Off Ramp',
    provider: wallet.company ? {
      '@type': 'Organization',
      name: wallet.company,
    } : undefined,
    ...(type === 'ramps' ? { areaServed: 'Global' } : {}),
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: wallet.url,
    },
  };
}
