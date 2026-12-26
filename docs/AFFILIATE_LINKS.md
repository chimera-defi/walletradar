# Affiliate links and sponsor slots

`frontend/src/lib/outbound-links.json` lists the vendors whose product links can carry a tracking link. `link: null` means the plain official link is used.

## Turn one on
1. Join the vendor's program and copy the tracking link it issues.
2. Paste it as that vendor's `link` (full `https://` URL) and open a PR. The "paid link" label, `rel="sponsored noopener"` and the disclosure line appear by themselves (a new page that renders `ProductLink` must also render `AffiliateDisclosure`; a test checks it).
3. Add a [CHANGELOG.md](../CHANGELOG.md) line.

Keys that cover more than the program's own product, or that are easy to miss:
- `shop.ledger.com` is Ledger Live and the CL Card, `ledger.com` is the hardware rows: set `shop.ledger.com` only if the program link should cover the app and card.
- Blockstream Jade needs both `blockstream.com` and `store.blockstream.com` (Jade Plus).
- Use `dydx.xyz` for dYdX and `pro.edgex.exchange` for edgeX: the table rows link there.

Every product row in `data/tables/*.md` has an entry (`link: null` until a program is joined); `tests/outbound.test.ts` fails on a row without one, so a new product or category needs its host added here. One entry covers every product link on that host. To cover or exclude a single page, add a `host/path` entry, such as `gate.com/card`.

## Rules
- Only "visit site" links on product rows and product pages: Explore, the product page, and the first-column product link in the comparison tables on `/docs/<category>`. Source links, articles and structured data stay plain.
- Scoring, sorting and inclusion never read this file; `tests/outbound.test.ts` checks it.
- No redirect pages and no third-party ad scripts. The domain had a malware false positive (#57), and the CSP blocks them.

## Sponsor slots
`frontend/src/lib/sponsors.json` has three slots: `detail` (end of a product page's sidebar), `explore` (below the results) and `article` (end of an article). `null` shows nothing. To sell one, set it to `{ "name": "...", "text": "...", "url": "https://..." }` and set it back to `null` when the booking ends. It is one text link labelled "Sponsor": no script, image or iframe. A sponsor gets no say in scores, ranks or text.

## Click counts
Every click on a product or sponsor link (left or middle click) sends a GA4 `product_click` event with `link_domain` and `link_place` (`countClick` in `frontend/src/lib/analytics.ts`). Counts come from GA4: Reports, Engagement, Events, `product_click`, split by those two parameters once each is registered as an event-scoped custom dimension (Admin, Custom definitions). Links inside docs tables also send the `click` event (`event_category` `outbound`, `link_url`, `link_text`). The event carries no personal data from us; GA4's own cookies and collection rules apply.
