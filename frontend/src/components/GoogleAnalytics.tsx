'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { pageView } from '@/lib/analytics';

/**
 * Sends page_view on route changes (client-side navigation).
 * GA4 config in layout sends initial page_view; this handles SPA navigations only.
 */
const MAX_PATH_LEN = 2048;
const SAFE_PATH = /^\/(?:[A-Za-z0-9\-._~!$'()*+,;=:@/]|%[0-9A-Fa-f]{2})*$/;

function safePagePath(path: string): string | null {
  if (path.length > MAX_PATH_LEN) return null;
  if (!SAFE_PATH.test(path)) return null;
  try {
    decodeURIComponent(path);
  } catch {
    return null;
  }
  return path;
}

export function GoogleAnalytics() {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    // Skip initial mount — layout's GA config sends initial page_view
    if (prevPathRef.current === null) {
      prevPathRef.current = pathname;
      return;
    }
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      const safe = safePagePath(pathname);
      if (safe) pageView(safe);
    }
  }, [pathname]);

  return null;
}
