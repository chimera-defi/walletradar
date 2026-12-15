const { readFileSync } = require('node:fs');

function* csvRows(input) {
  // Read quoted commas, escaped quotes and line breaks inside a field.
  const field = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n?|\n|$)/gy;
  let row = [];
  while (field.lastIndex < input.length || row.length) {
    const match = field.exec(input);
    if (!match) throw new Error('Malformed access-log CSV.');
    const [, quoted, bare, separator] = match;
    row.push(quoted === undefined ? bare : quoted.replaceAll('""', '"'));
    if (separator !== ',') {
      yield row;
      row = [];
    }
  }
}

try {
  const filename = process.argv[2];
  if (!filename) throw new Error('Usage: bun scripts/count_clicks.js <access-log.csv>');
  const rows = csvRows(readFileSync(filename, 'utf8').replace(/^\uFEFF/, ''));
  const headers = (rows.next().value || []).map(name => name.trim().toLowerCase().replace(/[- ]/g, '_'));
  const column = (...names) => names.map(name => headers.indexOf(name)).find(index => index >= 0) ?? -1;
  const date = column('date', 'request_date', 'timestamp', 'request_timestamp', 'event_timestamp');
  const path = column('path', 'uri', 'uri_stem', 'cs_uri_stem', 'request_path', 'request_uri');
  const query = column('query_string', 'cs_uri_query');
  const missing = [[date, 'date'], [path, 'path'], [query, 'query_string']].filter(([index]) => index < 0);
  if (missing.length) throw new Error(`Missing required CSV columns: ${missing.map(([, name]) => name).join(', ')}`);

  const counts = new Map();
  for (const row of rows) {
    if (row[path]?.split('?', 1)[0] !== '/click.txt') continue;
    const params = new URLSearchParams(row[query]);
    const host = params.get('h') || '';
    const place = params.get('p');
    const when = row[date] || '';
    const day = /^\d{13}$/.test(when) ? new Date(Number(when)).toISOString().slice(0, 10)
      : when.match(/^\d{4}-\d{2}-\d{2}(?=$|[T ])/)?.[0];
    if (!day || !/^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]*$/i.test(host) || !/^(?:table|compare|detail|sponsor-(?:detail|explore|article))$/.test(place)) continue;
    const key = `${day},${host.toLowerCase()},${place}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  console.log('day,host,place,clicks');
  for (const key of [...counts.keys()].sort()) console.log(`${key},${counts.get(key)}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
