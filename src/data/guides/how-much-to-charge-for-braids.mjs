export default {
  slug: 'how-much-to-charge-for-braids',
  title: 'How much to charge for braids: a pricing formula that holds up',
  metaTitle: 'How Much to Charge for Braids in 2026 (Formula + Examples)',
  description:
    'A step-by-step braid pricing formula for braiders: chair time, hair, overhead, card fees and profit, with a worked $400 knotless example and 2026 market ranges.',
  category: 'Pricing',
  featured: true,
  deck: 'A braid price is not a vibe. It is chair time, hair, overhead and the pay you need to keep booking — in that order.',
  answer:
    'To price braids, add your labor (chair hours × target hourly pay), direct costs (hair, supplies, add-ons) and your share of monthly overhead. Divide that total by 1 minus your card fee and profit buffer, then round to the nearest $5. For medium mid-back knotless braids with hair included, BraidLedger’s default example comes to $400; published salon menus for the same spec cluster around $200–$300.',
  keyPoints: [
    'Labor is usually the biggest line, so chair time has to be honest before anything else.',
    'Hair and supplies are pass-through costs. They should not quietly shrink your hourly pay.',
    'Card fees and profit come out of the final price as percentages, so you divide by the remainder instead of adding a markup to your costs.',
    'The market range is a sanity check, not an instruction. Your costs decide the floor.',
  ],
  sections: [
    {
      id: 'chair-time',
      heading: 'Start with chair time, not the style name',
      blocks: [
        {
          type: 'p',
          text: 'Most underpriced braid menus start here: “medium braids are $180.” Medium is not a duration. A medium mid-back set on a client with fine, shoulder-length hair is a different appointment from the same style on thick, waist-length hair. Before you touch a price, write down how long each service actually takes you — start to finish, including prep, parting, the install and the tidy-up.',
        },
        {
          type: 'p',
          text: 'If you have not timed yourself, time your next three sets per size and use the middle number. Your fastest appointment is not your average; it is the one you remember when you are tired and quoting. BraidLedger’s default estimates give you a starting point when you have no data yet:',
        },
        { type: 'styleMatrix', styleSlug: 'knotless-braids', mode: 'hours', caption: 'Estimated chair hours for knotless braids by size and length before you adjust for your own speed.' },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Add take-down and prep if you do them',
          text: 'Taking out an old install, washing, blow-drying or stretching hair can add 30–120 minutes. Either add that time to the appointment or price it as a separate line item. Do not give it away by accident.',
        },
      ],
    },
    {
      id: 'costs',
      heading: 'Add hair, supplies and your real overhead',
      blocks: [
        {
          type: 'p',
          text: 'Direct costs are the things you buy for this one client: hair packs, mousse, edge control, disposable gloves, foil, beads, thread, extra bundles. If the quote includes hair, count every pack at what you actually pay for it. If the client brings hair, the hair line is zero but the pack count still matters — it tells you how full the appointment will be.',
        },
        {
          type: 'p',
          text: 'Overhead is everything you pay to keep the chair available whether or not a client shows up: booth rent, insurance, booking software, card reader fees that are not per-transaction, phone, website, licensing, continuing education, a share of utilities, and the slow weeks you cannot fill. Add those monthly costs up and divide by the number of hours you can realistically bill in a month. That gives you your overhead cost per chair hour.',
        },
        {
          type: 'formula',
          label: 'Overhead per chair hour',
          expression: 'Overhead per chair hour = monthly overhead ÷ billable chair hours per month',
          note: 'The default model uses $900 ÷ 80 billable hours = $11.25 per chair hour. Use the hours you can really fill, not every hour you are awake.',
        },
        {
          type: 'p',
          text: 'Notice what is missing: taxes. A good hourly target is the pay you want to take home before income tax and self-employment tax. In the US, self-employed income is usually subject to both, so a $40 target is not the same as $40 in your pocket. The take-home calculator estimates a tax set-aside separately so you can see what is left.',
        },
      ],
    },
    {
      id: 'formula',
      heading: 'The four-line braid pricing formula',
      blocks: [
        {
          type: 'formula',
          label: 'Suggested quote',
          expression: 'Suggested price = (Labor + Hair + Supplies and add-ons + Allocated overhead) ÷ (1 − card fee % − profit buffer %)',
          note: 'Round the result to the nearest $5 so the quote is easy to say, text and invoice.',
        },
        {
          type: 'p',
          text: 'Why divide instead of adding a percentage on top? Because 10% of your cost is not 10% of your price. If you add 10% to $349.50 you get $384.45, and after a 2.9% card fee you keep about $9 in profit — not the 10% you planned. Dividing by 1 − 0.029 − 0.10 treats both the fee and the profit as shares of the final ticket.',
        },
        {
          type: 'table',
          head: ['Line', 'Math', 'Amount'],
          rows: [
            ['Labor', '6 chair hours × $40 target', '$240.00'],
            ['Hair', '6 packs × $6.00', '$36.00'],
            ['Supplies', 'Mousse, edge control, disposables', '$6.00'],
            ['Overhead', '$900 per month ÷ 80 billable hours = $11.25 per hour × 6', '$67.50'],
            ['Total cost to deliver', 'Sum of the four lines', '$349.50'],
            ['Divide by', '1 − 2.9% card fee − 10% profit buffer = 0.871', '—'],
            ['Raw suggested price', '$349.50 ÷ 0.871', '$401.26'],
            ['Suggested quote', 'Rounded to nearest $5', '$400'],
            ['Card fee', '2.9% of $400', '$11.60'],
            ['Profit left after costs, labor and fees', '$400 − $11.60 − $349.50', '$38.90'],
            ['Effective hourly after costs and fees', '($400 − $11.60 − $349.50 + $240 labor) ÷ 6', '$46.48'],
            ['Deposit at 20%', 'Applied to the balance', '$80.00'],
          ],
          caption: 'Worked example: medium, mid-back knotless braids with synthetic hair included, $40/hour target, $900 monthly overhead over 80 billable hours.',
        },
        {
          type: 'p',
          text: 'That example is the default setup in the pricing calculator, so you can open it, change one number at a time and watch which line moves. The deposit is not extra money — it comes off the $400 balance, which is why the quote sheet shows deposit and balance due separately.',
        },
      ],
    },
    {
      id: 'market',
      heading: 'What the market actually charges',
      blocks: [
        {
          type: 'p',
          text: 'Once you have a cost-based price, compare it with published market data. Below are BraidLedger’s 2026 benchmarks for medium, mid-back length with standard synthetic hair included. “Published” benchmarks come from salon-menu indexes or published pricing guides; “modeled” benchmarks are BraidLedger estimates built from chair time, pack counts and nearby published styles.',
        },
        { type: 'styleIndexTable', caption: 'US benchmarks, medium size and mid-back length, standard synthetic hair included. Not quotes.' },
        {
          type: 'p',
          text: 'The default $400 knotless quote sits about $100 above the published $200–$300 range. That does not automatically make it wrong — or right. It tells you to ask a question: are braiders in your market charging $250 because their costs are lower than the model, because they work faster, because their price excludes hair, or because the market has simply normalized undercharging? Often it is a mix.',
        },
      ],
    },
    {
      id: 'menu',
      heading: 'Turn the formula into a menu clients can read',
      blocks: [
        {
          type: 'p',
          text: 'You do not need to run the full formula at the chair for every inquiry. Build a small menu from your own numbers: set your anchor price (the most common appointment, such as medium mid-back), then apply consistent size and length multipliers to your hours. The calculator uses these starting multipliers, and you can replace them with your own timing data.',
        },
        {
          type: 'table',
          head: ['Factor', 'Large', 'Medium', 'Small', 'Micro'],
          rows: [
            ['Chair time vs medium', '0.72×', '1.00×', '1.38×', '1.78×'],
            ['Hair packs vs medium', '0.80×', '1.00×', '1.15×', '1.30×'],
            ['Market price vs medium', '0.82×', '1.00×', '1.32×', '1.68×'],
          ],
          caption: 'Starting multipliers. Micro is only offered for knotless and box braids; other styles stop at small.',
        },
        {
          type: 'table',
          head: ['Length', 'Time factor', 'Hair factor', 'Market price factor'],
          rows: [
            ['Shoulder', '0.82×', '0.75×', '0.88×'],
            ['Mid-back', '1.00×', '1.00×', '1.00×'],
            ['Waist', '1.22×', '1.30×', '1.22×'],
            ['Hip / extra long', '1.42×', '1.60×', '1.42×'],
          ],
          caption: 'Length multipliers. Hair moves fastest at hip length because both braid length and pack count climb together.',
        },
        {
          type: 'list',
          items: [
            'Publish clear size names with a photo or part-count guide so “medium” means the same thing to you and the client.',
            'State whether standard synthetic hair is included, and the length it covers.',
            'List add-ons with prices: boho curls, human-hair blend, beads and cuffs, take-down, travel, extra length.',
            'State your deposit, cancellation window and lateness rule next to the prices, not in a highlight that disappears.',
            'Put “prices are a starting quote; final price confirmed after consultation” in writing so density or length surprises are handled before the appointment.',
          ],
        },
      ],
    },
    {
      id: 'above-below',
      heading: 'When it makes sense to charge above or below the range',
      blocks: [
        {
          type: 'p',
          text: 'Pricing above the local range is easier to defend when you can point to a reason a client values: a full book with a waitlist, faster appointments without cutting corners, specialist finishes such as boho or loc installs, a private space, convenient hours, or travel to the client. If you are consistently booked two or three weeks out at your current price, that is the market telling you the price is too low for your chair.',
        },
        {
          type: 'p',
          text: 'Pricing below the range can be a deliberate launch tactic — while you build photos, reviews and referrals — or a way to fill weekday mornings with simpler services. The danger is staying there after the reason is gone. Give a below-market price an end date and a review point, or it becomes your permanent ceiling.',
        },
        {
          type: 'callout',
          tone: 'note',
          title: 'Demand is part of your cost structure',
          text: 'If you are booked solid at a price that only pays $25 an hour after costs, raising prices is not greed — it is the only lever that creates room for a sustainable schedule. Fewer, better-priced appointments can pay more than a packed week of underpriced ones.',
        },
      ],
    },
    {
      id: 'mistakes',
      heading: 'Five pricing mistakes that keep braiders broke',
      blocks: [
        {
          type: 'checklist',
          items: [
            'Copying another braider’s prices without their rent, speed, hair policy and tax situation.',
            'Quoting from your fastest-ever appointment instead of a realistic average.',
            'Including hair in every quote and never updating the price when pack counts jump at waist or hip length.',
            'Skipping deposits and cancellation terms, then absorbing empty six-hour chairs.',
            'Forgetting card fees and taxes until they show up as a smaller-than-expected bank balance.',
          ],
        },
        {
          type: 'p',
          text: 'None of these require you to be a spreadsheet person to fix. Pick the one costing you the most, change it this week, and use the pricing calculator to check what it does to your quote before you publish it.',
        },
      ],
    },
    {
      id: 'next',
      heading: 'Put your own numbers in',
      blocks: [
        {
          type: 'callout',
          tone: 'tip',
          title: 'Run your quote in about 30 seconds',
          text: 'Open the braid pricing calculator, choose your style, size and length, then replace the default hourly target, overhead and supplies with your own. It shows your suggested price, deposit, effective hourly pay and how the quote compares with the market range.',
        },
        {
          type: 'p',
          text: 'If you rent a chair or pay commission, the take-home calculator answers the next question: what does a full year of these tickets actually leave after rent, card fees, supplies and taxes? And if you are about to change your menu, the guide to raising braiding prices walks through the announcement and the client conversations.',
        },
      ],
    },
  ],
  faqs: [
    {
      q: 'How much should I charge for braids if I am just starting out?',
      a: 'Start from your costs, then decide whether you want a temporary launch discount. Using the default model — medium, mid-back knotless braids, hair included, $40 an hour, $900 monthly overhead over 80 billable hours — the suggested quote is $400. If you choose to charge less while building your book, set a review date and track your chair hours so the discount does not become permanent.',
    },
    {
      q: 'Should I price braids by the hour or by the style?',
      a: 'Clients prefer firm, by-the-style quotes; braiders need hourly math to know whether those quotes pay. Do the hourly calculation behind the scenes, publish a menu with clear size and length tiers, and keep an hourly add-on rate for surprises such as extra length, thick density or added curls.',
    },
    {
      q: 'How much more should knotless braids cost than box braids?',
      a: 'Knotless braids usually take longer at the same size and length because hair is fed in gradually, so they usually cost more. The default model uses 6 hours for medium mid-back knotless versus 5.5 hours for box braids. Run both through the calculator with your own times rather than assuming a fixed percentage.',
    },
    {
      q: 'Do braid prices include the hair?',
      a: 'It depends on the braider. Some quotes include standard synthetic packs, others are labor only. BraidLedger’s benchmarks are normalized to include standard synthetic hair, and the calculators let you switch between hair included and client-supplied so you are comparing like with like.',
    },
    {
      q: 'What profit buffer should I use in the formula?',
      a: 'The default is 10%, which is a modest buffer for price changes, slow weeks and reinvestment. It is not the same as your hourly pay: labor already pays you for chair time. If you are absorbing frequent cost increases or building a cash reserve, test 12–15% and see how the quote compares with your market.',
    },
  ],
  sources: ['zoca-knotless', 'barber-list', 'workhint', 'bea-rpp', 'stripe-pricing'],
  relatedStyles: ['knotless-braids', 'box-braids', 'boho-braids', 'cornrows'],
  relatedGuides: ['how-much-to-charge-for-knotless-braids', 'how-to-raise-braiding-prices', 'booth-rent-vs-commission-braider'],
  tools: [
    { href: '/braid-pricing-calculator/', label: 'Braid pricing calculator' },
    { href: '/braid-cost-calculator/', label: 'Braid cost calculator' },
  ],
  cta: {
    title: 'Price your next set with your own numbers',
    text: 'The pricing calculator remembers your hourly target, overhead and supplies on your device, so every quote takes under a minute.',
    href: '/braid-pricing-calculator/',
    label: 'Open the pricing calculator',
  },
};
