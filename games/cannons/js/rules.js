/*
  1560 Games Tower for Tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Tower for Tower. Nothing here touches the page.
  The towers are made in towers.js, how things fall is in solid.js, and the computer player is in computer.js.

  x = 0 is the middle between the towers, y goes down and the ground is y = 0. Player 0 stands on the left and player 1 on the
  right. An angle is always seen from the player: 0 is straight at the other tower, and below 0 is up.

  The world is:
    seed, rule     the dice, and { pull, wind }: gravity, and how hard it can blow
    computer       null, or { error, plans } for player 1, see computer.js
    bodies         everything solid, see solid.js. Also: kind, side (whose tower), wide, high, damage (1 is broken), and for a bell
                   from and start (where it began) and gone (seconds since it fell)
    hill           its corners, or null
    bells          how many bells every tower began with
    stocks         the special balls that every player still has: { heavy, triple, bomb }
    shots          how often every player has shot
    player, first  whose turn it is, and who began
    flight         null, or how long the ball has been on its way. hitAt: when it first touched something
    awake          which towers can move now. The other one is left alone, which saves work
    isAnswer       the last shot, for the player who did not begin
    calm           for how long nothing has moved
    wait           seconds before the next turn
    over           null, 0 or 1 (who won), or 'draw'
  Two phones must see exactly the same shot, so only exact.js and + - * / here, and no dice outside the seed.
*/

const GRAVITY = 14, FRICTION = .6;
const TOWER_X = 6.9, CANNON = { x: 4.1, y: -.95, length: 1.15 };      // how far from the middle
const FASTEST = 20, SLOWEST = 6;           // how fast the ball leaves the cannon
const MOST_SHOTS = 12;                     // per player. After that the most bells win
const LONGEST = 8;                         // seconds before the next turn, even if something still wobbles
const BALL_TIME = 1.8;                     // how long a ball lies there after its first bump
const PAUSE_AFTER = .7;

// What you can shoot. speed: times the normal one. count: balls at the same time.
const BALLS = {
  iron:   { radius: .38, density: 4.3, speed: 1, count: 1 },
  heavy:  { radius: .52, density: 6.5, speed: .95, count: 1 },
  triple: { radius: .28, density: 5, speed: 1, count: 3 },
  bomb:   { radius: .42, density: 2.5, speed: 1, count: 1 }
};
const SPREAD = .06;                        // radians between the three balls
const BLAST = { far: 2.6, speed: 11, damage: 1.3 };

const WEIGHTS = { stone: 2.3, wood: 1, roof: .8, bell: 1.8 };
// How much a block can take: a fixed part, and more for a larger block. Pushes softer than FEELS do nothing,
// or a tower would break under its own weight.
const TAKES = { stone: [24, 16], wood: [10, 7], roof: [10, 3] };
const FEELS = 5;
const KEEPS_GOING = .6;                    // the part of its speed that a ball keeps when it goes through a block
const TIPPED = .75, FELL = .7, PUSHED = .95;       // when a bell is lost, see watchBell()

const wayOf = player => (player ? -1 : 1);

/* ---------- Starting ---------- */

const FULL_STOCK = { heavy: 1, triple: 1, bomb: 1 };

// towers: for every side what makeTower() wants. isTwin: both get the same tower, which is fair.
function makeDuel({ seed, rule = {}, computer = null, tower = {}, otherTower = null, stock = FULL_STOCK, hill = 5.5 }) {
  let step = 0;
  const dice = () => seededRandom(seed, ++step);
  const own = makeTower(dice, tower), other = otherTower ? makeTower(dice, otherTower) : own;
  const corners = makeHill(dice, hill);
  const world = {
    seed, rule: { pull: GRAVITY, wind: 0, ...rule }, computer, hill: corners, bodies: [],
    bells: [own, other].map(pieces => pieces.filter(({ kind }) => kind === 'bell').length),
    stocks: [{ ...stock }, { ...stock }], shots: [0, 0], player: 0, first: 0,
    flight: null, hitAt: null, awake: [false, false], isAnswer: false, calm: 0, wait: 0, over: null
  };
  world.bodies.push({ ...makeBody(0, boxShape(80, 4), 0, 2, { fixed: true }), kind: 'ground' });
  if (corners) {
    const shape = balanced(corners);               // x and y put the corners back where they were
    world.bodies.push({ ...makeBody(1, shape, corners[0][0] - shape[0][0], corners[0][1] - shape[0][1], { fixed: true }), kind: 'hill' });
  }
  [own, other].forEach((pieces, side) => pieces.forEach((piece, i) => world.bodies.push(makePiece(piece, side, 10 + side * 200 + i))));
  return world;
}

function shapeOf({ kind, wide, high }) {
  if (kind === 'roof') return balanced([[0, -high], [wide / 2, 0], [-wide / 2, 0]]);
  if (kind === 'bell') return balanced([[-wide * .27, -high], [wide * .27, -high], [wide / 2, 0], [-wide / 2, 0]]);
  return boxShape(wide, high);
}

// The tower on the right is the mirror of the one on the left
function makePiece(piece, side, id) {
  const { kind, wide, high } = piece, shape = shapeOf(piece), lowest = Math.max(...shape.map(([, y]) => y));
  const x = (piece.x - TOWER_X) * wayOf(side), y = -piece.bottom - lowest;
  return { ...makeBody(id, shape, x, y, { density: WEIGHTS[kind] }), kind, side, wide, high, ...(kind === 'bell' ? { from: x, start: y, gone: null } : { damage: 0 }) };
}

/* ---------- Shooting ---------- */

const canShoot = world => world.flight === null && !world.wait && world.over === null;
const isComputerTurn = ({ computer, player, over }) => Boolean(computer) && player === 1 && over === null;
const bellsLeft = ({ bodies }, side) => bodies.filter(body => body.kind === 'bell' && body.side === side && body.gone === null).length;
const ballsOf = ({ bodies }) => bodies.filter(({ kind }) => kind === 'ball');
const hasBall = ({ stocks, player }, ball) => ball === 'iron' || stocks[player][ball] > 0;

// Not backwards, and not down into the ground
const allowedAngle = angle => Math.max(-1.5, Math.min(.05, angle));
// On the moon a ball flies just as far, only slower
const speedOf = ({ rule }, power, ball) => (SLOWEST + (FASTEST - SLOWEST) * Math.max(0, Math.min(1, power))) * BALLS[ball].speed * Math.sqrt(rule.pull / GRAVITY);

// Every shot has its own wind. Both players get the same one in a round, seen from their own side.
function windNow({ rule, seed, shots, player }) {
  return rule.wind ? (seededRandom(seed + 77, shots[player]) * 2 - 1) * rule.wind * wayOf(player) : 0;
}

function startOfBall(world, angle, power, ball) {
  const way = wayOf(world.player), speed = speedOf(world, power, ball), right = exact.cos(angle) * way, down = exact.sin(angle);
  return { x: -CANNON.x * way + right * CANNON.length, y: CANNON.y + down * CANNON.length, right: right * speed, down: down * speed };
}

function shoot(world, wanted, power, ball = 'iron') {
  if (!canShoot(world) || !hasBall(world, ball)) return [];
  const angle = allowedAngle(wanted), { radius, density, count } = BALLS[ball], { player } = world;
  for (let i = 0; i < count; i++) {
    const { x, y, right, down } = startOfBall(world, angle + (i - (count - 1) / 2) * SPREAD, power, ball);
    world.bodies.push({ ...makeRound(500 + i, radius, x, y, { density }), right, down, kind: 'ball', ball, radius, hitAt: null });
  }
  world.wind = windNow(world);
  if (ball !== 'iron') world.stocks[player][ball]--;
  world.shots[player]++;
  Object.assign(world, { flight: 0, hitAt: null, calm: 0, awake: [false, false] });
  lastPushes = new Map();                  // everything stood still, so this shot depends on nothing from before
  const { x, y } = startOfBall(world, angle, power, ball);
  return [{ type: 'shoot', x, y, angle, player, ball }];
}

/* ---------- Playing ---------- */

function playDuel(world, seconds) {
  if (world.over !== null) return [];
  const events = [];
  if (world.flight !== null) fly(world, seconds, events);
  else if (world.wait > 0) {
    world.wait = Math.max(0, world.wait - seconds);
    if (!world.wait) endTurn(world, events);
  }
  return events;
}

// A tower wakes up when something that moves comes close to one of its blocks
function wakeTowers(world, moving) {
  const size = ({ radius, wide, high }) => radius ?? (wide + high) / 2;
  for (const side of [0, 1]) if (!world.awake[side]) {
    const near = moving.filter(({ x }) => -x * wayOf(side) > TOWER_X - TOWER_WIDE / 2 - 1);
    world.awake[side] = near.length > 0 && world.bodies.some(body => body.side === side && near.some(other => {
      const room = size(body) + size(other) + .3;
      return Math.abs(body.x - other.x) < room && Math.abs(body.y - other.y) < room;
    }));
  }
}

function fly(world, seconds, events) {
  const balls = ballsOf(world), isAwake = ({ fixed, kind, side }) => fixed || kind === 'ball' || world.awake[side];
  world.flight += seconds;
  for (const ball of balls) if (ball.hitAt === null) ball.right += world.wind * seconds;
  const before = new Map(balls.map(ball => [ball, [ball.right, ball.down]]));
  wakeTowers(world, world.bodies.filter(body => !body.fixed && isAwake(body)));
  const active = world.bodies.filter(isAwake);
  const touches = stepSolids(active, seconds, { pull: { right: 0, down: world.rule.pull }, friction: FRICTION });
  for (const touch of touches) feel(world, touch, before, events);
  for (const ball of balls) if (ball.ball === 'bomb' && ball.hitAt !== null) explode(world, ball, active, events);
  for (const body of active) if (body.kind === 'bell') watchBell(world, body, seconds, events);
  world.bodies = world.bodies.filter(body => !isGone(world, body, events));

  const isCalm = world.bodies.every(body => body.fixed || !isAwake(body) || (exact.hypot(body.right, body.down) < .12 && Math.abs(body.spin) < .15));
  world.calm = isCalm ? world.calm + seconds : 0;
  if ((world.calm > .25 && !ballsOf(world).length) || world.flight > LONGEST) endFlight(world);
}

const takesOf = ({ kind, wide, high }) => TAKES[kind][0] + TAKES[kind][1] * Math.min(1.5, wide * high);

// What a push does to the two things that touch
function feel(world, { one, two, push, x, y }, before, events) {
  for (const [body, other] of [[one, two], [two, one]]) {
    if (body.kind === 'ball' && body.hitAt === null) {
      body.hitAt = world.flight;
      world.hitAt ??= world.flight;
      events.push({ type: other.kind === 'ground' || other.kind === 'hill' ? 'thud' : 'hit', x, y });
    }
    if (!TAKES[body.kind] || body.broken || push < FEELS) continue;
    body.damage += (push - FEELS) / takesOf(body);
    if (body.damage < 1) continue;
    breakBlock(body, events);
    const old = before.get(other);
    if (old) ['right', 'down'].forEach((way, i) => { if (Math.abs(other[way]) < Math.abs(old[i]) * KEEPS_GOING) other[way] = old[i] * KEEPS_GOING; });
  }
}

function breakBlock(body, events) {
  body.broken = true;
  events.push({ type: body.kind === 'stone' ? 'crumble' : 'crack', kind: body.kind, x: body.x, y: body.y, wide: body.wide, high: body.high });
}

function explode(world, bomb, active, events) {
  bomb.broken = true;
  events.push({ type: 'boom', x: bomb.x, y: bomb.y });
  for (const body of active) {
    if (body.fixed || body.kind === 'ball' || body.broken) continue;
    const right = body.x - bomb.x, down = body.y - bomb.y, far = exact.hypot(right, down) || .01, part = 1 - far / BLAST.far;
    if (part <= 0) continue;
    const speed = BLAST.speed * part / Math.max(1, body.mass);
    body.right += right / far * speed;
    body.down += down / far * speed - speed * .3;
    if (!TAKES[body.kind]) continue;
    body.damage += BLAST.damage * part * (body.kind === 'stone' ? .6 : 1);
    if (body.damage >= 1) breakBlock(body, events);
  }
}

// A bell is lost when it falls over, falls down, or is pushed further than its own width
function watchBell(world, body, seconds, events) {
  if (body.gone !== null) { body.gone += seconds; return; }
  const isLost = Math.abs(body.angle) > (world.calm > .15 ? .3 : TIPPED) || body.y - body.start > FELL || Math.abs(body.x - body.from) > PUSHED;
  if (!isLost) return;
  body.gone = 0;
  events.push({ type: 'bell', x: body.x, y: body.y, side: body.side });
}

function isGone(world, { kind, broken, gone, hitAt, x, y }, events) {
  if (kind === 'ground' || kind === 'hill') return false;
  if (broken || gone > .6 || Math.abs(x) > 15 || y > 3) return true;
  if (kind !== 'ball' || hitAt === null || world.flight - hitAt < BALL_TIME) return false;
  events.push({ type: 'puff', x, y });
  return true;
}

function endFlight(world) {
  world.bodies = world.bodies.filter(({ kind, gone }) => kind !== 'ball' && !(gone >= 0 && gone !== null));
  for (const body of world.bodies) Object.assign(body, { right: 0, down: 0, spin: 0 });
  Object.assign(world, { flight: null, calm: 0, wait: PAUSE_AFTER });
}

// Everybody gets the same number of shots. So when the last bell of the player who did not begin falls, that player may still
// answer. If the last bell of the other one falls then too, it is a draw.
function endTurn(world, events) {
  const { player, first, shots } = world, left = [0, 1].map(side => bellsLeft(world, side)), isFirst = player === first;
  const isEnd = !left[0] || !left[1] || shots[1 - first] === MOST_SHOTS;
  if (isEnd && !(isFirst && left[first])) {
    world.over = left[0] === left[1] ? 'draw' : left[0] > left[1] ? 0 : 1;
    events.push({ type: 'over' });
    return;
  }
  world.player = 1 - player;
  world.isAnswer = isEnd;
  events.push({ type: isEnd ? 'answer' : 'turn' });
}

/* ---------- Looking ahead ---------- */

// Where the ball flies, as a list of places, as long as it touches nothing. `length` is how far the dots go.
function lookAhead(world, wanted, power, ball, length) {
  const place = startOfBall(world, allowedAngle(wanted), power, ball), places = [], wind = windNow(world), step = 1 / 120;
  let far = 0, last = 0;
  while (far < length && place.y < -BALLS[ball].radius && Math.abs(place.x) < 11) {
    place.right += wind * step;
    place.down += world.rule.pull * step;
    place.x += place.right * step;
    place.y += place.down * step;
    far += exact.hypot(place.right, place.down) * step;
    if (far - last > .55) { last = far; places.push({ x: place.x, y: place.y }); }
  }
  return places;
}
