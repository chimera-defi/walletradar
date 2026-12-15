# Affiliate links and sponsor slots

`frontend/src/lib/outbound-links.json` lists the vendors whose product links can carry a tracking link. `link: null` means the plain official link is used.

## Turn one on
1. Join the vendor's program and copy the tracking link it issues.
2. Paste it as that vendor's `link` (full `https://` URL) and open a PR. The "paid link" label, `rel="sponsored noopener"` and the disclosure line appear by themselves.
3. Add a [CHANGELOG.md](../CHANGELOG.md) line.

Every product row in `data/tables/*.md` has an entry (`link: null` until a program is joined); `tests/outbound.test.ts` fails on a row without one, so a new product or category needs its host added here. One entry covers every product link on that host. To cover or exclude a single page, add a `host/path` entry, such as `gate.com/card`.

## Rules
- Only "visit site" links on product rows and product pages: Explore, the product page, and the first-column product link in the comparison tables on `/docs/<category>`. Source links, articles and structured data stay plain.
- Scoring, sorting and inclusion never read this file; `tests/outbound.test.ts` checks it.
- No redirect pages and no third-party ad scripts. The domain had a malware false positive (#57), and the CSP blocks them.

## Sponsor slots
`frontend/src/lib/sponsors.json` has three slots: `detail` (end of a product page's sidebar), `explore` (below the results) and `article` (end of an article). `null` shows nothing. To sell one, set it to `{ "name": "...", "text": "...", "url": "https://..." }` and set it back to `null` when the booking ends. It is one text link labelled "Sponsor": no script, image or iframe. A sponsor gets no say in scores, ranks or text.

## Click counts
A click on a product or sponsor link sends a GA4 `click` event (`event_category` `outbound`, with `link_url` and `link_text`; `frontend/src/lib/analytics.ts`, `trackOutboundLink`) to the site's Google Analytics property. Counts come from GA4: Reports, Engagement, Events, `click`, split by `link_url`. No cookie is set by us and no identifier is sent by us; GA4 applies its own collection rules.

The site no longer runs on Amplify, so the old access-log count (`bun scripts/count_clicks.js <access-log.csv>`, from the `/click.txt` request) has no new data; it stays for logs saved before the move.
