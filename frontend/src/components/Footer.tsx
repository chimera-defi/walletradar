'use client';

import Link from 'next/link';
import { Wallet, ExternalLink, Mail } from 'lucide-react';
import { Github, Twitter } from './BrandIcons';
import { trackOutboundLink } from '@/lib/analytics';
import { aboutBrandLabel, appendUtm, brand } from '@/lib/brand';

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex max-lg:min-h-11 items-center space-x-2 mb-4">
              <Wallet className="h-6 w-6 text-sky-700 dark:text-sky-400" />
              <span className="font-bold text-lg text-foreground">{brand.displayName}</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Developer-focused crypto wallet research and comparison.
            </p>
          </div>

          {/* Comparisons */}
          <div>
            <h2 className="font-semibold mb-3 text-foreground">Comparisons</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/docs/software-wallets" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Software Wallets
                </Link>
              </li>
              <li>
                <Link href="/docs/hardware-wallets" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Hardware Wallets
                </Link>
              </li>
              <li>
                <Link href="/docs/crypto-cards" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Crypto Cards
                </Link>
              </li>
              <li>
                <Link href="/docs/ramps" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Ramps
                </Link>
              </li>
              <li>
                <Link href="/docs/qr-payments" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  QR Payments
                </Link>
              </li>
              <li>
                <Link href="/docs/perp-dexes" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Perp DEXes
                </Link>
              </li>
              <li>
                <Link href="/docs/lending" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Lending
                </Link>
              </li>
              <li>
                <Link href="/docs/prediction-markets" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Prediction Markets
                </Link>
              </li>
              <li>
                <Link href="/docs/launchpads" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Launchpads
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h2 className="font-semibold mb-3 text-foreground">Resources</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/docs/readme" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/docs/about" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  {aboutBrandLabel()}
                </Link>
              </li>
              <li>
                <Link href="/docs/data-sources" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Data Sources
                </Link>
              </li>
              <li>
                <Link href="/docs/contributing" className="text-muted-foreground hover:text-sky-400 transition-colors">
                  Contributing
                </Link>
              </li>
              <li>
                <a
                  href={appendUtm('https://walletbeat.fyi')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackOutboundLink('https://walletbeat.fyi', 'WalletBeat')}
                  className="text-muted-foreground hover:text-sky-400 transition-colors inline-flex items-center gap-1"
                >
                  WalletBeat <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* External */}
          <div>
            <h2 className="font-semibold mb-3 text-foreground">External</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={appendUtm('https://ethereum.org/en/wallets/find-wallet/')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackOutboundLink('https://ethereum.org/en/wallets/find-wallet/', 'Ethereum.org Wallets')}
                  className="text-muted-foreground hover:text-sky-400 transition-colors inline-flex items-center gap-1"
                >
                  Ethereum.org Wallets <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={appendUtm('https://chainlist.org')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackOutboundLink('https://chainlist.org', 'ChainList')}
                  className="text-muted-foreground hover:text-sky-400 transition-colors inline-flex items-center gap-1"
                >
                  ChainList <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${brand.contactEmail}`}
                  className="text-muted-foreground hover:text-sky-400 transition-colors inline-flex items-center gap-1"
                >
                  Contact Us <Mail className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground mb-4">
            Data from GitHub API, WalletBeat, DefiLlama, PerpDexList and vendor pages.
          </p>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="text-sm text-muted-foreground">
              <p><strong className="text-muted-foreground">Source available:</strong> <a href={appendUtm(brand.githubUrl)} target="_blank" rel="noopener noreferrer" onClick={() => trackOutboundLink(brand.githubUrl, 'View on GitHub')} className="max-lg:inline-flex max-lg:min-h-11 max-lg:items-center text-sky-700 dark:text-sky-400 hover:text-sky-300 transition-colors">View on GitHub</a></p>
              <p><strong className="text-muted-foreground">Found an issue?</strong> <a href={appendUtm(brand.issuesUrl)} target="_blank" rel="noopener noreferrer" onClick={() => trackOutboundLink(brand.issuesUrl, 'Report on GitHub Issues')} className="max-lg:inline-flex max-lg:min-h-11 max-lg:items-center text-sky-700 dark:text-sky-400 hover:text-sky-300 transition-colors">Report on GitHub Issues</a></p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={`mailto:${brand.contactEmail}`}
                className="flex max-lg:min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-sky-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                Contact Us
              </a>
              <a
                href={appendUtm(brand.twitterUrl)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackOutboundLink(brand.twitterUrl, 'Twitter')}
                className="flex max-lg:min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-sky-400 transition-colors"
              >
                <Twitter className="h-4 w-4" />
                Twitter
              </a>
              <a
                href={appendUtm(brand.githubUrl)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackOutboundLink(brand.githubUrl, 'Source Code')}
                className="flex max-lg:min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-sky-400 transition-colors"
              >
                <Github className="h-4 w-4" />
                Source Code
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
