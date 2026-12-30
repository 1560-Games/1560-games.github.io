/*
  1560 Games Pool, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Pool. Nothing here touches the page.
  The computer player is in computer.js, and bouncing is in rolling.js.

  The table is 10 wide and 18 high, x goes to the right and y goes down. One is about 13 centimetres.
  The cue ball starts at the bottom.

  The world is:
    rules    'eight', 'nine', 'any' (pot everything, alone) or 'order' (alone, always the lowest number first)
    table    'normal' or 'hexagon'
    pocket   how wide the pockets are, 1 is normal
    line     how far ahead the aiming line goes, see lookAhead()
    computer the level of the computer, see computer.js, or null
    clocked  alone: a foul costs seconds, not a shot
    balls    [{ number, x, y, right, down, rollX, rollY }]: the balls on the table. Number 0 is the cue ball.
             right, down: the speed. rollX, rollY: how fast it turns, see roll().
    player   whose turn it is, 0 or 1. Alone always 0.
    owns     eight: what each player has to pot, [null, null], ['full', 'half'] or ['half', 'full']
    potted   the numbers that are gone, in order
    shots, fouls, penalty   alone: how many, and the seconds added for fouls
    isBreak  is this the first shot?
    inHand   may you put the cue ball somewhere else first?
    isRolling, shot   shot: what happened so far in this shot: { first, potted, isIn, touched }
    wait     seconds before the turn goes on
    over     null, 0 or 1 (that player won) or 'cleared'
*/

const WIDE = 10, HIGH = 18, BALL = .3;       // of the table, and the radius of a ball
const TOP_SPEED = 46;                        // for the hardest shot
const ROLLING = 2.6;                         // how fast a rolling ball slows down
const SLIDING = 9;                           // friction of a ball that slides instead of rolls
const CUSHION = .76, CLICK = .95;            // how much speed is left after a cushion, and between two balls
const BACK = 1.7;                            // backspin turns faster than the ball goes
const FOUL_SECONDS = 10;
const START = { x: WIDE / 2, y: 13.6 }, FOOT = { x: WIDE / 2, y: 5 };

/* ---------- The table ----------
   Every side is a cushion from pocket to pocket. A cushion ends a bit before the pocket, with a slanted piece. */

const TABLES = {
  normal: { pockets: [[0, 0], [WIDE, 0], [WIDE, HIGH / 2], [WIDE, HIGH], [0, HIGH], [0, HIGH / 2]], middle: [2, 5] },
  // Six sides, with a pocket in every corner
  hexagon: { pockets: [[WIDE / 2, .4], [WIDE, 4.6], [WIDE, 13.4], [WIDE / 2, HIGH - .4], [0, 13.4], [0, 4.6]], middle: [] }
};

const tableParts = {};             // worked out once: { 'normal 1': { cushions, pockets, corners } }

function partsOf({ table, pocket }) {
  return tableParts[`${table} ${pocket}`] ??= makeParts(TABLES[table], pocket);
}

function makeParts({ pockets, middle }, size) {
  const centre = { x: WIDE / 2, y: HIGH / 2 }, cushions = [];
  // The hole of a pocket lies a bit outside the corner
  const holes = pockets.map(([x, y], i) => {
    const far = exact.hypot(x - centre.x, y - centre.y), out = middle.includes(i) ? .3 : .2;
    return { x: x + (x - centre.x) / far * out, y: y + (y - centre.y) / far * out, radius: (middle.includes(i) ? .56 : .62) * size };
  });
  pockets.forEach(([x1, y1], i) => {
    const next = (i + 1) % pockets.length, [x2, y2] = pockets[next], length = exact.hypot(x2 - x1, y2 - y1);
    const alongX = (x2 - x1) / length, alongY = (y2 - y1) / length, outX = alongY, outY = -alongX;
    const gap = i => (middle.includes(i) ? .62 : .84) * size;
    const slant = i => (middle.includes(i) ? .18 : .5);
    const start = { x: x1 + alongX * gap(i), y: y1 + alongY * gap(i) };
    const end = { x: x2 - alongX * gap(next), y: y2 - alongY * gap(next) };
    cushions.push(
      { x1: start.x - alongX * slant(i) + outX * .55, y1: start.y - alongY * slant(i) + outY * .55, x2: start.x, y2: start.y, isJaw: true },
      { x1: start.x, y1: start.y, x2: end.x, y2: end.y },
      { x1: end.x, y1: end.y, x2: end.x + alongX * slant(next) + outX * .55, y2: end.y + alongY * slant(next) + outY * .55, isJaw: true });
  });
  return { cushions, pockets: holes, corners: pockets };
}

// Is this place on the cloth, with room for a ball?
function isOnTable(world, x, y, room = BALL) {
  const { corners } = partsOf(world);
  return corners.every(([x1, y1], i) => {
    const [x2, y2] = corners[(i + 1) % corners.length];
    return ((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) / exact.hypot(x2 - x1, y2 - y1) >= room;
  });
}

/* ---------- Starting ---------- */

const makeBall = (number, x, y) => ({ number, x, y, right: 0, down: 0, rollX: 0, rollY: 0 });
const isFull = number => number > 0 && number < 8;
const kindOf = number => (number === 8 ? 'eight' : isFull(number) ? 'full' : 'half');

// Shuffles with the dice of the seed, so the Daily table is the same for everybody
function shuffled(list, seed) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const other = Math.floor(seededRandom(seed, i) * (i + 1));
    [mixed[i], mixed[other]] = [mixed[other], mixed[i]];
  }
  return mixed;
}

// The balls close together, with the first number at the front. A hair of space in between, not all the same:
// the break then never goes exactly as the last time.
function makeRack(rows, numbers, seed) {
  const balls = [];
  rows.forEach((amount, row) => {
    for (let i = 0; i < amount; i++) {
      const shake = step => (seededRandom(seed, 100 + balls.length * 2 + step) - .5) * .02;
      balls.push(makeBall(numbers[balls.length], FOOT.x + (i - (amount - 1) / 2) * (2 * BALL + .03) + shake(0), FOOT.y - row * (BALL * Math.sqrt(3) + .03) + shake(1)));
    }
  });
  return balls;
}

const TRIANGLE = [1, 2, 3, 4, 5], DIAMOND = [1, 2, 3, 2, 1];

function rackFor(rules, amount, seed) {
  if (rules === 'nine' || (rules === 'order' && amount === 9)) {
    const [a, b, c, d, e, f, g] = shuffled([2, 3, 4, 5, 6, 7, 8], seed);
    return makeRack(DIAMOND, [1, a, b, c, 9, d, e, f, g], seed);
  }
  // Eight in the middle, and a full and a half ball in the back corners
  const others = shuffled([1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15], seed);
  const corners = [others.find(isFull), others.find(number => !isFull(number))];
  const rest = others.filter(number => !corners.includes(number));
  return makeRack(TRIANGLE, [...rest.slice(0, 4), 8, ...rest.slice(4, 9), corners[0], ...rest.slice(9), corners[1]], seed);
}

// Loose balls all over the table, for the Daily game
function scatter(world, amount, seed) {
  const balls = [makeBall(0, START.x, START.y)], { pockets } = partsOf(world);
  for (let step = 1; balls.length <= amount && step < 4000; step++) {
    const x = seededRandom(seed, step * 2) * WIDE, y = seededRandom(seed, step * 2 + 1) * HIGH;
    const isFree = isOnTable(world, x, y, 1) && balls.every(ball => exact.hypot(ball.x - x, ball.y - y) > 1.5) &&
      pockets.every(pocket => exact.hypot(pocket.x - x, pocket.y - y) > 1.8);
    if (isFree) balls.push(makeBall(balls.length, x, y));
  }
  return balls;
}

function makePoolWorld({ rules, table = 'normal', amount = 15, isLoose = false, pocket = 1, line = 3, computer = null, clocked = false, seed }) {
  const world = {
    rules, table, pocket, line, computer, clocked, balls: [], player: 0, owns: [null, null], potted: [], shots: 0, fouls: 0, penalty: 0,
    isBreak: !isLoose, inHand: false, isRolling: false, shot: null, wait: 0, over: null
  };
  world.balls = isLoose ? scatter(world, amount, seed) : [makeBall(0, START.x, START.y), ...rackFor(rules, amount, seed)];
  return world;
}

/* ---------- Asking about the table ---------- */

const isAlone = ({ rules }) => rules === 'any' || rules === 'order';
const cueBall = ({ balls }) => balls.find(({ number }) => number === 0);
const lowest = ({ balls }) => Math.min(...balls.filter(({ number }) => number).map(({ number }) => number));
const canShoot = world => !world.isRolling && !world.wait && world.over === null;
const isComputerTurn = ({ computer, player, over }) => Boolean(computer) && player === 1 && over === null;

// What is left for a player: eight only comes after the seven others
function leftFor({ balls, owns }, player) {
  return balls.filter(({ number }) => number && number !== 8 && kindOf(number) === owns[player]).length;
}

// May the cue ball hit this ball first?
function isTarget(world, number) {
  const { rules, owns, player } = world;
  if (rules === 'any') return true;
  if (rules !== 'eight') return number === lowest(world);
  if (world.isBreak) return true;
  if (!owns[player]) return number !== 8;
  return leftFor(world, player) ? kindOf(number) === owns[player] : number === 8;
}

/* ---------- Shooting ---------- */

// Harder goes up faster than the bar: to the power 1.5
function speedOf(power) {
  const part = Math.max(.04, Math.min(1, power));
  return TOP_SPEED * part * Math.sqrt(part);
}

// angle: where to. power: from 0 to 1. spin: 1 makes the cue ball follow, -1 makes it come back, 0 is in between.
function shoot(world, angle, power, spin = 0) {
  if (!canShoot(world)) return [];
  const speed = speedOf(power), ball = cueBall(world), right = exact.cos(angle), down = exact.sin(angle);
  if (spin < 0) spin *= BACK;
  Object.assign(ball, { right: right * speed, down: down * speed, rollX: right * speed * spin, rollY: down * speed * spin });
  world.shots++;
  world.inHand = false;
  world.isRolling = true;
  world.shot = { first: null, potted: [], isIn: false, touched: false };
  return [{ type: 'hit', power }];
}

// Puts the cue ball somewhere else, if that is allowed there
// Rounded, because against a friend on another phone the place goes along in the line, see game.js.
function placeCue(world, wantedX, wantedY) {
  const [x, y] = [wantedX, wantedY].map(place => Math.round(place * 1000) / 1000);
  if (!world.inHand || !canShoot(world) || !isFreePlace(world, x, y)) return false;
  Object.assign(cueBall(world), { x, y });
  return true;
}
const isFreePlace = (world, x, y) => isOnTable(world, x, y, BALL + .02) &&
  world.balls.every(ball => !ball.number || exact.hypot(ball.x - x, ball.y - y) > 2 * BALL + .01);

function playPool(world, seconds) {
  if (world.over !== null) return [];
  const events = [];
  if (world.wait > 0) {
    world.wait = Math.max(0, world.wait - seconds);
    if (!world.wait) judge(world, events);
  } else if (world.isRolling) {
    moveBalls(world, seconds, events);
    if (world.balls.every(isStill)) { world.isRolling = false; world.wait = .25; }
  }
  return events;
}

const isStill = ({ right, down, rollX, rollY }) => !right && !down && !rollX && !rollY;

// A fast ball gets several small steps, or it would jump through another one
function moveBalls(world, seconds, events) {
  const fastest = Math.max(...world.balls.map(({ right, down }) => exact.hypot(right, down)));
  const steps = Math.max(1, Math.ceil(fastest * seconds / .12)), { cushions, pockets } = partsOf(world), { shot } = world;
  for (let step = 0; step < steps; step++) {
    const { balls } = world;
    for (const ball of balls) if (!isStill(ball)) roll(ball, seconds / steps);

    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const one = balls[i], two = balls[j];
      if (Math.abs(one.x - two.x) > 2 * BALL || Math.abs(one.y - two.y) > 2 * BALL) continue;
      const hit = bounceBalls(one, two, 2 * BALL, CLICK);
      if (!hit) continue;
      if (one.number === 0 || two.number === 0) {
        if (world.isBreak && shot.first === null) loosen(balls, hit);
        shot.first ??= one.number || two.number;
      }
      if (hit > .4) events.push({ type: 'click', strength: hit });
    }
    for (const ball of balls) {
      if (isStill(ball)) continue;
      let hit = 0;
      for (const cushion of cushions) hit = Math.max(hit, bounceOffWall(ball, cushion, BALL, cushion.isJaw ? .5 : CUSHION));
      if (!hit) continue;
      if (shot.first !== null) shot.touched = true;
      // The cloth of a cushion takes most of the turning away
      ball.rollX = ball.rollX * .3 + ball.right * .5;
      ball.rollY = ball.rollY * .3 + ball.down * .5;
      if (hit > 1) events.push({ type: 'cushion', strength: hit });
    }
    world.balls = balls.filter(ball => {
      const pocket = pockets.find(({ x, y, radius }) => exact.hypot(ball.x - x, ball.y - y) < radius) ??
        // Never lost: a ball that somehow got outside is potted too
        (isOnTable(world, ball.x, ball.y, -1.3) ? null : pockets[0]);
      if (!pocket) return true;
      if (ball.number) shot.potted.push(ball.number); else shot.isIn = true;
      events.push({ type: ball.number ? 'pot' : 'scratch', number: ball.number, x: pocket.x, y: pocket.y, fromX: ball.x, fromY: ball.y });
      return false;
    });
  }
}

// In a real rack all balls touch, and the break pushes them all at once. One hit after the other cannot do that:
// it leaves half the rack where it is. So the break also gives every ball a small push of its own.
function loosen(balls, hit) {
  const dice = Math.floor(balls[0].x * 1e5 + balls[0].y * 1e4);
  for (const ball of balls) if (ball.number) {
    const way = seededRandom(dice, ball.number * 2) * 2 * Math.PI, push = hit * (.08 + seededRandom(dice, ball.number * 2 + 1) * .2);
    ball.right += exact.cos(way) * push;
    ball.down += exact.sin(way) * push - push * .3;
  }
}

// How a ball rolls. Right after a hit it slides: its speed and its turning do not fit together. Friction then
// changes both, until they are the same. That is why a cue ball that follows goes on after a full hit, and why
// one with backspin comes back. (A full ball of radius r and mass m has inertia 2/5 m r², so the turning changes
// 5/2 times as fast as the speed.)
function roll(ball, seconds) {
  const slipX = ball.right - ball.rollX, slipY = ball.down - ball.rollY, slip = exact.hypot(slipX, slipY);
  if (slip > .02) {
    const change = Math.min(SLIDING * seconds, slip * 2 / 7), x = slipX / slip * change, y = slipY / slip * change;
    ball.right -= x; ball.down -= y;
    ball.rollX += x * 2.5; ball.rollY += y * 2.5;
  } else {
    const speed = exact.hypot(ball.right, ball.down), slower = speed > .09 ? Math.max(0, 1 - ROLLING * seconds / speed) : 0;
    ball.rollX = ball.right *= slower;
    ball.rollY = ball.down *= slower;
  }
  ball.x += ball.right * seconds;
  ball.y += ball.down * seconds;
}

/* ---------- After the shot ---------- */

// Puts a ball back: on its spot, or as close behind it as there is room
function putBack(world, number) {
  const from = number ? FOOT : START;
  for (let i = 0; i < 400; i++) {
    const far = i * .05, x = from.x + (i % 3 - 1) * far * .4, y = from.y + (number ? -1 : 1) * (far % 4);
    if (!isOnTable(world, x, y, BALL + .1) || !world.balls.every(ball => exact.hypot(ball.x - x, ball.y - y) > 2 * BALL + .02)) continue;
    world.balls.push(makeBall(number, x, y));
    return;
  }
}

// Decides what the shot was worth, when all balls lie still
function judge(world, events) {
  const { shot, rules, player } = world, wasBreak = world.isBreak;
  // The numbers that lay there before the shot decide what you had to hit
  const before = { ...world, balls: [...world.balls, ...shot.potted.map(number => ({ number }))] };
  const isFoul = shot.isIn || shot.first === null || !isTarget(before, shot.first);
  const reason = shot.isIn ? 'foulIn' : shot.first === null ? 'foulNothing' : 'foulWrong';
  world.isBreak = false;
  if (shot.isIn) putBack(world, 0);
  if (isAlone(world)) judgeAlone(world, isFoul, events);
  else if (rules === 'eight') judgeEight(world, before, isFoul, wasBreak, events);
  else judgeNine(world, isFoul, events);
  if (world.over === null) {
    world.inHand = isFoul && (!isAlone(world) || shot.isIn);
    if (isFoul) events.push({ type: 'foul', reason, player });
    else if (world.player !== player) events.push({ type: 'turn' });
    else if (shot.potted.length) events.push({ type: 'again' });
  } else events.push({ type: 'over' });
}

function judgeAlone(world, isFoul, events) {
  const { shot, rules } = world;
  if (isFoul) {
    world.fouls++;
    if (world.clocked) world.penalty += FOUL_SECONDS;
    else world.shots++;                                  // one extra
    // In order, a ball that went in after a foul does not count. Otherwise it may stay in.
    if (rules === 'order') { shot.potted.forEach(number => putBack(world, number)); shot.potted = []; }
  }
  world.potted.push(...shot.potted);
  if (world.balls.length === 1) world.over = 'cleared';
}

function judgeEight(world, before, isFoul, wasBreak, events) {
  const { shot, player } = world, others = shot.potted.filter(number => number !== 8);
  world.potted.push(...others);
  if (shot.potted.includes(8)) {
    if (wasBreak) putBack(world, 8);                     // too early to win or lose
    else {
      world.potted.push(8);
      // All your own balls had to be gone before this shot
      world.over = !isFoul && before.owns[player] && !leftFor(before, player) ? player : 1 - player;
      return;
    }
  }
  if (!world.owns[player] && !wasBreak && !isFoul && others.length) {
    const kind = kindOf(others[0]), other = kind === 'full' ? 'half' : 'full';
    world.owns = player ? [other, kind] : [kind, other];
    events.push({ type: 'owns', kind, player });
  }
  const goesOn = !isFoul && others.some(number => !world.owns[player] || kindOf(number) === world.owns[player]);
  if (!goesOn) world.player = 1 - player;
}

function judgeNine(world, isFoul) {
  const { shot, player } = world;
  if (shot.potted.includes(9)) {
    if (!isFoul) { world.potted.push(...shot.potted); world.over = player; return; }
    putBack(world, 9);
    shot.potted = shot.potted.filter(number => number !== 9);
  }
  world.potted.push(...shot.potted);
  if (isFoul || !shot.potted.length) world.player = 1 - player;
}

/* ---------- The aiming line ---------- */

// Where the cue ball goes: up to the first ball or cushion. Gives { x, y, ball, wall }: the place of the cue ball then.
function firstTouch(world, from, angle, skip = []) {
  const right = exact.cos(angle), down = exact.sin(angle);
  let far = Infinity, ball = null;
  for (const other of world.balls) {
    if (other.number === 0 || skip.includes(other.number)) continue;
    const x = other.x - from.x, y = other.y - from.y, along = x * right + y * down, aside = Math.abs(x * down - y * right);
    if (along <= 0 || aside >= 2 * BALL) continue;
    const place = along - Math.sqrt(4 * BALL * BALL - aside * aside);
    if (place < far) { far = place; ball = other; }
  }
  let wall = null;
  for (const cushion of partsOf(world).cushions) {
    const place = distanceToWall(from, right, down, cushion);
    if (place < far) { far = place; ball = null; wall = cushion; }
  }
  if (far === Infinity) far = 30;
  return { x: from.x + right * far, y: from.y + down * far, far, ball, wall };
}

// How far until a ball touches this wall, if it rolls straight on
function distanceToWall(from, right, down, { x1, y1, x2, y2 }) {
  const length = exact.hypot(x2 - x1, y2 - y1), inX = -(y2 - y1) / length, inY = (x2 - x1) / length;
  const towards = -(right * inX + down * inY);
  if (towards <= 1e-6) return Infinity;
  const far = ((from.x - x1) * inX + (from.y - y1) * inY - BALL) / towards;
  if (far < 0) return Infinity;
  const x = from.x + right * far, y = from.y + down * far, along = (x - x1) * (x2 - x1) / length + (y - y1) * (y2 - y1) / length;
  return along >= -.05 && along <= length + .05 ? far : Infinity;
}

// What the line shows: the way of the cue ball, of the ball it hits, and of the cue ball after that.
// `line` of the level says how far the last two go.
function lookAhead(world, angle) {
  const cue = cueBall(world), hit = firstTouch(world, cue, angle), look = { x: hit.x, y: hit.y, number: hit.ball?.number ?? null };
  if (hit.ball && world.line) {
    const right = hit.ball.x - hit.x, down = hit.ball.y - hit.y, far = exact.hypot(right, down);
    const awayX = right / far, awayY = down / far, part = exact.cos(angle) * awayX + exact.sin(angle) * awayY;
    const ahead = firstTouch(world, hit.ball, Math.atan2(awayY, awayX), [hit.ball.number]).far;
    const length = Math.min(world.line * part, ahead);
    look.ball = { x: hit.ball.x, y: hit.ball.y, toX: hit.ball.x + awayX * length, toY: hit.ball.y + awayY * length };
    const leftX = exact.cos(angle) - part * awayX, leftY = exact.sin(angle) - part * awayY;
    look.cue = { toX: hit.x + leftX * world.line * .5, toY: hit.y + leftY * world.line * .5 };
  }
  return look;
}
