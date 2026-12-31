export const STALE_AFTER_DAYS = 60;

export type CardFreshness = {
  state: 'fresh' | 'stale' | 'unknown';
  /** Whole days since the last check; null when unknown */
  days: number | null;
};

const MS_PER_DAY = 86_400_000;

function parseVerificationDate(value: string | null | undefined): number | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const t = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== value) return null;
  return t;
}

/** Deterministic syntax/calendar validation, independent of the current clock. */
export function isValidVerificationDate(value: string | null | undefined): value is string {
  return parseVerificationDate(value) !== null;
}

/** Classify an ISO date (YYYY-MM-DD) against the UTC date of `now`. Missing, invalid or future dates are "unknown". */
export function cardFreshness(lastVerified: string | null | undefined, now: Date = new Date()): CardFreshness {
  const t = parseVerificationDate(lastVerified);
  if (t === null || Number.isNaN(now.getTime())) return { state: 'unknown', days: null };
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (t > today) return { state: 'unknown', days: null };
  const days = Math.floor((today - t) / MS_PER_DAY);
  return { state: days > STALE_AFTER_DAYS ? 'stale' : 'fresh', days };
}
