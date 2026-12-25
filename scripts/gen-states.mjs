// Regenerates src/data/states.json.
// Source: U.S. Bureau of Economic Analysis, SARPP (all items, 2025), released 2026-12-10.
// Values pulled from BEA Interactive Table 101 (appid 70) on 2026-12-23.
import { writeFileSync } from 'node:fs';

const raw = [
  ['01000', 'Alabama', '89.875'], ['02000', 'Alaska', '104.044'], ['04000', 'Arizona', '101.328'],
  ['05000', 'Arkansas', '86.075'], ['06000', 'California', '111.341'], ['08000', 'Colorado', '103.554'],
  ['09000', 'Connecticut', '104.062'], ['10000', 'Delaware', '98.269'], ['11000', 'District of Columbia', '108.621'],
  ['12000', 'Florida', '102.074'], ['13000', 'Georgia', '95.414'], ['15000', 'Hawaii', '109.812'],
  ['16000', 'Idaho', '97.433'], ['17000', 'Illinois', '99.726'], ['18000', 'Indiana', '92.487'],
  ['19000', 'Iowa', '89.613'], ['20000', 'Kansas', '91.446'], ['21000', 'Kentucky', '90.787'],
  ['22000', 'Louisiana', '87.763'], ['23000', 'Maine', '97.113'], ['24000', 'Maryland', '103.986'],
  ['25000', 'Massachusetts', '106.732'], ['26000', 'Michigan', '95.062'], ['27000', 'Minnesota', '99.611'],
  ['28000', 'Mississippi', '88.000'], ['29000', 'Missouri', '91.116'], ['30000', 'Montana', '96.811'],
  ['31000', 'Nebraska', '92.196'], ['32000', 'Nevada', '101.482'], ['33000', 'New Hampshire', '104.388'],
  ['34000', 'New Jersey', '109.910'], ['35000', 'New Mexico', '93.618'], ['36000', 'New York', '108.843'],
  ['37000', 'North Carolina', '92.248'], ['38000', 'North Dakota', '91.278'], ['39000', 'Ohio', '92.082'],
  ['40000', 'Oklahoma', '87.234'], ['41000', 'Oregon', '105.292'], ['42000', 'Pennsylvania', '97.714'],
  ['44000', 'Rhode Island', '101.965'], ['45000', 'South Carolina', '91.970'], ['46000', 'South Dakota', '91.047'],
  ['47000', 'Tennessee', '93.134'], ['48000', 'Texas', '96.748'], ['49000', 'Utah', '101.746'],
  ['50000', 'Vermont', '97.998'], ['51000', 'Virginia', '99.307'], ['53000', 'Washington', '108.423'],
  ['54000', 'West Virginia', '87.371'], ['55000', 'Wisconsin', '93.525'], ['56000', 'Wyoming', '93.812'],
];

const abbr = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO',
  Connecticut: 'CT', Delaware: 'DE', 'District of Columbia': 'DC', Florida: 'FL', Georgia: 'GA',
  Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY',
  Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN',
  Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH',
  'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND',
  Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI',
  'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT',
  Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY',
};

const rows = raw
  .map(([fips, name, rpp]) => ({
    fips: Number(fips),
    name,
    abbr: abbr[name],
    slug: name.toLowerCase().replace(/\s+/g, '-'),
    rpp: Number(rpp),
  }))
  .sort((a, b) => b.rpp - a.rpp);

rows.forEach((row, index) => {
  row.rank = index + 1;
  row.diffPct = Number((row.rpp - 100).toFixed(1));
});

const output = {
  meta: {
    source: 'U.S. Bureau of Economic Analysis',
    table: 'SARPP — Regional Price Parities by State: All Items (U.S. = 100)',
    year: 2025,
    releaseDate: '2026-12-10',
    sourceUrl:
      'https://www.bea.gov/news/2026/real-personal-consumption-expenditures-state-and-real-personal-income-state-2025',
    note:
      'RPP measures state price levels relative to the U.S. average (100). BraidLedger uses RPP ÷ 100 as a state price-level multiplier for national braid price benchmarks.',
  },
  states: rows,
};

writeFileSync(new URL('../src/data/states.json', import.meta.url), JSON.stringify(output, null, 2) + '\n');
console.log(`Wrote ${rows.length} states.`);
