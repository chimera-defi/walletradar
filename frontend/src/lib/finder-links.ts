import type { ExploreTab } from '@/lib/explore-url-state';

export interface FinderLink {
  href: string;
  label: string;
}

export function getFinderLink(tab: ExploreTab): FinderLink | null {
  if (tab === 'software' || tab === 'hardware') {
    return { href: '/find/', label: 'Find my wallet' };
  }
  if (tab === 'cards') {
    return { href: '/cards/find/', label: 'Find my card' };
  }
  return null;
}
