import { brand } from './brand';
import type { Article } from './articles';

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStrings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function stripInvalidXmlChars(value: string): string {
  let output = '';
  for (const char of asText(value)) {
    const codePoint = char.codePointAt(0) ?? 0;
    if (
      codePoint === 0x9 ||
      codePoint === 0xa ||
      codePoint === 0xd ||
      (codePoint >= 0x20 && codePoint <= 0xd7ff) ||
      (codePoint >= 0xe000 && codePoint <= 0xfffd) ||
      (codePoint >= 0x10000 && codePoint <= 0x10ffff)
    ) {
      output += char;
    }
  }
  return output;
}

export function escapeXml(value: string): string {
  return stripInvalidXmlChars(value).replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&apos;';
      default:
        return char;
    }
  });
}

function parseArticleDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }
  return parsed;
}

function articleUrl(slug: string): string {
  return `${brand.baseUrl}/articles/${encodeURIComponent(asText(slug))}/`;
}

export function buildArticlesFeed(articles: Article[]): string {
  const articlesUrl = `${brand.baseUrl}/articles/`;
  const feedUrl = `${brand.baseUrl}/feed.xml`;
  const explicitDates = articles
    .filter((article) => article.hasExplicitLastUpdated)
    .map((article) => parseArticleDate(asText(article.lastUpdated)))
    .filter((date): date is Date => date !== null)
    .map((date) => date.getTime());
  const lastBuildDate = explicitDates.length > 0 ? new Date(Math.max(...explicitDates)) : null;

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(`${brand.displayName} Articles`)}</title>`,
    `    <link>${escapeXml(articlesUrl)}</link>`,
    `    <description>${escapeXml(`Articles and wallet research from ${brand.displayName}.`)}</description>`,
    '    <language>en</language>',
  ];

  if (lastBuildDate) {
    lines.push(`    <lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>`);
  }
  lines.push(`    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`);

  for (const article of articles) {
    const url = articleUrl(article.slug);
    lines.push(
      '    <item>',
      `      <title>${escapeXml(asText(article.title))}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `      <description>${escapeXml(asText(article.description))}</description>`
    );

    if (article.hasExplicitLastUpdated) {
      const published = parseArticleDate(asText(article.lastUpdated));
      if (published) {
        lines.push(`      <pubDate>${published.toUTCString()}</pubDate>`);
      }
    }

    const categories = Array.from(new Set([asText(article.category), ...asStrings(article.tags)].filter(Boolean)));
    for (const category of categories) {
      lines.push(`      <category>${escapeXml(category)}</category>`);
    }
    lines.push('    </item>');
  }

  lines.push('  </channel>', '</rss>', '');
  return lines.join('\n');
}
