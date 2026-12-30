/*
  1560 Games Tumbling Cans, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Tumbling Cans. Nothing here touches the page.
  The stands are in stands.js. How things fall, lean and topple is in solid.js.

  x goes to the right and y goes down. The ground is y = 0, so everything above it has a y below zero. A can is 1 high.

  The world is:
    course   'easy', 'medium', 'hard', or 'new' (made from the seed)
    seed, amount    the dice, and the number of stands of a new course. 0 is without end.
    rule     { pull, wind, radius, single }: gravity, how hard it blows, the size of the ball, only one ball for each stand?
    stock    how many balls you have left, or null when you only count them
    cards    for every player the balls used at each stand: [[2, 3], [2, 4]]
    player, number   whose turn it is, and which stand this is. Both count from 0.
    first    who begins at every stand. Not there means 0.
    balls    used at this stand
    cleared, tumbled   stands without a can left, and cans that fell, in the whole game
    bodies   everything solid, see solid.js. Also: kind, wide, high, and start and from (how high and where a can began), damage (of wood, 1 is broken) and gone (seconds since it fell)
    flight   null, or how long the ball has been on its way
    calm     for how long nothing has moved
    wait, next   seconds before the game goes on
    over     null or 'finished'
*/

const GRAVITY = 14, FRICTION = .55;
const RADIUS = .38;                        // of the ball
const CANNON = { x: 1.25, y: -1.15, length: 1.15 };
const FASTEST = 19, SLOWEST = 5;           // how fast the ball leaves the cannon
const MOST_BALLS = 6;                      // after this many you write down one more, and go on
const LONGEST = 7;                         // seconds before the next ball may go, even if something still wobbles
const WEIGHTS = { can: .32, wood: .55, stone: 2.2, glass: .8, steel: 1, ball: 5 };
const GLASS_BREAKS = 2.6;                  // how hard a push may be
// Wood breaks after a few bumps, or at once after a hard one. Soft bumps do not count. A large block can take more than a thin beam.
const WOOD_FEELS = 2, WOOD_TAKES = 5, WOOD_TAKES_MORE = 4;
const PUSHED = .72;                        // a can that slid this far is out as well
const KEEPS_GOING = .6;                    // the part of its speed that the ball keeps when it goes through wood
const TIPPED = .75;                        // a can that leans this far (radians) is out, see watchCan()
const REWARD = 2, MOST_STOCK = 8;          // without end: balls you get for a cleared stand

const COURSES = { easy: EASY, medium: MEDIUM, hard: HARD };
const standsIn = ({ course, amount }) => COURSES[course]?.length ?? amount;
const standOf = ({ course, seed }, number) => COURSES[course]?.[number] ?? makeStand(seed + number * 7919);

/* ---------- Starting ---------- */

function makeCansWorld({ course, seed, amount = 0, players = 1, stock = null, rule = {} }) {
  const world = {
    course, seed, amount, rule: { pull: GRAVITY, wind: 0, radius: RADIUS, single: false, ...rule }, stock,
    cards: Array.from({ length: players }, () => []), player: 0, number: 0, balls: 0, cleared: 0, tumbled: 0,
    bodies: [], flight: null, calm: 0, wait: 0, next: null, over: null
  };
  buildStand(world);
  return world;
}

function buildStand(world) {
  const pieces = standOf(world, world.number).pieces;
  const ground = { ...makeBody(0, boxShape(60, 4), 0, 2, { fixed: true }), kind: 'ground' };
  world.bodies = [ground, ...pieces.map(({ kind, x, bottom, wide, high }, i) => {
    const y = -bottom - high / 2, body = makeBody(i + 1, boxShape(wide, high), x, y, { density: WEIGHTS[kind], fixed: kind === 'steel' });
    return { ...body, kind, wide, high, ...(kind === 'can' && { start: y, from: x, gone: null }) };
  })];
  Object.assign(world, { balls: 0, flight: null, calm: 0 });
  lastPushes = new Map();                  // solid.js remembers the pushes of the stand before
}

/* ---------- Shooting ---------- */

const canShoot = world => world.flight === null && !world.wait && !world.over;
const cansLeft = ({ bodies }) => bodies.filter(({ kind, gone }) => kind === 'can' && gone === null).length;
const ballOf = ({ bodies }) => bodies.find(({ kind }) => kind === 'ball');

const speedOf = power => SLOWEST + (FASTEST - SLOWEST) * Math.max(0, Math.min(1, power));
// Not straight down into the ground, and not backwards
const allowedAngle = angle => Math.max(-1.5, Math.min(.25, angle));

// Every ball has its own wind, from hard to the left (-1) to hard to the right (1)
function windNow({ rule, seed, number, balls, player }) {
  return rule.wind ? (seededRandom(seed + 77, number * 50 + balls + player * 10) * 2 - 1) * rule.wind : 0;
}

function startOfBall(angle, power) {
  const speed = speedOf(power), right = exact.cos(angle), down = exact.sin(angle);
  return { x: CANNON.x + right * CANNON.length, y: CANNON.y + down * CANNON.length, right: right * speed, down: down * speed };
}

function shoot(world, wanted, power) {
  if (!canShoot(world)) return [];
  const angle = allowedAngle(wanted), { x, y, right, down } = startOfBall(angle, power), { radius } = world.rule;
  const round = Array.from({ length: 12 }, (_, i) => [exact.cos(i * Math.PI / 6) * radius, exact.sin(i * Math.PI / 6) * radius]);
  const ball = { ...makeBody(500 + world.balls, round, x, y, { density: WEIGHTS.ball }), right, down, kind: 'ball', radius };
  world.bodies.push(ball);
  world.wind = windNow(world);
  world.balls++;
  if (world.stock !== null) world.stock--;
  Object.assign(world, { flight: 0, calm: 0 });
  lastPushes = new Map();                  // everything stood still, so this shot depends on nothing from before
  return [{ type: 'shoot', x, y, angle }];
}

/* ---------- Playing ---------- */

function playCans(world, seconds) {
  if (world.over) return [];
  const events = [];
  // Before the first ball touches something everything stands perfectly still, so there is nothing to work out
  if (world.flight !== null) fly(world, seconds, events);
  if (world.wait > 0) {
    world.wait = Math.max(0, world.wait - seconds);
    if (!world.wait) goNext(world, events);
  }
  return events;
}

function fly(world, seconds, events) {
  const { rule } = world, ball = ballOf(world);
  world.flight += seconds;
  if (ball) ball.right += world.wind * seconds;
  const before = ball && { right: ball.right, down: ball.down };
  const touches = stepSolids(world.bodies, seconds, { pull: { right: 0, down: rule.pull }, friction: FRICTION });
  for (const { one, two, push, x, y } of touches) {
    for (const body of [one, two]) if (body.kind === 'glass' && !body.broken && push > GLASS_BREAKS) {
      body.broken = true;
      events.push({ type: 'glass', x: body.x, y: body.y, wide: body.wide, high: body.high });
    }
    for (const body of [one, two]) if (body.kind === 'wood' && !body.broken && push > WOOD_FEELS) {
      body.damage = (body.damage ?? 0) + push / woodTakes(body);
      if (body.damage < 1) continue;
      body.broken = true;
      events.push({ type: 'wood', x: body.x, y: body.y, wide: body.wide, high: body.high });
      if (one === ball || two === ball) for (const way of ['right', 'down']) ball[way] = Math.abs(ball[way]) > Math.abs(before[way]) * KEEPS_GOING ? ball[way] : before[way] * KEEPS_GOING;
    }
    if (push > 1.2 && !(one.hadHit && two.hadHit)) {
      events.push({ type: 'bump', x, y, strength: push });
      if (one.kind !== 'ground') one.hadHit = true;
      two.hadHit = true;
    }
  }
  for (const body of world.bodies) if (body.kind === 'can') watchCan(world, body, seconds, events);
  world.bodies = world.bodies.filter(({ broken, gone, x, y, kind }) => !broken && !(gone > .55) && !(kind !== 'ground' && (Math.abs(x - 6) > 11 || y > 3)));

  const isCalm = world.bodies.every(({ fixed, right, down, spin }) => fixed || (exact.hypot(right, down) < .12 && Math.abs(spin) < .15));
  world.calm = isCalm ? world.calm + seconds : 0;
  if (world.wait) return;                                // the end of this stand is coming already
  if (!cansLeft(world)) return finishStand(world, events);
  if (world.calm > .25 || world.flight > LONGEST) endFlight(world, events);
}

const woodTakes = ({ wide, high }) => WOOD_TAKES + WOOD_TAKES_MORE * Math.min(1, wide * high);

// A can is out when it lies on its side or has fallen down, and also when it ends up leaning against something.
// Pushed further than its own width counts too. A can that only slid a bit still stands.
function watchCan(world, can, seconds, events) {
  if (can.gone !== null) { can.gone += seconds; return; }
  const isOut = Math.abs(can.angle) > (world.calm > .15 ? .25 : TIPPED) || can.y - can.start > .75 || Math.abs(can.x - (can.from ?? can.x)) > PUSHED || Math.abs(can.x - 6) > 10;
  if (!isOut) return;
  can.gone = 0;
  world.tumbled++;
  events.push({ type: 'can', x: can.x, y: can.y, id: can.id });
}

function endFlight(world, events) {
  const ball = ballOf(world);
  if (ball) events.push({ type: 'puff', x: ball.x, y: ball.y });
  world.bodies = world.bodies.filter(body => body !== ball);
  for (const body of world.bodies) Object.assign(body, { right: 0, down: 0, spin: 0 });
  world.flight = null;
  const { rule, stock, balls } = world;
  if (rule.single) finishStand(world, events);
  else if (stock === 0) { world.wait = .8; world.next = 'over'; }
  else if (stock === null && balls >= MOST_BALLS) finishStand(world, events);
}

function finishStand(world, events) {
  const isCleared = !cansLeft(world), written = isCleared ? world.balls : world.balls + 1;
  world.cards[world.player].push(written);
  world.wait = 1.7;
  world.next = 'stand';
  if (isCleared) {
    world.cleared++;
    if (world.stock !== null) world.stock = Math.min(MOST_STOCK, world.stock + REWARD);
  }
  events.push({ type: isCleared ? 'cleared' : 'enough', balls: written, par: standOf(world, world.number).par });
}

function goNext(world, events) {
  world.player = world.next === 'over' ? world.player : (world.player + 1) % world.cards.length;
  if (world.next !== 'over' && world.player === (world.first ?? 0)) world.number++;
  if (world.next === 'over' || (standsIn(world) && world.number === standsIn(world))) {
    if (world.next !== 'over') world.number--;           // the last stand stays on the screen
    world.over = 'finished';
    world.flight = null;
    events.push({ type: 'over' });
    return;
  }
  buildStand(world);
  events.push({ type: 'turn' });
}

/* ---------- Counting and looking ahead ---------- */

const totalOf = card => card.reduce((sum, balls) => sum + balls, 0);

// The par of the first stands, or null for a new course: nobody knows how hard those are
function parOf(world, amount) {
  if (!COURSES[world.course]) return null;
  return COURSES[world.course].slice(0, amount).reduce((sum, { par }) => sum + par, 0);
}

// Where the ball flies, as a list of places, as long as it touches nothing. `length` is how far the dots go.
function lookAhead(world, wanted, power, length) {
  const place = startOfBall(allowedAngle(wanted), power), places = [], wind = windNow(world), step = 1 / 120;
  let far = 0, last = 0;
  while (far < length && place.y < -world.rule.radius && place.x < 13) {
    place.right += wind * step;
    place.down += world.rule.pull * step;
    place.x += place.right * step;
    place.y += place.down * step;
    far += exact.hypot(place.right, place.down) * step;
    if (far - last > .45) { last = far; places.push({ x: place.x, y: place.y }); }
  }
  return places;
}
