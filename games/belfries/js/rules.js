/*
  1560 Games Belfries and Bastions, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: towers, roads and soldiers. Plays the game in small steps and never touches the page.
  The computer players are in computer.js, the maps in maps.js.

  A world has:
    towers    { x, y, kind, owner, count, clock, spare, since }. owner is the number of a player, or NOBODY.
              since: when it last changed colour, if it ever did
    ponds     { x, y, size }: no road can cross them
    roads     { from, to, clock, age }: from and to are places in the list of towers
    walkers   { from, to, owner, power, way }: soldiers on a road. way: how far they have come
    players   one per colour: { brain, clock }. brain is null for a person, else a line of BRAINS in computer.js
    rule      'plain', 'apart' (roads never cross), 'single' (one road per tower) or 'hidden' (numbers you cannot see)
    calm      seconds since a tower last changed colour, see stormOf()
    over      null, or the number of the player who won. In a game with three rivals it also ends when you are out.
*/

const WIDE = 100, HIGH = 140;        // the size of the board
const NOBODY = -1;
const TICK = 1 / 30;                 // seconds. The rules go in these steps
const WALK = 11;                     // how far a soldier gets in a second
const GROW = 1;                      // seconds until a tower without a road has one soldier more
const SEND = .8;                     // seconds between two soldiers on a road
const SECOND_ROAD = 10, THIRD_ROAD = 30;       // from how many soldiers a tower may have two or three roads
const TOWER_SIZE = 5;                // a road cannot pass closer than this to another tower
const MOST_SPARE = 20;
const CALM = 30, STORM = 10;         // seconds without a tower taken before a storm begins, and until it grows stronger
const HOLD = 10;                     // a tower that goes back and forth faster than this does not end a storm

// grow and send: times the numbers above, so less is faster. power: what one soldier counts for.
// most: how many fit in. range and shoot: how far the bowmen reach, and the seconds between two arrows.
const KINDS = {
  belfry: { grow: 1, send: 1, power: 1, most: 60 },
  mill:   { grow: .6, send: .7, power: 1, most: 40 },
  smithy: { grow: 1, send: 1.5, power: 2, most: 60 },
  bowmen: { grow: 1.2, send: 1.2, power: 1, most: 60, range: 25, shoot: 1.1 }
};

function makeBelfryWorld({ towers, ponds = [], brains, rule = 'plain', seed = 1 }) {
  return {
    towers: towers.map(tower => ({ kind: 'belfry', owner: NOBODY, count: 5, clock: 0, spare: 0, ...tower })),
    ponds, rule, seed, step: 0, time: 0, left: 0, calm: 0, over: null, taken: 0,
    roads: [], walkers: [], arrows: [],
    players: brains.map(brain => ({ brain, clock: 0 }))
  };
}

/* ---------- Places ---------- */

const between = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// How far point p is from the straight line between a and b
function offLine(p, a, b) {
  const length = between(a, b) || 1;
  const part = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / length ** 2));
  return Math.hypot(a.x + part * (b.x - a.x) - p.x, a.y + part * (b.y - a.y) - p.y);
}

// Do the lines a-b and c-d cross?
function crosses(a, b, c, d) {
  const side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
}

const placeOnRoad = ({ towers }, { from, to, way }) => {
  const a = towers[from], b = towers[to], part = Math.min(1, way / between(a, b));
  return { x: a.x + part * (b.x - a.x), y: a.y + part * (b.y - a.y) };
};

/* ---------- Roads ---------- */

const roadsFrom = (world, from) => world.roads.filter(road => road.from === from);
const findRoad = (world, from, to) => world.roads.find(road => road.from === from && road.to === to);

function roadsAllowed({ rule }, { count }) {
  if (rule === 'single') return 1;
  return count >= THIRD_ROAD ? 3 : count >= SECOND_ROAD ? 2 : 1;
}

// Why there can be no road here: 'pond', 'tower', 'cross' or 'same'. null when there can be one.
function whyNoRoad(world, from, to) {
  const { towers, ponds, roads, rule } = world, a = towers[from], b = towers[to];
  if (from === to || findRoad(world, from, to)) return 'same';
  if (ponds.some(pond => offLine(pond, a, b) < pond.size)) return 'pond';
  if (towers.some((tower, i) => i !== from && i !== to && offLine(tower, a, b) < TOWER_SIZE)) return 'tower';
  if (rule === 'apart' && roads.some(road => ![road.from, road.to].some(end => end === from || end === to)
    && crosses(a, b, towers[road.from], towers[road.to]))) return 'cross';
  return null;
}

// Makes a road. If the tower has no road left to give, its oldest road makes place.
function makeRoad(world, from, to) {
  if (whyNoRoad(world, from, to)) return false;
  // Two roads of your own against each other would only waste soldiers
  if (world.towers[to].owner === world.towers[from].owner && findRoad(world, to, from)) cutRoad(world, to, from);
  const own = roadsFrom(world, from), allowed = roadsAllowed(world, world.towers[from]);
  for (const road of own.slice(0, Math.max(0, own.length + 1 - allowed))) cutRoad(world, from, road.to);
  world.roads.push({ from, to, clock: 0, age: 0 });
  return true;
}

// Soldiers who are already walking go on to where they were going
function cutRoad(world, from, to) {
  world.roads = world.roads.filter(road => road.from !== from || road.to !== to);
}

/* ---------- The storm ----------
   With full towers and equal roads everywhere, nothing would ever change again. So when no tower has been taken
   for a while, two colours on the same road no longer stop each other, and soldiers who reach an enemy tower count
   for more: first double, then three times and so on. Helpers in their own tower still count once.
   As soon as a tower is really taken, the storm is over. */

// What a soldier who attacks a tower counts for: 1 is no storm
const stormOf = ({ calm = 0 }) => (calm < CALM ? 1 : 2 + Math.floor((calm - CALM) / STORM));

/* ---------- One step ---------- */

const isIn = ({ towers }, player) => towers.some(({ owner }) => owner === player);

// Plays `seconds` and returns what happened, as a list of events.
function playBelfries(world, seconds) {
  const events = [];
  world.left += seconds;
  while (world.left >= TICK && world.over === null) {
    world.left -= TICK;
    world.time += TICK;
    const before = stormOf(world);
    world.calm = (world.calm ?? 0) + TICK;                    // a game saved before there were storms has no calm
    if (before === 1 && stormOf(world) > 1) events.push({ type: 'storm' });
    growAndSend(world);
    walk(world);
    fight(world);
    arrive(world, events);
    shoot(world, events);
    world.players.forEach((player, i) => {
      if (!player.brain || !isIn(world, i)) return;
      player.clock += TICK;
      if (player.clock < BRAINS[player.brain].pace) return;
      player.clock = 0;
      think(world, i);                                        // see computer.js
    });
    checkEnd(world, events);
  }
  return events;
}

function growAndSend(world) {
  const busy = new Set(world.roads.map(({ from }) => from));
  world.towers.forEach((tower, i) => {
    if (tower.owner === NOBODY) return;
    const { grow, most } = KINDS[tower.kind];
    if (busy.has(i)) { tower.clock = 0; return; }             // its soldiers leave, so it does not grow
    tower.spare = 0;
    tower.clock += TICK;
    if (tower.clock < GROW * grow) return;
    tower.clock = 0;
    tower.count = Math.min(most, tower.count + 1);
  });
  for (const road of world.roads) {
    const tower = world.towers[road.from], { send, power } = KINDS[tower.kind];
    road.age += TICK;
    road.clock += tower.spare > 0 ? TICK * 2 : TICK;          // a full tower passes on who comes in, so it sends faster
    if (road.clock < SEND * send) continue;
    road.clock = 0;
    tower.spare = Math.max(0, tower.spare - power / 2);
    world.walkers.push({ from: road.from, to: road.to, owner: tower.owner, power, way: 0 });
  }
}

function walk(world) {
  for (const walker of world.walkers) walker.way += WALK * TICK;
}

// Soldiers of two colours who meet on the same road. In a storm they pass without seeing each other.
function fight(world) {
  if (stormOf(world) > 1) return;
  const lanes = new Map();
  for (const walker of world.walkers) {
    const name = walker.from * 100 + walker.to;
    if (!lanes.has(name)) lanes.set(name, []);
    lanes.get(name).push(walker);
  }
  for (const [name, there] of lanes) {
    const from = Math.floor(name / 100), to = name % 100, back = from < to && lanes.get(to * 100 + from);
    if (!back) continue;
    const length = between(world.towers[from], world.towers[to]);
    for (const a of there) {
      for (const b of back) {
        if (a.power <= 0) break;
        if (b.power <= 0 || a.owner === b.owner || a.way + b.way < length) continue;
        const lost = Math.min(a.power, b.power);
        a.power -= lost;
        b.power -= lost;
      }
    }
  }
  world.walkers = world.walkers.filter(({ power }) => power > 0);
}

function arrive(world, events) {
  world.walkers = world.walkers.filter(walker => {
    const tower = world.towers[walker.to];
    if (walker.way < between(world.towers[walker.from], tower)) return true;
    if (walker.owner === tower.owner) {
      const { most } = KINDS[tower.kind], room = Math.min(walker.power, most - tower.count);
      tower.count += room;
      tower.spare = Math.min(MOST_SPARE, tower.spare + walker.power - room);
      return false;
    }
    tower.count -= walker.power * stormOf(world);
    if (tower.count >= 0) return false;
    if (world.time - (tower.since ?? -HOLD) >= HOLD) world.calm = 0;
    tower.since = world.time;
    const before = tower.owner;
    Object.assign(tower, { owner: walker.owner, count: Math.min(walker.power, -tower.count), clock: 0, spare: 0 });
    world.roads = world.roads.filter(({ from }) => from !== walker.to);
    if (walker.owner === 0) world.taken++;
    events.push({ type: 'taken', x: tower.x, y: tower.y, owner: walker.owner, before });
    return false;
  });
}

// Bowmen hit the closest enemy on a road near their tower
function shoot(world, events) {
  world.arrows = world.arrows.filter(arrow => (arrow.age += TICK) < .2);         // only for the drawing
  for (const tower of world.towers) {
    const { range, shoot: pause } = KINDS[tower.kind];
    if (!range || tower.owner === NOBODY) continue;
    tower.aim = (tower.aim ?? 0) + TICK;
    if (tower.aim < pause) continue;
    let target = null, closest = range;
    for (const walker of world.walkers) {
      if (walker.owner === tower.owner) continue;
      const place = placeOnRoad(world, walker), far = between(place, tower);
      if (far < closest) { closest = far; target = { walker, place }; }
    }
    if (!target) continue;
    tower.aim = 0;
    target.walker.power -= 1;
    world.arrows.push({ x: tower.x, y: tower.y - 5, toX: target.place.x, toY: target.place.y, age: 0 });
    events.push({ type: 'arrow' });
  }
  world.walkers = world.walkers.filter(({ power }) => power > 0);
}

function checkEnd(world, events) {
  // Who has no tower left is out, together with the soldiers still on the road
  world.walkers = world.walkers.filter(({ owner }) => isIn(world, owner));
  const alive = world.players.map((_, i) => i).filter(i => isIn(world, i));
  const isAlone = world.players.filter(({ brain }) => !brain).length === 1;
  if (alive.length > 1 && (!isAlone || alive.includes(0))) return;
  world.over = alive.length === 1 ? alive[0] : alive.find(i => i !== 0);
  events.push({ type: world.over === 0 || !isAlone ? 'won' : 'lost' }, { type: 'over' });
}
