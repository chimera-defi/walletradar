/** Fee-cell text without parenthetical notes, e.g. "$0 (€9.99 issuance)" -> "$0 ". */
function stripParentheticals(cell) {
  return String(cell || '').replace(/\(.*?\)/g, ' ');
}

module.exports = { stripParentheticals };
