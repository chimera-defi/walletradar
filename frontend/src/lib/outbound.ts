import outboundLinks from './outbound-links.json';

const links: Record<string, { vendor: string; link: string | null }> = outboundLinks;

function parseWebUrl(url: string) {
  if (!/^https?:\/\//i.test(url)) return null;
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

function isHttpsLink(link: string | null): link is string {
  return !!link && parseWebUrl(link)?.protocol === 'https:';
}

export const hasAffiliateLinks = Object.values(links).some(({ link }) => isHttpsLink(link));

function hasUnsafeUrl(url: string): boolean {
  const compact = url.replace(/[\u0000-\u0020\u007f]+/g, '');
  return /^[a-z][a-z0-9+.-]*:/i.test(compact) || /^[\/\\]{2}/.test(compact);
}

export function resolveOutbound(url: string) {
  const parsed = parseWebUrl(url);
  if (!parsed) {
    const href = hasUnsafeUrl(url) ? '' : url;
    return { href, host: '', sponsored: false, rel: 'noopener noreferrer' };
  }
  const host = parsed.hostname.replace(/\.$/, '').replace(/^www\./, '');
  // A "host/path" entry covers one product page and wins over the whole-host entry.
  const page = host + (parsed?.pathname.replace(/\/$/, '') ?? '');
  const key = [page, host].find(k => Object.hasOwn(links, k));
  const link = key ? links[key].link : null;
  return isHttpsLink(link)
    ? { href: link, host, sponsored: true, rel: 'sponsored noopener' }
    : { href: url, host, sponsored: false, rel: 'noopener noreferrer' };
}
