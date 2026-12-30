/*
  1560 Games Mini golf, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Mini golf. Nothing here touches the page.
  The holes are in holes.js, and bouncing against walls is in rolling.js.

  Everything is measured in squares of the map of a hole: x goes to the right, y goes down.

  The world is:
    course   'garden', 'machines', 'both', or 'new' (made from the seed)
    seed, amount    the dice, and the number of holes of a new course
    rule     'normal', 'ice' (less friction) or 'bank' (the cup only opens after a bounce)
    pace     how fast the machines move, 1 is normal
    cards    for every player the strokes of each hole: [[2, 3], [2, 4]]
    player, number   whose turn it is, and which hole this is. Both count from 0.
    first    who begins at every hole. Not there means 0.
    strokes  on this hole
    ball     { x, y, right, down }
    from     { x, y }: where the last stroke began. The ball comes back here from the water.
    isRolling, hasTouched   does it roll, and did it touch a wall since the last stroke?
    still    { x, y, time }: to notice that a ball does not really go anywhere any more
    wait     seconds before the game goes on, after the cup or the water. next: what happens then.
    time     the clock of the machines
    since    seconds since the last stroke
    over     null or 'finished'
*/

const BALL = .17, CUP = .28, EDGE = .11;     // radius, radius, half the thickness of the walls
const REACH = BALL + EDGE, POST = .32;
const TOP_SPEED = 13;                        // squares per second, for the hardest stroke
const FRICTION = 2.3, SAND = 15, ICE = .8;   // how fast the ball slows down
const DRAG = .35;
const SLOPE = 5.2;
const CUP_SPEED = 7;                         // faster than this, the ball rolls over the cup
const BOUNCE = .78;
const LONGEST = 30;                          // seconds. Then a ball lies still, whatever pushes it
const MOST_STROKES = 6;                      // after this many you write down one more, and go on

/* ---------- From a map to walls ----------
   The walls are worked out once per hole, and not saved with the game. */

const CORNERS = { 7: ['up', 'left'], 9: ['up', 'right'], 1: ['down', 'left'], 3: ['down', 'right'] };   // the closed sides
const PUSHES = { '^': [0, -1], '>': [1, 0], v: [0, 1], '<': [-1, 0] };

const squareAt = (map, x, y) => map[Math.floor(y)]?.[Math.floor(x)] ?? ' ';

function readHole(hole) {
  const { map } = hole, high = map.length, wide = Math.max(...map.map(row => row.length)), walls = [], posts = [];
  const isOpen = (x, y, side) => { const letter = squareAt(map, x, y); return letter !== ' ' && !CORNERS[letter]?.includes(side); };
  // A wall stands where you can go no further. All pieces in one line become one wall.
  const addLines = (lines, length, isWall, makeWall) => {
    for (let line = 0; line <= lines; line++) {
      let start = null;
      for (let i = 0; i <= length; i++) {
        if (i < length && isWall(line, i)) start ??= i;
        else if (start !== null) { walls.push(makeWall(line, start, i)); start = null; }
      }
    }
  };
  addLines(high, wide, (y, x) => isOpen(x, y - 1, 'down') !== isOpen(x, y, 'up'), (y, x1, x2) => ({ x1, y1: y, x2, y2: y }));
  addLines(wide, high, (x, y) => isOpen(x - 1, y, 'right') !== isOpen(x, y, 'left'), (x, y1, y2) => ({ x1: x, y1, x2: x, y2 }));
  const found = {};
  map.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter === '7' || letter === '3') walls.push({ x1: x + 1, y1: y, x2: x, y2: y + 1 });
    if (letter === '9' || letter === '1') walls.push({ x1: x, y1: y, x2: x + 1, y2: y + 1 });
    if (letter === 'o') posts.push({ x: x + .5, y: y + .5 });
    if ('TCiu'.includes(letter)) found[letter] = { x: x + .5, y: y + .5 };
  }));
  return { ...hole, wide, high, walls, posts, tee: found.T, cup: found.C, entrance: found.i, exit: found.u, movers: hole.movers ?? [] };
}

const COURSES = { garden: GARDEN, machines: MACHINES, both: GARDEN.flatMap((hole, i) => [hole, MACHINES[i]]) };
const holesIn = ({ course, amount }) => COURSES[course]?.length ?? amount;

let lastHole = { key: null };      // the hole we are on, so that it is only read once
function holeOf(world, number = world.number) {
  const key = `${world.course} ${world.seed} ${number}`;
  if (lastHole.key !== key) lastHole = { key, hole: readHole(COURSES[world.course]?.[number] ?? makeHole(world.seed + number * 7919)) };
  return lastHole.hole;
}

/* ---------- Things that move ---------- */

// The bars of a mover as they are now: walls, plus how fast they go. `speedAt` gives the speed at a place on the bar.
function barsNow({ kind, x, y, length, travel, time, upright, inner, outer, arms }, clock) {
  if (kind === 'gate') {
    const turn = clock / time * 2 * Math.PI, away = exact.sin(turn) * travel, speed = exact.cos(turn) * travel * 2 * Math.PI / time;
    return [upright
      ? { x1: x, y1: y + away - length / 2, x2: x, y2: y + away + length / 2, speedAt: () => [0, speed] }
      : { x1: x + away - length / 2, y1: y, x2: x + away + length / 2, y2: y, speedAt: () => [speed, 0] }];
  }
  const turning = 2 * Math.PI / time;
  return Array.from({ length: arms }, (_, i) => {
    const angle = clock * turning + i / arms * 2 * Math.PI, right = exact.cos(angle), down = exact.sin(angle);
    return {
      x1: x + right * inner, y1: y + down * inner, x2: x + right * outer, y2: y + down * outer,
      speedAt: (atX, atY) => [-(atY - y) * turning, (atX - x) * turning]
    };
  });
}

// A bar that moves gives the ball a push. So we look at it from the bar: there the bar stands still.
function bounceOffBar(ball, bar) {
  const { x, y } = closestOnWall(bar, ball.x, ball.y), [right, down] = bar.speedAt(x, y);
  ball.right -= right; ball.down -= down;
  const hit = bounceOffPoint(ball, x, y, REACH, BOUNCE);
  ball.right += right; ball.down += down;
  return hit;
}

/* ---------- Playing ---------- */

function makeGolfWorld({ course, seed, amount = 0, rule = 'normal', pace = 1, players = 1 }) {
  const world = {
    course, seed, amount, rule, pace, cards: Array.from({ length: players }, () => []), player: 0, number: 0,
    strokes: 0, ball: null, from: null, isRolling: false, hasTouched: false, still: null, wait: 0, next: null, time: 0, over: null
  };
  placeBall(world, holeOf(world).tee);
  return world;
}

function placeBall(world, { x, y }) {
  world.ball = { x, y, right: 0, down: 0 };
  world.from = { x, y };
  world.isRolling = false;
}

const canShoot = world => !world.isRolling && !world.wait && !world.over;

// power: from 0 to 1
// Harder goes up a bit faster than you pull: to the power 1.25
function speedOf(power) {
  const part = Math.max(.06, power);
  return TOP_SPEED * part * Math.sqrt(Math.sqrt(part));
}

function shoot(world, angle, power) {
  if (!canShoot(world)) return [];
  const speed = speedOf(Math.min(1, power)), { ball } = world;
  world.from = { x: ball.x, y: ball.y };
  Object.assign(ball, { right: exact.cos(angle) * speed, down: exact.sin(angle) * speed });
  world.strokes++;
  world.since = 0;
  startRolling(world);
  return [{ type: 'hit', power }];
}

function startRolling(world) {
  world.isRolling = true;
  world.hasTouched = false;
  world.still = { x: world.ball.x, y: world.ball.y, time: 0 };
}

function playGolf(world, seconds) {
  if (world.over) return [];
  const events = [];
  world.time += seconds * world.pace;
  world.since = (world.since ?? 0) + seconds;      // older saved games do not have it
  if (world.wait > 0) {
    world.wait -= seconds;
    if (world.wait <= 0) { world.wait = 0; goNext(world, events); }
    return events;
  }
  const hole = holeOf(world);
  if (world.isRolling) roll(world, hole, seconds, events);
  else if (hole.movers.length) pushStillBall(world, hole, events);
  return events;
}

// A machine can also touch a ball that lies still
function pushStillBall(world, hole, events) {
  for (const mover of hole.movers) for (const bar of barsNow(mover, world.time)) {
    if (!bounceOffBar(world.ball, bar)) continue;
    startRolling(world);
    events.push({ type: 'knock' });
    return;
  }
}

// Can a machine touch the ball where it lies now, sooner or later?
const canBeTouched = world => holeOf(world).movers.some(({ kind, x, y, length, travel, upright, inner, outer }) => {
  const { ball } = world;
  if (kind === 'blades') { const far = exact.hypot(ball.x - x, ball.y - y); return far < outer + REACH && far > inner - REACH; }
  const half = travel + length / 2, way = upright ? { x1: x, y1: y - half, x2: x, y2: y + half } : { x1: x - half, y1: y, x2: x + half, y2: y };
  const place = closestOnWall(way, ball.x, ball.y);
  return exact.hypot(ball.x - place.x, ball.y - place.y) < REACH;
});

// One small step of a rolling ball
function roll(world, hole, seconds, events) {
  const { ball, rule } = world, ground = squareAt(hole.map, ball.x, ball.y), push = PUSHES[ground];
  if (push) { ball.right += push[0] * SLOPE * seconds; ball.down += push[1] * SLOPE * seconds; }
  const speed = exact.hypot(ball.right, ball.down), friction = ground === 's' ? SAND : rule === 'ice' ? ICE : FRICTION;
  const slower = Math.max(0, speed - (friction + (rule === 'ice' ? .12 : DRAG) * speed) * seconds);
  if (speed > 0) { ball.right *= slower / speed; ball.down *= slower / speed; }
  ball.x += ball.right * seconds;
  ball.y += ball.down * seconds;

  let hit = 0;
  for (const mover of hole.movers) for (const bar of barsNow(mover, world.time)) hit = Math.max(hit, bounceOffBar(ball, bar));
  for (const post of hole.posts) hit = Math.max(hit, bounceOffPoint(ball, post.x, post.y, POST + BALL, 1));
  for (const wall of hole.walls) hit = Math.max(hit, bounceOffWall(ball, wall, REACH, BOUNCE));
  if (hit) world.hasTouched = true;
  if (hit > .6) events.push({ type: 'knock', strength: hit });

  if (isInCup(world, hole)) return finishHole(world, hole, world.strokes, events);
  const under = squareAt(hole.map, ball.x, ball.y);
  // Outside should not be possible, but between a machine and a wall there is little room
  if (under === 'w' || under === ' ') return splash(world, events);
  if (hole.entrance && exact.hypot(ball.x - hole.entrance.x, ball.y - hole.entrance.y) < .34) goThroughTunnel(world, hole, events);
  if (hasStopped(world, slower, push, seconds)) stopBall(world, hole, events);
}

const isInCup = ({ ball, rule, hasTouched }, { cup }) => (rule !== 'bank' || hasTouched) &&
  exact.hypot(ball.x - cup.x, ball.y - cup.y) < CUP * .85 && exact.hypot(ball.right, ball.down) < CUP_SPEED;

function goThroughTunnel(world, { exit, out }, events) {
  const { ball } = world, speed = Math.min(6, Math.max(3.4, exact.hypot(ball.right, ball.down) * .8));
  Object.assign(ball, { x: exit.x, y: exit.y, right: out[0] * speed, down: out[1] * speed });
  world.still = { x: ball.x, y: ball.y, time: 0 };
  events.push({ type: 'tunnel', x: exit.x, y: exit.y });
}

// A ball at the bottom of a slope keeps trembling a bit. If it gets nowhere for half a second, it lies still.
function hasStopped(world, speed, isPushed, seconds) {
  const { ball, still } = world;
  if ((speed < .05 && !isPushed) || world.since > LONGEST) return true;
  still.time += seconds;
  if (still.time < .5) return false;
  const far = exact.hypot(ball.x - still.x, ball.y - still.y);
  world.still = { x: ball.x, y: ball.y, time: 0 };
  return far < .05;
}

function stopBall(world, hole, events) {
  Object.assign(world.ball, { right: 0, down: 0 });
  world.isRolling = false;
  if (world.strokes >= MOST_STROKES) finishHole(world, hole, MOST_STROKES + 1, events);
}

function splash(world, events) {
  const { x, y } = world.ball;
  world.strokes++;                                       // the extra stroke
  world.isRolling = false;
  world.wait = .8;
  world.next = 'water';
  events.push({ type: 'splash', x, y });
}

function finishHole(world, hole, strokes, events) {
  const isIn = strokes <= MOST_STROKES || isInCup(world, hole), written = Math.min(MOST_STROKES + 1, strokes);
  world.cards[world.player].push(written);
  world.isRolling = false;
  world.wait = 1.7;
  world.next = 'hole';
  if (isIn) Object.assign(world.ball, { x: hole.cup.x, y: hole.cup.y, right: 0, down: 0 });
  events.push({ type: isIn ? (written === 1 ? 'ace' : 'cup') : 'enough', strokes: written, par: hole.par, ...hole.cup });
}

function goNext(world, events) {
  if (world.next === 'water') {
    placeBall(world, world.from);
    if (world.strokes >= MOST_STROKES) finishHole(world, holeOf(world), MOST_STROKES + 1, events);
    return;
  }
  // First the next player on the same hole, then the next hole
  world.player = (world.player + 1) % world.cards.length;
  if (world.player === (world.first ?? 0)) world.number++;
  world.strokes = 0;
  if (world.number === holesIn(world)) {
    world.number--;                                      // the last hole stays on the screen
    world.over = 'finished';
    events.push({ type: 'over' });
    return;
  }
  placeBall(world, holeOf(world).tee);
  events.push({ type: 'turn' });
}

/* ---------- Counting ---------- */

const totalOf = card => card.reduce((sum, strokes) => sum + strokes, 0);

// The par of the holes that are on the card
function parOf(world, amount) {
  let par = 0;
  for (let i = 0; i < amount; i++) par += holeOf(world, i).par;
  return par;
}

// Where the ball would go, as a list of places. For the dotted line while you aim. Machines are left out: they move on.
function lookAhead(world, angle, power, distance) {
  const hole = { ...holeOf(world), movers: [], entrance: null }, places = [];
  const copy = { ...world, ball: { ...world.ball }, cards: [[]], player: 0, strokes: 0 };
  const speed = speedOf(Math.min(1, power));
  Object.assign(copy.ball, { right: exact.cos(angle) * speed, down: exact.sin(angle) * speed });
  startRolling(copy);
  let far = 0, last = 0;
  while (copy.isRolling && far < distance) {
    const { x, y } = copy.ball;
    roll(copy, hole, 1 / 120, []);
    far += exact.hypot(copy.ball.x - x, copy.ball.y - y);
    if (far - last > .32) { last = far; places.push({ x: copy.ball.x, y: copy.ball.y }); }
  }
  return places;
}
