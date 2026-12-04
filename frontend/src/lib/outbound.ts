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

export function resolveOutbound(url: string) {
  const host = parseWebUrl(url)?.hostname.replace(/^www\./, '') ?? '';
  const link = Object.hasOwn(links, host) ? links[host].link : null;
  return isHttpsLink(link)
    ? { href: link, host, sponsored: true, rel: 'sponsored noopener' }
    : { href: url, host, sponsored: false, rel: 'noopener noreferrer' };
}
