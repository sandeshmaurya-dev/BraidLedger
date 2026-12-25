export default {
  slug: 'booth-rent-vs-commission-braider',
  title: 'Booth rent vs. commission: the math for braiders',
  metaTitle: 'Booth Rent vs Commission for Braiders: Which Pays More?',
  description:
    'Compare booth rent and commission with worked examples, a break-even table, the costs each arrangement hides, and the contract questions to ask before you sign.',
  category: 'Business',
  featured: false,
  deck: 'Commission is cheaper when your books are empty. Booth rent is cheaper when they are full. The only way to know which side you are on is to run the numbers.',
  answer:
    'Booth rent gives you the whole ticket after a fixed rent; commission gives you a share of each service with lower fixed risk. At $200 per client and 8 clients a week, a 40% commission costs about $640 a week, while $250 weekly booth rent costs $250 — roughly $390 more in your pocket each week before added costs. Booth rent usually wins once your books are reliably full, but it means paying rent in slow weeks and handling your own insurance, supplies and taxes.',
  keyPoints: [
    'Break-even revenue for booth rent = weekly rent ÷ commission rate.',
    'Commission reduces your risk and your upside at the same time.',
    'Booth rent adds hidden costs: insurance, supplies, booking tools, card fees and self-employment tax paperwork.',
    'Never sign either contract without reading the notice period, non-compete and client-ownership clauses.',
  ],
  sections: [
    {
      id: 'core-math',
      heading: 'The only two formulas you need',
      blocks: [
        {
          type: 'formula',
          label: 'What commission costs you',
          expression: 'Commission cost = weekly service revenue × commission rate',
          note: 'At 8 clients × $200 = $1,600 weekly revenue, a 40% commission costs $640.',
        },
        {
          type: 'formula',
          label: 'Break-even revenue for rent',
          expression: 'Break-even weekly revenue = weekly booth rent ÷ commission rate',
          note: 'At $250 rent and a 40% commission, you need $625 in weekly service revenue — about 3.1 clients at $200 — before rent becomes the cheaper option.',
        },
        {
          type: 'p',
          text: 'Compare the two arrangements at the same revenue: rent is cheaper once your weekly revenue exceeds rent ÷ commission rate. Below that point, commission costs less. That is why commission often suits braiders who are still building a book, and rent suits braiders who already have one.',
        },
      ],
    },
    {
      id: 'scenarios',
      heading: 'Three ways to split a $1,600 week',
      blocks: [
        {
          type: 'table',
          head: ['Arrangement', 'What the salon keeps', 'You receive', 'Difference vs. $250 rent'],
          rows: [
            ['30% commission', '$480', '$1,120', '−$230'],
            ['40% commission', '$640', '$960', '−$390'],
            ['$250 weekly booth rent', '$250', '$1,350', '+$0'],
            ['$400 weekly booth rent', '$400', '$1,200', '−$150'],
          ],
          caption: '8 clients a week at a $200 average ticket = $1,600 weekly service revenue. Both columns are before hair, supplies, card fees and taxes.',
        },
        {
          type: 'p',
          text: 'The comparison is not finished yet. Commission salons often provide the space, reception, booking software, card processing, some supplies and a stream of walk-in clients. A booth renter usually pays for more of those things personally, and pays rent whether or not anyone books. The real question is not which number is bigger on a good week — it is which arrangement leaves more after all the costs each one pushes onto you.',
        },
      ],
    },
    {
      id: 'what-commission-buys',
      heading: 'What commission actually buys — and what it costs',
      blocks: [
        {
          type: 'list',
          items: [
            'Lower risk: no rent bill in a slow week, and often a steady flow of new clients from the salon’s marketing and walk-ins.',
            'Less admin: reception, booking, card processing, laundry and supplies are often handled by the salon.',
            'Mentorship and infrastructure: a licensed space, other stylists to learn from, and a built-in client base if you are new to the area.',
            'But: you usually give up control over prices, schedule and which services you take, and your income rises only as fast as your share of the ticket.',
            'Read the fine print: commission on services vs tips vs retail, who buys hair, card fees, “minimum” weekly guarantees, non-compete and radius clauses, and who owns the client list.',
          ],
        },
      ],
    },
    {
      id: 'what-rent-costs',
      heading: 'What booth rent really costs',
      blocks: [
        {
          type: 'p',
          text: 'Booth rent is not just the weekly number. Before comparing it with commission, add the costs you now carry yourself:',
        },
        {
          type: 'table',
          head: ['Cost', 'Typical pattern', 'How to plan for it'],
          rows: [
            ['Rent', 'Weekly or monthly, often due even when you are sick or on vacation', 'Budget 52 weeks unless your contract says otherwise; ask about vacation holds'],
            ['Insurance', 'Professional liability and sometimes renters insurance; commonly a few hundred dollars a year', 'Get a quote before signing the lease'],
            ['Supplies and tools', 'Hair, styling products, disposables, shears, dryer, steamer, chair', 'Track receipts; big equipment may be deductible or depreciated'],
            ['Card processing and booking', 'Card fees around 2–3% and a booking subscription', 'Enter your real rate in the pricing calculator'],
            ['Taxes and admin', 'Self-employment tax, income tax, quarterly filings, bookkeeping', 'Set aside a share of every payment; see the tax checklist'],
            ['Empty chair time', 'Slow weeks, no-shows, holidays', 'Deposits and a cancellation policy are your protection'],
          ],
        },
        {
          type: 'callout',
          tone: 'note',
          title: 'Booth rent is a fixed cost that rewards a full book',
          text: 'Once rent is covered, every extra client adds almost the full ticket to your income. In a commission chair, every extra client still splits with the salon. That leverage is why rent wins at high volume — and why it hurts at low volume.',
        },
      ],
    },
    {
      id: 'break-even-table',
      heading: 'Break-even clients per week',
      blocks: [
        {
          type: 'p',
          text: 'How many $200 clients do you need each week before booth rent beats commission? Divide weekly rent by the commission you would otherwise pay per client (commission rate × $200), then round up.',
        },
        {
          type: 'table',
          head: ['Weekly rent', '30% commission ($60 per client)', '40% commission ($80 per client)', '50% commission ($100 per client)'],
          rows: [
            ['$150', '3 clients', '2 clients', '2 clients'],
            ['$250', '5 clients', '4 clients', '3 clients'],
            ['$400', '7 clients', '5 clients', '4 clients'],
            ['$600', '10 clients', '8 clients', '6 clients'],
          ],
          caption: 'Break-even clients per week at a $200 average ticket. Below the number, commission is cheaper; above it, rent is cheaper on service revenue alone.',
        },
        {
          type: 'p',
          text: 'These are break-even points on revenue, not a recommendation. A commission salon that feeds you four clients a week may beat renting a chair and spending your own money on ads to find the same four. A rent chair at a busy salon with a waitlist can beat commission from day one.',
        },
      ],
    },
    {
      id: 'hybrids',
      heading: 'Hybrid arrangements and moving from commission to rent',
      blocks: [
        {
          type: 'p',
          text: 'Some salons offer hybrids: a lower commission plus a small weekly fee, a tiered commission that rises as you bring in more revenue, or commission for salon-sourced clients and rent for your own. Hybrids can work well, but they are harder to compare — write down exactly what each client type costs you before agreeing.',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Build a steady book first: 15–20 regular clients who rebook with you, not just the salon’s walk-ins.',
            'Check whether your clients will follow you and whether your contract allows it. Non-compete and radius clauses may restrict where you can work.',
            'Save a cushion of at least three months of rent and expenses before you move.',
            'Price for rent, not for commission: your ticket now has to cover rent, insurance, supplies, fees and taxes. Run your real numbers in the pricing calculator.',
            'Start with a trial if the landlord or salon allows it — one or two days a week — before giving up a commission chair.',
          ],
        },
      ],
    },
    {
      id: 'questions',
      heading: 'Questions to ask before you sign anything',
      blocks: [
        {
          type: 'table',
          head: ['Booth rent contract', 'Commission or hybrid contract'],
          rows: [
            ['Is rent weekly or monthly, and due on what day? What is the late fee?', 'What exactly is the commission percentage applied to — services, tips, retail, packages?'],
            ['How much notice does the landlord need to raise rent, and by how much?', 'Who pays for hair, supplies, laundry and card fees?'],
            ['Are utilities, Wi-Fi, laundry, water and cleaning included?', 'Who sets service prices and approves discounts or promotions?'],
            ['What are the rules on guests, children, music, retail and subletting?', 'How are walk-ins and online bookings assigned between braiders?'],
            ['What happens if you are sick, on vacation or closed for a holiday?', 'How and when are tips and commission paid out?'],
            ['What insurance is required, and who is named on the policy?', 'Are there minimum revenue targets, chair fees or weekly guarantees?'],
            ['What is the notice period to leave? Is there a non-compete or radius clause?', 'What is the notice period, and can you take your client list?'],
          ],
          caption: 'Ask for the contract in writing and read it before paying a deposit or first month’s rent. When in doubt, have a local employment or business lawyer review it.',
        },
        {
          type: 'callout',
          tone: 'warn',
          title: 'Worker classification matters',
          text: 'Whether you are a booth renter or an employee is not just a label — it affects taxes, insurance and legal protections. Rules differ by state and country, and a contract calling you an independent contractor is not the final word. This guide is general education, not legal or tax advice.',
        },
      ],
    },
    {
      id: 'run-numbers',
      heading: 'Run your own scenario',
      blocks: [
        {
          type: 'p',
          text: 'The take-home calculator starts with $200 tickets, 8 clients a week, 48 working weeks and $250 weekly rent. Change one number at a time — raise rent to $400, cut clients to 5, raise your ticket to $260 — and watch annual take-home, break-even clients per week and weekly take-home pay move. It is the fastest way to see which arrangement fits the book you actually have.',
        },
      ],
    },
  ],
  faqs: [
    {
      q: 'Is booth rent or commission better for a new braider?',
      a: 'Commission is usually the lower-risk start because you do not pay rent in slow weeks and you often inherit some client flow and infrastructure. Move to booth rent when you have a steady book, a cushion for slow months and the freedom to set your own prices and schedule.',
    },
    {
      q: 'How much is booth rent for a braider?',
      a: 'It varies widely by market and by space — a chair in a shared salon costs less than a private suite or studio. A planning range of roughly $150–$500 per week covers many US arrangements, but high-cost metros and private suites run higher. Always compare local listings and ask what is included.',
    },
    {
      q: 'What is a typical commission for braiders?',
      a: 'Many commission salons split service revenue 30–50% with the braider, though arrangements vary and some charge a small commission plus a weekly fee. Ask whether commission applies to tips and retail, who supplies hair, and who pays card fees, because those details can move your effective rate by several percentage points.',
    },
    {
      q: 'How many clients per week do I need to afford booth rent?',
      a: 'At a $200 average ticket, divide your weekly rent by what commission would have taken per client. At $250 rent and a 40% commission, break-even is about four clients a week; at $400 rent, about five. Add a margin for slow weeks, holidays and no-shows.',
    },
    {
      q: 'Can I do both commission and booth rent?',
      a: 'Some braiders rent a chair part-time while keeping a commission day or two, or work a hybrid deal where salon-sourced clients pay commission and their own clients pay a flat fee. It can be a sensible transition, but get the terms in writing and make sure your contract allows it.',
    },
  ],
  sources: ['stripe-pricing', 'irs-small-business', 'sba-licenses'],
  relatedStyles: ['knotless-braids', 'box-braids', 'boho-braids'],
  relatedGuides: ['how-much-to-charge-for-braids', 'how-to-raise-braiding-prices', 'braiding-business-tax-checklist'],
  tools: [
    { href: '/braid-pricing-calculator/', label: 'Pricing calculator' },
    { href: '/braid-cost-calculator/', label: 'Cost calculator' },
  ],
  cta: {
    title: 'See what your chair actually pays',
    text: 'Put your ticket, client count, rent and costs into the take-home calculator to compare commission-style earnings with renting a chair.',
    href: '/braid-pricing-calculator/#take-home',
    label: 'Open the take-home calculator',
  },
};
