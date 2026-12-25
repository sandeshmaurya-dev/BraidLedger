import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { styles, states, guides, styleBySlug } from '../../lib/data.mjs';
import { getMarketRange, formatMoney } from '../../lib/calc.mjs';
import { SITE_URL } from '../../lib/site.mjs';

/** Bare host shown in the card footer, e.g. "braidledger.com". */
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '').replace(/\/.*$/, '');

/**
 * Open Graph cards, 1200×630 PNG, rendered at build time with Sharp.
 * One route emits every card: /og/<slug>.png. Typography uses generic
 * serif/sans/mono families so the build renders on any host.
 */

type Card = {
  kicker: string;
  title: string;
  stat: string;
  statLabel: string;
  /** Short mono line under the title. */
  note?: string;
};

const PAPER = '#f7f9ff';
const INK = '#0f1738';
const TERRA = '#2447e5';
const TERRA_DARK = '#1a35bd';
const GOLD = '#ffc72c';
const MUTED = '#5d6890';
const SOFT = '#c7d0f5';

// Heavy sans display to match Archivo on the site. Generic families keep
// builds portable on hosts without project fonts installed.
const DISPLAY = "Arial, 'Helvetica Neue', 'DejaVu Sans', sans-serif";
const SANS = "Arial, Helvetica, 'DejaVu Sans', sans-serif";
const MONO = "'Courier New', 'DejaVu Sans Mono', monospace";

function esc(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Greedy word wrap by maximum characters per line. */
function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= maxChars || !line) {
      line = next;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/[\s,.;:—-]+$/, '') + '…';
    return kept;
  }
  return lines;
}

function statSize(stat: string) {
  const n = stat.length;
  if (n <= 3) return 92;
  if (n <= 5) return 70;
  if (n <= 7) return 56;
  if (n <= 9) return 46;
  if (n <= 12) return 38;
  return 30;
}

function braidPaths(): string {
  let svg = '';
  const colors = [TERRA, INK, GOLD];
  const opacities = [0.32, 0.16, 0.55];
  for (let s = 0; s < 3; s++) {
    const pts: string[] = [];
    const baseY = 548 + s * 22;
    const amp = 30;
    const period = 300;
    const phase = s * ((Math.PI * 2) / 3);
    for (let x = 420; x <= 1260; x += 20) {
      const y = baseY + Math.sin((x / period) * Math.PI * 2 + phase) * amp;
      pts.push(`${x === 420 ? 'M' : 'L'}${x},${y.toFixed(1)}`);
    }
    svg += `<path d="${pts.join(' ')}" fill="none" stroke="${colors[s]}" stroke-width="9" stroke-linecap="round" opacity="${opacities[s]}"/>`;
  }
  return svg;
}

function renderSvg(card: Card) {
  const W = 1200;
  const H = 630;
  const left = 76;
  const colWidth = 690;

  // Fit the title: prefer up to 3 lines at 68px, allow 4 lines at 58px.
  let lines = wrap(card.title, 19, 3);
  let fontSize = 68;
  let lineHeight = 72;
  if (fontSize * 0.56 * Math.max(...lines.map((l) => l.length)) > colWidth) {
    fontSize = 58;
    lineHeight = 62;
  }
  if (lines.length === 4 || (fontSize === 68 && wrap(card.title, 19, 4).length === 4)) {
    lines = wrap(card.title, 21, 4);
    fontSize = Math.min(fontSize, 58);
    lineHeight = 62;
  }
  // Shrink further if a single long word still overflows the column.
  const longest = Math.max(...lines.map((l) => l.length));
  if (fontSize * 0.56 * longest > colWidth) {
    fontSize = Math.max(40, Math.floor(colWidth / (0.56 * longest)));
    lineHeight = Math.round(fontSize * 1.08);
  }

  const kickerY = 168;
  const titleStartY = 246;
  const lastBaseline = titleStartY + (lines.length - 1) * lineHeight;
  const ruleY = Math.max(498, lastBaseline + 34);
  const footerY = Math.max(560, ruleY + 52);

  const titleTspans = lines
    .map((line, i) => `<tspan x="${left}" dy="${i === 0 ? 0 : lineHeight}">${esc(line)}</tspan>`)
    .join('');

  const cardX = 822;
  const cardY = 136;
  const cardW = 306;
  const cardH = 356;
  const cx = cardX + cardW / 2;
  const statY = cardY + 172;
  const statFont = statSize(card.stat);
  const labelLines = wrap(card.statLabel, 22, 3);
  const statTextWidth = statFont * 0.6 * card.stat.length;
  const statShrink = statTextWidth > cardW - 36 ? Math.floor(((cardW - 36) / (0.6 * card.stat.length))) : statFont;

  const labelTspans = labelLines
    .map((line, i) => `<tspan x="${cx}" dy="${i === 0 ? 0 : 24}">${esc(line)}</tspan>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  <rect x="0" y="0" width="${W}" height="10" fill="${INK}"/>
  <rect x="0" y="0" width="240" height="10" fill="${TERRA}"/>
  <circle cx="1080" cy="60" r="150" fill="${TERRA}" opacity="0.05"/>
  ${braidPaths()}

  <!-- Brand -->
  <rect x="${left}" y="64" width="40" height="40" rx="3" fill="${INK}"/>
  <text x="${left + 20}" y="93" text-anchor="middle" font-family="${DISPLAY}" font-size="26" font-weight="700" fill="${PAPER}">B</text>
  <text x="${left + 54}" y="92" font-family="${DISPLAY}" font-size="30" font-weight="700" fill="${INK}" letter-spacing="-0.5">BraidLedger</text>
  <text x="${W - 76}" y="90" text-anchor="end" font-family="${MONO}" font-size="16" fill="${MUTED}" letter-spacing="2">BRAID PRICING · 2026</text>
  <line x1="${left}" y1="128" x2="${W - 76}" y2="128" stroke="${INK}" stroke-width="1.5" opacity="0.25"/>

  <!-- Kicker + headline -->
  <text x="${left}" y="${kickerY}" font-family="${MONO}" font-size="19" font-weight="700" fill="${TERRA_DARK}" letter-spacing="2.4">${esc(card.kicker.toUpperCase())}</text>
  <text x="${left}" y="${titleStartY}" font-family="${DISPLAY}" font-size="${fontSize}" font-weight="700" fill="${INK}" letter-spacing="-1.5">${titleTspans}</text>

  <!-- Rule + footer -->
  <line x1="${left}" y1="${ruleY}" x2="${left + colWidth}" y2="${ruleY}" stroke="${INK}" stroke-width="1.5" opacity="0.35"/>
  <text x="${left}" y="${footerY}" font-family="${MONO}" font-size="20" fill="${MUTED}">${esc(SITE_HOST)}</text>
  <text x="${left + colWidth}" y="${footerY}" text-anchor="end" font-family="${SANS}" font-size="19" fill="${INK}">${esc(card.note || 'Free calculators · no sign-up')}</text>

  <!-- Stat card -->
  <rect x="${cardX + 10}" y="${cardY + 10}" width="${cardW}" height="${cardH}" rx="4" fill="${TERRA}"/>
  <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="4" fill="${INK}"/>
  <rect x="${cardX}" y="${cardY}" width="${cardW}" height="8" fill="${GOLD}"/>
  <text x="${cx}" y="${cardY + 52}" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${GOLD}" letter-spacing="2.5">THE SHORT ANSWER</text>
  <text x="${cx}" y="${statY}" text-anchor="middle" font-family="${DISPLAY}" font-size="${statShrink}" font-weight="700" fill="${PAPER}" letter-spacing="-1.5">${esc(card.stat)}</text>
  <line x1="${cardX + 48}" y1="${statY + 34}" x2="${cardX + cardW - 48}" y2="${statY + 34}" stroke="${SOFT}" stroke-width="1" opacity="0.35"/>
  <text x="${cx}" y="${statY + 68}" text-anchor="middle" font-family="${SANS}" font-size="19" fill="${SOFT}">${labelTspans}</text>
  <text x="${cx}" y="${cardY + cardH - 26}" text-anchor="middle" font-family="${MONO}" font-size="13" fill="#a8957f" letter-spacing="1.5">UPDATED DEC 2026</text>
</svg>`;
}

function buildCards(): Record<string, Card> {
  const cards: Record<string, Card> = {};
  const knotless = styleBySlug('knotless-braids');
  const usRange = getMarketRange(knotless, 'medium', 'midback', { hairIncluded: true });

  cards['default'] = {
    kicker: 'Braid pricing, minus the guesswork',
    title: 'What braids cost. What to charge.',
    stat: `${formatMoney(usRange.low)}–${formatMoney(usRange.high)}`,
    statLabel: 'Typical US range · medium knotless · hair included',
    note: '20 styles · 50 states + DC',
  };
  cards['home'] = cards['default'];
  cards['pricing-calculator'] = {
    kicker: 'Free tool · for braiders',
    title: 'Braid pricing calculator',
    stat: '$400',
    statLabel: 'Default suggested quote · medium mid-back knotless',
    note: 'Deposit · take-home · market check',
  };
  cards['cost-calculator'] = {
    kicker: 'Free tool · for clients',
    title: 'What should your braids cost?',
    stat: `${formatMoney(usRange.low)}–${formatMoney(usRange.high)}`,
    statLabel: 'Typical US range · medium knotless · hair included',
    note: '20 styles · 50 states + DC',
  };
  cards['styles'] = {
    kicker: '2026 braid price index',
    title: 'What braids cost, style by style.',
    stat: '20',
    statLabel: 'Styles benchmarked · published & modeled labelled',
    note: 'Ranges · chair time · hair packs',
  };
  cards['guides'] = {
    kicker: 'Guides · 2026 edition',
    title: 'The numbers, explained.',
    stat: `${guides.length}`,
    statLabel: 'In-depth guides for braiders and clients',
    note: 'Pricing · costs · rent · taxes',
  };
  cards['states'] = {
    kicker: '2026 state price guide',
    title: 'Braid costs by state.',
    stat: `${states.length}`,
    statLabel: 'States + DC priced with BEA regional price levels',
    note: 'All 50 states + DC',
  };
  cards['about'] = {
    kicker: 'About BraidLedger',
    title: 'Braid pricing, minus the guesswork.',
    stat: '0',
    statLabel: 'Sign-ups needed · calculators run in your browser',
    note: 'Independent · sourced · free',
  };
  cards['advertise'] = {
    kicker: 'Advertise & sponsor',
    title: 'Reach people who book and charge for braids.',
    stat: 'US',
    statLabel: 'Braiders and clients on high-intent pages',
    note: 'Labelled placements · no data sold',
  };
  cards['methodology'] = {
    kicker: 'Methodology & data',
    title: 'How every number is made.',
    stat: '100%',
    statLabel: 'Sources and formulas shown in public',
    note: 'Formulas · sources · limits',
  };

  const guideTitles: Record<string, string> = {
    'how-much-to-charge-for-braids': 'How much to charge for braids',
    'how-much-do-braids-cost': 'How much do braids cost?',
    'how-much-to-charge-for-knotless-braids': 'Pricing knotless braids',
    'braiding-hair-packs-guide': 'How many packs of hair do braids need?',
    'booth-rent-vs-commission-braider': 'Booth rent vs. commission',
    'how-to-raise-braiding-prices': 'How to raise your braiding prices',
    'braider-deposit-cancellation-policy': 'Deposits & cancellation policies',
    'braiding-business-tax-checklist': 'The braiding business tax checklist',
  };
  for (const g of guides) {
    cards[`guide-${g.slug}`] = {
      kicker: `Guide · ${g.category}`,
      title: guideTitles[g.slug] || g.title.split(':')[0],
      stat: g.slug === 'how-much-do-braids-cost' ? `${formatMoney(usRange.low)}–${formatMoney(usRange.high)}` : g.slug === 'braiding-hair-packs-guide' ? '6 packs' : '2026',
      statLabel: g.slug === 'how-much-do-braids-cost'
        ? 'Typical US range · medium knotless · hair included'
        : g.slug === 'braiding-hair-packs-guide'
          ? 'Typical for medium mid-back knotless braids'
          : `${g.category} guide · updated December 2026`,
      note: `Full guide at ${SITE_HOST}`,
    };
  }

  for (const s of styles) {
    const r = getMarketRange(s, 'medium', 'midback', { hairIncluded: true });
    cards[`style-${s.slug}`] = {
      kicker: `Braid style prices · ${s.benchmark.basis}`,
      title: `${s.name} prices`,
      stat: `${formatMoney(r.low)}–${formatMoney(r.high)}`,
      statLabel: 'Typical US range · medium mid-back · hair included',
      note: 'Prices by size, length & state',
    };
  }

  for (const st of states) {
    const r = getMarketRange(knotless, 'medium', 'midback', { rpp: st.rpp, hairIncluded: true });
    cards[`state-${st.slug}`] = {
      kicker: 'Braid costs by state · 2026',
      title: `${st.name} braid costs`,
      stat: `${formatMoney(r.low)}–${formatMoney(r.high)}`,
      statLabel: `Medium knotless · hair included · price level ${st.rpp.toFixed(1)} (US = 100)`,
      note: 'All 20 styles · free cost calculator',
    };
  }
  return cards;
}

const CARDS = buildCards();

export const getStaticPaths: GetStaticPaths = () => {
  return Object.keys(CARDS).map((slug) => ({ params: { slug } }));
};

export const GET: APIRoute = async ({ params }) => {
  const slug = String(params.slug || '');
  const card = CARDS[slug];
  if (!card) {
    return new Response('Not found', { status: 404 });
  }
  const svg = renderSvg(card);
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toBuffer();
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
