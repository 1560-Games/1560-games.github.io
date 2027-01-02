/*
  1560 Games Fries to Rockets, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the shops, the money and the rocket. It works on a `world` of plain numbers, and never touches the page.

  world = {
    seed, number      the dice of this world, and the how manieth world it is
    size, rocket      how many kinds of shops there are, and what the first part of the rocket costs
    pace              everything pays so many times more, for a short game
    helpersMax        only in Three helpers: how many helpers there are
    traits            what is special here: [{ kind: 'pays', shop: 3 }, ...], see TRAITS
    bonus             how many times the normal stars you get for this world
    stars             from earlier worlds. Every star makes all shops pay a bit more
    money, earned     what you have, and all you ever got here
    shops             one per kind: { count, progress, runs, helper, ideas }. progress is in seconds
    mirror            the shop in the light of the owl's mirror, or null
    parts             how many parts of the rocket are ready
  }
*/

/* ---------- The numbers ----------
   Everything that decides how fast the game goes. After a change, run "node tests/test-rules.js --speed":
   a computer player then shows how long every level takes. */

// cost: of the first one. growth: every next one is so many times as expensive. time: seconds for one round.
// pays: for one round of one shop.
const SHOPS = [
  { id: 'fries',     cost: 5,      growth: 1.07, time: 1,   pays: 1 },
  { id: 'bikes',     cost: 70,     growth: 1.13, time: 3,   pays: 30 },
  { id: 'comics',    cost: 900,    growth: 1.13, time: 6,   pays: 300 },
  { id: 'chocolate', cost: 12e3,   growth: 1.12, time: 12,  pays: 3200 },
  { id: 'flowers',   cost: 160e3,  growth: 1.12, time: 20,  pays: 28e3 },
  { id: 'boats',     cost: 2.2e6,  growth: 1.11, time: 40,  pays: 400e3 },
  { id: 'trams',     cost: 30e6,   growth: 1.11, time: 80,  pays: 5.6e6 },
  { id: 'windmills', cost: 420e6,  growth: 1.1,  time: 160, pays: 80e6 },
  { id: 'robots',    cost: 6e9,    growth: 1.1,  time: 320, pays: 1.2e9 }
];
const HELPER_PRICE = 60;             // a helper costs as much as so many first shops
const IDEA_PRICES = [300, 40e3];     // the same for the two ideas of every shop
const IDEA_TIMES = 3;                // an idea makes a shop pay so many times more
const MIRROR_TIMES = 2;
const PARTS = ['fins', 'engine', 'tank', 'cabin', 'nose'];
const PART_GROWTH = 6;               // every next part of the rocket costs so many times more
const PART_TIMES = 1.5;              // and every part makes all shops pay so many times more
const STAR_GAIN = .1;                // one star: 10% of the normal pay on top
const STARS = 10;                    // for a launch as soon as the rocket is ready
const ROCKET = 1e9;                  // the first part in the first world. In world n it costs n³ times as much

// At these numbers a shop gets better: by turns it pays double, or works twice as fast
const MILESTONES = [10, 25, 50];
const milestone = n => MILESTONES[n] ?? (n - MILESTONES.length + 2) * 50;            // 10, 25, 50, 100, 150, 200...
const milestonesAt = count => (count >= 100 ? Math.floor(count / 50) + 2 : MILESTONES.filter(at => count >= at).length);
const isFaster = n => n % 2 === 1;

/* ---------- Worlds ---------- */

// What can be special about a world. `shop`: it is about one kind of shop.
const TRAITS = {
  good: { pays: { shop: true }, quick: { shop: true }, cheapHelpers: {}, cheapIdeas: {}, bright: {} },
  bad:  { poor: { shop: true }, slow: { shop: true }, dearHelpers: {}, dearIdeas: {}, fog: {} }
};
const TRAIT_PAY = { pays: 3, poor: .4 }, TRAIT_SPEED = { quick: 3, slow: 1 / 3 };

// The three worlds you can choose from: the more against you, the more stars.
const OFFERS = [{ good: 1, bad: 0, bonus: 1 }, { good: 1, bad: 1, bonus: 1.5 }, { good: 1, bad: 2, bonus: 2 }];

// Draws the traits with the dice of the world. Never two that say something about the same thing.
function drawTraits(seed, size, { good, bad }) {
  const traits = [], about = { cheapHelpers: 'helpers', dearHelpers: 'helpers', cheapIdeas: 'ideas', dearIdeas: 'ideas', bright: 'light', fog: 'light' };
  const subject = ({ kind, shop }) => about[kind] ?? shop;
  let step = 0;
  const pick = list => list[Math.floor(seededRandom(seed, step++) * list.length)];
  for (const side of [...Array(good).fill('good'), ...Array(bad).fill('bad')]) {
    let trait;
    do {
      const kind = pick(Object.keys(TRAITS[side]));
      // The first three shops matter too little to be special
      trait = { kind, ...(TRAITS[side][kind].shop && { shop: 3 + Math.floor(seededRandom(seed, step++) * (size - 3)) }) };
    } while (traits.some(other => subject(other) === subject(trait)));
    traits.push(trait);
  }
  return traits;
}

// The names of worlds come from syllables, so every world has its own
const SYLLABLES = [['Ka', 'Zo', 'Mi', 'Lu', 'Ve', 'Or', 'Ta', 'Ne', 'Bo', 'Qui', 'Fi', 'Su'], ['ra', 'lo', 'ni', 'mu', 've', 'do', 'bi', 'se'], ['n', 'x', 'ra', 'lis', 'dor', 'ta', 'mon', 'phi', 'nus', 'll']];
const worldName = seed => SYLLABLES.map((list, i) => list[Math.floor(seededRandom(seed, 100 + i) * list.length)]).join('');

function makeTown({ seed, number = 1, size = SHOPS.length, rocket = ROCKET, pace = 1, helpersMax = null, offer = null, stars = 0 }) {
  return {
    seed, number, size, rocket, pace, helpersMax, stars,
    traits: offer ? drawTraits(seed, size, offer) : [],
    bonus: offer?.bonus ?? 1,
    money: 0, earned: 0,
    shops: SHOPS.slice(0, size).map((shop, i) => ({ count: i ? 0 : 1, progress: 0, runs: false, helper: false, ideas: 0 })),
    mirror: 0,
    parts: 0
  };
}

// The worlds to choose from after this one. The same world always offers the same three.
const nextWorlds = world => OFFERS.map((offer, i) => makeTown({
  seed: Math.floor(seededRandom(world.seed, 200 + i) * 2 ** 31), number: world.number + 1, offer,
  rocket: ROCKET * (world.number + 1) ** 3, stars: world.stars + starsNow(world)
}));

/* ---------- Questions ---------- */

const hasTrait = (world, kind, shop) => world.traits.some(trait => trait.kind === kind && trait.shop === shop);
const traitTimes = (world, list, shop) => world.traits.reduce((times, trait) => (trait.shop === shop && list[trait.kind]) ? times * list[trait.kind] : times, 1);

const mirrorTimes = world => (hasTrait(world, 'fog') ? 1 : hasTrait(world, 'bright') ? MIRROR_TIMES * 2 : MIRROR_TIMES);
const allTimes = world => world.pace * (1 + world.stars * STAR_GAIN) * PART_TIMES ** world.parts;

// How long one round takes, in seconds
const roundTime = (world, i) => SHOPS[i].time / 2 ** Math.floor(milestonesAt(world.shops[i].count) / 2) / traitTimes(world, TRAIT_SPEED, i);

// What one round pays
function roundPay(world, i, { count, ideas } = world.shops[i]) {
  return SHOPS[i].pays * count * 2 ** Math.ceil(milestonesAt(count) / 2) * IDEA_TIMES ** ideas
    * (world.mirror === i ? mirrorTimes(world) : 1) * traitTimes(world, TRAIT_PAY, i) * allTimes(world);
}

const perSecond = (world, i) => roundPay(world, i) / roundTime(world, i);
const totalPerSecond = world => world.shops.reduce((sum, shop, i) => sum + (shop.helper ? perSecond(world, i) : 0), 0);

// The price of the next `amount` shops of one kind: 1 + g + g² + ... of them
const priceOf = (world, i, amount) => SHOPS[i].cost * SHOPS[i].growth ** world.shops[i].count * (SHOPS[i].growth ** amount - 1) / (SHOPS[i].growth - 1);
const mostFor = (world, i) => Math.max(0, Math.floor(Math.log(1 + world.money * (SHOPS[i].growth - 1) / (SHOPS[i].cost * SHOPS[i].growth ** world.shops[i].count)) / Math.log(SHOPS[i].growth) + 1e-9));
const toMilestone = (world, i) => milestone(milestonesAt(world.shops[i].count)) - world.shops[i].count;

const helperPrice = (world, i) => (world.helpersMax ? 0 : SHOPS[i].cost * HELPER_PRICE * (hasTrait(world, 'cheapHelpers') ? .2 : hasTrait(world, 'dearHelpers') ? 8 : 1));
const ideaPrice = (world, i) => SHOPS[i].cost * IDEA_PRICES[world.shops[i].ideas] * (hasTrait(world, 'cheapIdeas') ? .2 : hasTrait(world, 'dearIdeas') ? 8 : 1);
const hasIdea = (world, i) => world.shops[i].count > 0 && world.shops[i].ideas < IDEA_PRICES.length;
const partPrice = world => world.rocket * PART_GROWTH ** world.parts;
const rocketPrice = world => world.rocket * (PART_GROWTH ** PARTS.length - 1) / (PART_GROWTH - 1);
const isReady = world => world.parts === PARTS.length;
const helpersFree = world => world.helpersMax - world.shops.filter(({ helper }) => helper).length;

// More stars for a harder world, and for staying longer: ten times the money of the rocket gives as many again
const starsNow = world => Math.floor(STARS * world.bonus * (1 + Math.log10(Math.max(1, world.earned / rocketPrice(world)))));

/* ---------- What happens by itself ---------- */

// Lets the town work for so many seconds, a moment or a whole night. Returns what came in.
// Nothing changes in between, so one large step gives exactly as much as many small ones.
function work(world, seconds) {
  let got = 0;
  world.shops.forEach((shop, i) => {
    if (!shop.count || !(shop.helper || shop.runs)) return;
    const time = roundTime(world, i), passed = shop.progress + seconds;
    const rounds = shop.helper ? Math.floor(passed / time) : Math.min(1, Math.floor(passed / time));
    got += rounds * roundPay(world, i);
    shop.progress = shop.helper || !rounds ? passed - rounds * time : 0;
    shop.runs = shop.helper || !rounds;
  });
  world.money += got;
  world.earned += got;
  return got;
}

/* ---------- What the player does ----------
   Every function returns whether it could be done. */

function pay(world, price) {
  if (world.money < price) return false;
  world.money -= price;
  return true;
}

function serve(world, i) {
  const shop = world.shops[i];
  if (!shop.count || shop.runs || shop.helper) return false;
  shop.runs = true;
  return true;
}

function buyShops(world, i, amount) {
  const before = roundTime(world, i), shop = world.shops[i];
  if (amount < 1 || !pay(world, priceOf(world, i, amount))) return false;
  shop.count += amount;
  shop.progress *= roundTime(world, i) / before;          // a faster round stays as far as it was
  return true;
}

// In Three helpers a helper costs nothing, and a second tap calls it back
function hire(world, i) {
  const shop = world.shops[i];
  if (!shop.count) return false;
  if (world.helpersMax) {
    if (!shop.helper && !helpersFree(world)) return false;
    shop.helper = !shop.helper;
    return true;
  }
  if (shop.helper || !pay(world, helperPrice(world, i))) return false;
  shop.helper = true;
  return true;
}

function useIdea(world, i) {
  if (!hasIdea(world, i) || !pay(world, ideaPrice(world, i))) return false;
  world.shops[i].ideas++;
  return true;
}

function shine(world, i) {
  if (!world.shops[i].count || world.mirror === i) return false;
  world.mirror = i;
  return true;
}

function buyPart(world) {
  if (isReady(world) || !pay(world, partPrice(world))) return false;
  world.parts++;
  return true;
}
