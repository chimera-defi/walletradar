import { brand } from './brand';

/** Slugs of the *.md files the site renders under /docs/<slug>. Keep in sync with DOCUMENT_CONFIG in markdown.ts. */
const RENDERED_DOC_SLUGS = new Set([
  'software-wallets',
  'hardware-wallets',
  'crypto-cards',
  'ramps',
  'qr-payments',
  'perp-dexes',
  'lending',
  'launchpads',
  'prediction-markets',
  'readme',
  'contributing',
  'about',
  'data-sources',
  'changelog',
]);

/** Lowercase and drop everything but letters and digits, so "#-a--b" and "#a-b" compare equal. */
function anchorKey(value: string): string {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    /* keep raw value */
  }
  return decoded.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
}

export function headingToId(text: string): string {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*~]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

/** Map normalised heading text to the heading id rehype-slug generates, so loosely written #anchors still resolve. */
export function buildAnchorMap(markdown: string): Map<string, string> {
  const map = new Map<string, string>();
  const counts = new Map<string, number>();
  const body = markdown.replace(/^(```|~~~)[\s\S]*?^\1/gm, (block) => block.replace(/[^\n]/g, ' '));
  for (const match of body.matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const base = headingToId(match[1]);
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    const id = seen === 0 ? base : `${base}-${seen}`;
    const key = anchorKey(base);
    if (key && !map.has(key)) map.set(key, id);
  }
  return map;
}

type ResolvedLink =
  | { kind: 'hash'; href: string }
  | { kind: 'internal'; href: string }
  | { kind: 'external'; href: string };

/** Normalize a markdown image src and allow only same-origin paths (no scheme, //, backslash or control bytes). */
export function safeMarkdownImageSrc(src: unknown): string | undefined {
  if (typeof src !== 'string' || !src) return undefined;
  const normalized = src.replace(/^(?:\.\.?\/)*frontend\/public\//, '/');
  // A URL parser strips leading/trailing whitespace, so " //evil" would resolve protocol-relative.
  if (normalized !== normalized.trim()) return undefined;
  if (/[\u0000-\u001f\u007f\\]/.test(normalized)) return undefined;
  if (normalized.startsWith('//')) return undefined;
  if (!normalized.startsWith('/') && /^[a-z][a-z0-9+.-]*:/i.test(normalized)) return undefined;
  return normalized;
}

/** Absolute external URL when href is relative syntax the browser would resolve offsite (//host or backslash forms). */
function offsiteUrl(href: string): string | null {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return null;
  try {
    const base = new URL(brand.baseUrl);
    const resolved = new URL(href, base);
    if ((resolved.protocol === 'https:' || resolved.protocol === 'http:') && resolved.origin !== base.origin) {
      return resolved.href;
    }
  } catch {
    /* not a URL the browser can resolve offsite */
  }
  return null;
}

/** Decide how a markdown link should render. Relative repo paths become site routes or GitHub links. */
export function resolveMarkdownLink(href: string, anchors?: Map<string, string>): ResolvedLink {
  if (/^https?:\/\//i.test(href)) return { kind: 'external', href };
  if (/^(mailto:|tel:)/i.test(href)) return { kind: 'external', href };

  const offsite = offsiteUrl(href);
  if (offsite) return { kind: 'external', href: offsite };

  if (href.startsWith('#')) {
    const frag = href.slice(1);
    return { kind: 'hash', href: `#${anchors?.get(anchorKey(frag)) ?? frag}` };
  }

  // The fragment is everything after the first '#', so '#a#b' keeps '#b' instead of dropping it.
  const hashIndex = href.indexOf('#');
  const pathPartRaw = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : href.slice(hashIndex + 1);
  const suffix = hash ? `#${hash}` : '';
  const pathPart = pathPartRaw.replace(/^(\.\.?\/)+/, '');

  if (pathPart.startsWith('/')) return { kind: 'internal', href };

  if (pathPart.startsWith('frontend/public/')) {
    const rewritten = `/${pathPart.slice('frontend/public/'.length)}`;
    // The prefix can hide protocol-relative syntax (frontend/public//host); judge the rewritten path.
    const rewrittenOffsite = offsiteUrl(rewritten);
    if (rewrittenOffsite) return { kind: 'external', href: rewrittenOffsite };
    return { kind: 'internal', href: `${rewritten}${suffix}` };
  }

  const articleMatch = pathPart.match(/^articles\/([^/]+)\.md$/i);
  if (articleMatch) return { kind: 'internal', href: `/articles/${articleMatch[1]}/${suffix}` };

  // Datasets live in data/tables and site pages in docs/site; the slug comes from the basename.
  const docPath = pathPart.replace(/^(?:data\/tables|docs\/site)\//, '');
  if (/\.md$/i.test(docPath) && !docPath.includes('/')) {
    const slug = docPath.replace(/\.md$/i, '').toLowerCase().replace(/_/g, '-');
    if (slug === 'glossary') return { kind: 'internal', href: `/glossary/${suffix}` };
    // X_DETAILS.md is rendered inside the category page, so its anchors live on /docs/<cat>/.
    const detailsOf = slug.match(/^(.+)-details$/)?.[1];
    if (detailsOf && RENDERED_DOC_SLUGS.has(detailsOf)) {
      return { kind: 'internal', href: `/docs/${detailsOf}/${suffix || '#details'}` };
    }
    if (RENDERED_DOC_SLUGS.has(slug)) return { kind: 'internal', href: `/docs/${slug}${suffix}` };
  }

  // Anything else is a repo file (scripts, LICENSE, unrendered docs): link to GitHub.
  return { kind: 'external', href: `${brand.githubUrl}/blob/main/${pathPart}${suffix}` };
}
