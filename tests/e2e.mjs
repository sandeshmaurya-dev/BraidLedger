/**
 * BraidLedger end-to-end QA.
 *
 * Serves the built `dist/` folder on a local port, drives it with the
 * system's installed Chrome/Edge through playwright-core (no browser download),
 * checks the calculators, navigation, links, metadata and mobile layout, and
 * writes review screenshots to tests/screenshots/.
 *
 * Run:  npm run build && npm run test:e2e
 * Chrome path override: set CHROME_PATH.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SHOTS = path.join(ROOT, 'tests', 'screenshots');

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}
fs.mkdirSync(SHOTS, { recursive: true });

// Read the canonical origin from the build so custom domains
// (PUBLIC_SITE_URL) are verified against themselves rather than a hardcoded host.
const SITE = (() => {
  const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const m = home.match(/<link rel="canonical" href="(https?:\/\/[^/"]+)/);
  return m ? m[1] : 'https://braidledger.com';
})();
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ------------------------------------------------------------------ server */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function startServer() {
  const server = http.createServer((req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const safe = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
      let file = path.join(DIST, safe);
      if (!file.startsWith(DIST)) {
        res.writeHead(403);
        return res.end('Forbidden');
      }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        const index = path.join(file, 'index.html');
        if (fs.existsSync(index)) file = index;
      } else if (!fs.existsSync(file) && fs.existsSync(`${file}.html`)) {
        file = `${file}.html`;
      }
      const is404 = !fs.existsSync(file) || fs.statSync(file).isDirectory();
      const body = is404 ? fs.readFileSync(path.join(DIST, '404.html')) : null;
      const ext = is404 ? '.html' : path.extname(file).toLowerCase();
      res.writeHead(is404 ? 404 : 200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      if (is404) res.end(body);
      else fs.createReadStream(file).pipe(res);
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error('No Chrome/Edge executable found. Set CHROME_PATH to a Chromium browser.');
  }
  return found;
}

/* --------------------------------------------------------------- assertions */
function assert(cond, message) {
  if (!cond) throw new Error(message);
}
function assertEqual(actual, expected, label) {
  if (actual !== expected) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}
function assertIncludes(haystack, needle, label) {
  if (!String(haystack).includes(needle)) {
    throw new Error(`${label}: expected to include ${JSON.stringify(needle)}, got ${JSON.stringify(String(haystack).slice(0, 240))}`);
  }
}

let passed = 0;
const failures = [];
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ok   ${name}`);
  } catch (err) {
    failures.push({ name, error: err });
    console.log(`  FAIL ${name}\n       ${String(err && err.message ? err.message : err).split('\n')[0]}`);
  }
}
function section(title) {
  console.log(`\n${title}`);
}

/* ------------------------------------------------------------------- static */
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function existsForHref(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(DIST, 'index.html'));
  let target = path.join(DIST, clean.replace(/^\/+/, ''));
  if (clean.endsWith('/')) target = path.join(target, 'index.html');
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  if (fs.existsSync(`${target}.html`)) return true;
  return false;
}

async function runStaticChecks() {
  section('Static build, links and machine-readable files');
  const htmlFiles = walk(DIST).filter((f) => f.endsWith('.html'));
  const rel = (f) => path.relative(DIST, f).replace(/\\/g, '/');

  await test('build contains the expected page count (90+ HTML pages)', () => {
    assert(htmlFiles.length >= 90, `only ${htmlFiles.length} HTML pages built`);
  });

  await test('every page has canonical, description, Open Graph image and parseable JSON-LD', () => {
    const problems = [];
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const name = rel(file);
      if (!/<title>[^<]{10,}<\/title>/.test(html)) problems.push(`${name}: title`);
      if (!/<meta name="description" content="[^"]{40,}"/.test(html)) problems.push(`${name}: description`);
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
      if (!canonical) problems.push(`${name}: canonical missing`);
      else if (!canonical[1].startsWith(SITE)) problems.push(`${name}: canonical not on ${SITE}: ${canonical[1]}`);
      const og = html.match(/<meta property="og:image" content="([^"]+)"/);
      if (!og) problems.push(`${name}: og:image missing`);
      else if (!og[1].startsWith(SITE)) problems.push(`${name}: og:image not absolute: ${og[1]}`);
      const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      if (ld.length < 2) problems.push(`${name}: expected org + website JSON-LD`);
      for (const m of ld) {
        try {
          JSON.parse(m[1].replace(/\\u003c/g, '<'));
        } catch (err) {
          problems.push(`${name}: invalid JSON-LD (${err.message})`);
        }
      }
    }
    assert(problems.length === 0, `${problems.length} metadata problems:\n${problems.slice(0, 12).join('\n')}`);
  });

  await test('no broken internal links or assets in built HTML', () => {
    const broken = new Set();
    const ignore = /^(https?:|mailto:|tel:|data:|javascript:)/i;
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const attrs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
      for (const raw of attrs) {
        const href = raw.replace(/&amp;/g, '&');
        if (!href || ignore.test(href) || href.startsWith('#')) continue;
        if (!href.startsWith('/')) {
          broken.add(`${rel(file)} → relative link ${href}`);
          continue;
        }
        if (!existsForHref(href)) broken.add(`${rel(file)} → ${href}`);
      }
    }
    assert(broken.size === 0, `${broken.size} broken targets:\n${[...broken].slice(0, 20).join('\n')}`);
  });

  await test('every referenced /og/*.png image exists and is a real PNG', () => {
    const missing = [];
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const ogPattern = new RegExp(`property="og:image" content="${escapeRegExp(SITE)}(/og/[^"]+\\.png)"`, 'g');
      for (const m of html.matchAll(ogPattern)) {
        const target = path.join(DIST, m[1]);
        if (!fs.existsSync(target)) missing.push(`${rel(file)}: ${m[1]}`);
        else {
          const buf = fs.readFileSync(target);
          if (!(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47)) missing.push(`${rel(file)}: ${m[1]} is not PNG`);
        }
      }
    }
    assert(missing.length === 0, `${missing.length} OG problems:\n${[...new Set(missing)].slice(0, 12).join('\n')}`);
  });

  await test('robots.txt welcomes search + AI crawlers and points at the sitemap', () => {
    const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
    assertIncludes(robots, 'User-agent: *', 'robots');
    assertIncludes(robots, 'User-agent: GPTBot', 'robots');
    assertIncludes(robots, 'User-agent: ClaudeBot', 'robots');
    assertIncludes(robots, 'User-agent: PerplexityBot', 'robots');
    assertIncludes(robots, `Sitemap: ${SITE}/sitemap-index.xml`, 'robots');
  });

  await test('sitemap, RSS, llms.txt, llms-full.txt and ads.txt are present and well-formed', () => {
    const sitemapIndex = fs.readFileSync(path.join(DIST, 'sitemap-index.xml'), 'utf8');
    assertIncludes(sitemapIndex, `${SITE}/sitemap-0.xml`, 'sitemap-index');
    const sitemap = fs.readFileSync(path.join(DIST, 'sitemap-0.xml'), 'utf8');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert(locs.length >= 90, `sitemap only lists ${locs.length} URLs`);
    assert(!locs.some((u) => u.includes('/404')), 'sitemap includes 404');
    for (const required of [
      `${SITE}/braid-pricing-calculator/`,
      `${SITE}/braid-cost-calculator/`,
      `${SITE}/braid-styles/knotless-braids/`,
      `${SITE}/braid-cost/california/`,
      `${SITE}/guides/how-much-to-charge-for-braids/`,
      `${SITE}/tools/`,
      `${SITE}/methodology/`,
    ]) {
      assert(locs.includes(required), `sitemap missing ${required}`);
    }
    const rss = fs.readFileSync(path.join(DIST, 'rss.xml'), 'utf8');
    assertIncludes(rss, '<rss', 'rss');
    assertIncludes(rss, '/guides/how-much-to-charge-for-braids/', 'rss');
    assert((rss.match(/<item>/g) || []).length >= 8, 'rss has fewer than 8 items');
    const llms = fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf8');
    assertIncludes(llms, '# BraidLedger', 'llms.txt');
    assertIncludes(llms, '/braid-pricing-calculator/', 'llms.txt');
    assertIncludes(llms, '/llms-full.txt', 'llms.txt');
    const full = fs.readFileSync(path.join(DIST, 'llms-full.txt'), 'utf8');
    assert(full.length > 60000, `llms-full.txt is only ${full.length} chars`);
    assertIncludes(full, '## Braid style price benchmarks', 'llms-full.txt');
    assertIncludes(full, '## Braid costs by state', 'llms-full.txt');
    assertIncludes(full, 'Arkansas', 'llms-full.txt');
    const ads = fs.readFileSync(path.join(DIST, 'ads.txt'), 'utf8');
    assert(ads.length > 10, 'ads.txt is empty');
    assert(!/google\.com, pub-/.test(ads), 'ads.txt should have no live publisher line by default');
  });

  await test('default build ships no ad code, consent banner or third-party scripts', () => {
    const offenders = [];
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      // External links in the privacy policy are fine; third-party script loaders are not.
      if (/<script[^>]*\ssrc="https?:\/\//i.test(html) || /adsbygoogle|pagead2\.googlesyndication|plausible\.io\/js|data-consent-banner|ad-slot--placeholder/.test(html)) {
        offenders.push(rel(file));
      }
    }
    assert(offenders.length === 0, `optional scripts leaked into default build:\n${offenders.slice(0, 8).join('\n')}`);
    const ads = fs.readFileSync(path.join(DIST, 'ads.txt'), 'utf8');
    assert(!/pub-\d/.test(ads), 'ads.txt lists a publisher in the default build');
  });

  await test('every page is indexable except 404, and no placeholder text leaked', () => {
    const problems = [];
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      if (/\b(lorem ipsum|TODO|FIXME|undefined|NaN|\[object Object\])/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) {
        const m = html.replace(/<script[\s\S]*?<\/script>/g, '').match(/\b(lorem ipsum|TODO|FIXME|undefined|NaN|\[object Object\])/i);
        problems.push(`${rel(file)}: contains "${m[0]}"`);
      }
      if (rel(file) === '404.html') {
        assertIncludes(html, 'noindex', '404 robots');
      } else if (/<meta name="robots" content="noindex/.test(html)) {
        problems.push(`${rel(file)} is unexpectedly noindex`);
      }
    }
    assert(problems.length === 0, problems.slice(0, 15).join('\n'));
  });
}

/* ------------------------------------------------------------------ browser */
function trackErrors(page) {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

const text = (page, selector) => page.locator(selector).first().textContent().then((t) => (t || '').trim());

async function gotoOk(page, url) {
  const response = await page.goto(url, { waitUntil: 'load' });
  assert(response && response.status() === 200, `${url} returned ${response ? response.status() : 'no response'}`);
}

async function setNumber(page, selector, value) {
  await page.locator(selector).fill(String(value));
  await page.locator(selector).dispatchEvent('change');
}

async function checkOverflow(page, url, label) {
  await gotoOk(page, url);
  await page.waitForTimeout(80);
  // Measure against visualViewport.width: with mobile emulation, innerWidth
  // and clientWidth can both expand when a wide element widens the layout
  // viewport, hiding the very overflow we are trying to catch.
  const m = await page.evaluate(() => {
    const vw = Math.round(window.visualViewport ? window.visualViewport.width : document.documentElement.clientWidth);
    const offenders = [];
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || r.right <= vw + 1) continue;
      let clipped = false;
      let p = el.parentElement;
      while (p && p !== document.body) {
        if (/(hidden|auto|scroll|clip)/.test(getComputedStyle(p).overflowX)) {
          clipped = true;
          break;
        }
        p = p.parentElement;
      }
      if (!clipped) offenders.push(`${el.tagName}.${(el.getAttribute('class') || '').slice(0, 34)} R${Math.round(r.right)}`);
    }
    return { doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, win: vw, offenders: offenders.slice(0, 4) };
  });
  assert(
    m.doc <= m.win + 1 && m.body <= m.win + 1,
    `${label}: horizontal overflow doc=${m.doc} body=${m.body} viewport=${m.win}${m.offenders.length ? ` — ${m.offenders.join(', ')}` : ''}`
  );
}

async function runBrowserChecks(base) {
  const executablePath = findBrowser();
  console.log(`\nBrowser: ${executablePath}`);
  const browser = await chromium.launch({ executablePath, headless: true, args: ['--disable-gpu', '--hide-scrollbars'] });

  try {
    /* ------------------------------ desktop ------------------------------ */
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    await desktop.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
    const page = await desktop.newPage();
    const errors = trackErrors(page);

    section('Desktop 1440×1000 — home, navigation and calculators');

    await test('home page renders with hero, trust details and no console errors', async () => {
      await gotoOk(page, `${base}/`);
      assertIncludes(await page.title(), 'BraidLedger', 'home title');
      const h1 = await text(page, 'h1');
      assert(h1.length > 12, 'home h1 missing');
      const body = await page.locator('body').innerText();
      assertIncludes(body, 'How much do braids cost', 'home body');
      assertIncludes(body, 'Pricing calculator', 'home body');
      await page.screenshot({ path: path.join(SHOTS, 'home-desktop.png'), fullPage: true });
      assertEqual(errors.length, 0, 'console errors');
    });

    await test('home page structured data includes FAQ and WebSite schema', async () => {
      const types = await page.evaluate(() =>
        [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
          const data = JSON.parse(s.textContent || '{}');
          const arr = Array.isArray(data) ? data : [data];
          return arr.flatMap((d) => (d['@graph'] ? d['@graph'].map((x) => x['@type']) : [d['@type']]));
        })
      );
      assert(types.includes('FAQPage'), `home JSON-LD has no FAQPage: ${types.join(', ')}`);
      assert(types.includes('WebSite'), 'home JSON-LD has no WebSite');
      assert(types.includes('Organization'), 'home JSON-LD has no Organization');
    });

    await test('pricing calculator: default quote, deposit, balance, market range and breakdown', async () => {
      await gotoOk(page, `${base}/braid-pricing-calculator/`);
      await page.waitForSelector('[data-out-price]');
      assertEqual(await text(page, '[data-out-price]'), '$400', 'default suggested price');
      assertEqual(await text(page, '[data-out-deposit]'), '$80.00', 'default deposit');
      assertEqual(await text(page, '[data-out-balance]'), '$320.00', 'default balance');
      assertEqual(await text(page, '[data-out-range]'), '$200–$300', 'default market range');
      assertEqual(await text(page, '[data-out-title]'), 'Medium knotless braids', 'default title');
      const rows = await page.locator('[data-out-rows] li').allInnerTexts();
      assertEqual(rows.length, 6, 'breakdown rows');
      assertIncludes(rows.join(' | '), 'Labor · 6.0 hrs × $40', 'labor row');
      assertIncludes(rows.join(' | '), 'Hair · 6 packs × $6.00', 'hair row');
      assertIncludes(rows.join(' | '), 'Overhead · $11.25/hr × 6.0', 'overhead row');
      const url = page.url();
      assertIncludes(url, 'style=knotless-braids', 'URL sync');
      await page.screenshot({ path: path.join(SHOTS, 'pricing-calculator-desktop.png'), fullPage: true });
    });

    await test('pricing calculator: changing size and state updates the sheet and URL', async () => {
      await page.locator('[data-size="small"]').click();
      const smallPrice = await text(page, '[data-out-price]');
      assert(smallPrice !== '$400', `size change did not move price (still ${smallPrice})`);
      assertIncludes(page.url(), 'size=small', 'size in URL');
      assertEqual(await text(page, '[data-out-title]'), 'Small knotless braids', 'title after small');
      await page.locator('#pro-state').selectOption('california');
      assertEqual(await text(page, '[data-out-market-label]'), 'California market range', 'market label');
      assertEqual(await text(page, '[data-out-range]'), '$295–$440', 'California small range');
      assertIncludes(await text(page, '[data-out-market]'), '$295–$440 market range', 'market sentence');
      assertIncludes(page.url(), 'state=california', 'state in URL');
    });

    await test('pricing calculator: hair toggle removes the hair cost and drops the quote', async () => {
      await page.locator('[data-size="medium"]').click();
      assertEqual(await text(page, '[data-out-price]'), '$400', 'reset to medium');
      const before = await text(page, '[data-out-price]');
      await page.locator('label[for="pro-hair"]').click();
      assertEqual(await page.locator('#pro-hair').isChecked(), false, 'hair switch off');
      const after = await text(page, '[data-out-price]');
      assert(after !== before, 'hair toggle did not change price');
      assertIncludes(await text(page, '[data-out-spec]'), 'hair not included', 'spec after toggle');
      assertIncludes(await text(page, '[data-out-market]'), 'service-only range', 'market note hair-off');
      const rows = await page.locator('[data-out-rows] li').allInnerTexts();
      assertIncludes(rows.join(' | '), 'client supplies 6 packs', 'hair row hair-off');
      await page.locator('label[for="pro-hair"]').click();
      assertEqual(await page.locator('#pro-hair').isChecked(), true, 'hair switch back on');
      assertEqual(await text(page, '[data-out-price]'), '$400', 'back to $400');
    });

    await test('pricing calculator: custom hourly target recalculates and survives reload via localStorage', async () => {
      await gotoOk(page, `${base}/braid-pricing-calculator/`);
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'load' });
      await setNumber(page, '[data-setting="hourly"]', 60);
      const raised = await text(page, '[data-out-price]');
      assert(raised !== '$400', 'hourly target did not change price');
      // Revisit the clean URL; URL params are now in the address bar, so navigate away first.
      await gotoOk(page, `${base}/braid-pricing-calculator/`);
      await page.waitForSelector('[data-out-price]');
      assertEqual(await page.locator('[data-setting="hourly"]').inputValue(), '60', 'saved hourly target');
      assertEqual(await text(page, '[data-out-price]'), raised, 'saved price after revisit');
      const stored = await page.evaluate(() => localStorage.getItem('braidledger-pro-settings-v1'));
      assert(stored && stored.includes('"hourly":60'), 'localStorage payload missing hourly target');
      await page.locator('[data-reset-settings]').click();
      assertEqual(await text(page, '[data-out-price]'), '$400', 'price after reset settings');
      assertEqual(await page.locator('[data-setting="hourly"]').inputValue(), '40', 'hourly after reset');
      const cleared = await page.evaluate(() => localStorage.getItem('braidledger-pro-settings-v1'));
      assertEqual(cleared, null, 'localStorage after reset');
    });

    await test('pricing calculator: deep link reproduces a quote (style, size, length, state, hair)', async () => {
      await gotoOk(page, `${base}/braid-pricing-calculator/?style=box-braids&size=large&length=shoulder&state=texas&hair=0`);
      await page.waitForSelector('[data-out-price]');
      assertEqual(await text(page, '[data-out-title]'), 'Large box braids', 'deep-link title');
      assertIncludes(await text(page, '[data-out-spec]'), 'Large / jumbo', 'deep-link spec size');
      assertIncludes(await text(page, '[data-out-spec]'), 'Shoulder length', 'deep-link spec length');
      assertIncludes(await text(page, '[data-out-spec]'), 'hair not included', 'deep-link spec hair');
      assertEqual(await text(page, '[data-out-market-label]'), 'Texas market range', 'deep-link market label');
      assertEqual(await page.locator('#pro-style').inputValue(), 'box-braids', 'style select');
      assertEqual(await page.locator('#pro-state').inputValue(), 'texas', 'state select');
      assertEqual(await page.locator('[data-size="large"]').getAttribute('aria-pressed'), 'true', 'size pressed');
    });

    await test('pricing calculator: copy quote puts a client-ready message on the clipboard', async () => {
      await gotoOk(page, `${base}/braid-pricing-calculator/`);
      await page.waitForSelector('[data-out-price]');
      await page.locator('[data-reset-settings]').click();
      await page.locator('#pro-state').selectOption('california');
      await page.locator('[data-copy]').click();
      await page.waitForFunction(() => (document.querySelector('[data-copy]')?.textContent || '').includes('Copied'), null, { timeout: 4000 });
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      assertIncludes(clip, 'Quote: Medium knotless braids', 'clipboard heading');
      assertIncludes(clip, 'Total: $400', 'clipboard total');
      assertIncludes(clip, 'Deposit to book (20%): $80.00', 'clipboard deposit');
      assertIncludes(clip, 'Location: California', 'clipboard location');
      await page.evaluate(() => localStorage.clear());
    });

    await test('cost calculator: default estimate and style change', async () => {
      await gotoOk(page, `${base}/braid-cost-calculator/`);
      await page.waitForSelector('[data-cc-out="range"]');
      assertEqual(await text(page, '[data-cc-out="range"]'), '$200–$300', 'default cost range');
      assertEqual(await text(page, '[data-cc-out="title"]'), 'Medium knotless braids', 'default cost title');
      assertEqual(await text(page, '[data-cc-out="packs"]'), '6 packs', 'default packs');
      assertIncludes(await text(page, '[data-cc-out="time"]'), '5.0–7.0 hrs', 'default chair time');
      assertEqual(await text(page, '[data-cc-out="rangeExcl"]'), '$165–$265', 'default service-only range');
      await page.locator('#cc-style').selectOption('box-braids');
      assertEqual(await text(page, '[data-cc-out="title"]'), 'Medium box braids', 'box braids title');
      assertEqual(await text(page, '[data-cc-out="range"]'), '$160–$250', 'box braids range');
      await page.locator('[data-cc-size="large"]').click();
      assertEqual(await text(page, '[data-cc-out="title"]'), 'Large box braids', 'large box title');
      const largeRange = await text(page, '[data-cc-out="range"]');
      assert(largeRange !== '$160–$250', 'size change did not move cost range');
      await page.locator('#cc-state').selectOption('california');
      assertEqual(await text(page, '[data-cc-out="place"]'), 'California', 'place label');
      assertIncludes(await text(page, '[data-cc-out="spec"]'), 'California', 'spec label');
      assertIncludes(page.url(), 'state=california', 'cost URL state');
    });

    await test('cost calculator: hair toggle, length and URL sync work together', async () => {
      await gotoOk(page, `${base}/braid-cost-calculator/`);
      await page.waitForSelector('[data-cc-out="range"]');
      await page.locator('[data-cc-length="waist"]').click();
      const waist = await text(page, '[data-cc-out="range"]');
      assert(waist !== '$200–$300', 'waist length did not change range');
      assertIncludes(page.url(), 'length=waist', 'cost URL length');
      await page.locator('label[for="cc-hair"]').click();
      assertEqual(await page.locator('#cc-hair').isChecked(), false, 'cost hair switch off');
      assertEqual(await text(page, '[data-cc-out="rangeLabel"]'), 'Typical price, hair not included · US average', 'hair-off label');
      assertEqual(await text(page, '[data-cc-out="range"]'), await text(page, '[data-cc-out="rangeExcl"]'), 'hair-off range equals service-only');
      assertIncludes(page.url(), 'hair=0', 'cost URL hair');
      const incl = await text(page, '[data-cc-out="rangeIncl"]');
      assert(incl !== await text(page, '[data-cc-out="range"]'), 'hair-included range should differ');
    });

    await test('cost calculator: deep link preset renders the exact estimate (box braids, California)', async () => {
      await gotoOk(page, `${base}/braid-cost-calculator/?style=box-braids&size=medium&length=midback&state=california`);
      await page.waitForSelector('[data-cc-out="range"]');
      assertEqual(await text(page, '[data-cc-out="place"]'), 'California', 'deep-link place');
      assertEqual(await text(page, '[data-cc-out="title"]'), 'Medium box braids', 'deep-link title');
      assertEqual(await text(page, '[data-cc-out="range"]'), '$180–$280', 'California box braids range');
      assertEqual(await page.locator('#cc-style').inputValue(), 'box-braids', 'style select');
      assertEqual(await page.locator('#cc-state').inputValue(), 'california', 'state select');
      await page.screenshot({ path: path.join(SHOTS, 'cost-calculator-desktop.png'), fullPage: true });
    });

    await test('cost calculator: copy summary matches the engine language', async () => {
      await page.locator('[data-cc-copy]').click();
      await page.waitForFunction(() => (document.querySelector('[data-cc-copy]')?.textContent || '').includes('Copied'), null, { timeout: 4000 });
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      assertIncludes(clip, 'Braid cost estimate: Medium box braids', 'cost clipboard heading');
      assertIncludes(clip, 'Typical range (California, hair included): $180–$280', 'cost clipboard range');
      assertIncludes(clip, 'hours', 'cost clipboard hours');
    });

    await test('take-home calculator: defaults, live updates and break-even', async () => {
      await gotoOk(page, `${base}/braid-pricing-calculator/#take-home`);
      await page.waitForSelector('[data-th-out="takeHome"]');
      assertEqual(await text(page, '[data-th-out="takeHome"]'), '$31,600', 'default take-home');
      assertEqual(await text(page, '[data-th-out="gross"]'), '$76,800', 'default gross');
      assertEqual(await text(page, '[data-th-out="clients"]'), '384 clients', 'default clients');
      assertIncludes(await text(page, '[data-th-out="breakEven"]'), '3 clients a week', 'default break-even');
      await page.locator('#th-ticket').fill('250');
      assertEqual(await text(page, '[data-th-out="gross"]'), '$96,000', 'gross after ticket 250');
      const changed = await text(page, '[data-th-out="takeHome"]');
      assert(changed !== '$31,600', 'take-home did not change with ticket');
      await page.locator('#th-ticket').dispatchEvent('change');
      assertEqual(await page.locator('#th-ticket').inputValue(), '250', 'ticket written back');
      await page.locator('#th-clients').fill('1');
      await page.locator('#th-clients').dispatchEvent('change');
      assertEqual(await page.locator('[data-th-out="breakEven"]').getAttribute('data-status'), 'short', 'break-even status short');
      await page.locator('#th-ticket').scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(SHOTS, 'take-home-desktop.png'), fullPage: true });
    });

    await test('style, state and guide pages render their key answers and link into the tools', async () => {
      await gotoOk(page, `${base}/braid-styles/knotless-braids/`);
      assertIncludes((await text(page, 'h1')).toLowerCase(), 'knotless', 'style h1');
      const styleBody = await page.locator('main').innerText();
      assertIncludes(styleBody, '$200–$300', 'style page price');
      assertIncludes(styleBody.toLowerCase(), 'published benchmark', 'style basis label');
      await page.screenshot({ path: path.join(SHOTS, 'style-knotless-desktop.png'), fullPage: true });

      await gotoOk(page, `${base}/braid-cost/california/`);
      assertIncludes(await text(page, 'h1'), 'California', 'state h1');
      const stateBody = await page.locator('main').innerText();
      assertIncludes(stateBody, '$225–$335', 'California knotless range');
      assertIncludes(stateBody, '111.3', 'California RPP');
      await page.screenshot({ path: path.join(SHOTS, 'state-california-desktop.png'), fullPage: true });
      const calcLink = await page.locator('a[href*="/braid-cost-calculator/?state=california"]').first().getAttribute('href');
      assert(calcLink, 'state page has no calculator deep link');
      await page.locator('a[href*="/braid-cost-calculator/?state=california"]').first().click();
      await page.waitForURL(/braid-cost-calculator/);
      await page.waitForSelector('[data-cc-out="place"]');
      assertEqual(await text(page, '[data-cc-out="place"]'), 'California', 'calculator picked up state');

      await gotoOk(page, `${base}/guides/how-much-to-charge-for-braids/`);
      assertIncludes(await text(page, 'h1'), 'charge', 'guide h1');
      const guideBody = await page.locator('main').innerText();
      assertIncludes(guideBody, '$400', 'guide default quote');
      await page.screenshot({ path: path.join(SHOTS, 'guide-charge-desktop.png'), fullPage: true });
    });

    await test('index pages and trust pages load: styles, states, guides, tools, about, methodology, advertise, legal', async () => {
      const pages = ['/braid-styles/', '/braid-cost/', '/guides/', '/tools/', '/about/', '/methodology/', '/advertise/', '/privacy/', '/terms/', '/disclaimer/'];
      for (const p of pages) {
        await gotoOk(page, `${base}${p}`);
        assert((await text(page, 'h1')).length > 4, `${p}: missing h1`);
        const m = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
        assert(m.doc <= m.win + 1, `${p}: desktop overflow ${m.doc} > ${m.win}`);
      }
      await gotoOk(page, `${base}/braid-cost/`);
      await page.screenshot({ path: path.join(SHOTS, 'states-index-desktop.png'), fullPage: true });
      await gotoOk(page, `${base}/guides/`);
      await page.screenshot({ path: path.join(SHOTS, 'guides-index-desktop.png'), fullPage: true });
      await gotoOk(page, `${base}/braid-styles/`);
      await page.screenshot({ path: path.join(SHOTS, 'styles-index-desktop.png'), fullPage: true });
      await gotoOk(page, `${base}/tools/`);
      await page.screenshot({ path: path.join(SHOTS, 'tools-desktop.png'), fullPage: true });
    });

    await test('404 page serves a helpful not-found page with noindex', async () => {
      const notFound = await desktop.newPage();
      const resp = await notFound.goto(`${base}/this-page-does-not-exist/`, { waitUntil: 'load' });
      assertEqual(resp.status(), 404, '404 status');
      assertEqual(await text(notFound, '.notfound__code'), 'Error 404 · Page not found', '404 code label');
      assertIncludes(await notFound.locator('meta[name="robots"]').getAttribute('content'), 'noindex', '404 robots meta');
      assert((await notFound.locator('.notfound a').count()) >= 5, '404 page has too few recovery links');
      await notFound.close();
    });

    await test('no console errors or failed scripts across the desktop walkthrough', () => {
      assertEqual(errors.length, 0, `errors: ${errors.slice(0, 5).join(' | ')}`);
    });
    await desktop.close();

    /* ---------------------------- tablet + mobile ---------------------------- */
    section('Tablet 820×1100 and mobile 390×844 — layout, overflow and navigation');
    const tablet = await browser.newContext({ viewport: { width: 820, height: 1100 }, deviceScaleFactor: 1 });
    const tpage = await tablet.newPage();
    const tErrors = trackErrors(tpage);

    await test('tablet: no horizontal overflow on key templates; screenshots captured', async () => {
      const pages = [
        ['/', 'home-tablet.png'],
        ['/braid-pricing-calculator/', 'pricing-calculator-tablet.png'],
        ['/braid-cost-calculator/', 'cost-calculator-tablet.png'],
        ['/braid-styles/', 'styles-index-tablet.png'],
        ['/braid-styles/knotless-braids/', 'style-knotless-tablet.png'],
        ['/braid-cost/california/', 'state-california-tablet.png'],
        ['/guides/how-much-to-charge-for-braids/', 'guide-charge-tablet.png'],
      ];
      for (const [p, shot] of pages) {
        await checkOverflow(tpage, `${base}${p}`, `tablet ${p}`);
        await tpage.screenshot({ path: path.join(SHOTS, shot), fullPage: true });
      }
      assertEqual(tErrors.length, 0, `console errors: ${tErrors.slice(0, 4).join(' | ')}`);
    });
    await tablet.close();

    const mobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mpage = await mobile.newPage();
    const mErrors = trackErrors(mpage);

    await test('mobile: home loads without overflow and mobile nav toggles open and closed', async () => {
      await checkOverflow(mpage, `${base}/`, 'mobile /');
      await mpage.screenshot({ path: path.join(SHOTS, 'home-mobile.png'), fullPage: true });
      const toggle = mpage.locator('[data-nav-toggle]');
      await toggle.click();
      assertEqual(await toggle.getAttribute('aria-expanded'), 'true', 'nav toggle expanded');
      assertEqual(await mpage.locator('[data-mobile-nav]').isVisible(), true, 'mobile nav visible');
      await mpage.screenshot({ path: path.join(SHOTS, 'mobile-nav-open.png') });
      await mpage.locator('[data-mobile-nav] a[href="/guides/"]').click();
      await mpage.waitForURL(/\/guides\/$/);
      assertEqual(await toggle.getAttribute('aria-expanded'), 'false', 'nav toggle closed after click');
      assertEqual(await mpage.locator('[data-mobile-nav]').isVisible(), false, 'mobile nav hidden after click');
    });

    await test('mobile: no horizontal overflow across every page template', async () => {
      const pages = [
        ['/', 'home-mobile.png', true],
        ['/braid-pricing-calculator/', 'pricing-calculator-mobile.png', true],
        ['/braid-cost-calculator/', 'cost-calculator-mobile.png', true],
        ['/braid-styles/', 'styles-index-mobile.png', false],
        ['/braid-styles/knotless-braids/', 'style-knotless-mobile.png', true],
        ['/braid-cost/', 'states-index-mobile.png', false],
        ['/braid-cost/california/', 'state-california-mobile.png', true],
        ['/guides/', 'guides-index-mobile.png', false],
        ['/guides/how-much-to-charge-for-braids/', 'guide-charge-mobile.png', true],
        ['/tools/', 'tools-mobile.png', false],
        ['/about/', 'about-mobile.png', false],
        ['/methodology/', 'methodology-mobile.png', false],
        ['/advertise/', 'advertise-mobile.png', false],
        ['/privacy/', 'privacy-mobile.png', false],
        ['/terms/', 'terms-mobile.png', false],
        ['/disclaimer/', 'disclaimer-mobile.png', false],
      ];
      for (const [p, shot, capture] of pages) {
        await checkOverflow(mpage, `${base}${p}`, `mobile ${p}`);
        if (capture) await mpage.screenshot({ path: path.join(SHOTS, shot), fullPage: true });
      }
    });

    await test('mobile: pricing calculator works by tap and shows its mobile quote bar', async () => {
      await gotoOk(mpage, `${base}/braid-pricing-calculator/`);
      await mpage.waitForSelector('[data-out-price]');
      await mpage.locator('[data-size="small"]').click();
      const price = await text(mpage, '[data-out-price]');
      assert(price !== '$400', 'mobile size tap did not update price');
      assertEqual(await mpage.locator('[data-mobile-bar]').isVisible(), true, 'mobile quote bar visible');
      assertEqual(await text(mpage, '[data-bar-price]'), price, 'mobile bar price matches sheet');
      await mpage.locator('[data-length="waist"]').click();
      await mpage.waitForTimeout(100);
      const m = await mpage.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: Math.round(window.visualViewport.width) }));
      assert(m.doc <= m.win + 1, `pricing calculator overflow after changes ${m.doc} > ${m.win}`);
      await mpage.screenshot({ path: path.join(SHOTS, 'pricing-calculator-mobile-small.png'), fullPage: true });
    });

    await test('mobile: cost calculator interacts correctly and respects the viewport', async () => {
      await gotoOk(mpage, `${base}/braid-cost-calculator/`);
      await mpage.waitForSelector('[data-cc-out="range"]');
      await mpage.locator('#cc-style').selectOption('boho-braids');
      assertEqual(await text(mpage, '[data-cc-out="title"]'), 'Medium boho braids', 'mobile boho title');
      assertEqual(await text(mpage, '[data-cc-out="range"]'), '$240–$350', 'mobile boho range');
      await mpage.locator('[data-cc-size="small"]').click();
      assertIncludes(await text(mpage, '[data-cc-out="title"]'), 'Small boho braids', 'mobile small boho');
      await mpage.locator('[data-cc-copy]').scrollIntoViewIfNeeded();
      const m = await mpage.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: Math.round(window.visualViewport.width) }));
      assert(m.doc <= m.win + 1, `cost calculator overflow ${m.doc} > ${m.win}`);
    });

    await test('mobile: no console errors on mobile walkthrough', () => {
      assertEqual(mErrors.length, 0, `errors: ${mErrors.slice(0, 5).join(' | ')}`);
    });
    await mobile.close();
  } finally {
    await browser.close();
  }
}

/* --------------------------------------------------------------------- main */
const { server, base } = await startServer();
console.log(`Serving dist at ${base}`);
try {
  await runStaticChecks();
  await runBrowserChecks(base);
} catch (err) {
  failures.push({ name: 'test harness', error: err });
  console.error('\nHarness error:', err);
} finally {
  server.close();
}

console.log(`\n${passed} passed, ${failures.length} failed. Screenshots: tests/screenshots/`);
if (failures.length) {
  console.log('\nFailures:');
  for (const f of failures) console.log(` - ${f.name}: ${f.error && f.error.stack ? f.error.stack.split('\n').slice(0, 3).join('\n   ') : f.error}`);
  process.exit(1);
}
