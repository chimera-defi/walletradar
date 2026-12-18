/**
 * Card lifecycle: one resolver shared by scripts/sync_table_scores.js, the smoke test and frontend/src/lib/wallet-data.ts.
 * Driven by data/card-lifecycle.json keyed by card id, never by free-text status.
 * Plain CommonJS with no I/O so root vitest, the sync script and Next can all load it; callers pass the parsed JSON.
 * `asOf` is always explicit (a Date). The cutoff is inclusive: asOf >= windDownEndsAt means discontinued.
 * Replay is deterministic: the Status cell and the strike-through are set from asOf, so a stored row of either
 * shape (before or after the cutoff was written to the Markdown) gives the same result for the same asOf.
 */

const slug = (name) => String(name)
  .toLowerCase()
  .replace(/\+/g, '-plus') // "Ledger Nano S+" must not collide with "Ledger Nano S"
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const nameOf = (cell) => {
  const m = String(cell || '').match(/\*\*([^*]+)\*\*/);
  return (m ? m[1] : String(cell || '').replace(/[*[\]()~]/g, '')).replace(/^~~|~~$/g, '').trim();
};

const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const REQUIRED_FOR_CLOSED = ['windDownEndsAt', 'label', 'noticeLabel', 'noticeUrl', 'activeStatus', 'discontinuedStatus', 'discontinuedLabel', 'discontinuedNote'];

/** Throws on lifecycle metadata that would silently drop the closure guard. Returns the data. */
function validateLifecycle(data) {
  if (!data || typeof data !== 'object' || typeof data.lifecycle !== 'object' || data.lifecycle === null) {
    throw new Error('card-lifecycle.json: missing "lifecycle" object');
  }
  for (const [id, e] of Object.entries(data.lifecycle)) {
    const fail = (msg) => { throw new Error(`card-lifecycle.json: ${id}: ${msg}`); };
    if (e.applicationStatus !== 'open' && e.applicationStatus !== 'closed') fail(`applicationStatus must be "open" or "closed", got ${JSON.stringify(e.applicationStatus)}`);
    if (e.windDownEndsAt !== undefined && (!ISO_UTC.test(e.windDownEndsAt) || Number.isNaN(Date.parse(e.windDownEndsAt)))) fail(`windDownEndsAt must be an ISO UTC time like 2026-12-20T23:59:00Z, got ${JSON.stringify(e.windDownEndsAt)}`);
    if (e.applicationStatus === 'closed') {
      for (const k of REQUIRED_FOR_CLOSED) if (typeof e[k] !== 'string' || !e[k].trim()) fail(`closed cards need "${k}"`);
      if (!/^https:\/\//.test(e.noticeUrl)) fail('noticeUrl must be https');
      if (!e.discontinuedStatus.includes('❌') || e.activeStatus.includes('❌')) fail('discontinuedStatus must contain ❌ and activeStatus must not');
    }
  }
  for (const [from, to] of Object.entries(data.aliases || {})) {
    if (data.estimateBlocks && !(to in data.estimateBlocks) && !(to in data.lifecycle)) {
      throw new Error(`card-lifecycle.json: alias ${from} -> ${to} points at an id with no entry`);
    }
  }
  return data;
}

/** { closedSignup, discontinued, label, note, noticeLabel, noticeUrl, windDownEndsAt, ... } or null when the card has no lifecycle entry. */
function resolveLifecycle(id, asOf, data) {
  const entry = data && data.lifecycle && data.lifecycle[id];
  if (!entry) return null;
  const end = entry.windDownEndsAt ? Date.parse(entry.windDownEndsAt) : null;
  const t = asOf instanceof Date ? asOf.getTime() : Date.parse(asOf);
  if (!Number.isFinite(t)) throw new Error('resolveLifecycle needs an explicit asOf date');
  const discontinued = end !== null && t >= end;
  return {
    closedSignup: entry.applicationStatus === 'closed',
    discontinued,
    label: (discontinued ? entry.discontinuedLabel : entry.label) || null,
    note: (discontinued ? entry.discontinuedNote : null) || null,
    noticeLabel: entry.noticeLabel || null,
    noticeUrl: entry.noticeUrl || null,
    windDownEndsAt: entry.windDownEndsAt || null,
    activeStatus: entry.activeStatus || null,
    discontinuedStatus: entry.discontinuedStatus || '❌ Discontinued',
  };
}

/**
 * Table cells for a card row as of `asOf`. Name strike-through and the Status cell are set from asOf (struck and
 * discontinued from the cutoff, plain and wind-down before it), whatever the stored Markdown says.
 * Returns { cells, lifecycle, signals }; signals goes onto scoreInfo.signals for assignRecommendationBands.
 */
function prepareCardRow(cells, asOf, data) {
  const lifecycle = resolveLifecycle(slug(nameOf(cells[0])), asOf, data);
  if (!lifecycle) return { cells, lifecycle: null, signals: {} };
  const next = [...cells];
  const struck = /^~~.*~~$/.test(next[0]);
  if (lifecycle.discontinued) {
    if (!struck) next[0] = `~~${next[0]}~~`;
    next[10] = lifecycle.discontinuedStatus;
  } else {
    if (struck) next[0] = next[0].slice(2, -2);
    if (lifecycle.activeStatus) next[10] = lifecycle.activeStatus;
  }
  return { cells: next, lifecycle, signals: { closedSignup: lifecycle.closedSignup } };
}

/** Old ids that now resolve to another id (the Wayex split keeps cryptospend on the AU program). */
const resolveAlias = (id, data) => (data && data.aliases && data.aliases[id]) || id;

module.exports = { resolveLifecycle, prepareCardRow, resolveAlias, validateLifecycle, slug, nameOf };
