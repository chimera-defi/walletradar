/** Markdown pipe-table helpers shared by the data scripts. Node builtins only (root vitest installs no frontend deps). */

const splitRow = (line) => line.trim().split('|').slice(1, -1).map((cell) => cell.trim());
const isSeparatorLine = (line) => /^\|[\s:|-]+\|$/.test(line.trim());
/** First table: a '|' line followed by a separator line. */
const isFirstTableHeader = (line, i, lines) => line.startsWith('|') && i + 1 < lines.length && isSeparatorLine(lines[i + 1]);

/** Index just past the last row of the table whose header is at `headerIndex`. */
function tableEnd(lines, headerIndex) {
  let end = headerIndex + 2;
  while (end < lines.length && lines[end].trim().startsWith('|')) end += 1;
  return end;
}

/** { header, rows } of the table whose header is at `headerIndex` (separator rows excluded). */
function parseTable(lines, headerIndex) {
  const body = lines.slice(headerIndex + 2, tableEnd(lines, headerIndex));
  return { header: splitRow(lines[headerIndex]), rows: body.filter((l) => !isSeparatorLine(l)).map(splitRow) };
}

/** Index of a named column in a table header; throws when the header has no such column, or more than one. */
function columnIndex(header, name) {
  const index = header.findIndex((cell) => String(cell).trim() === name);
  if (index === -1) throw new Error(`Missing column "${name}" in table header: ${header.join(' | ')}`);
  if (header.some((cell, i) => i > index && String(cell).trim() === name)) {
    throw new Error(`Duplicate column "${name}" in table header: ${header.join(' | ')}`);
  }
  return index;
}

/** Row cells as an object keyed by header name; throws on a duplicated column name. */
function rowByHeader(header, cells) {
  const seen = new Set();
  return Object.fromEntries(header.map((name, index) => {
    const key = String(name).trim();
    if (seen.has(key)) throw new Error(`Duplicate column "${key}" in table header: ${header.join(' | ')}`);
    seen.add(key);
    return [key, cells[index] ?? ''];
  }));
}

/** Row object back to cells in the given header order. */
function cellsByHeader(header, row) {
  return header.map((name) => {
    const key = String(name).trim();
    return Object.hasOwn(row, key) ? row[key] ?? '' : '';
  });
}

/** Drop strike-through, bold, links (keep text), HTML tags and extra whitespace. */
const stripMarkdown = (cell) => String(cell)
  .replace(/~~|\*\*/g, '')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/<[^>]+>/g, '')
  .replace(/\s+/g, ' ')
  .trim();

module.exports = { splitRow, isSeparatorLine, isFirstTableHeader, tableEnd, parseTable, stripMarkdown, columnIndex, rowByHeader, cellsByHeader };
