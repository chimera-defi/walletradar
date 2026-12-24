# wr-unver-other-1224 — read 2026-12-24
## Changes
- `data/tables/PERP_DEXES.md` | Gains Network | Token | GNS | GAINS | https://docs.gains.trade/what-is-gains-network/summary | 2026-12-24
- `data/tables/PERP_DEXES.md` | Gains Network | Sources note | GNS token live | $GAINS token live | https://docs.gains.trade/what-is-gains-network/summary | 2026-12-24
- `data/tables/CRYPTO_CARDS.md` | Slash Platinum Card | Cash Back | 1.5-2% | Up to 2% | https://www.slash.com/pricing | 2026-12-24
- `data/tables/CRYPTO_CARDS_DETAILS.md` | Slash | conflict row, verification log, fact-check sources | Free 1.5% / Pro 2% | Up to 2% on both Free and Pro | https://www.slash.com/pricing | 2026-12-24
- `data/tables/RAMPS_DETAILS.md` | Licences note | re-check status | matched 2026-10-15 | re-checked 2026-12-24, all 9 rows match | https://www.esma.europa.eu/sites/default/files/2024-12/CASPS.csv | 2026-12-24
## Named checks
- ESMA MiCA CASP register: all nine licence rows match on entity, home state and authorisation date (Coinbase, CoinGate, BitPay, Banxa, Simplex, MoonPay, Coinify, Ramp, Robinhood Europe).
- QR use cases: YODL, NOWPayments, Flexa and BitPay pages and Coinbase's migration docs support the listed recommendations; Alchemy Pay returned only a JS shell, so its use-case claims stay unverified.
- pump.fun fees page lists SOL thresholds (420 and 98,240 SOL) but not $85k/$20M; no change. Flap docs confirm 80% supply graduation; PancakeSwap destination not on page read. Pons v3 fees/buyback pages did not state an 80% burn; no change.
- `sync_table_scores.js --write` reported clean; frontend smoke test passed.
## Still unverified
- 403/429/JS or unreachable official hosts, not retried per rules: Coinbase loans/help/cards, Kamino main site, Kraken Borrow/Card, Binance Loans, Gate/Gate US, MEXC, Payy, RedotPay, Hi Card, Bybit, Uphold, Revolut, Transak, Banxa, Alchemy Pay, Kalshi PDF, pump.fun homepage, Raydium/Meteora shells, PredictIt/Myriad help, Coinbase Commerce closure date.
- Not published or conflicting on pages read: Fluid/Kamino/Maple/Binance/Kraken Borrow and most card/ramp fee, region, custody and US-status cells; Coinmama/Guardarian/Utorg/Coinify/Changelly/Simplex minimum fees; MoonPay 160 vs 180; Fold FX/ATM; Kast annual fee; Bleap MX/BR/CO; Kolo 160 vs 170; Solid/Pulsar business support; Avici FX/cashback; Ready/Bleap/Meow/MetaMask/Kraken/Plutus details.
- Perp DEX: Vest model/token, tradeXYZ/GMX collateral, edgeX BTC leverage, GRVT deposit chains, US access for Hyperliquid/edgeX/ApeX/Vest/GMX/Pacifica, press-sourced airdrop statuses, trade.xyz/Aster notes, DefiLlama pipeline columns.
- Prediction markets: Kalshi state availability/fee PDF, Opinion collateral, Myriad/PredictIt/Manifold US access and terms, Azuro collateral/fees/custody/licences; `LENDING_DETAILS.md` and `PERP_DEXES_DETAILS.md` do not exist.
