/*
  1560 Games Stacking tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Stacking tower. Nothing here touches the page.
  How blocks fall, stack and topple is in solid.js.

  Everything is measured in blocks: a normal block is 0.8 high. x = 0 is the middle, y = 0 is the top of the base,
  and y goes down. So a tower stands between y = 0 and, say, y = -12.

  The world is:
    rule      'crane' (a block swings, you drop it) or 'build' (you place it yourself)
    level     { width, speed }: how wide the blocks are, and how fast the crane goes
    shapes    are there other shapes than normal blocks?
    base      'solid' or 'round' (it rocks)
    pull      gravity. drifts: does a block go on in the direction of the crane?
    friction, wind   how rough the blocks are, and how hard it blows
    seed, made    the dice, and how many blocks there have been
    bodies    everything solid, see solid.js. A block also has: look (its colour), age, landed (seconds since it
              first touched something, or null) and lost (seconds since it fell off, or null)
    held      the block that you are about to drop: { shape, look, x, angle, phase }, or null
    lives     blocks you may still lose, or null when two people play each other
    inRow     how many blocks in a row were placed exactly
    standing, score, height   blocks on the tower, the most there have been, and how high it is
    players   null, or the rounds won by each of the two. player, dropper: whose turn it is, and who dropped the last block.
    wait, time    seconds before the game goes on, and the clock of the crane and the wind
    over      null, 'lives' or 'won'
*/

const HIGH = .8;                   // of a normal block
const BASE = 4;                    // width of the base
const FLOOR = 1.3;                 // the ground lies this far below the top of the base
const GRAVITY = 17, FRICTION = .62;
const SWING = 2.9;                 // how far the crane goes to each side
const ABOVE = 4.6;                 // how far the crane hangs above the tower
const PAUSE = .55;                 // seconds between landing and the next block
const EXACT = .1;                  // this close counts as exactly on top
const GIFT = 3;                    // so many exact blocks in a row give one life back
const MOST_LIVES = 5;
const ROUNDS_TO_WIN = 3;
const DRIFT = .15;                 // on the moon, which part of the speed of the crane a block keeps
const SOLID_BELOW = 9;             // blocks this far below the top do not move any more

/* ---------- Blocks ---------- */

const SHAPES = {
  block: width => boxShape(width, HIGH),
  square: () => boxShape(1.35, 1.35),
  plank: () => boxShape(3.4, .5),
  pillar: () => boxShape(.8, 1.7),
  roof: () => balanced([[-.85, -.45], [.85, -.45], [1.4, .45], [-1.4, .45]]),
  barrel: () => Array.from({ length: 6 }, (_, i) => [exact.cos((i - 2) * Math.PI / 3) * .85, exact.sin((i - 2) * Math.PI / 3) * .85]),
  wedge: () => balanced([[-1, -.55], [1, .55], [-1, .55]])
};

// With the crane you cannot turn a shape, so there only shapes that lie flat
const CRANE_SHAPES = ['block', 'block', 'square', 'plank', 'pillar', 'roof', 'barrel'];
const BUILD_SHAPES = ['block', 'square', 'plank', 'plank', 'pillar', 'roof', 'barrel', 'wedge'];

// The blocks of a game depend only on the seed and their number, so the Daily tower is the same for everybody
function nextBlock(world) {
  const dice = [0, 1, 2].map(i => seededRandom(world.seed, world.made * 3 + i)), width = blockWidth(world);
  const list = world.rule === 'build' ? BUILD_SHAPES : CRANE_SHAPES, kind = world.shapes ? list[Math.floor(dice[0] * list.length)] : 'block';
  world.held = { shape: SHAPES[kind](width * (.9 + dice[1] * .25)), look: world.made % LOOK_COUNT, x: 0, angle: 0, phase: dice[2] < .5 ? 0 : Math.PI };
  world.made++;
  if (world.rule === 'crane') world.time = 0;
  moveCrane(world);
}
const LOOK_COUNT = 6;

function makeBase(kind) {
  const ground = { ...makeBody(0, boxShape(60, 4), 0, FLOOR + 2, { fixed: true }) };
  if (kind === 'solid') return [ground, makeBody(1, boxShape(BASE, FLOOR), 0, FLOOR / 2, { fixed: true })];
  // Flat on top and round below, like half a barrel. It is heavy, so it wants to stand up straight.
  const curve = 13, bottom = Array.from({ length: 15 }, (_, i) => {
    const x = (1 - i / 7) * 2.5;
    return [x, FLOOR - curve + Math.sqrt(curve * curve - x * x)];
  });
  const shape = [[-2.5, 0], [2.5, 0], ...bottom], [, y] = balanced(shape)[0];
  return [ground, makeBody(1, balanced(shape), 0, -y, { density: 5 })];
}

const isBlock = ({ id }) => id > 1;
const topOf = body => Math.min(...cornersOf(body).map(([, y]) => y));

function makeTowerWorld({ rule = 'crane', level, shapes = false, base = 'solid', pull = GRAVITY, drifts = false, friction = FRICTION, wind = 0, lives = 3, players = null, seed }) {
  const world = {
    rule, level, shapes, base, pull, drifts, friction, wind, seed, made: 0, bodies: makeBase(base), held: null, lives, inRow: 0,
    standing: 0, score: 0, height: 0, players, player: 0, dropper: 0, wait: 0, time: 0, over: null
  };
  nextBlock(world);
  return world;
}

/* ---------- The crane, and dropping ---------- */

// The higher the tower, the faster the crane and the narrower the blocks, up to a limit
const craneSpeed = ({ level, score }) => level.speed * Math.min(2, 1 + score / 45);
const blockWidth = ({ level, score }) => level.width * Math.max(.55, 1 - score / 100);

// The highest place of everything that stands. The crane and the camera follow it.
function towerTop({ bodies }) {
  return Math.min(0, ...bodies.filter(body => isBlock(body) && body.landed !== null && body.lost === null).map(topOf));
}

function moveCrane(world) {
  if (world.rule === 'crane' && world.held) world.held.x = exact.cos(world.time * craneSpeed(world) + world.held.phase) * SWING;
}

const canDrop = world => Boolean(world.held) && !world.over && world.wait === 0;

function dropBlock(world) {
  if (!canDrop(world)) return [];
  const { shape, look, x, angle, phase } = world.held, speed = craneSpeed(world);
  const body = makeBody(world.made + 1, shape, x, towerTop(world) - ABOVE, { angle });
  if (world.drifts) body.right = -exact.sin(world.time * speed + phase) * SWING * speed * DRIFT;
  world.bodies.push({ ...body, look, age: 0, landed: null, lost: null });
  world.held = null;
  world.dropper = world.player;
  return [{ type: 'drop' }];
}

// Building yourself: sideways with a finger, and a tap turns the block an eighth
function placeHeld(world, x) {
  if (world.held && world.rule === 'build') world.held.x = Math.max(-4.2, Math.min(4.2, x));
}
function turnHeld(world) {
  if (!world.held || world.rule !== 'build' || world.over) return [];
  world.held.angle = (world.held.angle + Math.PI / 4) % (2 * Math.PI);
  return [{ type: 'turn' }];
}

/* ---------- Playing ---------- */

// The wind comes and goes. From -1 (hard to the left) to 1.
const windNow = ({ wind, clock = 0 }) => (wind ? exact.sin(clock * .55) * .7 + exact.sin(clock * 1.3 + 1) * .3 : 0);

function playTower(world, seconds) {
  if (world.over) return [];
  const events = [];
  world.time += seconds;
  world.clock = (world.clock ?? 0) + seconds;
  moveCrane(world);
  const touches = stepSolids(world.bodies, seconds, { pull: { right: windNow(world) * world.wind, down: world.pull }, friction: world.friction });
  for (const body of world.bodies) if (isBlock(body)) watchBlock(world, body, touches, seconds, events);
  world.bodies = world.bodies.filter(({ lost, y }) => (lost ?? 0) < 1.6 && y < FLOOR + 6);
  measure(world);
  if (world.wait > 0) {
    world.wait -= seconds;
    if (world.wait <= 0) { world.wait = 0; goOnAfterWait(world, events); }
  } else if (!world.held && world.bodies.every(body => !isBlock(body) || body.lost !== null || body.landed > PAUSE)) {
    if (world.players) world.player = 1 - world.dropper;
    nextBlock(world);
  }
  return events;
}

function watchBlock(world, body, touches, seconds, events) {
  body.age += seconds;
  if (body.lost !== null) { body.lost += seconds; return; }
  if (body.landed !== null) body.landed += seconds;
  else {
    const touch = touches.find(({ one, two }) => one === body || two === body);
    if (touch) land(world, body, touch.one === body ? touch.two : touch.one, events);
  }
  // Off the tower: it lies next to the base, or it never hit the tower at all
  if (body.y > tippingLine(world)) lose(world, body, events);
}

// A rocking base goes up and down at its ends, so there a block may be a bit lower
const tippingLine = ({ base }) => (base === 'round' ? .7 : .25);

function land(world, body, below, events) {
  body.landed = 0;
  if (below.id === 0) return;
  const isExact = world.rule === 'crane' && !world.shapes && below.id > 1 && Math.abs(body.x - below.x) < EXACT && Math.abs(below.angle) < .06;
  if (!isExact) {
    world.inRow = 0;
    events.push({ type: 'land', x: body.x, y: body.y });
    return;
  }
  // Exactly on top: it clicks into place
  Object.assign(body, { x: below.x, right: 0, spin: 0 });
  world.inRow++;
  events.push({ type: 'exact', x: body.x, y: body.y + HIGH / 2, inRow: world.inRow });
  if (world.inRow % GIFT === 0 && world.lives !== null && world.lives < MOST_LIVES) {
    world.lives++;
    events.push({ type: 'gift' });
  }
}

function lose(world, body, events) {
  body.lost = 0;
  world.inRow = 0;
  events.push({ type: 'lost', x: body.x, y: body.y });
  if (world.players) {
    if (world.wait) return;                    // this round is over already
    world.players[1 - world.dropper]++;
    world.wait = 2;
    events.push({ type: 'round', winner: 1 - world.dropper });
  } else {
    world.lives = Math.max(0, world.lives - 1);
    // First you see the rest come down
    if (world.lives === 0 && !world.wait) world.wait = 1.4;
  }
  if (world.wait) world.held = null;           // this tower is over
}

function goOnAfterWait(world, events) {
  if (!world.players || Math.max(...world.players) === ROUNDS_TO_WIN) {
    world.over = world.players ? 'won' : 'lives';
    events.push({ type: 'over' });
    return;
  }
  // A new tower. Whoever lost begins.
  Object.assign(world, { bodies: makeBase(world.base), held: null, standing: 0, score: 0, height: 0, player: world.dropper });
  nextBlock(world);
  events.push({ type: 'fresh' });
}

function measure(world) {
  const blocks = world.bodies.filter(body => isBlock(body) && body.lost === null && body.landed > PAUSE * .8);
  const top = Math.min(0, ...blocks.map(topOf));
  world.standing = blocks.length;
  if (world.wait) return;                      // while everything comes down nothing counts
  world.score = Math.max(world.score, blocks.length);
  // A block that is still wobbling does not count for the height
  const isCalmNow = blocks.every(({ right, down, spin }) => exact.hypot(right, down) < .15 && Math.abs(spin) < .1);
  if (isCalmNow) world.height = Math.max(world.height, -top);
  if (world.base === 'round') return;
  for (const body of blocks) if (body.y > top + SOLID_BELOW && exact.hypot(body.right, body.down) < .05) body.fixed = true;
}
