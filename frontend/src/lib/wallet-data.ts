import { parseCashbackMax } from '@/lib/card-economics';
import fs from 'fs';
import path from 'path';
import type { CardAttributes, CryptoCard, HardwareWallet, JurisdictionStatus, QRPayment, Ramp, SoftwareWallet, SourcedAttribute, WalletAttributes, WalletData } from '@/types/wallets';
import scoring from '@/lib/scoring';
import cardLifecycle from '@/lib/card-lifecycle';
import { rowByHeader } from '@/lib/table-parse';

const {
  computeSoftwareScore,
  computeHardwareScore,
  computeCardScore,
  computeRampScore,
  assignRecommendationBands,
  parsePartialLevel: parsePartial,
  parseBooleanCell: parseBoolean,
} = scoring;

const parseCardStatus = (cell: string): 'active' | 'verify' | 'launching' | 'inactive' => scoring.parseCardStatus(cell);

const CONTENT_DIR = path.join(process.cwd(), '..');
const TABLES_DIR = path.join(CONTENT_DIR, 'data', 'tables');
const MERCHANT_PRICING_PATH = path.join(CONTENT_DIR, 'data', 'merchant_pricing.json');

const ownValue = <T>(obj: Record<string, T> | null | undefined, key: string): T | undefined =>
  obj && Object.hasOwn(obj, key) ? obj[key] : undefined;

function loadMerchantPricing(): Record<string, { last_checked?: string }> {
  try {
    if (!fs.existsSync(MERCHANT_PRICING_PATH)) return {};
    const raw = fs.readFileSync(MERCHANT_PRICING_PATH, 'utf-8');
    return JSON.parse(raw) as Record<string, { last_checked?: string }>;
  } catch {
    return {};
  }
}

function parseStatus(cell: string): 'active' | 'slow' | 'inactive' | 'private' {
  const lower = cell.toLowerCase();
  // Check "inactive" first so it is not misclassified by "active" substring matching.
  if (cell.includes('❌') || /\binactive\b/.test(lower)) return 'inactive';
  if (cell.includes('🔒') || /\bprivate\b/.test(lower)) return 'private';
  if (cell.includes('⚠️') || /\bslow\b/.test(lower)) return 'slow';
  if (cell.includes('✅') || /\bactive\b/.test(lower)) return 'active';
  return 'private';
}

function parseClosedPartialFull(cell: string): 'full' | 'partial' | 'closed' {
  const status = parsePartial(cell);
  if (status === 'full') return 'full';
  if (status === 'partial') return 'partial';
  return 'closed';
}

function parseDevices(cell: string): { mobile: boolean; browser: boolean; desktop: boolean; web: boolean } {
  return {
    mobile: cell.includes('📱'),
    browser: cell.includes('🌐'),
    desktop: cell.includes('💻'),
    web: cell.includes('🔗'),
  };
}

export function extractGitHubUrl(cell: string): string | null {
  const match = cell.match(/\[([^\]]+)\]\(([^)]+)\)/);
  if (!match) return null;
  try {
    const url = new URL(match[2].trim());
    // The result is rendered as a raw href, so a substring check is not enough:
    // require an https URL actually hosted on github.com.
    return url.protocol === 'https:' && url.hostname === 'github.com' ? match[2].trim() : null;
  } catch {
    return null;
  }
}

function parseReleasesPerMonth(cell: string): number | null {
  const match = cell.match(/~?(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

function parseSupportedChains(cell: string): import('@/types/wallets').SupportedChains {
  const raw = cell.trim();
  const hasImg = (name: string) => raw.includes(`/${name}.`) || raw.includes(`${name}.svg`) || raw.includes(`${name}.png`);
  return {
    evm: hasImg('eth'),
    bitcoin: hasImg('btc'),
    solana: hasImg('sol'),
    move: hasImg('move') || hasImg('sui') || hasImg('aptos'),
    cosmos: hasImg('cosmos'),
    polkadot: hasImg('polkadot'),
    starknet: hasImg('starknet'),
    other: raw.includes('+') || ['ton', 'xrp', 'tron', 'cardano', 'kadena', 'tezos'].some(hasImg),
    raw,
  };
}

function parseLicense(cell: string): { status: 'open' | 'partial' | 'closed'; type: string } {
  const status = parsePartial(cell);
  const typeMatch = cell.match(
    /(MIT|GPL-3|Apache|MPL-2|Prop|Src-Avail)/i
  );
  return {
    status: status === 'full' ? 'open' : status === 'partial' ? 'partial' : 'closed',
    type: typeMatch ? typeMatch[1] : 'Unknown',
  };
}

function parseAudits(cell: string): 'recent' | 'old' | 'bounty' | 'none' {
  if (cell.includes('✅')) return 'recent';
  if (cell.includes('🐛') || cell.toLowerCase().includes('h1') || cell.toLowerCase().includes('bug bounty')) return 'bounty';
  if (cell.includes('⚠️')) return 'old';
  return 'none';
}

function parseApiOpenness(cell: string): import('@/types/wallets').ApiOpenness {
  if (cell.includes('✅') || cell.toLowerCase().includes('open') || cell.toLowerCase().includes('none')) return 'open';
  if (cell.includes('🌐') || cell.toLowerCase().includes('public')) return 'public';
  if (cell.includes('⚠️') || cell.toLowerCase().includes('partial') || cell.toLowerCase().includes('limited') || 
      cell.toLowerCase().includes('infura') || cell.toLowerCase().includes('alchemy') || cell.toLowerCase().includes('browser') ||
      cell.toLowerCase().includes('waku') || cell.toLowerCase().includes('dex')) return 'partial';
  return 'closed';
}

function parseFunding(cell: string): { status: 'sustainable' | 'vc' | 'risky'; source: string } {
  let status: 'sustainable' | 'vc' | 'risky' = 'risky';
  if (cell.includes('🟢')) status = 'sustainable';
  else if (cell.includes('🟡')) status = 'vc';

  const sourceMatch = cell.match(/(?:🟢|🟡|🔴)\s*([^|]+)/);
  return {
    status,
    source: sourceMatch ? sourceMatch[1].trim() : 'Unknown',
  };
}

function parseAccountTypes(cell: string): string[] {
  const types: string[] = [];
  if (cell.includes('EOA')) types.push('EOA');
  if (cell.includes('Safe')) types.push('Safe');
  if (cell.includes('4337')) types.push('EIP-4337');
  if (cell.includes('7702')) types.push('EIP-7702');
  return types.length > 0 ? types : ['EOA'];
}

function parseEnsNaming(cell: string): 'full' | 'basic' | 'import' | 'none' {
  if (cell.includes('Full')) return 'full';
  if (cell.includes('Basic')) return 'basic';
  if (cell.includes('Import')) return 'import';
  return 'none';
}

function parsePrice(cell: string): { value: number | null; euro: number | null; text: string } {
  const normalized = cell.replace(/[~*]/g, '').trim();
  const matches = Array.from(normalized.matchAll(/\$(\d+)(?:\s*-\s*\$?(\d+))?/g))
    .flatMap(m => [m[1], m[2]].filter(Boolean).map(v => parseInt(v, 10)));
  const match = matches[0];
  const value = matches.length === 0
    ? null
    : matches.length === 1
      ? match
      : Math.round((Math.min(...matches) + Math.max(...matches)) / 2);
  const euro = value === null ? normalized.match(/€(\d+(?:\.\d+)?)/) : null;
  return {
    value,
    euro: euro ? parseFloat(euro[1]) : null,
    text: normalized,
  };
}

function parseConnectivity(cell: string): string[] {
  const options: string[] = [];
  if (cell.includes('USB-C')) options.push('USB-C');
  else if (cell.includes('USB')) options.push('USB');
  if (cell.includes('BT') || cell.includes('Bluetooth')) options.push('Bluetooth');
  if (cell.includes('QR')) options.push('QR');
  if (cell.includes('NFC')) options.push('NFC');
  if (cell.includes('MicroSD')) options.push('MicroSD');
  if (cell.includes('WiFi')) options.push('WiFi');
  return options;
}

function parseCardType(cell: string): 'credit' | 'debit' | 'prepaid' | 'business' {
  const lower = cell.toLowerCase();
  if (lower.includes('credit')) return 'credit';
  if (lower.includes('prepaid')) return 'prepaid';
  if (lower.includes('business')) return 'business';
  return 'debit';
}

function parseCustodyType(cell: string): import('@/types/wallets').CustodyType {
  if (cell.includes('🔐') || cell.toLowerCase().includes('self')) return 'self';
  if (cell.includes('🏦') || cell.toLowerCase().includes('exch')) return 'exchange';
  return 'cefi';
}

function parseBusinessSupport(cell: string): 'yes' | 'no' | 'verify' {
  if (cell.includes('✅')) return 'yes';
  if (cell.includes('⚠️')) return 'verify';
  return 'no';
}

function parseRegion(cell: string): { region: string; code: string; codes: string[] } {
  const regionMap: Record<string, string> = {
    '🇺🇸': 'US',
    '🇪🇺': 'EU',
    '🇬🇧': 'UK',
    '🇨🇦': 'CA',
    '🇦🇺': 'AU',
    '🌍': 'Global',
  };

  const codes: string[] = [];
  for (const [flag, regionCode] of Object.entries(regionMap)) {
    if (cell.includes(flag)) codes.push(regionCode);
  }
  const code = codes[0] ?? 'Unknown';

  return {
    region: cell.replace(/[\u{1F1E6}-\u{1F1FF}\u{1F30D}]/gu, '').trim(),
    code,
    codes,
  };
}

export function parseMarkdownTable(content: string): string[][] {
  const lines = content.split('\n');
  const headerIndex = lines.findIndex((line, index) => (
    line.startsWith('|') &&
    index + 1 < lines.length &&
    /^\|[\s-:|]+\|$/.test(lines[index + 1].trim())
  ));

  if (headerIndex === -1) return [];

  const rows: string[][] = [];
  rows.push(
    lines[headerIndex]
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim())
  );

  for (let i = headerIndex + 2; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.startsWith('|')) break;
    if (/^\|[\s-:|]+\|$/.test(line.trim())) continue;
    rows.push(
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim())
    );
  }

  return rows;
}

function loadTableDataRows(fileName: string, notFoundLabel: string): Record<string, string>[] {
  const filePath = path.join(TABLES_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    console.error(`${notFoundLabel} file not found:`, filePath);
    return [];
  }
  const [header = [], ...rows] = parseMarkdownTable(fs.readFileSync(filePath, 'utf-8'));
  return rows.map((cells) => rowByHeader(header, cells));
}

function parseLinkedName(cell: string | undefined): { name: string; url: string | null } {
  const linkMatch = cell?.match(/\[(?:\*\*)?([^*]+)(?:\*\*)?\]\(([^)]+)\)/);
  const nameMatch = cell?.match(/\*\*([^*]+)\*\*/);
  if (linkMatch) return { name: linkMatch[1].trim(), url: linkMatch[2].trim() };
  if (nameMatch) return { name: nameMatch[1].trim(), url: null };
  return { name: cell?.trim() || 'Unknown', url: null };
}

interface RawAttributeEntry {
  value: string;
  source_url: string;
  evidence_url?: string;
  retrieved: string;
  source_kind: string;
}
type RawAttributeSection = Record<string, Record<string, RawAttributeEntry>>;

let attributesCache: { software_wallets: RawAttributeSection; crypto_cards: RawAttributeSection } | null = null;

// Sidecar attributes (data/attributes.json): sourced, unscored. Joined by table row name.
function loadAttributes() {
  if (attributesCache) return attributesCache;
  attributesCache = { software_wallets: {}, crypto_cards: {} };
  const filePath = path.join(CONTENT_DIR, 'data', 'attributes.json');
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    attributesCache = {
      software_wallets: raw.software_wallets || {},
      crypto_cards: raw.crypto_cards || {},
    };
  } catch {
    // Missing sidecar is fine: every attribute renders as "not evaluated".
  }
  return attributesCache;
}

function toSourced(entry: RawAttributeEntry | undefined): SourcedAttribute | undefined {
  if (!entry) return undefined;
  return {
    value: entry.value,
    sourceUrl: entry.source_url,
    evidenceUrl: entry.evidence_url,
    retrieved: entry.retrieved,
    sourceKind: entry.source_kind,
  };
}

function walletAttributesFor(name: string): WalletAttributes | undefined {
  const row = ownValue(loadAttributes().software_wallets, name);
  if (!row) return undefined;
  return {
    bugBounty: toSourced(row.bug_bounty),
    reproducibleBuild: toSourced(row.reproducible_build),
    chainVerification: toSourced(row.chain_verification),
  };
}

// Per-card last primary-source check (data/card-verification.json), joined by table row name.
let cardVerificationCache: Record<string, { last_verified: string | null }> | null = null;
function cardLastVerified(name: string): string | null {
  if (!cardVerificationCache) {
    cardVerificationCache = {};
    try {
      const raw = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'data', 'card-verification.json'), 'utf-8'));
      cardVerificationCache = raw.cards || {};
    } catch {
      // Missing file: every card renders as "not verified".
    }
  }
  return ownValue(cardVerificationCache, name)?.last_verified ?? null;
}

function cardAttributesFor(name: string): CardAttributes | undefined {
  const row = ownValue(loadAttributes().crypto_cards, name);
  if (!row) return undefined;
  return {
    cardNetwork: toSourced(row.card_network),
    kycRequirement: toSourced(row.kyc_requirement),
  };
}

/** Attribute keys that do not match any table row name (used by the smoke test). */
export function getUnmatchedAttributeKeys(): string[] {
  const attrs = loadAttributes();
  const softwareNames = new Set(parseSoftwareWallets().map((w) => w.name));
  const cardNames = new Set(parseCryptoCards().map((c) => c.name));
  return [
    ...Object.keys(attrs.software_wallets).filter((k) => !softwareNames.has(k)).map((k) => `software_wallets/${k}`),
    ...Object.keys(attrs.crypto_cards).filter((k) => !cardNames.has(k)).map((k) => `crypto_cards/${k}`),
  ];
}

function finalizeProducts<T extends { name: string; score: number; id: string; recommendation: string }, S>(
  parsed: { item: T; scoreInfo: S }[],
  kind: string,
): T[] {
  const filtered = parsed.filter(({ item }) => item.name !== 'Unknown' && item.score > 0 && item.id !== '');
  const { recommendations } = assignRecommendationBands(kind, filtered.map(({ scoreInfo }) => scoreInfo));
  return filtered.map(({ item }, index) => ({
    ...item,
    recommendation: recommendations[index] || item.recommendation,
  } as T));
}

export function parseSoftwareWallets(): SoftwareWallet[] {
  const dataRows = loadTableDataRows('SOFTWARE_WALLETS.md', 'Software wallet');

  const parsed = dataRows.map(row => {
    const { name } = parseLinkedName(row['Wallet']);

    const license = parseLicense(row['License'] || '');
    const funding = parseFunding(row['Funding'] || '');
    const scoreInfo = computeSoftwareScore(row);

    const wallet: SoftwareWallet = {
      id: cardLifecycle.slug(name),
      name,
      partialData: /\(partial data\)/i.test(row['Wallet'] || '') || undefined,
      attributes: walletAttributesFor(name),
      score: scoreInfo.score,
      methodologyVersion: scoreInfo.methodologyVersion,
      scoreBreakdown: scoreInfo.breakdown,
      core: parsePartial(row['Core'] || '') as 'full' | 'partial' | 'none',
      releasesPerMonth: parseReleasesPerMonth(row['Rel/Mo'] || ''),
      rpc: parsePartial(row['RPC'] || '') as 'full' | 'partial' | 'none',
      github: extractGitHubUrl(row['GitHub'] || ''),
      active: parseStatus(row['Active'] || ''),
      chains: parseSupportedChains(row['Chains'] || ''),
      devices: parseDevices(row['Devices'] || ''),
      testnets: parseBoolean(row['Testnets'] || ''),
      license: license.status,
      licenseType: license.type,
      apiOpenness: parseApiOpenness(row['API'] || ''),
      audits: parseAudits(row['Audits'] || ''),
      funding: funding.status,
      fundingSource: funding.source,
      txSimulation: parseBoolean(row['Tx Sim'] || ''),
      scamAlerts: parsePartial(row['Scam'] || '') as 'full' | 'partial' | 'none',
      accountTypes: parseAccountTypes(row['Account'] || ''),
      ensNaming: parseEnsNaming(row['ENS/Naming'] || ''),
      hardwareSupport: parseBoolean(row['HW'] || ''),
      bestFor: row['Best For']?.replace(/[~*]/g, '').trim() || '',
      recommendation: scoreInfo.recommendation,
      type: 'software' as const,
      tableCells: row,
    };
    return { item: wallet, scoreInfo };
  });

  return finalizeProducts(parsed, 'software');
}

export function parseHardwareWallets(): HardwareWallet[] {
  const pricing = loadMerchantPricing();

  const dataRows = loadTableDataRows('HARDWARE_WALLETS.md', 'Hardware wallet');

  const parsed = dataRows.map(row => {
    const { name, url } = parseLinkedName(row['Wallet']);

    const price = parsePrice(row['Price'] || '');
    const priceLastChecked = ownValue(pricing, name)?.last_checked ?? null;
    const foundedYear = parseInt(row['Founded'] || '', 10);
    const funding = parseFunding(row['Funding'] || '');
    const scoreInfo = computeHardwareScore(row);

    const wallet: HardwareWallet = {
      id: cardLifecycle.slug(name),
      name,
      partialData: /\(partial data\)/i.test(row['Wallet'] || '') || undefined,
      score: scoreInfo.score,
      methodologyVersion: scoreInfo.methodologyVersion,
      scoreBreakdown: scoreInfo.breakdown,
      github: extractGitHubUrl(row['GitHub'] || ''),
      airGap: parseBoolean(row['Air-Gap'] || ''),
      openSource: parseClosedPartialFull(row['Open Source'] || ''),
      secureElement: parseBoolean(row['Secure Elem'] || ''),
      secureElementType: row['Secure Elem']?.includes('✅') ? row['Secure Elem'].replace(/✅\s*/, '').trim() || null : null,
      display: row['Display']?.trim() || 'Unknown',
      price: price.value,
      priceEur: price.euro,
      priceText: price.text,
      priceLastChecked,
      connectivity: parseConnectivity(row['Conn'] || ''),
      active: parseStatus(row['Activity'] || ''),
      foundedYear: Number.isFinite(foundedYear) ? foundedYear : null,
      funding: funding.status,
      fundingSource: funding.source,
      recommendation: scoreInfo.recommendation as 'recommended' | 'situational' | 'avoid',
      url,
      type: 'hardware' as const,
    };
    return { item: wallet, scoreInfo };
  });

  return finalizeProducts(parsed, 'hardware');
}

// Card lifecycle and estimator blocks (data/card-lifecycle.json), shared with scripts/sync_table_scores.js.
type CardLifecycleData = { aliases?: Record<string, string>; lifecycle?: Record<string, unknown>; estimateBlocks?: Record<string, string> };
let cardLifecycleCache: CardLifecycleData | null = null;
function loadCardLifecycle(): CardLifecycleData {
  if (!cardLifecycleCache) {
    // No catch: a missing or invalid file must fail the build, not silently drop the closure guard.
    cardLifecycleCache = cardLifecycle.validateLifecycle(JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'data', 'card-lifecycle.json'), 'utf-8')));
  }
  return cardLifecycleCache as CardLifecycleData;
}

// Explicit per-card jurisdiction status (data/card-jurisdictions.json). Missing statuses are unknown, never eligible.
type CardJurisdictionsData = { cards?: Record<string, { US?: JurisdictionStatus }> };
let cardJurisdictionsCache: CardJurisdictionsData | null = null;
function loadCardJurisdictions(): CardJurisdictionsData {
  if (!cardJurisdictionsCache) {
    let loaded: CardJurisdictionsData = {};
    try {
      loaded = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'data', 'card-jurisdictions.json'), 'utf-8'));
    } catch {
      loaded = {};
    }
    cardJurisdictionsCache = loaded;
  }
  return cardJurisdictionsCache;
}

function usAvailabilityFor(id: string, name: string): JurisdictionStatus {
  const entries = loadCardJurisdictions().cards ?? {};
  const status = (ownValue(entries, id) ?? ownValue(entries, name))?.US;
  return status === 'supported' || status === 'excluded' || status === 'paused' ? status : 'unknown';
}

/** `asOf` is explicit so tests can pin the clock; CARD_AS_OF overrides the build time. */
export function parseCryptoCards(asOf: Date = process.env.CARD_AS_OF ? new Date(process.env.CARD_AS_OF) : new Date()): CryptoCard[] {
  const dataRows = loadTableDataRows('CRYPTO_CARDS.md', 'Crypto card');

  const lifecycleData = loadCardLifecycle();
  const parsed = dataRows.map(rawRow => {
    const prepared = cardLifecycle.prepareCardRow(rawRow, asOf, lifecycleData);
    const row = prepared.row;
    const { name, url: cardUrl } = parseLinkedName(row['Card']);
    const scoreInfo = computeCardScore(row);
    scoreInfo.signals = { ...scoreInfo.signals, ...prepared.signals };

    const cardId = cardLifecycle.slug(name);
    const usAvailability = usAvailabilityFor(cardId, name);
    const region = parseRegion(row['Region'] || '');
    const regionCodes = usAvailability === 'supported'
      ? (region.codes.includes('US') ? region.codes : [...region.codes, 'US'])
      : region.codes.filter(code => code !== 'US');

    const card: CryptoCard = {
      id: cardId,
      name,
      attributes: cardAttributesFor(name),
      score: scoreInfo.score,
      methodologyVersion: scoreInfo.methodologyVersion,
      scoreBreakdown: scoreInfo.breakdown,
      cardType: parseCardType(row['Type'] || ''),
      custody: parseCustodyType(row['Custody'] || ''),
      businessSupport: parseBusinessSupport(row['Biz'] || ''),
      region: region.region,
      regionCode: regionCodes[0] ?? 'Unknown',
      regionCodes,
      usAvailability,
      lastVerified: cardLastVerified(name),
      cashBack: row['Cash Back']?.trim() || 'TBD',
      cashBackMax: parseCashbackMax(row['Cash Back'] || ''),
      annualFee: row['Annual Fee']?.trim() || 'TBD',
      fxFee: row['FX Fee']?.trim() || 'TBD',
      rewards: row['Rewards']?.trim() || 'None',
      provider: name,
      providerUrl: cardUrl,
      status: parseCardStatus(row['Status'] || ''),
      bestFor: row['Best For']?.replace(/~~/g, '').trim() || '',
      recommendation: scoreInfo.recommendation as 'recommended' | 'situational' | 'avoid',
      type: 'card' as const,
      tableCells: row,
    };
    if (prepared.lifecycle) {
      card.applicationStatus = prepared.lifecycle.closedSignup ? 'closed' : 'open';
      card.lifecycleLabel = prepared.lifecycle.label ?? undefined;
      card.lifecycleNote = prepared.lifecycle.note ?? undefined;
      card.noticeLabel = prepared.lifecycle.noticeLabel ?? undefined;
      card.noticeUrl = prepared.lifecycle.noticeUrl ?? undefined;
      card.windDownEndsAt = prepared.lifecycle.windDownEndsAt ?? undefined;
    }
    const blocks = lifecycleData.estimateBlocks || {};
    const block = Object.hasOwn(blocks, card.id) ? blocks[card.id] : undefined;
    if (block) card.estimateBlock = block;
    return { item: card, scoreInfo };
  });

  return finalizeProducts(parsed, 'cards');
}

function parseRampType(cell: string): 'both' | 'on-ramp' | 'off-ramp' {
  const lower = cell.toLowerCase();
  if (lower.includes('both')) return 'both';
  if (lower.includes('off')) return 'off-ramp';
  return 'on-ramp';
}

export function parseRamps(): Ramp[] {
  const dataRows = loadTableDataRows('RAMPS.md', 'Ramp');

  const parsed = dataRows.map(row => {
    const { name, url } = parseLinkedName(row['Provider']);

    const scoreInfo = computeRampScore(row);
    const foundedYear = parseInt(row['Founded'] || '', 10);
    const funding = parseFunding(row['Funding'] || '');

    const ramp: Ramp = {
      id: cardLifecycle.slug(name),
      name,
      score: scoreInfo.score,
      methodologyVersion: scoreInfo.methodologyVersion,
      scoreBreakdown: scoreInfo.breakdown,
      rampType: parseRampType(row['Type'] || ''),
      onRamp: parseBoolean(row['On-Ramp'] || ''),
      offRamp: parseBoolean(row['Off-Ramp'] || ''),
      coverage: row['Coverage']?.trim() || 'Unknown',
      feeModel: row['Fee Model']?.trim() || 'Unknown',
      minFee: row['Min Fee']?.trim() || 'Custom',
      devUx: row['Dev UX']?.trim() || 'Good',
      status: parseCardStatus(row['Status'] || ''),
      foundedYear: Number.isFinite(foundedYear) ? foundedYear : null,
      funding: funding.status,
      fundingSource: funding.source,
      bestFor: row['Best For']?.replace(/~~/g, '').trim() || '',
      recommendation: scoreInfo.recommendation as 'recommended' | 'situational' | 'avoid',
      url,
      type: 'ramp' as const,
    };
    return { item: ramp, scoreInfo };
  });

  return finalizeProducts(parsed, 'ramps');
}

function parseQRPaymentType(cell: string): 'in-store' | 'both' {
  const lower = cell.toLowerCase();
  if (lower.includes('both')) return 'both';
  return 'in-store';
}

export function parseQRRecommendation(cell: string): 'recommended' | 'situational' | 'avoid' {
  if (cell.includes('🟢')) return 'recommended';
  if (cell.includes('🔴')) return 'avoid';
  return 'situational';
}

export function parseQRPayments(): QRPayment[] {
  const dataRows = loadTableDataRows('QR_PAYMENTS.md', 'QR payments');

  return dataRows.map(row => {
    const { name, url } = parseLinkedName(row['Provider']);

    const scoreMatch = row['Score']?.match(/(\d+)/);
    const score = scoreMatch ? parseInt(scoreMatch[1], 10) : 0;

    return {
      id: cardLifecycle.slug(name),
      name,
      score,
      methodologyVersion: '1.0',
      scoreBreakdown: [],
      paymentType: parseQRPaymentType(row['Type'] || ''),
      qrSupport: parseBoolean(row['QR Support'] || ''),
      merchantFiat: parseBoolean(row['Merchant Fiat'] || ''),
      coverage: row['Key Regions']?.trim() || 'Unknown',
      feeModel: row['Fee Model']?.trim() || 'Unknown',
      minFee: row['Min Fee']?.trim() || 'None',
      devUx: row['Dev UX']?.trim() || 'Good',
      status: parseCardStatus(row['Status'] || ''),
      bestFor: row['Best For']?.replace(/~~/g, '').trim() || '',
      recommendation: parseQRRecommendation(row['Score'] || ''),
      url,
      type: 'qr-payment' as const,
    };
  }).filter(qr => qr.name !== 'Unknown' && qr.score > 0 && qr.id !== '');
}

type AllWalletData = {
  software: SoftwareWallet[];
  hardware: HardwareWallet[];
  cards: CryptoCard[];
  ramps: Ramp[];
  qrPayments: QRPayment[];
};

type WalletTableSummary = {
  softwareColumns: number;
  hardwareColumns: number;
  cardColumns: number;
  rampColumns: number;
  qrPaymentColumns: number;
  totalVisibleColumns: number;
};

let cachedAllWalletData: AllWalletData | null = null;
let cachedWalletTableSummary: WalletTableSummary | null = null;

function countFirstTableColumns(fileName: string): number {
  const filePath = path.join(TABLES_DIR, fileName);
  if (!fs.existsSync(filePath)) return 0;

  const content = fs.readFileSync(filePath, 'utf-8');
  for (const rawLine of content.split('\n')) {
    const line = rawLine.trim();
    if (!line.startsWith('|') || line.match(/^\|[\s-:|]+\|$/)) continue;
    return line
      .split('|')
      .slice(1, -1)
      .map((cell: string) => cell.trim())
      .filter(Boolean)
      .length;
  }

  return 0;
}

export function getAllWalletData(): AllWalletData {
  if (!cachedAllWalletData) {
    cachedAllWalletData = {
      software: parseSoftwareWallets(),
      hardware: parseHardwareWallets(),
      cards: parseCryptoCards(),
      ramps: parseRamps(),
      qrPayments: parseQRPayments(),
    };
  }

  return cachedAllWalletData;
}

export function getWalletTableSummary(): WalletTableSummary {
  if (!cachedWalletTableSummary) {
    const softwareColumns = countFirstTableColumns('SOFTWARE_WALLETS.md');
    const hardwareColumns = countFirstTableColumns('HARDWARE_WALLETS.md');
    const cardColumns = countFirstTableColumns('CRYPTO_CARDS.md');
    const rampColumns = countFirstTableColumns('RAMPS.md');
    const qrPaymentColumns = countFirstTableColumns('QR_PAYMENTS.md');

    cachedWalletTableSummary = {
      softwareColumns,
      hardwareColumns,
      cardColumns,
      rampColumns,
      qrPaymentColumns,
      totalVisibleColumns: softwareColumns + hardwareColumns + cardColumns + rampColumns + qrPaymentColumns,
    };
  }

  return cachedWalletTableSummary;
}

const WALLET_TYPES = ['software', 'hardware', 'cards', 'ramps', 'qr-payments'] as const;

export type WalletType = typeof WALLET_TYPES[number];

export function isWalletType(value: string): value is WalletType {
  return (WALLET_TYPES as readonly string[]).includes(value);
}

export function getWalletsByType(type: WalletType): WalletData[] {
  const allWallets = getAllWalletData();
  switch (type) {
    case 'software':
      return allWallets.software;
    case 'hardware':
      return allWallets.hardware;
    case 'cards':
      return allWallets.cards;
    case 'ramps':
      return allWallets.ramps;
    case 'qr-payments':
      return allWallets.qrPayments;
  }
}

export function getWalletById(type: WalletType, id: string): WalletData | null {
  const wallets = getWalletsByType(type);
  return wallets.find(wallet => wallet.id === id) ?? null;
}

interface WalletCompany {
  name: string;
  aggregatedScore: number;
  walletCount: number;
  wallets: HardwareWallet[];
}

export function getHardwareWalletCompanies(): WalletCompany[] {
  const wallets = parseHardwareWallets();
  const companies: Record<string, HardwareWallet[]> = Object.create(null);

  wallets.forEach(wallet => {
    let companyName = wallet.name.split(' ')[0];

    if (wallet.name.startsWith('BC Vault')) companyName = 'BC Vault';
    if (wallet.name.toLowerCase().includes('coldcard')) companyName = 'Coldcard';
    if (wallet.name.toLowerCase().includes('trezor')) companyName = 'Trezor';
    if (wallet.name.includes('BitBox')) companyName = 'BitBox';

    if (!companies[companyName]) {
      companies[companyName] = [];
    }
    companies[companyName].push(wallet);
  });

  return Object.entries(companies).map(([name, companyWallets]) => {
    const totalScore = companyWallets.reduce((sum, w) => sum + w.score, 0);
    const aggregatedScore = totalScore / companyWallets.length;
    
    return {
      name,
      aggregatedScore,
      walletCount: companyWallets.length,
      wallets: companyWallets
    };
  // Same tie order as scripts/sync_table_scores.js.
  }).sort((a, b) => b.aggregatedScore - a.aggregatedScore || a.name.localeCompare(b.name));
}
