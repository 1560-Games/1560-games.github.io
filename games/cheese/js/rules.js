/*
  1560 Games Runaway Cheese, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: how the cheese rolls, hops and lies flat, and what is on the path. Plays the game in small
  steps, and never touches the page.

  Places are counted in lanes. The path has three: -1 is left, 0 the middle and 1 right. `z` is how far
  something is down the hill, one is about a metre. `y` is how high, the path is 0. Time is in seconds.

  The path is made of rows. A row has one thing per lane:
    null     nothing
    'low'    a hurdle: hop over it
    'high'   a washing line: lie flat and slide under it
    'full'   a haystack or a cow: go around it
  One lane of every row, `way`, is always possible, and never more than one lane away from the one before.
*/

const LANES = [-1, 0, 1];
const SIDEWAYS = 7;                // lanes per second
const HOP = .62, HOP_HIGH = 1.25;  // seconds in the air, and how high
const FLAT = .62;                  // seconds that the cheese lies flat
const DIVE = 7;                    // lanes per second down, when you swipe down in the air
const EARLY = .2;                  // a swipe this long before landing still counts
const REACH = .3;                  // so near is a bump, along the path
const CLEARS = .42;                // hop at least this high to get over a hurdle

const BUMPED = .5, GET_GOING = 1.1;   // the part of your speed that is left after a bump, and seconds to get it back
const SAFE = .9;                   // seconds after a bump in which nothing can happen
const GRAPE_POINTS = 5;
const WAX_EVERY = 260;             // metres between two pots of wax, more or less
const SPRINT = 1000;               // metres
const FIRST = 24;                  // where the first row stands
const AHEAD = 75, BEHIND = 6;      // how much of the path is there

// speed: { start, most, per }   metres per second, and how many metres it takes to get halfway to the most
// gap: { start, least }         seconds between two rows, at the start and in the end
// rows: from which distance rows get two and three things
function makeCheeseWorld({ rule, speed, gap, mice, busy, seed }) {
  const world = {
    rule, speed, gap, mice, busy, seed, dice: 0, time: 0,
    lane: 0, x: 0, y: 0, z: 0, hop: null, flat: 0, isDiving: false, next: null,   // the cheese
    slow: 1, safe: 0, chase: 0,    // slow: 1 is full speed. chase: seconds that the mice are still right behind you
    waxed: false, bumps: 0, grapes: 0, score: 0, far: 0,
    rows: [], items: [], way: 0, made: FIRST, nextWax: WAX_EVERY * .6, over: null
  };
  addRows(world);
  return world;
}

const throwDice = world => seededRandom(world.seed, world.dice++);

// How fast the cheese rolls at a place when nothing is wrong. It only depends on the place, so that
// the path does not depend on how you play, and the Daily game is the same for everybody.
const speedAt = (world, z) => world.speed.start + (world.speed.most - world.speed.start) * z / (z + world.speed.per);
const gapAt = (world, z) => world.gap.least + (world.gap.start - world.gap.least) / (1 + z / 700);

/* ---------- The path ---------- */

function addRows(world) {
  while (world.made < world.z + AHEAD) {
    const z = world.made, before = world.way, dice = throwDice(world);
    const ways = LANES.filter(lane => Math.abs(lane - before) <= 1);
    world.way = ways[Math.floor(throwDice(world) * ways.length)];

    // How many lanes have something: one at first, later two or three
    const busy = Math.min(1, z / world.busy), amount = dice < .55 - busy * .4 ? 1 : dice < .95 - busy * .35 ? 2 : 3;
    const others = LANES.filter(lane => lane !== world.way);
    if (throwDice(world) < .5) others.reverse();
    const kinds = { [-1]: null, 0: null, 1: null };
    for (const lane of others.slice(0, amount)) {
      const kind = throwDice(world);
      kinds[lane] = kind < .5 ? 'full' : kind < .75 ? 'low' : 'high';
    }
    if (amount === 3) kinds[world.way] = throwDice(world) < .5 ? 'low' : 'high';
    // Now and then a hurdle or a washing line over the whole path
    if (throwDice(world) < .08 + busy * .08) for (const lane of LANES) kinds[lane] = kinds[world.way] ?? (dice < .5 ? 'low' : 'high');
    world.rows.push({ z, things: LANES.map(lane => kinds[lane]), look: Math.floor(throwDice(world) * 1000), gone: [] });

    const step = gapAt(world, z) * speedAt(world, z);
    addItems(world, z, step, kinds[world.way]);
    world.made = z + step;
  }
  world.rows = world.rows.filter(({ z }) => z > world.z - BEHIND);
  world.items = world.items.filter(({ z }) => z > world.z - BEHIND);
}

// Grapes show a way that works: they lie in the lane you need, and in a bow over a hurdle
function addItems(world, z, step, kind) {
  if (z > world.nextWax) {
    world.nextWax = z + WAX_EVERY * (.7 + throwDice(world) * .6);
    world.items.push({ type: 'wax', lane: world.way, y: .35, z: z + step / 2 });
    return;
  }
  if (throwDice(world) < .3) return;
  if (kind === 'low') {
    const long = HOP * speedAt(world, z);
    for (const part of [-.3, 0, .3]) world.items.push({ type: 'grape', lane: world.way, y: .3 + HOP_HIGH * (1 - (part * 2) ** 2), z: z + part * long });
  } else if (kind === 'high') world.items.push({ type: 'grape', lane: world.way, y: .15, z });
  else for (const part of [0, 1, 2]) world.items.push({ type: 'grape', lane: world.way, y: .35, z: z + part * 1.5 });
}

/* ---------- Steering ---------- */

// Returns 'side', 'hop', 'flat', or null if nothing happens
function steerCheese(world, way) {
  if (world.over) return null;
  if (world.rule === 'mirror') way = { left: 'right', right: 'left' }[way] ?? way;
  if (way === 'left' || way === 'right') {
    const lane = world.lane + (way === 'left' ? -1 : 1);
    if (Math.abs(lane) > 1) return null;
    world.lane = lane;
    return 'side';
  }
  if (way === 'up') {
    if (world.hop !== null) { world.next = { way, left: EARLY }; return null; }
    world.hop = world.flat = 0;
    return 'hop';
  }
  if (world.hop !== null) { world.isDiving = true; world.next = { way, left: 1 }; return 'dive'; }
  world.flat = FLAT;
  return 'flat';
}

/* ---------- One step ---------- */

const speedOf = world => speedAt(world, world.z) * world.slow;

// Returns what happened, as a list: { type, lane, y, z }
function playCheese(world, seconds) {
  if (world.over) return [];
  const events = [];
  world.time += seconds;
  world.z += speedOf(world) * seconds;
  world.slow = Math.min(1, world.slow + (1 - BUMPED) / GET_GOING * seconds);
  world.safe = Math.max(0, world.safe - seconds);
  world.flat = Math.max(0, world.flat - seconds);
  world.chase = Math.max(0, world.chase - seconds);
  const aside = world.lane - world.x;
  world.x += Math.sign(aside) * Math.min(Math.abs(aside), SIDEWAYS * seconds);
  moveUp(world, seconds, events);
  takeItems(world, events);
  meetRows(world, events);

  const far = Math.floor(world.z);
  world.score += far - world.far;
  world.far = far;
  if (world.rule === 'sprint' && world.z >= SPRINT && !world.over) {
    world.over = 'finish';
    events.push({ type: 'finish' }, { type: 'over' });
  }
  addRows(world);
  return events;
}

function moveUp(world, seconds, events) {
  if (world.next && (world.next.left -= seconds) <= 0) world.next = null;
  if (world.hop === null) return;
  world.hop += seconds;
  const part = world.hop / HOP;
  if (world.isDiving) world.y -= DIVE * seconds;
  else world.y = HOP_HIGH * (1 - (part * 2 - 1) ** 2);
  if (world.y > 0 && (world.isDiving || part < 1)) return;
  Object.assign(world, { y: 0, hop: null, isDiving: false });
  events.push({ type: 'land', lane: world.x, y: 0, z: world.z });
  const { next } = world;
  world.next = null;
  if (next) events.push({ type: steerCheese(world, next.way) });
}

function takeItems(world, events) {
  world.items = world.items.filter(({ type, lane, y, z }) => {
    if (Math.abs(z - world.z) > .7 || Math.abs(lane - world.x) > .5 || Math.abs(y - world.y - .3) > .75) return true;
    if (type === 'grape') { world.grapes++; world.score += GRAPE_POINTS; }
    else world.waxed = true;
    events.push({ type, lane, y, z });
    return false;
  });
}

// Does the thing in this lane touch the cheese?
function touches(world, thing, lane) {
  if (!thing || Math.abs(lane - world.x) > .62) return false;
  return thing === 'full' || (thing === 'low' ? world.y < CLEARS : !world.flat);
}

function meetRows(world, events) {
  for (const row of world.rows) {
    if (Math.abs(row.z - world.z) > REACH || world.safe) continue;
    const i = row.things.findIndex((thing, at) => touches(world, thing, LANES[at]));
    if (i === -1) continue;
    const at = { lane: LANES[i], y: .5, z: row.z, thing: row.things[i], look: row.look };
    row.gone.push(i);              // it tumbles away, only the picture needs to know what it was
    row.things[i] = null;
    if (world.waxed) {
      world.waxed = false;
      world.safe = SAFE / 2;
      events.push({ type: 'peel', ...at });
      continue;
    }
    world.bumps++;
    world.slow = BUMPED;
    world.safe = SAFE;
    events.push({ type: 'bump', ...at });
    if (world.rule === 'sprint') continue;
    if (world.chase) {
      world.over = 'mice';
      events.push({ type: 'caught' }, { type: 'over' });
      return;
    }
    world.chase = world.mice;
  }
}
