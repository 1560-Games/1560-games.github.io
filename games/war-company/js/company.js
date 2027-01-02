/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  company.js: the headquarters in a campaign: weeks, money, loans, research and shares. It never touches the page.
  One turn is one week: you choose a contract, fight it once, and then closeWeek() pays the bills and moves the rest on.
  Money is in thousands of credits.
*/

const CAMPAIGN_LEVELS = { normal: { cash: 600, loans: 2, about: 'aboutNormal' }, tight: { cash: 350, loans: 0, about: 'aboutTight' } };
const WEEKLY = { headquarters: 10, scientist: 2, interest: 5, subsidiary: 25 };      // per week; a subsidiary is a rival you took over: it pays you
const LOAN = 250;
const OPENS_AFTER = 5;             // missions: then research and investing begin
const CONTRACT_LEVELS = ['easy', 'medium', 'hard', 'severe', 'extreme'];

/* ---------- Research ---------- */

// Each field has five levels. What a level brings:
//   part, frames   something new for the designer (designs.js says from which level on)
//   others         all machines or the whole company get this much better
const FIELDS = {
  vehicles:  [{ part: 'strong' },    { speed: .05 },  { part: 'turbo' },     { speed: .05 },  { speed: .05 }],
  armour:    [{ part: 'thick' },     { health: .06 }, { part: 'composite' }, { health: .06 }, { repairs: .2 }],
  weapons:   [{ frames: 1 },         { damage: .06 }, { frames: 3 },         { damage: .06 }, { range: .08 }],
  computers: [{ part: 'aiming' },    { reload: .04 }, { part: 'thinking' },  { reload: .04 }, { scouting: 1 }],
  logistics: [{ sending: .15 },      { supply: 8 },   { nearby: 1 },         { supply: 8 },   { sending: .15 }]
};
const FIELD_NAMES = Object.keys(FIELDS), TOP_LEVEL = 5;
const WORK = [6, 9, 13, 18, 24];   // weeks of work by one scientist for each level
const SUPPLIER_HELP = 1.5;

const levelsOf = company => FIELD_NAMES.flatMap(field => FIELDS[field].slice(0, company.research[field].level));
const sumFor = (company, name) => levelsOf(company).reduce((sum, level) => sum + (level[name] ?? 0), 0);
// What research adds to every machine. Reloading gets shorter, the others get more.
const bonusOf = company => ({ speed: 1 + sumFor(company, 'speed'), health: 1 + sumFor(company, 'health'), damage: 1 + sumFor(company, 'damage'), repairs: 1 + sumFor(company, 'health'), range: 1 + sumFor(company, 'range'), reload: 1 - sumFor(company, 'reload') });
const dealOf = company => ({ sending: 1 - sumFor(company, 'sending'), repairs: 1 - sumFor(company, 'repairs') });
// strength: below 1 where your supply is far away. Half of it is in the health, half in the damage.
function companyArmy(company, strength = 1) {
  const bonus = bonusOf(company), part = Math.sqrt(strength);
  return armyOf(company, { ...bonus, health: bonus.health * part, damage: bonus.damage * part });
}
const hasResearch = (company, field, level = 0) => company.research[field].level >= level;
const canUseFrame = (company, frame) => hasResearch(company, 'weapons', FRAMES[frame].research);
const canUsePart = (company, part, choice) => hasResearch(company, PARTS_FOR[part].field, PARTS_FOR[part].choices[choice].research);

const isOpen = company => company.missions >= OPENS_AFTER;
const mostScientists = company => 2 + 2 * contractLevel(company);
const supplierOf = field => COMPANY_IDS.find(id => COMPANIES[id].field === field);
const hasSupplier = (company, field) => { const id = supplierOf(field); return Boolean(id) && sharesOf(company, id) > 50; };
const paceOf = (company, field) => company.scientists * (hasSupplier(company, field) ? SUPPLIER_HELP : 1);
const nextField = company => FIELD_NAMES.filter(field => company.research[field].level < TOP_LEVEL)
  .sort((a, b) => company.research[a].level - company.research[b].level || company.research[b].work - company.research[a].work)[0] ?? null;

function doResearch(company) {
  const learned = [];
  if (company.auto.research) company.focus = nextField(company);
  const field = company.focus;
  if (!field) return learned;
  const state = company.research[field];
  state.work += paceOf(company, field);
  while (state.level < TOP_LEVEL && state.work >= WORK[state.level]) {
    state.work = twoDecimals(state.work - WORK[state.level]);
    state.level++;
    learned.push({ field, level: state.level });
  }
  if (state.level === TOP_LEVEL) { state.work = 0; company.focus = nextField(company); }
  return learned;
}

/* ---------- A new company ---------- */

function newCompany(level, seed) {
  const company = {
    level, seed, week: 1, cash: CAMPAIGN_LEVELS[level].cash, loans: 0, missions: 0, won: 0, lost: 0, isFought: false, isOver: false, hasWon: false,
    designs: readyMade(), research: Object.fromEntries(FIELD_NAMES.map(field => [field, { level: 0, work: 0 }])), focus: 'vehicles', scientists: 2,
    auto: { research: false, shares: false }, shares: {}, taken: [], market: newMarket(seed), offers: [], last: null,
    sites: { office: [HOME], centre: [HOME] }
  };
  placeRivals(company);
  company.offers = makeOffers(company);
  return company;
}

/* ---------- Contracts ---------- */

// The level of the contracts that fit you: it goes up with every rival you take over
const contractLevel = ({ taken }) => Math.min(CONTRACT_LEVELS.length, 1 + taken.length);

// Three contracts a week: one that is easier if there is one, one of your level, and one that is harder and pays more.
// Who works in many regions gets one or two more of its own level.
function makeOffers(company) {
  const dice = makeDice(company.seed * 6151 + company.week * 15486719), own = contractLevel(company), numbers = [];
  return placeOffers(company, [-1, 0, 1, ...Array(extraOffers(company)).fill(0)].map(step => {
    const level = CONTRACT_LEVELS[Math.min(CONTRACT_LEVELS.length, Math.max(1, own + step)) - 1];
    let number;
    do number = 1 + dice.below(CONTRACTS); while (numbers.includes(number));
    numbers.push(number);
    return { level, number };
  }));
}

/* ---------- Money ---------- */

const pay = (company, amount) => { company.cash = twoDecimals(company.cash + amount); };
const canBorrow = company => company.loans < CAMPAIGN_LEVELS[company.level].loans;
function borrow(company) { if (canBorrow(company)) { company.loans++; pay(company, LOAN); } }
function payBack(company) { if (company.loans && company.cash >= LOAN) { company.loans--; pay(company, -LOAN); } }

const weeklyLines = company => ({
  headquarters: -WEEKLY.headquarters,
  scientists: isOpen(company) ? -company.scientists * WEEKLY.scientist : 0,
  sites: -siteCosts(company),
  interest: -company.loans * WEEKLY.interest,
  subsidiaries: company.taken.length * WEEKLY.subsidiary
});

/* ---------- Shares ---------- */

const sharesOf = (company, id) => company.shares[id]?.count ?? 0;
const mostShares = (company, id) => (COMPANIES[id].type === 'rival' && !canTakeOver(company, id) ? 50 : MOST_SHARES[COMPANIES[id].type]);
const mostToBuy = (company, id) => Math.max(0, Math.min(mostShares(company, id) - sharesOf(company, id), Math.floor(company.cash / priceNow(company.market, id))));
const wealthOf = company => Object.keys(company.shares).reduce((sum, id) => sum + sharesOf(company, id) * priceNow(company.market, id), 0);

// Buys or sells a number of percents. Below zero is selling. Gives true if that took over a rival.
function trade(company, id, count) {
  count = Math.max(-sharesOf(company, id), Math.min(count, mostToBuy(company, id)));
  if (!count || company.taken.includes(id)) return false;
  const price = priceNow(company.market, id), holding = company.shares[id] ??= { count: 0, paid: 0 };
  // `paid` is what the shares you still have cost you, so that you see whether you win or lose
  holding.paid = twoDecimals(count > 0 ? holding.paid + count * price : holding.paid * (1 + count / holding.count));
  holding.count += count;
  pay(company, -count * price);
  if (!holding.count) delete company.shares[id];
  if (COMPANIES[id].type !== 'rival' || sharesOf(company, id) <= 50) return false;
  // The offers on the table stay until the end of the week: that is when the better clients hear about it
  takeOver(company, id);
  return true;
}
function takeOver(company, id) {
  delete company.shares[id];
  company.taken.push(id);
  takeSites(company, id);
  if (company.taken.length === RIVALS.length) company.hasWon = true;
}

// For who mainly wants the battles: what is left above a reserve goes into the cheapest rival
const RESERVE = 250;
function investAlone(company) {
  const goal = RIVALS.find(id => !company.taken.includes(id));
  if (!goal) return null;
  const count = Math.min(mostToBuy(company, goal), Math.floor((company.cash - RESERVE) / priceNow(company.market, goal)));
  return count > 0 && trade(company, goal, count) ? goal : null;
}

/* ---------- The week ---------- */

// The battle is over: the client pays, and the repairs begin
function settle(company, { won, profit, lost }) {
  Object.assign(company, { isFought: true, missions: company.missions + 1, won: company.won + won, lost: company.lost + lost });
  pay(company, profit);
}

function closeWeek(company, report) {
  const wasOpen = company.missions > OPENS_AFTER, lines = weeklyLines(company);
  if (!wasOpen) lines.scientists = 0;                            // they start next week
  pay(company, Object.values(lines).reduce((sum, amount) => sum + amount, 0));
  const learned = wasOpen ? doResearch(company) : [];
  nextMarketWeek(company.market);
  const grown = growByNews(company);
  const taken = wasOpen && company.auto.shares ? investAlone(company) : null;
  company.last = { won: report.won, lines: { mission: report.profit, ...lines }, learned, taken, grown, hasOpened: company.missions === OPENS_AFTER, hasMapNow: company.missions === MAP_AFTER };
  company.week++;
  company.isFought = false;
  company.offers = makeOffers(company);
  company.isOver = isBroke(company);
}

// In the red you first have to borrow or sell something. Nothing left to do that with? Then it is over.
const isInTheRed = company => company.cash < 0;
const isBroke = company => isInTheRed(company) && !canBorrow(company) && company.cash + wealthOf(company) + sitesToSell(company).length * SOLD_FOR < 0;

/* ---------- Is a saved company complete? ---------- */

function isCompany(company) {
  const isCount = value => Number.isInteger(value) && value >= 0;
  return Boolean(company) && Object.hasOwn(CAMPAIGN_LEVELS, company.level) && Number.isInteger(company.seed) && Number.isFinite(company.cash) &&
    [company.week, company.loans, company.missions, company.won, company.lost, company.scientists].every(isCount) &&
    Array.isArray(company.designs) && company.designs.length === DESIGNS && company.designs.every(isDesign) &&
    FIELD_NAMES.every(field => isCount(company.research?.[field]?.level) && Number.isFinite(company.research[field].work)) &&
    (company.focus === null || FIELD_NAMES.includes(company.focus)) && Boolean(company.auto) &&
    Boolean(company.shares) && Object.entries(company.shares).every(([id, { count, paid }]) => Object.hasOwn(COMPANIES, id) && isCount(count) && Number.isFinite(paid)) &&
    Array.isArray(company.taken) && company.taken.every(id => RIVALS.includes(id)) && isMarket(company.market) &&
    Array.isArray(company.offers) && company.offers.length >= 3 && company.offers.every(({ level, number }) => CONTRACT_LEVELS.includes(level) && number >= 1 && number <= CONTRACTS) &&
    isWorld(company);
}
