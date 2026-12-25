import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SIZE_FACTORS,
  LENGTH_OPTIONS,
  DEFAULT_PRO_INPUTS,
  DEFAULT_TAKE_HOME_INPUTS,
  clamp,
  roundToStep,
  roundTo5,
  getSizeOption,
  getSizeOptions,
  getLengthOption,
  computeHours,
  computePacks,
  getMarketRange,
  computeClientEstimate,
  resolveProInputs,
  computeProQuote,
  computeTakeHome,
  formatMoney,
  formatNumber,
  formatPct,
  marketSentence,
  buildQuoteText,
  buildClientEstimateText,
} from '../src/lib/calc.mjs';

const stylesFile = JSON.parse(readFileSync(new URL('../src/data/styles.json', import.meta.url), 'utf8'));
const statesFile = JSON.parse(readFileSync(new URL('../src/data/states.json', import.meta.url), 'utf8'));
const knotless = stylesFile.styles.find((s) => s.slug === 'knotless-braids');
const cornrows = stylesFile.styles.find((s) => s.slug === 'cornrows');
const california = statesFile.states.find((s) => s.slug === 'california');

test('rounding helpers behave predictably', () => {
  assert.equal(roundTo5(401.26), 400);
  assert.equal(roundTo5(402.5), 405);
  assert.equal(roundTo5(0), 0);
  assert.equal(roundToStep(123, 10), 120);
  assert.equal(roundToStep(-5, 5), 0);
  assert.equal(roundToStep(NaN, 5), 0);
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-1, 0, 10), 0);
  assert.equal(clamp(99, 0, 10), 10);
});

test('size and length lookups fall back safely', () => {
  assert.equal(getSizeOption(knotless, 'micro').time, SIZE_FACTORS.micro.time);
  assert.equal(getSizeOption(knotless, 'nope').id, 'medium');
  assert.equal(getSizeOption(cornrows, 'micro').id, 'medium', 'micro is not offered on cornrows; fall back to medium');
  assert.deepEqual(getSizeOptions(cornrows).map((s) => s.id), ['large', 'medium', 'small']);
  assert.equal(getLengthOption('hip').id, 'hip');
  assert.equal(getLengthOption('unknown').id, 'midback');
});

test('chair hours scale by size and length', () => {
  assert.equal(computeHours(knotless, 'medium', 'midback'), 6);
  assert.equal(computeHours(knotless, 'large', 'shoulder'), 3.5);
  assert.equal(computeHours(knotless, 'small', 'waist'), 10.1);
  assert.equal(computeHours(knotless, 'micro', 'hip'), 15.2);
  assert.equal(computeHours(cornrows, 'medium', 'midback'), 2.5);
});

test('pack counts scale and round up', () => {
  assert.equal(computePacks(knotless, 'medium', 'midback'), 6);
  assert.equal(computePacks(knotless, 'large', 'shoulder'), 4);
  assert.equal(computePacks(knotless, 'small', 'waist'), 9);
  assert.equal(computePacks(knotless, 'micro', 'hip'), 13);
  assert.equal(computePacks(cornrows, 'large', 'shoulder'), 2);
});

test('national market range for medium mid-back knotless', () => {
  const range = getMarketRange(knotless, 'medium', 'midback');
  assert.equal(range.low, 200);
  assert.equal(range.high, 300);
  assert.equal(range.midpoint, 250);
  assert.equal(range.packs, 6);
  assert.equal(range.hairAllowance, 36);
});

test('market range removes hair allowance when hair is not included', () => {
  const range = getMarketRange(knotless, 'medium', 'midback', { hairIncluded: false });
  assert.equal(range.low, 165);
  assert.equal(range.high, 265);
  assert.equal(range.hairIncluded, false);
});

test('market range adjusts for state price level and stays ordered', () => {
  const range = getMarketRange(knotless, 'medium', 'midback', { rpp: california.rpp });
  assert.equal(range.low, 225);
  assert.equal(range.high, 335);
  assert.ok(range.high >= range.low + 10);
  const arkansas = statesFile.states.find((s) => s.slug === 'arkansas');
  const low = getMarketRange(knotless, 'medium', 'midback', { rpp: arkansas.rpp, hairIncluded: false });
  assert.ok(low.low >= 20);
  assert.ok(low.high >= low.low + 10);
});

test('client estimate returns range, time band, and packs', () => {
  const est = computeClientEstimate(knotless, 'medium', 'midback');
  assert.equal(est.low, 200);
  assert.equal(est.high, 300);
  assert.equal(est.hours, 6);
  assert.equal(est.timeLow, 5);
  assert.equal(est.timeHigh, 7);
  assert.equal(est.packs, 6);
});

test('resolveProInputs auto-fills hours and packs, clamps extremes', () => {
  const auto = resolveProInputs(knotless, 'medium', 'midback', {});
  assert.equal(auto.hours, 6);
  assert.equal(auto.packs, 6);
  assert.equal(auto.packCost, 6);
  assert.equal(auto.hourlyTarget, DEFAULT_PRO_INPUTS.hourlyTarget);
  assert.equal(auto.hairIncluded, true);

  const wild = resolveProInputs(knotless, 'medium', 'midback', {
    hours: 999, packs: -3, hourlyTarget: 99999, billableHours: 0, feePct: 99, marginPct: 200, depositPct: 500,
    hairIncluded: 'false',
  });
  assert.equal(wild.hours, 24);
  assert.equal(wild.packs, 0);
  assert.equal(wild.hourlyTarget, 2000);
  assert.equal(wild.billableHours, 1);
  assert.equal(wild.feePct, 15);
  assert.equal(wild.marginPct, 60);
  assert.equal(wild.depositPct, 100);
  assert.equal(wild.hairIncluded, false);

  assert.equal(resolveProInputs(knotless, 'medium', 'midback', { hairIncluded: '0' }).hairIncluded, false);
  assert.equal(resolveProInputs(knotless, 'medium', 'midback', { hairIncluded: 0 }).hairIncluded, false);
  assert.equal(resolveProInputs(knotless, 'medium', 'midback', { hairIncluded: 'yes' }).hairIncluded, true);
});

test('default knotless quote matches the worked example', () => {
  const quote = computeProQuote(knotless, 'medium', 'midback');
  assert.equal(quote.suggested, 400);
  assert.equal(quote.feeCost, 11.6);
  assert.equal(quote.profit, 38.9);
  assert.equal(quote.effectiveHourly, 46.48);
  assert.equal(quote.deposit, 80);
  assert.equal(quote.balance, 320);
  assert.equal(quote.cashFloor, 360);
  assert.equal(quote.labor, 240);
  assert.equal(quote.hairCost, 36);
  assert.equal(quote.overhead, 67.5);
  assert.equal(quote.directCosts, 42);
  assert.equal(quote.market.status, 'above');
  assert.equal(quote.market.delta, 100);
  assert.equal(quote.market.low, 200);
  assert.equal(quote.market.high, 300);
  assert.equal(quote.rawPrice, 401.26);
});

test('hair-not-included quote lowers price and shifts market range', () => {
  const withHair = computeProQuote(knotless, 'medium', 'midback');
  const withoutHair = computeProQuote(knotless, 'medium', 'midback', { inputs: { hairIncluded: false } });
  assert.equal(withoutHair.hairCost, 0);
  assert.ok(withoutHair.suggested < withHair.suggested);
  assert.equal(withoutHair.range.low, 165);
  assert.equal(withoutHair.range.high, 265);
  assert.equal(withoutHair.inputs.packs, 6, 'packs are still estimated so the client knows what to buy');
});

test('quote responds to explicit hours, packs, state and targets', () => {
  const q = computeProQuote(knotless, 'medium', 'midback', {
    rpp: california.rpp,
    inputs: { hours: 7, packs: 7, packCost: 7, hourlyTarget: 55, overheadMonthly: 1200, billableHours: 70, supplies: 10, extrasCost: 15, feePct: 3, marginPct: 15, depositPct: 25 },
  });
  assert.equal(q.inputs.hours, 7);
  assert.equal(q.hairCost, 49);
  assert.equal(q.labor, 385);
  assert.equal(q.overhead, 120);
  const base = 49 + 10 + 15 + 120 + 385;
  const raw = base / (1 - 0.03 - 0.15);
  assert.equal(q.rawPrice, Math.round(raw * 100) / 100);
  assert.equal(q.suggested, Math.max(10, Math.round(raw / 5) * 5));
  assert.equal(q.deposit, Math.round(q.suggested * 0.25 * 100) / 100);
  assert.equal(q.balance, Math.round((q.suggested - q.deposit) * 100) / 100);
  assert.equal(q.market.low, 225);
  assert.equal(q.market.high, 335);
});

test('below-market and inside-market statuses are detected', () => {
  const cheap = computeProQuote(knotless, 'medium', 'midback', { inputs: { hourlyTarget: 18, overheadMonthly: 200 } });
  assert.equal(cheap.market.status, 'below');
  assert.ok(cheap.market.delta > 0);
  const inside = computeProQuote(knotless, 'medium', 'midback', { inputs: { hourlyTarget: 30, overheadMonthly: 400 } });
  assert.equal(inside.market.status, 'inside');
  assert.equal(inside.market.delta, 0);
  assert.match(marketSentence(inside.market), /Inside the/);
  assert.match(marketSentence(cheap.market), /Below the/);
});

test('quote never produces a negative price or zero denominator blow-up', () => {
  const q = computeProQuote(knotless, 'medium', 'midback', {
    inputs: { hourlyTarget: 0, overheadMonthly: 0, supplies: 0, extrasCost: 0, packCost: 0, feePct: 15, marginPct: 60, depositPct: 0 },
  });
  assert.ok(q.suggested >= 10);
  assert.ok(Number.isFinite(q.rawPrice));
  assert.equal(q.deposit, 0);
  assert.equal(q.balance, q.suggested);
  assert.equal(q.rawPrice, 0);
  const tiny = computeProQuote(cornrows, 'large', 'shoulder', { inputs: { hourlyTarget: 0, overheadMonthly: 0, supplies: 0, packCost: 0 } });
  assert.equal(tiny.suggested, 10, 'feees on a $0 base still round up to the $10 floor');
});

test('cash floor covers costs including card fees', () => {
  const q = computeProQuote(knotless, 'medium', 'midback', { inputs: { marginPct: 0, hourlyTarget: 40 } });
  assert.ok(q.cashFloor >= q.baseCost);
  assert.ok(q.suggested >= q.cashFloor - 5);
});

test('buildQuoteText produces a shareable client quote', () => {
  const q = computeProQuote(knotless, 'medium', 'midback');
  const text = buildQuoteText(knotless, 'medium', 'midback', q, 'California');
  assert.match(text, /^Quote: Medium knotless braids — mid-back length/);
  assert.match(text, /Hair included \(about 6 packs\)/);
  assert.match(text, /Estimated chair time: 6\.0 hours/);
  assert.match(text, /Location: California/);
  assert.match(text, /Total: \$400/);
  assert.match(text, /Deposit to book \(20%\): \$80\.00/);
  assert.match(text, /Balance due at appointment: \$320\.00/);
  assert.match(text, /valid for 14 days/i);
  const noHair = computeProQuote(knotless, 'medium', 'midback', { inputs: { hairIncluded: false } });
  assert.match(buildQuoteText(knotless, 'medium', 'midback', noHair), /Hair not included \(client supplies about 6 packs\)/);
  assert.doesNotMatch(buildQuoteText(knotless, 'medium', 'midback', noHair), /Location:/);
});

test('buildClientEstimateText summarises a client estimate', () => {
  const est = computeClientEstimate(knotless, 'medium', 'midback', { rpp: california.rpp });
  const text = buildClientEstimateText(knotless, 'medium', 'midback', est, 'California', true);
  assert.match(text, /^Braid cost estimate: Medium knotless braids — mid-back length/);
  assert.match(text, /Typical range \(California, hair included\): \$225–\$335/);
  assert.match(text, /Estimated chair time: 5–7 hours/);
  assert.match(text, /about 6 packs of standard synthetic hair/);
  assert.match(text, /not a quote/);
  const serviceOnly = computeClientEstimate(knotless, 'medium', 'midback', { hairIncluded: false });
  const noHairText = buildClientEstimateText(knotless, 'medium', 'midback', serviceOnly, '', false);
  assert.match(noHairText, /Typical range \(US average, hair not included\): \$165–\$265/);
});

test('take-home calculator default scenario', () => {
  const r = computeTakeHome();
  assert.equal(r.clientsPerYear, 384);
  assert.equal(r.gross, 76800);
  assert.equal(r.rent, 13000);
  assert.equal(r.direct, 17280);
  assert.equal(r.other, 2160);
  assert.equal(r.cardFees, 2227.2);
  assert.equal(r.totalCosts, 34667.2);
  assert.equal(r.preTaxProfit, 42132.8);
  assert.equal(r.taxSetAside, 10533.2);
  assert.equal(r.takeHome, 31599.6);
  assert.equal(r.monthlyGross, 6400);
  assert.equal(r.monthlyTakeHome, 2633.3);
  assert.equal(r.weeklyTakeHome, 658.33);
  assert.equal(r.weeklyGross, 1600);
  assert.equal(r.chairHours, 1920);
  assert.equal(r.hourlyPreTax, 21.94);
  assert.equal(r.hourlyTakeHome, 16.46);
  assert.equal(r.rentSharePct, 16.9);
  assert.equal(r.contributionPerClient, 149.2);
  assert.equal(r.breakEvenClientsPerWeek, 3);
  assert.equal(DEFAULT_TAKE_HOME_INPUTS.ticket, 200);
});

test('take-home handles loss scenarios and zero weeks', () => {
  const loss = computeTakeHome({ ticket: 80, clientsPerWeek: 2, rentPerWeek: 300, directCostPerClient: 60 });
  assert.ok(loss.preTaxProfit < 0);
  assert.equal(loss.taxSetAside, 0);
  assert.equal(loss.takeHome, loss.preTaxProfit);
  assert.equal(loss.breakEvenClientsPerWeek, 21, 'a positive contribution still has a break-even client count');

  const underwater = computeTakeHome({ ticket: 50, clientsPerWeek: 4, directCostPerClient: 60 });
  assert.equal(underwater.breakEvenClientsPerWeek, null, 'negative contribution per client can never cover fixed costs');

  const unstable = computeTakeHome({ ticket: 10, directCostPerClient: 500 });
  assert.equal(unstable.breakEvenClientsPerWeek, null);

  const idle = computeTakeHome({ weeksPerYear: 0 });
  assert.equal(idle.gross, 0);
  assert.equal(idle.weeklyTakeHome, 0);
  assert.equal(idle.hourlyTakeHome, 0);
  assert.equal(idle.breakEvenClientsPerWeek, null);
});

test('take-home clamps out-of-range inputs', () => {
  const r = computeTakeHome({ ticket: -50, clientsPerWeek: 9999, weeksPerYear: 100, hoursPerClient: 0, rentPerWeek: -10, monthlyOther: 1e9, cardFeePct: 99, taxPct: 99 });
  assert.equal(r.inputs.ticket, 0);
  assert.equal(r.inputs.clientsPerWeek, 200);
  assert.equal(r.inputs.weeksPerYear, 52);
  assert.equal(r.inputs.hoursPerClient, 0.25);
  assert.equal(r.inputs.rentPerWeek, 0);
  assert.equal(r.inputs.monthlyOther, 50000);
  assert.equal(r.inputs.cardFeePct, 15);
  assert.equal(r.inputs.taxPct, 70);
});

test('formatters', () => {
  assert.equal(formatMoney(400), '$400');
  assert.equal(formatMoney(11.6), '$11.60');
  assert.equal(formatMoney(11.6, { decimals: 2 }), '$11.60');
  assert.equal(formatMoney(80, { decimals: 2 }), '$80.00');
  assert.equal(formatMoney(0), '$0');
  assert.equal(formatNumber(6, 1), '6.0');
  assert.equal(formatNumber(1920), '1,920');
  assert.equal(formatPct(20), '20%');
  assert.equal(formatPct(2.85), '2.9%');
});

test('style catalog passes integrity checks', () => {
  assert.equal(stylesFile.styles.length, 20);
  const slugs = new Set(stylesFile.styles.map((s) => s.slug));
  assert.equal(slugs.size, 20, 'slugs are unique');
  const groupIds = new Set(stylesFile.groups.map((g) => g.id));
  for (const s of stylesFile.styles) {
    assert.ok(groupIds.has(s.group), `${s.slug} has a known group`);
    assert.ok(s.benchmark.high > s.benchmark.low, `${s.slug} range is ordered`);
    assert.ok(s.benchmark.median >= s.benchmark.low && s.benchmark.median <= s.benchmark.high, `${s.slug} median inside range`);
    assert.ok(['published', 'modeled'].includes(s.benchmark.basis), `${s.slug} basis label`);
    assert.ok(/^https?:\/\//.test(s.benchmark.source.url) || s.benchmark.source.url === '/methodology/', `${s.slug} source url`);
    assert.equal(s.related.length, 3, `${s.slug} has three related styles`);
    for (const rel of s.related) {
      assert.ok(slugs.has(rel), `${s.slug} related ${rel} exists`);
      assert.notEqual(rel, s.slug, `${s.slug} does not relate to itself`);
    }
    for (const size of s.sizes) assert.ok(SIZE_FACTORS[size.id], `${s.slug} size ${size.id} is supported`);
    assert.ok(s.faqs.length >= 2, `${s.slug} has FAQs`);
    assert.ok(s.defaultHours >= 0.5 && s.defaultPacks > 0 && s.packCost > 0);
    assert.ok(typeof s.name === 'string' && s.name.length > 4, `${s.slug}.name is filled in`);
    for (const field of ['summary', 'intro', 'why', 'pricingTip', 'clientTip', 'hairNote']) {
      assert.ok(typeof s[field] === 'string' && s[field].length > 20, `${s.slug}.${field} is filled in`);
    }
    assert.ok(typeof s.maintenance === 'string' && s.maintenance.length > 3, `${s.slug}.maintenance is filled in`);
  }
  assert.equal(stylesFile.styles.filter((s) => s.sizes.some((z) => z.id === 'micro')).length, 2, 'micro offered on knotless and box only');
});

test('every style produces a sane quote across all size/length combinations', () => {
  for (const style of stylesFile.styles) {
    for (const size of style.sizes) {
      for (const length of LENGTH_OPTIONS) {
        const q = computeProQuote(style, size.id, length.id);
        assert.ok(q.suggested >= 10 && q.suggested <= 5000, `${style.slug} ${size.id} ${length.id} suggested ${q.suggested}`);
        assert.ok(q.inputs.hours >= 0.5 && q.inputs.hours <= 24);
        assert.ok(q.range.low >= 20 && q.range.high > q.range.low);
        assert.ok(Number.isFinite(q.deposit) && q.deposit >= 0 && q.deposit <= q.suggested);
        assert.ok(q.effectiveHourly > 0);
      }
    }
  }
});

test('state dataset has 51 entries with valid RPP values and ranks', () => {
  assert.equal(statesFile.states.length, 51);
  assert.ok(statesFile.states.some((s) => s.abbr === 'DC'));
  const slugs = new Set(statesFile.states.map((s) => s.slug));
  assert.equal(slugs.size, 51);
  statesFile.states.forEach((s, i) => {
    assert.equal(s.rank, i + 1, 'sorted by rank');
    assert.ok(s.rpp > 80 && s.rpp < 120);
    assert.ok(s.abbr.length === 2);
    assert.match(s.slug, /^[a-z-]+$/);
    if (i > 0) assert.ok(statesFile.states[i - 1].rpp >= s.rpp, 'sorted descending by RPP');
  });
  assert.equal(statesFile.states[0].slug, 'california');
  assert.equal(statesFile.states.at(-1).slug, 'arkansas');
  assert.equal(statesFile.meta.year, 2025);
});
