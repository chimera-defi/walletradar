import { getAllDocuments } from './markdown';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

function intendedCalendarDay(date: string): { y: number; m: number; d: number } | null {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(date);
  if (iso) return { y: Number(iso[1]), m: Number(iso[2]), d: Number(iso[3]) };
  const text = /(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s+(\d{4})/i.exec(date);
  if (text) return { y: Number(text[3]), m: MONTHS.indexOf(text[1].toLowerCase()) + 1, d: Number(text[2]) };
  return null;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function normalizeTableDate(date: string | undefined): string | undefined {
  if (!date) return undefined;
  // Table dates are calendar days, independent of the build host's timezone.
  let source = /^\d{4}-/.test(date) ? date : `${date} UTC`;
  let shiftMs = 0;
  const zMatch = /[Zz]$/.exec(source);
  const offMatch = /([+-])(\d{2}):?(\d{2})$/.exec(source);
  if (!zMatch && !offMatch && /^\d{4}-\d{2}-\d{2}[T ]\d{1,2}:\d{2}/.test(source)) {
    source += 'Z';
  } else if (offMatch) {
    shiftMs = (offMatch[1] === '+' ? 1 : -1) * (Number(offMatch[2]) * 60 + Number(offMatch[3])) * 60000;
  }
  const parsed = new Date(source);
  if (Number.isNaN(parsed.getTime())) return undefined;
  const ref = new Date(parsed.getTime() + shiftMs);
  const intended = intendedCalendarDay(date);
  if (intended && (ref.getUTCFullYear() !== intended.y || ref.getUTCMonth() !== intended.m - 1 || ref.getUTCDate() !== intended.d)) return undefined;
  return `${ref.getUTCFullYear()}-${pad(ref.getUTCMonth() + 1)}-${pad(ref.getUTCDate())}`;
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
