# Wallet Comparison Frontend

A developer-focused crypto wallet comparison website generated from Markdown files using Next.js.

## Features

- **Markdown-to-website:** converts Markdown files to Next.js pages with tables of contents and GFM
- **Responsive, themeable UI:** Next.js 16, Tailwind CSS, Lucide icons and CSS-variable light/dark themes
- **Interactive explorer:** filter and compare wallets, cards and ramps
- **SEO:** metadata, structured data, OG images and a generated sitemap

## Quick Start

```bash
bun install
cp .env.example .env.local   # optional; brand profile values only
bun run dev                  # http://localhost:3000
bun run build                # static export to out/
bun run start                # preview out/
```

For multiple brand/domain profiles:

```bash
cp brand-exports.example.json brand-exports.json
bun run export:brands        # writes out-brands/<id>/
```

Use Node.js 22 and Bun 1.3+. The static preview also needs Python 3. Stop the dev server before previewing, since both use port 3000.

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Root layout with nav/footer
│   │   ├── page.tsx         # Home page
│   │   ├── explore/         # Interactive explorer
│   │   ├── docs/[slug]/     # Document pages
│   │   ├── wallets/[type]/[id]/  # Per-product pages
│   │   ├── companies/       # Company pages
│   │   ├── articles/        # Articles
│   │   ├── glossary/        # Glossary
│   │   ├── sitemap.ts, robots.ts, manifest.ts
│   │   ├── not-found.tsx    # 404 page
│   │   └── globals.css      # Global styles + prose styling
│   ├── components/          # Navigation, Footer, EnhancedMarkdownRenderer,
│   │                        # TableOfContents, WalletCard, ...
│   └── lib/
│       ├── markdown.ts      # Markdown document loading
│       ├── wallet-data.ts   # Table parsing for /explore
│       ├── scoring.js       # Score and recommendation computation
│       ├── seo.ts           # SEO helpers
│       └── utils.ts         # Utility functions
├── scripts/                 # Build, smoke-test and OG image scripts
├── public/                  # Static assets, OG images
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── next.config.js
```

## Content Management

The frontend reads Markdown files from the repository root, `data/tables/` and `docs/site/` (the repo-relative paths below):

| File | Page URL |
|------|----------|
| `README.md` | `/docs/readme` |
| `docs/site/ABOUT.md` | `/docs/about` |
| `data/tables/SOFTWARE_WALLETS.md` | `/docs/software-wallets` |
| `data/tables/SOFTWARE_WALLETS_DETAILS.md` | `/docs/software-wallets/#details` |
| `data/tables/HARDWARE_WALLETS.md` | `/docs/hardware-wallets` |
| `data/tables/HARDWARE_WALLETS_DETAILS.md` | `/docs/hardware-wallets/#details` |
| `data/tables/CRYPTO_CARDS.md` | `/docs/crypto-cards` |
| `data/tables/CRYPTO_CARDS_DETAILS.md` | `/docs/crypto-cards/#details` |
| `data/tables/RAMPS.md` | `/docs/ramps` |
| `data/tables/RAMPS_DETAILS.md` | `/docs/ramps/#details` |
| `data/tables/QR_PAYMENTS.md` | `/docs/qr-payments` |
| `data/tables/QR_PAYMENTS_DETAILS.md` | `/docs/qr-payments/#details` |
| `data/tables/PERP_DEXES.md` | `/docs/perp-dexes` |
| `data/tables/LENDING.md` | `/docs/lending` |
| `data/tables/LAUNCHPADS.md` | `/docs/launchpads` |
| `data/tables/PREDICTION_MARKETS.md` | `/docs/prediction-markets` |
| `data/tables/PREDICTION_MARKETS_DETAILS.md` | `/docs/prediction-markets/#details` |
| `docs/site/DATA_SOURCES.md` | `/docs/data-sources` |
| `docs/site/GLOSSARY.md` | `/glossary` (not in `DOCUMENT_CONFIG`; see `src/lib/markdown.ts`) |
| `CONTRIBUTING.md` | `/docs/contributing` |
| `CHANGELOG.md` | `/docs/changelog` |

The full list and metadata live in `DOCUMENT_CONFIG` in `src/lib/markdown.ts`; `DETAILS_FILES` maps `*_DETAILS.md` files rendered inside their category page.

### Wallet data tables (used by `/explore`)

The exploratory pages parse the **markdown tables** in `data/tables/` via `src/lib/wallet-data.ts`. The header row of each file is the parser contract. If you change a table's column order, update the parser, run the score sync and tests described in [CONTRIBUTING.md](../CONTRIBUTING.md#score-sync-workflow), and check column meanings in "Column Definitions" in `SOFTWARE_WALLETS_DETAILS.md` and `HARDWARE_WALLETS_DETAILS.md` and in the Legend of the cards, ramps and QR tables.

Tables parsed by `/explore`:

- `data/tables/SOFTWARE_WALLETS.md`
- `data/tables/HARDWARE_WALLETS.md`
- `data/tables/CRYPTO_CARDS.md` (the Card column links to the provider site, `[**Card Name**](url)`)
- `data/tables/RAMPS.md`
- `data/tables/QR_PAYMENTS.md`

`bun run test` runs the lightweight smoke test in `frontend/scripts/smoke-test-wallet-data.js` for table header/structure drift.

### Adding New Documents

1. Add a new Markdown file (datasets in `data/tables/`, site pages in `docs/site/`).
2. Update `DOCUMENT_CONFIG` in `src/lib/markdown.ts`:

```typescript
'docs/site/NEW_FILE.md': {  // path relative to the repo root; the slug comes from the basename
  title: 'Page Title',
  description: 'Brief description',
  category: 'comparison' | 'research' | 'guide' | 'other',
  order: 6,
},
```

3. Rebuild the site.

For a new comparison category, follow [docs/ADDING_A_CATEGORY.md](../docs/ADDING_A_CATEGORY.md).

## Deployment

The site is a static export (`out/`) deployed to GitHub Pages by `.github/workflows/pages.yml` on merge to `main`. `amplify.yml` and `customHttp.yml` remain for an Amplify rollback. Pages sends no custom headers, so the CSP and referrer policy are `<meta>` tags in `src/app/layout.tsx` (keep them in step with `customHttp.yml`) and an inline frame-buster replaces `X-Frame-Options`; see [AGENTS.md](../AGENTS.md) ("Gotchas").

Build-time branding uses environment variables: `NEXT_PUBLIC_BRAND_NAME`, `NEXT_PUBLIC_BRAND_SHORT_NAME`, `NEXT_PUBLIC_BASE_URL`, `NEXT_PUBLIC_UTM_SOURCE`, and optional overrides such as `NEXT_PUBLIC_GITHUB_URL`. See `amplify.yml` and `.env.example`. `bun run export:brands` exports each profile to `out-brands/<id>/`.

## Technology Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS
- **Markdown:** react-markdown + remark-gfm + rehype plugins
- **Icons:** Lucide React
- **TypeScript:** full type safety

## Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start development server |
| `bun run build` | Build the static export for production (includes compare images and redirects) |
| `bun run export:brands` | Build and export one static artifact per brand profile |
| `bun run start` | Preview the static export locally |
| `bun run lint` | Run ESLint |
| `bun run type-check` | Run TypeScript checks |
| `bun run test` | Run wallet data smoke tests |
| `bun run generate-og` | Generate page-specific OG images |
| `bun run generate-image-sizes` | Write `src/lib/article-image-sizes.json` from the PNGs in `public/articles/` |
| `bun run check-links` | Check internal links, assets and anchors in the static export (`out/`) |

The unit tests use the root package's dependencies. Run `bun install` and `bunx vitest run tests/` from the repository root.

## Customization

### Colors

Edit CSS variables in `src/app/globals.css`:

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --background: 0 0% 100%;
  /* ... */
}
```

### Typography

Markdown styling is in `src/app/globals.css` under `.prose-wallet` classes.

### Navigation

Update `navItems` in `src/components/Navigation.tsx` to change the header menu.

## Analytics & Privacy

Google Analytics 4 (GA4) is integrated with lazy-loaded scripts and event tracking:

- **Measurement ID:** `G-L6ZV569CMN`, hardcoded in `layout.tsx` and `lib/analytics.ts` (`NEXT_PUBLIC_GA_MEASUREMENT_ID` in `.env.example` is not read by the code)
- **Config:** `layout.tsx` — gtag + config with `lazyOnload`; initial page_view + `referral_detected` event
- **Route tracking:** `GoogleAnalytics.tsx` — page_view on client-side navigation (SPA)
- **Events:** `lib/analytics.ts` — search, outbound link clicks, share, copy_link, product_click

**Tracked events:**

| Event | Trigger | Params |
|-------|---------|--------|
| page_view | Initial load (config) + route change | page_path |
| referral_detected | Initial load | referrer_host, referrer_path, traffic_source, traffic_medium, is_ai_referrer |
| search | User selects search result | search_term |
| click (outbound) | External link click | event_category, event_label, link_url, link_text |
| share | Social share button | method, content_type, item_id |
| copy_link | Copy link button | link_url |
| product_click | Product or sponsor link click | link_domain, link_place |

## SEO Features

| Feature | Notes |
|---------|-------|
| Meta tags | Title, description, keywords |
| Open Graph and Twitter Cards | Full OG tags, summary large image cards |
| Structured Data | Organization, WebSite, FAQPage, Article, BreadcrumbList, ItemList, DefinedTermSet, product schemas |
| Sitemap and robots.txt | Dynamic generation via `sitemap.ts`, `robots.ts` |
| Canonical URLs | Trailing slashes enabled |
| Dynamic keywords | Content-based keyword generation |
| Reading time | Calculated from content |
| DNS prefetch hints | Google Analytics domains |
| Lazy loading | Images in markdown content |
| Search/filter | Client-side doc filtering |

`src/lib/seo.ts` exports `getOgImagePath`, `getSocialShareUrls`, `calculateReadingTime`, `formatReadingTime`, `optimizeMetaDescription`, `generateKeywords`, `generateWalletKeywords`, structured-data helpers (`generateBreadcrumbSchema`, `generateFAQSchema`, `generateItemListSchema`, `generateWalletProductSchema`) and plain-text/FAQ helpers.

## Social Sharing & Ads

### OG Images

`bun run generate-og` writes page PNGs to `public/`; the default `/og-image.png` is only written when missing or with `--force`. Pages use `/og-image.png` unless `getOgImagePath` in `src/lib/seo.ts` maps the slug. Articles can have their own image under `/og/articles/`; each article SVG is rendered to a PNG of the same name. Commit what changes. `.github/workflows/frontend-ci.yml` fails if a PNG on its list is missing (the QR table PNG and the How Wallet Radar works PNG are not on it):

| Image | File |
|------|------|
| Software Wallets (table) | `/og-software-wallets-table.png` |
| Hardware Wallets (table) | `/og-hardware-wallets-table.png` |
| Crypto Cards (table) | `/og-crypto-cards-table.png` |
| Ramps (table) | `/og-ramps-table.png` |
| QR Payments (table) | `/og-qr-payments-table.png` |
| Prediction Markets (table) | `/og-prediction-markets-table.png` |
| Explore | `/og-explore.png` |
| Default | `/og-image.png` |
| Article: How Wallet Radar works | `/og/articles/how-wallet-radar-works.png` |
| Other mapped articles (from their SVG) | `/og/articles/*.png` |

Run it after changing table data or adding a category, and commit the PNGs it changes. To give a page its own OG image, add it to `getOgImagePath`.

### Social Sharing Component

The `<SocialShare>` component is included on all document pages with Twitter/X, Facebook, LinkedIn, Email and Copy link buttons.

### Validators and Campaign URLs

After building, test pages with the official validators:

- Twitter: https://cards-dev.twitter.com/validator
- Facebook: https://developers.facebook.com/tools/debug/
- LinkedIn: https://www.linkedin.com/post-inspector/

The generated table PNGs show the data tables and can be used as ad creatives. Add UTM parameters manually (the build-time default `utm_source` comes from `NEXT_PUBLIC_UTM_SOURCE` in `src/lib/brand.ts`):

```
https://walletradar.org/docs/software-wallets/?utm_source=twitter&utm_medium=social&utm_campaign=software_dec2025
```

```bash
bun run generate-og              # regenerate all OG images
bun run generate-og -- --force   # also force the default image
```

## License

[Business Source License 1.1](../LICENSE) (BUSL-1.1). Source available, not open source. See the [root README](../README.md#license).
