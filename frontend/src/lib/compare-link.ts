import type { ExploreTab } from '@/lib/explore-url-state';

export const MAX_COMPARE_ITEMS = 4;

const SELECT_PARAM_KEYS: Record<ExploreTab, string> = {
  software: 'sw',
  hardware: 'hw',
  cards: 'cd',
  ramps: 'rp',
};

function isExploreTab(type: string): type is ExploreTab {
  return Object.hasOwn(SELECT_PARAM_KEYS, type);
}

export function buildCompareLinkHref(type: string, selectedIds: string[]): string | null {
  if (!isExploreTab(type)) return null;

  const ids: string[] = [];
  for (const raw of selectedIds) {
    const id = raw.trim();
    if (!id || ids.includes(id)) continue;
    ids.push(id);
    if (ids.length >= MAX_COMPARE_ITEMS) break;
  }
  if (ids.length === 0) return null;

  const param = SELECT_PARAM_KEYS[type];
  const query = [
    `tab=${type}`,
    `${param}=${ids.map(encodeURIComponent).join(',')}`,
    'compare=1',
  ].join('&');
  return `/explore?${query}`;
}
