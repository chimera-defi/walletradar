# Affiliate links

`frontend/src/lib/outbound-links.json` lists the vendors whose product links can carry a tracking link. `link: null` means the plain official link is used.

## Turn one on
1. Join the vendor's program and copy the tracking link it issues.
2. Paste it as that vendor's `link` (full `https://` URL) and open a PR. The "paid link" label, `rel="sponsored noopener"` and the disclosure line appear by themselves.
3. Add a [CHANGELOG.md](../CHANGELOG.md) line.

One entry covers every product link on that host. To cover or exclude a single page, add a `host/path` entry, such as `gate.com/card`.

## Rules
- Only "visit site" links on product rows and product pages. Source links, articles and structured data stay plain.
- Scoring, sorting and inclusion never read this file; `tests/outbound.test.ts` checks it.
- No redirect pages and no third-party ad scripts. The domain had a malware false positive (#57), and the CSP blocks them.

## Click counts
A click on a product link requests `/click.txt?h=<host>&p=<place>` from this site. It sets no cookie and sends no identifier. Counts come from the Amplify access log (Amplify console, Monitoring, Access logs, download CSV):

`bun scripts/count_clicks.js <access-log.csv>`

Like any web server log, the Amplify log itself records IP addresses; the script reads only the date, the host and the place.
