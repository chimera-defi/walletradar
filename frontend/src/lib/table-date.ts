import { getAllDocuments } from './markdown';

export function normalizeTableDate(date: string | undefined): string | undefined {
  if (!date) return undefined;
  // Table dates are calendar days, independent of the build host's timezone.
  const parsed = new Date(/^\d{4}-/.test(date) ? date : date + ' UTC');
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString().slice(0, 10);
}

export function tableDateFromDocuments(
  documents: ReadonlyArray<{ slug: string; lastUpdated?: string }>,
  slug: string,
): string | undefined {
  return normalizeTableDate(documents.find(doc => doc.slug === slug)?.lastUpdated);
}

export function tableDate(slug: string): string | undefined {
  return tableDateFromDocuments(getAllDocuments(), slug);
}
