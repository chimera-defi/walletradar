'use client';

import type { ComponentProps } from 'react';
import { countClick } from '@/lib/analytics';
import { resolveOutbound } from '@/lib/outbound';

type ProductLinkProps = ComponentProps<'a'> & {
  href: string;
  place: 'table' | 'compare' | 'detail';
};

export function ProductLink({ href, place, children, 'aria-label': label, onClick, onAuxClick, ...props }: ProductLinkProps) {
  const link = resolveOutbound(href);
  return (
    <a
      {...props}
      href={link.href}
      target="_blank"
      rel={link.rel}
      aria-label={link.sponsored && label !== undefined ? `${label} (paid link)` : label}
      onClick={event => {
        onClick?.(event);
        if (link.host && !event.defaultPrevented) void countClick(link.host, place);
      }}
      onAuxClick={event => {
        onAuxClick?.(event);
        if (link.host && event.button === 1 && !event.defaultPrevented) void countClick(link.host, place);
      }}
    >
      {children}{link.sponsored && <span className="ms-1 text-xs text-muted-foreground">paid link</span>}
    </a>
  );
}
