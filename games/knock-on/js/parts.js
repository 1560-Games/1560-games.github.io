/*
  1560 Games Knock-On, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  parts.js: everything a machine can be made of, and how a part becomes something solid.
  How things fall, roll and bounce is in solid.js.

  The board is a box of 12 wide and 14 high. x goes to the right and y goes down, so the floor is y = 14.
  A thing in a machine is { kind, x, y, turn }. x and y are its middle, on a grid of a quarter.
  turn counts steps of 15 degrees, clockwise.
*/

const BOARD = { width: 12, height: 14 };
const GRID = .25, TURN = Math.PI / 12;

/* wide, high   the size
   turns        in how many ways you can turn it: 24 is all around, 2 is left or right, 0 is not at all
   weight       only for things that can move */
const PARTS = {
  plank:      { wide: 3, high: .5, turns: 12 },
  trampoline: { wide: 2, high: .5, turns: 24 },
  belt:       { wide: 3, high: .5, turns: 24 },             // from 12 on it runs the other way
  fan:        { wide: 1, high: 1, turns: 24 },
  seesaw:     { wide: 4, high: .2, turns: 2 },
  domino:     { wide: .3, high: 1.5, turns: 0, weight: .5 },
  crate:      { wide: 1, high: 1, turns: 0, weight: .5 },
  ball:       { wide: 1, high: 1, turns: 0, weight: 1 },
  balloon:    { wide: 1, high: 1, turns: 0, weight: .12 },
  button:     { wide: 1, high: .25, turns: 0 },
  bell:       { wide: 1, high: 1, turns: 0 },
  basket:     { wide: 2, high: 1.25, turns: 0 },
  wall:       { wide: 1, high: 1, turns: 24 }               // its size stands in the machine itself
};
const SPRING = 9.5, BELT_SPEED = 4;
const FAN = { reach: 5.5, wide: .8, power: 30 };
const SEESAW = { tilt: .27, base: .75 };                    // how far it leans, and how far its foot lies below the middle

const sizeOf = ({ kind, wide = PARTS[kind].wide, high = PARTS[kind].high }) => ({ wide, high });
const isLoose = ({ kind }) => Boolean(PARTS[kind].weight);  // can it move freely?
const angleOf = ({ kind, turn = 0 }) => (kind === 'seesaw' ? (turn ? 1 : -1) * SEESAW.tilt : (kind === 'belt' ? turn % 12 : turn) * TURN);

// The solid bodies of one thing. The first one is the part itself. Bodies know which thing they belong to by `part`.
function bodiesOf(thing, part, firstId) {
  const { kind, x, y, turn = 0 } = thing, { wide, high } = sizeOf(thing), { weight } = PARTS[kind], angle = angleOf(thing);
  const block = (n, w, h, right, down, more) => ({ ...makeBody(firstId + n, boxShape(w, h), x + right, y + down, { fixed: true }), kind, part, ...more });
  if (kind === 'bell') return [];                           // the bell is only a place to touch
  if (kind === 'ball' || kind === 'balloon') return [{ ...makeRound(firstId, wide / 2, x, y, { density: weight }), kind, part, bounce: .3, ...(kind === 'balloon' && { lift: -.35 }) }];
  if (weight) return [{ ...makeBody(firstId, boxShape(wide, high), x, y, { density: weight }), kind, part }];
  if (kind === 'basket') return [block(0, wide, .25, 0, high / 2 - .125), block(1, .25, high, -wide / 2 + .125, 0), block(2, .25, high, wide / 2 - .125, 0)];
  if (kind === 'seesaw') {
    return [{ ...makeBody(firstId, boxShape(wide, high), x, y, { angle, density: .5 }), kind, part, pinned: true }, block(1, wide - .2, .25, 0, SEESAW.base)];
  }
  const body = { ...makeBody(firstId, boxShape(wide, high), x, y, { angle, fixed: true }), kind, part };
  if (kind === 'trampoline') body.spring = SPRING;
  if (kind === 'belt') body.belt = turn < 12 ? BELT_SPEED : -BELT_SPEED;
  return [body];
}

// Do two solid things go into each other? A touch is fine.
function overlap(one, two) {
  return touchPoints(one, two, cornersOf(one), cornersOf(two)).some(({ deep }) => deep > .04);
}

const isInside = ({ shape, x, y, angle }, px, py) => {
  const cos = Math.cos(angle), sin = Math.sin(angle), right = (px - x) * cos + (py - y) * sin, down = (py - y) * cos - (px - x) * sin;
  return Math.abs(right) < shape[1][0] && Math.abs(down) < shape[2][1];
};
