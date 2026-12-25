import stylesData from '../data/styles.json';
import statesData from '../data/states.json';
import sourcesData from '../data/sources.json';
import { guides } from '../data/guides.mjs';

export const styles = stylesData.styles;
export const groups = stylesData.groups;
export const stylesMeta = stylesData.meta;
export const states = statesData.states;
export const statesMeta = statesData.meta;
export const sources = sourcesData.sources;
export const sourcesMeta = sourcesData.meta;
export { guides };

/** @param {string} slug */
export function styleBySlug(slug) {
  return styles.find((s) => s.slug === slug);
}

/** @param {string} slug */
export function stateBySlug(slug) {
  return states.find((s) => s.slug === slug);
}

/** @param {string} id */
export function groupById(id) {
  return groups.find((g) => g.id === id);
}

/** @param {string} id */
export function stylesByGroup(id) {
  return styles.filter((s) => s.group === id);
}

/** @param {string} id */
export function sourceById(id) {
  return sources.find((s) => s.id === id);
}

/** @param {string} slug */
export function guideBySlug(slug) {
  return guides.find((g) => g.slug === slug);
}

/** Styles that link back to a given guide (via relatedGuides) or are tagged on the guide. */
export function guidesForStyle(style) {
  return guides.filter((g) => (g.relatedStyles || []).includes(style.slug));
}

export function guideWordCount(guide) {
  const chunks = [];
  const skipKeys = new Set(['slug', 'metaTitle', 'description', 'category', 'type', 'tone', 'href', 'id', 'mode', 'variant', 'styleSlug', 'featured', 'updated', 'sources', 'relatedStyles', 'relatedGuides', 'tools']);
  const walk = (node, key = '') => {
    if (node == null) return;
    if (skipKeys.has(key)) return;
    if (typeof node === 'string') { chunks.push(node); return; }
    if (Array.isArray(node)) { node.forEach((item) => walk(item, key)); return; }
    if (typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) walk(v, k);
    }
  };
  walk(guide.sections);
  walk(guide.faqs);
  if (guide.deck) chunks.push(guide.deck);
  if (guide.answer) chunks.push(guide.answer);
  return chunks.join(' ').split(/\s+/).filter(Boolean).length;
}

export function guideReadingMinutes(guide) {
  return Math.max(3, Math.round(guideWordCount(guide) / 210));
}

export const REGION_BY_ABBR = {
  CT: 'Northeast', ME: 'Northeast', MA: 'Northeast', NH: 'Northeast', RI: 'Northeast', VT: 'Northeast',
  NJ: 'Northeast', NY: 'Northeast', PA: 'Northeast',
  IL: 'Midwest', IN: 'Midwest', IA: 'Midwest', KS: 'Midwest', MI: 'Midwest', MN: 'Midwest', MO: 'Midwest',
  NE: 'Midwest', ND: 'Midwest', OH: 'Midwest', SD: 'Midwest', WI: 'Midwest',
  AL: 'South', AR: 'South', DE: 'South', DC: 'South', FL: 'South', GA: 'South', KY: 'South', LA: 'South',
  MD: 'South', MS: 'South', NC: 'South', OK: 'South', SC: 'South', TN: 'South', TX: 'South', VA: 'South',
  WV: 'South',
  AK: 'West', AZ: 'West', CA: 'West', CO: 'West', HI: 'West', ID: 'West', MT: 'West', NV: 'West',
  NM: 'West', OR: 'West', UT: 'West', WA: 'West', WY: 'West',
};

/** @param {{abbr: string}} state */
export function regionForState(state) {
  return REGION_BY_ABBR[state.abbr] || 'United States';
}

/**
 * Neighbouring states for internal linking: same region first, then the states
 * with the closest price level. Purely a navigation aid.
 * @param {any} state
 * @param {number} [count]
 */
export function nearbyStates(state, count = 6) {
  const sameRegion = states
    .filter((s) => s.slug !== state.slug && regionForState(s) === regionForState(state))
    .sort((a, b) => Math.abs(a.rpp - state.rpp) - Math.abs(b.rpp - state.rpp));
  const others = states
    .filter((s) => s.slug !== state.slug && regionForState(s) !== regionForState(state))
    .sort((a, b) => Math.abs(a.rpp - state.rpp) - Math.abs(b.rpp - state.rpp));
  return [...sameRegion, ...others].slice(0, count);
}

/** @param {any} state */
export function regionStates(state) {
  return states.filter((s) => regionForState(s) === regionForState(state));
}

/** Price-level tier label and blurb for a state. */
export function stateTiers() {
  return {
    high: states.filter((s) => s.rpp >= 104),
    mid: states.filter((s) => s.rpp > 96 && s.rpp < 104),
    low: states.filter((s) => s.rpp <= 96),
  };
}

export const HOME_FAQS = [
  {
    q: 'How much should I charge for braids?',
    a: 'Start with your costs, not a competitor’s menu. Add chair hours × your target hourly pay, hair and supplies, and your share of monthly overhead (rent, insurance, software, taxes). Divide that total by 1 minus your card fee and profit buffer, then round to a clean price. For medium mid-back knotless braids at $40/hour with $900 monthly overhead, BraidLedger’s default example comes to about $400 with hair included.',
  },
  {
    q: 'How much do braids cost in 2026?',
    a: 'For medium, mid-back braids with standard synthetic hair included, typical US salon-menu prices are roughly $200–$300 for knotless braids, $160–$250 for box braids, $240–$350 for boho braids, and $60–$150 for simple cornrows. Small, long, or boho styles cost more; your state’s price level moves the range up or down.',
  },
  {
    q: 'Do braid prices include hair?',
    a: 'It depends on the braider. Some quotes include standard synthetic packs, others are labor only. BraidLedger’s benchmarks are normalized to include standard synthetic hair, and both calculators let you switch hair included or client-supplied so you compare like with like.',
  },
  {
    q: 'Why do braid prices vary so much between braiders?',
    a: 'Chair time, size, length, hair, and local rent explain most of the gap. A small waist-length knotless set can take three times as long as a large shoulder-length set. Location adds another 10–15% either way: California’s price level is about 11% above the US average, while Arkansas is about 14% below.',
  },
  {
    q: 'How does BraidLedger make its price ranges?',
    a: 'Twelve style benchmarks are published, sourced from 2026 salon-menu indexes and braiding-business guides. Eight are modeled by BraidLedger from chair time, hair packs, and nearby published styles. Every style page labels which one it uses and links to the source, and state pages adjust national ranges with the US Bureau of Economic Analysis Regional Price Parities.',
  },
  {
    q: 'Does BraidLedger store the numbers I enter?',
    a: 'No. Calculator math runs in your browser and nothing is sent to a server. If your browser allows local storage, BraidLedger keeps your braider settings on your own device so the pricing calculator remembers them on your next visit. The client cost calculator does not save your inputs.',
  },
];
