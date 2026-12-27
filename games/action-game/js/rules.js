/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the fight. Walking, the wire, moves and weapons, bullets, what the enemies do, and auto-fight.
  It never touches the page, so the tests can play without a screen.

  The street with everybody in it is one object, `world`, made by makeWorld(). screen.js calls
  step(world, input) sixty times a second. Every step moves everything a little bit. What
  happened goes into world.events, so that the screen can show it and the sound can play it.
  Distances are in metres, times in seconds.
*/

const STEP_TIME = 1 / 60;

/* ---------- The numbers of the fight ----------
   These are the ones to play with if the fight is too easy, too hard or too slow. */

const HERO = { radius: .42, health: 100, speed: 3.5, recovery: 1 };     // recovery: health points per second

// What one point does. A page of the first enemies is worth 1 point, later pages are worth more, see STRENGTHS.
// Health and damage have no end. Speed has one, or you could not steer the hero any more.
const PAGES = {
  health: { gain: 7 },                         // health points
  damage: { gain: .05 },                       // 5% of the first damage
  recovery: { gain: .25 },                     // health points per second, on top of HERO.recovery
  speed:  { gain: .025, most: .4 }             // per page: 2.5% of the first speed, up to 40%. After that it gives damage.
};
const HEAL_PER_PAGE = .04;                     // every page also gives back a part of your health
const SAFE_HEAL = .3;                          // the part of your health that comes back per second in the safe house

const WIRE = {
  range: 7.5,
  speed: 26,                                   // of the hook
  pull: 17,                                    // of an enemy on the hook
  swing: 13,                                   // of the hero, across the water
  reachPost: 4.5,                              // how close you must be to a post
  width: .6,                                   // how close the hook must pass
  stun: .9,                                    // how long an enemy is dizzy after landing
  dizzy: 1.5,                                  // times the damage while dizzy, so that pulling pays off
  wait: 2.5, waitAfterMiss: 1,                 // before you can use it again
  early: .4,                                   // a throw that comes this much too early waits, instead of being lost
  tap: 1.6                                     // how close to somebody you must tap in the street
};

// The hero has PLACES of these at a time. The first four are moves, with bare hands.
// Damage has a type: blunt, blade or bullet. A weapon can have more than one.
//   shape    one: a single enemy. arc: everybody in front, within ARC.
//   flinch   how long the enemy stands still. A blow that was coming still comes.
//   stun     the same, but it does stop the blow. After that the enemy is ready for it for a while, see STEADY.
//   push     how many metres it throws the enemy back
//   slow     how long the enemy walks at half speed
const WEAPONS = {
  fist:    { class: 'hand', damage: { blunt: 6 }, range: 1, cooldown: .35, shape: 'one', flinch: .05 },
  palm:    { class: 'hand', damage: { blunt: 5 }, range: 1, cooldown: .8, shape: 'one', stun: .5 },
  foot:    { class: 'hand', damage: { blunt: 10 }, range: 1.3, cooldown: 1.2, shape: 'one', push: 1.6 },
  legKick: { class: 'hand', damage: { blunt: 7 }, range: 1.4, cooldown: 1.5, shape: 'arc', slow: 1.5 },
  knife:   { class: 'bladed', damage: { blade: 12 }, range: 1.2, cooldown: .4, shape: 'one', flinch: .1 },
  pistol:  { class: 'semi', damage: { bullet: 15 }, range: 6, cooldown: .5, shape: 'one', flinch: .05,
             magazine: 10, reload: 1.5, spread: .03, bulletSpeed: 20, special: 'silent' }
};
const MOVES = Object.keys(WEAPONS).filter(id => WEAPONS[id].class === 'hand');
const PLACES = 4;
const ARC = 1.2;                               // radians to both sides
const STEADY = 2.5;                            // seconds after a stun or a push before the next one works
const LEVEL_GAIN = .1;                         // every upgrade gives 10% of the first damage
const WEAK = 1.5, STRONG = .5;                 // times the damage

const ENEMIES = {
  runner: { radius: .4, health: 60, speed: 2.9, damage: 10, reach: 1.05, windUp: .38, rest: .75, weakTo: 'blunt' },
  gunman: { radius: .4, health: 75, speed: 2, damage: 14, range: 8.5, aim: .65, hide: 1.3, bulletSpeed: 9.5, weakTo: 'blade' },
  // The first boss. Slams the ground around him, or runs straight at you. He is too heavy to pull or push.
  // When he runs into something he is dizzy: that is your moment.
  collector: { radius: .75, health: 1700, speed: 1.7, damage: 18, reach: 2.4, windUp: .95, rest: .9,
               aim: .8, chargeSpeed: 10.5, chargeRange: 9, chargeWait: 4, crashed: 2.4, heavy: true, helpers: 2, gives: 'pistol' },

  // Things that stand still. You hit them like everybody else, and they come back like everybody else.
  // isExtra: a street is also beaten while these are still there.
  // The turret shoots like a gunman, but never hides. The wire cannot pull it, and only makes it dizzy.
  turret: { radius: .45, health: 100, damage: 12, range: 8, aim: .8, hide: 1.5, bulletSpeed: 9.5, weakTo: 'blunt', isStill: true },
  // A box full of supplies: harmless, worth a page, and it gives back this part of your health
  stash: { radius: .5, health: 50, weakTo: 'blunt', isStill: true, isExtra: true, heals: .25 },
  // Hit it, or throw the wire at it from a distance. After `fuse` seconds it takes this part of the health of everybody near it.
  barrel: { radius: .4, health: 20, isStill: true, isExtra: true, fuse: .9, blast: 2.4, hurts: { enemy: .7, boss: .08, hero: .3 } }
};
const isExtra = enemy => Boolean(ENEMIES[enemy.kind].isExtra);
const isStill = person => Boolean(ENEMIES[person.kind]?.isStill);
// How much tougher the enemies get further up the street, and how many points their page is worth
const STRENGTHS = [
  { health: 1, damage: 1, worth: 1 }, { health: 2, damage: 1.6, worth: 1.5 }, { health: 3.8, damage: 2.5, worth: 2.2 }, { health: 6.4, damage: 3.8, worth: 3 }
];
// Every next night all of that, and what the pages are worth, is this many times as much. There is no last night.
const NIGHT = 4;
const AUTO_WORTH = .35;                        // a page is worth less while the hero fights alone, so playing pays off
const nightFactor = night => NIGHT ** (night - 1);

const NOTICE = 7.5;                            // how far they see you
const GIVE_UP = 15;                            // how far from their place they follow you
// A group comes back together, this many seconds after the last one of them was beaten, but never right in front of you
const RESPAWN = 60, RESPAWN_DISTANCE = 6.5;

// Every level changes how hard enemies hit, and map.js puts more of them in the higher levels
const LEVELS = {
  easy:   { hits: .6, about: 'aboutEasy' },
  medium: { hits: 1, about: 'aboutMedium' },
  hard:   { hits: 1.4, about: 'aboutHard' },
  expert: { hits: 1.9, about: 'aboutExpert' }
};

/* ---------- Small calculations ---------- */

const between = (low, value, high) => Math.max(low, Math.min(high, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// The direction from a to b, as an arrow with length 1
function direction(a, b) {
  const x = b.x - a.x, y = b.y - a.y, length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

const isInside = (point, block, margin = 0) =>
  point.x > block.x - margin && point.x < block.x + block.w + margin &&
  point.y > block.y - margin && point.y < block.y + block.h + margin;

// Does the straight line from a to b go through this block? The line enters and leaves the block's
// columns, and its rows. It goes through when there is a part of the line where it is in both.
function crosses(a, b, block, margin = 0) {
  let enter = 0, leave = 1;                    // 0 is at a, 1 is at b
  for (const [axis, size] of [['x', 'w'], ['y', 'h']]) {
    const low = block[axis] - margin, high = block[axis] + block[size] + margin, step = b[axis] - a[axis];
    if (Math.abs(step) < 1e-9) {
      if (a[axis] <= low || a[axis] >= high) return false;
      continue;
    }
    const first = (low - a[axis]) / step, second = (high - a[axis]) / step;
    enter = Math.max(enter, Math.min(first, second));
    leave = Math.min(leave, Math.max(first, second));
    if (enter >= leave) return false;
  }
  return true;
}
const isClear = (a, b, blocks, margin) => !blocks.some(block => crosses(a, b, block, margin));

// Random numbers that are always the same for the same seed, so that a test can repeat a fight
function random(world) {
  world.seed = (world.seed + 0x6d2b79f5) | 0;
  let mixed = Math.imul(world.seed ^ (world.seed >>> 15), 1 | world.seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
}

/* ---------- Making the street ---------- */

// What is different from a new game:
//   level, night
//   pages       the points the hero already has
//   weapons     what is in the places: a list of { id, level }
//   cleared     the numbers of the groups that were beaten this night without auto-fight
//   opened      the ids of the chests that are open
//   noWire, noWeapons   for the variants. With noWeapons the gunmen are runners.
//   noChests    leaves the chests closed
//   fixed       beaten enemies leave no pages
//   station     the number of the last station that the hero passed, or null
function makeWorld(map, options = {}) {
  const { level = 'medium', night = 1, pages = {}, weapons = MOVES.map(id => ({ id, level: 1 })), cleared = [], opened = [],
    noWire = false, noWeapons = false, noChests = false, fixed = false, station = null, seed = 1 } = options;
  const full = readyMap(map), order = Object.keys(LEVELS);
  const world = {
    map: full, level, night, noWire, noWeapons, noChests, fixed, seed, time: 0, events: [],
    solid: [...full.walls, ...full.low],                     // what bullets bump into
    blocked: [...full.walls, ...full.low, ...full.water],    // where nobody can walk
    cleared: new Set(cleared), opened: new Set(opened),
    auto: false,                               // does the hero fight alone? See stepAuto()
    station: full.stations?.[station] ? station : null,
    hero: {
      ...full.start, radius: HERO.radius, look: -Math.PI / 2, walking: 0,
      pages: { health: 0, damage: 0, recovery: 0, speed: 0, ...pages }, weapons: []
    },
    wire: { state: 'ready', wait: 0 },
    bullets: [],
    back: full.groups.map(() => RESPAWN),      // seconds until each beaten group comes back
    lastGroup: full.groups.length - 1,
    won: false
  };
  // Somebody who comes only once a night is not there when you have already beaten them
  world.enemies = full.groups.flatMap((group, number) => (group.once && world.cleared.has(number) ? [] : group.enemies)
    .filter(({ kind, from, perch }) => (!from || order.indexOf(level) >= order.indexOf(from)) && !(perch !== undefined && (noWire || noWeapons)) &&
      !(noWeapons && kind === 'turret'))
    .map(place => makeEnemy(world, noWeapons && place.kind === 'gunman' ? { ...place, kind: 'runner', cover: 0 } : place, group, number)));
  giveWeapons(world, weapons);
  world.hero.health = maxHealth(world.hero);
  world.toHero = makeRoutes(world, world.hero);
  world.routesAge = 0;
  return world;
}

function makeEnemy(world, place, { strength, once = false }, group) {
  const kind = ENEMIES[place.kind], health = Math.round(kind.health * STRENGTHS[strength].health * nightFactor(world.night));
  return {
    kind: place.kind, group, strength, once, page: place.page, cover: place.cover, perch: place.perch, radius: kind.radius,
    isHigh: place.perch !== undefined, home: { x: place.x, y: place.y }, x: place.x, y: place.y, look: Math.PI / 2, walking: 0,
    health, maxHealth: health, ...CALM, beaten: false
  };
}
// How an enemy is who has not seen anybody
const CALM = { alert: false, state: 'wait', timer: 0, flinch: 0, stun: 0, dizzy: 0, slow: 0, steady: 0, push: null };

// What the hero fights with, in the order of the places
function giveWeapons(world, weapons) {
  world.hero.weapons = weapons.map(({ id, level = 1 }) => ({ id, level, wait: 0, left: WEAPONS[id].magazine ?? 0, reloading: 0 }));
}

const maxHealth = hero => HERO.health + hero.pages.health * PAGES.health.gain;
const damageOf = hero => 1 + hero.pages.damage * PAGES.damage.gain;
const recoveryOf = hero => HERO.recovery + hero.pages.recovery * PAGES.recovery.gain;
const speedOf = hero => 1 + Math.min(PAGES.speed.most, hero.pages.speed * PAGES.speed.gain);
const levelFactor = level => 1 + (level - 1) * LEVEL_GAIN;

// Damage in one second against one enemy, when nothing gets in the way. Reloading counts too.
function damagePerSecond({ id, level = 1 }) {
  const { damage, cooldown, magazine, reload } = WEAPONS[id], hit = Object.values(damage).reduce((sum, points) => sum + points, 0);
  return hit * levelFactor(level) * (magazine ? magazine / ((magazine - 1) * cooldown + reload) : 1 / cooldown);
}

// One number for how strong the hero is: 10 at the start, 20 for somebody who hits twice as hard and can take twice as much.
const START_DAMAGE = MOVES.reduce((sum, id) => sum + damagePerSecond({ id }), 0);
function strengthOf(hero) {
  const perSecond = hero.weapons.reduce((sum, carried) => sum + damagePerSecond(carried), 0);
  return 10 * Math.sqrt(maxHealth(hero) / HERO.health * damageOf(hero) * perSecond / START_DAMAGE);
}

/* ---------- Places ---------- */

// The number of the street, or -1 in the safe house
const streetOf = (world, person) => (isSafe(world, person) ? -1 : streetAt(world.map, person));
const needsOf = (world, street) => world.map.streets[street].needs * nightFactor(world.night);
const isOnIsland = (world, person) => Boolean(world.map.island) && isInside(person, world.map.island, .3);
const isBoss = enemy => Boolean(ENEMIES[enemy.kind].heavy);

// A street is beaten when you have beaten every group in it yourself. Then the hero can fight there alone.
function isStreetBeaten(world, street) {
  const groups = world.map.groups.map((group, number) => number).filter(number => world.map.groups[number].street === street);
  const isThere = number => world.enemies.some(enemy => enemy.group === number && !isExtra(enemy));
  return groups.length > 0 && groups.every(number => world.cleared.has(number) || !isThere(number));
}
const isBossBeaten = world => world.cleared.has(world.lastGroup);
const isSafe = (world, person) => person.y > world.map.safeFrom;

// How far the hero has to walk, in squares of the grid. Somebody across a wall can be close, and still a long way off.
function walkTo(world, place) {
  const { hero, fromHero } = world;
  if (!fromHero || world.time - fromHero.time > .5 || distance(fromHero, hero) > 1) world.fromHero = { x: hero.x, y: hero.y, time: world.time, routes: makeRoutes(world, hero) };
  // Under a balcony is close enough
  return stepsTo(world.fromHero.routes, place.isHigh ? { x: place.x, y: place.y + 2 } : place);
}
const nearestOf = (world, places) => places.reduce((best, place) => {
  const steps = walkTo(world, place);
  return !best || steps < best.steps ? { place, steps } : best;
}, null)?.place ?? null;

// Where to go when nobody is in sight: the nearest group that still has to be beaten in the first street that is not
// done, or somebody to grow stronger with when that street is too hard. After the boss it is the safe house, or the metro to it.
function nextGoal(world) {
  const { hero } = world, { groups, start } = world.map, strength = strengthOf(hero);
  if (isBossBeaten(world)) return isSafe(world, hero) ? null : nearestOf(world, [start, ...(world.map.stations ?? []).map(stopOf)]);
  const nearest = enemies => nearestOf(world, enemies);
  const standing = world.enemies.filter(enemy => !enemy.beaten && !enemy.isHelper && !isExtra(enemy));
  const street = Math.min(...standing.filter(({ group }) => !world.cleared.has(group)).map(({ group }) => groups[group].street));
  const isReady = Number.isFinite(street) && strength > needsOf(world, street) * .75;
  return isReady ? nearest(standing.filter(({ group }) => groups[group].street === street && !world.cleared.has(group)))
    : nearest(standing.filter(({ group }) => needsOf(world, groups[group].street) * .75 < strength));
}

/* ---------- Walking ---------- */

// Pushes a person out of everything solid. A person is a circle.
function pushOut(world, person) {
  const { radius } = person, { width, height } = world.map;
  for (const block of world.blocked) {
    if (!isInside(person, block, radius)) continue;
    // The point of the block that is nearest to the person
    const x = Math.max(block.x, Math.min(person.x, block.x + block.w));
    const y = Math.max(block.y, Math.min(person.y, block.y + block.h));
    const away = Math.hypot(person.x - x, person.y - y);
    if (away >= radius) continue;              // only near a corner
    if (away > 0) {
      person.x = x + (person.x - x) / away * radius;
      person.y = y + (person.y - y) / away * radius;
    } else {
      // The middle of the person is inside the block: leave by the nearest side
      const sides = [person.x - block.x, block.x + block.w - person.x, person.y - block.y, block.y + block.h - person.y];
      const side = sides.indexOf(Math.min(...sides));
      if (side === 0) person.x = block.x - radius;
      if (side === 1) person.x = block.x + block.w + radius;
      if (side === 2) person.y = block.y - radius;
      if (side === 3) person.y = block.y + block.h + radius;
    }
  }
  person.x = Math.max(radius, Math.min(width - radius, person.x));
  person.y = Math.max(radius, Math.min(height - radius, person.y));
}

function walk(world, person, x, y, speed) {
  const before = { x: person.x, y: person.y };
  person.x += x * speed * STEP_TIME;
  person.y += y * speed * STEP_TIME;
  pushOut(world, person);
  person.walking += distance(before, person);   // the screen moves the feet with this
}

/* ---------- Finding the way ----------
   The street is a grid of squares of half a metre. makeRoutes() starts at the target and walks outwards
   square by square, and writes down in each square how many steps it is to the target. Somebody
   who wants to go there only has to step to the neighbour with the lowest number. */

const SQUARE = .5;

// 1 for every square where somebody can stand, 0 where a block is in the way
function openSquares(blocks, across, down) {
  const open = new Uint8Array(across * down).fill(1), space = .38;
  for (const block of blocks) {
    // Only the squares around the block need a look
    const [left, right] = [block.x - space, block.x + block.w + space].map(x => between(0, Math.floor(x / SQUARE), across - 1));
    const [top, bottom] = [block.y - space, block.y + block.h + space].map(y => between(0, Math.floor(y / SQUARE), down - 1));
    for (let row = top; row <= bottom; row++) for (let column = left; column <= right; column++) {
      if (isInside({ x: (column + .5) * SQUARE, y: (row + .5) * SQUARE }, block, space)) open[row * across + column] = 0;
    }
  }
  return open;
}

// `things` are blocks to walk around that are not part of the street, see stepAuto().
function makeRoutes(world, target, things = []) {
  const across = world.map.width / SQUARE, down = world.map.height / SQUARE;
  world.open ??= openSquares(world.blocked, across, down);
  const free = things.length && openSquares(things, across, down), isOpen = square => world.open[square] && (!free || free[square]);
  const steps = new Int16Array(across * down).fill(-1), queue = new Int16Array(across * down);
  const start = Math.min(down - 1, Math.floor(target.y / SQUARE)) * across + Math.min(across - 1, Math.floor(target.x / SQUARE));
  let last = 0;                                // the end of the queue
  const visit = (square, count) => {
    if (steps[square] !== -1 || !isOpen(square)) return;
    steps[square] = count;
    queue[++last] = square;
  };
  queue[0] = start;
  steps[start] = 0;
  for (let next = 0; next <= last; next++) {
    const square = queue[next], column = square % across, count = steps[square] + 1;
    if (column > 0) visit(square - 1, count);
    if (column < across - 1) visit(square + 1, count);
    if (square >= across) visit(square - across, count);
    if (square + across < steps.length) visit(square + across, count);
  }
  return { steps, across, down, things };
}

// The number of steps from a place to the target of the routes, or Infinity when there is no way
function stepsTo({ steps, across, down }, { x, y }) {
  const column = Math.floor(x / SQUARE), row = Math.floor(y / SQUARE);
  let fewest = Infinity;
  for (let r = Math.max(0, row - 1); r <= Math.min(down - 1, row + 1); r++) {
    for (let c = Math.max(0, column - 1); c <= Math.min(across - 1, column + 1); c++) {
      const count = steps[r * across + c];
      if (count >= 0 && count < fewest) fewest = count;
    }
  }
  return fewest;
}

// The furthest place on the way to a goal that the hero can walk to in a straight line, for the arrow on the screen
function nextCorner(world, goal) {
  const { hero } = world, target = goal.isHigh ? { x: goal.x, y: goal.y + 2 } : goal;
  if (world.toGoal?.goal !== goal || world.time - world.toGoal.time > .5) world.toGoal = { goal, time: world.time, routes: makeRoutes(world, target) };
  const { routes } = world.toGoal, { steps, across, down } = routes;
  let column = Math.floor(hero.x / SQUARE), row = Math.floor(hero.y / SQUARE), corner = null;
  for (let count = steps[row * across + column]; count > 0; count--) {
    const next = [[0, -1], [-1, 0], [1, 0], [0, 1]].find(([right, below]) => column + right >= 0 && column + right < across && row + below >= 0 && row + below < down &&
      steps[(row + below) * across + column + right] === count - 1);
    if (!next) break;
    column += next[0]; row += next[1];
    const place = { x: (column + .5) * SQUARE, y: (row + .5) * SQUARE };
    if (corner && !isClear(hero, place, world.map.walls)) return corner;
    corner = place;
  }
  return target;
}

// The direction to walk in: straight to the target if nothing is in the way, else along the squares
function wayTo(world, person, target, { steps, across, down, things }) {
  const isStraight = blocks => isClear(person, target, blocks, person.radius - .05);
  if (distance(person, target) < .1 || (isStraight(world.blocked) && isStraight(things))) return direction(person, target);
  const column = Math.floor(person.x / SQUARE), row = Math.floor(person.y / SQUARE);
  let best = target, fewest = Infinity;
  for (let r = Math.max(0, row - 1); r <= Math.min(down - 1, row + 1); r++) {
    for (let c = Math.max(0, column - 1); c <= Math.min(across - 1, column + 1); c++) {
      const count = steps[r * across + c];
      // A slanted step only when both squares next to it are free, or people get stuck on corners
      const isFree = steps[row * across + c] >= 0 && steps[r * across + column] >= 0;
      if (count < 0 || count >= fewest || (r !== row && c !== column && !isFree)) continue;
      fewest = count;
      best = { x: (c + .5) * SQUARE, y: (r + .5) * SQUARE };
    }
  }
  return direction(person, best);
}

function goTo(world, person, target, routes, speed) {
  const way = wayTo(world, person, target, routes);
  person.look = Math.atan2(way.y, way.x);
  // Not further than the target, or they would tremble around it
  walk(world, person, way.x, way.y, Math.min(speed, distance(person, target) / STEP_TIME));
}

/* ---------- Damage ---------- */

// carried: { id, level }, one of the weapons or moves of the hero
function hurtEnemy(world, enemy, { id, level = 1 }) {
  if (enemy.state === 'fuse') return;          // it is going to explode anyway
  const weapon = WEAPONS[id], { weakTo, strongTo, heavy } = ENEMIES[enemy.kind], { hero } = world;
  const dizzy = enemy.dizzy > 0 ? WIRE.dizzy : 1;
  let total = 0, isWeak = dizzy > 1;
  for (const [type, amount] of Object.entries(weapon.damage)) {
    const points = amount * levelFactor(level) * damageOf(hero) * dizzy * (type === weakTo ? WEAK : type === strongTo ? STRONG : 1);
    if (type === weakTo) isWeak = true;
    total += points;
    world.events.push({ type: 'damage', damage: type, weapon: id, points: Math.min(points, Math.max(0, enemy.health)) });
    enemy.health -= points;
  }
  enemy.flinch = Math.max(enemy.flinch, heavy ? 0 : weapon.flinch ?? 0);
  if (weapon.slow) enemy.slow = weapon.slow;
  if (!heavy && enemy.steady <= 0 && (weapon.stun || weapon.push)) {
    enemy.steady = STEADY;
    if (weapon.stun) enemy.stun = Math.max(enemy.stun, weapon.stun);
    if (weapon.push && !isStill(enemy)) enemy.push = { ...direction(hero, enemy), left: weapon.push };
  }
  wake(world, enemy);
  world.events.push({ type: 'hit', x: enemy.x, y: enemy.y, points: Math.round(total), isWeak, enemy });
  if (enemy.health <= 0) fall(world, enemy);
}

// No health left. A barrel does not disappear yet, it starts to burn.
function fall(world, enemy, fuse = ENEMIES[enemy.kind].fuse) {
  if (fuse === undefined) beat(world, enemy);
  else if (enemy.state !== 'fuse') {
    Object.assign(enemy, { state: 'fuse', timer: fuse });
    world.events.push({ type: 'fuse', x: enemy.x, y: enemy.y });
  }
}

// The barrel explodes. It takes a part of the health instead of a number of points, so it is as useful in later nights.
function explode(world, barrel) {
  const { blast, hurts } = ENEMIES.barrel, { hero } = world;
  beat(world, barrel);
  world.events.push({ type: 'blast', x: barrel.x, y: barrel.y, reach: blast });
  for (const enemy of world.enemies) {
    if (enemy.beaten || enemy.state === 'fuse' || distance(enemy, barrel) > blast + enemy.radius || !isClear(barrel, enemy, wallsFor(world, enemy))) continue;
    const points = enemy.maxHealth * (isBoss(enemy) ? hurts.boss : hurts.enemy);
    enemy.health -= points;
    wake(world, enemy);
    world.events.push({ type: 'hit', x: enemy.x, y: enemy.y, points: Math.round(points), isWeak: true, enemy });
    if (enemy.health <= 0 || enemy.kind === 'barrel') fall(world, enemy, enemy.kind === 'barrel' ? .2 : undefined);
  }
  if (distance(hero, barrel) < blast && isClear(barrel, hero, world.map.walls)) hurtHero(world, maxHealth(hero) * hurts.hero);
}

function beat(world, enemy) {
  const { hero } = world;
  Object.assign(enemy, CALM, { beaten: true });
  if (world.wire.target === enemy) endWire(world, WIRE.wait);
  world.events.push({ type: 'beaten', x: enemy.x, y: enemy.y, kind: enemy.kind, look: enemy.look, isAuto: world.auto });
  if (!world.fixed && enemy.page) {
    const before = maxHealth(hero), isFast = hero.pages.speed * PAGES.speed.gain >= PAGES.speed.most;
    const page = enemy.page === 'speed' && isFast ? 'damage' : enemy.page;
    hero.pages[page] += (page === 'speed' ? 1 : STRENGTHS[enemy.strength].worth * nightFactor(world.night)) * (!world.auto ? 1 : AUTO_WORTH);
    hero.health = Math.min(maxHealth(hero), hero.health + maxHealth(hero) - before + maxHealth(hero) * (ENEMIES[enemy.kind].heals ?? HEAL_PER_PAGE));
    world.events.push({ type: 'page', page, x: enemy.x, y: enemy.y });
  }
  if (enemy.isHelper || isExtra(enemy) || world.auto || world.cleared.has(enemy.group)) return;
  if (world.enemies.some(other => other.group === enemy.group && !other.beaten && !other.isHelper && !isExtra(other))) return;
  world.cleared.add(enemy.group);
  if (isBoss(enemy)) {
    world.won = true;
    world.events.push({ type: 'won', seconds: world.time - enemy.since, x: enemy.x, y: enemy.y });
    for (const helper of world.enemies) if (helper.isHelper && !helper.beaten) beat(world, helper);
  } else {
    const { street } = world.map.groups[enemy.group];
    if (isStreetBeaten(world, street)) world.events.push({ type: 'streetBeaten', street });
  }
}

function hurtHero(world, amount) {
  const { hero } = world;
  if (hero.health <= 0 || isSafe(world, hero)) return;
  hero.health -= amount;
  world.events.push({ type: 'hurt', x: hero.x, y: hero.y });
  if (hero.health <= 0) {
    hero.health = 0;
    world.events.push({ type: 'down', x: hero.x, y: hero.y });
  }
}

const enemyDamage = (world, enemy) => ENEMIES[enemy.kind].damage * STRENGTHS[enemy.strength].damage * nightFactor(world.night) * LEVELS[world.level].hits;

// Back in the safe house with everything collected. Everybody goes back to their place.
function returnToSafeHouse(world) {
  moveHero(world, world.map.start);
  world.hero.health = maxHealth(world.hero);
}

// To somewhere else at once. Everybody who was after the hero goes back to their place.
function moveHero(world, place) {
  Object.assign(world.hero, place, { look: isSafe(world, place) ? -Math.PI / 2 : Math.PI / 2 });
  world.bullets = [];
  endWire(world, 0);
  for (const enemy of world.enemies) if (!enemy.beaten) sendHome(enemy);
  world.enemies = world.enemies.filter(({ isHelper }) => !isHelper);
}

function sendHome(enemy) {
  Object.assign(enemy, enemy.home, CALM, { health: enemy.maxHealth, isHigh: enemy.perch !== undefined, look: Math.PI / 2, hasCalled: false });
}

/* ---------- The wire ---------- */

// The walls that are in the way of the wire. Somebody on a balcony is not hidden by the wall below them.
const wallsFor = (world, { isHigh, perch }) => (isHigh ? world.map.walls.filter((wall, number) => number !== perch) : world.map.walls);

// A post that takes the hero across the water: the nearest one with water in between
function wirePost(world, near = world.hero) {
  const { hero, map } = world;
  const posts = map.posts.filter(post => distance(hero, post) < WIRE.reachPost && isClear(hero, post, map.walls) && !isClear(hero, post, map.water));
  return posts.sort((a, b) => distance(near, a) - distance(near, b))[0] ?? null;
}

// Who gets pulled when you tap the button: the nearest enemy in range, but not somebody next to you.
// After a tap in the street, `near` is that place, and it is the one nearest to your thumb. Barrels are only for such a tap,
// or the button would keep choosing them.
function wireTarget(world, near = null) {
  const { hero } = world;
  let nearest = null, least = near ? WIRE.tap : WIRE.range;
  for (const enemy of world.enemies) {
    const { fuse, isExtra } = ENEMIES[enemy.kind], away = distance(near ?? hero, enemy);
    if (enemy.beaten || enemy.state === 'fuse' || (isExtra && !(near && fuse)) || away >= least) continue;
    if (distance(hero, enemy) < 1.8 || distance(hero, enemy) > WIRE.range || !isClear(hero, enemy, wallsFor(world, enemy))) continue;
    nearest = enemy; least = away;
  }
  return nearest;
}

// wish: true for the nearest enemy, { at } for a place in the street that was tapped, or an arrow { x, y } to aim
function throwWire(world, wish) {
  const { hero, wire } = world, near = wish.at ?? null, aim = wish === true || near ? null : wish;
  if (world.noWire || wire.state !== 'ready') return;
  if (wire.wait > 0) { wire.wish = wire.wait < WIRE.early ? wish : null; return; }
  const tapped = near && (wireTarget(world, near) ?? null), isAtPost = near && !tapped && wirePost(world, near) && distance(near, wirePost(world, near)) < WIRE.tap;
  const target = aim || isAtPost ? null : tapped ?? wireTarget(world), post = aim || target ? null : wirePost(world, near ?? hero);
  if (post) {
    Object.assign(wire, { state: 'swing', x: post.x, y: post.y, post });
    world.events.push({ type: 'wire' });
    return;
  }
  if (!aim && !target) { world.events.push({ type: 'noTarget' }); return; }
  const way = aim ? direction({ x: 0, y: 0 }, aim) : direction(hero, target);
  Object.assign(wire, { state: 'out', x: hero.x, y: hero.y, way, target, length: 0 });
  hero.look = Math.atan2(way.y, way.x);
  world.events.push({ type: 'wire' });
}

function endWire(world, wait) {
  Object.assign(world.wire, { state: 'ready', target: null, wait, wish: null });
}

function stepWire(world) {
  const { hero, wire } = world;
  if (wire.state === 'ready') {
    wire.wait = Math.max(0, wire.wait - STEP_TIME);
    if (wire.wait || !wire.wish) return;
    const { wish } = wire;                     // the throw that came a little too early
    wire.wish = null;
    throwWire(world, wish);
    return;
  }

  if (wire.state === 'swing') {
    const way = direction(hero, wire.post);
    hero.x += way.x * WIRE.swing * STEP_TIME;
    hero.y += way.y * WIRE.swing * STEP_TIME;
    if (distance(hero, wire.post) < .3) { pushOut(world, hero); endWire(world, .5); }
    return;
  }

  if (wire.state === 'out') {
    if (wire.target) wire.way = direction(wire, wire.target);        // after a tap it does not miss
    const next = { x: wire.x + wire.way.x * WIRE.speed * STEP_TIME, y: wire.y + wire.way.y * WIRE.speed * STEP_TIME };
    wire.length += WIRE.speed * STEP_TIME;
    if (wire.length > WIRE.range + 1 || !isClear(wire, next, wire.target ? wallsFor(world, wire.target) : world.map.walls)) { wire.state = 'back'; wire.target = null; return; }
    Object.assign(wire, next);
    // On the way to somebody it does not get stuck on a box
    const caught = world.enemies.find(enemy => !enemy.beaten && !(isExtra(enemy) && wire.target && wire.target !== enemy) && distance(enemy, wire) < WIRE.width + enemy.radius - .4);
    if (!caught) return;
    wake(world, caught);
    if (isExtra(caught)) {
      if (ENEMIES[caught.kind].fuse) fall(world, caught);
      endWire(world, WIRE.waitAfterMiss);
      return;
    }
    if (isBoss(caught) || isStill(caught)) {
      // Too heavy to pull, but it does make them dizzy for a moment
      if (isStill(caught)) caught.stun = WIRE.stun;
      caught.dizzy = Math.max(caught.dizzy, WIRE.stun);
      world.events.push({ type: 'tooHeavy', x: caught.x, y: caught.y });
      endWire(world, WIRE.wait);
      return;
    }
    Object.assign(wire, { state: 'pull', target: caught });
    Object.assign(caught, { stun: 1, state: 'wait', push: null });
    world.events.push({ type: 'caught', x: caught.x, y: caught.y });
    return;
  }

  if (wire.state === 'pull') {
    const { target } = wire, way = direction(target, hero), away = distance(target, hero);
    const next = { x: target.x + way.x * WIRE.pull * STEP_TIME, y: target.y + way.y * WIRE.pull * STEP_TIME };
    const isBlocked = !isClear(target, next, wallsFor(world, target));
    // An enemy flies over low things and water, but must not land in them
    const canLand = !world.blocked.some(block => isInside(target, block, target.radius));
    if (isBlocked || (away < 1.15 && canLand) || away < .7) {
      target.stun = target.dizzy = WIRE.stun;
      target.isHigh = false;
      pushOut(world, target);
      world.events.push({ type: 'pulled', x: target.x, y: target.y });
      endWire(world, WIRE.wait);
      return;
    }
    Object.assign(target, next, { stun: 1 });
    Object.assign(wire, next);
    return;
  }

  // Nothing caught: the hook comes back
  const way = direction(wire, hero);
  wire.x += way.x * WIRE.speed * STEP_TIME;
  wire.y += way.y * WIRE.speed * STEP_TIME;
  if (distance(wire, hero) < .6) endWire(world, WIRE.waitAfterMiss);
}

/* ---------- The moves and weapons of the hero ----------
   All of them work by themselves, each on its own cooldown, as soon as an enemy is in range. */

function stepWeapons(world) {
  const { hero } = world;
  let lookAt = null;
  for (const carried of hero.weapons) {
    const weapon = WEAPONS[carried.id];
    carried.wait = Math.max(0, carried.wait - STEP_TIME);
    if (carried.reloading > 0) {
      carried.reloading -= STEP_TIME;
      if (carried.reloading <= 0) Object.assign(carried, { reloading: 0, left: weapon.magazine });
    }

    // The nearest enemy that this weapon can reach. Bullets need a free line, a knife only no wall.
    let target = null, least = Infinity;
    for (const enemy of world.enemies) {
      const away = distance(hero, enemy) - enemy.radius;
      if (enemy.beaten || enemy.isHigh || enemy.state === 'fuse' || away > weapon.range) continue;
      // People first, then things. Without a player the hero leaves barrels alone, and keeps supplies for when they are needed.
      if (isExtra(enemy) && ((target && !isExtra(target)) || (world.auto && !world.plan?.isShut && (ENEMIES[enemy.kind].fuse || !hero.isTired)))) continue;
      if (away >= least && !(target && isExtra(target) && !isExtra(enemy))) continue;
      if (!isClear(hero, enemy, weapon.magazine ? world.solid : world.map.walls, weapon.magazine ? .08 : 0)) continue;
      target = enemy; least = away;
    }
    if (!target) {
      // Nobody around: a good moment to fill the magazine
      carried.idle = (carried.idle ?? 0) + STEP_TIME;
      if (weapon.magazine && carried.left < weapon.magazine && !carried.reloading && carried.idle > 1) carried.reloading = weapon.reload;
      continue;
    }
    carried.idle = 0;
    lookAt ??= target;
    if (carried.wait > 0 || carried.reloading > 0) continue;
    carried.wait = weapon.cooldown;
    if (!weapon.magazine) {
      world.events.push({ type: 'strike', weapon: carried.id, x: target.x, y: target.y });
      const middle = Math.atan2(target.y - hero.y, target.x - hero.x);
      const isHit = enemy => enemy === target || (weapon.shape === 'arc' && !enemy.beaten && !enemy.isHigh && distance(hero, enemy) - enemy.radius < weapon.range &&
        Math.cos(Math.atan2(enemy.y - hero.y, enemy.x - hero.x) - middle) > Math.cos(ARC) && isClear(hero, enemy, world.map.walls));
      for (const enemy of world.enemies.filter(isHit)) hurtEnemy(world, enemy, carried);
      continue;
    }
    carried.left--;
    if (!carried.left) carried.reloading = weapon.reload;
    const angle = Math.atan2(target.y - hero.y, target.x - hero.x) + (random(world) - .5) * 2 * weapon.spread;
    shoot(world, hero, angle, weapon.bulletSpeed, { carried, range: weapon.range + 1 });
    world.events.push({ type: 'shot', weapon: carried.id });
  }
  return lookAt;
}

function shoot(world, from, angle, speed, details) {
  const way = { x: Math.cos(angle), y: Math.sin(angle) };
  world.bullets.push({ x: from.x + way.x * .5, y: from.y + way.y * .5, way, speed, travelled: 0, ...details });
}

function stepBullets(world) {
  world.bullets = world.bullets.filter(bullet => {
    const length = bullet.speed * STEP_TIME;
    const next = { x: bullet.x + bullet.way.x * length, y: bullet.y + bullet.way.y * length };
    // A shot from a balcony starts above the wall
    const walls = bullet.over ? world.solid.filter(block => block !== bullet.over) : world.solid;
    bullet.travelled += length;
    if (bullet.travelled > bullet.range || !isClear(bullet, next, walls)) {
      world.events.push({ type: 'spark', x: bullet.x, y: bullet.y });
      return false;
    }
    Object.assign(bullet, next);
    if (bullet.carried) {
      const hit = world.enemies.find(enemy => !enemy.beaten && !enemy.isHigh && distance(enemy, bullet) < enemy.radius + .1);
      if (hit) hurtEnemy(world, hit, bullet.carried);
      return !hit;
    }
    if (distance(world.hero, bullet) >= world.hero.radius) return true;
    hurtHero(world, bullet.points);
    return false;
  });
}

/* ---------- The enemies ---------- */

// One enemy notices the hero, and tells the rest of the group
function wake(world, enemy) {
  for (const other of world.enemies) {
    if (other.group !== enemy.group || other.beaten || other.alert) continue;
    Object.assign(other, { alert: true, state: 'wait', timer: .25 + random(world) * .5, since: world.time });
    if (other === enemy) world.events.push({ type: 'noticed', x: enemy.x, y: enemy.y });
  }
}

// Brings back the groups that were beaten long enough ago
function stepRespawns(world) {
  for (const group of world.map.groups.keys()) {
    const all = world.enemies.filter(enemy => enemy.group === group && !enemy.isHelper), people = all.filter(enemy => !isExtra(enemy));
    const members = people.length ? people : all;           // a box that nobody opened does not keep them away
    if (!members.length || members[0].once) continue;
    if (members.some(({ beaten }) => !beaten)) { world.back[group] = RESPAWN; continue; }
    world.back[group] -= STEP_TIME;
    if (world.back[group] > 0 || members.some(({ home }) => distance(world.hero, home) < RESPAWN_DISTANCE)) continue;
    for (const enemy of all) {
      if (!enemy.beaten) continue;
      sendHome(enemy);
      Object.assign(enemy, { beaten: false, appeared: world.time });
    }
  }
}

function stepEnemy(world, enemy) {
  const { hero } = world, { heavy } = ENEMIES[enemy.kind];
  if (enemy.beaten) return;
  if (enemy.state === 'fuse') { if ((enemy.timer -= STEP_TIME) <= 0) explode(world, enemy); return; }
  if (isExtra(enemy)) return;
  if (world.wire.state === 'pull' && world.wire.target === enemy) return;
  for (const name of ['dizzy', 'slow', 'steady']) enemy[name] = Math.max(0, enemy[name] - STEP_TIME);
  if (enemy.push) {
    walk(world, enemy, enemy.push.x, enemy.push.y, 9);
    enemy.push.left -= 9 * STEP_TIME;
    enemy.state = 'wait';
    if (enemy.push.left <= 0) enemy.push = null;
    return;
  }
  if (enemy.stun > 0) { enemy.stun -= STEP_TIME; enemy.state = 'wait'; return; }
  if (enemy.flinch > 0) { enemy.flinch -= STEP_TIME; return; }

  const kind = enemy.slow > 0 ? { ...ENEMIES[enemy.kind], speed: ENEMIES[enemy.kind].speed / 2 } : ENEMIES[enemy.kind];
  const away = distance(hero, enemy), isGone = isSafe(world, hero) || hero.health <= 0;
  if (!enemy.alert) {
    if (!isGone && away < NOTICE && isClear(hero, enemy, wallsFor(world, enemy))) wake(world, enemy);
  } else if (isGone || distance(enemy.home, hero) > GIVE_UP || (heavy && streetOf(world, hero) !== world.map.groups[enemy.group].street)) {
    Object.assign(enemy, { alert: false, state: 'wait' });
  }

  if (!enemy.alert) {
    // Back to their own place, and there they recover. The ones of the balcony climb up again.
    if (distance(enemy, enemy.home) <= .1) {
      enemy.look = Math.PI / 2;
      enemy.hasCalled = false;
      enemy.health = Math.min(enemy.maxHealth, enemy.health + enemy.maxHealth * STEP_TIME / 3);
    } else if (enemy.perch !== undefined) {
      sendHome(enemy);
      enemy.appeared = world.time;
    } else goHome(world, enemy, kind.speed);
    return;
  }
  enemy.timer -= STEP_TIME;
  if (enemy.kind === 'runner') stepRunner(world, enemy, kind, away);
  else if (kind.bulletSpeed) stepGunman(world, enemy, kind, away);
  else stepCollector(world, enemy, kind, away);
}

function goHome(world, enemy, speed) {
  enemy.routes ??= makeRoutes(world, enemy.home);       // only once, because a home does not move
  goTo(world, enemy, enemy.home, enemy.routes, speed);
}

// Runs to the hero, lifts an arm (that is your moment to step away), and hits
function stepRunner(world, enemy, kind, away) {
  const { hero } = world;
  if (enemy.state === 'strike') {
    if (enemy.timer > 0) return;
    if (away < kind.reach + .35) hurtHero(world, enemyDamage(world, enemy));
    world.events.push({ type: 'swing', x: enemy.x, y: enemy.y });
    Object.assign(enemy, { state: 'rest', timer: kind.rest });
    return;
  }
  if (enemy.timer > 0) return;
  enemy.look = Math.atan2(hero.y - enemy.y, hero.x - enemy.x);
  if (away < kind.reach) Object.assign(enemy, { state: 'strike', timer: kind.windUp });
  else { enemy.state = 'run'; goTo(world, enemy, hero, world.toHero, kind.speed); }
}

// Hides behind the crate, steps aside, aims (you see the line) and shoots. A turret does the same without a crate.
function stepGunman(world, enemy, kind, away) {
  const { hero } = world;
  const over = enemy.isHigh ? world.map.walls[enemy.perch] : null, blocks = over ? world.solid.filter(block => block !== over) : world.solid;
  const canShoot = () => away < kind.range && isClear(enemy, hero, blocks, .08);
  if (enemy.state === 'aim') {
    // The last moment the aim no longer moves, so stepping aside helps
    if (enemy.timer > .2) enemy.look = Math.atan2(hero.y - enemy.y, hero.x - enemy.x);
    if (enemy.timer > 0) return;
    shoot(world, enemy, enemy.look, kind.bulletSpeed, { over, points: enemyDamage(world, enemy), range: kind.range + 2 });
    world.events.push({ type: 'enemyShot', x: enemy.x, y: enemy.y });
    Object.assign(enemy, { state: 'hide', timer: kind.hide });
    return;
  }
  if (enemy.state === 'peek') {
    if (canShoot()) { Object.assign(enemy, { state: 'aim', timer: kind.aim }); return; }
    const side = { x: enemy.home.x + enemy.cover * PEEK, y: enemy.home.y };
    if (enemy.timer > 0 && enemy.cover) goTo(world, enemy, side, enemy.routes ??= makeRoutes(world, enemy.home), kind.speed);
    else Object.assign(enemy, { state: 'hide', timer: kind.hide / 2 });
    return;
  }
  // Hiding, or just woken up or pulled away. Without a crate they stay where they are.
  if (enemy.cover && distance(enemy, enemy.home) > .1) goHome(world, enemy, kind.speed);
  else enemy.look = Math.atan2(hero.y - enemy.y, hero.x - enemy.x);
  if (enemy.timer <= 0) Object.assign(enemy, { state: 'peek', timer: 1.5 });
}

// Walks to the hero and slams the ground, or runs straight at them from further away
function stepCollector(world, enemy, kind, away) {
  const { hero } = world;
  enemy.untilCharge = Math.max(0, (enemy.untilCharge ?? kind.chargeWait / 2) - STEP_TIME);
  if (!enemy.hasCalled && enemy.health < enemy.maxHealth / 2) {
    enemy.hasCalled = true;
    callHelpers(world, enemy, kind.helpers);
  }

  if (enemy.state === 'slam') {                // the circle on the ground shows how far it reaches
    if (enemy.timer > 0) return;
    if (away < kind.reach) hurtHero(world, enemyDamage(world, enemy) * 1.5);
    world.events.push({ type: 'slam', x: enemy.x, y: enemy.y, reach: kind.reach });
    Object.assign(enemy, { state: 'rest', timer: kind.rest });
    return;
  }
  if (enemy.state === 'aim') {
    if (enemy.timer > .25) enemy.look = Math.atan2(hero.y - enemy.y, hero.x - enemy.x);
    if (enemy.timer <= 0) Object.assign(enemy, { state: 'charge', timer: kind.chargeRange / kind.chargeSpeed, hasHit: false });
    return;
  }
  if (enemy.state === 'charge') {
    const before = { x: enemy.x, y: enemy.y };
    walk(world, enemy, Math.cos(enemy.look), Math.sin(enemy.look), kind.chargeSpeed);
    if (!enemy.hasHit && distance(hero, enemy) < enemy.radius + hero.radius + .15) {
      enemy.hasHit = true;
      hurtHero(world, enemyDamage(world, enemy) * 1.5);
    }
    const isCrash = distance(before, enemy) < kind.chargeSpeed * STEP_TIME * .5;
    if (isCrash) {
      enemy.stun = enemy.dizzy = kind.crashed;
      world.events.push({ type: 'slam', x: enemy.x, y: enemy.y, reach: 1 });
    }
    if (isCrash || enemy.timer <= 0) Object.assign(enemy, { state: 'rest', timer: kind.rest, untilCharge: kind.chargeWait });
    return;
  }
  if (enemy.timer > 0) return;
  enemy.look = Math.atan2(hero.y - enemy.y, hero.x - enemy.x);
  if (away < kind.reach * .8) Object.assign(enemy, { state: 'slam', timer: kind.windUp });
  else if (away > 3 && enemy.untilCharge <= 0 && isClear(enemy, hero, world.map.walls)) Object.assign(enemy, { state: 'aim', timer: kind.aim });
  else { enemy.state = 'run'; goTo(world, enemy, hero, world.toHero, kind.speed); }
}

// Runners who come to help the boss. They have no pages, or you could collect those without an end.
function callHelpers(world, boss, amount) {
  const { area } = world.map.streets[world.map.groups[boss.group].street];
  for (let number = 0; number < amount; number++) {
    const place = { kind: 'runner', x: number % 2 ? area.x + area.w - 2 : area.x + 2, y: area.y + 2 + Math.floor(number / 2), page: null };
    const helper = makeEnemy(world, place, { strength: Math.max(0, boss.strength - 1) }, boss.group);
    pushOut(world, helper);
    world.enemies.push(Object.assign(helper, { isHelper: true, alert: true, timer: .5, appeared: world.time }));
  }
  world.events.push({ type: 'noticed', x: boss.x, y: boss.y });
}

// Two people cannot stand in the same place
function keepApart(world) {
  const people = [world.hero, ...world.enemies.filter(({ beaten, isHigh }) => !beaten && !isHigh)];
  for (let i = 0; i < people.length; i++) {
    for (let j = i + 1; j < people.length; j++) {
      const a = people[i], b = people[j], room = a.radius + b.radius;
      if (Math.abs(a.y - b.y) >= room) continue;
      const away = distance(a, b);
      if (away >= room || world.wire.target === a || world.wire.target === b) continue;
      const way = away ? direction(a, b) : { x: 1, y: 0 }, push = room - away;
      // The hero does not get pushed around, the enemies give way
      const share = isStill(a) ? 0 : isStill(b) ? 1 : a === world.hero && !isBoss(b) ? 0 : .5;
      if (isStill(a) && isStill(b)) continue;
      // Past a thing that stands still they also slide a little to the side, or they would keep walking into it
      const side = isStill(a) || isStill(b) ? push * .5 : 0;
      a.x -= (way.x * push + way.y * side) * share; a.y -= (way.y * push - way.x * side) * share;
      b.x += (way.x * push - way.y * side) * (1 - share); b.y += (way.y * push + way.x * side) * (1 - share);
      if (share) pushOut(world, a);
      if (share < 1) pushOut(world, b);
    }
  }
}

/* ---------- The metro ----------
   A district that the game made has a station in every street. It takes the hero home, and from the safe house back to
   the last station that the hero passed. The one on the square of the boss is closed until the boss is beaten. */

const stopOf = ({ x, y }) => ({ x, y: y + .95 });               // where you stand to get in: right below the entrance

// The number of the station where the hero stands, or -1
function stationHere(world) {
  const last = world.map.streets.length - 1;
  return (world.map.stations ?? []).findIndex(station => distance(world.hero, stopOf(station)) < 1.2 && (station.street !== last || isBossBeaten(world)));
}

// 'home', 'back' or null when there is no metro here
function rideFrom(world) {
  if (isSafe(world, world.hero)) return world.station === null ? null : 'back';
  return stationHere(world) === -1 ? null : 'home';
}

function ride(world) {
  const way = rideFrom(world);
  if (!way || world.wire.state === 'swing') return;
  if (way === 'home') moveHero(world, world.map.start);
  else moveHero(world, stopOf(world.map.stations[world.station]));
  world.events.push({ type: 'ride', way });
}

function passStations(world) {
  const here = stationHere(world);
  if (here === -1 || here === world.station) return;
  world.station = here;
  world.events.push({ type: 'station' });
}

/* ---------- Auto-fight ----------
   In the streets that you have beaten, the hero can fight alone. It walks to the nearest enemy in any of them, pulls
   enemies in with the wire, and lets the moves and weapons do the rest. It never steps aside, so a player earns more.
   Supplies are only for when the health gets low. Then it takes those, or goes home to rest, whatever is closest. */

const TIRED = .35, RESTED = { home: .95, street: .6 };      // parts of the health. In the street a box or two is enough.
const AUTO_THINKS = .5;                        // seconds between two looks around

// The numbers of the streets where the hero can fight alone: all that are beaten, but not the square of the boss
const autoStreets = world => [...world.map.streets.keys()].slice(0, -1).filter(street => isStreetBeaten(world, street));

// What the hero does next: { place, reach } to walk there, { ride: true }, or null when auto-fight cannot go on
function autoPlan(world) {
  const { hero, map } = world, streets = autoStreets(world), nearest = places => nearestOf(world, places);
  if (!streets.length) return null;
  const streetOfEnemy = ({ group }) => map.groups[group].street, isHere = enemy => streets.includes(streetOfEnemy(enemy));
  const stations = (map.stations ?? []).filter(({ street }) => streets.includes(street));
  if (hero.isTired) {
    if (isSafe(world, hero)) return { place: hero, reach: 1 };
    const boxes = world.enemies.filter(enemy => !enemy.beaten && enemy.kind === 'stash' && isHere(enemy)), stops = stations.map(stopOf);
    const place = nearest([...boxes, ...stops, map.start]);
    if (stops.includes(place) && distance(hero, place) < .5) return { ride: true };
    return { place, reach: boxes.includes(place) ? 1.2 : .3 };
  }
  if (isSafe(world, hero) && world.station !== null && streets.includes(map.stations[world.station].street)) return { ride: true };
  const enemies = world.enemies.filter(enemy => !enemy.beaten && !enemy.isHigh && !isBoss(enemy) && !isExtra(enemy) &&
    (isHere(enemy) || (enemy.alert && distance(enemy, hero) < 3)));
  if (enemies.length) return { place: nearest(enemies), reach: 1.2 };
  // Nobody there: wait at the place of the group that was beaten last. The others come back first.
  const all = world.enemies.filter(enemy => !enemy.once && !isExtra(enemy) && isHere(enemy));
  return all.length ? { place: all.reduce((last, enemy) => (world.back[enemy.group] > world.back[last.group] ? enemy : last)).home, reach: .3 } : null;
}

// The way the hero walks by itself. Ends auto-fight when there is nothing to do.
function stepAuto(world) {
  const { hero } = world, part = hero.health / maxHealth(hero);
  hero.isTired = part < TIRED || (Boolean(hero.isTired) && part < RESTED[isSafe(world, hero) ? 'home' : 'street']);
  const isOld = !world.plan || world.time - world.plan.time > AUTO_THINKS || world.plan.place.beaten || world.plan.isTired !== hero.isTired;
  if (isOld) {
    const plan = autoPlan(world);
    world.plan = null;
    if (!plan) { world.auto = false; return { x: 0, y: 0 }; }
    if (plan.ride) { ride(world); return { x: 0, y: 0 }; }
    // Around the boxes, barrels and turrets. When they close off the way, the hero may break them.
    const things = world.enemies.filter(enemy => !enemy.beaten && isStill(enemy) && enemy !== plan.place).map(({ x, y, radius }) => ({ x: x - radius, y: y - radius, w: 2 * radius, h: 2 * radius }));
    let routes = makeRoutes(world, plan.place, things);
    const isShut = stepsTo(routes, hero) === Infinity;
    if (isShut) routes = makeRoutes(world, plan.place);
    world.plan = { ...plan, time: world.time, isTired: hero.isTired, routes, isShut };
  }
  const { place, reach, routes } = world.plan;
  if (!hero.isTired) autoWire(world);
  return distance(hero, place) < reach ? { x: 0, y: 0 } : wayTo(world, hero, place, routes);
}

// Pulls somebody in, but wakes nobody in a street that is not beaten yet
function autoWire(world) {
  if (world.noWire || world.wire.state !== 'ready' || world.wire.wait > 0) return;
  const target = wireTarget(world);
  if (!target || isStill(target) || isBoss(target)) return;
  const { street } = world.map.groups[target.group];
  if (target.alert || (street < world.map.streets.length - 1 && isStreetBeaten(world, street))) throwWire(world, true);
}

/* ---------- One step ---------- */

function openChests(world) {
  if (world.noChests) return;
  for (const chest of world.map.chests) {
    const middle = { x: chest.x + chest.w / 2, y: chest.y + chest.h / 2 };
    if (world.opened.has(chest.id) || !isInside(world.hero, chest, .75)) continue;
    world.opened.add(chest.id);
    world.events.push({ type: 'chest', id: chest.id, gives: chest.gives, ...middle });
  }
}


// input: { x, y } is where the thumb points, at most 1 long. `wire` is false, true for the nearest
// enemy, { at } for a tapped place in the street, or an arrow { x, y } to aim. `ride` takes the metro. With auto-fight on, x and y
// do not matter. The events of this step are in world.events afterwards.
function step(world, input) {
  const { hero } = world;
  world.events = [];
  world.time += STEP_TIME;
  if (hero.health <= 0) return;                // screen.js decides what happens next

  let { x, y } = input;
  if (input.ride) ride(world);
  if (world.auto) ({ x, y } = stepAuto(world));
  if ((x || y) && world.wire.state !== 'swing') {
    walk(world, hero, x, y, HERO.speed * speedOf(hero));
    hero.look = Math.atan2(y, x);
  }
  const recovery = recoveryOf(hero) + (isSafe(world, hero) ? maxHealth(hero) * SAFE_HEAL : 0);
  hero.health = Math.min(maxHealth(hero), hero.health + recovery * STEP_TIME);

  // The routes to the hero only need a new look a few times a second
  world.routesAge += STEP_TIME;
  if (world.routesAge > .25) {
    world.routesAge = 0;
    if (world.enemies.some(({ alert, kind }) => alert && !ENEMIES[kind].bulletSpeed)) world.toHero = makeRoutes(world, hero);
  }

  if (input.wire) throwWire(world, input.wire);
  stepWire(world);
  const target = stepWeapons(world);
  if (target) hero.look = Math.atan2(target.y - hero.y, target.x - hero.x);
  stepRespawns(world);
  for (const enemy of world.enemies) stepEnemy(world, enemy);
  keepApart(world);
  stepBullets(world);
  openChests(world);
  passStations(world);
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') {
  module.exports = { STEP_TIME, WEAPONS, MOVES, WIRE, ENEMIES, LEVELS, PEEK, RESPAWN, NIGHT, OLD_TOWN, makeWorld, makeRoutes, wayTo, step, wireTarget, wirePost,
    returnToSafeHouse, giveWeapons, distance, isClear, isInside, crosses, maxHealth, damageOf, speedOf, recoveryOf, strengthOf, needsOf, streetOf, isStreetBeaten,
    isBossBeaten, nextGoal, nextCorner, isOnIsland, isBoss, isExtra, isSafe, hurtEnemy, stepsTo, walkTo, autoStreets, rideFrom, stopOf, streetAt };
}
