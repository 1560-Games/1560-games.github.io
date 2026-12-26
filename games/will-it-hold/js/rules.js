/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: building, the test ride, and collapsing. Nothing here touches the page.
  The forces are calculated in truss.js, the places are in sites.js, and example.js designs the bridge that sets the goal.

  The world is:
    course   a name from COURSES in sites.js, or 'new' (made from the seed)
    seed, amount, made    the dice, the number of new places, and what they can be, see newPlace()
    place    { number, site }: the place itself. It is saved with the game, so a later version of makeSite() changes nothing.
    only     the one material you may use, or null
    vehicle  the vehicle for every place, or null: then the place decides
    counts   what the score is: 'cost', 'part' (cost as a part of the budgets), 'bars', 'tonnes' or null
    margin   the budget is this many times the price of the example, so it can always be met
    number   which place this is, from 0
    bars     what you built: [{ x1, y1, x2, y2, kind, use, force }]. use and force are the largest ones of the last ride.
    history  the bars before every change, for Undo
    phase    'build', 'ride', 'fall' (it broke) or 'held'
    front    how far the front axle is, in metres from the left bank
    factor   how much heavier the vehicle is than normal, for Strongest bridge
    result   what the last ride showed: { held, use, kind, isPushed, sag, loose, tonnes }
    sag      how far the road went down, in metres
    done     the score of every finished place. asked: the budgets of those. goals: how many reached the goal.
    looked   did you look at the solution of this place? helped: how many places you finished after looking
    crash    while falling: { points, links, pieces, wheels, time }
    over     null or 'finished'
*/

const SPEED = 7;                   // of the vehicle, in metres per second
const MOST_HISTORY = 60;
const FALL_SECONDS = 2.6;

function makeBridgeWorld({ course, seed, amount = 0, made = {}, only = null, vehicle = null, counts = 'cost', margin = 1.25, looked = false }) {
  return {
    course, seed, amount, made, only, vehicle, counts, margin, looked, helped: 0, place: null, number: 0, bars: [], history: [], phase: 'build', front: 0, factor: 1,
    result: null, sag: 0, done: [], asked: [], goals: 0, crash: null, over: null
  };
}

const sitesIn = ({ course, amount }) => COURSES[course]?.length ?? amount;

/* A new place from makeSite(). In a row of places each one gets another building block, in an order that the seed decides,
   and the gaps get wider on the way. */
function newPlace({ seed, number, amount, made, only }) {
  const names = Object.keys(BLOCKS).map((name, i) => [seededRandom(seed, 500 + i), name]).sort((a, b) => a[0] - b[0]).map(([, name]) => name);
  const { spans } = made, from = spans && amount > 1 ? Math.floor(number / amount * spans.length) : 0;
  return makeSite(seed + number * 7919, { ...made, ...(spans && amount > 1 && { spans: spans.slice(from, from + 2) }), ...(amount > 1 && { blocks: [names[number % names.length]] }) }, only);
}

function siteOf(world) {
  const { course, number, vehicle } = world;
  if (world.place?.number !== number) {
    const site = COURSES[course]?.[number] ?? newPlace(world);
    world.place = { number, site: vehicle ? { ...site, vehicle } : site };
  }
  return world.place.site;
}

// The example is worked out once for every place
let known = { site: null };
function exampleOf(world) {
  const site = siteOf(world), { only, counts } = world;
  if (known.site !== site || known.only !== only || known.counts !== counts) known = { site, only, counts, example: makeExample(site, only, counts === 'bars') };
  return known.example;
}

// A game from an older version can have bars that do not fit in its place any more
function dropMisfits(world) {
  if ([world.bars, ...world.history].flat().every(piece => !whyNot(world, piece))) return;
  Object.assign(world, { bars: [], history: [], result: null });
}

/* ---------- Building ---------- */

const isEnd = ({ x1, y1, x2, y2 }, x, y) => (x1 === x && y1 === y) || (x2 === x && y2 === y);
const isSameBar = (one, two) => isEnd(one, two.x1, two.y1) && isEnd(one, two.x2, two.y2);
const costNow = world => Math.ceil(costOf(siteOf(world), world.bars) / 10) * 10;
const scoreNow = world => (world.counts === 'bars' ? world.bars.length : costNow(world));
// What you may spend, or how many bars you may use. The example always stays within it.
function goalOf(world) {
  const example = exampleOf(world), { margin = 1.25 } = world;
  if (!example) return undefined;
  return world.counts === 'bars' ? Math.floor(example.bars.length * margin) : Math.ceil(example.cost * margin / 50) * 50;
}
// Shows the solution, or builds it. After that this place does not count as won.
const lookAtExample = world => { world.looked = true; };
function buildExample(world) {
  if (world.phase !== 'build') return [];
  lookAtExample(world);
  remember(world);
  world.bars = exampleOf(world).bars.map(piece => ({ ...piece }));
  return [{ type: 'build' }];
}
const isTooDear = world => { const { budget } = siteOf(world); return Boolean(budget) && costNow(world) > budget; };

// Does this joint lie on the bar, not at an end?
function liesOn({ x1, y1, x2, y2 }, x, y) {
  const part = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2);
  return part > .001 && part < .999 && Math.abs((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) < 1e-6;
}
function jointsOf(world) {
  const site = siteOf(world), keys = new Set(Object.keys(supportsOf(site)));
  for (const { x1, y1, x2, y2 } of [...roadOf(site), ...world.bars]) keys.add(keyOf(x1, y1)).add(keyOf(x2, y2));
  return [...keys].map(key => key.split(',').map(Number));
}
// Cuts a bar at every joint it passes
function cutBar(piece, joints) {
  const on = joints.filter(([x, y]) => liesOn(piece, x, y)).sort((a, b) => Math.hypot(a[0] - piece.x1, a[1] - piece.y1) - Math.hypot(b[0] - piece.x1, b[1] - piece.y1));
  const places = [[piece.x1, piece.y1], ...on, [piece.x2, piece.y2]];
  return places.slice(1).map(([x2, y2], i) => ({ x1: places[i][0], y1: places[i][1], x2, y2, kind: piece.kind }));
}

// May this bar be built? Gives null, or the reason why not: a key in texts.js
function whyNot(world, piece) {
  const site = siteOf(world), { x1, y1, x2, y2 } = piece;
  if (x1 === x2 && y1 === y2) return 'noLength';
  if (!isBuildable(site, x1, y1) || !isBuildable(site, x2, y2) || !isClear(site, piece)) return 'notHere';
  if (y1 === 0 && y2 === 0 && x1 >= 0 && x2 >= 0 && x1 <= site.span && x2 <= site.span) return 'roadThere';
  return null;
}

function remember(world) {
  world.history.push(world.bars);
  if (world.history.length > MOST_HISTORY) world.history.shift();
  world.result = null;
}

// Adds a bar. The same bar again in another material replaces it.
function addBar(world, piece) {
  if (world.phase !== 'build') return [];
  const reason = whyNot(world, piece);
  if (reason) return [{ type: 'no', reason }];
  const added = cutBar(piece, jointsOf(world));
  if (added.every(part => world.bars.some(old => isSameBar(old, part) && old.kind === part.kind))) return [];
  remember(world);
  const ends = added.flatMap(({ x1, y1, x2, y2 }) => [[x1, y1], [x2, y2]]);
  // A new joint on an older bar cuts that one too
  const old = world.bars.filter(other => !added.some(part => isSameBar(other, part))).flatMap(other => (ends.some(([x, y]) => liesOn(other, x, y)) ? cutBar(other, ends) : [other]));
  world.bars = [...old, ...added];
  return [{ type: 'build' }];
}

function removeBar(world, place) {
  if (world.phase !== 'build' || !world.bars[place]) return [];
  remember(world);
  world.bars = world.bars.filter((_, i) => i !== place);
  return [{ type: 'erase' }];
}

function undo(world) {
  if (world.phase !== 'build' || !world.history.length) return [];
  world.bars = world.history.pop();
  world.result = null;
  return [{ type: 'erase' }];
}

/* ---------- The test ride ---------- */

const vehicleOf = world => VEHICLES[siteOf(world).vehicle];
const tonnesOf = (world, factor = world.factor) => vehicleOf(world).tonnes * factor;

const structures = new WeakMap();  // so that the equations of a bridge are only worked out once
function structureOf(world) {
  const site = siteOf(world);
  let ready = structures.get(world.bars);
  if (ready?.site !== site) {
    ready = { site, structure: makeStructure([...roadOf(site), ...world.bars], supportsOf(site)) };
    structures.set(world.bars, ready);
  }
  return ready.structure;
}

// The heaviest version of the vehicle that gets over, in steps of 1 tonne
function strongestFactor(world) {
  const { tonnes } = vehicleOf(world), { span } = siteOf(world), structure = structureOf(world);
  const holds = load => envelope(structure, vehicleOf(world), span, { factor: load / tonnes, step: .4 }).worst <= 1;
  let low = 0, high = 400;
  while (high - low > 1) { const middle = Math.floor((low + high) / 2); if (holds(middle)) low = middle; else high = middle; }
  return low / tonnes;
}

function startRide(world) {
  if (world.phase !== 'build' || isTooDear(world)) return [];
  const site = siteOf(world), first = calculate(structureOf(world), []);
  Object.assign(world, { phase: 'ride', front: 0, factor: 1, sag: 0, result: null });
  world.bars.forEach(piece => { piece.use = 0; piece.force = 0; });
  // It cannot even stand up without a vehicle
  if (first.loose) {
    world.result = { held: false, loose: first.loose };
    startFall(world, null);
    return [{ type: 'crack', x: site.span / 2, y: 0 }];
  }
  const heaviest = Math.max(...first.uses), place = first.uses.indexOf(heaviest);
  if (heaviest > 1) return breakBar(world, place, first);
  if (world.counts === 'tonnes') {
    world.factor = strongestFactor(world);
    if (!world.factor) world.factor = 1 / tonnesOf(world, 1);
  }
  world.front = -1;
  return [{ type: 'start' }];
}

function playBridge(world, seconds) {
  if (world.over) return [];
  if (world.phase === 'fall') return fall(world, seconds);
  if (world.phase !== 'ride') return [];
  world.front += SPEED * seconds;
  const { span } = siteOf(world), now = calculateNow(world);
  world.sag = Math.max(world.sag, ...now.moves.map(({ down }, i) => (structureOf(world).joints[i].y === 0 ? down : 0)));
  const road = span / 2;
  world.bars.forEach((piece, i) => {
    const use = now.uses[i + road];
    if (use > (piece.use ?? 0)) { piece.use = use; piece.force = now.forces[i + road]; }
  });
  const heaviest = Math.max(...now.uses);
  if (heaviest > 1) return breakBar(world, now.uses.indexOf(heaviest), now);
  if (world.front < span * CELL + tailOf(vehicleOf(world)) + 3) return [];
  world.phase = 'held';
  const worst = world.bars.reduce((most, piece) => (piece.use > (most?.use ?? 0) ? piece : most), null);
  world.result = { held: true, use: worst?.use ?? 0, kind: worst?.kind, isPushed: worst?.force < 0, sag: world.sag, tonnes: Math.floor(tonnesOf(world) + .01) };
  return [{ type: 'held' }];
}

// The forces and moves at this moment. Also used for the drawing.
const calculateNow = world => calculate(structureOf(world), world.phase === 'ride' ? axlesAt(vehicleOf(world), world.front, world.factor) : []);

function breakBar(world, place, { forces }) {
  const { bar } = structureOf(world).members[place];
  world.result = { held: false, kind: bar.kind, isPushed: forces[place] < 0 };
  world.bars.forEach(piece => { if (piece === bar) piece.use = 1.01; });
  startFall(world, place);
  return [{ type: 'crack', x: (bar.x1 + bar.x2) / 2, y: (bar.y1 + bar.y2) / 2 }];
}

const backToBuilding = world => { Object.assign(world, { phase: 'build', front: 0, crash: null }); };

// This bridge is good enough: on to the next place
function acceptBridge(world) {
  if (world.phase !== 'held') return [];
  const goal = goalOf(world), score = world.counts === 'tonnes' ? world.result.tonnes : scoreNow(world);
  world.done.push(score);
  (world.asked ??= []).push(goal);
  if (world.looked) world.helped = (world.helped ?? 0) + 1;
  else if (world.counts !== 'tonnes' && goal && score <= goal) world.goals++;
  if (world.number + 1 === sitesIn(world)) { world.over = 'finished'; return [{ type: 'over' }]; }
  world.number++;
  Object.assign(world, { bars: [], history: [], result: null, looked: false });
  backToBuilding(world);
  return [{ type: 'next' }];
}

/* ---------- Collapsing ----------
   The calculation ends where a bar breaks. What you see after that is only for show: every joint is a small weight,
   every bar keeps two of them at the same distance, and gravity does the rest. The broken bar is gone, two halves fall. */

function startFall(world, broken) {
  const structure = structureOf(world), supports = supportsOf(siteOf(world)), axles = world.front > 0 ? axlesAt(vehicleOf(world), world.front) : [];
  const points = structure.joints.map(({ key, x, y }) => ({ x, y, oldX: x, oldY: y, isFixed: Boolean(supports[key]), weight: 1 }));
  const links = structure.members.map(({ bar, one, two, metres }) => ({ one: one.place, two: two.place, length: metres / CELL, kind: bar.kind }));
  const pieces = [];
  if (broken !== null) {
    const { one, two, kind } = links[broken], a = points[one], b = points[two], middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    for (const end of [a, b]) pieces.push({ kind, x: (end.x + middle.x) / 2, y: (end.y + middle.y) / 2, angle: Math.atan2(b.y - a.y, b.x - a.x), length: Math.hypot(b.x - a.x, b.y - a.y) / 2, right: end === a ? -.4 : .4, down: 0, spin: end === a ? -1.6 : 1.6 });
    links[broken].isBroken = true;
  }
  // The joints under the wheels are heavy
  for (const link of links) if (link.kind === 'road') for (const { x } of axles) if (x / CELL >= points[link.one].x && x / CELL < points[link.two].x) { points[link.one].weight += 3; points[link.two].weight += 3; }
  const wheels = axles.map(({ x }) => ({ x: x / CELL, y: 0, down: 0 }));
  Object.assign(world, { phase: 'fall', crash: { points, links, pieces, wheels, time: 0, splashed: false } });
}

function fall(world, seconds) {
  const { points, links, pieces, wheels } = world.crash, site = siteOf(world), floor = site.down + .75, events = [], pull = 5.5;
  world.crash.time += seconds;
  for (const point of points) {
    if (point.isFixed) continue;
    const right = (point.x - point.oldX) * .999, down = (point.y - point.oldY) * .999;
    point.oldX = point.x; point.oldY = point.y;
    point.x += right;
    point.y += down + pull * seconds ** 2;
    if (point.y > floor) { point.y = floor; point.oldX = point.x; }
  }
  for (let round = 0; round < 14; round++) for (const { one, two, length, kind, isBroken } of links) {
    if (isBroken) continue;
    const a = points[one], b = points[two], right = b.x - a.x, down = b.y - a.y, far = Math.hypot(right, down) || 1e-6;
    if (kind === 'cable' && far < length) continue;
    const lightA = a.isFixed ? 0 : 1 / a.weight, lightB = b.isFixed ? 0 : 1 / b.weight;
    if (!lightA && !lightB) continue;
    const change = (far - length) / far / (lightA + lightB);
    a.x += right * change * lightA; a.y += down * change * lightA;
    b.x -= right * change * lightB; b.y -= down * change * lightB;
  }
  for (const piece of pieces) {
    piece.down += pull * seconds;
    if (piece.y > floor) { piece.y = floor; piece.down = piece.right = piece.spin = 0; }
    piece.x += piece.right * seconds; piece.y += piece.down * seconds; piece.angle += piece.spin * seconds;
  }
  for (const wheel of wheels) {
    wheel.down += pull * seconds;
    const before = wheel.y;
    wheel.y += wheel.down * seconds;
    const under = roadUnder(points, links, wheel.x, site.span);
    if (under !== null && before <= under + .25 && wheel.y > under) { wheel.y = under; wheel.down = Math.max(0, wheel.down * .5); }
    if (wheel.y > floor) { wheel.y = floor; wheel.down = 0; }
    if (wheel.y > site.down + .3 && !world.crash.splashed) { world.crash.splashed = true; events.push({ type: 'splash', x: wheel.x, y: site.down + .4 }); }
  }
  if (world.crash.time > FALL_SECONDS) events.push({ type: 'fell' });
  return events;
}

// How high the road is at this place, or null if it is gone there
function roadUnder(points, links, x, span) {
  if (x <= 0 || x >= span) return 0;
  for (const { one, two, kind, isBroken } of links) {
    const a = points[one], b = points[two];
    if (kind !== 'road' || isBroken || x < a.x || x > b.x || b.x - a.x < .05) continue;
    return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x);
  }
  return null;
}
