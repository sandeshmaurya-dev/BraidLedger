/**
 * Guide index. Each guide lives in ./guides/<slug>.mjs so copy can be edited
 * without touching rendering code. Blocks are rendered by GuideBlocks.astro.
 */
import howMuchToCharge from './guides/how-much-to-charge-for-braids.mjs';
import howMuchDoBraidsCost from './guides/how-much-do-braids-cost.mjs';
import knotlessPricing from './guides/how-much-to-charge-for-knotless-braids.mjs';
import hairPacks from './guides/braiding-hair-packs-guide.mjs';
import boothRent from './guides/booth-rent-vs-commission-braider.mjs';
import raisePrices from './guides/how-to-raise-braiding-prices.mjs';
import deposits from './guides/braider-deposit-cancellation-policy.mjs';
import taxChecklist from './guides/braiding-business-tax-checklist.mjs';

const UPDATED = '2026-12-23';

export const guides = [
  howMuchToCharge,
  howMuchDoBraidsCost,
  knotlessPricing,
  hairPacks,
  boothRent,
  raisePrices,
  deposits,
  taxChecklist,
].map((g) => ({ updated: UPDATED, ...g }));

export const guideCategories = [...new Set(guides.map((g) => g.category))];
