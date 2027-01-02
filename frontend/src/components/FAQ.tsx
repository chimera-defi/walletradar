'use client';

import { useState, useMemo } from 'react';
import { ChevronDown, Search, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { aboutBrandLabel, appendUtm, brand, brandFaqText } from '@/lib/brand';
import { generateFAQSchema, serializeJsonLd } from '@/lib/seo';

interface FAQItem {
  question: string;
  answer: string;
  category: 'basics' | 'security' | 'comparison' | 'technical';
}

const faqData: FAQItem[] = [
  // Basics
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
    question: 'What\'s the difference between a hot wallet and cold wallet?',
    answer: 'A hot wallet is connected to the internet (a browser extension or mobile app) and is convenient for daily use. A cold wallet (hardware wallet) stores keys offline, which is safer for long-term storage. Keep small amounts in a hot wallet and larger holdings in a cold wallet.',
    category: 'basics',
  },
  {
    question: 'What is a seed phrase and why is it important?',
    answer: 'A seed phrase (recovery phrase) is a 12-24 word sequence that restores your wallet if you lose access. It is the master key to all your funds. Never share it with anyone. Never enter it on any website. Store it offline in more than one secure place. Anyone with your seed phrase can steal all your assets.',
    category: 'security',
  },
  // Security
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
  // Comparison
  {
    question: brandFaqText('What is Wallet Radar?'),
    answer: brandFaqText('Wallet Radar compares crypto wallets, cards, ramps, QR payments, perp DEXes, prediction markets, lenders and token launchpads. Scores use GitHub activity, security audits, release frequency and developer experience metrics. All data is public and verifiable. A link that can earn us a commission is marked "paid link", and a paid placement is labelled "Sponsor".'),
    category: 'comparison',
  },
  {
    question: brandFaqText('Why does Wallet Radar say "Educational Research & Data Only"?'),
    answer: brandFaqText('Wallet Radar is a research site, not a broker or wallet provider. We do not run login pages, wallet connections or transaction signing. The data comes from public sources. Verify it yourself before you make a financial decision.'),
    category: 'comparison',
  },
  {
    question: 'How are wallet scores calculated?',
    answer: 'For software wallets, hardware wallets, cards and ramps, a script computes each score from the columns shown in the comparison table, with no hand-tuning afterwards. QR payment scores are older estimates. Each category has published weights for inputs such as custody, fees, platform coverage, activity, audits and developer UX. The result is a 0-100 score that anyone can reproduce.',
    category: 'comparison',
  },
  {
    question: 'What\'s the best wallet for developers?',
    answer: 'For EVM development, use Rabby as your daily wallet. It has transaction simulation, scam alerts and cross-platform coverage. Keep MetaMask for compatibility testing. For higher-assurance signing, pair your software wallet with a hardware wallet.',
    category: 'comparison',
  },
  // Technical
  {
    question: 'What is EIP-7702 and why does it matter?',
    answer: 'EIP-7702 lets a regular account (EOA) act like a smart contract wallet. That enables gas sponsorship, batched transactions and social recovery without moving to a new address.',
    category: 'technical',
  },
  {
    question: 'What\'s the difference between EOA and smart contract wallets?',
    answer: 'An EOA (Externally Owned Account) wallet is controlled by a private key: simple but limited. A smart contract wallet (like Safe) is programmable. It can add multi-sig, spending limits and social recovery. Account abstraction (ERC-4337) brings those features to more users.',
    category: 'technical',
  },
];

const categoryLabels: Record<FAQItem['category'], string> = {
  basics: 'Getting Started',
  security: 'Security',
  comparison: aboutBrandLabel(),
  technical: 'Technical',
};

const categoryColors: Record<FAQItem['category'], string> = {
  basics: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  security: 'bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30',
  comparison: 'bg-sky-500/20 text-sky-700 dark:text-sky-400 border-sky-500/30',
  technical: 'bg-violet-500/20 text-violet-700 dark:text-violet-400 border-violet-500/30',
};

function FAQAccordion({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full flex items-start gap-3 py-3 text-left group"
        aria-expanded={isOpen}
      >
        <ChevronDown
          className={cn(
            'h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5 transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
        <span className="flex-1 flex flex-wrap items-center gap-2">
          <span className={cn('px-2 py-0.5 text-xs font-medium rounded-full border', categoryColors[item.category])}>
            {categoryLabels[item.category]}
          </span>
          <span className="text-foreground font-medium group-hover:text-primary transition-colors">
            {item.question}
          </span>
        </span>
      </button>
      <div
        aria-hidden={isOpen ? undefined : true}
        className={cn(
          'grid transition-all duration-200',
          isOpen ? 'grid-rows-[1fr] pb-4' : 'grid-rows-[0fr]'
        )}
      >
        <p className="overflow-hidden text-muted-foreground max-w-prose leading-relaxed pl-8">
          {item.answer}
        </p>
      </div>
    </div>
  );
}

export function FAQ() {
  const [searchQuery, setSearchQuery] = useState('');
  const [openQuestion, setOpenQuestion] = useState<string | null>(faqData[0].question);
  const [activeCategory, setActiveCategory] = useState<FAQItem['category'] | 'all'>('all');

  const filteredFAQs = useMemo(() => {
    return faqData.filter((item) => {
      const matchesSearch =
        searchQuery === '' ||
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  const categories: (FAQItem['category'] | 'all')[] = ['all', 'basics', 'security', 'comparison', 'technical'];

  return (
    <section className="container mx-auto max-w-7xl px-4 md:px-6 pb-12 md:pb-16">
      <script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(generateFAQSchema(faqData)) }}
      />
      <div className="flex items-center gap-3 mb-6">
        <HelpCircle className="h-6 w-6 text-sky-700 dark:text-sky-400" />
        <h2 className="text-2xl font-medium text-foreground">Frequently Asked Questions</h2>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search questions..."
            aria-label="Search questions"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-card/70 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                'min-h-11 px-3 py-1.5 text-sm font-medium rounded-full border transition-colors',
                activeCategory === cat
                  ? 'bg-sky-500/20 text-sky-700 dark:text-sky-400 border-sky-500/50'
                  : 'bg-muted/50 text-muted-foreground border-border hover:border-muted-foreground/50'
              )}
            >
              {cat === 'all' ? 'All' : categoryLabels[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ List */}
      <div className="glass-card">
        {filteredFAQs.length > 0 ? (
          filteredFAQs.map((item) => (
            <FAQAccordion
              key={item.question}
              item={item}
              isOpen={openQuestion === item.question}
              onToggle={() => setOpenQuestion(openQuestion === item.question ? null : item.question)}
            />
          ))
        ) : (
          <div className="py-8 text-center text-muted-foreground">
            <p>No questions match your search.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-2 max-lg:inline-flex max-lg:min-h-11 max-lg:items-center text-sky-700 dark:text-sky-400 hover:text-sky-300 text-sm"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
        <span className="text-muted-foreground">Still have questions?</span>
        <a
          href={appendUtm(brand.issuesUrl, 'faq')}
          target="_blank"
          rel="noopener noreferrer"
          className="max-lg:inline-flex max-lg:min-h-11 max-lg:items-center text-sky-700 dark:text-sky-400 hover:text-sky-300 transition-colors"
        >
          Open an issue on GitHub
        </a>
      </div>
    </section>
  );
}
