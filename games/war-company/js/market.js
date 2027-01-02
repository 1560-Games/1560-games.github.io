/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  market.js: the seventeen companies, their share prices and the news.

  The hard rule of this file: prices are never steered for or against anyone. They follow from the number of the campaign
  and the week, and from nothing else. Nothing in here knows what you own, what you buy or how you are doing.
  tests/test-company.js checks that.

  News is always true. It never says how much a price will move, because that is not known: good news is usually good for
  the price, but sometimes hardly, and some news can go either way. A price moves in the two weeks after the news.
*/

// value: what the whole company is worth at the start, in thousands of credits. Shares go per 1%.
//   rival     own more than half of it, and it is taken over
//   supplier  own more than half of it, and research in its field goes faster
//   other     you may own at most 20%
const COMPANIES = {
  torvane:    { name: 'Torvane',    type: 'rival', value: 1000 },
  ostrakeld:  { name: 'Ostrakeld',  type: 'rival', value: 1800 },
  quorrin:    { name: 'Quorrin',    type: 'rival', value: 3000 },
  halvermark: { name: 'Halvermark', type: 'rival', value: 4800 },
  vantegrau:  { name: 'Vantegrau',  type: 'rival', value: 7200 },
  wielgaard:  { name: 'Wielgaard',  type: 'supplier', value: 500, field: 'vehicles' },
  pansaar:    { name: 'Pansaar',    type: 'supplier', value: 600, field: 'armour' },
  kruitholm:  { name: 'Kruitholm',  type: 'supplier', value: 700, field: 'weapons' },
  denkwerf:   { name: 'Denkwerf',   type: 'supplier', value: 800, field: 'computers' },
  muntvaar:   { name: 'Muntvaar',   type: 'other', value: 2400, trade: 'bank' },
  zondraak:   { name: 'Zondraak',   type: 'other', value: 2000, trade: 'energy' },
  kielvaart:  { name: 'Kielvaart',  type: 'other', value: 1500, trade: 'shipping' },
  pilvarin:   { name: 'Pilvarin',   type: 'other', value: 1300, trade: 'medicine' },
  muurholt:   { name: 'Muurholt',   type: 'other', value: 1100, trade: 'building' },
  akkerlune:  { name: 'Akkerlune',  type: 'other', value: 900,  trade: 'food' },
  beeldvonk:  { name: 'Beeldvonk',  type: 'other', value: 800,  trade: 'media' },
  ketelmoor:  { name: 'Ketelmoor',  type: 'other', value: 600,  trade: 'household' }
};
const COMPANY_IDS = Object.keys(COMPANIES), RIVALS = COMPANY_IDS.filter(id => COMPANIES[id].type === 'rival');
const MOST_SHARES = { rival: 51, supplier: 100, other: 20 };

// Which way a kind of news usually moves the price. 0 means: it can go either way.
const NEWS = {
  any:      { bigOrder: 1, goodYear: 1, recall: -1, fire: -1, newBoss: 0, expands: 0 },
  rival:    { wonContract: 1, newMachines: 1, lostBattle: -1, councilFine: -1 },
  supplier: { breakthrough: 1, newFactory: 0, shortage: -1 },
  other:    {}                                                   // these have news of their own trade: bank_good, bank_bad
};
const newsFor = ({ type, trade }) => ({ ...NEWS.any, ...NEWS[type], ...(trade && { [trade + '_good']: 1, [trade + '_bad']: -1 }) });
const isNews = ({ id, kind }) => Object.hasOwn(COMPANIES, id) && Object.hasOwn(newsFor(COMPANIES[id]), kind);

const HISTORY = 24;                // weeks of prices that are kept for the chart
const BEFORE = 12;                 // weeks that the market already ran when you begin
const GROWTH = .002, NOISE = .035, PULL = .03;
const twoDecimals = value => Math.round(value * 100) / 100;

function newMarket(seed) {
  const market = { seed, week: -BEFORE, prices: {}, coming: [], news: [] };
  for (const id of COMPANY_IDS) market.prices[id] = [COMPANIES[id].value / 100];
  for (let i = 0; i < BEFORE; i++) nextMarketWeek(market);
  return market;
}
const priceNow = (market, id) => market.prices[id].at(-1);
const changeOf = (market, id) => { const [before, now] = market.prices[id].slice(-2); return now / before - 1; };

// One week further. Only the seed and the week go in.
function nextMarketWeek(market) {
  market.week++;
  const dice = makeDice(market.seed * 7877 + market.week * 104723);
  for (const id of COMPANY_IDS) {
    const old = priceNow(market, id), usual = COMPANIES[id].value / 100 * (1 + GROWTH * (market.week + BEFORE));
    const byNews = market.coming.filter(each => each.id === id).reduce((sum, { moves }) => sum + moves[0], 0);
    const change = (dice.roll() + dice.roll() - 1) * NOISE + (usual / old - 1) * PULL + byNews;
    market.prices[id] = [...market.prices[id], twoDecimals(Math.min(usual * 2.5, Math.max(usual * .4, old * (1 + change))))].slice(-HISTORY);
  }
  for (const each of market.coming) each.moves.shift();
  market.coming = market.coming.filter(({ moves }) => moves.length);
  // Two articles a week, about two different companies
  const first = dice.pick(COMPANY_IDS), second = dice.pick(COMPANY_IDS.filter(id => id !== first));
  market.news = [...[first, second].map(id => {
    const kinds = newsFor(COMPANIES[id]), lately = market.news.slice(0, 4).map(item => item.kind);      // not the same story twice in a row
    const kind = dice.pick(Object.keys(kinds).filter(name => !lately.includes(name))), way = kinds[kind];
    const size = way ? way * (.01 + dice.roll() * .13) : (dice.roll() * 2 - 1) * .12;
    market.coming.push({ id, moves: [size * .6, size * .4] });
    return { week: market.week, id, kind };
  }), ...market.news].slice(0, 16);
}

const isMarket = market => Boolean(market) && Number.isInteger(market.seed) && Number.isInteger(market.week) && Array.isArray(market.coming) && Array.isArray(market.news) && market.news.every(isNews) &&
  COMPANY_IDS.every(id => Array.isArray(market.prices?.[id]) && market.prices[id].length > 1 && market.prices[id].every(Number.isFinite));
