interface BrandPreset {
  displayName: string;
  shortName: string;
  baseUrl: string;
  defaultDescription: string;
  githubUrl: string;
  issuesUrl: string;
  twitterUrl: string;
  twitterHandle: string;
  contactEmail: string;
  utmSource: string;
}

const BRAND_PRESETS: Record<string, BrandPreset> = {
  walletradar: {
    displayName: 'Wallet Radar',
    shortName: 'Wallet Radar',
    baseUrl: 'https://walletradar.org',
    defaultDescription:
      'Compare crypto wallets, cards, ramps, perp DEXes, lending, launchpads and prediction markets, with linked sources and a published scoring method.',
    githubUrl: 'https://github.com/chimera-defi/walletradar',
    issuesUrl: 'https://github.com/chimera-defi/walletradar/issues',
    twitterUrl: 'https://x.com/chimeradefi',
    twitterHandle: '@chimeradefi',
    contactEmail: 'chimera_deFi@protonmail.com',
    utmSource: 'walletradar',
  },
};

const DEFAULT_PRESET = 'walletradar';

function normalizeBaseUrl(url: string): string {
  const trimmed = url.trim();
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return withProtocol.replace(/\/+$/, '');
}

/** Only an http(s) absolute URL may reach link sinks; anything else falls back to the preset. */
function safeLinkUrl(value: string | undefined, fallback: string): string {
  const trimmed = (value || '').trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : fallback;
}

/** Accept only a bare address so the value cannot add mailto recipients or query headers. */
function safeEmail(value: string | undefined, fallback: string): string {
  const trimmed = (value || '').trim();
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(trimmed) ? trimmed : fallback;
}

function getPreset(): BrandPreset {
  const presetId = (process.env.NEXT_PUBLIC_BRAND_PROFILE || DEFAULT_PRESET).toLowerCase();
  return BRAND_PRESETS[presetId] || BRAND_PRESETS[DEFAULT_PRESET];
}

interface BrandProfile extends BrandPreset {
  defaultTitle: string;
  ogImageVersion: string;
}

function resolveBrand(): BrandProfile {
  const preset = getPreset();
  const displayName = process.env.NEXT_PUBLIC_BRAND_NAME || preset.displayName;
  const shortName = process.env.NEXT_PUBLIC_BRAND_SHORT_NAME || preset.shortName || displayName;
  const baseUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_BASE_URL || preset.baseUrl);

  return {
    displayName,
    shortName,
    baseUrl,
    defaultTitle:
      process.env.NEXT_PUBLIC_DEFAULT_TITLE ||
      `${displayName} - Developer-Focused Crypto Wallet Research`,
    defaultDescription:
      process.env.NEXT_PUBLIC_DEFAULT_DESCRIPTION || preset.defaultDescription,
    githubUrl: safeLinkUrl(process.env.NEXT_PUBLIC_GITHUB_URL, preset.githubUrl),
    issuesUrl: safeLinkUrl(process.env.NEXT_PUBLIC_ISSUES_URL, preset.issuesUrl),
    twitterUrl: safeLinkUrl(process.env.NEXT_PUBLIC_TWITTER_URL, preset.twitterUrl),
    twitterHandle: process.env.NEXT_PUBLIC_TWITTER_HANDLE || preset.twitterHandle,
    contactEmail: safeEmail(process.env.NEXT_PUBLIC_CONTACT_EMAIL, preset.contactEmail),
    utmSource: process.env.NEXT_PUBLIC_UTM_SOURCE || preset.utmSource,
    ogImageVersion: process.env.NEXT_PUBLIC_OG_IMAGE_VERSION || 'v5',
  };
}

export const brand = resolveBrand();

export function withBrand(title: string): string {
  return `${title} | ${brand.displayName}`;
}

export function aboutBrandLabel(): string {
  return `About ${brand.displayName}`;
}

export function appendUtm(url: string, medium = 'comparison'): string {
  if (!brand.utmSource || url.startsWith('mailto:')) {
    return url;
  }

  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) return '#';
    if (!parsed.searchParams.get('utm_source')) {
      parsed.searchParams.set('utm_source', brand.utmSource);
    }
    if (medium && !parsed.searchParams.get('utm_medium')) {
      parsed.searchParams.set('utm_medium', medium);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

export function brandFaqText(text: string): string {
  return text.replace(/Wallet Radar/g, () => brand.displayName);
}
