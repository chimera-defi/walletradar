/**
 * Supported blockchain network categories
 * Each property indicates whether the wallet supports that chain category
 */
export interface SupportedChains {
  /** Ethereum & EVM-compatible chains (Polygon, Arbitrum, Base, Optimism, etc.) */
  evm: boolean;
  /** Bitcoin network */
  bitcoin: boolean;
  /** Solana network */
  solana: boolean;
  /** Move-based chains (Sui, Aptos) */
  move: boolean;
  /** Cosmos ecosystem (ATOM, Osmosis, Celestia, etc.) */
  cosmos: boolean;
  /** Polkadot/Substrate chains */
  polkadot: boolean;
  /** Starknet L2 */
  starknet: boolean;
  /** Other chains (TON, XRP, Tron, Cardano, etc.) */
  other: boolean;
  /** Raw chain string from markdown for display */
  raw: string;
}

/**
 * API openness level - separate from client code open source
 * Tracks backend service transparency and self-hostability
 */
export type ApiOpenness = 'open' | 'partial' | 'public' | 'closed';

export interface ScoreBreakdownEntry {
  key: string;
  label: string;
  score: number;
  max: number;
  note: string;
}

/** One sourced, unscored attribute from data/attributes.json. Missing or "unknown" means "not evaluated". */
export interface SourcedAttribute {
  value: string;
  sourceUrl: string;
  evidenceUrl?: string;
  retrieved: string;
  sourceKind: string;
}

export interface WalletAttributes {
  bugBounty?: SourcedAttribute;
  reproducibleBuild?: SourcedAttribute;
  chainVerification?: SourcedAttribute;
}

export interface CardAttributes {
  cardNetwork?: SourcedAttribute;
  kycRequirement?: SourcedAttribute;
}

export interface SoftwareWallet {
  id: string;
  name: string;
  /** Row tagged "(partial data)": only sourced fields filled, score is a lower bound. */
  partialData?: boolean;
  attributes?: WalletAttributes;
  score: number;
  methodologyVersion: string;
  scoreBreakdown: ScoreBreakdownEntry[];
  core: 'full' | 'partial' | 'none';
  releasesPerMonth: number | null;
  rpc: 'full' | 'partial' | 'none';
  github: string | null;
  active: 'active' | 'slow' | 'inactive' | 'private';
  chains: SupportedChains;
  devices: {
    mobile: boolean;
    browser: boolean;
    desktop: boolean;
    web: boolean;
  };
  testnets: boolean;
  license: 'open' | 'partial' | 'closed';
  licenseType: string;
  audits: 'recent' | 'old' | 'bounty' | 'none';
  funding: 'sustainable' | 'vc' | 'risky';
  fundingSource: string;
  txSimulation: boolean;
  scamAlerts: 'full' | 'partial' | 'none';
  accountTypes: string[];
  ensNaming: 'full' | 'basic' | 'import' | 'none';
  hardwareSupport: boolean;
  /** API/backend openness - separate from client code license */
  apiOpenness: ApiOpenness;
  bestFor: string;
  recommendation: 'recommended' | 'situational' | 'avoid' | 'not-for-dev';
  type: 'software';
  tableCells?: Record<string, string>;
}

export interface HardwareWallet {
  id: string;
  name: string;
  /** Row tagged "(partial data)": only sourced fields filled, score is a lower bound. */
  partialData?: boolean;
  score: number;
  methodologyVersion: string;
  scoreBreakdown: ScoreBreakdownEntry[];
  github: string | null;
  airGap: boolean;
  openSource: 'full' | 'partial' | 'closed';
  secureElement: boolean;
  secureElementType: string | null;
  display: string;
  /** USD price; null when unknown or when the store only sells in euros (see priceEur). */
  price: number | null;
  /** Euro price for wallets with no USD price; not used by the USD filters or sorting. */
  priceEur?: number | null;
  priceText: string;
  priceLastChecked: string | null;
  connectivity: string[];
  active: 'active' | 'slow' | 'inactive' | 'private';
  foundedYear: number | null;
  funding: 'sustainable' | 'vc' | 'risky';
  fundingSource: string;
  recommendation: 'recommended' | 'situational' | 'avoid';
  url: string | null;
  type: 'hardware';
}

/**
 * Custody type for crypto cards
 * - self: card-spend funds remain user-controlled until authorization/purchase
 * - exchange: card draws from a centralized exchange account or funding wallet
 * - cefi: card-spend funds are controlled by a fintech/card platform, partner bank,
 *   issuer, prepaid balance, or non-exchange custodian
 */
export type CustodyType = 'self' | 'exchange' | 'cefi';

export type JurisdictionStatus = 'supported' | 'excluded' | 'paused' | 'unknown';

export interface CryptoCard {
  id: string;
  name: string;
  attributes?: CardAttributes;
  score: number;
  methodologyVersion: string;
  scoreBreakdown: ScoreBreakdownEntry[];
  cardType: 'credit' | 'debit' | 'prepaid' | 'business';
  /** Card spend-path custody model: self, exchange, or cefi */
  custody: CustodyType;
  businessSupport: 'yes' | 'no' | 'verify';
  region: string;
  regionCode: string;
  /** All region codes found in the Region cell (flags), e.g. US and EU for a US/EU card */
  regionCodes: string[];
  /** Explicit US jurisdiction status from data/card-jurisdictions.json; not inferred from a flag. */
  usAvailability: JurisdictionStatus;
  /** ISO date of the last primary-source check recorded in data/card-verification.json, or null */
  lastVerified: string | null;
  cashBack: string;
  cashBackMax: number | null;
  annualFee: string;
  fxFee: string;
  rewards: string;
  provider: string;
  providerUrl: string | null;
  status: 'active' | 'verify' | 'launching' | 'inactive';
  /** Set only for cards with a lifecycle entry (data/card-lifecycle.json). 'closed' hides Apply and keeps the card out of recommendations. */
  applicationStatus?: 'open' | 'closed';
  lifecycleLabel?: string;
  lifecycleNote?: string;
  noticeLabel?: string;
  noticeUrl?: string;
  windDownEndsAt?: string;
  /** Why the generic earnings estimate must not run for this program (audit 2026-12-11). */
  estimateBlock?: string;
  bestFor: string;
  recommendation: 'recommended' | 'situational' | 'avoid';
  type: 'card';
  tableCells?: Record<string, string>;
}

export interface Ramp {
  id: string;
  name: string;
  score: number;
  methodologyVersion: string;
  scoreBreakdown: ScoreBreakdownEntry[];
  rampType: 'both' | 'on-ramp' | 'off-ramp';
  onRamp: boolean;
  offRamp: boolean;
  coverage: string;
  feeModel: string;
  minFee: string;
  devUx: string;
  status: 'active' | 'verify' | 'launching' | 'inactive';
  foundedYear: number | null;
  funding: 'sustainable' | 'vc' | 'risky';
  fundingSource: string;
  bestFor: string;
  recommendation: 'recommended' | 'situational' | 'avoid';
  url: string | null;
  type: 'ramp';
}

export interface QRPayment {
  id: string;
  name: string;
  score: number;
  methodologyVersion: string;
  scoreBreakdown: ScoreBreakdownEntry[];
  paymentType: 'in-store' | 'both';
  qrSupport: boolean;
  merchantFiat: boolean;
  coverage: string;
  feeModel: string;
  minFee: string;
  devUx: string;
  status: 'active' | 'verify' | 'launching' | 'inactive';
  bestFor: string;
  recommendation: 'recommended' | 'situational' | 'avoid';
  url: string | null;
  type: 'qr-payment';
}

export type WalletData = SoftwareWallet | HardwareWallet | CryptoCard | Ramp | QRPayment;
