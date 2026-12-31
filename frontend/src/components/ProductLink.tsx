'use client';

import type { ComponentProps } from 'react';
import { countClick, trackOutboundLink } from '@/lib/analytics';
import { addReferrerTracking } from '@/lib/link-utils';
import { resolveOutbound } from '@/lib/outbound';

type ProductLinkProps = ComponentProps<'a'> & {
  href: string;
  place: 'table' | 'compare' | 'detail';
  /** Docs tables: an unsponsored link keeps its UTM tag, and clicks also send the GA outbound event. */
  markdownTracking?: boolean;
};

export function ProductLink({ href, place, markdownTracking = false, children, 'aria-label': label, onClick, onAuxClick, ...props }: ProductLinkProps) {
  const link = resolveOutbound(href);
  const finalHref = markdownTracking && !link.sponsored ? addReferrerTracking(link.href) : link.href;
  if (!finalHref) return <span className={props.className} aria-label={label}>{children}</span>;
  return (
    <a
      {...props}
      href={finalHref}
      target="_blank"
      rel={link.rel}
      aria-label={link.sponsored && label !== undefined ? `${label} (paid link)` : label}
      onClick={event => {
        onClick?.(event);
        if (markdownTracking) trackOutboundLink(finalHref, typeof children === 'string' ? children : undefined);
        if (link.host && !event.defaultPrevented) void countClick(link.host, place);
      }}
      onAuxClick={event => {
        onAuxClick?.(event);
        if (markdownTracking && event.button === 1) trackOutboundLink(finalHref, typeof children === 'string' ? children : undefined);
        if (link.host && event.button === 1 && !event.defaultPrevented) void countClick(link.host, place);
      }}
    >
      {children}{link.sponsored && <span className="ms-1 text-xs text-muted-foreground">paid link</span>}
    </a>
  );
}
