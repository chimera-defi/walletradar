/**
 * Card lifecycle: one resolver shared by scripts/sync_table_scores.js and frontend/src/lib/wallet-data.ts.
 * Driven by data/card-lifecycle.json keyed by card id, never by the Status cell text.
 * Plain CommonJS with no I/O so root vitest, the sync script and Next can all load it; callers pass the parsed JSON.
 * `asOf` is always explicit (a Date); the cutoff is inclusive: asOf >= windDownEndsAt means discontinued.
 */

const slug = (name) => String(name)
  .toLowerCase()
  .replace(/\+/g, '-plus')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const nameOf = (cell) => {
  const m = String(cell || '').match(/\*\*([^*]+)\*\*/);
  return (m ? m[1] : String(cell || '').replace(/[*[\]()~]/g, '')).replace(/^~~|~~$/g, '').trim();
};

/** { closedSignup, discontinued, label, noticeLabel, noticeUrl, windDownEndsAt, discontinuedStatus } or null when the card has no lifecycle entry. */
function resolveLifecycle(id, asOf, data) {
  const entry = data && data.lifecycle && data.lifecycle[id];
  if (!entry) return null;
  const end = entry.windDownEndsAt ? Date.parse(entry.windDownEndsAt) : null;
  const t = asOf instanceof Date ? asOf.getTime() : Date.parse(asOf);
  if (!Number.isFinite(t)) throw new Error('resolveLifecycle needs an explicit asOf date');
  return {
    closedSignup: entry.applicationStatus === 'closed',
    discontinued: end !== null && t >= end,
    label: entry.label || null,
    noticeLabel: entry.noticeLabel || null,
    noticeUrl: entry.noticeUrl || null,
    windDownEndsAt: entry.windDownEndsAt || null,
    discontinuedStatus: entry.discontinuedStatus || '❌ Discontinued',
  };
}

/**
 * Table cells for a card row as of `asOf`: after the cutoff the name is struck through and Status becomes the
 * discontinued label, so the existing scorer returns the inactive result. Before it the cells are unchanged.
 * Returns { cells, lifecycle, signals } where signals goes onto scoreInfo.signals for assignRecommendationBands.
 */
function prepareCardRow(cells, asOf, data) {
  const lifecycle = resolveLifecycle(slug(nameOf(cells[0])), asOf, data);
  if (!lifecycle) return { cells, lifecycle: null, signals: {} };
  let next = cells;
  if (lifecycle.discontinued) {
    next = [...cells];
    next[0] = /~~/.test(next[0]) ? next[0] : `~~${next[0]}~~`;
    next[10] = lifecycle.discontinuedStatus;
  }
  return { cells: next, lifecycle, signals: { closedSignup: lifecycle.closedSignup } };
}

/** Old ids that now resolve to another id (the Wayex split keeps cryptospend on the AU program). */
const resolveAlias = (id, data) => (data && data.aliases && data.aliases[id]) || id;

module.exports = { resolveLifecycle, prepareCardRow, resolveAlias, slug, nameOf };
