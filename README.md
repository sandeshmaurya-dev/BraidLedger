# BraidLedger

**Braid pricing, minus the guesswork.**

BraidLedger is a production-ready static website for braiders and clients, written for a US/UK/CA/AU audience with US price data as the reference market. It combines two calculator intents — *how much should I charge for braids* (braiders) and *how much do braids cost* (clients) — with 2026 price benchmarks for 20 styles, state-by-state estimates for all 50 states plus Washington, DC, and eight long-form guides.

The site is built to earn organic and AI-search traffic and to be monetized without dark patterns: every calculator runs entirely in the browser, every third-party script is opt-in, and the default build makes **zero third-party requests**.

- **Brand:** BraidLedger
- **Default domain:** `https://braidledger.com` (configurable via `PUBLIC_SITE_URL`)
- **Stack:** Astro 7 (static output), vanilla CSS, self-hosted fonts, minimal client JS, Sharp for images/icons/OG cards
- **Output:** 93 HTML pages plus feeds, sitemaps, AI-readable indexes, OG cards and `ads.txt`

---

## What's in the box

### Calculators (no backend, no accounts)

| Tool | Route | Who it's for | What it does |
| --- | --- | --- | --- |
| Braid pricing calculator | `/braid-pricing-calculator/` | Braiders | Suggested quote, cash floor, deposit and balance, effective hourly pay, full cost breakdown, local market comparison. Settings persist in `localStorage` on the visitor's device. |
| Braid cost calculator | `/braid-cost-calculator/` | Clients | Typical price range, chair-time range, hair packs and hair budget, hair-included vs. service-only comparison, state adjustment. Nothing is saved. |
| Take-home calculator | embedded on the pricing page | Braiders | Gross revenue, take-home pay after costs and tax reserve, and break-even clients per week. |

Both calculators accept URL query parameters so results can be deep-linked and shared, have copy-to-clipboard summaries, and the pricing calculator prints as a clean quote sheet.

- Pricing params: `style, size, length, hair, hours, packs, packCost, hourly, overhead, billable, supplies, extras, fee, margin, deposit, state`
- Cost params: `style, size, length, state, hair`

### Content and data

- **20 braid styles** across four groups (braids, cornrows & kids, twists, locs). Twelve benchmarks are labelled **published** (sourced from salon-menu indexes and pricing guides); eight are labelled **modeled** from chair time, hair packs, and nearby published styles.
- **51 state pages** (`/braid-cost/<state>/`), adjusting national ranges by the US Bureau of Economic Analysis 2025 Regional Price Parities (US = 100).
- **8 guides** in `src/data/guides/`, covering pricing, client costs, knotless pricing, hair packs, booth rent vs. commission, price increases, deposits/cancellation, and a tax/licence checklist.
- **Trust and legal pages:** About, Methodology & data, Advertise / sponsor, Privacy, Terms, Disclaimer, plus a helpful 404.

### SEO and AI-search readiness

- Per-page canonical URLs, meta descriptions, Open Graph/Twitter tags, and generated 1200×630 OG cards (`/og/<slug>.png`, rendered with Sharp at build time).
- JSON-LD structured data (Article, FAQPage, BreadcrumbList, WebSite, WebApplication, etc.).
- `sitemap-index.xml` via `@astrojs/sitemap`; `robots.txt` explicitly welcomes search and AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot and others) and points at the sitemap.
- `rss.xml` for the guides feed.
- `llms.txt` (curated map with key facts) and `llms-full.txt` (expanded Markdown for every style, state and guide, generated from the same calculator engine so numbers never drift).
- Direct answers, comparison tables, formulas and checked sources across the guides and data pages.

### Monetization and privacy

- Configurable ad slots (`top`, `inArticle`, `sidebar`) for Google AdSense. Nothing is emitted unless a valid publisher ID **and** a slot ID are configured at build time.
- `ads.txt` is generated automatically from the same config.
- Labelled placeholder boxes for design review when `PUBLIC_AD_PLACEHOLDERS=1`.
- A first-party consent banner gates optional scripts (AdSense, Plausible analytics) behind an explicit choice; "Essential only" keeps the calculators fully functional and loads nothing optional.
- Optional cookieless analytics (Plausible, self-hosted or hosted).
- A direct sponsor page (`/advertise/`) for enquiries that don't depend on ad networks.

> **EEA/UK note:** the built-in consent banner is a lightweight first-party gate, not a Google-certified CMP. If you serve AdSense to EEA/UK visitors, pair it with a Google-certified CMP. See [`DEPLOYMENT.md`](./DEPLOYMENT.md) → "Consent, CMP and privacy".

### Design

Cobalt, navy ink and marigold on cool paper: Archivo display type, Manrope body copy, IBM Plex Mono figures, a photo-led home hero with a price tag, a price board directly under the hero, asymmetric calculator paths, ruled editorial guide rows, braid-strand SVG motifs, 1px rules and tables, and a dark "quote sheet" result panel. The header is the wordmark plus three links only, with no tiny eyebrow labels, no italics, no invented stats or reviews, and no matching card grids. Fully responsive for phones and tablets, with print styles for quotes.

---

## Quick start

**Requirements:** Node.js **22.12 or newer** (developed on Node 24) and npm. For the end-to-end tests, a local Chrome or Edge installation (Playwright drives the system browser; no browser download is needed).

```bash
npm install
npm run dev        # local dev server at http://localhost:4321
npm run build      # static production build into dist/
npm run preview    # serve dist/ locally
```

Optional: copy `.env.example` to `.env` and edit before building.

```bash
cp .env.example .env
```

---

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Astro dev server. |
| `npm run build` | Build the static site into `dist/` (includes OG cards, sitemap, feeds, `llms*.txt`, `robots.txt`, `ads.txt`). |
| `npm run preview` | Serve the built `dist/` locally. |
| `npm run check` | Astro + TypeScript diagnostics (expected: 0 errors). |
| `npm test` | Unit tests for the calculation engine (`tests/calc.test.mjs`, 24 tests). |
| `npm run test:e2e` | End-to-end QA against `dist/` using system Chrome/Edge (requires a prior build). |
| `npm run verify` | `test` → `check` → `build` → `test:e2e`. Run this before every deploy. |
| `npm run gen:data` | Regenerate `src/data/states.json` and `src/data/styles.json` from `scripts/gen-states.mjs` and `scripts/gen-styles.mjs`. |
| `npm run gen:icons` | Regenerate icons (`public/icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `favicon-32.png`) with Sharp. |

---

## Configuration

Every setting is a **build-time** `PUBLIC_*` environment variable (or `.env` entry). Nothing here is secret — all values end up in static HTML. Changing any of them requires a rebuild and redeploy.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | `https://braidledger.com` (on Vercel: the project's production domain) | Canonical origin (no trailing slash). Drives canonical tags, OG URLs, sitemap, RSS, `robots.txt`, `llms.txt` and `ads.txt`. On Vercel the build falls back to `VERCEL_PROJECT_PRODUCTION_URL` when this is unset. |
| `PUBLIC_CONTACT_EMAIL` | `hello@braidledger.com` | Shown on the footer, privacy, terms, disclaimer, about, methodology, advertise and guide pages. |
| `PUBLIC_ADSENSE_CLIENT` | _(empty)_ | AdSense publisher ID, e.g. `ca-pub-1234567890123456`. Must match `ca-pub-` + 10–20 digits to enable ads. |
| `PUBLIC_AD_SLOT_TOP` | _(empty)_ | Numeric ad unit slot ID for top banners (home, calculators, styles index, states index, guides index, tools). |
| `PUBLIC_AD_SLOT_IN_ARTICLE` | _(empty)_ | Numeric slot ID for in-article units (pricing and cost calculator pages). |
| `PUBLIC_AD_SLOT_SIDEBAR` | _(empty)_ | Numeric slot ID for sidebar units (style, state and guide detail pages). |
| `PUBLIC_AD_PLACEHOLDERS` | `0` | Set to `1` to render labelled placeholder boxes in ad slots when no live unit is configured. For local design review or pre-approval previews. **Do not combine with a live publisher ID in production.** |
| `PUBLIC_PLAUSIBLE_DOMAIN` | _(empty)_ | Plausible domain (e.g. `braidledger.com`). Non-empty enables analytics after consent. |
| `PUBLIC_PLAUSIBLE_SRC` | `https://plausible.io/js/script.js` | Plausible script URL; point at a proxy or self-hosted instance if needed. |

See `.env.example` for the annotated list. `.env` is gitignored.

**Default build behaviour:** no publisher ID → no ad markup, no consent banner, `ads.txt` contains only comments. No Plausible domain → no analytics script. No third-party requests at all.

---

## Routes and pages

| Route | Pages | Notes |
| --- | --- | --- |
| `/` | 1 | Home: hero calculators, price index, style matrix, state band, guides, FAQs. |
| `/braid-pricing-calculator/` | 1 | Braider calculator + take-home calculator + methodology and FAQs. |
| `/braid-cost-calculator/` | 1 | Client estimator + knotless price matrix + FAQs. |
| `/braid-styles/` | 1 | Style index with price table and filters/links. |
| `/braid-styles/<slug>/` | 20 | Per-style price guide, size/length matrix, source basis and related links. |
| `/braid-cost/` | 1 | State index: price-level ranking, tiers and sample table. |
| `/braid-cost/<state>/` | 51 | State pages incl. Washington, DC; BEA RPP, local ranges and nearby states. |
| `/guides/` | 1 | Guide index. |
| `/guides/<slug>/` | 8 | Long-form guides with TOC, tables, formulas, checklists, scripts and FAQs. |
| `/tools/` | 1 | All tools in one place. |
| `/about/`, `/methodology/`, `/advertise/` | 3 | Trust and sponsorship pages. |
| `/privacy/`, `/terms/`, `/disclaimer/` | 3 | Legal pages. |
| `/404.html` | 1 | Not-found page (`noindex`). |
| `/robots.txt`, `/ads.txt`, `/llms.txt`, `/llms-full.txt`, `/rss.xml`, `/sitemap-index.xml`, `/og/*.png` | — | Generated at build time. |

**Total: 93 HTML pages.**

---

## Project structure

```text
braidledger/
├─ astro.config.mjs          # Static output, trailing slashes, sitemap
├─ package.json              # Scripts, dependencies, Node engine
├─ tsconfig.json             # Astro strict config (strictNullChecks off for JS data accessors)
├─ .env.example              # Annotated build-time configuration
├─ public/
│  ├─ _headers               # Security + cache headers (Netlify / Cloudflare Pages)
│  ├─ fonts/                 # 4 self-hosted woff2 files (Archivo, Manrope, IBM Plex Mono)
│  ├─ images/                # Responsive hero photo (WebP 640/960/1280 + JPEG fallback)
│  ├─ favicon.svg, favicon-32.png, icon-192.png, icon-512.png, apple-touch-icon.png
│  └─ manifest.webmanifest
├─ scripts/
│  ├─ gen-states.mjs         # BEA RPP data → src/data/states.json
│  ├─ gen-styles.mjs         # Style benchmarks → src/data/styles.json
│  └─ gen-icons.mjs          # PNG icons via Sharp
├─ src/
│  ├─ data/
│  │  ├─ states.json         # 51 jurisdictions, BEA 2025 RPP
│  │  ├─ styles.json         # 20 styles, 4 groups, benchmarks + sources
│  │  ├─ sources.json        # 7 cited sources
│  │  ├─ guides.mjs          # Guide index
│  │  └─ guides/<slug>.mjs   # One module per guide
│  ├─ lib/
│  │  ├─ calc.mjs            # Pure calculation engine (tested)
│  │  ├─ data.mjs            # Data accessors + shared FAQs
│  │  ├─ seo.mjs             # JSON-LD builders
│  │  └─ site.mjs            # Env config, nav, URL helpers
│  ├─ layouts/BaseLayout.astro
│  ├─ components/            # Calculator, CostCalculator, TakeHomeCalculator, AdSlot, ConsentBanner, etc.
│  ├─ pages/                 # Routes + robots.txt.ts, ads.txt.ts, llms*.txt.ts, rss.xml.js, og/[slug].png.ts
│  └─ styles/                # global.css, calculator.css, pages.css
└─ tests/
   ├─ calc.test.mjs          # Unit tests (24)
   ├─ e2e.mjs                # Full-site browser + static QA (31 checks)
   └─ screenshots/           # Generated review screenshots (gitignored)
```

---

## How the numbers and content work

### Calculation engine (`src/lib/calc.mjs`)

All pricing logic lives in one pure ESM module shared by the Astro pages at build time and by the browser calculators at runtime, plus `llms-full.txt`, the OG cards, and the tests. Nothing is duplicated.

- `computeProQuote` — braider quote: labor + hair + supplies + overhead share, grossed up by `1 − card fee − profit buffer`, rounded to $5; deposit, balance, effective hourly, cash floor, cost breakdown.
- `computeTakeHome` — gross revenue, direct and fixed costs, tax reserve, take-home pay, break-even clients per week.
- `getMarketRange` / `computeClientEstimate` — client-facing ranges adjusted by state RPP (national range × RPP ÷ 100, rounded to $5), hair packs, chair-time range, hair included vs. service-only.
- `buildQuoteText` / `buildClientEstimateText` — shareable clipboard summaries.

Default reference output (medium mid-back knotless braids, hair included, $40/hr target, $900 monthly overhead over 80 billable hours, 2.9% card fee, 15% buffer, 20% deposit): suggested quote **$400**, deposit **$80.00**, balance **$320.00**, market range **$200–$300**. The take-home default is **$31,599.60** (displayed `$31,600`) on **$76,800** gross.

### Editing data

- **Styles:** edit `scripts/gen-styles.mjs`, run `npm run gen:data`, then `npm run build`. This regenerates `src/data/styles.json` (benchmarks, size factors, chair hours, hair packs, sources, published/modeled flags).
- **States:** BEA RPP values live in `scripts/gen-states.mjs`; update them when a new BEA release lands and run `npm run gen:data`. Ranks and % differences from the US average are computed there.
- **Sources:** `src/data/sources.json`. Methodology copy on `/methodology/` describes how ranges are built — keep it in sync if you change the model.

### Editing and adding guides

Each guide is an independent module in `src/data/guides/<slug>.mjs` exporting metadata (`slug`, `title`, `description`, `category`, `deck`, `answer`, `sections`, `faqs`, `sources`, `relatedStyles`, `tools`, …) and is registered in `src/data/guides.mjs`, which applies the shared `updated` date. The page template is `src/pages/guides/[slug].astro` and section blocks are rendered by `src/components/GuideBlocks.astro`.

Supported block types: `p`, `list`, `table`, `callout`, `formula`, `styleMatrix`, `styleIndexTable`, `checklist`, `script`. Adding a new guide only requires a new module plus an entry in `guides.mjs` — the index, RSS feed, sitemap, `llms-full.txt`, OG card and internal links regenerate automatically.

> **Important:** figures hardcoded in guide prose (default quote, cost ranges, chair hours) mirror the calculator's default outputs. If you change the model or defaults, update those guide figures and run `npm run verify` — the unit and end-to-end tests assert the default values and key deep links.

---

## Testing and QA

```bash
npm test            # 24 unit tests for the calculation engine
npm run check       # Astro/TypeScript diagnostics (0 errors expected)
npm run build       # production build
npm run test:e2e    # browser + static QA against dist/
npm run verify      # all of the above in order
```

`tests/e2e.mjs` is a dependency-light harness that serves `dist/` itself and drives the system Chrome or Edge via `playwright-core`. Set `CHROME_PATH` if auto-detection fails. It verifies:

- **Static build:** page count (93), canonical/description/OG/JSON-LD on every page, zero broken internal links or assets, every referenced `/og/*.png` exists and is a real PNG, robots/sitemap/RSS/`llms.txt`/`llms-full.txt`/`ads.txt` presence and shape, no placeholder or template text leaks, no ad code or third-party scripts in the default build, indexability (only 404 is `noindex`).
- **Desktop (1440px):** home hero and schema, pricing calculator defaults and interactions (size/state, hair toggle, custom hourly with `localStorage` persistence, deep links, clipboard quote), cost calculator (defaults, toggles, URL sync, deep links, clipboard summary), take-home calculator, style/state/guide pages, index and trust pages, 404 status, console errors.
- **Tablet (820px):** horizontal-overflow checks and screenshots across key templates.
- **Mobile (390px):** overflow checks using `visualViewport.width` across templates, nav toggle, both calculators by tap, mobile quote bar, console errors.

The harness reads the canonical origin from the built `dist/index.html`, so it verifies custom domains (`PUBLIC_SITE_URL`) against themselves. Screenshots are written to `tests/screenshots/` for visual review and are gitignored.

---

## Ads, consent and privacy

- The built-in gate (`src/components/ConsentBanner.astro`) loads AdSense / Plausible **only** after the visitor chooses "Accept". If either is configured, the banner appears on every page until a choice is stored (`braidledger-consent-v1` in `localStorage`). Visitors can reopen it via the footer privacy control.
- With ads configured, only slots that have both a valid `PUBLIC_ADSENSE_CLIENT` and a matching slot ID render. `ads.txt` automatically includes `google.com, pub-…, DIRECT, f08c47fec0942fa0`.
- The pricing calculator stores settings under `braidledger-pro-settings-v1`; the cost calculator stores nothing. No inputs are sent anywhere.
- Legal pages are solid starting templates, not legal advice — review them for your jurisdiction and business entity. Contact details come from `PUBLIC_CONTACT_EMAIL`.

For AdSense approval flow, `ads.txt`, EEA/UK consent and CMP requirements, CSP headers, and post-deploy checks, see [`DEPLOYMENT.md`](./DEPLOYMENT.md).

---

## Data, attribution and content caveats

- **Salon price indexes** are snapshots of publicly listed menus or published guides, not audits or full-market surveys. Published vs. modeled benchmarks are labelled on every style page and in `llms.txt` / `llms-full.txt`.
- **BEA Regional Price Parities** (2025, released 2026-12-10) are used as the state price-level multiplier; state values are statewide averages and metros can differ. Source: U.S. Bureau of Economic Analysis.
- **Fees and taxes** (2.9% card fee, 25% tax reserve) are planning defaults, not quotes or tax advice. The IRS and SBA links in `sources.json` are general educational references.
- **No invented author credentials, reviews or testimonials** are used anywhere on the site. The About page speaks for the project, not fictional people.
- **Fonts** are self-hosted from Fontsource packages (Archivo, Manrope, IBM Plex Mono — SIL Open Font License). See each package's license for redistribution terms.
- **Hero photo:** "Woman with long box braids" by Thekehinde Ogunsanya on Pexels (Pexels License), served locally from `public/images/hero-braids-*` with a visible credit link in the hero. Pexels does not require attribution, but the credit and license note are kept here for maintenance.
- Update the `updated` date in `src/data/guides.mjs`, the data access dates in `src/data/sources.json`, and the "as of" dates when you refresh data.

---

## Deployment

The site builds to plain static files in `dist/` and can be hosted anywhere: Netlify, Cloudflare Pages, Vercel, GitHub Pages, S3 + CloudFront, or any static web server with a 404 handler.

Step-by-step instructions, host-specific settings, environment variables, AdSense/CMP guidance, Content Security Policy options, headers/caching and a post-deploy checklist are in [`DEPLOYMENT.md`](./DEPLOYMENT.md).
