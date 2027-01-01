import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { brand } from './brand';

// Path to repo-root article markdown files.
const ARTICLES_DIR = path.join(process.cwd(), '..', 'articles');

export interface Article {
  slug: string;
  title: string;
  description: string;
  content: string;
  category: 'comparison' | 'guide' | 'tutorial' | 'news';
  lastUpdated: string;
  hasExplicitLastUpdated: boolean;
  author: string;
  wallets?: string[];
  tags?: string[];
}

/**
 * Get all article slugs from the articles directory
 */
export function getArticleSlugs(): string[] {
  try {
    if (!fs.existsSync(ARTICLES_DIR)) {
      return [];
    }

    const files = fs.readdirSync(ARTICLES_DIR);
    return files
      .filter((file: string) => file.endsWith('.md'))
      .map((file: string) => file.replace(/\.md$/, ''));
  } catch (error) {
    console.error('Error reading articles directory:', error);
    return [];
  }
}

const articleCache = new Map<string, Article | null>();
function getExplicitLastUpdated(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  return null;
}

export function isSafeArticleSlug(slug: string): boolean {
  if (typeof slug !== 'string' || !slug || slug === '.' || slug === '..') return false;
  if (slug.includes('\0') || slug.includes('/') || slug.includes('\\')) return false;
  if (/^(?:\.|%2e){1,2}$/i.test(slug)) return false;
  if (path.basename(slug) !== slug) return false;
  try {
    const expectedPath = `/articles/${slug}`;
    const url = new URL(expectedPath, 'https://walletradar.org');
    return url.pathname === expectedPath && !url.search && !url.hash;
  } catch {
    return false;
  }
}

/**
 * Get article by slug from articles directory
 */
export function getArticleBySlug(slug: string): Article | null {
  if (articleCache.has(slug)) return articleCache.get(slug) ?? null;
  try {
    // The slug comes from the URL: keep the read inside articles/ (no ../ or absolute paths).
    if (!isSafeArticleSlug(slug)) return null;

    const root = path.resolve(ARTICLES_DIR);
    const filePath = path.resolve(root, `${slug}.md`);
    if (!filePath.startsWith(root + path.sep)) return null;

    if (!fs.existsSync(filePath)) {
      articleCache.set(slug, null);
      return null;
    }

    let realRoot;
    let realFile;
    try {
      realRoot = fs.realpathSync(root);
      realFile = fs.realpathSync(filePath);
    } catch {
      return null;
    }
    if (realFile !== realRoot && !realFile.startsWith(realRoot + path.sep)) return null;

    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContents);
    const explicitLastUpdated = getExplicitLastUpdated(data.lastUpdated);

    const asText = (value: unknown): string => (typeof value === 'string' ? value : '');
    const asStrings = (value: unknown): string[] =>
      Array.isArray(value) && value.every((item): item is string => typeof item === 'string')
        ? value
        : [];
    const asCategory = (value: unknown): Article['category'] =>
      typeof value === 'string' && ['comparison', 'guide', 'tutorial', 'news'].includes(value)
        ? (value as Article['category'])
        : 'guide';

    const article: Article = {
      slug: asText(slug),
      title: asText(data.title) || 'Untitled',
      description: asText(data.description),
      content: asText(content),
      category: asCategory(data.category),
      lastUpdated: asText(explicitLastUpdated) || new Date().toISOString().split('T')[0],
      hasExplicitLastUpdated: explicitLastUpdated !== null,
      author: asText(data.author) || brand.displayName,
      wallets: asStrings(data.wallets),
      tags: asStrings(data.tags),
    };
    articleCache.set(slug, article);
    return article;
  } catch (error) {
    console.error(`Error reading article ${slug}:`, error);
    return null;
  }
}

let cachedArticles: Article[] | null = null;

/**
 * Get all articles sorted by last updated date (newest first)
 */
export function getAllArticles(): Article[] {
  if (cachedArticles) return cachedArticles;
  const slugs = getArticleSlugs();
  const articles = slugs
    .map(slug => getArticleBySlug(slug))
    .filter((article): article is Article => article !== null);

  // Sort by lastUpdated date (newest first)
  cachedArticles = articles.sort((a, b) => {
    const dateA = new Date(a.lastUpdated).getTime();
    const dateB = new Date(b.lastUpdated).getTime();
    return dateB - dateA;
  });
  return cachedArticles;
}

/**
 * Get related articles based on shared wallets or tags
 */
export function getRelatedArticles(currentSlug: string, limit = 3): Article[] {
  const currentArticle = getArticleBySlug(currentSlug);
  if (!currentArticle) return [];

  const allArticles = getAllArticles().filter(article => article.slug !== currentSlug);

  // Score articles by relevance
  const scored = allArticles.map(article => {
    let score = 0;

    // Same category = +10 points
    if (article.category === currentArticle.category) {
      score += 10;
    }

    // Shared wallets = +5 points per wallet
    if (currentArticle.wallets && article.wallets) {
      const sharedWallets = currentArticle.wallets.filter(wallet =>
        article.wallets?.includes(wallet)
      );
      score += sharedWallets.length * 5;
    }

    // Shared tags = +2 points per tag
    if (currentArticle.tags && article.tags) {
      const sharedTags = currentArticle.tags.filter(tag =>
        article.tags?.includes(tag)
      );
      score += sharedTags.length * 2;
    }

    return { article, score };
  });

  // Sort by score (descending) and return top results
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.article);
}
