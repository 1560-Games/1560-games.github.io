/*
  1560 Games Guppies and Galaxies, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: swimming, eating, growing, being bitten and the improvements. This file never touches the page.

  Sizes: your fish becomes millions of times larger, so we count in steps that multiply. `grown` is such a number:
  0 is a young guppy, and every 1 more means 2.7 times as large (the number e). Your radius is Math.exp(grown).
  The camera moves back while you grow. One "pace" is a fixed distance on the screen, whatever your size;
  world.zoom says how many paces fit in 1 of the world. All speeds are in paces per second.
*/

const SPAN = 2.2;                  // how much you grow in one water, in those steps: 9 times as large
const SPEED = 6.2;                 // paces per second
const SIGHT = 11.8, REACH = 18.5;    // paces: the edge of the screen is always nearer than SIGHT. Nothing lives beyond REACH
const SAFE = 2;                    // seconds after a bite in which nobody can bite you
const LARGER = 1.1;                // a fish with teeth must be this much larger to bite you

// What can live where. smallest and largest: 0 is your size when you come into this water, 1 when you leave it.
// pace: how fast it wanders. teeth: bites when it is larger than you. Everything else only drifts about.
const kind = (id, smallest, largest, pace = 0, teeth = false) => ({ id, smallest, largest, pace, teeth });
const WATERS = [
  { id: 'ditch', kinds: [kind('flea', -1, -.25, .7), kind('larva', -.5, .2, .5), kind('tadpole', -.15, .5, 1.4), kind('guppy', -.1, .8, 1.7, true), kind('stickleback', .35, 1.6, 2, true)] },
  { id: 'river', kinds: [kind('shrimp', -1, -.25, .8), kind('minnow', -.5, .3, 2), kind('frog', 0, .7, 1), kind('perch', .05, 1, 1.9, true), kind('pike', .5, 1.6, 2.1, true)] },
  { id: 'sea', kinds: [kind('shrimp', -1, -.45, .8), kind('herring', -.7, .2, 2.2), kind('jellyfish', -.15, .7, .6), kind('cod', .05, 1, 1.8, true), kind('shark', .5, 1.6, 2.3, true)] },
  { id: 'ocean', kinds: [kind('herring', -1, -.4, 2.2), kind('tuna', -.6, .2, 2.5), kind('boat', -.2, .6, .8), kind('shark', 0, .8, 2.3, true), kind('whale', .4, 1.6, 1.5, true)] },
  { id: 'sky', kinds: [kind('gull', -1, -.3, 2), kind('balloon', -.6, .1, .5), kind('belfry', -.3, .4, .1), kind('cloud', -.1, .9, .4), kind('island', .2, 1.1, .2), kind('flyingfish', .05, 1.6, 2.2, true)] },
  { id: 'planets', kinds: [kind('rock', -1, -.25, .7), kind('moon', -.5, .2, .3), kind('owlmoon', -.1, .5, .3), kind('planet', -.1, .9, .3), kind('ringed', .3, 1.3, .2), kind('spacepike', .05, 1.6, 2.2, true)] },
  { id: 'stars', kinds: [kind('planet', -1, -.4, .5), kind('ringed', -.7, -.1, .4), kind('sun', -.3, .7, .2), kind('nebula', .2, 1.1, .2), kind('spaceshark', .05, 1.6, 2.3, true)] },
  { id: 'galaxies', kinds: [kind('sun', -1, -.35, .4), kind('nebula', -.6, .1, .3), kind('galaxy', -.2, .9, .2), kind('blackhole', .3, 1.1, .1), kind('spacewhale', .05, 1.6, 1.7, true)] }
];
const END = SPAN * WATERS.length;  // as large as it gets

// What you can buy with pearls. Each next step costs 3 times as much. steps: how many there are
const DEARER = 3;
const IMPROVEMENTS = {
  appetite: { price: 30, steps: 10 },     // you grow more from every bite
  fins:     { price: 40, steps: 8 },      // you swim faster
  mouth:    { price: 60, steps: 6 },      // larger things fit in it
  suction:  { price: 50, steps: 7 },      // food comes to you
  skin:     { price: 80, steps: 6 },      // a bite costs you less
  pearls:   { price: 45, steps: 10 },     // everything gives more pearls
  school:   { price: 120, steps: 6 }      // small guppies that eat for you
};

/* ---------- Numbers that follow from the world ---------- */

const radiusOf = ({ grown }) => Math.exp(grown);
const waterOf = ({ grown }) => Math.min(WATERS.length - 1, Math.floor(grown / SPAN + 1e-9));
// How far you are in this water, from 0 to 1
const partOf = world => Math.min(1, world.grown / SPAN - waterOf(world));
// In every water you grow on the screen as well. In the next one the camera jumps back.
const zoomFor = world => .5 * Math.exp(-waterOf(world) * SPAN - .62 * partOf(world) * SPAN);

const mouthOf = ({ bought }) => .84 + .045 * bought.mouth;       // the largest thing you can eat, compared to yourself
const speedOf = ({ bought }) => SPEED * (1 + .07 * bought.fins);
const suctionOf = ({ bought }) => bought.suction && .5 + .5 * bought.suction;     // paces
const lossOf = ({ bought, bite }) => bite * .82 ** bought.skin;
const appetiteOf = ({ bought, scales, feeds }) => feeds * (1 + .2 * bought.appetite) * (1 + .25 * scales);
const pearlsFor = (world, food) => Math.ceil(10 * food * 3 ** (world.grown / SPAN) * (1 + .3 * world.bought.pearls) * (1 + .25 * world.scales));

const canEat = (world, { size }) => size <= radiusOf(world) * mouthOf(world);
const canBite = (world, other) => other.teeth && !canEat(world, other) && other.size > radiusOf(world) * LARGER;

const priceOf = ({ bought }, id) => Math.round(IMPROVEMENTS[id].price * DEARER ** bought[id]);
const isFull = ({ bought }, id) => bought[id] >= IMPROVEMENTS[id].steps;
const canBuy = (world, id) => !isFull(world, id) && world.pearls >= priceOf(world, id);
function buy(world, id) {
  if (!canBuy(world, id)) return false;
  world.pearls -= priceOf(world, id);
  world.bought[id]++;
  return true;
}

/* ---------- A new world ----------
   rule      'journey' (until you have eaten everything), 'clock' or 'once' (one bite and it is over)
   feeds     how fast you grow
   bite      how much a bite costs, in the steps of `grown`
   hunters   the part of the larger fish that come after you, from 0 to 1. calm: nobody bites
   chase     how fast those are, compared to you without better fins
   scales    golden scales from earlier journeys */
function makeFishWorld({ rule, seconds = 0, feeds, bite, hunters, chase, large, calm = false, scales = 0, seed }) {
  const world = {
    rule, seconds, feeds, bite, hunters, chase, large, calm, scales, seed, dice: 0, over: null, time: 0,
    grown: 0, x: 0, y: 0, right: 0, down: 0, faces: 1, safe: SAFE, most: 0,
    pearls: 0, found: 0, eaten: 0, bites: 0, bought: Object.fromEntries(Object.keys(IMPROVEMENTS).map(id => [id, 0])),
    others: [], school: [], goal: null, water: 0, zoom: 0
  };
  world.zoom = zoomFor(world);
  while (world.others.length < CROWD) addOther(world, 5, REACH);
  return world;
}

const roll = world => seededRandom(world.seed, world.dice++);     // in arcade-game.js
const between = (world, low, high) => low + roll(world) * (high - low);

const CROWD = 72;                  // how many others there are at once that you can eat
const isLarger = (world, { size }) => size > radiusOf(world);

// Puts one more in the water, between two distances from you in paces
function addOther(world, nearest, farthest) {
  const water = waterOf(world), part = partOf(world), dice = roll(world);
  // Most are small, some are nearly your size, and a few are larger. Those stay, because you can't eat them,
  // so we count them: otherwise there would be more and more.
  const isLarge = dice < world.large && world.others.filter(other => isLarger(world, other)).length < CROWD * world.large;
  const size = part + (isLarge ? between(world, .09, .42) : dice < world.large + .3 ? between(world, -.5, -.08) : between(world, -.86, -.5));
  let kinds = WATERS[water].kinds.filter(({ smallest, largest }) => size >= smallest && size <= largest);
  const biters = kinds.filter(({ teeth }) => teeth);
  if (isLarge && biters.length && roll(world) < .7) kinds = biters;
  const { id, pace, teeth } = kinds[Math.floor(roll(world) * kinds.length)];
  // Evenly spread over the ring, so not more in the middle
  const start = isLarge ? Math.max(nearest, 9) : nearest;             // never teeth right next to you
  const far = Math.sqrt(between(world, start ** 2, farthest ** 2)) / zoomFor(world), side = roll(world) * 2 * Math.PI;
  const way = roll(world) * 2 * Math.PI;
  const other = {
    kind: id, teeth, pace: pace * between(world, .7, 1.3), size: Math.exp((water + size) * SPAN), look: Math.floor(roll(world) * 1000),
    x: world.x + Math.cos(side) * far, y: world.y + Math.sin(side) * far, way, faces: Math.cos(way) < 0 ? -1 : 1,
    hunts: isLarge && teeth && !world.calm && roll(world) < world.hunters * Math.min(1, .4 + .2 * water), breath: 0
  };
  world.others.push(other);
}

/* ---------- One small step ----------
   aim: the way you want to swim as an angle, or null to lie still. Returns a list of events:
   eat, bite, water (a new one), last (the universe is there) and over */
function playFish(world, time, { aim }) {
  const events = [];
  if (world.over) return events;
  world.time += time;
  world.safe = Math.max(0, world.safe - time);
  const wanted = zoomFor(world);
  world.zoom *= (wanted / world.zoom) ** Math.min(1, time * 2.2);

  // You. Water slows you down, so you do not turn or stop at once
  const speed = aim === null ? 0 : speedOf(world), ease = Math.min(1, time * 7);
  world.right += ((aim === null ? 0 : Math.cos(aim) * speed) - world.right) * ease;
  world.down += ((aim === null ? 0 : Math.sin(aim) * speed) - world.down) * ease;
  world.x += world.right * time / wanted;
  world.y += world.down * time / wanted;
  if (Math.abs(world.right) > .6) world.faces = Math.sign(world.right);

  moveOthers(world, time, wanted, events);
  if (world.over) return events;
  moveSchool(world, time, wanted, events);

  if (waterOf(world) > world.water) {
    world.water = waterOf(world);
    events.push({ type: 'water' });
    // You see much more at once now, so the new part gets its own inhabitants
    for (let i = 0; i < CROWD * .8; i++) addOther(world, SIGHT * .45, REACH);
  }
  if (world.others.length < CROWD || world.others.filter(other => !isLarger(world, other)).length < CROWD) addOther(world, SIGHT + 1.5, REACH - 1);
  if (world.goal || world.grown >= END) findGoal(world, wanted, events);
  if (world.rule === 'clock' && world.time >= world.seconds) {
    world.over = 'time';
    events.push({ type: 'over' });
  }
  return events;
}

function moveOthers(world, time, zoom, events) {
  const you = radiusOf(world), suction = suctionOf(world) + you * zoom;
  world.others = world.others.filter(other => {
    const right = world.x - other.x, down = world.y - other.y, gap = Math.hypot(right, down), far = gap * zoom;
    if (far > REACH + other.size * zoom || (far > SIGHT + other.size * zoom && other.size > you * 2.8)) return false;
    const isFood = canEat(world, other), isDanger = canBite(world, other);

    // Your mouth is at the front, so food there counts a bit sooner
    if (isFood) {
      const front = Math.hypot(world.x + world.faces * you * .5 - other.x, down);
      if (Math.min(front, gap) < you * .75 + other.size * .45) { eat(world, other, 1, events); return false; }
    } else if (isDanger && !world.calm && !world.safe && gap < other.size * .8 + you * .45) {
      bite(world, other, events);
      if (world.over) return true;
    }

    let pace = other.pace, goal = null;
    if (isFood && far < suction && suctionOf(world)) {           // pulled towards you
      other.x += right / gap * 5.5 * time / zoom;
      other.y += down / gap * 5.5 * time / zoom;
    } else if (isFood && other.teeth && far < 3.5) {             // a fish that is afraid
      goal = Math.atan2(-down, -right);
      pace *= 1.5;
    } else if (isDanger && other.hunts && !world.safe) {
      // It comes after you for three seconds, and then needs to rest
      if (other.breath <= 0 && far < 4.5 + other.size * zoom) other.breath = 3;
      if (other.breath > 0) {
        goal = Math.atan2(down, right);
        pace = SPEED * world.chase;
      }
    }
    if (other.breath > 0) { other.breath -= time; if (other.breath <= 0) other.breath = -3; }
    else if (other.breath < 0) other.breath = Math.min(0, other.breath + time);
    other.isAngry = goal !== null && isDanger;
    other.isAfraid = isFood && other.teeth && far < 3.5;

    if (goal === null) other.way += Math.sin(world.time * .7 + other.look) * .5 * time;     // wandering
    else other.way += Math.atan2(Math.sin(goal - other.way), Math.cos(goal - other.way)) * Math.min(1, time * 4);
    other.x += Math.cos(other.way) * pace * time / zoom;
    other.y += Math.sin(other.way) * pace * time / zoom;
    if (Math.abs(Math.cos(other.way)) > .15) other.faces = Math.sign(Math.cos(other.way));
    return true;
  });
}

const FEED = .021;                 // grows you from a guppy to a galaxy in about a quarter of an hour

// share: 1 for yourself, less for what your school eats
function eat(world, { x, y, size, kind }, share, events) {
  const food = size / radiusOf(world), pearls = Math.ceil(pearlsFor(world, food) * share);
  world.pearls += pearls;
  world.found += pearls;
  world.eaten++;
  world.grown = Math.min(END, world.grown + FEED * food * share * appetiteOf(world) / (1 + .35 * waterOf(world)));
  world.most = Math.max(world.most, world.grown);
  events.push({ type: food < .3 ? 'eat' : 'feast', x, y, size, kind, pearls });
}

// You become smaller, but you never go back to the water before this one, and never far below your best.
// Otherwise a few bites in a row would leave you among fish that are much too large.
const MOST_LOST = .8;
function bite(world, other, events) {
  world.bites++;
  world.safe = SAFE;
  for (const each of world.others) each.breath = -3;            // and the others let you go for a moment
  events.push({ type: 'bite', x: world.x, y: world.y });
  if (world.rule === 'once') {
    world.over = 'eaten';
    events.push({ type: 'over' });
  } else world.grown = Math.max(waterOf(world) * SPAN, world.most - MOST_LOST, world.grown - lossOf(world));
  // A push away from the teeth
  const way = Math.atan2(world.y - other.y, world.x - other.x);
  world.right = Math.cos(way) * SPEED * 2;
  world.down = Math.sin(way) * SPEED * 2;
}

// Your small helpers swim behind you, and dart at small food that is near
function moveSchool(world, time, zoom, events) {
  while (world.school.length < world.bought.school) world.school.push({ x: world.x, y: world.y, rest: 0, faces: 1 });
  const you = radiusOf(world);
  world.school.forEach((helper, i) => {
    helper.rest = Math.max(0, helper.rest - time);
    let prey = null, nearest = 5 / zoom;
    if (!helper.rest) for (const other of world.others) {
      if (other.size > you * .45 || Math.hypot(other.x - world.x, other.y - world.y) * zoom > 6.5) continue;
      const gap = Math.hypot(other.x - helper.x, other.y - helper.y);
      if (gap < nearest) { nearest = gap; prey = other; }
    }
    const angle = i * 2.4 + world.time * .5, place = prey ?? { x: world.x - world.faces * you * 1.6 + Math.cos(angle) * 1.5 / zoom, y: world.y + Math.sin(angle) * 1.6 / zoom };
    const right = place.x - helper.x, down = place.y - helper.y, gap = Math.hypot(right, down);
    const step = Math.min(gap, (prey ? 7 : Math.max(2, gap * zoom * 3)) * time / zoom);
    if (gap) { helper.x += right / gap * step; helper.y += down / gap * step; }
    helper.faces = prey && Math.abs(right) > you * .2 ? Math.sign(right) : prey ? helper.faces : world.faces;
    if (prey && gap < you * .3 + prey.size * .5) {
      world.others.splice(world.others.indexOf(prey), 1);
      eat(world, prey, .5, events);
      helper.rest = 1.2;
    }
  });
}

// You are as large as can be. Now the whole universe floats by, and it just fits in your mouth. Nobody bites you any more.
function findGoal(world, zoom, events) {
  const size = radiusOf(world) * 1.5;
  world.safe = SAFE;
  if (!world.goal) {
    world.goal = { x: world.x + world.faces * 10 / zoom, y: world.y, size };
    events.push({ type: 'last' });
  }
  const { goal } = world, right = goal.x - world.x, down = goal.y - world.y, gap = Math.hypot(right, down);
  if (gap * zoom > 12) { goal.x = world.x + right / gap * 12 / zoom; goal.y = world.y + down / gap * 12 / zoom; }    // it never gets lost
  if (gap > size) return;
  world.over = 'won';
  events.push({ type: 'over' });
}
