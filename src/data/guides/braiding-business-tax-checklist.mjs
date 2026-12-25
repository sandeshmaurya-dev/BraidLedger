export default {
  slug: 'braiding-business-tax-checklist',
  title: 'Braiding business tax checklist: what to track from day one',
  metaTitle: 'Braiding Business Tax Checklist: Records, Deductions & Quarterly Taxes',
  description:
    'A plain-English tax and bookkeeping checklist for braiders: separate accounts, income tracking, common deductions, quarterly tax rhythm, sales tax basics and year-end steps.',
  category: 'Business',
  featured: false,
  deck: 'Taxes are boring until they are expensive. A simple weekly habit keeps your braiding business clean — and makes your real take-home visible.',
  answer:
    'Treat your braiding business like a business from day one: keep a separate bank account, record every payment and deposit, save receipts for hair, tools, rent and insurance, and set aside a share of each payment for taxes. In the US, 25–30% is a common planning rule — not a tax rate — because self-employed braiders generally owe income tax plus self-employment tax and may need to make quarterly estimated payments. Confirm your own obligations with a tax professional or your local tax agency.',
  keyPoints: [
    'A separate bank account and a simple bookkeeping sheet solve most tax-time panic.',
    'All income counts — cash, card, Zelle, Cash App and deposits — and tips are taxable in the US.',
    'Common deductions: hair and supplies, tools, booth rent, insurance, card fees, business phone share, mileage, education.',
    'Put aside a consistent percentage of every payment so quarterly taxes are boring, not frightening.',
  ],
  sections: [
    {
      id: 'disclaimer',
      heading: 'Read this first',
      blocks: [
        {
          type: 'callout',
          tone: 'warn',
          title: 'General education, not tax or legal advice',
          text: 'Tax rules depend on your country, state or province, business structure, income and expenses, and they change. BraidLedger is not an accountant or lawyer. Use this checklist to get organised and to ask better questions of a CPA, enrolled agent, bookkeeper or local tax adviser.',
        },
        {
          type: 'p',
          text: 'Most of this guide uses US terminology because the default numbers in BraidLedger’s calculators are US dollars. At the end there is a short note for braiders in the UK, Canada and Australia.',
        },
      ],
    },
    {
      id: 'structure',
      heading: '1. Decide how you are doing business',
      blocks: [
        {
          type: 'list',
          items: [
            'Sole proprietor or single-member LLC: the most common setup for independent braiders. An LLC can separate business liabilities and simplify banking, but it does not change how you are taxed by default and it costs money to register and maintain.',
            'Business name: if you trade under a name other than your own, check whether your state, county or city requires a DBA (“doing business as”) or fictitious name filing.',
            'Licences and permits: salon or cosmetology rules, home-occupation permits, zoning, health rules and business licences vary by state and city. Start with the Small Business Administration’s licence tool and your state board or city business office.',
            'Booth rent or commission: your salon agreement affects what you can deduct and who pays for supplies. Keep a signed copy.',
            'Insurance: professional liability coverage is worth pricing even when it is not required. It is a business expense, not a personal one.',
          ],
        },
      ],
    },
    {
      id: 'accounts',
      heading: '2. Open the boring accounts',
      blocks: [
        {
          type: 'checklist',
          items: [
            'A separate checking account used only for braiding income and expenses.',
            'A business debit or credit card for supplies, software and rent (a card makes receipts easy to download).',
            'A savings account for tax set-asides — transfer a set percentage from every payment.',
            'A simple bookkeeping system: a spreadsheet with income and expense tabs is enough at the start; software like Wave, QuickBooks or a free tier of a bookkeeping app makes quarterly totals easier.',
            'A dedicated folder or app for receipts — take a photo the day you buy something.',
            'A business-only phone number and email so your phone bill’s business-use share is easy to support.',
          ],
        },
      ],
    },
    {
      id: 'income',
      heading: '3. Track every dollar that comes in',
      blocks: [
        {
          type: 'p',
          text: 'Record income when you receive it — or when you earn it, if you use accrual accounting, which most small braiding businesses do not need. For each payment, note the date, client name, service, size and length, ticket, deposit applied, tip and payment method. Tips are taxable income in the US, and deposits become income when you earn them, not when they hit your account.',
        },
        {
          type: 'table',
          head: ['Payment type', 'What to record', 'Common mistake'],
          rows: [
            ['Card payments', 'Gross ticket, tip, processor fee, net payout and payout date', 'Recording only the net deposit and missing the gross revenue and deductible fee'],
            ['Cash', 'Amount, date, client, service; give a receipt', 'Leaving cash out of the books because there is no bank record'],
            ['Zelle, Cash App, Venmo', 'Amount, payer name, date, purpose (use business profile if available)', 'Mixing personal transfers with business income'],
            ['Deposits', 'Date received, amount, how it was applied to the final invoice', 'Counting the deposit as extra income on top of the full ticket'],
            ['Tips', 'Amount and method', 'Assuming tips are tax-free — in the US they are not'],
            ['Gift cards or packages', 'Payment received and when the service is delivered', 'Taxing the sale twice, or not at all; ask a tax pro about timing'],
          ],
        },
        {
          type: 'p',
          text: 'Payment apps and marketplaces may send a 1099-K or 1099-NEC. Thresholds have changed several times, so do not assume “no form means no tax.” Your records — not the form — are the source of truth for what you earned.',
        },
      ],
    },
    {
      id: 'deductions',
      heading: '4. Deductions braiders commonly claim',
      blocks: [
        {
          type: 'p',
          text: 'A deduction reduces the profit your business is taxed on. The general rule in the US is that an expense must be ordinary and necessary for your business, documented, and not personal. Here are the categories braiders ask about most:',
        },
        {
          type: 'table',
          head: ['Expense', 'What to track', 'Watch-outs'],
          rows: [
            ['Braiding hair and styling supplies', 'Receipts for packs, mousse, edge control, gloves, beads, foil, hair accessories', 'Keep business hair separate from personal products; count unused stock at year-end'],
            ['Tools and equipment', 'Dryers, steamers, shears, chairs, clippers, mirrors, trolleys', 'Larger items may need to be depreciated; check the de minimis safe harbour rules with your tax pro'],
            ['Booth rent or chair rent', 'Weekly or monthly payments, receipts, payment method', 'Personal rent is never deductible; only the business portion of your workspace'],
            ['Insurance and licences', 'Liability insurance, business licence, professional association dues', 'Keep the policy documents with your receipts'],
            ['Card fees, booking software and website', 'Processor statements, subscriptions, domain and hosting', 'Separate business subscriptions from personal streaming or apps'],
            ['Phone and internet', 'Monthly bills plus a reasonable business-use percentage', 'Do not deduct 100% if the phone is mostly personal; document your method'],
            ['Marketing', 'Website, ads, photography, printed cards, sample hair, branded items', 'Meals and entertainment are generally limited; ask before claiming'],
            ['Mileage and travel', 'Log of date, destination, purpose and miles driven for business', 'Regular commuting to a fixed salon is usually not deductible; keep a real log'],
            ['Education', 'Classes, advanced training, safety courses, professional books', 'Must relate to maintaining or improving your current business skills'],
            ['Home office', 'Exclusive and regular business-use space; square footage and expenses', 'It must be a dedicated space, not the corner of your bedroom; rules are strict'],
            ['Retirement and health insurance', 'Contributions to a SEP-IRA, SIMPLE, Solo 401(k) or qualifying health premiums', 'Self-employed options have specific rules and deadlines; talk to a professional'],
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'When you buy hair for a client who pays you back',
          text: 'If a client reimburses you for hair, that reimbursement is usually income and the hair cost is an expense. Record both sides rather than leaving the reimbursement off the books. If you buy hair and the client buys the hair directly from the store, it never touches your business.',
        },
      ],
    },
    {
      id: 'quarterly',
      heading: '5. The quarterly rhythm (US braiders)',
      blocks: [
        {
          type: 'p',
          text: 'When you are self-employed in the US, nobody withholds tax from your payments. If you expect to owe a meaningful amount for the year, you generally need to pay estimated tax four times a year rather than once in April. A common rhythm:',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Every payment: transfer your set-aside percentage (for example 25–30%) to your tax savings account.',
            'Monthly: total income, expenses and set-aside in your bookkeeping sheet; put aside receipts.',
            'Quarterly: check the IRS estimated tax due dates (typically mid-April, mid-June, mid-September and mid-January) and your state’s dates; pay online or increase withholding elsewhere if you have a W-2 job.',
            'Annually: reconcile your books, gather forms, file your return and adjust next year’s set-aside percentage based on what actually happened.',
          ],
        },
        {
          type: 'p',
          text: 'A 25–30% set-aside is a planning rule, not a prediction of your bill. Your actual rate depends on total income, filing status, state tax, deductions and other household income. A quick 20-minute review with a tax professional in your first year is usually cheaper than fixing a surprise later.',
        },
      ],
    },
    {
      id: 'sales-tax',
      heading: '6. Sales tax, service tax and other local rules',
      blocks: [
        {
          type: 'p',
          text: 'Sales tax in the US is set by state and local governments, and the rules for services versus products vary. In some states braiding services are not subject to sales tax; in others, or in certain cities, they may be. Selling hair products, accessories or aftercare retail can create sales tax obligations even when your services are exempt. Register if required, charge the right rate, and keep records. Similar questions exist for VAT/GST in the UK, Canada and Australia — check your local authority or ask a bookkeeper who works with beauty businesses.',
        },
      ],
    },
    {
      id: 'year-end',
      heading: '7. Year-end 30-minute checklist',
      blocks: [
        {
          type: 'checklist',
          items: [
            'Reconcile your bank account and card payouts with your income records.',
            'Count or value leftover unopened hair and products for your cost of goods.',
            'Total your mileage log and any home-office expenses.',
            'Download processor statements and any 1099 forms.',
            'Issue 1099-NEC forms to any contractors you paid $600 or more for services (for example, an assistant or photographer), if required — ask your tax pro.',
            'File your return or send everything to your accountant by their deadline, not the night before.',
            'Review your prices in the take-home calculator using last year’s real numbers; if take-home pay is below your target, plan a price or cost change.',
            'Archive your records — keep supporting documents for the retention period your tax authority recommends (in the US, generally at least three years after filing, longer in some situations).',
          ],
        },
      ],
    },
    {
      id: 'international',
      heading: '8. A note for UK, Canadian and Australian braiders',
      blocks: [
        {
          type: 'p',
          text: 'The same habits travel: separate accounts, recorded income, receipts and a tax set-aside. The names change. In the UK, self-employed sole traders register with HMRC and file a Self Assessment tax return; National Insurance may also apply. In Canada, self-employment income is reported on the T2125 business statement with your T1 return, and GST/HST registration depends on your revenue. In Australia, you report business income to the ATO and may need an ABN, with GST registration once your turnover crosses the threshold. Each country has its own rules for expenses and deadlines — use a local accountant or the official tax authority’s small-business guide.',
        },
      ],
    },
    {
      id: 'pro',
      heading: 'When to hire a professional',
      blocks: [
        {
          type: 'p',
          text: 'DIY bookkeeping is realistic for a solo braider with one income stream and a simple chair rental. Bring in a CPA or bookkeeper when you add employees or renters, form an LLC or elect S-corp status, owe back taxes, sell retail products, work across state or national borders, or simply want your evenings back. A good beauty-industry-savvy accountant will usually find more in missed deductions than their fee costs.',
        },
      ],
    },
  ],
  faqs: [
    {
      q: 'Do braiders need an LLC?',
      a: 'Not automatically. A sole proprietor can braid and pay taxes without forming an LLC, and in most US states an LLC does not change how you are taxed by default. An LLC can separate business liabilities, make banking cleaner and look more established, but it has filing fees and annual paperwork. Insurance and good contracts matter too. Ask a local business adviser or attorney.',
    },
    {
      q: 'How much should I save for taxes as a braider?',
      a: 'In the US, setting aside 25–30% of net self-employment income is a common planning rule that covers income tax and self-employment tax for many people. It is not a tax rate and not personalised advice; your right percentage depends on your total income, state, deductions and household. Adjust it with a tax professional after your first year.',
    },
    {
      q: 'Are braiding services taxable?',
      a: 'That depends on where you work. In the US, some states do not tax personal services like braiding, while others or local jurisdictions may, and retail hair products can be taxable separately. Check your state department of revenue or ask a bookkeeper who knows beauty businesses.',
    },
    {
      q: 'Do I have to report cash income from braiding?',
      a: 'Yes. All income you earn from your business is taxable regardless of whether it arrives by card, cash, Zelle, Cash App or Venmo. Record it when you receive it and keep your own receipts or appointment records.',
    },
    {
      q: 'Can I deduct hair and products I use on clients?',
      a: 'Hair and styling supplies you buy for client appointments are normally ordinary business expenses. Keep receipts, separate business purchases from personal ones, and do not deduct personal hair or personal beauty products. If you use supplies partly for business, only the business portion is deductible.',
    },
  ],
  sources: ['irs-small-business', 'sba-licenses', 'stripe-pricing'],
  relatedStyles: ['knotless-braids', 'box-braids', 'cornrows'],
  relatedGuides: ['booth-rent-vs-commission-braider', 'braider-deposit-cancellation-policy', 'how-much-to-charge-for-braids'],
  tools: [
    { href: '/braid-pricing-calculator/', label: 'Pricing calculator' },
    { href: '/braid-cost-calculator/', label: 'Cost calculator' },
  ],
  cta: {
    title: 'Check your take-home after tax set-aside',
    text: 'The take-home calculator shows annual revenue, costs, a tax set-aside and what actually lands in your pocket.',
    href: '/braid-pricing-calculator/#take-home',
    label: 'Open the take-home calculator',
  },
};
