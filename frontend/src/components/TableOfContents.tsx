'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface TocItem {
  id: string;
  title: string;
  level: number;
}

interface TableOfContentsProps {
  items: TocItem[];
}

export function TableOfContents({ items }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    // The observer only delivers headings whose intersection changed, so remember
    // the last entry per heading; a lone exit must not hide a still-visible heading.
    const latest = new Map<string, { isIntersecting: boolean; top: number }>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          latest.set(entry.target.id, { isIntersecting: entry.isIntersecting, top: entry.boundingClientRect.top });
        });
        const visible = items.flatMap((item) => {
          const state = latest.get(item.id);
          return state?.isIntersecting ? [{ id: item.id, top: state.top }] : [];
        });
        if (visible.length === 0) return;
        const above = visible.filter((entry) => entry.top <= 0);
        const pick = above.length > 0
          ? above.reduce((best, entry) => (entry.top > best.top ? entry : best))
          : visible.reduce((best, entry) => (entry.top < best.top ? entry : best));
        setActiveId(pick.id);
      },
      { rootMargin: '-100px 0px -80% 0px' }
    );

    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  return (
    <nav className="space-y-1">
      <p className="font-semibold text-sm mb-3 text-foreground">On this page</p>
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={cn(
            'toc-link',
            `level-${item.level}`,
            activeId === item.id && 'text-primary! font-medium'
          )}
        >
          {item.title}
        </a>
      ))}
    </nav>
  );
}
