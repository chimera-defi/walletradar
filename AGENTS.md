# WalletRadar Agent Guide

Mission: independent, source-linked comparison of wallets, cards, ramps, perp DEXes, crypto lenders and token launchpads for developers and crypto users. No pay-to-rank.

Static Next.js site (`frontend/`) generated from the markdown comparison tables in `data/tables/`. Product data and scoring live in the docs; code only parses and renders them.

## Layout
- `data/tables/*.md`: data tables (`SOFTWARE_WALLETS`, `HARDWARE_WALLETS`, `CRYPTO_CARDS`, `RAMPS`, `QR_PAYMENTS`, `PERP_DEXES`, `LENDING`, `LAUNCHPADS`, `PREDICTION_MARKETS` + `*_DETAILS`). `docs/site/*.md`: site pages (`ABOUT`, `GLOSSARY`, `DATA_SOURCES`). Root `*.md`: `README`, `CONTRIBUTING`, `CHANGELOG`, `AGENTS`, `CLAUDE`. Which files the site renders: `frontend/src/lib/markdown.ts`.
- `frontend/`: the app (static export to `out/`). `scripts/`: data tooling, see `scripts/README.md`. `tests/`: vitest unit tests. `data/`, `articles/`: inputs. `docs/`: maintainer docs, index in `docs/README.md`.
- Scoring methodology and the update workflow: `CONTRIBUTING.md`. Do not restate it elsewhere.

## Commands (Bun only)
- Setup/dev: `cd frontend && bun install && bun run dev`
- Verify from `frontend/`, in order: `bun run lint`, `bun run type-check`, `bun run test` (data smoke test), `bun run build`; from the repo root `bun install && bunx vitest run tests/`.
- After editing a score table: `bun scripts/sync_table_scores.js --write`, then re-run the smoke test.
- Weekly data refresh and merchant feed run from `.github/workflows/`; scripts are in `scripts/`.

## Invariants
- No data-loss restructures: keep existing rows/columns unless removal is approved.
- Chains are networks, not token counts. Use conservative labels (`Multi-chain`, `Unknown`) over invented precision; `~` for volatile values.
- Source order: official docs/site, then GitHub, then trusted structured sources. Distinguish open-source / source-available / proprietary.
- A value that appears in several docs must stay consistent; the smoke test enforces table shape and score math.
- Never report results you did not verify; confirm generated artifacts exist and parse.

## Gotchas
- Static export on GitHub Pages (`.github/workflows/pages.yml`, `npm ci` from `frontend/package-lock.json`; local work uses Bun, `bun.lock`). Pages sends no custom headers: the CSP and referrer policy are `<meta>` tags in `frontend/src/app/layout.tsx` (keep them in step with `customHttp.yml`, kept for an Amplify rollback), and an inline frame-buster replaces `X-Frame-Options`. The custom domain is set in the repo's Pages settings; `frontend/public/CNAME` mirrors it.
- Theme: use CSS-variable classes (`text-foreground`, `bg-card`, `border-border`), never hardcoded Tailwind colors; they break the light/dark toggle.
- Use `next/image`, not `<img>`. OG images are 1200x630. Social networks skip SVG, so page metadata points at PNGs: `og-image.png` unless `getOgImagePath` in `seo.ts` maps the slug; `bun run generate-og` (`frontend/scripts/generate-og-images.js`) writes the six table PNGs (software wallets, hardware wallets, crypto cards, ramps, QR payments, prediction markets), explore, the how-it-works article PNG and a PNG for each `public/og/articles/*.svg` (`--only=articles` for just those), and the default PNG only when missing or with `--force`; commit what it changes, and `frontend-ci.yml` fails if a listed PNG is missing.
- Renaming a data file or route: update `markdown.ts`, `wallet-data.ts`, `seo.ts`, sitemap, nav/footer, OG script, then `rg` for the old name.

## Git and attribution (enforced by CI)
- Branch + PR only; never push to `main`. One task per PR.
- Commit header `type(scope): subject` and trailer `Co-authored-by: Chimera <chimera_defi@protonmail.com>`.
- PR body follows `.github/pull_request_template.md`: `**Agent:** <actual model>`, `**Co-authored-by:** Chimera <chimera_defi@protonmail.com>`, and the Summary / Original Request / Changes Made / Testing & Verification sections.
- External contributors (PRs from forks) are exempt from the commit-message and PR-attribution checks; Build & Lint and Vitest still apply. Maintainer fix-up commits pushed to a fork branch follow the agent rules anyway.
