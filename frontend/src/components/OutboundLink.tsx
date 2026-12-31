'use client';

import { useRef, useEffect } from 'react';
import { trackOutboundLink } from '@/lib/analytics';

interface OutboundLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  trackLabel?: string;
}

// Only web and contact schemes; compact first so whitespace/control bytes cannot hide a scheme.
function isSafeHref(href: string): boolean {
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
    el.addEventListener('click', handler);
    return () => el.removeEventListener('click', handler);
  }, [href, trackLabel, safeHref]);

  if (!safeHref) {
    return <span className={props.className}>{children}</span>;
  }

  const rel = props.target === '_blank' && !props.rel ? 'noopener noreferrer' : props.rel;
  return (
    <a ref={ref} href={href} {...props} rel={rel}>
      {children}
    </a>
  );
}
