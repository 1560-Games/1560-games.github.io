/*
  1560 Games Space Gravel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules. You fly between drifting rocks and shoot them to gravel. Nothing here touches the page.
  The board is 100 wide and 140 high. What leaves on one side comes back on the other. Angles are in radians:
  0 is up, and it goes on clockwise. Times are in seconds. The world is:
    rule        'plain' or one of the variants: 'walls', 'star', 'anchor' or 'still'
    level       the line of LEVELS in game.js
    players     1 or 2
    seed        the dice; the same seed gives the same rocks
    ships       one per player: { x, y, right, down, angle, aim, push, turn, safe, reload, shield }
                  aim: the angle the finger asks for, or null. push: how hard the engine works, from 0 to 1.
                  turn: -1 or 1 while a turning key is down. shield: stops one hit.
    lives       rockets left, for both players together
    rocks       [{ x, y, right, down, size, spin, seed }], size 3 is large and 1 is small
    shots       yours: { x, y, right, down, left, player }
    drone       null or { x, y, right, down, reload, left }: a lost machine that shoots at you
    sparks      its shots: { x, y, right, down, left }
    gift        null or { x, y, left }: a shield to pick up
    droneIn, giftIn, rest    seconds until the next one. rest: the break between two waves
    wave, score, beaten
    over        null or 'lives'
*/

const FIELD = { width: 100, height: 140 };
const ROCK = [0, 3.2, 6, 9.6], ROCK_POINTS = [0, 100, 50, 20], DRONE_POINTS = 200, GIFT_POINTS = 50, WAVE_POINTS = 100;
const SHIP = 2.4, DRONE = 4, GIFT = 3.5, STAR_SIZE = 5;     // how large everything is, from its middle
const TURN_SPEED = 9, KEY_TURN = 4.2, ENGINE = 75, SLOW_DOWN = .7, TOP_SPEED = 52;
const SHOT_SPEED = 95, SHOT_TIME = .85, MOST_SHOTS = 5, RELOAD = .2;
const SPARK_SPEED = 38, SPARK_TIME = 2.6, GIFT_TIME = 12;
const REST = 1.4, SAFE = 2.6, MOST_LIVES = 5, MOST_ROCKS = 9;
const FASTER = .06, FASTEST = 16;                            // per wave, and after how many it stops
const STILL = .06;                                           // in 'still': how fast time goes when you do nothing
const PULL = 900;                                            // of the star, in 'star'
const MIDDLE = { x: FIELD.width / 2, y: FIELD.height / 2 };

// The shortest way from one place to another, which may be through the edge
function wayTo(world, from, to) {
  let right = to.x - from.x, down = to.y - from.y;
  if (world.rule !== 'walls') {
    right -= Math.round(right / FIELD.width) * FIELD.width;
    down -= Math.round(down / FIELD.height) * FIELD.height;
  }
  return { right, down, far: Math.hypot(right, down) };
}
const touches = (world, a, b, reach) => wayTo(world, a, b).far < reach;

function makeGravelWorld({ level, rule, seed, players = 1 }) {
  const world = {
    rule, players, level, seed, thrown: 0, lives: level.lives,
    ships: Array.from({ length: players }, (_, i) => ({
      ...startPlace({ players, rule }, i), right: 0, down: 0, angle: 0, aim: null, push: 0, turn: 0, safe: SAFE, reload: 0, shield: false
    })),
    rocks: [], shots: [], drone: null, sparks: [], gift: null, droneIn: level.drone, giftIn: 15, rest: 0,
    wave: 0, score: 0, beaten: 0, over: null
  };
  nextWave(world);
  return world;
}

// In the middle, or well below the star
const startPlace = (world, i) => ({ x: FIELD.width * (i + 1) / (world.players + 1), y: world.rule === 'star' ? 112 : MIDDLE.y });
const throwDice = world => seededRandom(world.seed, 5000 + world.thrown++);
const polar = (angle, length) => ({ right: Math.sin(angle) * length, down: -Math.cos(angle) * length });

// Every wave is a little faster than the one before
const paceOf = ({ level, wave }) => level.pace * (1 + Math.min(wave - 1, FASTEST) * FASTER);

/* ---------- Rocks ---------- */

// Every rock has its own dice. So the same rock always breaks in the same two pieces.
function makeRock(world, place, size, seed, angle) {
  const dice = i => seededRandom(seed, i), fast = (5 + dice(1) * 6) * (4.4 - size) * .62 * paceOf(world);
  return { ...place, ...polar(angle ?? dice(2) * 2 * Math.PI, fast), size, spin: (dice(3) - .5) * 1.6, seed };
}

function nextWave(world) {
  world.wave++;
  const amount = Math.min(MOST_ROCKS, world.level.rocks + world.wave - 1);
  for (let i = 0; i < amount; i++) {
    const seed = Math.floor(seededRandom(world.seed, world.wave * 50 + i) * 2 ** 31), dice = seededRandom(seed, 0);
    // They start at the edge, so never on top of you. In 'walls' just inside it.
    const inside = world.rule === 'walls' ? ROCK[3] + 1 : 0, isSide = i % 2 === 0;
    const place = isSide ? { x: i % 4 ? FIELD.width - inside : inside, y: ROCK[3] + dice * (FIELD.height - 2 * ROCK[3]) }
      : { x: ROCK[3] + dice * (FIELD.width - 2 * ROCK[3]), y: i % 4 === 1 ? inside : FIELD.height - inside };
    // If you cannot fly away, every other rock comes more or less at you
    const aimed = Math.atan2(MIDDLE.x - place.x, place.y - MIDDLE.y) + (seededRandom(seed, 4) - .5) * .5;
    world.rocks.push(makeRock(world, place, 3, seed, world.rule === 'anchor' && i % 2 ? aimed : undefined));
  }
  world.rest = REST;
}

function breakRock(world, rock) {
  world.rocks.splice(world.rocks.indexOf(rock), 1);
  world.beaten++;
  if (rock.size === 1) return;
  const way = Math.atan2(rock.right, -rock.down);
  for (const side of [-1, 1]) {
    const seed = Math.floor(seededRandom(rock.seed, 10 + side) * 2 ** 31), angle = way + side * (.5 + seededRandom(seed, 5) * .7);
    const { right, down } = polar(angle, rock.size * .8);
    world.rocks.push(makeRock(world, { x: rock.x + right, y: rock.y + down }, rock.size - 1, seed, angle));
  }
}

/* ---------- Flying ---------- */

function move(world, thing, seconds, size = 0) {
  thing.x += thing.right * seconds;
  thing.y += thing.down * seconds;
  if (world.rule === 'walls') {
    for (const [place, speed, most] of [['x', 'right', FIELD.width], ['y', 'down', FIELD.height]]) {
      if (thing[place] < size) { thing[place] = size; thing[speed] = Math.abs(thing[speed]); }
      if (thing[place] > most - size) { thing[place] = most - size; thing[speed] = -Math.abs(thing[speed]); }
    }
  } else {
    thing.x = (thing.x + FIELD.width) % FIELD.width;
    thing.y = (thing.y + FIELD.height) % FIELD.height;
  }
}

// The star in the middle pulls at everything, harder when you are near
function pull(world, thing, seconds, strength = 1) {
  if (world.rule !== 'star') return;
  const right = MIDDLE.x - thing.x, down = MIDDLE.y - thing.y, far = Math.max(9, Math.hypot(right, down));
  const force = PULL * strength / far ** 2 * seconds;
  thing.right += right / far * force;
  thing.down += down / far * force;
}

// The difference between two angles, the short way around: from -PI to PI
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

function flyShip(world, ship, seconds) {
  if (ship.aim !== null) {
    const way = turnTo(ship.angle, ship.aim);
    ship.angle += Math.sign(way) * Math.min(Math.abs(way), TURN_SPEED * seconds);
  }
  ship.angle += ship.turn * KEY_TURN * seconds;
  ship.safe = Math.max(0, ship.safe - seconds);
  ship.reload = Math.max(0, ship.reload - seconds);
  if (world.rule === 'anchor') return;
  const { right, down } = polar(ship.angle, ENGINE * ship.push * seconds);
  ship.right += right;
  ship.down += down;
  if (ship.safe === 0) pull(world, ship, seconds);
  const slower = Math.exp(-SLOW_DOWN * seconds) * Math.min(1, TOP_SPEED / Math.hypot(ship.right, ship.down));
  ship.right *= slower;
  ship.down *= slower;
  move(world, ship, seconds, SHIP);
}

function shoot(world, player) {
  const ship = world.ships[player], { right, down } = polar(ship.angle, 1);
  if (ship.reload > 0 || world.shots.filter(shot => shot.player === player).length >= MOST_SHOTS) return [];
  ship.reload = RELOAD;
  world.shots.push({
    x: ship.x + right * 4, y: ship.y + down * 4, right: right * SHOT_SPEED + ship.right * .5, down: down * SHOT_SPEED + ship.down * .5,
    left: SHOT_TIME, player
  });
  return [{ type: 'shoot' }];
}

function moveShots(world, seconds) {
  const events = [];
  world.shots = world.shots.filter(shot => {
    pull(world, shot, seconds, 3);
    move(world, shot, seconds);
    shot.left -= seconds;
    if (world.rule === 'star' && touches(world, shot, MIDDLE, STAR_SIZE)) return false;
    if (world.drone && touches(world, shot, world.drone, DRONE)) {
      events.push({ type: 'drone', x: world.drone.x, y: world.drone.y, points: DRONE_POINTS });
      world.score += DRONE_POINTS;
      world.drone = null;
      return false;
    }
    const rock = world.rocks.find(rock => touches(world, shot, rock, ROCK[rock.size] + .4));
    if (!rock) return shot.left > 0;
    world.score += ROCK_POINTS[rock.size];
    events.push({ type: 'hit', x: rock.x, y: rock.y, size: rock.size });
    breakRock(world, rock);
    return false;
  });
  return events;
}

/* ---------- The drone, and the shield to pick up ---------- */

function playDrone(world, seconds) {
  const { drone, level } = world, events = [];
  if (!drone) {
    if (world.rest > 0 || (world.droneIn -= seconds) > 0) return events;
    const fromLeft = throwDice(world) < .5;
    world.drone = { x: fromLeft ? 1 : FIELD.width - 1, y: 15 + throwDice(world) * 110, right: (fromLeft ? 14 : -14) * level.pace, down: (throwDice(world) - .5) * 14, reload: 1.6, left: 14 };
    world.droneIn = level.drone * (.7 + throwDice(world) * .6) * level.pace / paceOf(world);
    return [{ type: 'appear' }];
  }
  move(world, drone, seconds, DRONE);
  if ((drone.left -= seconds) <= 0) world.drone = null;       // it gives up and leaves
  if ((drone.reload -= seconds) <= 0) {
    drone.reload = 1.9 / level.pace;
    const ship = world.ships[Math.floor(throwDice(world) * world.ships.length)], { right, down } = wayTo(world, drone, ship);
    const angle = Math.atan2(right, -down) + (throwDice(world) - .5) * level.miss;
    world.sparks.push({ x: drone.x, y: drone.y, ...polar(angle, SPARK_SPEED), left: SPARK_TIME });
    events.push({ type: 'spark' });
  }
  return events;
}

function playGift(world, seconds) {
  const { gift } = world;
  if (world.rule === 'anchor') return [];                     // you could not fly to it
  if (!gift) {
    if (world.rest > 0 || (world.giftIn -= seconds) > 0) return [];
    world.gift = { x: 10 + throwDice(world) * 80, y: 12 + throwDice(world) * 24 + (throwDice(world) < .5 ? 0 : 92), left: GIFT_TIME };
    world.giftIn = 22 + throwDice(world) * 14;
    return [];
  }
  if ((gift.left -= seconds) <= 0) { world.gift = null; return []; }
  const ship = world.ships.find(ship => touches(world, ship, gift, GIFT + SHIP));
  if (!ship) return [];
  ship.shield = true;
  world.gift = null;
  world.score += GIFT_POINTS;
  return [{ type: 'gift', x: gift.x, y: gift.y, points: GIFT_POINTS }];
}

/* ---------- Bumping ---------- */

function hitShips(world) {
  const events = [];
  for (const [player, ship] of world.ships.entries()) {
    if (ship.safe > 0 || world.over) continue;
    const rock = world.rocks.find(rock => touches(world, ship, rock, ROCK[rock.size] + SHIP - .5));
    const spark = world.sparks.find(spark => touches(world, ship, spark, SHIP + .5));
    const isDrone = world.drone && touches(world, ship, world.drone, DRONE + SHIP - .5);
    const isStar = world.rule === 'star' && touches(world, ship, MIDDLE, STAR_SIZE + SHIP - 1);
    if (!rock && !spark && !isDrone && !isStar) continue;

    if (rock) breakRock(world, rock);
    if (spark) world.sparks.splice(world.sparks.indexOf(spark), 1);
    if (isDrone) world.drone = null;
    if (ship.shield && !isStar) {
      ship.shield = false;
      ship.safe = 1.2;
      events.push({ type: 'shield', x: ship.x, y: ship.y });
      continue;
    }
    events.push({ type: 'lost', x: ship.x, y: ship.y });
    if (!--world.lives) { world.over = 'lives'; continue; }
    // A new rocket, in the calmest of a few places
    const roomAt = place => Math.min(99, ...world.rocks.map(rock => wayTo(world, place, rock).far - ROCK[rock.size]));
    const places = [startPlace(world, player), { x: 25, y: 30 }, { x: 75, y: 30 }, { x: 25, y: 110 }, { x: 75, y: 110 }];
    const place = world.rule === 'anchor' || roomAt(places[0]) > 16 ? places[0] : places.sort((a, b) => roomAt(b) - roomAt(a))[0];
    Object.assign(ship, place, { right: 0, down: 0, safe: SAFE, shield: false });
  }
  return events;
}

/* ---------- One small step ---------- */

function playGravel(world, seconds) {
  if (world.over) return [];
  // In 'still', time only really goes on while you steer
  if (world.rule === 'still' && !world.ships.some(ship => ship.aim !== null || ship.turn || ship.push)) seconds *= STILL;
  const events = [];
  world.rest = Math.max(0, world.rest - seconds);
  for (const [player, ship] of world.ships.entries()) {
    flyShip(world, ship, seconds);
    events.push(...shoot(world, player));
  }
  for (const rock of world.rocks) move(world, rock, seconds, ROCK[rock.size]);
  events.push(...moveShots(world, seconds), ...playDrone(world, seconds), ...playGift(world, seconds));
  world.sparks = world.sparks.filter(spark => {
    move(world, spark, seconds);
    return (spark.left -= seconds) > 0;
  });
  events.push(...hitShips(world));
  if (world.over) return [...events, { type: 'over' }];

  if (!world.rocks.length) {
    world.score += WAVE_POINTS;
    if (world.wave % 3 === 0) world.lives = Math.min(MOST_LIVES, world.lives + 1);
    nextWave(world);
    events.push({ type: 'wave' });
  }
  return events;
}
