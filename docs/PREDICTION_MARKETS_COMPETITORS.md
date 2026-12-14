# Prediction-market listing sites and trackers

Read 2026-12-14 from public pages and press coverage (links below). Descriptions are each site's own claims. We link these sites for context only: they are not data sources for our tables (our volume, listing and raise columns come from DefiLlama; see `docs/site/DATA_SOURCES.md`).

| Site | What it lists | Angle | Gap our table fills |
|------|---------------|-------|---------------------|
| [DefiLlama prediction-market category](https://defillama.com/protocols/prediction%20market) | On-chain venues with volume, listing date, raises | Protocol metrics; its [research note](https://defillama.com/research/spotlight/are-prediction-markets-still-hot) puts the category's weekly volume peak at $5.01B (week of 2026-06-29) | No access, collateral or status columns; no Kalshi-style regulated venues beyond what it tracks |
| [Polymarket Analytics](https://polymarketanalytics.com) | Polymarket markets and traders | Whale tracking, volume rankings, dashboards | One venue only |
| Dune dashboards (Kalshi + Polymarket) | Per-venue trade data | Query-built; totals differ with each author's logic | No single official figure; not a venue comparison |
| [Predictions.io](https://decrypt.co/376808/same-election-question-two-different-odds-predictions-io-launches-free-cross-venue-comparison-tools) | Markets across Kalshi, Polymarket, Manifold (9,700+ per its launch release) | Cross-venue price gaps on the same question | Compares odds, not venues: no collateral, chain, access or fees |
| [CoinGape tools roundup](https://coingape.com/best-prediction-market-tools/) | Reviews of trackers and aggregators | Editorial guide; stresses data quality, latency, venue coverage, export access | A list of tools, not a venue table |
| [The Armchair Trader comparison](https://www.thearmchairtrader.com/brokers/a-comparison-site-for-prediction-markets/) | Venues from a broker-review angle | Editorial | Not refreshed from data |
| [pm.wiki](https://pm.wiki/compare/agg-market-vs-metaforecast) | Side-by-side tool pages (Agg Market, Metaforecast, Whales Market) | Tool-vs-tool comparison | Compares tools, not venues |

## What our table keeps that these do not

- One row per venue with chain or region, collateral, US access and status side by side.
- Volume, listing month and latest raise with the as-of date and source on the page.
- Play-money and paused venues kept and labelled (Manifold, Azuro).

## Not checked

Oddpool and iPredicta did not appear in the search results read; add them after a direct read of their pages.
