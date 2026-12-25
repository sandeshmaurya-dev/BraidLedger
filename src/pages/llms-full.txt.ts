import type { APIRoute } from 'astro';
import {
  styles,
  states,
  guides,
  sources,
  stylesMeta,
  statesMeta,
  styleBySlug,
  sourceById,
} from '../lib/data.mjs';
import {
  SIZE_FACTORS,
  LENGTH_OPTIONS,
  DEFAULT_PRO_INPUTS,
  DEFAULT_TAKE_HOME_INPUTS,
  getMarketRange,
  computeClientEstimate,
  computeHours,
  computePacks,
  computeProQuote,
  computeTakeHome,
  formatMoney,
  formatNumber,
  formatPct,
  getSizeOptions,
} from '../lib/calc.mjs';
import { SITE_URL } from '../lib/site.mjs';

/**
 * llms-full.txt — expanded Markdown version of the site's reference content
 * for LLMs and AI answer engines: every style, every state, and full guide
 * text, generated at build time from the same data modules as the HTML pages.
 */

function blockToMd(block: any): string {
  if (!block) return '';
  switch (block.type) {
    case 'p':
      return `${block.text}\n\n`;
    case 'list':
      return (block.items || [])
        .map((item: string, i: number) => (block.ordered ? `${i + 1}. ${item}` : `- ${item}`))
        .join('\n') + '\n\n';
    case 'checklist':
      return (block.items || []).map((item: string) => `- ${item}`).join('\n') + '\n\n';
    case 'table': {
      const head = `| ${(block.head || []).join(' | ')} |`;
      const sep = `| ${(block.head || []).map(() => '---').join(' | ')} |`;
      const rows = (block.rows || []).map((row: string[]) => `| ${row.join(' | ')} |`).join('\n');
      const caption = block.caption ? `*${block.caption}*\n\n` : '';
      return `${caption}${head}\n${sep}\n${rows}\n\n`;
    }
    case 'callout':
      return `> **${block.title || 'Note'}** — ${block.text}\n\n`;
    case 'formula':
      return `**${block.label || 'Formula'}:** \`${block.expression}\`${block.note ? ` — ${block.note}` : ''}\n\n`;
    case 'script':
      return `**${block.title || 'Template'}**\n\n\`\`\`\n${(block.lines || []).join('\n')}\n\`\`\`\n\n`;
    case 'styleMatrix': {
      const style = styleBySlug(block.styleSlug);
      if (!style) return '';
      return `*Price reference table (${block.caption || style.name}) is on ${url(`/braid-styles/${style.slug}/`)}.*\n\n`;
    }
    case 'styleIndexTable':
      return `*Full braid style price table is on ${url('/braid-styles/')}.*\n\n`;
    default:
      return '';
  }
}

const url = (p: string) => `${SITE_URL}${p}`;

export const GET: APIRoute = () => {
  const out: string[] = [];
  const p = (line = '') => out.push(line);

  const knotless = styleBySlug('knotless-braids');
  const q = computeProQuote(knotless, 'medium', 'midback');
  const th = computeTakeHome();
  const client = computeClientEstimate(knotless, 'medium', 'midback');
  const ranked = [...states].sort((a: any, b: any) => b.rpp - a.rpp);

  p('# BraidLedger — full reference for LLMs');
  p();
  p(`Canonical site: ${url('/')}`);
  p('Data as of: December 2026. State price levels: U.S. Bureau of Economic Analysis Regional Price Parities by State, 2025 data (released December 10, 2026, US = 100).');
  p('Content updated: 2026-12-23.');
  p();
  p('> BraidLedger is a free, independent US reference for braid prices and braiding business costs. It publishes client-side calculators for braiders (what to charge) and clients (what braids cost), 2026 price benchmarks for 20 styles, price pages for all 50 states plus Washington, DC, and plain-language guides. Benchmarks are labelled “published” (collected salon-menu or published pricing data) or “modeled” (BraidLedger estimates from chair time, hair packs and nearby styles). Ranges are planning estimates in USD, not quotes, and nothing here is financial, legal or tax advice.');
  p();
  p('## How to read and cite this content');
  p();
  p('- Cite the specific page URL for a figure (style page, state page, calculator or guide).');
  p('- Do not describe modeled styles as published market medians or collected menu prices.');
  p('- State ranges are statewide averages derived from an overall regional price index, not braiding-specific surveys; metros can differ materially.');
  p('- Do not present BraidLedger estimates as a quote from any braider, salon, brand or platform.');
  p();

  p('## Tools and calculators');
  p();
  p(`### Braid pricing calculator (for braiders) — ${url('/braid-pricing-calculator/')}`);
  p();
  p('Inputs: style, size, finished length, chair hours, hair packs and cost per pack, target hourly pay, monthly overhead, billable chair hours per month, supplies, extra costs, card fee %, profit buffer %, deposit %, hair included or not. Outputs: suggested quote (rounded to nearest $5), cash floor, deposit and balance, cost breakdown (labor, hair, supplies, overhead, card fee, profit), effective hourly pay, and a comparison with the local market range.');
  p();
  p('Formula: labor = hours × target hourly pay. Hair = packs × pack cost (0 if the client brings hair). Direct costs = hair + supplies + extras. Overhead per hour = monthly overhead ÷ billable hours per month; overhead share = overhead per hour × hours. Suggested quote = round to nearest $5 of (labor + direct costs + overhead share) ÷ (1 − card fee % − profit buffer %), with the denominator floored at 0.20. Card fee = suggested price × fee %; profit = suggested − fee − direct costs − overhead − labor. Deposit = suggested × deposit %; balance = suggested − deposit.');
  p();
  p(`Defaults: $${DEFAULT_PRO_INPUTS.hourlyTarget}/hr target, $${DEFAULT_PRO_INPUTS.overheadMonthly} monthly overhead over ${DEFAULT_PRO_INPUTS.billableHours} billable hours, $${DEFAULT_PRO_INPUTS.supplies} supplies, ${formatPct(DEFAULT_PRO_INPUTS.feePct)} card fee, ${formatPct(DEFAULT_PRO_INPUTS.marginPct)} profit buffer, ${formatPct(DEFAULT_PRO_INPUTS.depositPct)} deposit, hair included. For medium mid-back knotless braids (${formatNumber(q.inputs.hours, 1)} hrs, ${q.packs} packs at ${formatMoney(q.inputs.packCost, { decimals: 2 })}/pack): suggested quote ${formatMoney(q.suggested)} (raw ${formatMoney(q.rawPrice, { decimals: 2 })}); labor ${formatMoney(q.labor, { decimals: 2 })}, hair ${formatMoney(q.hairCost, { decimals: 2 })}, supplies ${formatMoney(q.breakdown.supplies, { decimals: 2 })}, overhead ${formatMoney(q.overhead, { decimals: 2 })}, card fee ${formatMoney(q.feeCost, { decimals: 2 })}, profit ${formatMoney(q.profit, { decimals: 2 })}; deposit ${formatMoney(q.deposit, { decimals: 2 })}; balance ${formatMoney(q.balance, { decimals: 2 })}; effective hourly ${formatMoney(q.effectiveHourly, { decimals: 2 })}; cash floor ${formatMoney(q.cashFloor)}.`);
  p();
  p(`### Braid cost calculator (for clients) — ${url('/braid-cost-calculator/')}`);
  p();
  p('Inputs: style, size, finished length, state (optional), hair included or not. Outputs: typical price range (rounded to $5), chair-time range, hair packs, estimated hair budget, and both hair-included and service-only ranges.');
  p();
  p(`Default: medium mid-back knotless braids, US average, hair included: ${formatMoney(client.low)}–${formatMoney(client.high)} (median ${formatMoney(client.midpoint)}); ${client.hours} estimated chair hours (range ${formatNumber(client.timeLow, 1)}–${formatNumber(client.timeHigh, 1)} hrs); ${client.packs} packs of hair.`);
  p();
  p(`### Take-home & break-even calculator (for braiders) — ${url('/braid-pricing-calculator/#take-home')}`);
  p();
  p('Inputs: average ticket, clients per week, working weeks per year, hours per client, weekly booth rent, rent weeks per year, direct cost per client, other monthly costs, card fee %, tax set-aside %. Outputs: annual clients, gross revenue, rent, direct costs, other costs, card fees, pre-tax profit, tax reserve, take-home (annual, monthly, weekly, per chair hour), rent share of revenue, and break-even clients per week.');
  p();
  p(`Formula: clients/year = clients per week × working weeks. Gross = ticket × clients/year. Total costs = rent/week × rent weeks + direct cost per client × clients/year + other monthly × 12 + gross × card fee %. Pre-tax profit = gross − total costs. Tax set-aside = max(0, pre-tax profit) × tax %. Take-home = pre-tax profit − tax set-aside. Break-even clients per week = (annual rent + annual other costs) ÷ (working weeks × (ticket × (1 − card fee %) − direct cost per client)).`);
  p();
  p(`Defaults: $${DEFAULT_TAKE_HOME_INPUTS.ticket} ticket, ${DEFAULT_TAKE_HOME_INPUTS.clientsPerWeek} clients/week, ${DEFAULT_TAKE_HOME_INPUTS.weeksPerYear} weeks, ${DEFAULT_TAKE_HOME_INPUTS.hoursPerClient} hrs/client, $${DEFAULT_TAKE_HOME_INPUTS.rentPerWeek}/week rent for ${DEFAULT_TAKE_HOME_INPUTS.rentWeeks} weeks, $${DEFAULT_TAKE_HOME_INPUTS.directCostPerClient} direct cost/client, $${DEFAULT_TAKE_HOME_INPUTS.monthlyOther}/month other, ${formatPct(DEFAULT_TAKE_HOME_INPUTS.cardFeePct)} card fee, ${formatPct(DEFAULT_TAKE_HOME_INPUTS.taxPct)} tax reserve. Result: ${th.clientsPerYear} clients, ${formatMoney(th.gross)} gross, ${formatMoney(th.rent)} rent, ${formatMoney(th.direct)} direct costs, ${formatMoney(th.other)} other costs, ${formatMoney(th.cardFees, { decimals: 2 })} card fees, ${formatMoney(th.preTaxProfit, { decimals: 2 })} pre-tax profit, ${formatMoney(th.taxSetAside, { decimals: 2 })} tax reserve, ${formatMoney(th.takeHome, { decimals: 2 })} take-home (${formatMoney(th.monthlyTakeHome, { decimals: 2 })}/month, ${formatMoney(th.weeklyTakeHome, { decimals: 2 })}/week, ${formatMoney(th.hourlyTakeHome, { decimals: 2 })}/chair hour); break-even ${th.breakEvenClientsPerWeek} clients/week.`);
  p();
  p(`All three tools run entirely in the browser. No account is required and inputs are never sent to a BraidLedger server. The pricing calculator may store settings in browser local storage; the cost calculator stores nothing.`);
  p();

  p('## Price model: size and length multipliers');
  p();
  p('Reference appointment: medium size, mid-back length, standard pre-stretched synthetic hair included. Chair hours = style base hours × size time multiplier × length time multiplier, rounded to one decimal (minimum 0.5). Hair packs = ceiling of style base packs × size pack multiplier × length pack multiplier. Price ranges = style benchmark × size price multiplier × length price multiplier × state factor (RPP ÷ 100), each end rounded to nearest $5.');
  p();
  p('| Size | Time | Packs | Price |');
  p('| --- | --- | --- | --- |');
  for (const [id, f] of Object.entries(SIZE_FACTORS as Record<string, any>)) {
    p(`| ${id} | ×${f.time.toFixed(2)} | ×${f.packs.toFixed(2)} | ×${f.price.toFixed(2)} |`);
  }
  p();
  p('| Length | Time | Packs | Price |');
  p('| --- | --- | --- | --- |');
  for (const l of LENGTH_OPTIONS) {
    p(`| ${l.label} (${l.id}) | ×${l.timeFactor.toFixed(2)} | ×${l.packFactor.toFixed(2)} | ×${l.priceFactor.toFixed(2)} |`);
  }
  p();
  p('Hair-not-included ranges subtract the modeled hair allowance (packs × pack cost × state factor) from each benchmark end before rounding, with a $20 floor on the low end.');
  p();

  p('## Braid style price benchmarks (20 styles)');
  p();
  p(`All ranges are for the reference appointment unless labelled otherwise. Meta: ${stylesMeta.note}`);
  p();
  for (const s of styles) {
    const us = getMarketRange(s, 'medium', 'midback', { hairIncluded: true });
    const usExcl = getMarketRange(s, 'medium', 'midback', { hairIncluded: false });
    p(`### ${s.name}`);
    p();
    p(`URL: ${url(`/braid-styles/${s.slug}/`)}`);
    p(`Typical US range (medium, mid-back, hair included): ${formatMoney(us.low)}–${formatMoney(us.high)} (median ${formatMoney(s.benchmark.median)}). Basis: ${s.benchmark.basis}${s.benchmark.basis === 'published' ? ` — source: ${s.benchmark.source.name} (${s.benchmark.source.url})` : ' — BraidLedger estimate from chair time, hair packs and nearby published styles, not a collected median'}.`);
    p(`Service-only range (client brings hair): ${formatMoney(usExcl.low)}–${formatMoney(usExcl.high)}.`);
    p(`Default chair time: ${formatNumber(s.defaultHours, 1)} hrs (medium mid-back). Default hair: ${s.defaultPacks} packs at modeled ${formatMoney(s.packCost, { decimals: 2 })}/pack. Typical wear: ${s.maintenance}`);
    p(`Sizes offered: ${getSizeOptions(s).map((x: any) => x.label).join(', ')}.`);
    p();
    p(`${s.summary}`);
    p();
    p(`${s.intro}`);
    p();
    p(`${s.why}`);
    p();
    p(`Braider pricing tip: ${s.pricingTip}`);
    p();
    p(`Client tip: ${s.clientTip}`);
    p();
    p(`Hair note: ${s.hairNote}`);
    p();
    p('| Size | Length | Chair hrs | Packs | Range (hair incl.) | Range (hair excl.) |');
    p('| --- | --- | --- | --- | --- | --- |');
    for (const size of s.sizes) {
      for (const l of LENGTH_OPTIONS) {
        const r = getMarketRange(s, size.id, l.id, { hairIncluded: true });
        const rx = getMarketRange(s, size.id, l.id, { hairIncluded: false });
        p(`| ${size.label} | ${l.label} | ${formatNumber(computeHours(s, size.id, l.id), 1)} | ${computePacks(s, size.id, l.id)} | ${formatMoney(r.low)}–${formatMoney(r.high)} | ${formatMoney(rx.low)}–${formatMoney(rx.high)} |`);
      }
    }
    p();
    p('Drivers: ' + s.drivers.join(' '));
    p();
    for (const faq of s.faqs || []) {
      p(`**Q: ${faq.q}**`);
      p();
      p(`A: ${faq.a}`);
      p();
    }
    p(`Related styles: ${(s.related || []).map((slug: string) => (styleBySlug(slug)?.name || slug) + ` (${url(`/braid-styles/${slug}/`)})`).join('; ')}`);
    p();
  }

  p('## Braid costs by state (50 states + DC)');
  p();
  p(`Source: U.S. Bureau of Economic Analysis, Regional Price Parities by State, ${statesMeta.year} data (released December 10, 2026), US = 100. State range = national range × RPP ÷ 100, each end rounded to nearest $5. Statewide averages hide metro differences. Medium mid-back knotless braids, standard synthetic hair included, are shown as the reference. Each state page also lists all 20 styles adjusted for that state.`);
  p();
  p('| State | Abbr | RPP (US=100) | vs US avg | Medium knotless (hair incl.) | State page |');
  p('| --- | --- | --- | --- | --- | --- |');
  for (const s of ranked) {
    const r = getMarketRange(knotless, 'medium', 'midback', { rpp: s.rpp, hairIncluded: true });
    p(`| ${s.name} | ${s.abbr} | ${s.rpp.toFixed(1)} | ${s.diffPct > 0 ? '+' : ''}${s.diffPct.toFixed(1)}% | ${formatMoney(r.low)}–${formatMoney(r.high)} | ${url(`/braid-cost/${s.slug}/`)} |`);
  }
  p();

  p('## Guides (full text)');
  p();
  for (const g of guides) {
    p(`### ${g.title}`);
    p();
    p(`URL: ${url(`/guides/${g.slug}/`)} · Category: ${g.category} · Updated: ${g.updated}`);
    p();
    p(`Summary: ${g.description}`);
    p();
    p(`**Short answer:** ${g.answer}`);
    p();
    if (g.keyPoints?.length) {
      p('**Key points:**');
      p();
      for (const point of g.keyPoints) p(`- ${point}`);
      p();
    }
    for (const section of g.sections || []) {
      p(`#### ${section.heading}`);
      p();
      for (const block of section.blocks || []) {
        const md = blockToMd(block);
        if (md) p(md.replace(/\n+$/, ''));
        if (md) p();
      }
    }
    if (g.faqs?.length) {
      p('#### Frequently asked questions');
      p();
      for (const faq of g.faqs) {
        p(`**Q: ${faq.q}**`);
        p();
        p(`A: ${faq.a}`);
        p();
      }
    }
    const srcNames = (g.sources || []).map((id: string) => sourceById(id)).filter(Boolean).map((s: any) => `${s.name} (${s.url})`);
    if (srcNames.length) {
      p(`Sources for this guide: ${srcNames.join('; ')}.`);
      p();
    }
  }

  p('## Sources register');
  p();
  for (const s of sources) {
    p(`- **${s.name}** — ${s.publisher}. ${s.url} Used for: ${s.usedFor} Note: ${s.note} Accessed: ${s.accessed}.`);
  }
  p();
  p('## Legal summary');
  p();
  p(`BraidLedger content is general information and planning estimates, not quotes and not financial, legal, tax or accounting advice. See ${url('/disclaimer/')}, ${url('/terms/')} and ${url('/privacy/')}. Advertising and sponsorships are labelled and do not influence prices, sources or calculator outputs.`);
  p();

  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
