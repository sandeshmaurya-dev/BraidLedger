export default {
  slug: 'braiding-hair-packs-guide',
  title: 'How many packs of hair do braids need? A pack-count guide',
  metaTitle: 'How Many Packs of Hair for Braids? Pack Counts by Style & Size',
  description:
    'How many packs of braiding hair each style needs at medium mid-back length, how size and length change the count, typical pack costs, and how to charge for hair without losing margin.',
  category: 'Hair & supplies',
  featured: false,
  deck: 'Pack counts are where “hair included” quotes quietly go wrong. Here is a reliable starting number for every style — and how to adjust it.',
  answer:
    'For medium, mid-back braids, most styles need 4–7 packs of standard braiding hair. Knotless and box braids typically need about 6 packs, boho and loc styles with curly or textured hair need around 7–8, and cornrows need about 2. Plan on more for small, long or extra-full sets, and count curly bundles separately.',
  keyPoints: [
    'Pack counts scale with size and length — and you always round up.',
    'Curly, textured and loc hair come in packs with less length per pack and a higher price.',
    'If hair is included in your price, check the pack count again at waist and hip length.',
    'If clients supply hair, send them the exact pack count, length, brand and color in writing.',
  ],
  sections: [
    {
      id: 'by-style',
      heading: 'How many packs each style needs at medium, mid-back length',
      blocks: [
        {
          type: 'p',
          text: 'This table is BraidLedger’s modeled pack count for a medium, mid-back appointment with standard fullness. The modeled cost per pack is the assumption behind each style’s hair-included benchmark — it is a planning number, not a shop price.',
        },
        { type: 'styleMatrix', styleSlug: 'knotless-braids', mode: 'packs', caption: 'Knotless braid pack counts by size and length. Notice how hip-length micro sets climb to 13 packs.' },
        {
          type: 'p',
          text: 'Every style page in the style guide shows the full pack matrix for that style, and the pricing and cost calculators update the pack count automatically when you change style, size or length.',
        },
      ],
    },
    {
      id: 'factors',
      heading: 'How size and length change the count',
      blocks: [
        {
          type: 'table',
          head: ['Factor', 'Large', 'Medium', 'Small', 'Micro'],
          rows: [
            ['Pack multiplier vs medium', '0.80×', '1.00×', '1.15×', '1.30×'],
            ['Chair-time multiplier', '0.72×', '1.00×', '1.38×', '1.78×'],
          ],
          caption: 'Size multipliers used by BraidLedger. Micro applies to knotless and box braids only.',
        },
        {
          type: 'table',
          head: ['Length', 'Pack multiplier', 'What it means for a 6-pack medium style'],
          rows: [
            ['Shoulder', '0.75×', 'About 4–5 packs'],
            ['Mid-back', '1.00×', 'About 6 packs'],
            ['Waist', '1.30×', 'About 8 packs'],
            ['Hip / extra long', '1.60×', 'About 10 packs'],
          ],
          caption: 'Length multiplies the pack count, then the result is rounded up to a whole pack.',
        },
        {
          type: 'formula',
          label: 'Pack count rule of thumb',
          expression: 'Packs = round up (style base packs × size factor × length factor)',
          note: 'Example: small waist-length knotless braids = 6 × 1.15 × 1.30 = 8.97, so buy 9 packs. Add curly bundles separately for boho styles.',
        },
      ],
    },
    {
      id: 'real-life',
      heading: 'What changes the count in real life',
      blocks: [
        {
          type: 'list',
          items: [
            'Hair density and head size. A client with thick, long natural hair may need fewer extensions for the same fullness — or more if the braids must cover very full roots.',
            'How full the client wants the finished style. “Medium” and “chunky” can mean different amounts of hair even at the same part size.',
            'Brand and pack weight. A 100g pack goes further than an 80g pack. Two brands at the same price are not always the same yardage.',
            'Shrinkage. Marley and kinky hair, and some curly bundles, shrink noticeably. Clients who want waist-length twists may need hip-length hair.',
            'Curly and loc hair. Boho curls, passion twist hair and loc hair are usually sold in shorter lengths or bundles with fewer strands, so counts climb faster than for straight braiding hair.',
            'Color and blends. Ombré, highlight and human-hair blend packs can be shorter or pricier and often sell out, so buy early.',
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Buy one spare pack for new clients',
          text: 'When you are supplying hair for a first-time client, a spare pack in the same color and length saves a mid-appointment trip. If it is unopened, it goes back to your stock for the next client.',
        },
      ],
    },
    {
      id: 'hair-cost',
      heading: 'What hair costs per appointment',
      blocks: [
        {
          type: 'p',
          text: 'Hair is the direct cost that moves fastest, because clients can see it and because pack prices vary by brand, fiber and length. The table below shows the modeled pack cost and total hair cost for a medium mid-back appointment in BraidLedger’s engine. Treat the per-pack figure as a planning assumption and replace it with your real receipts.',
        },
        { type: 'styleIndexTable', variant: 'hair', caption: 'Modeled hair cost per medium mid-back appointment at each style’s default pack count and pack cost.' },
        {
          type: 'p',
          text: 'The important pattern: boho curls, French curl hair and loc hair cost roughly 30–60% more per pack than standard pre-stretched hair, and some of those styles also use more packs. That is why a hair-included boho set should never be priced like a plain knotless set.',
        },
      ],
    },
    {
      id: 'charging',
      heading: 'Three ways to charge for hair (pick one and be consistent)',
      blocks: [
        {
          type: 'table',
          head: ['Policy', 'How it works', 'Best for', 'Watch out for'],
          rows: [
            ['All-inclusive with a clear spec', 'Your price includes a set number of standard packs at a stated length; extra packs or length are billed at cost plus a small fee.', 'Faster quotes, simple client experience', 'Waist and hip sets quietly eating your margin if you never re-check'],
            ['Pass-through hair', 'You buy the hair and add the actual pack cost to the service price on the invoice.', 'Premium hair, bulk colors, loc hair', 'Clients wanting a single round number — show the split clearly'],
            ['Client supplies hair', 'You publish the exact pack count, length, brand and color; the client buys and brings it.', 'Lower upfront cost for clients, less cash tied up in stock', 'Short packs, wrong shade, unprepared hair — inspect before you start'],
          ],
        },
        {
          type: 'p',
          text: 'Whichever policy you choose, put it on the menu. “Medium knotless braids, $X, includes 6 packs of pre-stretched hair up to 24 inches; additional packs $Y” tells the client more than any paragraph of explanation. If you use the pricing calculator, the “Hair included” switch adjusts both your quote and the market comparison so you can see the difference.',
        },
      ],
    },
    {
      id: 'client-hair',
      heading: 'If clients bring their own hair: a message to send',
      blocks: [
        {
          type: 'script',
          title: 'Client hair checklist',
          lines: [
            'For your [style], size [size], [length] length appointment, please bring:',
            '[X] packs of [brand] pre-stretched braiding hair, length [inches], color [shade].',
            '[If boho] Plus [Y] bundles of [curl pattern] hair for the loose curls.',
            'Please keep the packs unopened and bring the receipt just in case we need a quick swap.',
            'Hair should arrive washed, detangled and stretched/blow-dried as discussed. If the packs are short, I can usually use my backup stock at $[price] per pack — I will check with you before starting.',
          ],
        },
        {
          type: 'p',
          text: 'A checklist like this prevents most appointment-day problems. It also protects your schedule: a client who arrives with three packs for a six-pack style needs a decision, not a surprise.',
        },
      ],
    },
    {
      id: 'leftovers',
      heading: 'Leftovers, storage and returns',
      blocks: [
        {
          type: 'list',
          items: [
            'Keep leftover sealed packs for spares and color matching; store them in a closed bin away from sunlight and damp.',
            'Do not return hair once it has been opened or used — most suppliers will not accept it, so buy extras and keep them as stock.',
            'If you buy hair ahead of busy seasons, track what is yours and what is earmarked for a client, so your real hair cost is clear at tax time.',
            'Charge for hair when you buy it, not three weeks later when the receipts have disappeared.',
          ],
        },
      ],
    },
  ],
  faqs: [
    {
      q: 'How many packs of hair do knotless braids need?',
      a: 'For medium, mid-back knotless braids, plan on about 6 packs of pre-stretched synthetic hair. A large shoulder-length set needs about 4, while a small waist-length set needs about 9 and a micro hip-length set can need 13. Add curly bundles separately for boho knotless.',
    },
    {
      q: 'How many packs of hair do box braids need?',
      a: 'Box braids use about the same count as knotless braids at the same size and length — roughly 6 packs for medium, mid-back — because the braid count and length are similar. Your part size and the client’s desired fullness are the tie-breakers.',
    },
    {
      q: 'How many packs of hair for boho braids?',
      a: 'Medium, mid-back boho braids typically use about 6 packs of braiding hair plus 1–3 curly bundles or packs for the loose curls. BraidLedger models 8 packs total with a higher cost per pack because curly hair costs more than standard braiding hair.',
    },
    {
      q: 'Do I need more hair for waist-length braids?',
      a: 'Yes. Waist length uses about 1.3 times the packs of mid-back for the same style and size, so medium knotless braids move from about 6 packs to about 8. Hip length uses about 1.6 times as much — roughly 10 packs for medium knotless.',
    },
    {
      q: 'How much does braiding hair cost per pack?',
      a: 'Standard pre-stretched synthetic hair commonly sells for about $4–$8 per pack depending on brand, length and store. Curly boho hair, French curl hair and loc hair typically cost more. BraidLedger models each style with a default cost per pack and shows the total hair cost for the appointment; always use your own receipts when pricing.',
    },
  ],
  sources: ['zoca-knotless', 'barber-list', 'workhint'],
  relatedStyles: ['knotless-braids', 'boho-braids', 'faux-locs', 'cornrows', 'senegalese-twists'],
  relatedGuides: ['how-much-to-charge-for-braids', 'how-much-do-braids-cost', 'how-much-to-charge-for-knotless-braids'],
  tools: [
    { href: '/braid-pricing-calculator/', label: 'Pricing calculator' },
    { href: '/braid-styles/', label: 'Pack counts by style' },
  ],
  cta: {
    title: 'See pack counts and hair cost for your style',
    text: 'Open the pricing calculator, choose a style, and the packs and hair cost update with size and length.',
    href: '/braid-pricing-calculator/',
    label: 'Open the pricing calculator',
  },
};
