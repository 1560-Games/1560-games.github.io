/*
  1560 Games Pinball, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the ball, the flippers and the points. It plays the `world` (plain numbers and lists) in small steps, and
  never touches the page. table.js says what is on the table, rolling.js how a ball bounces off a wall.

  The screen sets world.pressed = [left, right] and world.pulls (the key that only pulls the plunger), and calls
  playPinball() and nudge(). Both return a list of events, such as { type: 'bumper', x, y, points }.
*/

const PARTS_OF_STEP = 4;                      // every step of 1/120 s is played in four, so no ball flies through a wall
const FASTEST = 400;                          // of a ball, in table units per second

// slope: how fast the ball rolls down. long: the flippers. save: seconds in which a lost ball comes back.
const PHYSICS = {
  easy:   { slope: 88, long: 19, save: 14 },
  medium: { slope: 112, long: 18.3, save: 9 },
  hard:   { slope: 140, long: 17.5, save: 5 }
};
const FLIP_UP = 17.5, FLIP_DOWN = 11;           // radians per second
const POINTS = { bumper: 10, sling: 5, target: 50, bank: 500, lane: 50, lanes: 300, turn: 10, rail: 400, nest: 400, light: 250, all: 2500, skill: 500 };
const TILT = 2.6;                             // so many nudges in a short time are too many
const LONG_AWAY = 12;                         // seconds, see freeStuck()
const LAST_BONUS = 5;                         // the bonus is at most five times as much

/* ---------- The beginning ---------- */

//   plan       the table, see makers.js
//   level      a key of PHYSICS
//   balls      how many balls every player gets
//   save       false: a lost ball never comes back
//   seconds    play against the clock, with as many balls as you need
//   isTwin     always two balls at the same time
function makePinballWorld({ plan, level = 'medium', players = 1, balls = 3, save = true, seconds = null, isTwin = false }) {
  const world = {
    plan, level, allBalls: balls, canSave: save, seconds, isTwin, turn: 0, over: false,
    players: Array.from({ length: players }, () => ({
      score: 0, ball: 1, extra: 0, hadExtra: false, round: 0, allLights: 0, bonus: 0, times: 1,
      parts: plan.parts.map(({ type, count }) => ({ count: 0, done: false, lit: Array(type === 'lanes' ? count : 3).fill(false), wait: 0, turns: 0, phase: 0 }))
    })),
    balls: [], flippers: [{ lift: 0 }, { lift: 0 }], pressed: [false, false], pulls: false,
    pull: 0, pullTime: 0, isReady: false, launched: 0, skill: 0,
    waiting: 0, waitTime: 0, saveLeft: 0, isFeast: false, nudges: 0, isTilted: false
  };
  serve(world);
  return world;
}

const playerOf = world => world.players[world.turn];
const isInLane = ball => ball.inLane && !ball.rail;
const isDouble = world => world.isFeast && world.balls.length + world.waiting > 1;

// A ball in the launch lane. isAuto: it leaves by itself, because you are busy with another ball.
function addBall(world, isAuto) {
  world.balls.push({ x: LANE.x, y: LANE.floor - BALL, right: 0, down: 0, inLane: true, isAuto, stuck: { x: 0, y: 0, time: 0, times: 0, high: 0 } });
}

function serve(world) {
  world.isReady = false;
  world.pull = world.pullTime = 0;
  world.saveLeft = world.canSave && world.seconds === null ? PHYSICS[world.level].save : 0;
  world.launched = 0;
  world.isFeast = world.isTilted = false;
  world.nudges = 0;
  world.skill = world.launches = (world.launches ?? -1) + 1;                     // which lane at the top gives extra
  world.waiting = world.isTwin ? 1 : 0;
  world.waitTime = 1.5;
  addBall(world, false);
}

/* ---------- Points and lights ---------- */

function addPoints(world, points) {
  const worth = world.isTilted ? 0 : points * (isDouble(world) ? 2 : 1);
  playerOf(world).score += worth;
  return worth;
}

const neededFor = (world, part) => NEEDED[world.plan.parts[part].type](playerOf(world).round);

// A part did its work. When it did so often enough its light goes on, and with all lights on the feast begins.
function countPart(world, part, events, x, y) {
  const player = playerOf(world), state = player.parts[part];
  if (world.isTilted) return;
  player.bonus += 10;
  state.count++;
  if (state.done || state.count < neededFor(world, part)) return;
  state.done = true;
  player.bonus += 100;
  events.push({ type: 'light', part, x, y, points: addPoints(world, POINTS.light) });
  if (!world.plan.parts.every((one, i) => !hasLight(one) || player.parts[i].done)) return;

  player.round++;
  player.allLights++;
  for (const one of player.parts) Object.assign(one, { count: 0, done: false });
  const getsExtra = !player.hadExtra && world.seconds === null;
  if (getsExtra) { player.extra++; player.hadExtra = true; }
  world.waiting += 2;
  world.waitTime = .8;
  world.isFeast = true;
  world.saveLeft = Math.max(world.saveLeft, world.canSave ? PHYSICS[world.level].save : 0);
  events.push({ type: 'feast', x: MIDDLE, y: 112, points: addPoints(world, POINTS.all), getsExtra });
}

function hitTarget(world, part, spot, x, y, events) {
  const state = playerOf(world).parts[part];
  if (state.wait > 0) return;
  const isNew = !state.lit[spot];
  state.lit[spot] = true;
  events.push({ type: 'target', x, y, points: addPoints(world, isNew ? POINTS.target : POINTS.bumper) });
  if (!state.lit.every(Boolean)) return;
  state.wait = .9;                            // then they come up again, see playParts()
  events.push({ type: 'bank', x, y, points: addPoints(world, POINTS.bank) });
  countPart(world, part, events, x, y);
}

function rollOver(world, { part, spot, x, y }, events) {
  const player = playerOf(world), state = player.parts[part], { count } = world.plan.parts[part];
  if (state.wait > 0) return;
  if (world.launched < 5 && world.skill % count === spot && !world.skillDone) {
    world.skillDone = true;
    events.push({ type: 'skill', x, y: y + 9, points: addPoints(world, POINTS.skill) });
  }
  world.skillDone = true;
  if (!state.lit[spot]) events.push({ type: 'lane', x, y, points: addPoints(world, POINTS.lane) });
  state.lit[spot] = true;
  if (!state.lit.every(Boolean)) return;
  state.wait = .9;
  player.times = Math.min(LAST_BONUS, player.times + 1);
  events.push({ type: 'lanes', x: MIDDLE, y: 34, points: addPoints(world, POINTS.lanes), times: player.times });
  countPart(world, part, events, x, y);
}

/* ---------- One step ---------- */

function playPinball(world, seconds) {
  const events = [];
  if (world.over) return events;
  pressFlippers(world, events);               // they move in the small parts below
  playPlunger(world, seconds, events);
  playParts(world, seconds, events);
  for (let i = 0; i < PARTS_OF_STEP; i++) {
    moveFlippers(world, seconds / PARTS_OF_STEP);
    for (const ball of world.balls) moveBall(world, ball, seconds / PARTS_OF_STEP, events);
    world.balls.forEach((one, n) => world.balls.slice(n + 1).forEach(two => {
      if (!one.rail && !two.rail && !one.nest && !two.nest) bounceBalls(one, two, 2 * BALL, .8);
    }));
  }
  world.nudges = Math.max(0, world.nudges - seconds * .4);
  const isPlaying = world.balls.some(ball => !ball.inLane);
  if (isPlaying) {
    world.launched += seconds;
    world.saveLeft = Math.max(0, world.saveLeft - seconds);
    if (world.seconds !== null) {
      world.seconds = Math.max(0, world.seconds - seconds);
      if (!world.seconds) return endGame(world, events);
    }
  }
  for (const ball of world.balls) freeStuck(world, ball, seconds);
  loseBalls(world, events);
  return events;
}

function pressFlippers(world, events) {
  world.flippers.forEach((flipper, i) => {
    const isPressed = world.pressed[i] && !world.isTilted;
    if (isPressed && !flipper.wasPressed) {
      events.push({ type: 'flip' });
      // The lights of the lanes at the top move along, so that you can bring them under the ball
      const at = world.plan.parts.findIndex(({ type }) => type === 'lanes'), state = playerOf(world).parts[at];
      if (state && !state.wait) state.lit = i ? [state.lit.at(-1), ...state.lit.slice(0, -1)] : [...state.lit.slice(1), state.lit[0]];
    }
    flipper.wasPressed = isPressed;
  });
}

// Hold a finger on the screen to pull, and let go to launch. A finger that was still down from before does not count.
function playPlunger(world, seconds, events) {
  const waitsForYou = world.balls.find(ball => ball.inLane && !ball.isAuto && isAtRest(ball)), isHeld = world.pressed.some(Boolean) || world.pulls;
  if (waitsForYou) {
    if (!isHeld && !world.isReady) world.isReady = true;
    if (isHeld && world.isReady) {
      world.pullTime += seconds;
      world.pull = 1 - Math.abs(1 - world.pullTime / .9 % 2);                     // up, down and up again
    } else if (world.pullTime) launch(world, waitsForYou, world.pull, events);
  }
  // More balls come when the lane is empty
  if (world.balls.some(ball => ball.inLane)) {
    const auto = world.balls.find(ball => ball.inLane && ball.isAuto && isAtRest(ball));
    if (auto && (world.waitTime -= seconds) <= 0) { launch(world, auto, .3 + .1 * (world.launches % 6), events); world.waitTime = .8; world.launches++; }
  } else if (world.waiting && (world.waitTime -= seconds) <= 0) {
    world.waiting--;
    world.waitTime = .4;
    addBall(world, true);
  }
}
const isAtRest = ball => ball.y > LANE.floor - BALL - .6 && Math.abs(ball.down) < 8;

function launch(world, ball, pull, events) {
  ball.down = -Math.sqrt(2 * PHYSICS[world.level].slope * 165) * (1.015 + .26 * pull);
  if (!ball.isAuto) { world.pull = world.pullTime = 0; world.isReady = false; world.skillDone = false; world.launched = 0; }
  events.push({ type: 'launch' });
}

// Everything on the table that goes on by itself: targets that come up again and spinners that turn
function playParts(world, seconds, events) {
  const { spinners } = tableOf(world), { parts } = playerOf(world);
  for (const state of parts) {
    if (state.wait > 0 && (state.wait -= seconds) <= 0) { state.wait = 0; state.lit.fill(false); }
  }
  for (const { part, x, y } of spinners) {
    const state = parts[part];
    if (!state.turns) continue;
    const before = Math.floor(state.phase), turned = Math.min(state.turns, (1.5 + state.turns * 2) * seconds);
    state.turns -= turned;
    state.phase += turned;
    if (state.turns < .01) state.turns = 0;
    if (Math.floor(state.phase) === before) continue;
    events.push({ type: 'turn', x, y, points: addPoints(world, POINTS.turn) });
    countPart(world, part, events, x, y);
  }
}

/* ---------- The flippers ---------- */

// Where a flipper is now: from its axle to its tip, and how fast it turns. side: 0 left, 1 right.
function flipperAt(world, side) {
  const { long } = PHYSICS[world.level], { lift, turn = 0 } = world.flippers[side], way = side ? -1 : 1;
  const angle = FLIPPER.rest + (FLIPPER.up - FLIPPER.rest) * lift, x = MIDDLE - way * FLIPPER.out;
  return { x1: x, y1: FLIPPER.y, x2: x + way * long * exact.cos(angle), y2: FLIPPER.y + long * exact.sin(angle), turn: turn * way };
}

function moveFlippers(world, seconds) {
  const whole = FLIPPER.rest - FLIPPER.up;
  world.flippers.forEach((flipper, i) => {
    const goal = world.pressed[i] && !world.isTilted ? 1 : 0, most = (goal ? FLIP_UP : FLIP_DOWN) * seconds / whole, before = flipper.lift;
    flipper.lift = goal ? Math.min(1, before + most) : Math.max(0, before - most);
    flipper.turn = -(flipper.lift - before) * whole / seconds;       // turning up is a smaller angle
  });
}

function bounceOffFlipper(world, ball, side) {
  const flipper = flipperAt(world, side), { x1, y1, x2, y2, turn } = flipper;
  if (ball.y < y1 - 25) return;
  const { x, y } = closestOnWall(flipper, ball.x, ball.y);
  const part = exact.hypot(x - x1, y - y1) / exact.hypot(x2 - x1, y2 - y1), reach = BALL + FLIPPER.thick + (FLIPPER.tip - FLIPPER.thick) * part;
  if (exact.hypot(ball.x - x, ball.y - y) >= reach) return;
  // How fast the flipper itself moves at that place. We look at the ball from the flipper, so it bounces off
  // something that stands still, and add the speed again afterwards.
  const right = -turn * (y - y1), down = turn * (x - x1);
  ball.right -= right;
  ball.down -= down;
  bounceOffPoint(ball, x, y, reach, turn ? .25 : .4);
  ball.right += right;
  ball.down += down;
}

/* ---------- A ball ---------- */

function moveBall(world, ball, seconds, events) {
  const { slope } = PHYSICS[world.level], table = tableOf(world);
  if (ball.rail) return moveOnRail(world, ball, seconds, events);
  if (ball.nest) return waitInNest(world, ball, seconds, events);
  if (ball.deaf) ball.deaf = Math.max(0, ball.deaf - seconds);

  ball.down += slope * seconds;
  const speed = exact.hypot(ball.right, ball.down), kept = Math.min(1, FASTEST / speed) * (1 - .06 * seconds);
  ball.right *= kept;
  ball.down *= kept;
  const oldY = ball.y;
  ball.x += ball.right * seconds;
  ball.y += ball.down * seconds;
  if (ball.inLane && ball.x < 88) ball.inLane = false;

  stayUnderCorners(ball);
  const { parts } = playerOf(world);
  for (const wall of table.strips[Math.max(0, Math.floor(ball.y / STRIP))] ?? []) {
    const near = wall.half + BALL;
    if (ball.x < Math.min(wall.x1, wall.x2) - near || ball.x > Math.max(wall.x1, wall.x2) + near) continue;       // far away
    if (wall.isGate && ball.inLane) continue;
    const isTarget = wall.part !== undefined;
    if (isTarget && world.plan.parts[wall.part].type === 'bank' && parts[wall.part].lit[wall.spot]) continue;     // this one has dropped
    const hit = bounceOffWall(ball, wall, near, wall.bounce);
    if (hit > 12 && isTarget) hitTarget(world, wall.part, wall.spot, ball.x, ball.y, events);
    else if (hit > 22 && wall.kick) kickOff(world, ball, wall, events);
    else if (hit > 60) events.push({ type: 'knock' });
  }
  for (const bumper of table.bumpers) {
    if (!bounceOffPoint(ball, bumper.x, bumper.y, bumper.radius + BALL, .5) || world.isTilted) continue;
    const right = (ball.x - bumper.x) / (bumper.radius + BALL), down = (ball.y - bumper.y) / (bumper.radius + BALL);
    // Never twice in exactly the same direction, or a ball can go up and down between two things for ever
    const turn = .25 * exact.sin(playerOf(world).score * 1.7);
    pushAway(ball, right * exact.cos(turn) - down * exact.sin(turn), down * exact.cos(turn) + right * exact.sin(turn), 150);
    events.push({ type: 'bumper', x: bumper.x, y: bumper.y, part: bumper.part, spot: bumper.spot, points: addPoints(world, POINTS.bumper) });
    countPart(world, bumper.part, events, bumper.x, bumper.y);
  }
  bounceOffFlipper(world, ball, 0);
  bounceOffFlipper(world, ball, 1);

  for (const place of table.rollovers) {
    if (Math.abs(ball.x - place.x) < 4 && (oldY - place.y) * (ball.y - place.y) <= 0 && oldY !== ball.y) rollOver(world, place, events);
  }
  for (const { part, x, y, half } of table.spinners) {
    if (Math.abs(ball.x - x) < half && (oldY - y) * (ball.y - y) < 0) {
      parts[part].turns = Math.min(14, parts[part].turns + 1 + Math.abs(ball.down) / 28);
      ball.down *= .94;
    }
  }
  for (const nest of table.nests) {
    if (ball.deaf || exact.hypot(ball.x - nest.x, ball.y - nest.y) > nest.reach) continue;
    Object.assign(ball, { x: nest.x, y: nest.y, right: 0, down: 0, nest: { part: nest.part, left: 1.1 } });
    events.push({ type: 'nest', x: nest.x, y: nest.y, points: addPoints(world, POINTS.nest) });
    countPart(world, nest.part, events, nest.x, nest.y);
  }
  for (const rail of table.rails) {
    if (ball.down < 0 && ball.y <= 91 && ball.y > 86 && Math.abs(ball.x - rail.x) < 2.2) ball.rail = { part: rail.part, far: 0, speed: -ball.down };
  }
}

// At least this speed away from the thing it hit. (right, down) has length 1.
function pushAway(ball, right, down, speed) {
  const now = ball.right * right + ball.down * down, more = Math.max(0, speed - now);
  ball.right += right * more;
  ball.down += down * more;
}

function kickOff(world, ball, wall, events) {
  if (world.isTilted) return;
  const { x, y } = closestOnWall(wall, ball.x, ball.y), far = exact.hypot(ball.x - x, ball.y - y);
  pushAway(ball, (ball.x - x) / far, (ball.y - y) / far, wall.kick);
  events.push({ type: 'sling', side: wall.sling, x, y, points: addPoints(world, POINTS.sling) });
}

// The round corners at the top. Here the ball is inside the circle, not outside.
function stayUnderCorners(ball) {
  if (ball.y > 32) return;
  for (const { x, y, radius, side } of CORNERS) {
    const right = ball.x - x, down = ball.y - y, far = exact.hypot(right, down), most = radius - EDGE - BALL;
    if (right * side < 0 || far <= most) continue;
    ball.x = x + right / far * most;
    ball.y = y + down / far * most;
    const speed = (ball.right * right + ball.down * down) / far;
    if (speed <= 0) continue;
    ball.right -= 1.3 * speed * right / far;
    ball.down -= 1.3 * speed * down / far;
  }
}

// On a rail the ball can only go forwards and backwards. Too slow, and it rolls back out of the mouth.
function moveOnRail(world, ball, seconds, events) {
  const rail = tableOf(world).rails.find(({ part }) => part === ball.rail.part), state = ball.rail;
  const { slope } = onRail(rail, state.far);
  state.speed += slope * PHYSICS[world.level].slope * (slope < 0 ? 1.7 : .8) * seconds;
  state.speed *= 1 - .25 * seconds;
  const wasUp = state.far > rail.length / 2;
  state.far += state.speed * seconds;
  const { x, y } = onRail(rail, state.far);
  ball.x = x;
  ball.y = y;
  if (!wasUp && state.far > rail.length / 2) {
    events.push({ type: 'rail', x, y, points: addPoints(world, POINTS.rail) });
    countPart(world, rail.part, events, x, y);
  }
  if (state.far > 0 && state.far < rail.length) return;
  const isThrough = state.far >= rail.length;
  delete ball.rail;
  ball.right = 0;
  ball.down = isThrough ? Math.min(50, state.speed) : Math.max(20, -state.speed);
  if (!isThrough) ball.y = 91.2;
}

function waitInNest(world, ball, seconds, events) {
  ball.nest.left -= seconds;
  if (ball.nest.left > 0) return;
  const nest = tableOf(world).nests.find(({ part }) => part === ball.nest.part);
  delete ball.nest;
  // Not always with exactly the same speed, as in a real one
  ball.right = nest.right * (1 + .12 * exact.sin(playerOf(world).score));
  ball.down = nest.down;
  ball.deaf = .7;
  events.push({ type: 'throw' });
}

// A ball that hardly moves for a few seconds gets a push, unless you hold it on a flipper yourself.
// And one that stays away from the flippers very long gets a push to the side now and then.
function freeStuck(world, ball, seconds) {
  const { stuck } = ball;
  stuck.high = ball.inLane || ball.y > 125 ? 0 : stuck.high + seconds;
  if (stuck.high > LONG_AWAY) {
    stuck.high -= 1.5;
    ball.right += ball.x < MIDDLE ? 55 : -55;
  }
  if (ball.inLane || exact.hypot(ball.x - stuck.x, ball.y - stuck.y) > 5) { Object.assign(stuck, { x: ball.x, y: ball.y, time: 0 }); return; }
  if (ball.y > 140 && world.pressed.some(Boolean)) return;
  stuck.time += seconds;
  if (stuck.time < 3.5) return;
  stuck.time = 0;
  stuck.times++;
  ball.right += (stuck.times % 2 ? 60 : -60) * (1 + stuck.times % 3 / 2);
  ball.down -= 70;
}

/* ---------- Nudging ---------- */

// A push against the table, up and towards the middle. Too many in a short time and the table tilts.
function nudge(world) {
  if (world.over || world.isTilted || !world.balls.some(ball => !ball.inLane)) return [];
  world.nudges++;
  for (const ball of world.balls) {
    if (ball.inLane || ball.rail || ball.nest) continue;
    ball.down -= 38;
    ball.right += ball.x < MIDDLE ? 34 : -34;
  }
  if (world.nudges <= TILT) return [{ type: 'nudge', isWarning: world.nudges > TILT - 1 }];
  world.isTilted = true;
  world.isFeast = false;
  world.saveLeft = world.waiting = 0;
  return [{ type: 'tilt' }];
}

/* ---------- Losing a ball ---------- */

function loseBalls(world, events) {
  const lost = world.balls.filter(ball => ball.y > TABLE.height + BALL);
  if (!lost.length) return;
  world.balls = world.balls.filter(ball => !lost.includes(ball));
  if (world.saveLeft > 0 && !world.isTilted) {
    world.waiting += lost.length;
    world.waitTime = Math.max(world.waitTime, .6);
    events.push({ type: 'saved' });
    // Once per ball, unless there are more of them on the table
    if (!world.isFeast) world.saveLeft = 0;
    return;
  }
  if (world.balls.some(ball => !ball.inLane) || (world.isTwin && world.waiting) || (world.isFeast && world.balls.length + world.waiting)) {
    events.push({ type: 'one-less' });
    return;
  }
  const player = playerOf(world), bonus = world.isTilted ? 0 : player.bonus * player.times;
  player.score += bonus;
  events.push({ type: 'drain', bonus, wasTilted: world.isTilted, player: world.turn });
  Object.assign(player, { bonus: 0, times: 1 });
  world.balls = [];
  if (world.seconds !== null) return serve(world);
  if (player.extra) {
    player.extra--;
    events.push({ type: 'again' });
    return serve(world);
  }
  player.ball++;
  const others = world.players.map((_, i) => (world.turn + 1 + i) % world.players.length);
  const next = others.find(i => world.players[i].ball <= world.allBalls);
  if (next === undefined) return endGame(world, events);
  const isOther = next !== world.turn;
  world.turn = next;
  serve(world);
  events.push({ type: 'next', isOther });
}

function endGame(world, events) {
  if (world.seconds === 0) { const player = playerOf(world); player.score += player.bonus * player.times; }
  world.over = true;
  world.balls = [];
  events.push({ type: 'over' });
  return events;
}
