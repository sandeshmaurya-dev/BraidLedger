/**
 * BraidLedger calculation engine.
 * Pure functions shared by the server-rendered pages, the browser calculator,
 * and the Node test suite. No DOM, no network, no hidden state.
 *
 * Conventions:
 * - All money is USD.
 * - "hours" means chair hours for one appointment, including prep/finishing,
 *   but excluding take-down unless the user adds it.
 * - "hourlyTarget" is the pay the braider wants to take home per chair hour
 *   before business overhead, card fees, and taxes.
 */

export const SIZE_FACTORS = {
  large: { time: 0.72, packs: 0.8, price: 0.82 },
  medium: { time: 1, packs: 1, price: 1 },
  small: { time: 1.38, packs: 1.15, price: 1.32 },
  micro: { time: 1.78, packs: 1.3, price: 1.68 },
};

export const LENGTH_OPTIONS = [
  { id: 'shoulder', label: 'Shoulder', hint: 'Ends at or above the shoulder', timeFactor: 0.82, packFactor: 0.75, priceFactor: 0.88 },
  { id: 'midback', label: 'Mid-back', hint: 'Braids reach the middle of the back', timeFactor: 1, packFactor: 1, priceFactor: 1 },
  { id: 'waist', label: 'Waist', hint: 'Braids reach the natural waist', timeFactor: 1.22, packFactor: 1.3, priceFactor: 1.22 },
  { id: 'hip', label: 'Hip / extra long', hint: 'Braids reach the hip or lower', timeFactor: 1.42, packFactor: 1.6, priceFactor: 1.42 },
];

export const SIZE_LABELS = {
  large: 'Large',
  medium: 'Medium',
  small: 'Small',
  micro: 'Micro',
};

export const DEFAULT_PRO_INPUTS = {
  hourlyTarget: 40,
  overheadMonthly: 900,
  billableHours: 80,
  supplies: 6,
  extrasCost: 0,
  feePct: 2.9,
  marginPct: 10,
  depositPct: 20,
  hairIncluded: true,
};

export const DEFAULT_TAKE_HOME_INPUTS = {
  ticket: 200,
  clientsPerWeek: 8,
  weeksPerYear: 48,
  hoursPerClient: 5,
  rentPerWeek: 250,
  rentWeeks: 52,
  directCostPerClient: 45,
  monthlyOther: 180,
  cardFeePct: 2.9,
  taxPct: 25,
};

/** @param {unknown} value @param {number} fallback */
function num(value, fallback = 0) {
  const n = typeof value === 'number' ? value : Number.parseFloat(String(value));
  return Number.isFinite(n) ? n : fallback;
}

/** @param {number} value */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** @param {number} value */
function round1(value) {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

/** @param {number} value */
function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Round to a "nice" price step, default $5. @param {number} value @param {number} step */
export function roundToStep(value, step = 5) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.round(value / step) * step);
}

/** @param {number} value */
export function roundTo5(value) {
  return roundToStep(value, 5);
}

/** @param {any} style @param {string} sizeId */
export function getSizeOption(style, sizeId) {
  const allowed = style?.sizes?.length ? style.sizes : [{ id: 'medium', label: 'Medium' }];
  const match = allowed.find((s) => s.id === sizeId && SIZE_FACTORS[s.id]) || allowed.find((s) => s.id === 'medium') || allowed[0];
  return {
    ...match,
    ...SIZE_FACTORS[match.id],
    label: match.label || SIZE_LABELS[match.id] || match.id,
  };
}

/** @param {any} style */
export function getSizeOptions(style) {
  const ids = style?.sizes?.length ? style.sizes : [{ id: 'medium', label: 'Medium' }];
  return ids.map((s) => getSizeOption(style, s.id));
}

/** @param {string} lengthId */
export function getLengthOption(lengthId) {
  return LENGTH_OPTIONS.find((l) => l.id === lengthId) || LENGTH_OPTIONS[1];
}

/** Estimated chair hours for one appointment. @param {any} style @param {string} sizeId @param {string} lengthId */
export function computeHours(style, sizeId, lengthId) {
  const size = getSizeOption(style, sizeId);
  const length = getLengthOption(lengthId);
  const base = clamp(num(style?.defaultHours, 4), 0.5, 24);
  return Math.max(0.5, round1(base * size.time * length.timeFactor));
}

/** Estimated packs of hair for one appointment. @param {any} style @param {string} sizeId @param {string} lengthId */
export function computePacks(style, sizeId, lengthId) {
  const size = getSizeOption(style, sizeId);
  const length = getLengthOption(lengthId);
  const base = clamp(num(style?.defaultPacks, 4), 0, 30);
  return Math.max(0, Math.ceil(base * size.packs * length.packFactor - 1e-9));
}

/**
 * Market benchmark range for a style/size/length, adjusted for state price level.
 * Benchmarks are normalized to "hair included" using the style's default pack cost.
 * If hair is not included, the benchmark hair allowance is removed.
 *
 * @param {any} style
 * @param {string} sizeId
 * @param {string} lengthId
 * @param {{ rpp?: number | null, hairIncluded?: boolean, stateFactor?: number }} [options]
 */
export function getMarketRange(style, sizeId, lengthId, options = {}) {
  const hairIncluded = options.hairIncluded !== false;
  const size = getSizeOption(style, sizeId);
  const length = getLengthOption(lengthId);
  const factor = clamp(num(options.stateFactor, num(options.rpp, 100) / 100), 0.5, 1.6);
  const packs = computePacks(style, sizeId, lengthId);
  const packCost = Math.max(0, num(style?.packCost, 6));
  const hairAllowance = packs * packCost * factor;
  const lowBase = num(style?.benchmark?.low, 100) * size.price * length.priceFactor * factor;
  const highBase = num(style?.benchmark?.high, 200) * size.price * length.priceFactor * factor;
  const lowRaw = hairIncluded ? lowBase : Math.max(20, lowBase - hairAllowance);
  const highRaw = hairIncluded ? highBase : Math.max(lowRaw + 10, highBase - hairAllowance);
  const low = Math.max(20, roundTo5(lowRaw));
  const high = Math.max(low + 10, roundTo5(highRaw));
  return {
    low,
    high,
    lowRaw,
    highRaw,
    midpoint: Math.round((low + high) / 2),
    packs,
    hairAllowance: round2(hairAllowance),
    stateFactor: factor,
    hairIncluded,
  };
}

/**
 * Consumer price and time estimate.
 * @param {any} style
 * @param {string} sizeId
 * @param {string} lengthId
 * @param {{ rpp?: number | null, hairIncluded?: boolean, stateFactor?: number }} [options]
 */
export function computeClientEstimate(style, sizeId, lengthId, options = {}) {
  const range = getMarketRange(style, sizeId, lengthId, options);
  const size = getSizeOption(style, sizeId);
  const length = getLengthOption(lengthId);
  const hours = computeHours(style, sizeId, lengthId);
  const timeLow = Math.max(0.5, Math.round(hours * 0.85 * 2) / 2);
  const timeHigh = Math.max(timeLow + 0.5, Math.round(hours * 1.15 * 2) / 2);
  return {
    ...range,
    hours,
    timeLow,
    timeHigh,
    size,
    length,
    packs: range.packs,
  };
}

/**
 * Resolve partial pro inputs against style defaults, then clamp to sane ranges.
 * @param {any} style
 * @param {string} sizeId
 * @param {string} lengthId
 * @param {Record<string, any>} [partial]
 */
export function resolveProInputs(style, sizeId, lengthId, partial = {}) {
  const autoHours = computeHours(style, sizeId, lengthId);
  const autoPacks = computePacks(style, sizeId, lengthId);
  const defaultPackCost = num(style?.packCost, 6);
  const p = { ...DEFAULT_PRO_INPUTS, ...partial };
  return {
    hours: clamp(num(p.hours, autoHours), 0.5, 24),
    packs: Math.round(clamp(num(p.packs, autoPacks), 0, 60)),
    packCost: clamp(num(p.packCost, defaultPackCost), 0, 200),
    hourlyTarget: clamp(num(p.hourlyTarget, DEFAULT_PRO_INPUTS.hourlyTarget), 0, 2000),
    overheadMonthly: clamp(num(p.overheadMonthly, DEFAULT_PRO_INPUTS.overheadMonthly), 0, 100000),
    billableHours: clamp(num(p.billableHours, DEFAULT_PRO_INPUTS.billableHours), 1, 400),
    supplies: clamp(num(p.supplies, DEFAULT_PRO_INPUTS.supplies), 0, 2000),
    extrasCost: clamp(num(p.extrasCost, DEFAULT_PRO_INPUTS.extrasCost), 0, 5000),
    feePct: clamp(num(p.feePct, DEFAULT_PRO_INPUTS.feePct), 0, 15),
    marginPct: clamp(num(p.marginPct, DEFAULT_PRO_INPUTS.marginPct), 0, 60),
    depositPct: clamp(num(p.depositPct, DEFAULT_PRO_INPUTS.depositPct), 0, 100),
    hairIncluded: p.hairIncluded !== false && p.hairIncluded !== 'false' && p.hairIncluded !== 0 && p.hairIncluded !== '0',
  };
}

/**
 * Braider quote engine.
 * Suggested price = (labor + direct costs + allocated overhead) / (1 - fee% - profit buffer%).
 * Rounded to the nearest $5.
 *
 * @param {any} style
 * @param {string} sizeId
 * @param {string} lengthId
 * @param {{ rpp?: number | null, stateFactor?: number, inputs?: Record<string, any> }} [options]
 */
export function computeProQuote(style, sizeId, lengthId, options = {}) {
  const inputs = resolveProInputs(style, sizeId, lengthId, options.inputs || {});
  const { hours, packs, packCost, hourlyTarget, overheadMonthly, billableHours, supplies, extrasCost, feePct, marginPct, depositPct, hairIncluded } = inputs;

  const hairCost = hairIncluded ? packs * packCost : 0;
  const overheadPerHour = overheadMonthly / billableHours;
  const overhead = overheadPerHour * hours;
  const labor = hours * hourlyTarget;
  const directCosts = hairCost + supplies + extrasCost;
  const baseCost = directCosts + overhead + labor;
  const feeRate = feePct / 100;
  const marginRate = marginPct / 100;
  const denominator = Math.max(0.2, 1 - feeRate - marginRate);
  const rawPrice = baseCost / denominator;
  const suggested = Math.max(10, roundTo5(rawPrice));
  const feeCost = suggested * feeRate;
  const profit = suggested - feeCost - directCosts - overhead - labor;
  const effectiveHourly = (suggested - feeCost - directCosts - overhead) / hours;
  const laborHourly = labor / hours;
  const deposit = round2(suggested * (depositPct / 100));
  const balance = round2(suggested - deposit);
  const cashFloor = roundTo5(baseCost / Math.max(0.2, 1 - feeRate));
  const range = getMarketRange(style, sizeId, lengthId, { ...options, hairIncluded });

  let marketStatus = 'inside';
  let marketDelta = 0;
  if (suggested < range.low) {
    marketStatus = 'below';
    marketDelta = range.low - suggested;
  } else if (suggested > range.high) {
    marketStatus = 'above';
    marketDelta = suggested - range.high;
  }

  const breakdown = {
    labor: round2(labor),
    hair: round2(hairCost),
    supplies: round2(supplies + extrasCost),
    overhead: round2(overhead),
    fees: round2(feeCost),
    profit: round2(profit),
  };

  return {
    inputs,
    suggested,
    rawPrice: round2(rawPrice),
    cashFloor,
    feeCost: round2(feeCost),
    profit: round2(profit),
    effectiveHourly: round2(effectiveHourly),
    laborHourly: round2(laborHourly),
    overheadPerHour: round2(overheadPerHour),
    overhead: round2(overhead),
    labor: round2(labor),
    hairCost: round2(hairCost),
    directCosts: round2(directCosts),
    baseCost: round2(baseCost),
    depositPct,
    deposit,
    balance,
    breakdown,
    packs,
    range,
    market: {
      status: marketStatus,
      delta: marketDelta,
      low: range.low,
      high: range.high,
      midpoint: range.midpoint,
    },
  };
}

/**
 * Take-home pay + break-even calculator for a braider's own chair.
 * @param {Record<string, any>} [partial]
 */
export function computeTakeHome(partial = {}) {
  const p = { ...DEFAULT_TAKE_HOME_INPUTS, ...partial };
  const ticket = clamp(num(p.ticket, 200), 0, 10000);
  const clientsPerWeek = clamp(num(p.clientsPerWeek, 8), 0, 200);
  const weeksPerYear = clamp(num(p.weeksPerYear, 48), 0, 52);
  const hoursPerClient = clamp(num(p.hoursPerClient, 5), 0.25, 24);
  const rentPerWeek = clamp(num(p.rentPerWeek, 250), 0, 10000);
  const rentWeeks = clamp(num(p.rentWeeks, 52), 0, 52);
  const directCostPerClient = clamp(num(p.directCostPerClient, 45), 0, 5000);
  const monthlyOther = clamp(num(p.monthlyOther, 180), 0, 50000);
  const cardFeePct = clamp(num(p.cardFeePct, 2.9), 0, 15);
  const taxPct = clamp(num(p.taxPct, 25), 0, 70);

  const clientsPerYear = clientsPerWeek * weeksPerYear;
  const gross = ticket * clientsPerYear;
  const rent = rentPerWeek * rentWeeks;
  const direct = directCostPerClient * clientsPerYear;
  const other = monthlyOther * 12;
  const cardFees = gross * (cardFeePct / 100);
  const totalCosts = rent + direct + other + cardFees;
  const preTaxProfit = gross - totalCosts;
  const taxSetAside = Math.max(0, preTaxProfit) * (taxPct / 100);
  const takeHome = preTaxProfit - taxSetAside;
  const chairHours = clientsPerYear * hoursPerClient;
  const weeklyGross = ticket * clientsPerWeek;
  const contributionPerClient = ticket * (1 - cardFeePct / 100) - directCostPerClient;
  const fixedAnnual = rent + other;
  const breakEvenClientsPerWeek =
    contributionPerClient > 0 && weeksPerYear > 0 ? fixedAnnual / (weeksPerYear * contributionPerClient) : null;

  return {
    inputs: {
      ticket, clientsPerWeek, weeksPerYear, hoursPerClient, rentPerWeek, rentWeeks,
      directCostPerClient, monthlyOther, cardFeePct, taxPct,
    },
    clientsPerYear: Math.round(clientsPerYear),
    gross: round2(gross),
    rent: round2(rent),
    direct: round2(direct),
    other: round2(other),
    cardFees: round2(cardFees),
    totalCosts: round2(totalCosts),
    preTaxProfit: round2(preTaxProfit),
    taxSetAside: round2(taxSetAside),
    takeHome: round2(takeHome),
    monthlyGross: round2(gross / 12),
    monthlyTakeHome: round2(takeHome / 12),
    weeklyTakeHome: weeksPerYear > 0 ? round2(takeHome / weeksPerYear) : 0,
    weeklyGross: round2(weeklyGross),
    chairHours: round1(chairHours),
    hourlyPreTax: chairHours > 0 ? round2(preTaxProfit / chairHours) : 0,
    hourlyTakeHome: chairHours > 0 ? round2(takeHome / chairHours) : 0,
    rentSharePct: gross > 0 ? round1((rent / gross) * 100) : 0,
    contributionPerClient: round2(contributionPerClient),
    breakEvenClientsPerWeek:
      breakEvenClientsPerWeek === null ? null : Math.max(0, Math.ceil(breakEvenClientsPerWeek - 1e-9)),
    breakEvenClientsRaw: breakEvenClientsPerWeek,
  };
}

/**
 * Format money as USD. Whole dollars by default; pass { decimals: 2 } for cents.
 * @param {number} value
 * @param {{ decimals?: number }} [options]
 */
export function formatMoney(value, options = {}) {
  const n = num(value, 0);
  const decimals = options.decimals ?? (Math.abs(n - Math.round(n)) < 0.005 ? 0 : 2);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

/** @param {number} value @param {number} [decimals] */
export function formatNumber(value, decimals = 0) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num(value, 0));
}

/** @param {number} value */
export function formatPct(value) {
  const n = num(value, 0);
  return `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
}

/** Plain-language market comparison sentence. @param {{status:string, delta:number, low:number, high:number}} market */
export function marketSentence(market) {
  const low = formatMoney(market.low);
  const high = formatMoney(market.high);
  const delta = formatMoney(market.delta);
  if (market.status === 'below') return `Below the ${low}–${high} market range by ${delta}. You may be leaving money on the table.`;
  if (market.status === 'above') return `Above the ${low}–${high} market range by ${delta}. Fine if your speed, demand, or experience supports it.`;
  return `Inside the ${low}–${high} typical market range.`;
}

/**
 * Build a shareable client cost estimate summary (for the cost calculator).
 * @param {any} style @param {string} sizeId @param {string} lengthId
 * @param {any} estimate result from computeClientEstimate
 * @param {string} [stateName]
 * @param {boolean} [hairIncluded]
 */
export function buildClientEstimateText(style, sizeId, lengthId, estimate, stateName = '', hairIncluded = true) {
  const size = getSizeOption(style, sizeId);
  const length = getLengthOption(lengthId);
  const hrs = (h) => (Number.isInteger(h) ? String(h) : h.toFixed(1));
  const lines = [
    `Braid cost estimate: ${size.label} ${style.name.toLowerCase()} — ${length.label.toLowerCase()} length`,
    `Typical range (${stateName || 'US average'}, hair ${hairIncluded ? 'included' : 'not included'}): ${formatMoney(estimate.low)}–${formatMoney(estimate.high)}`,
    `Estimated chair time: ${hrs(estimate.timeLow)}–${hrs(estimate.timeHigh)} hours`,
    `Hair needed: about ${estimate.packs} packs of standard synthetic hair`,
    'Planning estimate from BraidLedger, not a quote. Ask your braider whether hair is included and for a written quote.',
  ];
  return lines.join('\n');
}

/** Build a shareable client quote message. */
export function buildQuoteText(style, sizeId, lengthId, quote, stateName = '') {
  const size = getSizeOption(style, sizeId);
  const length = getLengthOption(lengthId);
  const hairLine = quote.inputs.hairIncluded
    ? `Hair included (about ${quote.packs} packs)`
    : `Hair not included (client supplies about ${quote.packs} packs)`;
  const lines = [
    `Quote: ${size.label} ${style.name.toLowerCase()} — ${length.label.toLowerCase()} length`,
    hairLine,
    `Estimated chair time: ${formatNumber(quote.inputs.hours, 1)} hours`,
    stateName ? `Location: ${stateName}` : null,
    `Total: ${formatMoney(quote.suggested, { decimals: quote.suggested % 1 === 0 ? 0 : 2 })}`,
    `Deposit to book (${formatPct(quote.depositPct)}): ${formatMoney(quote.deposit, { decimals: 2 })}`,
    `Balance due at appointment: ${formatMoney(quote.balance, { decimals: 2 })}`,
    'Quote valid for 14 days. Hair and final price may be adjusted if length, density, or add-ons change.',
  ].filter(Boolean);
  return lines.join('\n');
}
