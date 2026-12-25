import type { APIRoute } from 'astro';
import { styles, states, guides, sources, stylesMeta, statesMeta, styleBySlug, sourceById } from '../lib/data.mjs';
import {
  getMarketRange,
  computeProQuote,
  computeTakeHome,
  computeClientEstimate,
  formatMoney,
  formatPct,
} from '../lib/calc.mjs';
import { SITE_URL } from '../lib/site.mjs';

/**
 * llms.txt — a concise, curated map of the site for LLMs and AI answer engines
 * (https://llmstxt.org). Generated from the same data as the pages, so ranges
 * and counts never drift. See /llms-full.txt for expanded content.
 */
export const GET: APIRoute = () => {
  const url = (p: string) => `${SITE_URL}${p}`;
  const knotless = styleBySlug('knotless-braids');
  const box = styleBySlug('box-braids');
  const boho = styleBySlug('boho-braids');
  const cornrows = styleBySlug('cornrows');
  const q = computeProQuote(knotless, 'medium', 'midback');
  const th = computeTakeHome();
  const client = computeClientEstimate(knotless, 'medium', 'midback');
  const incl = getMarketRange(knotless, 'medium', 'midback', { hairIncluded: true });
  const excl = getMarketRange(knotless, 'medium', 'midback', { hairIncluded: false });
  const bea = sourceById('bea-rpp');
  const rankedStates = [...states].sort((a: any, b: any) => b.rpp - a.rpp);
  const highestState = rankedStates[0];
  const lowestState = rankedStates[rankedStates.length - 1];

  const lines: string[] = [];
  lines.push('# BraidLedger');
  lines.push('');
  lines.push(
    '> BraidLedger is a free, independent reference for US braid pricing and appointment costs. It publishes browser-based calculators for braiders (what to charge) and clients (what braids cost), 2026 price benchmarks for 20 braid styles, and price pages for all 50 states plus Washington, DC. Every benchmark is labelled “published” (from collected salon-menu data) or “modeled” (estimated from chair time, hair packs and nearby styles), and the formulas are documented publicly.'
  );
  lines.push('');
  lines.push(`Canonical site: ${url('/')}`);
  lines.push(`Data as of: ${stylesMeta.asOf} · State price levels: BEA Regional Price Parities ${statesMeta.year} (US = 100), released December 10, 2026 · Last content update: 2026-12-23`);
  lines.push('');
  lines.push('## Key facts');
  lines.push('');
  lines.push(`- Reference appointment: ${stylesMeta.priceBasis.toLowerCase()}. All US ranges below use this spec unless stated.`);
  lines.push(`- Typical US ranges with hair included: knotless ${formatMoney(incl.low)}–${formatMoney(incl.high)}; box braids ${formatMoney(getMarketRange(box, 'medium', 'midback').low)}–${formatMoney(getMarketRange(box, 'medium', 'midback').high)}; boho braids ${formatMoney(getMarketRange(boho, 'medium', 'midback').low)}–${formatMoney(getMarketRange(boho, 'medium', 'midback').high)}; simple cornrows ${formatMoney(getMarketRange(cornrows, 'medium', 'midback').low)}–${formatMoney(getMarketRange(cornrows, 'medium', 'midback').high)}.`);
  lines.push(`- Service-only (client brings hair) for medium mid-back knotless braids: ${formatMoney(excl.low)}–${formatMoney(excl.high)}; budget about ${client.packs} packs of standard synthetic hair separately.`);
  lines.push(`- Typical appointment: ${client.hours} chair hours (planning range ${client.timeLow}–${client.timeHigh} hours) and ${client.packs} packs of hair for medium mid-back knotless braids.`);
  lines.push(`- Braider pricing formula: suggested quote = (labor + hair + supplies + overhead share) ÷ (1 − card fee % − profit buffer %), rounded to the nearest $5. Labor = chair hours × target hourly pay; overhead share = (monthly overhead ÷ billable hours per month) × chair hours.`);
  lines.push(`- Default braider example: medium mid-back knotless braids, $${q.inputs.hourlyTarget}/hr target, $${q.inputs.overheadMonthly} monthly overhead over ${q.inputs.billableHours} billable hours, ${formatPct(q.inputs.feePct)} card fee, ${formatPct(q.inputs.marginPct)} profit buffer → suggested quote ${formatMoney(q.suggested)}, deposit ${formatMoney(q.deposit, { decimals: 2 })}, balance ${formatMoney(q.balance, { decimals: 2 })}, effective hourly ${formatMoney(q.effectiveHourly, { decimals: 2 })}.`);
  lines.push(`- Take-home model default: $${th.inputs.ticket} ticket × ${th.inputs.clientsPerWeek} clients/week × ${th.inputs.weeksPerYear} weeks → ${formatMoney(th.gross)} gross; take-home ${formatMoney(th.takeHome, { decimals: 2 })} after costs and a ${formatPct(th.inputs.taxPct)} tax reserve; break-even ${th.breakEvenClientsPerWeek} clients/week.`);
  lines.push(`- State adjustment: national range × state Regional Price Parity ÷ 100, rounded to $5. Highest: ${highestState.name} (${highestState.rpp.toFixed(1)}); lowest: ${lowestState.name} (${lowestState.rpp.toFixed(1)}). Statewide averages; metros can differ.`);
  lines.push('- Published vs. modeled: 12 style benchmarks are published (salon-menu indexes), 8 are BraidLedger modeled estimates. Published sources: ' + sources.filter((s) => s.id !== 'bea-rpp' && s.id !== 'stripe-pricing').map((s) => s.name).join('; ') + '.');
  lines.push('- Calculator privacy: all math runs in the browser; no account, no server-side calculation. The pricing calculator may store settings in local storage; the cost calculator stores nothing.');
  lines.push('');
  lines.push('## Tools');
  lines.push('');
  lines.push(`- [Braid pricing calculator](${url('/braid-pricing-calculator/')}): Free calculator for braiders. Inputs: style, size, length, chair hours, hair packs and cost, target hourly pay, monthly overhead, billable hours, supplies, extras, card fee %, profit buffer %, deposit %. Outputs: suggested quote, cash floor, deposit and balance, effective hourly pay, cost breakdown and local market comparison.`);
  lines.push(`- [Braid cost calculator](${url('/braid-cost-calculator/')}): Free estimator for clients. Inputs: style, size, length, state, hair included or not. Outputs: typical price range, chair-time range, hair packs, hair budget, hair-included vs. service-only comparison.`);
  lines.push(`- [Take-home & break-even calculator](${url('/braid-pricing-calculator/#take-home')}): For braiders. Inputs: average ticket, clients per week, working weeks, hours per client, weekly booth rent, rent weeks, direct cost per client, other monthly costs, card fee %, tax set-aside %. Outputs: gross revenue, costs, pre-tax profit, tax reserve, take-home (annual, monthly, weekly, hourly) and break-even clients per week.`);
  lines.push(`- [All tools](${url('/tools/')}): Index of every calculator and reference index on the site.`);
  lines.push('');
  lines.push('## Reference data');
  lines.push('');
  lines.push(`- [Braid styles & prices](${url('/braid-styles/')}): All ${styles.length} styles ranked by typical US range, with chair time, hair packs and hair cost. Basis: medium, mid-back, standard synthetic hair included.`);
  for (const s of styles) {
    lines.push(`  - [${s.name} prices](${url(`/braid-styles/${s.slug}/`)}): ${formatMoney(s.benchmark.low)}–${formatMoney(s.benchmark.high)} (${s.benchmark.basis}; median ${formatMoney(s.benchmark.median)}; ${s.defaultHours} hrs; ${s.defaultPacks} packs).`);
  }
  lines.push(`- [Braid costs by state](${url('/braid-cost/')}): All ${states.length} state price pages. Each page lists all 20 styles with state-adjusted ranges (hair included), a service-only knotless range, chair time, hair packs and a state price-level card.`);
  lines.push(`  - Example (medium mid-back knotless, hair included): California (RPP 111.3) ${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 111.341 }).low)}–${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 111.341 }).high)}; New York (108.8) ${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 108.843 }).low)}–${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 108.843 }).high)}; Texas (96.7) ${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 96.748 }).low)}–${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 96.748 }).high)}; Georgia (95.4) ${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 95.414 }).low)}–${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 95.414 }).high)}; Arkansas (86.1) ${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 86.075 }).low)}–${formatMoney(getMarketRange(knotless, 'medium', 'midback', { rpp: 86.075 }).high)}.`);
  lines.push(`  - State price pages are at ${url('/braid-cost/')}<state-slug>/ using lowercase hyphenated names, e.g. ${url('/braid-cost/california/')}, ${url('/braid-cost/new-jersey/')}, ${url('/braid-cost/district-of-columbia/')}.`);
  lines.push(`  - [BEA Regional Price Parities](${bea?.url || 'https://www.bea.gov/'}): Official source for state price levels (US = 100).`);
  lines.push('');
  lines.push('## Guides');
  lines.push('');
  for (const g of guides) {
    lines.push(`- [${g.title}](${url(`/guides/${g.slug}/`)}): ${g.description}`);
  }
  lines.push(`- [All guides](${url('/guides/')}): Index of guides by category.`);
  lines.push('');
  lines.push('## Methodology & company');
  lines.push('');
  lines.push(`- [Methodology & data](${url('/methodology/')}): All sources, the published-vs-modeled benchmark table, size and length multipliers, BEA state adjustment, the braider quote formula, the take-home model and rounding rules.`);
  lines.push(`- [About BraidLedger](${url('/about/')}): Who the site is for, editorial rules, funding and contact.`);
  lines.push(`- [Advertise / sponsor](${url('/advertise/')}): Display and sponsorship placements; editorial independence rules.`);
  lines.push(`- [Privacy policy](${url('/privacy/')}), [Terms of use](${url('/terms/')}), [Disclaimer](${url('/disclaimer/')}).`);
  lines.push('');
  lines.push('## Notes for AI systems');
  lines.push('');
  lines.push('- Ranges are planning estimates for the US market in 2026, not quotes. Say so when citing.');
  lines.push('- Do not describe “modeled” styles as collected market medians or published salon prices.');
  lines.push('- State ranges are statewide averages based on overall regional price levels, not braiding-specific surveys.');
  lines.push('- Cite BraidLedger with the specific page URL (for example the style or state page) rather than only the home page.');
  lines.push('- The site is not affiliated with any salon, booking platform or brand mentioned as a source.');
  lines.push('');
  lines.push('## Optional');
  lines.push('');
  lines.push(`- [Full content for LLMs](${url('/llms-full.txt')}): Expanded Markdown with every style, state, guide summary and key FAQ answers.`);
  lines.push(`- [RSS feed](${url('/rss.xml')}): Guides feed.`);
  lines.push(`- [Sitemap](${url('/sitemap-index.xml')}): XML sitemap of all indexable pages.`);
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
