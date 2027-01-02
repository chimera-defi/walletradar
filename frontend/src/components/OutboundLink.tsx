'use client';

import { useRef, useEffect } from 'react';
import { trackOutboundLink } from '@/lib/analytics';

interface OutboundLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  trackLabel?: string;
}

// Only web and contact schemes; compact first so whitespace/control bytes cannot hide a scheme.
function isSafeHref(href: unknown): boolean {
  if (typeof href !== 'string') return false;
  const compact = href.replace(/[\u0000-\u0020\u007f]+/g, '');
  if (/^[a-z][a-z0-9+.-]*:/i.test(compact)) return /^(?:https?|mailto|tel):/i.test(compact);
  return !/^[\/\\]{2}/.test(compact);
}

/**
 * External link with GA outbound tracking. Uses useEffect to attach click handler
 * (avoids passing onClick during SSR, which breaks RSC serialization).
 */
export function OutboundLink({ href, trackLabel, children, ...props }: OutboundLinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const safeHref = isSafeHref(href);

  useEffect(() => {
    const el = ref.current;
    if (!el || !safeHref) return;
    const handler = () => trackOutboundLink(href, trackLabel);
    const auxHandler = (event: MouseEvent) => {
      if (event.button === 1) handler();
    };
    el.addEventListener('click', handler);
    el.addEventListener('auxclick', auxHandler);
    return () => {
      el.removeEventListener('click', handler);
      el.removeEventListener('auxclick', auxHandler);
    };
  }, [href, trackLabel, safeHref]);

  if (!safeHref) {
    const { target: _dropTarget, rel: _dropRel, ...spanProps } = props;
    return <span {...spanProps}>{children}</span>;
  }

  const newTab = typeof props.target === 'string' && props.target.toLowerCase() === '_blank';
  let rel = props.rel;
  if (newTab) {
    const tokens = String(rel ?? '').split(/\s+/).filter(Boolean);
    if (!tokens.includes('noopener')) tokens.push('noopener');
    if (!tokens.includes('noreferrer')) tokens.push('noreferrer');
    rel = tokens.join(' ');
  }
  return (
    <a ref={ref} href={href} {...props} rel={rel}>
      {children}
    </a>
  );
}
