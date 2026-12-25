/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  solid.js: solid things that fall, stack and topple. Now for Stacking tower, later also for bridges and contraptions.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  A body is a plain object, so it can be saved with the game:
    id             a number that no other body has
    shape          its corners around its middle: [[x, y], ...], clockwise on the screen, without dents
    x, y, angle    the place of its middle, and how far it has turned (radians, clockwise)
    right, down, spin   its speed: to the right, down, and turning
    mass, inertia  how hard it is to push, and to turn. makeBody() works these out.
    fixed          true for the ground and everything else that never moves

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
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return shape.map(([right, down]) => [x + right * cos - down * sin, y + right * sin + down * cos]);
}

/* ---------- Touching ---------- */

// Of all sides of `one`: the side that is furthest away from `two`, or the least deep into it. Above zero they do not touch.
function bestSide(one, two) {
  let best = { apart: -Infinity };
  for (let i = 0; i < one.length; i++) {
    const [x1, y1] = one[i], [x2, y2] = one[(i + 1) % one.length], length = Math.hypot(x2 - x1, y2 - y1);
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
    const same = ((y2 - y1) * floor.right + (x1 - x2) * floor.down) / Math.hypot(x2 - x1, y2 - y1);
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

// All touching points between all bodies
function findTouches(bodies) {
  const boxes = bodies.map(body => {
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

// pull: { right, down }, gravity and maybe wind. friction: 0 is ice, 1 is rubber.
// Gives the points where bodies touch: [{ one, two, x, y, ... }]
function stepSolids(bodies, seconds, { pull, friction = .6 }) {
  for (const body of bodies) {
    if (body.fixed) { body.right = body.down = body.spin = 0; continue; }
    body.right += pull.right * seconds;
    body.down += pull.down * seconds;
    body.spin *= 1 - .4 * seconds;
  }

  const touches = findTouches(bodies);
  for (const touch of touches) {
    const { one, two, x, y, right, down, deep, key } = touch;
    touch.light1 = one.fixed ? 0 : 1 / one.mass; touch.turn1 = one.fixed ? 0 : 1 / one.inertia;
    touch.light2 = two.fixed ? 0 : 1 / two.mass; touch.turn2 = two.fixed ? 0 : 1 / two.inertia;
    touch.x1 = x - one.x; touch.y1 = y - one.y; touch.x2 = x - two.x; touch.y2 = y - two.y;
    // How much the speed in this point changes for a push of 1: straight, and sideways
    const change = (toRight, toDown) => touch.light1 + touch.light2 +
      touch.turn1 * (touch.x1 * toDown - touch.y1 * toRight) ** 2 + touch.turn2 * (touch.x2 * toDown - touch.y2 * toRight) ** 2;
    touch.straight = 1 / change(right, down);
    touch.sideways = 1 / change(-down, right);
    touch.solve = CORRECTION / seconds * Math.max(0, deep - SLACK);
    [touch.push, touch.rub] = lastPushes.get(key) ?? [0, 0];
    pushApart(touch, right * touch.push - down * touch.rub, down * touch.push + right * touch.rub);
  }

  for (let round = 0; round < ROUNDS; round++) {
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
      const most = friction * touch.push, rub = Math.max(-most, Math.min(most, touch.rub - touch.sideways * (fastY * right - fastX * down)));
      extra = rub - touch.rub;
      touch.rub = rub;
      pushApart(touch, -down * extra, right * extra);
    }
  }
  lastPushes = new Map(touches.map(({ key, push, rub }) => [key, [push, rub]]));

  for (const body of bodies) {
    if (body.fixed) continue;
    // What hardly moves gets slower. Without this a high tower would slowly bend by rounding errors alone.
    if (Math.abs(body.spin) < CREEP && Math.hypot(body.right, body.down) < CREEP) { body.right *= .85; body.down *= .85; body.spin *= .85; }
    body.x += body.right * seconds;
    body.y += body.down * seconds;
    body.angle += body.spin * seconds;
  }
  return touches;
}

// How fast the second body moves away from the first one, in this point
const speedBetween = ({ one, two, x1, y1, x2, y2 }) =>
  [two.right - two.spin * y2 - one.right + one.spin * y1, two.down + two.spin * x2 - one.down - one.spin * x1];

function pushApart({ one, two, light1, light2, turn1, turn2, x1, y1, x2, y2 }, right, down) {
  one.right -= right * light1; one.down -= down * light1; one.spin -= (x1 * down - y1 * right) * turn1;
  two.right += right * light2; two.down += down * light2; two.spin += (x2 * down - y2 * right) * turn2;
}
