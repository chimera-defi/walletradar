import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, ShieldCheck, Star, Wallet, Cpu, CreditCard, ArrowLeftRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SocialShare } from '@/components/SocialShare';
import { ScoreBreakdownBar } from '@/components/ScoreBreakdownBar';
import { AttributeList, cardAttributeViews, walletAttributeViews } from '@/components/AttributeBadges';
import { getAllWalletData, getWalletById, getWalletsByType, isWalletType, type WalletType } from '@/lib/wallet-data';
import { generateWalletKeywords, optimizeMetaDescription, generateBreadcrumbSchema, generateWalletProductSchema, serializeJsonLd } from '@/lib/seo';
import { aboutBrandLabel, brand, withBrand } from '@/lib/brand';
import { FreshnessBadge } from '@/components/FreshnessBadge';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { ProductLink } from '@/components/ProductLink';
import { SponsorSlot } from '@/components/SponsorSlot';
import { STALE_AFTER_DAYS } from '@/lib/card-freshness';
import { getCardPairs } from '@/lib/card-comparisons';
import { formatCashbackPhrase } from '@/lib/card-economics';
import { WALLET_METHOD_LINKS } from '@/lib/wallet-links';
import { buildCompareLinkHref } from '@/lib/compare-link';
import { getDiscontinuedNames, getRelatedWallets } from '@/lib/related-wallets';
import { tableDate } from '@/lib/table-date';
import { ActiveAlternatives } from '@/components/ActiveAlternatives';
import { getActiveAlternatives, isProductUnavailable } from '@/lib/alternatives';
import type { CryptoCard, HardwareWallet, QRPayment, Ramp, SoftwareWallet, WalletData } from '@/types/wallets';

const typeLabels: Record<WalletType, string> = {
  software: 'Software Wallet',
  hardware: 'Hardware Wallet',
  cards: 'Crypto Card',
  ramps: 'Crypto Ramp',
  'qr-payments': 'QR Payment Provider',
};

const typeDocs: Record<WalletType, { href: string; label: string }> = {
  software: { href: '/docs/software-wallets', label: 'Software Wallet Comparison' },
  hardware: { href: '/docs/hardware-wallets', label: 'Hardware Wallet Comparison' },
  cards: { href: '/docs/crypto-cards', label: 'Crypto Card Comparison' },
  ramps: { href: '/docs/ramps', label: 'Ramp Provider Comparison' },
  'qr-payments': { href: '/docs/qr-payments', label: 'QR Payment Provider Comparison' },
};

const typeTableSlugs: Record<WalletType, string> = {
  software: 'software-wallets',
  hardware: 'hardware-wallets',
  cards: 'crypto-cards',
  ramps: 'ramps',
  'qr-payments': 'qr-payments',
};

const typeIcons: Record<WalletType, React.JSX.Element> = {
  software: <Wallet className="h-5 w-5" />,
  hardware: <Cpu className="h-5 w-5" />,
  cards: <CreditCard className="h-5 w-5" />,
  ramps: <ArrowLeftRight className="h-5 w-5" />,
  'qr-payments': <ArrowLeftRight className="h-5 w-5" />,
};

export async function generateStaticParams() {
  const { software, hardware, cards, ramps, qrPayments } = getAllWalletData();

  return [
    ...software.map(wallet => ({ type: 'software', id: wallet.id })),
    ...hardware.map(wallet => ({ type: 'hardware', id: wallet.id })),
    ...cards.map(wallet => ({ type: 'cards', id: wallet.id })),
    ...ramps.map(wallet => ({ type: 'ramps', id: wallet.id })),
    ...qrPayments.map(wallet => ({ type: 'qr-payments', id: wallet.id })),
  ];
}

function getWalletDescription(type: WalletType, wallet: WalletData): string {
  if (type === 'software') {
    const software = wallet as SoftwareWallet;
    return `${software.name} scores ${software.score}/100 for developer-focused crypto wallet usability. ${software.bestFor || 'Compare features, platform coverage, and security.'}`;
  }
  if (type === 'hardware') {
    const hardware = wallet as HardwareWallet;
    return `${hardware.name} scores ${hardware.score}/100 with ${hardware.openSource} firmware transparency and ${hardware.secureElement ? 'secure element support' : 'no secure element'}. Price: ${hardware.priceText}.`;
  }
  if (type === 'cards') {
    const card = wallet as CryptoCard;
    return `${card.name} scores ${card.score}/100 with ${formatCashbackPhrase(card.cashBack)} cashback. ${card.bestFor || 'See coverage, custody model, and business support.'}`;
  }
  if (type === 'qr-payments') {
    const qr = wallet as QRPayment;
    const paymentType = qr.paymentType === 'both' ? 'in-store and online' : 'in-store';
    return `${qr.name} scores ${qr.score}/100 for ${paymentType} QR payments. ${qr.bestFor || 'Review coverage, fees, and developer UX.'}`;
  }
  const ramp = wallet as Ramp;
  return `${ramp.name} scores ${ramp.score}/100 for ${ramp.rampType} coverage. ${ramp.bestFor || 'Review fees, coverage, and developer UX.'}`;
}

function getWalletHighlights(type: WalletType, wallet: WalletData): string[] {
  if (type === 'software') {
    const software = wallet as SoftwareWallet;
    return [
      `Score: ${software.score}/100`,
      software.bestFor ? `Best for: ${software.bestFor}` : 'Best for: Developer-focused wallet workflows',
      software.txSimulation ? 'Transaction simulation support' : 'No transaction simulation',
      software.scamAlerts !== 'none' ? 'Scam alert coverage' : 'No scam alerts',
      software.hardwareSupport ? 'Hardware wallet integration' : 'No hardware wallet support',
    ];
  }
  if (type === 'hardware') {
    const hardware = wallet as HardwareWallet;
    return [
      `Score: ${hardware.score}/100`,
      `Price: ${hardware.priceText}`,
      hardware.secureElement ? `Secure element: ${hardware.secureElementType || 'Yes'}` : 'Secure element: No',
      `Open source: ${hardware.openSource === 'full' ? 'Full' : hardware.openSource === 'partial' ? 'Partial' : 'Closed'}`,
      hardware.connectivity.length ? `Connectivity: ${hardware.connectivity.join(', ')}` : 'Connectivity details available in comparison table',
    ];
  }
  if (type === 'cards') {
    const card = wallet as CryptoCard;
    return [
      `Score: ${card.score}/100`,
      `Cashback: ${card.cashBack}`,
      `Card type: ${card.cardType}`,
      `Custody: ${card.custody}`,
      `Region: ${card.region}`,
      card.businessSupport === 'yes' ? 'Business support available' : 'Business support varies',
    ];
  }
  if (type === 'qr-payments') {
    const qr = wallet as QRPayment;
    return [
      `Score: ${qr.score}/100`,
      `Payment type: ${qr.paymentType === 'both' ? 'In-store and online' : 'In-store'}`,
      qr.qrSupport ? 'Native QR code generation and scanning' : 'No native QR support',
      qr.merchantFiat ? 'Merchant fiat settlement' : 'Crypto-only merchant settlement',
      `Coverage: ${qr.coverage}`,
      `Fee model: ${qr.feeModel}`,
      `Minimum fee: ${qr.minFee}`,
      `Developer UX: ${qr.devUx}`,
    ];
  }
  const ramp = wallet as Ramp;
  return [
    `Score: ${ramp.score}/100`,
    `Ramp type: ${ramp.rampType}`,
    `Coverage: ${ramp.coverage}`,
    `Founded: ${ramp.foundedYear ?? 'Unknown'}`,
    `Funding: ${ramp.fundingSource}`,
    `Fee model: ${ramp.feeModel}`,
    `Minimum fee: ${ramp.minFee}`,
    `Developer UX: ${ramp.devUx}`,
  ];
}

const chainLabels: Array<[keyof SoftwareWallet['chains'], string]> = [
  ['evm', 'EVM'],
  ['bitcoin', 'Bitcoin'],
  ['solana', 'Solana'],
  ['move', 'Move'],
  ['cosmos', 'Cosmos'],
  ['polkadot', 'Polkadot'],
  ['starknet', 'Starknet'],
  ['other', 'Other'],
];

const auditLabels: Record<SoftwareWallet['audits'], string> = {
  recent: 'Recent audit',
  old: 'Old audit',
  bounty: 'Bug bounty',
  none: 'None found',
};

const apiLabels: Record<SoftwareWallet['apiOpenness'], string> = {
  open: 'Open / self-hostable',
  public: 'Public',
  partial: 'Partial',
  closed: 'Closed',
};

const custodyLabels: Record<CryptoCard['custody'], string> = {
  self: 'Self-custody',
  exchange: 'Exchange account',
  cefi: 'CeFi / prepaid platform',
};

const cardStatusLabels: Record<CryptoCard['status'], string> = {
  active: 'Active',
  verify: 'Verify',
  launching: 'Launching',
  inactive: 'Inactive',
};

const cardTypeLabels: Record<CryptoCard['cardType'], string> = {
  credit: 'Credit',
  debit: 'Debit',
  prepaid: 'Prepaid',
  business: 'Business',
};

const businessLabels: Record<CryptoCard['businessSupport'], string> = {
  yes: 'Yes',
  no: 'No',
  verify: 'Verify',
};

const ensLabels: Record<SoftwareWallet['ensNaming'], string> = {
  full: 'Full',
  basic: 'Basic',
  import: 'Import only',
  none: 'None',
};

const scamLabels: Record<SoftwareWallet['scamAlerts'], string> = {
  full: 'Full',
  partial: 'Partial',
  none: 'None',
};

const activeLabels: Record<SoftwareWallet['active'], string> = {
  active: 'Active',
  slow: 'Slow',
  inactive: 'Inactive',
  private: 'Private',
};

const cellSymbols = /[✅⚠️❌❓🐛🌐🔐📋🏦🔄🔒🟢🟡🔴\uFE0F]/gu;

function cellText(cell: string): string {
  return cell
    .replace(/<img[^>]*\btitle="([^"]*)"[^>]*>/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/~~/g, '')
    .replace(/\*\*/g, '')
    .replace(cellSymbols, '')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, '')
    .replace(/[‡*†§⁂]/g, '')
    .trim();
}

function isTbd(text: string): boolean {
  return /^tbd$/i.test(text);
}

function statusFact(
  cell: string | undefined,
  labels: { yes: string; partial: string; no: string },
  fallback: string,
): string {
  if (!cell) return fallback;
  const text = cellText(cell);
  if (isTbd(text)) return 'TBD';
  if (cell.includes('✅')) return labels.yes;
  if (cell.includes('⚠')) return labels.partial;
  if (cell.includes('❌')) return labels.no;
  return text || fallback;
}

function chainsFact(cell: string | undefined, software: SoftwareWallet): string {
  if (cell) {
    const titles = Array.from(cell.matchAll(/<img[^>]*\btitle="([^"]+)"[^>]*>/g), match => match[1]);
    if (titles.length > 0) {
      const extra = /\+/.test(cell.replace(/<img[^>]*>/g, '')) ? ['other chains'] : [];
      return [...titles, ...extra].join(', ');
    }
    const text = cellText(cell);
    if (text) return text;
  }
  const chains = chainLabels.filter(([key]) => software.chains[key]).map(([, label]) => label);
  return chains.join(', ') || 'Unknown';
}

function licenseFact(cell: string | undefined, software: SoftwareWallet): string {
  if (cell) {
    const text = cellText(cell);
    if (isTbd(text)) return 'TBD';
    const detail = text === 'Prop' ? 'Proprietary' : text;
    const status = cell.includes('✅') ? 'Open' : cell.includes('⚠') ? 'Partial' : cell.includes('❌') ? 'Closed' : '';
    if (detail && status && detail.toLowerCase() !== status.toLowerCase()) return `${detail} (${status})`;
    return detail || status || 'Unknown';
  }
  const status = software.license === 'open' ? 'Open' : software.license === 'partial' ? 'Partial' : 'Closed';
  return software.licenseType === 'Unknown' ? status : `${software.licenseType} (${status})`;
}

function apiFact(cell: string | undefined, software: SoftwareWallet): string {
  if (cell) {
    const text = cellText(cell);
    if (isTbd(text)) return 'TBD';
    const status = cell.includes('✅')
      ? 'Open / self-hostable'
      : cell.includes('🌐')
        ? 'Public'
        : cell.includes('⚠')
          ? 'Partial'
          : cell.includes('❌')
            ? 'Closed'
            : '';
    if (text && text.toLowerCase() !== 'none' && status && text.toLowerCase() !== status.toLowerCase()) {
      return `${status} (${text})`;
    }
    return status || text || 'Unknown';
  }
  return apiLabels[software.apiOpenness];
}

function auditFact(cell: string | undefined, software: SoftwareWallet): string {
  if (cell) {
    const text = cellText(cell);
    if (isTbd(text)) return 'TBD';
    if (cell.includes('✅')) return text ? `Recent (${text})` : 'Recent audit';
    if (cell.includes('🐛')) return text ? `Bug bounty (${text})` : 'Bug bounty';
    if (cell.includes('⚠')) return text ? `Old / issues (${text})` : 'Old audit';
    if (cell.includes('❓')) {
      if (!text || /^none$/i.test(text)) return 'None found';
      return `None / private (${text})`;
    }
    return text || auditLabels[software.audits];
  }
  return auditLabels[software.audits];
}

function ensFact(cell: string | undefined, software: SoftwareWallet): string {
  if (cell) {
    const text = cellText(cell);
    if (isTbd(text)) return 'TBD';
    if (cell.includes('❌') && (!text || text.toLowerCase() === 'none')) return 'None';
    return text || ensLabels[software.ensNaming];
  }
  return ensLabels[software.ensNaming];
}

function fundingFact(cell: string | undefined, software: SoftwareWallet): string {
  if (cell) {
    const text = cellText(cell);
    if (isTbd(text)) return 'TBD';
    const status = cell.includes('🟢')
      ? 'Sustainable'
      : cell.includes('🟡')
        ? 'VC'
        : cell.includes('🔴')
          ? 'Risky / unknown'
          : '';
    if (!text) return status || software.fundingSource;
    if (status && !status.toLowerCase().includes(text.toLowerCase())) return `${status} (${text})`;
    return status || text;
  }
  const status = software.funding === 'sustainable' ? 'Sustainable' : software.funding === 'vc' ? 'VC' : 'Risky / unknown';
  return status.toLowerCase().includes(software.fundingSource.toLowerCase()) ? status : `${status} (${software.fundingSource})`;
}

function activityFact(cell: string | undefined, software: SoftwareWallet): string {
  if (cell) {
    const text = cellText(cell);
    if (isTbd(text)) return 'TBD';
    if (cell.includes('✅')) return 'Active';
    if (cell.includes('⚠')) return 'Slow';
    if (cell.includes('🔒')) return 'Private';
    if (cell.includes('❌')) return 'Inactive';
    return text || activeLabels[software.active];
  }
  return activeLabels[software.active];
}

function custodyFact(cell: string | undefined, card: CryptoCard): string {
  if (cell) {
    const text = cellText(cell);
    if (isTbd(text)) return 'TBD';
    if (cell.includes('🔐')) return 'Self-custody';
    if (cell.includes('📋')) return 'CeFi / prepaid platform';
    if (cell.includes('🏦') || /exch/i.test(text)) return 'Exchange account';
    if (text) return text;
  }
  return custodyLabels[card.custody];
}

function cardStatusFact(cell: string | undefined, card: CryptoCard): string {
  if (cell) {
    const text = cellText(cell);
    if (/discontinued/i.test(text)) return text;
    if (cell.includes('✅')) return 'Active';
    if (cell.includes('🔄')) return 'Launching';
    if (cell.includes('⚠')) return 'Verify';
    if (cell.includes('❌')) return text && text.toLowerCase() !== 'inactive' ? text : 'Inactive';
    if (text) return text;
  }
  return cardStatusLabels[card.status];
}

function getWalletTableFacts(type: WalletType, wallet: WalletData): Array<{ label: string; value: string }> {
  if (type === 'software') {
    const software = wallet as SoftwareWallet;
    const cells = software.tableCells ?? {};
    const devices = [
      software.devices.mobile ? 'Mobile' : null,
      software.devices.browser ? 'Browser extension' : null,
      software.devices.desktop ? 'Desktop' : null,
      software.devices.web ? 'Web' : null,
    ].filter((value): value is string => value !== null);
    const accountCell = cells['Account'] ? cellText(cells['Account']) : '';
    const releasesCell = cells['Rel/Mo'] ? cellText(cells['Rel/Mo']) : '';
    return [
      { label: 'Chains', value: chainsFact(cells['Chains'], software) },
      { label: 'Devices', value: devices.join(', ') || 'Unknown' },
      { label: 'License', value: licenseFact(cells['License'], software) },
      { label: 'API / backend', value: apiFact(cells['API'], software) },
      { label: 'Audits', value: auditFact(cells['Audits'], software) },
      { label: 'Transaction simulation', value: statusFact(cells['Tx Sim'], { yes: 'Yes', partial: 'Partial / plugin', no: 'No' }, software.txSimulation ? 'Yes' : 'No') },
      { label: 'Scam alerts', value: statusFact(cells['Scam'], { yes: 'Full', partial: 'Partial', no: 'None' }, scamLabels[software.scamAlerts]) },
      { label: 'Account types', value: isTbd(accountCell) ? 'TBD' : software.accountTypes.join(', ') },
      { label: 'ENS / naming', value: ensFact(cells['ENS/Naming'], software) },
      { label: 'Hardware wallet support', value: statusFact(cells['HW'], { yes: 'Yes', partial: 'Limited', no: 'No' }, software.hardwareSupport ? 'Yes' : 'No') },
      { label: 'Releases per month', value: releasesCell || (software.releasesPerMonth === null ? 'Unknown' : `~${software.releasesPerMonth}`) },
      { label: 'Testnets', value: statusFact(cells['Testnets'], { yes: 'Yes', partial: 'Partial', no: 'No' }, software.testnets ? 'Yes' : 'No') },
      { label: 'Funding', value: fundingFact(cells['Funding'], software) },
      { label: 'Activity', value: activityFact(cells['Active'], software) },
    ];
  }
  if (type === 'cards') {
    const card = wallet as CryptoCard;
    const cells = card.tableCells ?? {};
    const typeCell = cells['Type'] ? cellText(cells['Type']) : '';
    return [
      { label: 'Card type', value: typeCell || cardTypeLabels[card.cardType] },
      { label: 'Custody', value: custodyFact(cells['Custody'], card) },
      { label: 'Cashback', value: card.cashBack },
      { label: 'Rewards', value: card.rewards },
      { label: 'Annual fee', value: card.annualFee },
      { label: 'FX fee', value: card.fxFee },
      { label: 'Region', value: card.region },
      { label: 'Business support', value: statusFact(cells['Biz'], { yes: 'Yes', partial: 'Verify', no: 'No' }, businessLabels[card.businessSupport]) },
      { label: 'Status', value: cardStatusFact(cells['Status'], card) },
    ];
  }
  return [];
}

function getStructuredData(type: WalletType, wallet: WalletData, pageUrl: string) {
  const schemaData = {
    name: wallet.name,
    score: wallet.score,
    url: ('url' in wallet ? wallet.url : null) ?? undefined,
    github: ('github' in wallet ? wallet.github : null) ?? undefined,
    description: getWalletDescription(type, wallet),
    company: wallet.name.split(' ')[0],
  };

  if (type === 'software') {
    const software = wallet as SoftwareWallet;
    const platforms: string[] = [];
    if (software.devices.mobile) platforms.push('Mobile');
    if (software.devices.browser) platforms.push('Browser Extension');
    if (software.devices.desktop) platforms.push('Desktop');
    if (software.devices.web) platforms.push('Web');

    const features: string[] = [];
    if (software.txSimulation) features.push('Transaction Simulation');
    if (software.scamAlerts && software.scamAlerts !== 'none') features.push('Scam Detection');
    if (software.hardwareSupport) features.push('Hardware Wallet Support');
    if (software.chains && software.chains.raw) features.push(software.chains.raw);

    return generateWalletProductSchema({
      ...schemaData,
      platforms,
      features,
      releaseFrequency: software.releasesPerMonth ?? undefined,
    }, type, pageUrl);
  }

  if (type === 'hardware') {
    const hardware = wallet as HardwareWallet;
    return generateWalletProductSchema({
      ...schemaData,
      price: hardware.price ?? undefined,
      priceEur: hardware.priceEur ?? undefined,
      priceText: hardware.priceText,
      active: hardware.active,
      discontinued: getDiscontinuedNames('hardware')?.has(hardware.name.trim().toLowerCase()) ?? false,
      priceUnverified: typeof hardware.priceText === 'string' && hardware.priceText.includes('‡'),
      openSource: hardware.openSource,
      secureElement: hardware.secureElement,
      secureElementType: hardware.secureElementType ?? undefined,
      connectivity: hardware.connectivity,
    }, type, pageUrl);
  }

  return generateWalletProductSchema(schemaData, type, pageUrl);
}

function JsonLd({ id, schema }: { id: string; schema: object }) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}

export async function generateMetadata({ params: paramsPromise }: { params: Promise<{ type: WalletType; id: string }> }): Promise<Metadata> {
  const params = await paramsPromise;
  if (!isWalletType(params.type)) {
    return {
      title: 'Wallet Not Found',
      description: 'The wallet profile you requested could not be found.',
      robots: { index: false, follow: false },
    };
  }

  const wallet = getWalletById(params.type, params.id);
  if (!wallet) {
    return {
      title: 'Wallet Not Found',
      description: 'The wallet profile you requested could not be found.',
      robots: { index: false, follow: false },
    };
  }

  const pageUrl = `${brand.baseUrl}/wallets/${params.type}/${params.id}/`;
  const description = optimizeMetaDescription(getWalletDescription(params.type, wallet));
  const title = `${wallet.name} | ${typeLabels[params.type]}`;
  const ogImageUrl = `${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`;

  return {
    title,
    description,
    keywords: generateWalletKeywords(wallet.name, params.type),
    openGraph: {
      title: withBrand(title),
      description,
      url: pageUrl,
      type: 'article',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${wallet.name} overview`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: withBrand(title),
      description,
      creator: brand.twitterHandle,
      site: brand.twitterHandle,
      images: [ogImageUrl],
    },
    alternates: {
      canonical: pageUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function WalletDetailPage({ params: paramsPromise }: { params: Promise<{ type: WalletType; id: string }> }) {
  const params = await paramsPromise;
  if (!isWalletType(params.type)) {
    notFound();
  }

  const wallet = getWalletById(params.type, params.id);

  if (!wallet) {
    notFound();
  }

  const pageUrl = `${brand.baseUrl}/wallets/${params.type}/${params.id}/`;
  const description = optimizeMetaDescription(getWalletDescription(params.type, wallet));
  const highlights = getWalletHighlights(params.type, wallet);
  const tableFacts = getWalletTableFacts(params.type, wallet);
  const relatedWallets = getRelatedWallets(params.type, wallet, getWalletsByType(params.type));
  const alternatives = isProductUnavailable(wallet)
    ? getActiveAlternatives(params.type, getWalletsByType(params.type), wallet.id)
    : [];
  const compareHref = buildCompareLinkHref(params.type, [wallet.id, ...relatedWallets.map(({ item }) => item.id)]);
  const totalBreakdownMax = wallet.scoreBreakdown.reduce((sum, entry) => sum + entry.max, 0) || 1;
  const methodologyHref = WALLET_METHOD_LINKS[params.type];
  const sourceTableDate = tableDate(typeTableSlugs[params.type]);

  const breadcrumbSchema = generateBreadcrumbSchema([
    { label: 'Home', href: '/' },
    { label: 'Explore', href: '/explore' },
    { label: typeLabels[params.type], href: `/explore?tab=${params.type}` },
    { label: wallet.name, href: `/wallets/${params.type}/${params.id}` },
  ], brand.baseUrl);

  return (
    <div className="container mx-auto px-4 py-8">
      <JsonLd id="breadcrumb-schema" schema={breadcrumbSchema} />
      <JsonLd id="wallet-structured-data" schema={getStructuredData(params.type, wallet, pageUrl)} />

      <Breadcrumbs
        items={[
          { label: 'Explore', href: '/explore' },
          { label: typeLabels[params.type], href: `/explore?tab=${params.type}` },
          { label: wallet.name, href: `/wallets/${params.type}/${params.id}` },
        ]}
      />

      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mt-6">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <span className="inline-flex items-center gap-2">
              {typeIcons[params.type]}
              {typeLabels[params.type]}
            </span>
            <span aria-hidden="true">•</span>
            <span>Score {wallet.score}/100</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{wallet.name}</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">{description}</p>
          {sourceTableDate && (
            <p className="mt-2 text-xs text-muted-foreground">
              Comparison table last updated: <time dateTime={sourceTableDate}>{sourceTableDate}</time>
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 w-full sm:max-w-xs">
          <SocialShare url={pageUrl} title={wallet.name} description={description} size="large" />
          <Link
            href={`/explore?tab=${params.type}&search=${encodeURIComponent(wallet.name)}`}
            className="inline-flex items-center gap-2 border border-border px-4 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explorer
          </Link>
          <Link
            href={typeDocs[params.type].href}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            View Comparison Table
          </Link>
        </div>
      </div>

      <ActiveAlternatives type={params.type} alternatives={alternatives} />

      <section className="mt-10 grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8">
        <div>
          <div className="rounded-xl border border-border p-4 sm:p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Highlights</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {highlights.map(item => (
                <li key={item} className="flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {tableFacts.length > 0 && (
            <div className="rounded-xl border border-border p-4 sm:p-6 mb-6">
              <h2 className="text-xl font-semibold mb-2">Comparison table data</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Values from the {typeLabels[params.type].toLowerCase()} comparison table. See the full table for source links and notes.
              </p>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {tableFacts.map(fact => (
                  <div key={fact.label} className="flex flex-col gap-0.5">
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{fact.label}</dt>
                    <dd className="text-foreground">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {wallet.scoreBreakdown.length > 0 && (
            <div className="rounded-xl border border-border p-4 sm:p-6 mb-6">
              <div className="mb-4 flex items-start justify-between gap-4">
                <h2 className="text-xl font-semibold">Score Breakdown</h2>
                <Link href={methodologyHref} className="text-sm text-primary hover:underline">
                  View methodology
                </Link>
              </div>

              <p className="text-sm text-muted-foreground mb-4">
                This score is generated from weighted category rows. Higher completion in each category yields higher earned points.
              </p>

              <ScoreBreakdownBar
                breakdown={wallet.scoreBreakdown}
                showLegend
                className="mb-5"
                barClassName="h-3"
              />

              <p className="mb-2 text-xs text-muted-foreground sm:hidden">
                Swipe horizontally to view full breakdown columns.
              </p>
              <div className="overflow-x-auto" role="region" aria-label="Details table" tabIndex={0}>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-3 font-medium">Category</th>
                      <th className="py-2 px-3 font-medium">Weight</th>
                      <th className="py-2 px-3 font-medium">Earned</th>
                      <th className="py-2 pl-3 font-medium">Completion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {wallet.scoreBreakdown.map((entry) => {
                      const completionPct = entry.max > 0 ? Math.round((entry.score / entry.max) * 100) : 0;
                      const weightPct = Math.round((entry.max / totalBreakdownMax) * 100);
                      const completionClass =
                        completionPct >= 80
                          ? 'bg-green-500'
                          : completionPct >= 60
                          ? 'bg-amber-500'
                          : 'bg-red-500';

                      return (
                        <tr key={`${entry.key}-${entry.label}`} className="border-b border-border/60 align-top">
                          <td className="py-3 pr-3">
                            <div className="font-medium">{entry.label}</div>
                            {entry.note && (
                              <p className="mt-1 text-xs text-muted-foreground">{entry.note}</p>
                            )}
                          </td>
                          <td className="py-3 px-3">{entry.max} pts ({weightPct}%)</td>
                          <td className="py-3 px-3">{entry.score}/{entry.max}</td>
                          <td className="py-3 pl-3 min-w-[150px] sm:min-w-[180px]">
                            <div className="flex items-center gap-3">
                              <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                                <div
                                  className={`h-full ${completionClass}`}
                                  style={{ width: `${completionPct}%` }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground w-10 text-right">{completionPct}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <details className="mt-5 rounded-lg border border-border/70 bg-muted/20 p-4">
                <summary className="cursor-pointer text-sm font-medium">Score explained</summary>
                <div className="mt-3 space-y-3 text-sm text-muted-foreground">
                  {wallet.scoreBreakdown.map((entry) => (
                    <p key={`explain-${entry.key}-${entry.label}`}>
                      <span className="font-medium text-foreground">{entry.label}:</span>{' '}
                      {entry.note || 'Category-specific checks are applied from the methodology.'}{' '}
                      <Link href={methodologyHref} className="text-primary hover:underline">
                        Read scoring details
                      </Link>
                    </p>
                  ))}
                </div>
              </details>
            </div>
          )}

          {params.type === 'cards' && (
            <div className="rounded-xl border border-border p-4 sm:p-6 mb-6">
              <h2 className="text-xl font-semibold mb-2">Last verified</h2>
              <p className="text-sm text-muted-foreground mb-3">
                Date of the last check against the issuer&apos;s own page. Cards not rechecked for {STALE_AFTER_DAYS} days are marked stale.
              </p>
              <FreshnessBadge lastVerified={(wallet as CryptoCard).lastVerified} />
              {getCardPairs().filter(pair => pair.a.id === wallet.id || pair.b.id === wallet.id).map(pair => <p key={pair.slug} className="mt-3"><Link className="text-primary hover:underline" href={`/compare/${pair.slug}/`}>Compare {pair.a.name} vs {pair.b.name}</Link></p>)}
            </div>
          )}

          {(params.type === 'software' || params.type === 'cards') && (
            <div className="rounded-xl border border-border p-4 sm:p-6 mb-6">
              <h2 className="text-xl font-semibold mb-2">Sourced attributes</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Not part of the score. &quot;Not evaluated&quot; means we have no primary source for it yet, not that the answer is no.
              </p>
              <AttributeList
                views={
                  params.type === 'software'
                    ? walletAttributeViews((wallet as SoftwareWallet).attributes)
                    : cardAttributeViews((wallet as CryptoCard).attributes)
                }
              />
            </div>
          )}

          <div className="rounded-xl border border-border p-4 sm:p-6">
            <h2 className="text-xl font-semibold mb-4">Source & References</h2>
            <p className="text-sm text-muted-foreground mb-4">
              All scores come from {brand.displayName}&apos;s developer-focused scoring methodology. View the scoring tables, audits, and platform requirements in the comparison docs.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={typeDocs[params.type].href}
                className="inline-flex items-center gap-2 text-primary hover:underline"
              >
                {typeDocs[params.type].label}
              </Link>
              <Link href="/docs/data-sources" className="inline-flex items-center gap-2 text-primary hover:underline">
                Data Sources & Verification
              </Link>
              <Link href="/docs/about" className="inline-flex items-center gap-2 text-primary hover:underline">
                {aboutBrandLabel()}
              </Link>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-xl border border-border p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-3">Quick Links</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/explore" className="text-muted-foreground hover:text-foreground">
                  Explore all wallets
                </Link>
              </li>
              <li>
                <Link href="/docs" className="text-muted-foreground hover:text-foreground">
                  Documentation hub
                </Link>
              </li>
              {params.type === 'hardware' && (
                <li>
                  <Link href="/companies" className="text-muted-foreground hover:text-foreground">
                    Hardware wallet companies
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className="rounded-xl border border-border p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-1">Similar Score {typeLabels[params.type]}s</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Closest matches by score distance in this category.
            </p>
            <ul className="space-y-3 text-sm">
              {relatedWallets.map(({ item, delta }) => (
                <li key={item.id} className="flex items-start gap-3">
                  <Star className="h-4 w-4 text-amber-500 mt-0.5" />
                  <div>
                    <Link
                      href={`/wallets/${params.type}/${item.id}`}
                      className="font-medium hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      Score {item.score}/100 (Δ {delta})
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {compareHref && (
              <Link
                href={compareHref}
                className="mt-4 inline-flex text-sm font-medium text-primary hover:underline"
              >
                Compare side by side
              </Link>
            )}
          </div>

          {'github' in wallet && wallet.github && (
            <div className="rounded-xl border border-border p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-3">Developer Links</h2>
              <a
                href={wallet.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary hover:underline"
              >
                GitHub Repository
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}

          {'url' in wallet && wallet.url && (
            <div className="rounded-xl border border-border p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-3">Official Website</h2>
              <ProductLink
                href={wallet.url}
                place="detail"
                className="inline-flex items-center gap-2 text-primary hover:underline"
              >
                Visit {wallet.name}
                <ExternalLink className="h-4 w-4" />
              </ProductLink>
              <AffiliateDisclosure href={wallet.url} />
            </div>
          )}

          {'applicationStatus' in wallet && wallet.applicationStatus === 'closed' && (
            <div className="rounded-xl border border-border p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-3">{wallet.lifecycleLabel ?? 'New signups closed'}</h2>
              {wallet.lifecycleNote && <p className="text-sm text-muted-foreground mb-3">{wallet.lifecycleNote}</p>}
              {wallet.noticeUrl && (
                <ProductLink
                  href={wallet.noticeUrl}
                  place="detail"
                  className="inline-flex items-center gap-2 text-primary hover:underline"
                >
                  {wallet.noticeLabel ?? 'Migration notice'}
                  <ExternalLink className="h-4 w-4" />
                </ProductLink>
              )}
            </div>
          )}

          {'providerUrl' in wallet && wallet.providerUrl && !('applicationStatus' in wallet && wallet.applicationStatus === 'closed') && (
            <div className="rounded-xl border border-border p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-3">Apply or Learn More</h2>
              <ProductLink
                href={wallet.providerUrl}
                place="detail"
                className="inline-flex items-center gap-2 text-primary hover:underline"
              >
                Visit {wallet.name}
                <ExternalLink className="h-4 w-4" />
              </ProductLink>
              <AffiliateDisclosure href={wallet.providerUrl} />
            </div>
          )}
          <SponsorSlot place="detail" />
        </aside>
      </section>
    </div>
  );
}
