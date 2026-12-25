/**
 * Build-time site configuration. Everything here can be set with PUBLIC_* env
 * vars at build time; nothing secret belongs in this file.
 */

const env = import.meta.env || {};

export const SITE_NAME = 'BraidLedger';
export const SITE_TAGLINE = 'Braid pricing, minus the guesswork.';
export const SITE_DESCRIPTION =
  'Free braid pricing and cost calculators, transparent price benchmarks for 20 styles, and state-by-state estimates for braiders and clients.';

const buildEnv = typeof process !== 'undefined' && process.env ? process.env : {};
const publicSiteUrl = env.PUBLIC_SITE_URL || buildEnv.PUBLIC_SITE_URL;
const vercelHost = buildEnv.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = String(
  publicSiteUrl || (vercelHost ? `https://${vercelHost}` : 'https://braidledger.com')
).replace(/\/+$/, '');
export const CONTACT_EMAIL = String(env.PUBLIC_CONTACT_EMAIL || 'hello@braidledger.com');

/** Google AdSense publisher ID, e.g. "ca-pub-1234567890123456". Leave empty to disable ads. */
export const ADSENSE_CLIENT = String(env.PUBLIC_ADSENSE_CLIENT || '').trim();
export const ADS_ENABLED = /^ca-pub-\d{10,20}$/.test(ADSENSE_CLIENT);
export const AD_SLOTS = {
  top: String(env.PUBLIC_AD_SLOT_TOP || '').trim(),
  inArticle: String(env.PUBLIC_AD_SLOT_IN_ARTICLE || '').trim(),
  sidebar: String(env.PUBLIC_AD_SLOT_SIDEBAR || '').trim(),
};

/** Privacy-friendly, cookieless analytics (Plausible). Leave empty to disable. */
export const PLAUSIBLE_DOMAIN = String(env.PUBLIC_PLAUSIBLE_DOMAIN || '').trim();
export const PLAUSIBLE_SRC = String(env.PUBLIC_PLAUSIBLE_SRC || 'https://plausible.io/js/script.js').trim();
export const ANALYTICS_ENABLED = PLAUSIBLE_DOMAIN.length > 0;

/** Set to "1" to show ad slots in local development without real ad code. */
export const AD_PLACEHOLDERS = env.PUBLIC_AD_PLACEHOLDERS === '1';

export const CONSENT_STORAGE_KEY = 'braidledger-consent-v1';
export const PRO_STORAGE_KEY = 'braidledger-pro-settings-v1';

export const NAV_LINKS = [
  { href: '/braid-pricing-calculator/', label: 'Pricing calculator', short: 'Pricing' },
  { href: '/braid-cost-calculator/', label: 'Cost calculator', short: 'Cost' },
  { href: '/guides/', label: 'Guides', short: 'Guides' },
];

export const FOOTER_TOOLS = [
  { href: '/braid-pricing-calculator/', label: 'Braid pricing calculator' },
  { href: '/braid-cost-calculator/', label: 'Braid cost calculator' },
  { href: '/tools/', label: 'All tools' },
  { href: '/braid-styles/', label: 'Braid style price guide' },
  { href: '/braid-cost/', label: 'Braid costs by state' },
];

export const FOOTER_GUIDES = [
  { href: '/guides/how-much-to-charge-for-braids/', label: 'How much to charge for braids' },
  { href: '/guides/how-much-do-braids-cost/', label: 'How much do braids cost?' },
  { href: '/guides/how-much-to-charge-for-knotless-braids/', label: 'Knotless braid pricing' },
  { href: '/guides/braiding-hair-packs-guide/', label: 'Braiding hair packs guide' },
  { href: '/guides/', label: 'All guides' },
];

export const FOOTER_COMPANY = [
  { href: '/about/', label: 'About' },
  { href: '/methodology/', label: 'Methodology & data' },
  { href: '/advertise/', label: 'Advertise / sponsor' },
  { href: '/privacy/', label: 'Privacy' },
  { href: '/terms/', label: 'Terms' },
  { href: '/disclaimer/', label: 'Disclaimer' },
];

/** Absolute URL helper. Pass paths with or without a trailing slash. */
export function absoluteUrl(path = '/') {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${clean}`;
}

/** Canonical URL for a page: always absolute with a trailing slash. */
export function canonicalUrl(pathname = '/') {
  let p = pathname.split(/[?#]/)[0] || '/';
  if (!p.startsWith('/')) p = `/${p}`;
  if (p !== '/' && !p.endsWith('/') && !/\.[a-z0-9]{2,5}$/i.test(p)) p = `${p}/`;
  return `${SITE_URL}${p}`;
}
