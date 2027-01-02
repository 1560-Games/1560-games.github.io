/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  solid.js: solid things that fall, stack, roll and topple. For Stacking tower, Tumbling Cans and Knock-On.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.
  Load exact.js first: with it two phones see exactly the same. So no Math.sin(), Math.cos(), Math.hypot() or ** in here.

  A body is a plain object, so it can be saved with the game:
    id             a number that no other body has
    shape          its corners around its middle: [[x, y], ...], clockwise on the screen, without dents
    x, y, angle    the place of its middle, and how far it has turned (radians, clockwise)
    right, down, spin   its speed: to the right, down, and turning
    mass, inertia  how hard it is to push, and to turn. makeBody() works these out.
    fixed          true for the ground and everything else that never moves
  And only if a game needs them:
    round          its radius, for a real circle. Make it with makeRound(). It has no shape.
    pinned         true for something that turns around its middle but stays where it is, such as a seesaw
    lift           how much of gravity it feels: 1 is normal, 0 floats, below 0 goes up, such as a balloon
    bounce         which part of its speed it keeps when it hits something, from 0 to 1
    spring         the least speed with which it throws things back from its first side: a trampoline
    belt           the speed of its surface, clockwise: a conveyor belt

  How it works, for every small step (this is the known way of "sequential impulses"):
  1. Gravity makes everything a bit faster.
  2. findTouches() looks where two bodies touch: at most two points for each pair.
  3. In every touching point the bodies push each other away, just enough that they do not go into each other,
     and friction holds them back sideways. One push changes the others, so we go round all points a number of times.
     We start with the pushes of the step before: in a tower at rest those are already right.
  4. Everything moves.
*/

const ROUNDS = 14;                 // more is a stiffer tower, but also more work
const SLACK = .006;                // bodies may be this far into each other. Without it they would tremble.
const CORRECTION = .18;            // which part of what is too deep gets solved in one step
const CREEP = .02;                 // slower than this counts as lying still

/* ---------- Bodies ---------- */

function makeBody(id, shape, x, y, { angle = 0, density = 1, fixed = false } = {}) {
  // The surface, and how far it lies from the middle, from one triangle per side
  let surface = 0, turning = 0;
  shape.forEach(([x1, y1], i) => {
    const [x2, y2] = shape[(i + 1) % shape.length], part = (x1 * y2 - x2 * y1) / 2;
    surface += part;
    turning += part * (x1 * x1 + x1 * x2 + x2 * x2 + y1 * y1 + y1 * y2 + y2 * y2) / 6;
  });
  return { id, shape, x, y, angle, right: 0, down: 0, spin: 0, mass: surface * density, inertia: turning * density, fixed };
}

// A real circle, that rolls smoothly
function makeRound(id, radius, x, y, { density = 1 } = {}) {
  const mass = Math.PI * radius * radius * density;
  return { id, round: radius, shape: [], x, y, angle: 0, right: 0, down: 0, spin: 0, mass, inertia: mass * radius * radius / 2, fixed: false };
}

// Moves the corners so that the balance point of a shape is at 0, 0. makeBody() counts on that.
function balanced(shape) {
  let surface = 0, x = 0, y = 0;
  shape.forEach(([x1, y1], i) => {
    const [x2, y2] = shape[(i + 1) % shape.length], part = x1 * y2 - x2 * y1;
    surface += part;
    x += part * (x1 + x2) / 3;
    y += part * (y1 + y2) / 3;
  });
  return shape.map(([x1, y1]) => [x1 - x / surface, y1 - y / surface]);
}

const boxShape = (width, height) => [[-width / 2, -height / 2], [width / 2, -height / 2], [width / 2, height / 2], [-width / 2, height / 2]];

// Where the corners of a body are now
function cornersOf({ shape, x, y, angle }) {
  const cos = exact.cos(angle), sin = exact.sin(angle);
  return shape.map(([right, down]) => [x + right * cos - down * sin, y + right * sin + down * cos]);
}

/* ---------- Touching ---------- */

// Of all sides of `one`: the side that is furthest away from `two`, or the least deep into it. Above zero they do not touch.
function bestSide(one, two) {
  let best = { apart: -Infinity };
  for (let i = 0; i < one.length; i++) {
    const [x1, y1] = one[i], [x2, y2] = one[(i + 1) % one.length], length = exact.hypot(x2 - x1, y2 - y1);
    const right = (y2 - y1) / length, down = (x1 - x2) / length;       // points out of the body
    let apart = Infinity;
    for (const [x, y] of two) apart = Math.min(apart, (x - x1) * right + (y - y1) * down);
    if (apart > best.apart) best = { apart, side: i, right, down };
    if (apart > 0) break;
  }
  return best;
}

// The points where two bodies touch: [{ key, x, y, right, down, deep }]. right and down point from the first body to the second.
function touchPoints(first, second, corners1, corners2) {
  if (first.round || second.round) return roundTouch(first, second, corners1, corners2);
  const side1 = bestSide(corners1, corners2);
  if (side1.apart > 0) return [];
  const side2 = bestSide(corners2, corners1);
  if (side2.apart > 0) return [];
  // One side is the floor. The first body wins when it hardly matters, or the choice would change all the time.
  const isSecond = side2.apart > side1.apart + .003, floor = isSecond ? side2 : side1;
  const [flat, other] = isSecond ? [corners2, corners1] : [corners1, corners2];

  // The side of the other body that faces the floor the most
  let facing = 0, least = Infinity;
  for (let i = 0; i < other.length; i++) {
    const [x1, y1] = other[i], [x2, y2] = other[(i + 1) % other.length];
    const same = ((y2 - y1) * floor.right + (x1 - x2) * floor.down) / exact.hypot(x2 - x1, y2 - y1);
    if (same < least) { least = same; facing = i; }
  }
  // Cut off what sticks out past the ends of the floor
  let line = [other[facing], other[(facing + 1) % other.length]];
  const [startX, startY] = flat[floor.side], [endX, endY] = flat[(floor.side + 1) % flat.length];
  const alongX = -floor.down, alongY = floor.right;
  for (const [x, y, way] of [[startX, startY, 1], [endX, endY, -1]]) {
    const [far1, far2] = line.map(([px, py]) => ((px - x) * alongX + (py - y) * alongY) * way);
    if (far1 < 0 && far2 < 0) return [];
    const cut = () => { const part = far1 / (far1 - far2); return [0, 1].map(i => line[0][i] + (line[1][i] - line[0][i]) * part); };
    if (far1 < 0) line = [cut(), line[1]];
    else if (far2 < 0) line = [line[0], cut()];
  }
  const turn = isSecond ? -1 : 1, points = [];
  line.forEach(([x, y], i) => {
    const deep = -((x - startX) * floor.right + (y - startY) * floor.down);
    if (deep < 0) return;
    points.push({
      key: `${first.id} ${second.id} ${isSecond ? 2 : 1} ${floor.side} ${facing} ${i}`,
      x, y, right: floor.right * turn, down: floor.down * turn, deep
    });
  });
  return points;
}

// The one point where a circle touches something: another circle, or the closest place on the edge of a shape
function roundTouch(first, second, corners1, corners2) {
  const key = `${first.id} ${second.id} round`;
  if (first.round && second.round) {
    const far = exact.hypot(second.x - first.x, second.y - first.y) || 1e-9, deep = first.round + second.round - far;
    if (deep < 0) return [];
    const right = (second.x - first.x) / far, down = (second.y - first.y) / far;
    return [{ key, x: first.x + right * first.round, y: first.y + down * first.round, right, down, deep, side: 0 }];
  }
  const [ball, corners, turn] = first.round ? [first, corners2, -1] : [second, corners1, 1];
  let best = { far: Infinity }, isInside = true;
  corners.forEach(([x1, y1], side) => {
    const [x2, y2] = corners[(side + 1) % corners.length], long = exact.hypot(x2 - x1, y2 - y1);
    const part = Math.max(0, Math.min(1, ((ball.x - x1) * (x2 - x1) + (ball.y - y1) * (y2 - y1)) / (long * long)));
    const x = x1 + part * (x2 - x1), y = y1 + part * (y2 - y1), far = exact.hypot(ball.x - x, ball.y - y);
    const out = [(y2 - y1) / long, (x1 - x2) / long];                  // points out of the shape
    if ((ball.x - x1) * out[0] + (ball.y - y1) * out[1] > 0) isInside = false;
    if (far < best.far) best = { far, x, y, side, out };
  });
  const { far, x, y, side, out } = best;
  if (!isInside && far > ball.round) return [];
  const [right, down] = isInside || far < 1e-9 ? out : [(ball.x - x) / far, (ball.y - y) / far];
  return [{ key, x, y, right: right * turn, down: down * turn, deep: isInside ? ball.round + far : ball.round - far, side }];
}

// What stands fixed has the same corners every time, so we work them out once
const resting = new WeakMap();
function boxAtRest(body) {
  const known = resting.get(body);
  if (known && known.x === body.x && known.y === body.y && known.angle === body.angle) return known.box;
  const corners = cornersOf(body), xs = corners.map(([x]) => x), ys = corners.map(([, y]) => y);
  const box = { body, corners, left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  resting.set(body, { x: body.x, y: body.y, angle: body.angle, box });
  return box;
}

// All touching points between all bodies
function findTouches(bodies) {
  const boxes = bodies.map(body => {
    const { x, y, round } = body;
    if (round) return { body, corners: [], left: x - round, right: x + round, top: y - round, bottom: y + round };
    if (body.fixed) return boxAtRest(body);
    const corners = cornersOf(body), xs = corners.map(([x]) => x), ys = corners.map(([, y]) => y);
    return { body, corners, left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  }).sort((a, b) => a.top - b.top);
  const touches = [];
  // From top to bottom: a box can only touch the ones that begin before it ends
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length && boxes[j].top <= boxes[i].bottom; j++) {
      const [one, two] = boxes[i].body.id < boxes[j].body.id ? [boxes[i], boxes[j]] : [boxes[j], boxes[i]];
      if ((one.body.fixed && two.body.fixed) || one.left > two.right || two.left > one.right) continue;
      for (const point of touchPoints(one.body, two.body, one.corners, two.corners)) touches.push({ ...point, one: one.body, two: two.body });
    }
  }
  return touches;
}

/* ---------- One step ---------- */

let lastPushes = new Map();        // the pushes of the step before, by the key of the point

// Does work() with other bodies, without forgetting the pushes between the ones on the screen
function asideSolids(work) {
  const mine = lastPushes;
  try { return work(); } finally { lastPushes = mine; }
}

// pull: { right, down }, gravity and maybe wind. friction: 0 is ice, 1 is rubber.
// Gives the points where bodies touch: [{ one, two, x, y, ... }]
function stepSolids(bodies, seconds, { pull, friction = .6 }) {
  for (const body of bodies) {
    if (body.fixed) { body.right = body.down = body.spin = 0; continue; }
    if (body.pinned) body.right = body.down = 0;
    else {
      const { lift = 1 } = body;
      body.right += pull.right * seconds * lift;
      body.down += pull.down * seconds * lift;
    }
    body.spin *= 1 - .4 * seconds;
  }

  const touches = findTouches(bodies);
  for (const touch of touches) {
    const { one, two, x, y, right, down, deep, key } = touch;
    touch.light1 = one.fixed || one.pinned ? 0 : 1 / one.mass; touch.turn1 = one.fixed ? 0 : 1 / one.inertia;
    touch.light2 = two.fixed || two.pinned ? 0 : 1 / two.mass; touch.turn2 = two.fixed ? 0 : 1 / two.inertia;
    touch.x1 = x - one.x; touch.y1 = y - one.y; touch.x2 = x - two.x; touch.y2 = y - two.y;
    // How much the speed in this point changes for a push of 1: straight, and sideways
    const change = (toRight, toDown) => {
      const arm1 = touch.x1 * toDown - touch.y1 * toRight, arm2 = touch.x2 * toDown - touch.y2 * toRight;
      return touch.light1 + touch.light2 + touch.turn1 * (arm1 * arm1) + touch.turn2 * (arm2 * arm2);
    };
    touch.straight = 1 / change(right, down);
    touch.sideways = 1 / change(-down, right);
    touch.solve = CORRECTION / seconds * Math.max(0, deep - SLACK);
    touch.run = (one.belt ?? 0) + (two.belt ?? 0);
    if (one.bounce || two.bounce || one.spring || two.spring) bounceBack(touch);
    [touch.push, touch.rub] = lastPushes.get(key) ?? [0, 0];
    pushApart(touch, right * touch.push - down * touch.rub, down * touch.push + right * touch.rub);
  }

  for (let round = 0; touches.length && round < ROUNDS; round++) {
    for (const touch of touches) {
      const { right, down } = touch;
      // Straight: only pushing is possible, never pulling
      let [fastX, fastY] = speedBetween(touch);
      const push = Math.max(0, touch.push + touch.straight * (touch.solve - (fastX * right + fastY * down)));
      let extra = push - touch.push;
      touch.push = push;
      pushApart(touch, right * extra, down * extra);
      // Sideways: friction, at most a part of the straight push
      [fastX, fastY] = speedBetween(touch);
      const most = friction * touch.push, rub = Math.max(-most, Math.min(most, touch.rub - touch.sideways * (fastY * right - fastX * down - touch.run)));
      extra = rub - touch.rub;
      touch.rub = rub;
      pushApart(touch, -down * extra, right * extra);
    }
  }
  lastPushes = new Map(touches.map(({ key, push, rub }) => [key, [push, rub]]));

  for (const body of bodies) {
    if (body.fixed) continue;
    // What hardly moves gets slower. Without this a high tower would slowly bend by rounding errors alone.
    if (Math.abs(body.spin) < CREEP && exact.hypot(body.right, body.down) < CREEP) { body.right *= .85; body.down *= .85; body.spin *= .85; }
    body.x += body.right * seconds;
    body.y += body.down * seconds;
    body.angle += body.spin * seconds;
  }
  return touches;
}

// How fast two bodies must leave each other after a bump
function bounceBack(touch) {
  const { one, two, right, down, side } = touch, [fastX, fastY] = speedBetween(touch), hit = -(fastX * right + fastY * down);
  if (hit > 1.2) touch.solve = Math.max(touch.solve, hit * Math.max(one.bounce ?? 0, two.bounce ?? 0));
  for (const [body, way] of [[one, 1], [two, -1]]) {
    if (!body.spring) continue;
    const isTop = side !== undefined ? side === 0 : (exact.sin(body.angle) * right - exact.cos(body.angle) * down) * way > .7;
    if (isTop) touch.solve = Math.max(touch.solve, body.spring, Math.min(hit, body.spring * 1.4));
  }
}

// How fast the second body moves away from the first one, in this point
const speedBetween = ({ one, two, x1, y1, x2, y2 }) =>
  [two.right - two.spin * y2 - one.right + one.spin * y1, two.down + two.spin * x2 - one.down - one.spin * x1];

function pushApart({ one, two, light1, light2, turn1, turn2, x1, y1, x2, y2 }, right, down) {
  one.right -= right * light1; one.down -= down * light1; one.spin -= (x1 * down - y1 * right) * turn1;
  two.right += right * light2; two.down += down * light2; two.spin += (x2 * down - y2 * right) * turn2;
}
