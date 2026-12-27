import { getAllArticles } from '@/lib/articles';
import { buildArticlesFeed } from '@/lib/feed';

export const dynamic = 'force-static';

export function GET() {
  return new Response(buildArticlesFeed(getAllArticles()), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
