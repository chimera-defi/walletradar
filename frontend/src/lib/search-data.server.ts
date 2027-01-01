import { getCardPairs } from './card-comparisons';
import { getHardwarePairs } from './hardware-comparisons';
import { getAllWalletData } from './wallet-data';
import { getAllDocuments, getGlossaryDocument } from './markdown';
import { getAllArticles } from './articles';
import { brand } from './brand';
import type { SearchItem } from './search-data';

const brandedFaq = (text: string): string => text.replace(/Wallet Radar/g, () => brand.displayName);

// FAQ data for search (duplicated from FAQ component to avoid client/server issues)
const faqItems = [
  {
    question: 'What is a crypto wallet?',
    answer: 'A crypto wallet is software or hardware that stores your private keys. You use it to send, receive and manage cryptocurrencies. The coins stay on the blockchain. The wallet holds the keys that prove you own them.',
    category: 'basics',
  },
  {
    question: 'How do I connect my wallet to a dApp?',
    answer: 'To connect your wallet to a decentralized application (dApp): 1) Open the dApp website. 2) Click "Connect Wallet". 3) Select your wallet from the list (e.g., MetaMask, Rabby). 4) Approve the connection in your wallet popup. 5) Review and confirm any permissions. Check that you are on the correct website before you connect.',
    category: 'basics',
  },
  {
    question: "What's the difference between a hot wallet and cold wallet?",
    answer: 'A hot wallet is connected to the internet (a browser extension or mobile app) and is convenient for daily use. A cold wallet (hardware wallet) stores keys offline, which is safer for long-term storage. Keep small amounts in a hot wallet and larger holdings in a cold wallet.',
    category: 'basics',
  },
  {
    question: 'What is a seed phrase and why is it important?',
    answer: 'A seed phrase (recovery phrase) is a 12-24 word sequence that restores your wallet if you lose access. It is the master key to all your funds. Never share it with anyone. Never enter it on any website. Store it offline in more than one secure place. Anyone with your seed phrase can steal all your assets.',
    category: 'security',
  },
  {
    question: 'How do I know if a wallet is secure?',
    answer: 'Look for: 1) open source code that can be audited, 2) third-party security audits, 3) active development and bug bounties, 4) a track record without major hacks, 5) a good reputation among developers. Our comparison tables score these factors for each wallet.',
    category: 'security',
  },
  {
    question: 'What is transaction simulation and why does it matter?',
    answer: 'Transaction simulation shows what a transaction will do before you sign it: which tokens leave or enter your wallet, the gas cost and potential risks. Wallets like Rabby include it to help you avoid scams and mistakes. It is especially useful with unfamiliar contracts.',
    category: 'security',
  },
  {
    question: 'What are the signs of a wallet scam?',
    answer: 'Red flags: 1) requests for your seed phrase, 2) fake wallet apps or extensions, 3) phishing sites that copy official wallets, 4) unsolicited DMs offering help, 5) "customer support" asking for private keys. Download wallets only from official sources. Never share your seed phrase.',
    category: 'security',
  },
  {
    question: brandedFaq('What is Wallet Radar?'),
    answer: brandedFaq('Wallet Radar compares crypto wallets, cards, ramps, QR payments, perp DEXes, prediction markets, lenders and token launchpads. Scores use GitHub activity, security audits, release frequency and developer experience metrics. All data is public and verifiable. A link that can earn us a commission is marked "paid link", and a paid placement is labelled "Sponsor".'),
    category: 'comparison',
  },
  {
    question: brandedFaq('Why does Wallet Radar say "Educational Research & Data Only"?'),
    answer: brandedFaq('Wallet Radar is a research site, not a broker or wallet provider. We do not run login pages, wallet connections or transaction signing. The data comes from public sources. Verify it yourself before you make a financial decision.'),
    category: 'comparison',
  },
  {
    question: 'How are wallet scores calculated?',
    answer: 'For software wallets, hardware wallets, cards and ramps, a script computes each score from the columns shown in the comparison table, with no hand-tuning afterwards. QR payment scores are older estimates. Each category has published weights for inputs such as custody, fees, platform coverage, activity, audits and developer UX. The result is a 0-100 score that anyone can reproduce.',
    category: 'comparison',
  },
  {
    question: "What's the best wallet for developers?",
    answer: 'For EVM development, use Rabby as your daily wallet. It has transaction simulation, scam alerts and cross-platform coverage. Keep MetaMask for compatibility testing. For higher-assurance signing, pair your software wallet with a hardware wallet.',
    category: 'comparison',
  },
  {
    question: 'What is EIP-7702 and why does it matter?',
    answer: 'EIP-7702 lets a regular account (EOA) act like a smart contract wallet. That enables gas sponsorship, batched transactions and social recovery without moving to a new address.',
    category: 'technical',
  },
  {
    question: "What's the difference between EOA and smart contract wallets?",
    answer: 'An EOA (Externally Owned Account) wallet is controlled by a private key: simple but limited. A smart contract wallet (like Safe) is programmable. It can add multi-sig, spending limits and social recovery. Account abstraction (ERC-4337) brings those features to more users.',
    category: 'technical',
  },
];

/**
 * Generate search data from all content sources
 * This runs at build time via the component's data loading
 */
function generateSearchData(): SearchItem[] {
  const { software, hardware, cards, ramps, qrPayments } = getAllWalletData();
  const documents = [...getAllDocuments()];
  const glossary = getGlossaryDocument();
  if (glossary) documents.push(glossary);
  const articles = getAllArticles();

  const pages = [
    ['/explore', 'Explore & Compare Crypto Products', 'Filter wallets, cards and ramps side by side.'],
    ['/find', 'Find My Wallet', 'Answer a few questions to see matching software and hardware wallets.'],
    ['/companies', 'Hardware Wallet Companies', 'Compare manufacturers by average wallet score.'],
    ['/articles', 'Articles', 'Browse guides and product comparisons.'],
    ['/docs', 'Documentation', 'Browse comparison tables, guides and scoring methods.'],
    ['/cards/find', 'Crypto Card Finder', 'Rank crypto cards by estimated yearly value for your region, spend and foreign-currency share.'],
    ...getCardPairs().map(({ a, b, slug }) => [
      `/compare/${slug}`, `${a.name} vs ${b.name}`, 'Compare crypto card scores, fees, rewards and availability.',
    ]),
    ...getHardwarePairs().map(({ a, b, slug }) => [
      `/compare/${slug}`, `${a.name} vs ${b.name}`, 'Compare hardware wallet scores, security, open source, price and connectivity.',
    ]),
  ];

  return [
    ...pages.map(([url, title, description]): SearchItem => ({
      id: `page-${url.slice(1)}`,
      title, description, url,
      content: `${title} ${description}`.toLowerCase(),
      type: 'page',
    })),
    ...software.map((wallet): SearchItem => ({
      id: `software-${wallet.id}`,
      title: wallet.name,
      description: wallet.bestFor || 'Software wallet',
      content: `${wallet.name} ${wallet.bestFor || ''} software wallet ${wallet.chains.raw || ''} ${wallet.accountTypes?.join(' ') || ''}`.toLowerCase(),
      type: 'wallet',
      category: 'software',
      url: `/wallets/software/${wallet.id}`,
      score: wallet.score,
      tags: ['software', 'wallet', ...(wallet.accountTypes || [])],
    })),
    ...hardware.map((wallet): SearchItem => ({
      id: `hardware-${wallet.id}`,
      title: wallet.name,
      description: `Hardware wallet - ${wallet.priceText || 'Price varies'}`,
      content: `${wallet.name} hardware wallet cold storage ${wallet.connectivity?.join(' ') || ''} ${wallet.display || ''}`.toLowerCase(),
      type: 'wallet',
      category: 'hardware',
      url: `/wallets/hardware/${wallet.id}`,
      score: wallet.score,
      tags: ['hardware', 'wallet', 'cold storage'],
    })),
    ...cards.map((card): SearchItem => ({
      id: `card-${card.id}`,
      title: card.name,
      description: card.bestFor || `${card.cardType} crypto card`,
      content: `${card.name} ${card.cardType} crypto card ${card.rewards || ''} ${card.region || ''} ${card.bestFor || ''}`.toLowerCase(),
      type: 'wallet',
      category: 'cards',
      url: `/wallets/cards/${card.id}`,
      score: card.score,
      tags: ['card', 'crypto card', card.cardType],
    })),
    ...ramps.map((ramp): SearchItem => ({
      id: `ramp-${ramp.id}`,
      title: ramp.name,
      description: ramp.bestFor || `${ramp.rampType} service`,
      content: `${ramp.name} ${ramp.rampType} on-ramp off-ramp ${ramp.coverage || ''} ${ramp.bestFor || ''}`.toLowerCase(),
      type: 'wallet',
      category: 'ramps',
      url: `/wallets/ramps/${ramp.id}`,
      score: ramp.score,
      tags: ['ramp', ramp.rampType],
    })),
    ...qrPayments.map((qr): SearchItem => ({
      id: `qr-${qr.id}`,
      title: qr.name,
      description: qr.bestFor || `${qr.paymentType} QR payment provider`,
      content: `${qr.name} ${qr.paymentType} QR payment ${qr.coverage || ''} ${qr.feeModel || ''} ${qr.bestFor || ''}`.toLowerCase(),
      type: 'wallet',
      category: 'qr-payments',
      url: `/wallets/qr-payments/${qr.id}`,
      score: qr.score,
      tags: ['qr', 'qr payments', qr.paymentType],
    })),
    ...documents.map((doc): SearchItem => ({
      id: `doc-${doc.slug}`,
      title: doc.title,
      description: doc.description,
      content: `${doc.title} ${doc.description} ${doc.content.slice(0, 500)}`.toLowerCase(),
      type: 'doc',
      category: doc.category,
      url: doc.slug === 'glossary' ? '/glossary' : `/docs/${doc.slug}`,
      tags: [doc.category, 'documentation'],
    })),
    ...articles.map((article): SearchItem => ({
      id: `article-${article.slug}`,
      title: article.title,
      description: article.description,
      content: `${article.title} ${article.description} ${article.content.slice(0, 500)}`.toLowerCase(),
      type: 'article',
      category: article.category,
      url: `/articles/${article.slug}`,
      tags: article.tags || [article.category],
    })),
    ...faqItems.map((faq, index): SearchItem => ({
      id: `faq-${index}`,
      title: faq.question,
      description: faq.answer.slice(0, 150) + '...',
      content: `${faq.question} ${faq.answer}`.toLowerCase(),
      type: 'faq',
      category: faq.category,
      url: `/#faq`,
      tags: ['faq', faq.category],
    })),
  ];
}

/**
 * Get search data - cached for reuse
 */
let cachedSearchData: SearchItem[] | null = null;

export function getSearchData(): SearchItem[] {
  if (!cachedSearchData) {
    cachedSearchData = generateSearchData();
  }
  return cachedSearchData;
}
