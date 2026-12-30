import { TABLE_METHOD_LINKS } from './wallet-links';
import {
  softwareWalletTooltips,
  hardwareWalletTooltips,
  cryptoCardTooltips,
  rampTooltips,
  commonTooltips,
  withoutInherited,
} from './tooltip-content';

// Header to tooltip mapping for markdown tables
type TableType = 'software' | 'hardware' | 'cards' | 'ramps';
const TABLE_DETAILS_LINK: Record<TableType, string> = {
  software: '/docs/software-wallets#details',
  hardware: '/docs/hardware-wallets#details',
  cards: '/docs/crypto-cards#details',
  ramps: '/docs/ramps#details',
};
export const TOOLTIP_LINK_LABEL = 'Read details';

// null: no header help exists for this table (QR providers, perp DEXes, lenders, launchpads, venues).
export function detectTableType(title: string | undefined): TableType | null {
  if (!title) return null;
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('hardware')) return 'hardware';
  if (lowerTitle.includes('card') || lowerTitle.includes('credit') || lowerTitle.includes('debit')) return 'cards';
  if (lowerTitle.includes('ramp')) return 'ramps';
  if (lowerTitle.includes('wallet')) return 'software';
  return null;
}

export function normalizeHeaderKey(header: string): string {
  return header.toLowerCase().trim().replace(/[\s/_-]+/g, '');
}

const HEADER_TOOLTIP_MAP: Record<TableType, Record<string, string>> = withoutInherited({
  software: {
    wallet: softwareWalletTooltips.headers.wallet,
    name: softwareWalletTooltips.headers.wallet,
    core: softwareWalletTooltips.headers.core,
    relmo: softwareWalletTooltips.headers.releaseCadence,
    rpc: softwareWalletTooltips.headers.rpc,
    github: softwareWalletTooltips.headers.github,
    active: softwareWalletTooltips.headers.activity,
    platforms: softwareWalletTooltips.headers.platforms,
    plat: softwareWalletTooltips.headers.platforms,
    chains: softwareWalletTooltips.headers.chains,
    devices: softwareWalletTooltips.headers.devices,
    testnets: softwareWalletTooltips.headers.testnets,
    features: softwareWalletTooltips.headers.features,
    feat: softwareWalletTooltips.headers.features,
    license: softwareWalletTooltips.headers.license,
    lic: softwareWalletTooltips.headers.license,
    api: softwareWalletTooltips.headers.api,
    audits: softwareWalletTooltips.headers.audits,
    funding: softwareWalletTooltips.headers.funding,
    txsim: softwareWalletTooltips.headers.txSim,
    scam: softwareWalletTooltips.headers.scam,
    account: softwareWalletTooltips.headers.account,
    ensnaming: softwareWalletTooltips.headers.ensNaming,
    ens: softwareWalletTooltips.headers.ensNaming,
    hw: softwareWalletTooltips.headers.hardwareSupport,
    bestfor: softwareWalletTooltips.headers.bestFor,
    links: softwareWalletTooltips.headers.links,
    status: softwareWalletTooltips.headers.status,
  },
  hardware: {
    wallet: hardwareWalletTooltips.headers.wallet,
    name: hardwareWalletTooltips.headers.wallet,
    github: hardwareWalletTooltips.headers.github,
    airgap: hardwareWalletTooltips.headers.airGap,
    opensource: hardwareWalletTooltips.headers.openSource,
    secureelem: hardwareWalletTooltips.headers.secureElement,
    se: hardwareWalletTooltips.headers.secureElement,
    secureelement: hardwareWalletTooltips.headers.secureElement,
    display: hardwareWalletTooltips.headers.display,
    price: hardwareWalletTooltips.headers.price,
    conn: hardwareWalletTooltips.headers.connectivity,
    connectivity: hardwareWalletTooltips.headers.connectivity,
    activity: hardwareWalletTooltips.headers.activity,
    founded: hardwareWalletTooltips.headers.founded,
    funding: hardwareWalletTooltips.headers.funding,
    links: hardwareWalletTooltips.headers.links,
    status: hardwareWalletTooltips.headers.status,
  },
  cards: {
    card: cryptoCardTooltips.headers.card,
    name: cryptoCardTooltips.headers.card,
    type: cryptoCardTooltips.headers.cardType,
    cardtype: cryptoCardTooltips.headers.cardType,
    custody: cryptoCardTooltips.headers.custody,
    biz: cryptoCardTooltips.headers.business,
    business: cryptoCardTooltips.headers.business,
    region: cryptoCardTooltips.headers.region,
    cashback: cryptoCardTooltips.headers.cashback,
    rewards: cryptoCardTooltips.headers.rewards,
    annualfee: cryptoCardTooltips.headers.annualFee,
    fee: cryptoCardTooltips.headers.annualFee,
    fxfee: cryptoCardTooltips.headers.fxFee,
    status: cryptoCardTooltips.headers.status,
    bestfor: cryptoCardTooltips.headers.bestFor,
  },
  ramps: {
    provider: rampTooltips.headers.provider,
    name: rampTooltips.headers.provider,
    type: rampTooltips.headers.type,
    onramp: rampTooltips.headers.onRamp,
    offramp: rampTooltips.headers.offRamp,
    coverage: rampTooltips.headers.coverage,
    feemodel: rampTooltips.headers.feeModel,
    fees: rampTooltips.headers.feeModel,
    minfee: rampTooltips.headers.minFee,
    devux: rampTooltips.headers.devUx,
    founded: rampTooltips.headers.founded,
    funding: rampTooltips.headers.funding,
    bestfor: rampTooltips.headers.bestFor,
    links: rampTooltips.headers.links,
    status: rampTooltips.headers.status,
  },
});

const HEADER_LINK_MAP: Record<TableType, Record<string, string>> = withoutInherited({
  software: {
    score: TABLE_METHOD_LINKS.software,
    rec: TABLE_METHOD_LINKS.software,
    recommendation: TABLE_METHOD_LINKS.software,
    status: TABLE_METHOD_LINKS.software,
    audits: '/docs/software-wallets#security-audits-from-walletbeat--github',
    chains: '/docs/software-wallets#eip-support-matrix',
    devices: '/docs/software-wallets#mobile-deep-linking--integration',
    platforms: '/docs/software-wallets#mobile-deep-linking--integration',
    plat: '/docs/software-wallets#mobile-deep-linking--integration',
    account: '/docs/software-wallets#account-type-support',
    ensnaming: '/docs/software-wallets#ens--address-resolution',
    ens: '/docs/software-wallets#ens--address-resolution',
  },
  hardware: {
    score: TABLE_METHOD_LINKS.hardware,
    rec: TABLE_METHOD_LINKS.hardware,
    recommendation: TABLE_METHOD_LINKS.hardware,
    status: TABLE_METHOD_LINKS.hardware,
    airgap: '/docs/hardware-wallets#security-deep-dive',
    opensource: '/docs/hardware-wallets#security-deep-dive',
    secureelem: '/docs/hardware-wallets#security-deep-dive',
    secureelement: '/docs/hardware-wallets#security-deep-dive',
    founded: TABLE_METHOD_LINKS.hardware,
    funding: TABLE_METHOD_LINKS.hardware,
  },
  cards: {
    score: TABLE_METHOD_LINKS.cards,
    rec: TABLE_METHOD_LINKS.cards,
    recommendation: TABLE_METHOD_LINKS.cards,
    status: TABLE_METHOD_LINKS.cards,
    type: '/docs/crypto-cards#card-categories',
    cardtype: '/docs/crypto-cards#card-categories',
    custody: '/docs/crypto-cards#custody-model-taxonomy',
    cashback: '/docs/crypto-cards#rewards-comparison',
    rewards: '/docs/crypto-cards#rewards-comparison',
    annualfee: '/docs/crypto-cards#fee-analysis',
    fxfee: '/docs/crypto-cards#fee-analysis',
    fee: '/docs/crypto-cards#fee-analysis',
    region: '/docs/crypto-cards#geographic-availability',
  },
  ramps: {
    score: TABLE_METHOD_LINKS.ramps,
    rec: TABLE_METHOD_LINKS.ramps,
    recommendation: TABLE_METHOD_LINKS.ramps,
    status: TABLE_METHOD_LINKS.ramps,
    provider: '/docs/ramps#provider-specific-notes',
    type: '/docs/ramps#provider-specific-notes',
    onramp: '/docs/ramps#provider-specific-notes',
    offramp: '/docs/ramps#provider-specific-notes',
    coverage: '/docs/ramps#fee-structure-analysis',
    feemodel: '/docs/ramps#fee-structure-analysis',
    minfee: '/docs/ramps#fee-structure-analysis',
    devux: '/docs/ramps#developer-experience-dx',
    founded: TABLE_METHOD_LINKS.ramps,
    funding: TABLE_METHOD_LINKS.ramps,
  },
});

export function getHeaderTooltip(header: string, tableType: TableType | null): string | null {
  const key = normalizeHeaderKey(header);
  // Tables without their own help keep only the two notes that are true for any of them.
  if (!tableType) return key === 'chains' || key === 'bestfor' ? HEADER_TOOLTIP_MAP.software[key] : null;
  if (key.includes('score')) return commonTooltips.score;
  if (key === 'rec' || key === 'recommendation') {
    return HEADER_TOOLTIP_MAP[tableType].status ?? 'Recommendation status based on overall score';
  }
  return HEADER_TOOLTIP_MAP[tableType][key] ?? null;
}

export function getHeaderTooltipLink(header: string, tableType: TableType): string {
  const key = normalizeHeaderKey(header);
  return HEADER_LINK_MAP[tableType][key] ?? TABLE_DETAILS_LINK[tableType];
}
