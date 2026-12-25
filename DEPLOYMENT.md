# Deploying BraidLedger

BraidLedger is a fully static site. `npm run build` writes plain HTML, CSS, JS and assets into `dist/`; there is no server runtime, database or secret key. Any static host or CDN works.

This guide covers build settings, host-specific setup, environment configuration, AdSense and consent compliance, Content Security Policy, caching, and a post-deploy checklist.

---

## TL;DR

| Setting | Value |
| --- | --- |
| Node.js | **≥ 22.12** (repo includes `.nvmrc`; `package.json` sets `engines.node`) |
| Install command | `npm ci` (or `npm install` if no lockfile is committed) |
| Build command | `npm run build` |
| Publish / output directory | `dist` |
| Single-page app rewrite | **None** — this is a multi-page static site with real directories |
| 404 handling | Serve `dist/404.html` with HTTP status **404** for unknown paths |
| Build time | ~20–45 seconds including Sharp OG-card rendering |
| Preview locally | `npm run preview` (after `npm run build`) |

Before deploying, run the full local pipeline:

```bash
npm run verify   # unit tests → astro check → production build → end-to-end QA
```

The end-to-end suite needs a local Chrome or Edge; set `CHROME_PATH` if auto-detection fails. CI runners without a browser can still run `npm test`, `npm run check` and `npm run build`; install Chrome or run the e2e suite in a separate job if you want the browser checks in CI.

---

## Environment variables

Everything is configured at **build time** through `PUBLIC_*` variables (or a committed-to-environment `.env`). None are secret: values are compiled into static HTML. Changes only take effect after a rebuild and redeploy.

| Variable | Default | Notes |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | `https://braidledger.com` | Canonical origin, no trailing slash. Feeds canonical tags, OG URLs, `robots.txt`, sitemap, `llms*.txt`, RSS and `ads.txt`. **Set this to your real domain before launch.** |
| `PUBLIC_CONTACT_EMAIL` | `hello@braidledger.com` | Appears in the footer, legal pages, about, methodology, advertise and guide pages. Use an inbox you monitor. |
| `PUBLIC_ADSENSE_CLIENT` | _(empty)_ | AdSense publisher ID like `ca-pub-1234567890123456`. Must match `ca-pub-` + 10–20 digits. Empty = ads disabled. |
| `PUBLIC_AD_SLOT_TOP` | _(empty)_ | Numeric slot ID for top units. |
| `PUBLIC_AD_SLOT_IN_ARTICLE` | _(empty)_ | Numeric slot ID for in-article units. |
| `PUBLIC_AD_SLOT_SIDEBAR` | _(empty)_ | Numeric slot ID for sidebar units. |
| `PUBLIC_AD_PLACEHOLDERS` | `0` | `1` shows labelled placeholder boxes wherever no live unit is configured. **Use only for previews/design review, never alongside a live publisher ID in production.** |
| `PUBLIC_PLAUSIBLE_DOMAIN` | _(empty)_ | Enables Plausible analytics after consent. |
| `PUBLIC_PLAUSIBLE_SRC` | `https://plausible.io/js/script.js` | Override for self-hosted Plausible or a proxy. |

`.env.example` is the annotated reference; `.env` is gitignored. On your host, add variables in the project's environment settings so every deploy has them.

**Rebuild after changing any of these.** Hosts do not rebuild on env changes alone.

---

## Host-specific setup

### Netlify

1. New site → import the repository (or drag-and-drop a built `dist/` for a quick test).
2. Build command: `npm run build`; publish directory: `dist`.
3. Environment: `NODE_VERSION=22.12.0` (or rely on `.nvmrc`), plus the variables from the table above.
4. `public/_headers` is copied to `dist/_headers` and applied automatically (security headers + cache rules).
5. 404s: Netlify serves `404.html` from the publish root automatically.
6. Custom domain: add it in Domain management, then set `PUBLIC_SITE_URL` to the final HTTPS origin and redeploy.

### Cloudflare Pages

1. Create a Pages project connected to the repository.
2. Framework preset: Astro (or "None"); build command `npm run build`; output directory `dist`.
3. Settings → Environment variables: set the `PUBLIC_*` values for Production (and Preview if wanted). Set `NODE_VERSION` to `22.12.0` (or `22`) so the build image uses a supported Node.
4. `/_headers` is supported natively by Pages (rules are taken from `dist/_headers`).
5. 404s: Pages serves `404.html` with a 404 status automatically.
6. Custom domain: Pages → Custom domains. Then set `PUBLIC_SITE_URL` to the final origin and redeploy.

### Vercel

1. Import the repository; the Astro preset is detected. Build command `npm run build`, output directory `dist`.
2. Add the `PUBLIC_*` environment variables for Production (and Preview as needed). Node 22 is selected from `engines`/`.nvmrc`.
   If `PUBLIC_SITE_URL` is left unset, Vercel builds fall back to `VERCEL_PROJECT_PRODUCTION_URL` (the project's production domain) so canonical, OG, sitemap and robots URLs match the live host automatically.
3. Vercel does not read `_headers`. The repo ships `vercel.json` next to `package.json`, which replicates the security headers and cache rules from `public/_headers` and serves `/sw.js` at the root with the Monetag service-worker headers. If you change `_headers`, update `vercel.json` too:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" },
        { "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains" }
      ]
    },
    {
      "source": "/_astro/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    },
    {
      "source": "/fonts/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    },
    {
      "source": "/og/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    }
  ]
}
```

4. Vercel serves `404.html` for unknown paths automatically with a 404 status.
5. Add the production domain in Project → Domains, set `PUBLIC_SITE_URL` (optional on Vercel — the project's production domain is used automatically when it is unset), and redeploy.

### Generic static host (S3 + CloudFront, nginx, GitHub Pages, etc.)

- Upload the contents of `dist/`.
- Configure directory indexes so `/guides/` serves `/guides/index.html` (all internal links use trailing slashes).
- Configure the error document to serve `/404.html` with an HTTP **404** status (S3/CloudFront custom error response; nginx `error_page 404 /404.html;`).
- Map the same cache rules as `public/_headers`: immutable for `/_astro/*`, `/fonts/*`, `/og/*`; revalidate for HTML; short cache for feeds/text endpoints.
- Add security headers at the CDN/server level (copy the values from `public/_headers`).
- For GitHub Pages, add an empty `.nojekyll` file to `dist/` (e.g. create `public/.nojekyll`) so the `_astro` directory is served.

---

## Custom domain and branding

1. Point DNS at your host (apex and `www`), enable HTTPS and choose one canonical host.
2. Set `PUBLIC_SITE_URL` to that exact origin, e.g. `https://braidledger.com` (no trailing slash, no `www` unless that is the canonical).
3. Set `PUBLIC_CONTACT_EMAIL` to a monitored mailbox.
4. Optionally replace `public/favicon.svg`, `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png`, `public/favicon-32.png` and `public/manifest.webmanifest`. `npm run gen:icons` regenerates the PNG icons from the brand mark, and `public/favicon.svg` is the source SVG.
5. Rebuild. Check that canonical and `og:url` tags, `robots.txt`, `sitemap-index.xml`, `rss.xml`, `llms.txt`, `llms-full.txt` and `ads.txt` all show the new origin.

> The canonical footer label in OG cards renders the bare host of `SITE_URL`; if you change domain, the cards update automatically on the next build.

---

## Monetization: Google AdSense

### Current behaviour

- No `PUBLIC_ADSENSE_CLIENT` → no ad markup, no consent banner, comment-only `ads.txt`.
- Valid publisher ID + numeric slot ID for a placement → that slot renders an `<ins class="adsbygoogle">` on the pages that use it. Slots without an ID stay empty.
- Slots in use:
  - `top`: home, pricing calculator, cost calculator, styles index, state index, guides index, tools.
  - `inArticle`: pricing calculator, cost calculator.
  - `sidebar`: style, state and guide detail pages.
- `ads.txt` is generated at `/ads.txt` as `google.com, pub-<digits>, DIRECT, f08c47fec0942fa0` when the client ID is valid.
- The AdSense loader script is **not** in the HTML head. It is injected by `ConsentBanner.astro` only after the visitor clicks "Accept ads" (or has previously stored `granted`), and ad units are pushed to `adsbygoogle` at that point.

### Launch sequence

1. Deploy with ads **off** (no publisher ID) and confirm the site works.
2. Apply to AdSense, add your domain, and complete ownership verification. Once your publisher ID is known, setting `PUBLIC_ADSENSE_CLIENT` also generates the `ads.txt` line, which AdSense can use for ownership/authorization checks.
3. Create the display ad units in AdSense and copy their numeric slot IDs.
4. Add `PUBLIC_ADSENSE_CLIENT` and the slot IDs as build environment variables and **redeploy**.
5. Confirm `https://your-domain/ads.txt` shows the `google.com, pub-…` line and that AdSense reports `ads.txt` as authorized (it can take 24–48 hours to refresh).

### Important: AdSense review and the consent gate

Because this site only injects the AdSense tag after an explicit "Accept ads" click, Google's crawlers and reviewers will not see the tag unless they interact with the banner. Some publishers find that delays site approval or results in "no ads" during review. Options, in order of preference:

- **Use a Google-certified CMP (recommended for EEA/UK traffic anyway).** Google's own CMP ("Privacy & messaging" in AdSense) or a certified third-party CMP loads consent-aware ad code, so EEA visitors get a compliant prompt and the tag still loads for users outside consent-required regions. Replace or adapt `ConsentBanner.astro` as described below.
- **Temporarily disable the gate for review.** If you are not serving EEA/UK traffic yet, you can let the AdSense loader run without waiting for the banner, then re-enable gating before scaling. Review `ConsentBanner.astro`'s `loadOptional()` and `showBanner` logic carefully if you do this; never leave ad code loading without consent for visitors who require it.
- **Keep the gate and test.** If approval succeeds with the gate in place (ads.txt verification can be enough for ownership), leave it.

Do not combine `PUBLIC_AD_PLACEHOLDERS=1` with a live publisher ID in production: real units take precedence over placeholders, but unconfigured slots would still show labelled placeholder boxes. The default build is tested to contain no placeholders, ad code or consent banner.

### Changing or disabling ads later

Remove `PUBLIC_ADSENSE_CLIENT` (or blank the slot IDs) and redeploy. HTML, `ads.txt` and the consent banner update automatically. You can also remove or comment out individual `<AdSlot placement="…" />` usages.

> **Implementation note:** the `AdSlot` component intentionally takes a `placement` prop, not `slot`. Astro reserves the `slot` attribute for named slots; using `slot="…"` on a component would assign it to a named slot and it would silently render nothing. Keep `placement` if you add new ad placements.

---

## Consent, CMP and privacy

### Built-in gate

`src/components/ConsentBanner.astro` emits a small first-party banner whenever ads or analytics are enabled. It:

- shows on first visit until a choice is stored under `braidledger-consent-v1` in `localStorage`;
- **Accept** → injects the AdSense loader and/or Plausible script and pushes ad units;
- **Essential only** → loads nothing optional; calculators keep working;
- remembers the choice; a footer button reopens the banner;
- if a visitor revokes consent after accepting, the page reloads so already-injected scripts stop running.

This is a privacy-first gate and is enough to prevent optional scripts from loading without consent. It is **not** an IAB TCF-certified CMP, and it does not capture the granular purposes/partners that Google requires for EEA/UK ad serving.

### EEA/UK AdSense requirement

Google requires publishers serving ads to EEA/UK visitors to use a **Google-certified CMP** that integrates with IAB TCF (or Google's additional consent mode). In practice:

1. In AdSense, open **Privacy & messaging** and configure a certified message (Google's own CMP) — or integrate a certified third-party CMP (Cookiebot, Sourcepoint, etc.).
2. Decide how it interacts with the built-in gate:
   - **Google's own CMP** is normally delivered through the AdSense tag. Because the built-in gate blocks that tag until "Accept ads", EEA visitors may see the first-party banner first and the Google CMP only afterwards — or not at all if they choose "Essential only". To avoid conflicts, either:
     - load the AdSense tag for all visitors outside EEA (geo-aware logic) and let Google's CMP handle EEA/UK consent, or
     - replace the built-in gate with a standalone certified CMP that loads first and gates AdSense itself.
   - **A standalone certified CMP** should be embedded in `BaseLayout.astro` (or via a Google Tag Manager container), and its consent callback should be the thing that triggers `loadOptional()` in `ConsentBanner.astro`. If it handles everything, you can stop rendering `ConsentBanner` (remove it from `BaseLayout.astro`) so visitors don't see two banners.
3. Update `/privacy/` and `/terms/` to describe your actual CMP, ad partners, cookie usage and contact route. The shipped pages are careful templates, not legal advice.
4. Test from an EEA country (VPN/proxy or a preview host): the certified CMP appears before any ad request, consent is recorded, and ads respect the choice. Use your CMP's diagnostics and AdSense's consent tools to confirm signals.

**Plausible analytics** is cookieless and stores no personal data. The built-in banner still gates it; if your legal review concludes cookieless analytics need no consent in your markets, you can load it without the gate, or keep the gate for simplicity.

### Consent-mode checklist

- [ ] Banner or CMP appears on first visit.
- [ ] "Essential only" → no requests to `googlesyndication.com`, `doubleclick.net` or `plausible.io` (check DevTools → Network).
- [ ] "Accept" → scripts load and ad units fill (after approval).
- [ ] Reload preserves the choice.
- [ ] Revoking consent stops optional scripts (built-in gate reloads the page).
- [ ] EEA/UK test shows a certified CMP before ad requests.

---

## Content Security Policy

`public/_headers` intentionally ships **no** CSP: the correct policy depends on whether AdSense, Plausible or a certified CMP is enabled. The file carries a comment pointing here.

Current pages use a few small inline scripts (the `.js` class toggle, inlined nav toggle and copy handler, and the consent script when enabled). Because those are not nonced or hashed, `script-src` needs `'unsafe-inline'` unless you add an Astro CSP/nonce integration. Inline `style` attributes (for example on ad units and dynamic bars) likewise require `style-src 'unsafe-inline'`.

Add the chosen line under `/*` in `public/_headers` (or the equivalent in your host/CDN) and **test in Report-Only first**:

```text
Content-Security-Policy-Report-Only: default-src 'self'; ...
```

### Baseline — no ads, no analytics

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests
```

This is the strictest option and matches the default build (zero third-party requests).

### With AdSense (and the built-in consent gate)

AdSense loads scripts, frames, images and beacons from Google ad domains. A practical starting policy:

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://*.doubleclick.net https://adservice.google.com https://*.googleadservices.com https://*.googletagservices.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.google.com https://*.gstatic.com https://*.googleusercontent.com https://*.googlesyndication.com https://*.doubleclick.net https://*.googleadservices.com; font-src 'self'; connect-src 'self' https://*.google.com https://*.googlesyndication.com https://*.doubleclick.net https://adservice.google.com https://*.googleadservices.com https://*.googletagservices.com; frame-src https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.googleadservices.com https://*.googletagservices.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests
```

### With Plausible

Add the Plausible origin (default `https://plausible.io`; if you use a proxy or self-hosted instance, use that origin) to both `script-src` and `connect-src`:

```text
script-src 'self' 'unsafe-inline' https://plausible.io;
connect-src 'self' https://plausible.io;
```

### With a certified CMP

Add your CMP's script, frame, image and connect origins. For Google's own CMP (Funding Choices) that typically includes `https://fundingchoicesmessages.google.com` and additional Google consent endpoints; third-party CMPs publish their own domain lists. Do not guess — load the site with the CMP active, watch the browser console for CSP violations, and add only what is actually requested.

### CSP testing notes

- Ad networks and CMPs change domains periodically. Keep a `Report-Only` run in staging when you update ad units, and re-check the console after any AdSense or CMP change.
- If a browser reports inline JSON-LD as blocked (unusual), either keep `'unsafe-inline'` in `script-src` or hash the JSON-LD blocks at build time.
- `frame-ancestors` in CSP covers modern browsers; `X-Frame-Options: SAMEORIGIN` in `_headers` covers older ones. Keep both if you want clickjacking protection.
- The `_headers` file already sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` and HSTS. Review `Permissions-Policy` if you later add embeds (maps, video, booking widgets).

---

## Caching and headers

`public/_headers` (copied to `dist/_headers`) applies on Netlify and Cloudflare Pages:

- `/_astro/*`, `/fonts/*`, `/og/*` → `public, max-age=31536000, immutable` (hashed assets / stable files).
- HTML → `public, max-age=0, must-revalidate` so a deploy is visible immediately. This applies to direct `.html` requests; none of the supported hosts cache directory-index HTML aggressively by default, so pretty URLs (`/guides/…/`) also pick up new deploys right away. If your CDN adds its own HTML caching rule, keep the TTL short and purge on deploy.
- `/rss.xml`, `/llms.txt`, `/llms-full.txt` → short cache with explicit content types.

For other hosts, replicate these rules at the CDN. Everything is fingerprinted or regenerated per deploy, so long-lived caching on static asset paths is safe.

---

## Post-deploy checklist

### Technical

- [ ] `https://your-domain/` returns 200 over HTTPS and redirects HTTP → HTTPS and alternate host (`www` or apex) → canonical.
- [ ] A random URL such as `/this-page-does-not-exist/` returns **HTTP 404** and renders the styled not-found page.
- [ ] Deep links work and show the right result:
  - `/braid-pricing-calculator/?style=box-braids&size=large&length=shoulder&state=texas&hair=0`
  - `/braid-cost-calculator/?style=box-braids&size=medium&state=california`
- [ ] Calculators: change values, copy summaries, print the quote, reset settings; no console errors.
- [ ] Mobile and tablet: no sideways scrolling, nav toggle works, mobile quote bar appears on calculator pages.
- [ ] View source: canonical, `og:url`, `og:image` and JSON-LD all use the production origin; the OG image URL loads.
- [ ] `/robots.txt`, `/sitemap-index.xml`, `/sitemap-0.xml`, `/rss.xml`, `/llms.txt`, `/llms-full.txt`, `/ads.txt` all return 200 and show the production domain.
- [ ] Security/caching headers are present (`curl -I https://your-domain/` and on an `/og/*.png` asset).
- [ ] Automated QA was run against a build made with the same env: `npm run verify`.

### Search and AI discovery

- [ ] Verify the domain in Google Search Console and Bing Webmaster Tools; submit `https://your-domain/sitemap-index.xml`.
- [ ] Spot-check key URLs with the Rich Results Test / Schema Markup Validator (FAQ, Article, Breadcrumb, WebApplication).
- [ ] Check social sharing previews (Open Graph debuggers for Facebook/LinkedIn/X) on home, a calculator, a style, a state and a guide.
- [ ] Run PageSpeed Insights / Lighthouse on mobile for home, pricing calculator and a guide.
- [ ] Confirm `robots.txt` is reachable and not blocked by a firewall or bot challenge (AI crawlers must be able to fetch it and the pages).

### Monetization and privacy

- [ ] If ads are on: `/ads.txt` lists your publisher ID; AdSense reports the site as verified and `ads.txt` as authorized.
- [ ] Slots fill on pages that should show ads; no placeholder boxes appear; ads do not break mobile layout.
- [ ] Consent: first visit shows the banner (or your certified CMP); "Essential only" triggers zero requests to AdSense/Plausible; "Accept" loads them; choice persists after reload.
- [ ] EEA/UK test (if serving those regions): certified CMP appears before ad requests.
- [ ] `/privacy/`, `/terms/`, `/disclaimer/` list your real contact email, CMP/ad partners and jurisdiction.
- [ ] `PUBLIC_AD_PLACEHOLDERS` is not set to `1` in the production environment.

### Content freshness

- [ ] Update `updated` in `src/data/guides.mjs` and the guide `updated` dates when editing guides.
- [ ] Refresh `src/data/sources.json` access dates and `/methodology/` when benchmarks or BEA data change.
- [ ] `npm run gen:data` and `npm run verify` after touching `scripts/gen-styles.mjs` or `scripts/gen-states.mjs`.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Build fails on Sharp or OG images | Unsupported Node or missing native binaries for the platform | Use Node ≥ 22.12 on the build host; reinstall dependencies (`npm ci`) on that platform. |
| Canonical/sitemap URLs show `braidledger.com` but the site is on another domain | `PUBLIC_SITE_URL` not set at build time, or env added without redeploy | Set the variable in the host's build environment and trigger a fresh deploy with cache cleared. |
| Ad slots render nothing | Missing/invalid `PUBLIC_ADSENSE_CLIENT` (must match `ca-pub-` + 10–20 digits) or missing numeric slot ID | Check build env values and rebuild; view source to confirm the `<ins class="adsbygoogle">` element exists. |
| Ad slots show dashed boxes in production | `PUBLIC_AD_PLACEHOLDERS=1` with unconfigured slots | Remove the variable and rebuild. |
| AdSense review/verification stalls | Tag only loads after consent acceptance | See "AdSense review and the consent gate" above. |
| CSP violations in console after enabling ads/CMP | Missing Google/CMP domains | Run Report-Only, add the blocked origins, retest. Do not ship a broken enforced policy. |
| `npm run test:e2e` cannot find a browser | No Chrome/Edge in a standard path | Set `CHROME_PATH` to a Chromium executable or install Chrome. |
| E2E link checks fail after customising content | Internal link to a missing route/slug | The test lists the broken target; fix the link, slug or add the page. |
| `ads.txt` not updating | Host/CDN cached old file or env not set at build | Redeploy with env set; wait for AdSense to re-crawl (up to 24–48h). |

---

## Rollback

Every static host above keeps previous deployments. If a release causes problems, promote the previous successful deploy, then fix forward. Because all state is in the build artifacts, a rollback restores content, headers and env-derived endpoints (`ads.txt`, `robots.txt`, `llms*.txt`) together.
