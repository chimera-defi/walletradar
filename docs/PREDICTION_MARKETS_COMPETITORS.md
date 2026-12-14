# Prediction-market listing sites and trackers

Compiled 2026-12-14 from web search results and the linked pages; several sites (DefiLlama, CoinGape, Armchair Trader, Polymarket Analytics) refused scripted fetches, so their rows rest on search-result text, and descriptions are the sites' own claims. Except DefiLlama (the source of our volume, listing and raise columns, see `data/tables/PREDICTION_MARKETS.md`), these sites are context only, not data sources.

| Site | What it lists | Angle | What our table adds |
|------|---------------|-------|---------------------|
| [DefiLlama prediction-market category](https://defillama.com/protocols/prediction%20market) | Venues with volume, listing date, raises | Protocol metrics; its [research note](https://defillama.com/research/spotlight/are-prediction-markets-still-hot) puts weekly category volume at a $5.01B peak (week of 2026-06-29), per search text | No access, collateral or status columns |
| [Polymarket Analytics](https://polymarketanalytics.com) | Polymarket markets and traders | Whale tracking, volume rankings, dashboards; Polymarket-centred (per CoinGape) | Venue comparison |
| Dune dashboards (Kalshi + Polymarket) | Per-venue trade data | Query-built; totals differ with each author's logic | One venue table with sources |
| [Predictions.io](https://decrypt.co/376808/same-election-question-two-different-odds-predictions-io-launches-free-cross-venue-comparison-tools) (launch press release) | Markets across Kalshi, Polymarket, Manifold (9,700+ per the release) | Cross-venue odds gaps on the same question | Chain, collateral, access, status |
| [CoinGape tools roundup](https://coingape.com/best-prediction-market-tools/) | Reviews of trackers and aggregators, Oddpool among them | Editorial; stresses data quality, latency, venue coverage, export access | A venue table rather than a tool list |
| [The Armchair Trader](https://www.thearmchairtrader.com/brokers/a-comparison-site-for-prediction-markets/) | Article about the iPredicta comparison site | Editorial, broker-review angle | Data-refreshed rows |

## What our table keeps

- One row per venue with chain or region, collateral, US access and status side by side.
- Volume, listing month and latest raise with as-of date and source.
- Play-money and paused venues kept and labelled (Manifold, Azuro).

## Not read directly

Oddpool and iPredicta are named in the pages above only. pm.wiki redirects to a social account and is left out.
