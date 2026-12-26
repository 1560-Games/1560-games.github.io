/*
  1560 Games Clover and Clay, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the farm, day by day. Nothing here touches the page.
  Nothing on this farm happens by the clock: a day ends when you say so, and never while you are away.

  The world is:
    seed       the dice. Weather, prices and orders follow from it, so a Daily farm is the same for everyone.
    rule       { days, first, wide, high, prices, energy, dry }: see MODES in game.js
    length     how many days the farm goes on, or null without end
    day        counted from 0. The season follows from it, see seasonOf()
    money, energy
    tiles      a list, row by row: { ground: 'field', 'bush' or 'stone', soil: 0 poor, 1 normal, 2 rich,
               crop, age (days it grew), isWet, sprinkler }
    animals    [{ kind, days (looked after so far), isDone (today) }]
    barn       { potato: 4, egg: 2 }: what you have to sell
    stock      { manure, sprinkler }: what you can put on the field
    barrows    how many wheelbarrows you bought
    levels     { potato: .9 }: how busy the market is for it, 1 is normal. Selling a lot makes it lower.
    orders     [{ wants: { potato: 3 }, pays }]: for neighbours, or null when it is taken care of
    harvested, filled, earned    counted for the statistics
    over       null or 'finished'
*/

const COSTS = { plant: 1, water: 1, harvest: 1, manure: 1, sprinkler: 1, bush: 3, stone: 5 };    // energy
const DROP = .95;                          // each piece you sell makes the next one this much cheaper
const RECOVER = .3;                        // how much of that comes back in a night
const ORDER_BONUS = 1.6;

/* ---------- Starting ---------- */

const NORMAL = { days: 8, first: 0, wide: 6, high: 6, prices: 1, energy: 18, dry: false };

function makeFarm({ seed, length = 32, money = 60, wild = 12, rule = {} }) {
  const all = { ...NORMAL, ...rule };
  const world = {
    seed, rule: all, length, day: 0, money, energy: 0,
    tiles: Array.from({ length: all.wide * all.high }, () => ({ ground: 'field', soil: 1, crop: null, age: 0, isWet: false, sprinkler: false })),
    animals: [], barn: {}, stock: { manure: 1, sprinkler: 0 }, barrows: 0, levels: {}, orders: [],
    harvested: 0, filled: 0, earned: 0, over: null
  };
  // Bushes and stones, never in the middle, so there is always a good place to begin
  for (let i = 0, step = 0; i < wild && step < 400; step++) {
    const place = Math.floor(roll(world, 9000 + step) * world.tiles.length), tile = world.tiles[place], x = place % all.wide, y = Math.floor(place / all.wide);
    if (tile.ground !== 'field' || (Math.abs(x - (all.wide - 1) / 2) < 1.6 && Math.abs(y - (all.high - 1) / 2) < 1.1)) continue;
    tile.ground = i % 4 === 3 ? 'stone' : 'bush';
    i++;
  }
  startDay(world);
  world.orders = [makeOrder(world, 0), makeOrder(world, 1)];
  return world;
}

const roll = ({ seed }, step) => seededRandom(seed, step);

/* ---------- Days, seasons and weather ---------- */

const seasonOf = ({ rule }, day) => SEASONS[(Math.floor(day / rule.days) + rule.first) % 4];
const dayInSeason = ({ rule }, day) => day % rule.days;    // from 0
const daysLeft = ({ length, day }) => (length === null ? Infinity : length - 1 - day);

// 'sun', 'cloud', 'rain', or in winter 'snow'. Snow waters nothing.
function weatherOf(world, day) {
  const chance = { spring: .34, summer: .18, autumn: .38, winter: .24 }[seasonOf(world, day)] * (world.rule.dry ? .3 : 1), dice = roll(world, 500 + day * 40);
  if (dice < chance) return 'rain';
  if (seasonOf(world, day) === 'winter' && dice < chance + .22) return 'snow';
  return dice > .72 ? 'cloud' : 'sun';
}

const mostEnergy = ({ rule, barrows }) => rule.energy + barrows * TOOLS.barrow.energy;

function neighboursOf({ rule: { wide, high } }, place) {
  const x = place % wide, y = Math.floor(place / wide), places = [];
  for (let i = x - 1; i <= x + 1; i++) for (let j = y - 1; j <= y + 1; j++) if (i >= 0 && j >= 0 && i < wide && j < high && (i !== x || j !== y)) places.push(j * wide + i);
  return places;
}

// The morning: new energy, and water from the sky and the sprinklers
function startDay(world) {
  world.energy = mostEnergy(world);
  const isRain = weatherOf(world, world.day) === 'rain';
  for (const tile of world.tiles) tile.isWet = isRain && tile.ground === 'field';
  world.tiles.forEach((tile, place) => {
    if (tile.sprinkler) for (const other of neighboursOf(world, place)) if (world.tiles[other].ground === 'field') world.tiles[other].isWet = true;
  });
  for (const animal of world.animals) animal.isDone = false;
}

// The night. Gives the events.
function endDay(world) {
  if (world.over) return [];
  const events = [{ type: 'night' }];
  for (const tile of world.tiles) if (tile.crop && tile.isWet) tile.age++;
  // Bees do their own work, except in winter
  if (seasonOf(world, world.day) !== 'winter') for (const animal of world.animals) if (animal.kind === 'bees') events.push(...giveGoods(world, animal));
  for (const product of Object.keys(world.levels)) {
    world.levels[product] += (1 - world.levels[product]) * RECOVER;
    if (world.levels[product] > .99) delete world.levels[product];
  }
  if (daysLeft(world) <= 0) {
    // On the last day the market takes everything that is left
    for (const product of Object.keys(world.barn)) sell(world, product, world.barn[product]);
    world.over = 'finished';
    return [...events, { type: 'over' }];
  }
  const before = seasonOf(world, world.day);
  world.day++;
  const season = seasonOf(world, world.day);
  if (season !== before) {
    let withered = 0;
    for (const tile of world.tiles) if (tile.crop && !CROPS[tile.crop].seasons.includes(season)) { Object.assign(tile, { crop: null, age: 0 }); withered++; }
    // Orders for things that no longer grow make room for new ones
    world.orders = world.orders.map((order, i) => (order && isPossible(world, order) ? order : makeOrder(world, i)));
    events.push({ type: 'season', season, withered, isNewYear: season === 'spring' && world.rule.first === 0 });
  }
  world.orders = world.orders.map((order, i) => order ?? makeOrder(world, i));
  startDay(world);
  events.push({ type: 'morning' });
  return events;
}

/* ---------- On the field ---------- */

const isRipe = ({ crop, age }) => Boolean(crop) && age >= CROPS[crop].days;
const isInSeason = (world, crop) => CROPS[crop].seasons.includes(seasonOf(world, world.day));

// How many days with water a crop would still get if you plant it now
function daysToGrow(world, crop) {
  let days = 0;
  while (days < 30 && days < daysLeft(world) && CROPS[crop].seasons.includes(seasonOf(world, world.day + days + 1))) days++;
  return days;
}
const isInTime = (world, crop) => daysToGrow(world, crop) >= CROPS[crop].days;

// What a tap on this tile does, with this thing in your hand: a crop, 'manure', 'sprinkler' or null.
// 'plant', 'water', 'harvest', 'manure', 'sprinkler', 'lift' (take the sprinkler back), 'bush', 'stone' or null
function jobFor(world, place, hand) {
  const tile = world.tiles[place];
  if (tile.ground !== 'field') return tile.ground;
  if (tile.sprinkler) return hand === 'sprinkler' ? 'lift' : null;
  if (hand === 'manure' && tile.soil < 2) return 'manure';
  if (isRipe(tile)) return 'harvest';
  if (tile.crop) return tile.isWet ? null : 'water';
  if (hand === 'sprinkler') return 'sprinkler';
  return Object.hasOwn(CROPS, hand ?? '') ? 'plant' : null;
}

const pieces = ({ crop, soil }) => CROPS[crop].yield + soil - 1;
const energyFor = (world, job) => (job === 'lift' ? 0 : COSTS[job] * (job === 'water' && world.rule.dry ? 2 : 1));

function doJob(world, place, hand) {
  const job = jobFor(world, place, hand), tile = world.tiles[place];
  if (!job || world.over) return [];
  const no = reason => [{ type: 'no', reason, place }];
  if (world.energy < energyFor(world, job)) return no('tired');
  if (job === 'plant' && !isInSeason(world, hand)) return no('wrongSeason');
  if (job === 'plant' && world.money < CROPS[hand].seed) return no('tooDear');
  if ((job === 'manure' || job === 'sprinkler') && !world.stock[job]) return no(job === 'manure' ? 'noManure' : 'noSprinkler');
  world.energy -= energyFor(world, job);
  const done = more => [{ type: job, place, ...more }];
  if (job === 'bush' || job === 'stone') { tile.ground = 'field'; tile.isWet = weatherOf(world, world.day) === 'rain' || neighboursOf(world, place).some(other => world.tiles[other].sprinkler); return done(); }
  if (job === 'plant') { world.money -= CROPS[hand].seed; Object.assign(tile, { crop: hand, age: 0 }); return done(); }
  if (job === 'water') { tile.isWet = true; return done(); }
  if (job === 'manure') { world.stock.manure--; tile.soil = 2; return done(); }
  if (job === 'lift') { world.stock.sprinkler++; tile.sprinkler = false; return done(); }
  if (job === 'sprinkler') {
    world.stock.sprinkler--;
    tile.sprinkler = true;
    for (const other of neighboursOf(world, place)) if (world.tiles[other].ground === 'field') world.tiles[other].isWet = true;
    return done();
  }
  // Harvest
  const { crop } = tile, amount = pieces(tile), { feeds, again, days } = CROPS[crop];
  store(world, crop, amount);
  world.harvested += amount;
  if (again) tile.age = days - again;
  else {
    Object.assign(tile, { crop: null, age: 0 });
    tile.soil = feeds ? Math.min(2, tile.soil + 1) : Math.max(0, tile.soil - 1);
  }
  return done({ crop, amount });
}

const store = (world, product, amount) => { world.barn[product] = (world.barn[product] ?? 0) + amount; };

/* ---------- Animals ---------- */

function giveGoods(world, animal) {
  const { gives, every, manure } = ANIMALS[animal.kind], events = [];
  animal.days++;
  if (animal.days % every === 0) { store(world, gives, 1); world.harvested++; events.push({ type: 'goods', product: gives }); }
  if (manure && animal.days % manure === 0) { world.stock.manure++; events.push({ type: 'goods', product: 'manure' }); }
  return events;
}
const needsCare = ({ kind, isDone }) => ANIMALS[kind].care > 0 && !isDone;
const careLeft = world => world.animals.filter(needsCare).reduce((sum, { kind }) => sum + ANIMALS[kind].care, 0);

// Looks after as many animals as you have energy for
function careForAll(world) {
  const events = [];
  for (const animal of world.animals) {
    if (!needsCare(animal) || world.energy < ANIMALS[animal.kind].care) continue;
    world.energy -= ANIMALS[animal.kind].care;
    animal.isDone = true;
    events.push(...giveGoods(world, animal));
  }
  if (events.length || !careLeft(world)) return [{ type: 'care' }, ...events];
  return world.animals.some(({ isDone }) => isDone) && world.energy > 0 ? [{ type: 'care' }] : [{ type: 'no', reason: 'tired' }];
}

/* ---------- Buying and selling ---------- */

const costOf = (world, thing) => (thing === 'barrow' ? TOOLS.barrow.cost * 2 ** world.barrows : (ANIMALS[thing] ?? TOOLS[thing]).cost);
const isSoldOut = (world, thing) => (thing === 'barrow' ? world.barrows >= TOOLS.barrow.most : Boolean(ANIMALS[thing]) && world.animals.length >= MOST_ANIMALS);

function buy(world, thing) {
  const cost = costOf(world, thing);
  if (world.over || isSoldOut(world, thing)) return [];
  if (world.money < cost) return [{ type: 'no', reason: 'tooDear' }];
  world.money -= cost;
  if (ANIMALS[thing]) world.animals.push({ kind: thing, days: 0, isDone: false });
  else if (thing === 'barrow') { world.barrows++; world.energy += TOOLS.barrow.energy; }
  else world.stock[thing]++;
  return [{ type: 'buy', thing }];
}

// Today's price for the next piece. It goes up and down a little every day.
function priceNow(world, product) {
  const wobble = .88 + roll(world, 500 + world.day * 40 + 3 + PRODUCTS.indexOf(product)) * .24;
  return Math.max(1, Math.round(priceOf(product) * world.rule.prices * wobble * (world.levels[product] ?? 1)));
}
// 1 better than normal, -1 worse
function mood(world, product) {
  const part = priceNow(world, product) / (priceOf(product) * world.rule.prices);
  return part > 1.05 ? 1 : part < .9 ? -1 : 0;
}

function sell(world, product, amount) {
  let earned = 0, sold = 0;
  while (sold < amount && world.barn[product] > 0) {
    earned += priceNow(world, product);
    world.levels[product] = (world.levels[product] ?? 1) * DROP;
    world.barn[product]--;
    sold++;
  }
  if (!world.barn[product]) delete world.barn[product];
  world.money += earned;
  world.earned += earned;
  return sold ? [{ type: 'sell', product, amount: sold, earned }] : [];
}
// What you would get for all of it now
function worthOf(world, product) {
  return sell({ ...world, barn: { ...world.barn }, levels: { ...world.levels } }, product, Infinity)[0]?.earned ?? 0;
}

/* ---------- Orders from the neighbours ---------- */

// Can you still get everything for it? It must grow in this season, or be in the barn, or come from an animal you have.
const isPossible = (world, { wants }) => Object.entries(wants).every(([product, amount]) => (world.barn[product] ?? 0) >= amount || canGet(world, product));
const canGet = (world, product) => (GOODS[product] ? world.animals.some(({ kind }) => ANIMALS[kind].gives === product && (kind !== 'bees' || seasonOf(world, world.day) !== 'winter')) : isInSeason(world, product) && isInTime(world, product));

function makeOrder(world, place) {
  let step = 20 + place * 9;
  const dice = () => roll(world, 500 + world.day * 40 + step++), choices = PRODUCTS.filter(product => canGet(world, product));
  if (!choices.length) return null;
  const wants = {};
  for (let i = 0; i < 2; i++) {
    const product = choices[Math.floor(dice() * choices.length)];
    wants[product] = Math.max(1, Math.round((GOODS[product] ? 1.5 : CROPS[product].yield * 1.3) * (.7 + dice() * .8)));
  }
  const worth = Object.entries(wants).reduce((sum, [product, amount]) => sum + priceOf(product) * amount, 0);
  return { wants, pays: Math.round(worth * ORDER_BONUS * world.rule.prices) };
}
const canFill = (world, order) => Boolean(order) && Object.entries(order.wants).every(([product, amount]) => (world.barn[product] ?? 0) >= amount);

function fillOrder(world, place) {
  const order = world.orders[place];
  if (world.over || !canFill(world, order)) return [];
  for (const [product, amount] of Object.entries(order.wants)) if (!(world.barn[product] -= amount)) delete world.barn[product];
  world.money += order.pays;
  world.earned += order.pays;
  world.filled++;
  world.orders[place] = null;              // tomorrow there is a new one
  return [{ type: 'order', earned: order.pays }];
}

// What the farm would give if you stopped now
const worthNow = world => world.money + Object.keys(world.barn).reduce((sum, product) => sum + worthOf(world, product), 0);
