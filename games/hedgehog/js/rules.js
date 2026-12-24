/*
  1560 Games Hedgehog Walk, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Hedgehog Walk, and the making of the landscape. Nothing here touches the page.

  The landscape is a list of rows, from the bottom to the top, each 9 squares wide. Places are in squares:
  x = 0 is the middle of the first column, and row 0 is where you start.
  A row is:
    kind     'grass', 'road', 'path' (bicycles), 'rail', 'water' or 'nests'
    plants   columns you cannot walk through (grass only)
    snack    column with a beetle, or null
    way, speed   which way the traffic goes (1 or -1), and squares per second
    things   what drives or floats there: { at, length, look }. `at` is the place of its left end when the clock was 0.
    loop     after how many squares the row of things repeats

  The world is:
    walk      'crossing' (one screen with nests at the top) or 'endless'
    kinds     which kinds of rows an endless walk has
    level     { traffic, creep }, see game.js
    rows, first   the landscape, and the number of its first row. Rows far below are forgotten.
    time      the clock of the traffic, in seconds
    hedgehog  { x, row, hop, hurt }. hop is null or { x, row, progress }: where it came from.
              hurt is null or { reason, time }.
    camera    the row at the bottom of the screen, with decimals
    lives     hedgehogs left, or null if that does not matter
    timeLeft  seconds, or null if there is no hurry
    nests     only in a crossing: which of the nests are taken
    stage     only in a crossing: 1, 2, 3...
    furthest, score
    over      null, or why it ended: 'traffic', 'water', 'behind' or 'time'
*/

const WIDTH = 9, VISIBLE = 13;   // squares on the screen
const HOP_TIME = .13;              // seconds
const HURT_TIME = 1.1;             // seconds before you may go on
const NESTS = [1, 3, 5, 7];        // their columns
const TOP = 12;                    // the row of the nests
const POINTS = { row: 1, snack: 5, nest: 20, stage: 50 };
const CREEP_FROM = 3;              // rows you may walk before the screen starts to move by itself
const TRAIN_WARNING = 1.3;         // seconds of flashing lights before a train comes

const WAYS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };

/* ---------- Making the landscape ----------
   Every row has its own dice, that depend only on the seed and the number of the row.
   So the Daily walk is the same for everybody, however far they get. */

function diceFor(seed, row) {
  let step = 0;
  const start = Math.floor(seededRandom(seed, row) * 2 ** 31);
  const dice = () => seededRandom(start, step++);
  dice.pick = list => list[Math.floor(dice() * list.length)];
  dice.between = (low, high) => low + dice() * (high - low);
  return dice;
}

// What drives or floats: its looks, lengths, speeds, and the gaps in between, all in squares
const TRAFFIC = {
  road:  { looks: { car: 1.5, van: 2, bus: 3 }, speed: [1.5, 3.2], gap: [2.6, 4.6] },
  path:  { looks: { bicycle: 1 }, speed: [2.4, 3.4], gap: [2.4, 5] },
  water: { looks: { trunk: 3, raft: 2.4, barge: 4 }, speed: [.8, 1.7], gap: [1.2, 2.2] }
};

function makeRow(kind, dice, traffic, way) {
  const row = { kind, plants: [], snack: null, way, speed: 0, things: [], loop: 0 };
  if (kind === 'rail') {
    row.speed = 16;
    row.loop = Math.round(dice.between(62, 90) / Math.sqrt(traffic));
    row.things = [{ at: Math.floor(dice() * row.loop), length: 11, look: 'train' }];
  } else if (TRAFFIC[kind]) {
    const { looks, speed, gap } = TRAFFIC[kind], isWater = kind === 'water';
    row.speed = dice.between(...speed) * traffic;
    let at = 0;
    while (at < 13) {
      const look = dice.pick(Object.keys(looks));
      row.things.push({ at, length: looks[look], look });
      // Harder: less room between the cars, but more water between the trunks
      at += looks[look] + dice.between(...gap) * (isWater ? 1 : Math.max(.72, 1.12 - traffic * .12));
    }
    row.loop = at;
    const start = dice() * at;                       // otherwise every row begins with a car on the left
    for (const thing of row.things) thing.at += start;
  }
  return row;
}

function makeGrass(dice, amount, isFree = () => false) {
  const row = makeRow('grass', dice, 1, 1), columns = Array.from({ length: WIDTH }, (_, i) => i).filter(column => !isFree(column));
  for (let i = 0; i < amount; i++) row.plants.push(...columns.splice(Math.floor(dice() * columns.length), 1));
  if (dice() < .3 && columns.length) row.snack = dice.pick(columns);
  return row;
}

// One screen: a bicycle path, roads, a railway, water and the nests
function makeCrossing(world) {
  const plan = ['grass', 'path', 'road', 'road', 'road', 'grass', 'rail', 'grass', 'water', 'water', 'water', 'water', 'nests'];
  const seed = world.seed + world.stage * 7919;
  world.rows = plan.map((kind, number) => {
    const dice = diceFor(seed, number);
    if (kind === 'grass') return makeGrass(dice, number === 0 ? 0 : 2);
    return makeRow(kind, dice, trafficOf(world), number % 2 ? 1 : -1);
  });
  world.first = 0;
  world.nests = NESTS.map(() => false);
}

// How busy it is: more and more as you get further, up to a limit
const trafficOf = (world, row = 0) => world.level.traffic * Math.min(1.5, world.walk === 'crossing' ? 1 + (world.stage - 1) * .09 : 1 + row / 400);

// An endless walk: groups of the same kind of row, with grass in between
function addRows(world) {
  while (world.first + world.rows.length < world.camera + VISIBLE + 4) {
    const number = world.first + world.rows.length;
    if (number < 3) { world.rows.push(makeGrass(diceFor(world.seed, number), number === 0 ? 0 : 1, column => column === 4)); continue; }
    const dice = diceFor(world.seed, number), kind = dice.pick(world.kinds), traffic = trafficOf(world, number);
    const most = { road: 4, path: 1, rail: 2, water: 4 }[kind], amount = 1 + Math.floor(dice() * Math.min(most, 1 + number / 12));
    let way = dice() < .5 ? 1 : -1;
    for (let i = 0; i < amount; i++) {
      world.rows.push(makeRow(kind, dice, traffic, way));
      // Trunks that all float the same way are hard to follow, and so are roads. So the way often changes.
      if (kind === 'water' || dice() < .6) way = -way;
    }
    world.rows.push(makeGrass(dice, 1 + Math.floor(dice() * 3)));
  }
  const forget = Math.floor(world.camera) - 3 - world.first;
  if (forget > 0) { world.rows.splice(0, forget); world.first += forget; }
}

function makeWalkWorld({ walk, kinds = ['road', 'road', 'path', 'rail', 'water', 'water'], level, lives = null, timeLeft = null, seed }) {
  const world = {
    walk, kinds, level, seed, rows: [], first: 0, time: 0, hedgehog: { x: 4, row: 0, hop: null, hurt: null }, camera: 0,
    lives, timeLeft, nests: null, stage: 1, furthest: 0, score: 0, over: null
  };
  if (walk === 'crossing') makeCrossing(world);
  else { world.camera = -2; addRows(world); }
  return world;
}

/* ---------- Where everything is ---------- */

const rowAt = (world, number) => world.rows[number - world.first];

// The things of a row that can be seen or touched now: [{ x, length, look }], where x is the left end
function thingsNow(world, row, time = world.time) {
  if (!row?.things.length) return [];
  const longest = Math.max(...row.things.map(({ length }) => length)), found = [];
  for (const { at, length, look } of row.things) {
    // Everything goes round and round: out on one side, and `loop` later back in on the other
    let x = (at + row.way * row.speed * time) % row.loop;
    if (x < 0) x += row.loop;
    for (const left of [x, x - row.loop]) if (left < WIDTH && left > -longest - 1) found.push({ x: left - .5, length, look });
  }
  return found;
}

// Seconds until the train is on the screen. 0 when it is there.
function trainComesIn(world, row) {
  const [{ at, length }] = row.things, place = (((at + row.way * row.speed * world.time) % row.loop) + row.loop) % row.loop;
  const isHere = place < WIDTH || place > row.loop - length;
  const distance = row.way === 1 ? row.loop - length - place : place - WIDTH;
  return isHere ? 0 : distance / row.speed;
}

// The hedgehog while it hops: { x, row } with decimals
function placeNow({ x, row, hop }) {
  if (!hop) return { x, row };
  return { x: hop.x + (x - hop.x) * hop.progress, row: hop.row + (row - hop.row) * hop.progress };
}

const isOn = (x, { x: left, length }, margin) => x > left - margin && x < left + length + margin;

/* ---------- Walking ---------- */

// Starts a hop. Returns false if there is something in the way.
function hop(world, way) {
  const { hedgehog } = world;
  if (world.over || hedgehog.hurt || hedgehog.hop) return false;
  const from = rowAt(world, hedgehog.row), row = hedgehog.row + WAYS[way][1], target = rowAt(world, row);
  let x = hedgehog.x + WAYS[way][0];
  if (!target || row < 0 || row < world.camera - .5) return false;
  if (target.kind === 'nests') {
    const nest = NESTS.findIndex(column => Math.abs(column - x) <= .75);
    if (nest === -1 || world.nests[nest]) return false;
    x = NESTS[nest];
  } else if (target.kind !== 'water') x = Math.round(x);      // back in line after floating
  // On the water a step to the side may end beside the trunk, but never outside the screen
  if (x < -.4 || x > WIDTH - .6 || target.plants.includes(x)) return false;
  hedgehog.hop = { x: hedgehog.x, row: hedgehog.row, progress: 0, from: from.kind };
  hedgehog.x = x;
  hedgehog.row = row;
  return true;
}

function playWalk(world, seconds) {
  if (world.over) return [];
  const events = [], { hedgehog } = world;
  world.time += seconds;
  if (world.timeLeft !== null && (world.timeLeft -= seconds) <= 0) {
    world.timeLeft = 0;
    return stop(world, 'time', events);
  }
  if (hedgehog.hurt) {
    hedgehog.hurt.time += seconds;
    if (hedgehog.hurt.time < HURT_TIME) return events;
    if (world.lives === 0) return stop(world, hedgehog.hurt.reason, events);
    goBack(world);
    return events;
  }

  // On a trunk you float along
  const row = rowAt(world, hedgehog.row), isWater = row.kind === 'water';
  if (hedgehog.hop) {
    hedgehog.hop.progress += seconds / HOP_TIME;
    if (isWater) hedgehog.x += row.way * row.speed * seconds;        // the trunk moves on while you are in the air
    if (hedgehog.hop.progress >= 1) { hedgehog.hop = null; land(world, events); }
  } else if (isWater) {
    hedgehog.x += row.way * row.speed * seconds;
    if (hedgehog.x < -.9 || hedgehog.x > WIDTH - .1) hurt(world, 'water', events);
  }
  if (world.over || hedgehog.hurt) return events;
  checkTraffic(world, events);
  if (world.walk === 'endless' && !hedgehog.hurt) moveCamera(world, seconds, events);
  return events;
}

function land(world, events) {
  const { hedgehog } = world, row = rowAt(world, hedgehog.row);
  if (row.kind === 'water' && !thingsNow(world, row).some(thing => isOn(hedgehog.x, thing, .3))) return hurt(world, 'water', events);
  if (hedgehog.row > world.furthest) {
    world.furthest = hedgehog.row;
    world.score += POINTS.row;
  }
  if (row.snack !== null && row.snack === hedgehog.x) {
    row.snack = null;
    world.score += POINTS.snack;
    events.push({ type: 'snack', x: hedgehog.x, row: hedgehog.row });
  }
  if (row.kind === 'nests') comeHome(world, events);
}

function comeHome(world, events) {
  const { hedgehog } = world;
  world.nests[NESTS.indexOf(hedgehog.x)] = true;
  world.score += POINTS.nest;
  events.push({ type: 'home', x: hedgehog.x, row: hedgehog.row });
  if (world.nests.every(Boolean)) {
    world.stage++;
    world.score += POINTS.stage;
    world.lives++;                                   // a reward: one hedgehog more
    makeCrossing(world);
    events.push({ type: 'stage' });
  }
  world.furthest = 0;
  Object.assign(hedgehog, { x: 4, row: 0, hop: null });
}

// Cars, bicycles and trains. In the first half of a hop you are still in the row you came from.
function checkTraffic(world, events) {
  const { hedgehog } = world, place = placeNow(hedgehog), number = Math.round(place.row), row = rowAt(world, number);
  if (!['road', 'path', 'rail'].includes(row?.kind)) return;
  // The hedgehog is a bit smaller than it looks, so a near miss is a miss
  if (thingsNow(world, row).some(thing => isOn(place.x, thing, .2))) {
    Object.assign(hedgehog, { x: place.x, row: number, hop: null });
    hurt(world, 'traffic', events);
  }
}

function hurt(world, reason, events) {
  world.hedgehog.hurt = { reason, time: 0 };
  if (world.lives !== null) world.lives--;
  events.push({ type: reason === 'water' ? 'splash' : 'bump', x: world.hedgehog.x, row: world.hedgehog.row });
}

// After a bump: back to the start of the crossing, or to the last grass of an endless walk
function goBack(world) {
  const { hedgehog } = world;
  hedgehog.hurt = hedgehog.hop = null;
  if (world.walk === 'crossing') { hedgehog.x = 4; hedgehog.row = 0; return; }
  let row = hedgehog.row;
  while (row > world.first && rowAt(world, row).kind !== 'grass') row--;
  const { plants } = rowAt(world, row), columns = Array.from({ length: WIDTH }, (_, i) => i).filter(column => !plants.includes(column));
  hedgehog.row = row;
  hedgehog.x = columns.sort((a, b) => Math.abs(a - 4) - Math.abs(b - 4))[0];
  world.camera = Math.min(world.camera, row - 1);
}

// The screen follows you, and also creeps on by itself. Who stays behind is out.
function moveCamera(world, seconds, events) {
  const { hedgehog, level } = world, goal = placeNow(hedgehog).row - 4;
  if (world.furthest >= CREEP_FROM && world.lives !== null) world.camera += level.creep * seconds;
  if (goal > world.camera) world.camera += (goal - world.camera) * Math.min(1, seconds * 5);
  addRows(world);
  if (hedgehog.row < world.camera - .8 && world.lives !== null) {
    world.lives = 0;
    stop(world, 'behind', events);
  }
}

function stop(world, reason, events) {
  world.over = reason;
  events.push({ type: 'over' });
  return events;
}
