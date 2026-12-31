/**
 * Tooltip content for table headers and cells across all wallet comparison tables.
 * Content is derived from the legend sections of the markdown files.
 */

export function withoutInherited<T>(value: T): T {
  if (typeof value !== 'object' || value === null) return value;
  if (Array.isArray(value)) return value.map(withoutInherited) as unknown as T;
  const out = Object.create(null) as Record<string, unknown>;
  for (const key of Object.keys(value as object)) {
    out[key] = withoutInherited((value as Record<string, unknown>)[key]);
  }
  return out as unknown as T;
}

// ============================================================================
// SOFTWARE WALLET TOOLTIPS
// ============================================================================

export const softwareWalletTooltips = withoutInherited({
  // Table headers
  headers: {
    compare: 'Select wallets to compare side-by-side',
    wallet: 'Wallet name and quick context',
    status: 'Recommendation status is percentile-based per table refresh: 🟢 top half, 🟡 middle quartile, 🔴 bottom quartile or inactive, ⚪ not for dev',
    core: 'Core criteria: ✅ has both mobile app + browser extension, ⚠️ partial, ❌ missing one or both',
    releaseCadence: 'Releases per month (lower = more stable; ~8 is high churn)',
    rpc: 'Custom RPC support: ✅ yes, ⚠️ limited, ❌ none',
    github: 'Link to main repository. "Private" means closed source.',
    activity: 'Activity: ✅ Active (≤30 days), ⚠️ Slow (1-4 mo), ❌ Inactive (4+ mo), 🔒 Private repo',
    platforms: 'Supported platforms: 📱 Mobile, 🌐 Browser Extension, 💻 Desktop App, 🔗 Web App',
    chains: 'Supported blockchain networks',
    devices: 'Device support: 📱 Mobile, 🌐 Browser Extension, 💻 Desktop App, 🔗 Web App, ⚡ Proxy',
    testnets: 'Testnet support: ✅ custom chains/testnets, ❌ none',
    features: 'Security features: Tx Simulation, Scam Alerts, Hardware Wallet Support',
    license: 'License type: ✅ FOSS (MIT, GPL, MPL), ⚠️ Source-available, ❌ Proprietary',
    api: 'API openness: ✅ open source + self-hostable, 🌐 public APIs, ⚠️ partial/provider, ❌ closed',
    audits: 'Security audits: ✅ recent (2023+), ⚠️ old/issues, 🐛 bug bounty, ❓ none/private',
    funding: 'Funding strength: 🟢 sustainable, 🟡 VC-dependent, 🔴 risky/unknown',
    txSim: 'Transaction simulation: ✅ built-in, ⚠️ plugin/limited, ❌ none',
    scam: 'Scam/phishing alerts: ✅ built-in, ⚠️ basic, ❌ none',
    account: 'Account types: EOA, Safe, 4337, 7702 (combinations supported)',
    ensNaming: 'ENS support: full, basic, import-only, or none',
    hardwareSupport: 'Hardware wallet support: ✅ full, ⚠️ limited, ❌ none',
    bestFor: 'Primary use case or audience',
    links: 'External links to GitHub and website',
  },

  license: {
    open: 'Open source: MIT, GPL, MPL, or similar FOSS license',
    partial: 'Source-available: Code visible but restrictive license (e.g., BUSL)',
    closed: 'Proprietary: Closed source code',
  },

  devices: {
    mobile: 'Mobile app available (iOS/Android)',
    browser: 'Browser extension available',
    desktop: 'Desktop app available',
    web: 'Web app available',
  },

  features: {
    txSimulation: 'Transaction simulation: Preview transaction outcomes before signing',
    scamAlerts: 'Scam/phishing alerts: Built-in protection against malicious sites',
    hardwareSupport: 'Hardware wallet support: Connect Ledger, Trezor, etc.',
  },

} as const);

// ============================================================================
// HARDWARE WALLET TOOLTIPS
// ============================================================================

export const hardwareWalletTooltips = withoutInherited({
  headers: {
    wallet: 'Wallet name and price context',
    status: 'Recommendation status is percentile-based per table refresh: 🟢 top half, 🟡 middle quartile, 🔴 bottom quartile or inactive',
    github: 'Link to firmware repository. "Private" means closed source.',
    airGap: 'Air-gap capability for enhanced security',
    secureElement: 'Secure Element (SE) chip for key storage',
    openSource: 'Firmware and bootloader source code availability',
    display: 'Display type: Touch Color, Mono OLED, Color LCD, E-Ink, or None (NFC card)',
    price: 'Approximate price in USD, or EUR where the store sells only in euros (verify on official website)',
    connectivity: 'Connection methods: USB, Bluetooth, QR, NFC, MicroSD',
    activity: 'Activity: ✅ Active (≤30 days), ⚠️ Slow (1-4 mo), ❌ Inactive (4+ mo), 🔒 Private repo',
    founded: 'Company founding year used for hardware track-record scoring',
    funding: 'Funding durability: 🟢 sustainable/public/self, 🟡 VC-backed, 🔴 unknown/risky',
    links: 'External links to GitHub and website',
  },

  airGap: {
    true: 'Air-gapped: QR codes or MicroSD only, never connects during signing',
    false: 'Not air-gapped: Requires USB or Bluetooth connection for signing',
  },

  secureElement: {
    true: 'Has Secure Element: Dedicated security chip protects private keys',
    false: 'No Secure Element: Uses MCU only (less physical security)',
  },

  openSource: {
    full: 'Fully open source: Firmware and bootloader code available',
    partial: 'Partially open: Companion app open, but firmware is closed',
    closed: 'Closed source: Proprietary firmware',
  },

} as const);

// ============================================================================
// CRYPTO CARD TOOLTIPS
// ============================================================================

export const cryptoCardTooltips = withoutInherited({
  headers: {
    card: 'Card name and quick context',
    cardType: 'Card type: Credit, Debit, Prepaid, or Business',
    custody: 'Card spend-path custody: 🔐 self-custody, 🏦 exchange, 📋 CeFi/card platform',
    business: 'Business accounts: ✅ supported, ❌ personal only, ⚠️ verify',
    region: 'Geographic availability',
    cashback: 'Maximum cashback/rewards rate (may require staking or tiers)',
    fxFee: 'Foreign transaction fee (0% = no fee)',
    rewards: 'Type of rewards earned (BTC, ETH, platform tokens)',
    annualFee: 'Yearly card fee ($0 = no annual fee)',
    status: 'Status: ✅ active, ⚠️ verify, 🔄 launching soon',
    bestFor: 'Primary use case or audience',
  },

  cardType: {
    credit: 'Credit card: Borrow funds, pay back monthly',
    debit: 'Debit card: Spend directly from balance',
    prepaid: 'Prepaid card: Load funds before spending',
    business: 'Business card: For company expenses',
  },

  custody: {
    self: 'Self-custody spend: funds remain user-controlled until card authorization or purchase',
    exchange: 'Exchange custody: card draws from a centralized exchange account or funding wallet',
    cefi: 'CeFi/card-platform custody: prepaid balances, partner banks, issuers, fintech ledgers, or non-exchange custodians control card-spend funds',
  },

  businessSupport: {
    yes: 'Business accounts supported',
    no: 'Personal accounts only',
    verify: 'Business support status needs verification',
  },

  status: {
    active: 'Active: Card is available and working',
    verify: 'Verify: Status or availability needs confirmation',
    launching: 'Launching: Card is coming soon',
  },

  region: {
    US: 'Available in United States',
    EU: 'Available in European Union and/or UK',
    UK: 'Available in United Kingdom only',
    CA: 'Available in Canada',
    AU: 'Available in Australia',
    Global: 'Available globally (200+ countries)',
  },
} as const);

// ============================================================================
// RAMP TOOLTIPS
// ============================================================================

export const rampTooltips = withoutInherited({
  headers: {
    provider: 'Provider name and quick context',
    status: 'Recommendation is percentile-based per table refresh: 🟢 top half, 🟡 middle quartile, 🔴 bottom quartile or inactive',
    type: 'On-Ramp (fiat → crypto), Off-Ramp (crypto → fiat), or Both',
    onRamp: 'On-Ramp: Convert fiat to crypto (✅ supported, ❌ not supported)',
    offRamp: 'Off-Ramp: Convert crypto to fiat (✅ supported, ❌ not supported)',
    coverage: 'Number of countries supported',
    feeModel: 'Fee structure: Low, Medium, High, Variable, or Usage-Based',
    minFee: 'Minimum transaction fee (~ indicates approximate)',
    devUx: 'Developer experience quality: Excellent, Great, Good, Advanced',
    founded: 'Company founding year signal used in score confidence',
    funding: 'Funding durability signal (🟢 sustainable, 🟡 VC-backed, 🔴 unknown/risky)',
    bestFor: 'Primary use case or audience',
    links: 'External links to provider website',
  },

  feeModel: {
    Low: 'Low fees: Generally under 2% total cost',
    'Low/Medium': 'Low to medium fees: Around 1.5-2.5% total cost',
    Medium: 'Medium fees: Around 2-3.5% total cost',
    'Medium/High': 'Medium to high fees: Around 3-4.5% total cost',
    High: 'High fees: Over 4% total cost',
    Variable: 'Variable: Fees depend on payment method, region, or volume',
    'Usage Based': 'Usage-based: Custom pricing based on integration and volume',
    Custom: 'Custom: Pricing negotiated based on business needs',
  },

  devUx: {
    Excellent: 'Excellent: Best-in-class SDK/API, great docs, easy integration',
    Great: 'Great: Well-designed SDK with good documentation',
    Good: 'Good: Solid API with standard documentation',
    Advanced: 'Advanced: Powerful features but may require more setup',
    Basic: 'Basic: Simple widget-based integration',
  },

  status: {
    active: 'Active: Provider is operational',
    verify: 'Verify: Status needs confirmation',
    launching: 'Launching: Coming soon',
  },

} as const);

// ============================================================================
// COMMON TOOLTIPS
// ============================================================================

export const commonTooltips = withoutInherited({
  score: 'Score (0-100): Auto-calculated from visible table columns. Rec bands are percentile-based: 🟢 top half, 🟡 middle quartile, 🔴 bottom quartile/inactive.',

  chains: {
    evm: 'EVM: Ethereum & all EVM-compatible chains (Polygon, Arbitrum, Base, Optimism, etc.)',
    bitcoin: 'Bitcoin: Bitcoin network (BTC, SegWit, Taproot)',
    solana: 'Solana: Solana network (SOL)',
    move: 'Move: Move-based chains (Sui, Aptos)',
    cosmos: 'Cosmos: Cosmos ecosystem (ATOM, Osmosis, Celestia, etc.)',
    polkadot: 'Polkadot: Polkadot/Substrate chains (DOT, Kusama)',
    starknet: 'Starknet: Starknet L2 (Cairo-based, not EVM)',
    other: 'Other chains: TON, XRP, Tron, Cardano, etc.',
  },
} as const);
