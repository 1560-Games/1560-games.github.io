/*
  1560 Games Space Jellyfish, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules. A swarm of space jellyfish comes down, and you shoot them before they land.
  With two players ('duo') the swarm floats in the middle. One rocket is at the bottom and one at the top, upside down.
  Half of the swarm goes to each. Everything that goes to the top player, or stands there, has up: true.
  Nothing here touches the page. The board is 100 wide and 140 high (176 for two), times are in seconds. The world is:
    rule        'plain', 'duo' or one of the variants: 'divers', 'split', 'sharp' or 'open'
    level       the line of LEVELS in game.js
    seed        the dice for the shape of every swarm; the same seed gives the same swarms
    ships       one per player, the second one is at the top: { x, wanted, safe, reload, triple, trigger }
                  wanted: where the finger is. safe: how long it cannot be hit. triple: how long it shoots three
                  at a time. trigger: only in 'sharp', the player let go and wants one shot.
    lives       rockets left, for both players together
    swarm       [{ column, row, kind, arrive, up }]. Row 0 is the furthest from the rocket. kind 0 is worth most. arrive: how far it still is from its place
    total       how many jellyfish this swarm started with
    drift       { x, y, way }: how far the swarm has moved from its first place, and which way it goes.
                  The half that goes up is a mirror image: it moves the other way
    loose       jellyfish that left the swarm: { kind, x, y, right, down, isYoung, column, row, up }
    shots       yours: { x, y, right, player }
    stings      theirs: { x, y, up }
    clouds      small blocks that stop stings: { x, y }
    comet       null or { x, right }
    stingIn, cometIn, diveIn, rest   seconds until the next one. rest: the break between two swarms
    wave, score, beaten
    combo       in 'sharp': hits in a row
    over        null, or why it ended: 'lives' or 'landed'
*/

const FIELD = { width: 100, height: 140 };
const SHIP_Y = 126, SHIP_SPEED = 150, SHIP_REACH = 3;       // reach: how near something must be to hit it
const SHOT_SPEED = 120, RELOAD = .2;
const GAP_X = 10.6, GAP_Y = 9.6, JELLY = 3.9;               // room per jellyfish, and its radius
const TOP = 17, EDGE = 5.5, STEP_DOWN = 3.6;
const POINTS = [30, 20, 10], YOUNG_POINTS = 5, COMET_POINTS = 100, WAVE_POINTS = 100;
const COMET_Y = 9, COMET_SPEED = 26, TRIPLE = 8;
const FASTER = .07, FASTEST = 20;                           // per swarm, and after how many it stops
const REST = 1.6, SAFE = 2.2, MOST_LIVES = 5, MOST_COMBO = 10;

// For two: a higher board, with room for a finger behind each rocket. first: from the middle to the first row.
// diveFrom, diveEvery: from which swarm on jellyfish dive, and seconds in between. stings: how many times as many as for one.
const DUO = { height: 176, edge: 22, first: 8.5, stepDown: 1.5, diveFrom: 2, diveEvery: 7, stings: 1.4 };

const isDuo = world => world.rule === 'duo';
const fieldOf = world => (isDuo(world) ? { width: FIELD.width, height: DUO.height } : FIELD);
const wayOf = ({ up }) => (up ? -1 : 1);                    // 1: down to the first player, -1: up to the second
const shipY = (world, up) => (!isDuo(world) ? SHIP_Y : up ? DUO.edge : DUO.height - DUO.edge);
const cometY = world => (isDuo(world) ? DUO.height / 2 : COMET_Y);
// How far something still has to go to the rocket on its side
const distanceToShip = (world, { y, up }) => (shipY(world, up) - y) * wayOf({ up });

const near = (a, b, x, y = x) => Math.abs(a.x - b.x) < x && Math.abs(a.y - b.y) < y;

function middleOf(world, { column, row, arrive, up }) {
  const { drift, level } = world, way = wayOf({ up }), side = (column - (level.columns - 1) / 2) * GAP_X + drift.x;
  // For two, each half comes in from its own side of the board
  if (isDuo(world)) return { x: FIELD.width / 2 + way * (side - arrive * 100), y: DUO.height / 2 + way * (DUO.first + row * GAP_Y + drift.y) };
  return { x: FIELD.width / 2 + side, y: TOP + row * GAP_Y + drift.y - arrive * 75 };
}

function makeJellyWorld({ level, rule, seed, players = 1 }) {
  const world = {
    rule, level, seed, thrown: 0, lives: level.lives,
    ships: Array.from({ length: players }, (_, i) => {
      const x = FIELD.width / 2;
      return { x, up: i > 0, wanted: x, safe: 0, reload: 0, triple: 0, trigger: false };
    }),
    swarm: [], total: 0, drift: { x: 0, y: 0, way: 1 }, loose: [], shots: [], stings: [], clouds: [],
    comet: null, stingIn: 1, cometIn: 14, diveIn: 3, rest: 0, wave: 0, score: 0, beaten: 0, combo: 0, over: null
  };
  nextSwarm(world);
  return world;
}

const throwDice = world => seededRandom(world.seed, 1000 + world.thrown++);

/* ---------- The swarm ---------- */

// The shapes a swarm can have. Each says whether there is a jellyfish at a place. `side` counts from the middle.
const SHAPES = [
  () => true,
  ({ column, row }) => (column + row) % 2 === 0 || row === 0,
  ({ side, row, rows }) => side <= rows - row,                               // a point at the bottom
  ({ side, row }) => side > 1 || row % 2 === 0,                               // holes in the middle
  ({ column }) => column % 3 !== 2,                                           // pillars
  ({ side, row }) => side + .6 >= row * .8 || row === 0                       // an arch
];

function nextSwarm(world) {
  const { columns, rows } = world.level;
  world.wave++;
  // The first swarm is always a full one. Later ones depend only on the seed and the number of the swarm.
  const shape = SHAPES[world.wave === 1 ? 0 : Math.floor(seededRandom(world.seed, world.wave) * SHAPES.length)];
  world.swarm = [];
  for (const up of isDuo(world) ? [false, true] : [false]) for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    const side = Math.abs(column - (columns - 1) / 2);
    if (shape({ column, row, side, rows })) world.swarm.push({ column, row, kind: row === 0 ? 0 : row <= rows / 2 ? 1 : 2, arrive: 1, up });
  }
  world.total = world.swarm.length;
  world.drift = { x: 0, y: Math.min(5, world.wave - 1) * (isDuo(world) ? 1 : 3), way: 1 };
  world.stings = [];
  world.rest = REST;
  world.diveIn = 3;
  world.clouds = world.rule === 'open' ? [] : world.ships.flatMap(({ up }) => makeClouds(world, up));
}

// Three puffy clouds of small blocks, 2 by 2, or two for each player. Each number is where a row starts and ends.
const CLOUD_ROWS = [[3, 4], [1, 5], [0, 7], [0, 7], [1, 6]];
function makeClouds(world, up) {
  const blocks = [];
  for (const left of isDuo(world) ? [20, 64] : [14, 42, 70]) for (const [y, [from, to]] of CLOUD_ROWS.entries()) {
    for (let x = from; x <= to; x++) blocks.push({ x: left + x * 2 + 1, y: shipY(world, up) + wayOf({ up }) * (y * 2 - 19) });
  }
  return blocks;
}

// Every swarm is a little faster than the one before, in all it does
const paceOf = ({ level, wave }) => level.pace * (1 + Math.min(wave - 1, FASTEST) * FASTER);

// The fewer are left, the faster they go
function swarmSpeed(world) {
  const gone = 1 - world.swarm.length / world.total;
  return paceOf(world) * (5.5 + 24 * gone ** 3);
}

function moveSwarm(world, seconds) {
  const { drift, swarm } = world;
  drift.x += drift.way * swarmSpeed(world) * seconds;
  const places = swarm.map(jelly => ({ ...middleOf(world, jelly), up: jelly.up }));
  if (places.some(({ x, up }) => (drift.way * wayOf({ up }) > 0 ? x > FIELD.width - EDGE : x < EDGE))) {
    drift.way = -drift.way;
    drift.y += isDuo(world) ? DUO.stepDown : STEP_DOWN;
  }
  if (places.some(place => distanceToShip(world, place) < 26)) {               // they float right through the clouds
    world.clouds = world.clouds.filter(block => !places.some(place => near(block, place, JELLY)));
  }
  if (places.some(place => distanceToShip(world, place) < 7)) world.over = 'landed';
}

// Somebody on the outside of the swarm lets go of a sting. Often it is the one closest to a rocket.
function dropSting(world) {
  const ready = world.swarm.filter(({ arrive }) => !arrive);
  if (!ready.length) return;
  const ship = world.ships[Math.floor(throwDice(world) * world.ships.length)], { up } = ship, way = wayOf(ship);
  if (world.stings.filter(sting => wayOf(sting) === way).length >= mostStings(world)) return;
  // The outermost one of every column. For two that can be one of the other half: nobody is ever safe.
  const outer = new Map();
  for (const jelly of ready) {
    const place = middleOf(world, jelly), column = isDuo(world) ? Math.round(place.x / GAP_X) : jelly.column;
    if (!outer.has(column) || (place.y - outer.get(column).y) * way > 0) outer.set(column, place);
  }
  const places = [...outer.values()];
  if (throwDice(world) < .4) places.sort((a, b) => Math.abs(a.x - ship.x) - Math.abs(b.x - ship.x));
  else places.unshift(places[Math.floor(throwDice(world) * places.length)]);
  world.stings.push({ x: places[0].x, y: places[0].y + way * JELLY, up });
}

// How many stings may fall towards one rocket at the same time
const mostStings = ({ level, wave }) => level.stings + Math.floor(wave / 3);

/* ---------- Jellyfish on their own ---------- */

function startDive(world) {
  const ready = world.swarm.filter(({ arrive }) => !arrive);
  if (!ready.length) return [];
  const jelly = ready[Math.floor(throwDice(world) * ready.length)], place = middleOf(world, jelly);
  world.swarm.splice(world.swarm.indexOf(jelly), 1);
  world.loose.push({ ...jelly, ...place, right: 0, down: 12, isYoung: false });
  return [{ type: 'dive' }];
}

function moveLoose(world, seconds) {
  for (const jelly of world.loose) {
    if (jelly.isYoung) {
      if (jelly.x < 3 || jelly.x > FIELD.width - 3) jelly.right = Math.abs(jelly.right) * (jelly.x < 3 ? 1 : -1);
    } else {                                                // a diver turns towards the rocket on its side, but not quickly
      const ship = world.ships[jelly.up ? 1 : 0];
      jelly.right = Math.max(-24, Math.min(24, jelly.right + Math.sign(ship.x - jelly.x) * 45 * seconds));
      jelly.down = Math.min(42 * world.level.pace, jelly.down + 40 * seconds);
    }
    jelly.x += jelly.right * seconds;
    jelly.y += wayOf(jelly) * jelly.down * seconds;
  }
  world.loose = world.loose.filter(jelly => {
    if (jelly.y > -5 && jelly.y < fieldOf(world).height + 5) return true;
    // A diver that missed comes back to its own place in the swarm, the way the swarm came
    if (!jelly.isYoung) world.swarm.push({ column: jelly.column, row: jelly.row, kind: jelly.kind, arrive: 1, up: jelly.up });
    return false;
  });
}

/* ---------- Shooting ---------- */

function shoot(world, player) {
  const ship = world.ships[player];
  for (const right of ship.triple > 0 ? [-22, 0, 22] : [0]) world.shots.push({ x: ship.x, y: shipY(world, ship.up) - wayOf(ship) * 5, right, player });
  ship.reload = RELOAD;
  return [{ type: 'shoot' }];
}

function addPoints(world, points, place) {
  if (world.rule === 'sharp') points *= world.combo = Math.min(MOST_COMBO, world.combo + 1);
  world.score += points;
  return { ...place, points };
}

// What a shot hits: returns the events, or null if it goes on
function hitBy(world, shot) {
  const { swarm, loose, comet } = world, high = cometY(world);
  if (comet && near(shot, { x: comet.x, y: high }, 5, 3.5)) {
    world.comet = null;
    if (world.rule !== 'sharp') world.ships[shot.player].triple = TRIPLE;     // there a miss would cost you
    return [{ type: 'comet', ...addPoints(world, COMET_POINTS, { x: comet.x, y: high }) }];
  }
  const flying = loose.find(jelly => near(shot, jelly, jelly.isYoung ? 3 : JELLY + .4));
  if (flying) {
    loose.splice(loose.indexOf(flying), 1);
    world.beaten++;
    return [{ type: 'hit', kind: flying.kind, ...addPoints(world, flying.isYoung ? YOUNG_POINTS : POINTS[flying.kind] * 2, { x: flying.x, y: flying.y }) }];
  }
  const jelly = swarm.find(jelly => near(shot, middleOf(world, jelly), JELLY));
  if (!jelly) return null;
  const place = middleOf(world, jelly);
  swarm.splice(swarm.indexOf(jelly), 1);
  world.beaten++;
  if (world.rule === 'split' && jelly.kind === 0) {
    for (const way of [-1, 1]) loose.push({ kind: jelly.kind, x: place.x + way * 2, y: place.y, right: way * (8 + 8 * throwDice(world)), down: 13 * paceOf(world), isYoung: true });
  }
  return [{ type: 'hit', kind: jelly.kind, ...addPoints(world, POINTS[jelly.kind], place) }];
}

function moveShots(world, seconds) {
  const events = [];
  world.shots = world.shots.filter(shot => {
    shot.y -= wayOf(world.ships[shot.player]) * SHOT_SPEED * seconds;
    shot.x += shot.right * seconds;
    const hit = hitBy(world, shot);
    if (hit) { events.push(...hit); return false; }
    if (shot.y > -2 && shot.y < fieldOf(world).height + 2) return true;
    world.combo = 0;                                        // a miss
    return false;
  });
  return events;
}

/* ---------- Your rockets ---------- */

function moveShips(world, seconds) {
  const events = [], isSharp = world.rule === 'sharp';
  for (const [player, ship] of world.ships.entries()) {
    const way = Math.max(4, Math.min(FIELD.width - 4, ship.wanted)) - ship.x;
    ship.x += Math.sign(way) * Math.min(Math.abs(way), SHIP_SPEED * seconds);
    ship.safe = Math.max(0, ship.safe - seconds);
    ship.reload = Math.max(0, ship.reload - seconds);
    ship.triple = Math.max(0, ship.triple - seconds);
    if (world.rest > 0 || ship.reload > 0) continue;
    if (isSharp) {
      // One shot when you let go, as soon as the rocket is where your finger was
      if (!ship.trigger || Math.abs(way) > .5) continue;
      ship.trigger = false;
      events.push(...shoot(world, player));
    } else {
      const flying = world.shots.filter(shot => shot.player === player && shot.right === 0).length;
      if (flying < world.level.shots) events.push(...shoot(world, player));
    }
  }
  return events;
}

// Is a rocket hit by a sting or a jellyfish?
function hitShips(world) {
  const events = [];
  for (const ship of world.ships) {
    const place = { x: ship.x, y: shipY(world, ship.up) };
    if (ship.safe > 0 || world.over) continue;
    const sting = world.stings.find(sting => near(sting, place, SHIP_REACH, 3.5));
    const jelly = world.loose.find(jelly => near(jelly, place, SHIP_REACH + (jelly.isYoung ? .8 : 3)));
    if (!sting && !jelly) continue;
    if (jelly) {
      world.loose.splice(world.loose.indexOf(jelly), 1);
      world.beaten++;
    }
    world.lives--;
    world.stings = world.stings.filter(sting => wayOf(sting) !== wayOf(ship));
    ship.safe = SAFE;
    ship.triple = 0;
    events.push({ type: 'lost', ...place });
    if (!world.lives) world.over = 'lives';
  }
  return events;
}

/* ---------- One small step ---------- */

function playJelly(world, seconds) {
  if (world.over) return [];
  const events = [];
  world.rest = Math.max(0, world.rest - seconds);
  events.push(...moveShips(world, seconds), ...moveShots(world, seconds));
  for (const jelly of world.swarm) if (jelly.arrive) jelly.arrive = Math.max(0, jelly.arrive - seconds / 1.3);

  if (world.rest === 0 && world.swarm.length) moveSwarm(world, seconds);
  moveLoose(world, seconds);

  const stingSpeed = world.level.stingSpeed * paceOf(world) / world.level.pace;
  world.stings = world.stings.filter(sting => {
    sting.y += wayOf(sting) * stingSpeed * seconds;
    if (world.clouds.some(block => near(sting, block, 1.4))) {
      world.clouds = world.clouds.filter(block => Math.hypot(sting.x - block.x, sting.y - block.y) > 2.5);
      return false;
    }
    return sting.y > 0 && sting.y < fieldOf(world).height;
  });

  if (world.rest === 0) {
    if ((world.stingIn -= seconds) <= 0) {
      world.stingIn = (.35 + throwDice(world) * 1.1) / paceOf(world) / (isDuo(world) ? DUO.stings : 1);
      if (world.stings.length < mostStings(world) * world.ships.length) dropSting(world);
    }
    if ((world.rule === 'divers' || (isDuo(world) && world.wave >= DUO.diveFrom)) && (world.diveIn -= seconds) <= 0) {
      world.diveIn = (isDuo(world) ? DUO.diveEvery : 3) / paceOf(world);
      events.push(...startDive(world));
    }
    if (!world.comet && (world.cometIn -= seconds) <= 0) {
      const fromLeft = throwDice(world) < .5;
      world.comet = { x: fromLeft ? -6 : FIELD.width + 6, right: fromLeft ? COMET_SPEED : -COMET_SPEED };
      world.cometIn = 16 + throwDice(world) * 10;
      events.push({ type: 'appear' });
    }
  }
  if (world.comet) {
    world.comet.x += world.comet.right * seconds;
    if (world.comet.x < -7 || world.comet.x > FIELD.width + 7) world.comet = null;
  }

  events.push(...hitShips(world));
  if (world.over) return [...events, { type: 'over' }];

  if (!world.swarm.length && !world.loose.length) {
    world.score += WAVE_POINTS;
    if (world.wave % 3 === 0) world.lives = Math.min(MOST_LIVES, world.lives + 1);
    nextSwarm(world);
    events.push({ type: 'wave' });
  }
  return events;
}
