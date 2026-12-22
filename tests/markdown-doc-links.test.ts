/**
 * Walks every markdown link and image in the rendered docs and checks that each
 * internal target is a real route and each anchor exists on its target page.
 * Run with: npx vitest run tests/markdown-doc-links.test.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { buildAnchorMap, resolveMarkdownLink } from '../frontend/src/lib/markdown-links';
import type * as MarkdownModule from '../frontend/src/lib/markdown';

vi.mock('gray-matter', () => ({
  default: (raw: string) => ({ content: raw.replace(/^---\n[\s\S]*?\n---\n/, '') }),
}));

const ROOT = path.resolve(__dirname, '..');
const APP_DIR = path.join(ROOT, 'frontend', 'src', 'app');
const PUBLIC_DIR = path.join(ROOT, 'frontend', 'public');

let md: typeof MarkdownModule;

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.join(ROOT, 'frontend'));
  vi.resetModules();
  md = await import('../frontend/src/lib/markdown');
  spy.mockRestore();
});

function anchorKey(value: string): string {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    /* keep raw */
  }
  return decoded.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
}

function mergeAnchors(into: Map<string, string>, from: Map<string, string>) {
  for (const [key, id] of from) if (!into.has(key)) into.set(key, id);
}

function appRoutes(): string[][] {
  const routes: string[][] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (entry.name !== 'page.tsx' && entry.name !== 'route.ts') continue;
      const rel = path.relative(APP_DIR, dir);
      routes.push(rel === '' ? [] : rel.split(path.sep).filter((part) => !/^\(.*\)$/.test(part)));
    }
  };
  walk(APP_DIR);
  return routes;
}

function matchesAppRoute(route: string, routes: string[][]): boolean {
  const target = route.split('/').filter(Boolean);
  return routes.some((candidate) => candidate.length === target.length
    && candidate.every((part, index) => /^\[.*\]$/.test(part) || part === target[index]));
}

function publicFileExists(route: string): boolean {
  const file = path.resolve(PUBLIC_DIR, `.${route}`);
  return file.startsWith(PUBLIC_DIR + path.sep) && fs.existsSync(file);
}

function articleAnchors(slug: string): Map<string, string> | undefined {
  const file = path.join(ROOT, 'articles', `${slug}.md`);
  return fs.existsSync(file) ? buildAnchorMap(fs.readFileSync(file, 'utf-8')) : undefined;
}

describe('rendered docs internal links', () => {
  it('resolve to an existing route and anchor', () => {
    const docs = md.getAllDocuments();
    const docsBySlug = new Map(docs.map((doc) => [doc.slug, doc]));
    const glossary = md.getGlossaryDocument();
    const routes = appRoutes();
    const anchorsByRoute = new Map<string, Map<string, string>>();

    for (const doc of docs) {
      const route = `/docs/${doc.slug}`;
      const anchors = buildAnchorMap(doc.content);
      const details = md.getDetailsDocument(doc.slug);
      if (details) mergeAnchors(anchors, buildAnchorMap(details));
      anchorsByRoute.set(route, anchors);
    }
    if (glossary) anchorsByRoute.set('/glossary', buildAnchorMap(glossary.content));

    const articles = fs.readdirSync(path.join(ROOT, 'articles'))
      .filter((file) => file.endsWith('.md'))
      .map((file) => file.replace(/\.md$/, ''));

    const sources = docs.map((doc) => ({ content: doc.content, route: `/docs/${doc.slug}` }));
    for (const doc of docs) {
      const details = md.getDetailsDocument(doc.slug);
      if (details) sources.push({ content: details, route: `/docs/${doc.slug}` });
    }
    if (glossary) sources.push({ content: glossary.content, route: '/glossary' });

    const problems: string[] = [];
    for (const { content, route: sourceRoute } of sources) {
      for (const match of content.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        const rawHref = match[1];
        if (/^(https?:|mailto:|tel:)/i.test(rawHref)) continue;

        const link = resolveMarkdownLink(rawHref);
        // A bare #fragment points at the page it sits on.
        const [rawPath, fragment] = (link.kind === 'hash' ? `${sourceRoute}${rawHref}` : link.href).split('#');
        const route = rawPath.replace(/\/+$/, '') || '/';
        const isInternal = link.kind !== 'external';
        if (!isInternal) continue;

        if (route.startsWith('/docs/')) {
          const slug = route.split('/')[2];
          if (!docsBySlug.has(slug)) {
            problems.push(`${sourceRoute}: ${rawHref} -> missing doc ${route}`);
            continue;
          }
        } else if (route.startsWith('/articles/')) {
          const slug = route.split('/')[2];
          if (!articles.includes(slug)) problems.push(`${sourceRoute}: ${rawHref} -> missing article ${route}`);
          continue;
        } else if (route !== '/glossary' && route !== '/') {
          if (!matchesAppRoute(route, routes) && !publicFileExists(route)) {
            problems.push(`${sourceRoute}: ${rawHref} -> missing route ${route}`);
            continue;
          }
        }

        if (!fragment) continue;
        const targetAnchors = anchorsByRoute.get(route)
          ?? (route.startsWith('/articles/') ? articleAnchors(route.split('/')[2]) : undefined);
        if (!targetAnchors) continue;
        const key = anchorKey(fragment);
        const isStaticDetails = route.startsWith('/docs/') && key === 'details' && md.getDetailsDocument(route.split('/')[2]) !== null;
        if (!targetAnchors.has(key) && !isStaticDetails) {
          problems.push(`${sourceRoute}: ${rawHref} -> missing anchor ${fragment} on ${route}`);
        }
      }
    }

    expect(problems).toEqual([]);
  });
});
