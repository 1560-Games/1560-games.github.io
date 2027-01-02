/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  world.js: the eighteen regions, your sites, those of the rivals, and how far your supply reaches. It never touches the page.

  The two rules that everything follows from:
    an office        brings in clients from its own region and the regions next to it
    a centre         supplies its own region fully, and the regions next to it for a part
  So you work in the regions that have both close by. Your headquarters is an office and a centre in one.
*/

// Which regions are next to each other, by sea or by air. Each link is written once.
const LINKS = {
  pacificCoast: ['greatLakes', 'caribbean', 'eastAsia', 'siberia'],
  greatLakes: ['caribbean', 'northSea'],
  caribbean: ['amazon'],
  amazon: ['southernCone', 'gulfOfGuinea'],
  southernCone: ['southernAfrica', 'oceania'],
  northSea: ['mediterranean', 'easternPlains'],
  easternPlains: ['mediterranean', 'siberia', 'centralAsia'],
  mediterranean: ['sahara', 'gulf'],
  sahara: ['gulfOfGuinea', 'gulf'],
  gulfOfGuinea: ['southernAfrica'],
  southernAfrica: ['indianOcean'],
  gulf: ['centralAsia', 'indianOcean'],
  centralAsia: ['siberia', 'indianOcean', 'eastAsia'],
  siberia: ['eastAsia'],
  indianOcean: ['southeastAsia'],
  southeastAsia: ['eastAsia', 'oceania'],
  eastAsia: [],
  oceania: []
};
const REGIONS = Object.keys(LINKS), HOME = 'northSea';
const NEIGHBOURS = Object.fromEntries(REGIONS.map(region => [region, REGIONS.filter(other => LINKS[region].includes(other) || LINKS[other].includes(region))]));
const isNear = (sites, region) => sites.some(site => site === region || NEIGHBOURS[site].includes(region));

const MAP_AFTER = 11;              // missions: then the world map opens, so you use it from mission 12
const SITES = { office: { price: 150, weekly: 4 }, centre: { price: 150, weekly: 4 } };
const SITE_KINDS = Object.keys(SITES), SOLD_FOR = 50;
const STRENGTH = { near: .8, better: .9 };                       // in a region next to a centre, and after research
const PAYS = { unrest: .25, rival: -.1 };                        // what clients pay more or less there

const hasMap = company => company.missions >= MAP_AFTER;
const ownsSite = (company, kind, region) => company.sites[kind].includes(region);
const hasOffice = (company, region) => isNear(company.sites.office, region);
const hasSupply = (company, region) => isNear(company.sites.centre, region);
const canWorkIn = (company, region) => hasOffice(company, region) && hasSupply(company, region);
const workRegions = company => (hasMap(company) ? REGIONS.filter(region => canWorkIn(company, region)) : [HOME]);
const nearStrength = company => (sumFor(company, 'nearby') ? STRENGTH.better : STRENGTH.near);
const strengthIn = (company, region) => (ownsSite(company, 'centre', region) ? 1 : nearStrength(company));
// An office in the region itself also keeps an eye on the enemy
const scoutsIn = (company, region) => sumFor(company, 'scouting') + (hasMap(company) && ownsSite(company, 'office', region) ? 1 : 0);

// The sites you pay for: all but your headquarters
const sitesToSell = company => (hasMap(company) ? SITE_KINDS.flatMap(kind => company.sites[kind].filter(region => region !== HOME).map(region => ({ kind, region }))) : []);
const siteCosts = company => sitesToSell(company).reduce((sum, { kind }) => sum + SITES[kind].weekly, 0);
const canOpenSite = (company, kind, region) => hasMap(company) && !ownsSite(company, kind, region) && company.cash >= SITES[kind].price;
function openSite(company, kind, region) {
  if (!canOpenSite(company, kind, region)) return;
  company.sites[kind].push(region);
  pay(company, -SITES[kind].price);
}
function sellSite(company, kind, region) {
  if (region === HOME || !ownsSite(company, kind, region)) return;
  company.sites[kind] = company.sites[kind].filter(site => site !== region);
  pay(company, SOLD_FOR);
}

/* ---------- Unrest ---------- */

// Three regions at a time where clients pay more, each for six weeks. It follows from the campaign and the week alone.
const UNREST = { places: 3, weeks: 6 };
function unrestIn({ seed, week }) {
  const found = {};
  for (let i = 0; i < UNREST.places; i++) {
    const time = week + i * UNREST.weeks / UNREST.places, turn = Math.floor(time / UNREST.weeks);
    const region = makeDice(seed * 3571 + turn * 92821 + i * 68917).pick(REGIONS), left = (turn + 1) * UNREST.weeks - time;
    found[region] = Math.max(found[region] ?? 0, left);
  }
  return found;                                                  // { region: weeks that it still lasts }
}

/* ---------- The rivals ---------- */

// Where each rival lives, and how many more sites it begins with
const RIVAL_HOMES = { torvane: 'mediterranean', ostrakeld: 'caribbean', quorrin: 'southernAfrica', halvermark: 'eastAsia', vantegrau: 'oceania' };
const RIVAL_BRANCHES = { torvane: 1, ostrakeld: 1, quorrin: 2, halvermark: 2, vantegrau: 3 };
const MOST_BRANCHES = 6;

const rivalsIn = (company, region) => RIVALS.filter(id => !company.taken.includes(id) && company.rivalSites[id].includes(region));
// A rival grows into a region next to one of its own, where the fewest others are
function growRival(company, id, dice) {
  const own = company.rivalSites[id], open = REGIONS.filter(region => region !== HOME && !own.includes(region) && isNear(own, region));
  const crowd = region => RIVALS.filter(other => company.rivalSites[other].includes(region)).length, least = Math.min(...open.map(crowd));
  if (!open.length || own.length >= MOST_BRANCHES) return null;
  own.push(dice.pick(open.filter(region => crowd(region) === least)));
  return own.at(-1);
}
function placeRivals(company) {
  const dice = makeDice(company.seed * 2713 + 97);
  company.rivalSites = Object.fromEntries(RIVALS.map(id => [id, [RIVAL_HOMES[id]]]));
  for (const id of RIVALS) for (let i = 0; i < RIVAL_BRANCHES[id]; i++) growRival(company, id, dice);
}
// "Spends heavily on a branch in a new region", says the news. Then that branch is on the map as well.
function growByNews(company) {
  const { market, seed } = company;
  return market.news.filter(({ id, kind, week }) => week === market.week && kind === 'expands' && RIVALS.includes(id) && !company.taken.includes(id))
    .map(({ id }) => ({ id, region: growRival(company, id, makeDice(seed * 4099 + market.week * 611953)) })).filter(({ region }) => region);
}
// The home of a rival becomes yours, with an office and a centre. Its branches close.
function takeSites(company, id) {
  for (const kind of SITE_KINDS) if (!ownsSite(company, kind, RIVAL_HOMES[id])) company.sites[kind].push(RIVAL_HOMES[id]);
}
// The last percent is only for sale to who has an office that reaches the home of the rival
const canTakeOver = (company, id) => !hasMap(company) || hasOffice(company, RIVAL_HOMES[id]);

/* ---------- Where the contracts are ---------- */

// Adds a region to every offer. Regions with unrest come up more often, and two offers are in the same region only if there is no other.
function placeOffers(company, offers) {
  const dice = makeDice(company.seed * 8209 + company.week * 49979), unrest = unrestIn(company), open = workRegions(company), used = [];
  return offers.map(offer => {
    const free = open.filter(region => !used.includes(region)), list = free.length ? free : open;
    const region = dice.pick(list.flatMap(region => (hasMap(company) && unrest[region] ? [region, region, region] : [region])));
    used.push(region);
    return { ...offer, region, pays: paysIn(company, region) };
  });
}
function paysIn(company, region) {
  if (!hasMap(company)) return 1;
  return twoDecimals(1 + (unrestIn(company)[region] ? PAYS.unrest : 0) + (rivalsIn(company, region).length ? PAYS.rival : 0));
}
const feeOf = ({ level, pays }) => Math.round(LEVELS[level].fee * pays);
// More regions to work in, more clients at the door
const CLIENTS = [8, 13];
const extraOffers = company => (hasMap(company) ? CLIENTS.filter(least => workRegions(company).length >= least).length : 0);

/* ---------- Saved companies ---------- */

// Gives a company that was saved before there was a map its place in the world
function addWorld(company) {
  if (company.sites) return;
  company.sites = { office: [HOME], centre: [HOME] };
  placeRivals(company);
  for (const id of company.taken) takeSites(company, id);
  company.offers = placeOffers(company, company.offers);
}
const isWorld = ({ sites, rivalSites, offers }) => {
  const isList = list => Array.isArray(list) && list.every(region => REGIONS.includes(region));
  return SITE_KINDS.every(kind => isList(sites?.[kind]) && sites[kind].includes(HOME)) && RIVALS.every(id => isList(rivalSites?.[id])) &&
    offers.every(({ region, pays }) => REGIONS.includes(region) && Number.isFinite(pays));
};
