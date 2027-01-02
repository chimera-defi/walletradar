export type SearchResultType = 'wallet' | 'doc' | 'article' | 'faq' | 'page';

export interface SearchItem {
  id: string;
  title: string;
  description: string;
  content: string; // Full searchable text
  type: SearchResultType;
  category?: string;
  url: string;
  score?: number; // Wallet score if applicable
  tags?: string[];
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStrings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];
}

/**
 * Search function with relevance ranking
 */
export function searchItems(items: SearchItem[], query: string): SearchItem[] {
  if (!Array.isArray(items)) return [];
  const queryText = asText(query);
  if (!queryText.trim()) return [];

  const normalizedQuery = queryText.toLowerCase().trim();
  const queryWords = normalizedQuery.split(/\s+/);

  // Score each item
  const scored = items.map((item) => {
    let relevance = 0;
    if (!item || typeof item !== 'object') return { item, relevance };

    // Word-by-word matching. The index stores singular text ("wallet",
    // "card"), so a plural query word also tries its singular form.
    const title = asText(item.title).toLowerCase();
    const description = asText(item.description).toLowerCase();
    const content = asText(item.content).toLowerCase();

    // Exact title match (highest priority)
    if (title === normalizedQuery) {
      relevance += 100;
    }
    // Title starts with query
    else if (title.startsWith(normalizedQuery)) {
      relevance += 50;
    }
    // Title contains query
    else if (title.includes(normalizedQuery)) {
      relevance += 30;
    }

    queryWords.forEach((word) => {
      if (word.length < 2) return;
      const singular = word.slice(0, -1);
      const pluralWord =
        word.length > 3 &&
        word.endsWith('s') &&
        !word.endsWith('ss') &&
        !['us', 'is', 'os', 'as', 'es', 'ies'].some((e) => word.endsWith(e)) &&
        singular.length >= 4;
      const variants = pluralWord ? [word, singular] : [word];
      const inText = (text: string) => variants.some((v) => text.includes(v));

      // Title word match
      if (inText(title)) {
        relevance += 20;
      }
      // Description match
      if (inText(description)) {
        relevance += 10;
      }
      // Content match
      if (inText(content)) {
        relevance += 5;
      }
      // Tag match
      if (asStrings(item.tags).some((tag) => inText(tag.toLowerCase()))) {
        relevance += 8;
      }
    });

    // Boosts rank real text matches; they must not turn a non-match into a result.
    if (relevance > 0) {
      if (item.type === 'wallet') relevance += 5;
      if (item.type === 'doc') relevance += 3;
      if (item.score && item.score > 80) relevance += 3;
    }

    return { item, relevance };
  });

  // Filter and sort by relevance
  return scored
    .filter((s) => s.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 20)
    .map((s) => s.item);
}
