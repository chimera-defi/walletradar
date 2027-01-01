import Link from 'next/link';
import { ArrowRight, Calendar, Clock, Tag } from 'lucide-react';
import type { ReactNode } from 'react';
import { calculateReadingTime, formatReadingTime, formatArticleDate } from '@/lib/seo';
import { isSafeArticleSlug } from '@/lib/articles';

interface ArticleCardProps {
  slug: string;
  category: string;
  title: string;
  description: string;
  lastUpdated: string;
  content?: string;
  wallets?: string[];
  variant?: 'compact' | 'full';
}

function CardFrame({
  children,
  className,
  href,
}: {
  children: ReactNode;
  className: string;
  href?: string;
}) {
  if (!href) {
    return <div className={className}>{children}</div>;
  }
  return <Link href={href} className={className}>{children}</Link>;
}

export function ArticleCard({
  slug,
  category,
  title,
  description,
  lastUpdated,
  content,
  wallets,
  variant = 'full',
}: ArticleCardProps) {
  const readingTime = content ? calculateReadingTime(content) : null;
  const href = isSafeArticleSlug(slug) ? `/articles/${encodeURIComponent(slug)}` : undefined;

  if (variant === 'compact') {
    return (
      <CardFrame className="group glass-card-hover p-5" href={href}>
        <span className="text-xs font-medium text-sky-700 dark:text-sky-400 uppercase tracking-wide mb-2 block">
          {category}
        </span>
        <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-sky-400 transition-colors line-clamp-2">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{description}</p>
        <span className="text-xs text-muted-foreground">{formatArticleDate(lastUpdated)}</span>
      </CardFrame>
    );
  }

  return (
    <CardFrame className="group glass-card-hover p-6" href={href}>
      {/* Category Badge */}
      <div className="flex items-center justify-between mb-3">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-700 dark:text-sky-400 font-medium text-xs capitalize">
          {category}
        </span>
        {readingTime && (
          <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatReadingTime(readingTime)}
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-xl font-semibold mb-2 text-foreground group-hover:text-sky-400 transition-colors">
        {title}
      </h3>

      {/* Description */}
      <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
        {description}
      </p>

      {/* Meta */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {formatArticleDate(lastUpdated)}
        </span>
        {wallets && wallets.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <Tag className="h-3 w-3" />
            {wallets.length} wallet{wallets.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Read More */}
      <div className="inline-flex items-center gap-2 text-sm font-medium text-sky-700 dark:text-sky-400 group-hover:gap-3 transition-all">
        Read Article
        <ArrowRight className="h-4 w-4" />
      </div>
    </CardFrame>
  );
}
