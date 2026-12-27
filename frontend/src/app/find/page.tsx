import type { Metadata } from 'next';
import { parseHardwareWallets, parseSoftwareWallets } from '@/lib/wallet-data';
import { brand, withBrand } from '@/lib/brand';
import { generateBreadcrumbSchema, serializeJsonLd } from '@/lib/seo';
import { WalletPicker } from './WalletPicker';

const pageTitle = 'Find My Wallet';
const pageDescription = 'Answer a few questions to filter software and hardware wallets by platform, connectivity, priorities and budget.';
const pageUrl = `${brand.baseUrl}/find/`;
const ogImageUrl = `${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: ['find my wallet', 'wallet picker', 'best crypto wallet', 'hardware wallet', 'software wallet', 'wallet comparison'],
  openGraph: {
    title: withBrand(pageTitle),
    description: pageDescription,
    url: pageUrl,
    type: 'website',
    images: [{ url: ogImageUrl, width: 1200, height: 630, alt: `${pageTitle} - ${brand.displayName}` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: withBrand(pageTitle),
    description: pageDescription,
    creator: brand.twitterHandle,
    site: brand.twitterHandle,
    images: [ogImageUrl],
  },
  alternates: { canonical: pageUrl },
};

export default function FindPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { label: 'Home', href: '/' },
    { label: pageTitle, href: '/find' },
  ], brand.baseUrl);

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-foreground">Find My Wallet</h1>
        <p className="text-muted-foreground">Answer a few questions to see matching wallets.</p>
      </div>
      <WalletPicker softwareWallets={parseSoftwareWallets()} hardwareWallets={parseHardwareWallets()} />
    </div>
  );
}
