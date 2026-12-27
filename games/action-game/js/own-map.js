/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  own-map.js: maps that players make. It never touches the page, so the tests can use it.

  A map file is simpler than the maps in map.js. It is one list of things, each with a place:
    { game: 'loose-ends', version: 1, name, width, height, look, streetName, things: [{ kind, x, y, ... }] }
  buildMap() works out the rest: which street somebody is in, who belongs together, how strong they are, and which side
  a gunman steps to. Sizes are in metres. x goes from left to right, y from the top to the safe house at the bottom.
*/

const MAP_GAME = 'loose-ends';
const MAP_WIDTH = { least: 14, most: 40 }, MAP_HEIGHT = { least: 30, most: 100 }, MOST_THINGS = 500, MOST_STREETS = 8;
const SAFE_HEIGHT = 5.5;                       // the safe house: nothing can stand there

// Everything you can put on a map.
//   w, h      a block: x and y are its top left corner. Without them x and y are the middle.
//   grows     you can change its size
//   page      somebody to beat: what they teach the hero, unless the map says something else
//   A border goes across the whole street, and starts the next one above it. `look` is one of those in LOOKS.
const THINGS = {
  wall: { w: 5, h: 2.5, grows: true }, water: { w: 3, h: 2, grows: true },
  car: { w: 1.9, h: 4.1 }, tree: { w: 1.3, h: 1.3 }, crate: { w: 1.6, h: 1 }, pillar: { w: .9, h: 1 },
  chest: { w: 1.2, h: .8 }, post: {},
  runner: { page: 'health' }, gunman: { page: 'damage' }, turret: { page: 'damage' }, stash: { page: 'recovery' }, barrel: {}, collector: {},
  border: {}
};
const STREET_LOOKS = ['gateStreet', 'marketStreet', 'churchStreet', 'towerSquare', 'quayStreet', 'parkStreet'];
const STREET_NEEDS = [10, 20, 42, 75];         // the advised strength, for each row of STRENGTHS in rules.js
const CARS_IN_COLOUR = 3;
const TOGETHER = 4.5;                          // enemies this close to each other are one group

const isEnemy = ({ kind }) => Object.hasOwn(ENEMIES, kind);

/* ---------- From a map file to a map for the game ---------- */

// A district that the game made says itself where its streets are, and where the hero starts: `plan` is { streets, start }.
function buildMap(file, plan = {}) {
  const { width, height, things } = file, all = kind => things.filter(thing => thing.kind === kind);
  const only = (...kinds) => things.filter(({ kind }) => kinds.includes(kind)).map(({ kind, x, y, w, h, colour }) => ({ kind, x, y, w: w ?? THINGS[kind].w, h: h ?? THINGS[kind].h, colour }));
  const safeFrom = height - SAFE_HEIGHT, walls = only('wall'), low = only('car', 'tree', 'crate', 'pillar'), water = only('water');

  // From the safe house up. The first street gets its look and name from the map itself, the others from their border.
  const borders = all('border').sort((a, b) => b.y - a.y), rows = plan.streets ?? [{ look: file.look, name: file.streetName }, ...borders];
  const { streets } = withAreas({ width, safeFrom, streets: rows.map(({ look, name, title, area, isAcross }, number) => {
    // Every street is one row of STRENGTHS further. With more than four streets some of them share a row.
    const strength = rows.length <= 4 ? number : Math.round(number * 3 / (rows.length - 1));
    return { name: look, label: name, title, area, isAcross, top: area?.y ?? borders[number]?.y ?? 0, needs: STREET_NEEDS[strength], strength };
  }) });
  const streetOfThing = thing => Math.max(0, streetAt({ streets }, thing));

  // The first chest has the knife: the lowest one in the first street that has a chest
  const chests = all('chest').map(({ x, y }, number) => ({ id: 'chest' + number, x, y, w: THINGS.chest.w, h: THINGS.chest.h }));
  const [first] = [...chests].sort((a, b) => streetOfThing(a) - streetOfThing(b) || b.y - a.y);
  if (first) first.gives = 'knife';

  const blocks = [...walls, ...low, ...water, ...chests], isFree = (x, y) => x > .5 && x < width - .5 && !blocks.some(block => isInside({ x, y }, block, .4));
  const enemies = things.filter(isEnemy).map(({ kind, x, y, page, from, crate }) => {
    const enemy = { kind, x, y, page: kind === 'barrel' ? undefined : kind === 'collector' ? 'health' : page ?? THINGS[kind].page, from };
    if (kind !== 'gunman') return enemy;
    // On a house: then there is a balcony
    const perch = walls.findIndex(wall => isInside(enemy, wall));
    if (perch !== -1) return { ...enemy, perch, y: walls[perch].y + walls[perch].h - .7 };
    if (crate === false) return enemy;
    return { ...enemy, cover: [x < width / 2 ? 1 : -1, x < width / 2 ? -1 : 1].find(side => isFree(x + side * PEEK, y)) };
  });

  // Who stands together fights together. Boxes and barrels, and everybody on a balcony, are on their own.
  const groups = [], isAlone = enemy => enemy.kind === 'collector' || enemy.perch !== undefined;
  const add = (members, once) => {
    const street = streetOfThing(members[0]);
    groups.push({ street, strength: streets[street].strength, ...(once && { once }), enemies: members });
  };
  const left = enemies.filter(enemy => !isAlone(enemy) && !isExtra(enemy));
  while (left.length) {
    const members = [left.shift()];
    for (const member of members) {                          // this list grows while the loop goes through it
      for (let other = left.length - 1; other >= 0; other--) {
        if (distance(member, left[other]) <= TOGETHER && streetOfThing(member) === streetOfThing(left[other])) members.push(...left.splice(other, 1));
      }
    }
    add(members);
  }
  for (const enemy of enemies.filter(isExtra)) add([enemy]);
  for (const enemy of enemies.filter(({ perch }) => perch !== undefined)) add([enemy], true);
  for (const enemy of enemies.filter(({ kind }) => kind === 'collector')) add([enemy], true);    // the boss is always the last one

  return {
    version: fingerprint(JSON.stringify(things)), width, height, start: plan.start ?? { x: width / 2, y: height - 2.5 }, safeFrom,
    walls, low, water, posts: all('post').map(({ x, y }) => ({ x, y })), chests, drains: [], puddles: [], streets, groups
  };
}

// A number that changes when the text changes, so that a saved game knows that its map is different now
const fingerprint = text => [...text].reduce((sum, letter) => (Math.imul(sum, 31) + letter.charCodeAt(0)) | 0, 7);

/* ---------- What still has to change before you can play ----------
   Returns a list of { problem, thing }. problem is the key of a text in texts.js. */

function checkMap(file) {
  const { things } = file, bosses = things.filter(({ kind }) => kind === 'collector'), borders = things.filter(({ kind }) => kind === 'border');
  const problems = [];
  if (!borders.length) problems.push({ problem: 'noBorder' });
  if (!bosses.length) return [...problems, { problem: 'noBoss' }];
  if (borders.some(({ y }) => bosses[0].y >= y)) problems.push({ problem: 'bossTooLow', thing: bosses[0] });

  // Walk from the safe house to everywhere. Who is only behind water can be reached when there are posts for the wire.
  const world = makeWorld(buildMap(file), { level: 'expert' }), dry = makeRoutes(world, world.map.start);
  Object.assign(world, { open: undefined, blocked: world.solid });
  const wet = makeRoutes(world, world.map.start);
  const isReached = (thing, routes) => stepsTo(routes, thing) < Infinity;
  const isOnWall = thing => world.map.walls.some(wall => isInside(thing, wall));
  for (const thing of things.filter(thing => isEnemy(thing) && !ENEMIES[thing.kind].isExtra)) {
    if (thing.kind === 'gunman' && isOnWall(thing)) continue;
    if (!isOnWall(thing) && (isReached(thing, dry) || (world.map.posts.length && isReached(thing, wet)))) continue;
    problems.push({ problem: 'notReached', thing });
  }
  return problems;
}

/* ---------- Reading and writing ---------- */

// One thing on each line, so that people can read it and change it too
function writeMap({ things, ...rest }) {
  const head = Object.entries({ game: MAP_GAME, version: 1, ...rest }).filter(([, value]) => value !== undefined).map(([name, value]) => `  ${JSON.stringify(name)}: ${JSON.stringify(value)},`);
  return ['{', ...head, '  "things": [', things.map(thing => '    ' + JSON.stringify(thing)).join(',\n'), '  ]', '}'].join('\n');
}

// A map can come from anywhere, so only what is known gets through, with numbers that fit. Returns null when it is not a map.
function readMap(text) {
  let data = null;
  try { data = typeof text === 'string' ? JSON.parse(text) : text; } catch { /* not a map */ }
  if (data?.game !== MAP_GAME || !Array.isArray(data.things) || ![data.width, data.height].every(Number.isFinite)) return null;
  const words = value => (typeof value === 'string' && value.trim() ? value.trim().slice(0, 24) : undefined), lookOf = value => (STREET_LOOKS.includes(value) ? value : STREET_LOOKS[0]);
  const file = {
    name: words(data.name), width: Math.round(between(MAP_WIDTH.least, data.width, MAP_WIDTH.most)), height: Math.round(between(MAP_HEIGHT.least, data.height, MAP_HEIGHT.most)),
    look: lookOf(data.look), streetName: words(data.streetName), things: []
  };
  for (const thing of data.things.slice(0, MOST_THINGS)) {
    if (!thing || !Object.hasOwn(THINGS, thing.kind) || !Number.isFinite(thing.y) || (thing.kind !== 'border' && !Number.isFinite(thing.x))) continue;
    const { kind } = thing, clean = { kind, x: thing.x, y: thing.y };
    if (THINGS[kind].grows) for (const side of ['w', 'h']) clean[side] = Number.isFinite(thing[side]) ? thing[side] : THINGS[kind][side];
    if (kind === 'car') clean.colour = Number.isInteger(thing.colour) ? between(0, thing.colour, CARS_IN_COLOUR - 1) : 0;
    if (kind === 'border') { clean.look = lookOf(thing.look); clean.name = words(thing.name); }
    if (THINGS[kind].page) {
      if (Object.hasOwn(PAGES, thing.page)) clean.page = thing.page;
      if (Object.hasOwn(LEVELS, thing.from)) clean.from = thing.from;
    }
    if (kind === 'gunman' && thing.crate === false) clean.crate = false;
    if (canAdd(file, kind)) file.things.push(fitThing(file, clean));
  }
  return file;
}

// There is one boss, and not too many streets
function canAdd({ things }, kind) {
  const count = things.filter(thing => thing.kind === kind).length;
  return things.length < MOST_THINGS && !(kind === 'collector' && count) && !(kind === 'border' && count >= MOST_STREETS - 1);
}

// Moves a thing until it is completely on the map, and above the safe house
function fitThing({ width, height }, thing) {
  const { kind } = thing, end = height - SAFE_HEIGHT, round = value => Math.round(value * 100) / 100;
  if (kind === 'border') { delete thing.x; thing.y = round(between(4, thing.y, end - 3)); return thing; }
  if (THINGS[kind].grows) { thing.w = round(between(1, thing.w, width)); thing.h = round(between(1, thing.h, 20)); }
  const w = thing.w ?? THINGS[kind].w, h = thing.h ?? THINGS[kind].h, room = kind === 'collector' ? 1 : .5;
  thing.x = round(w ? between(0, thing.x, width - w) : between(room, thing.x, width - room));
  thing.y = round(w ? between(0, thing.y, end - h) : between(room, thing.y, end - room));
  return thing;
}

/* ---------- Maps to begin with ---------- */

function emptyMap() {
  const width = 20, height = 50, end = height - SAFE_HEIGHT;
  return readMap({
    game: MAP_GAME, width, height, look: 'gateStreet', things: [
      { kind: 'wall', x: 0, y: end - 1, w: 7, h: 1 }, { kind: 'wall', x: 13, y: end - 1, w: 7, h: 1 },
      { kind: 'border', y: 28, look: 'marketStreet' }, { kind: 'border', y: 13, look: 'towerSquare' },
      { kind: 'wall', x: 0, y: 34, w: 5, h: 2.5 }, { kind: 'wall', x: 14, y: 20, w: 6, h: 2.5 }, { kind: 'tree', x: 6, y: 8 }, { kind: 'tree', x: 13, y: 8 },
      { kind: 'chest', x: 1, y: 32.5 },
      { kind: 'runner', x: 9, y: 37 }, { kind: 'runner', x: 11.5, y: 36, page: 'speed' },
      { kind: 'runner', x: 16, y: 31, page: 'damage' }, { kind: 'runner', x: 14, y: 32, page: 'recovery' }, { kind: 'barrel', x: 13, y: 30 },
      { kind: 'runner', x: 5, y: 31 }, { kind: 'runner', x: 7, y: 30, page: 'damage' },
      { kind: 'gunman', x: 12, y: 24 }, { kind: 'runner', x: 9, y: 23 }, { kind: 'runner', x: 4, y: 17, page: 'damage' }, { kind: 'runner', x: 6, y: 16, page: 'recovery' },
      { kind: 'collector', x: 10, y: 5 }
    ]
  });
}

// Old town as a map file, to change it instead of starting with nothing
function fileOfMap(map) {
  const blocks = (list, kind) => list.map(({ x, y, w, h, colour, kind: own }) => ({ kind: kind ?? own, x, y, w, h, colour }));
  return readMap({
    game: MAP_GAME, width: map.width, height: map.height, look: map.streets[0].name, things: [
      ...blocks(map.walls, 'wall'), ...blocks(map.water, 'water'), ...blocks(map.low), ...blocks(map.chests, 'chest'), ...map.posts.map(({ x, y }) => ({ kind: 'post', x, y })),
      ...map.streets.slice(1).map(({ name }, number) => ({ kind: 'border', y: map.streets[number].top, look: name })),
      ...map.groups.flatMap(({ enemies }) => enemies).map(({ kind, x, y, page, from }) => ({ kind, x, y, page, from }))
    ]
  });
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') Object.assign(module.exports, { buildMap, checkMap, readMap, writeMap, emptyMap, fileOfMap });
