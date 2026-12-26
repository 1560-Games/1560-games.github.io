/*
  1560 Games Tumbling Cans, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  stands.js: what stands on the fairground: the drawn stands, and the maker of new ones.

  A stand is a list of pieces: { kind, x, bottom, wide, high }. x is the middle of the piece, bottom how high it
  stands above the ground. The cannon is on the left, at x = 1. Pieces go from about x = 4 to x = 11.5.
    can     has to fall over
    wood    a beam or a box, light. Breaks after a hard hit or a few softer ones
    stone   heavy, a ball hardly moves it
    glass   breaks when it is hit hard
    steel   is bolted down and never moves

  par: how many balls a good player needs. After a change, run tests/test-rules.js: it checks that every stand
  stays up by itself and can be cleared.
*/

const CAN = { wide: .72, high: 1 };
const can = (x, bottom) => ({ kind: 'can', x, bottom, ...CAN });
const piece = kind => (x, bottom, wide, high) => ({ kind, x, bottom, wide, high });
const wood = piece('wood'), stone = piece('stone'), glass = piece('glass'), steel = piece('steel');

/* ---------- Building parts ---------- */

// Cans on top of each other: rows of 3, 2 and 1
function pyramid(x, bottom, rows) {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: rows - row }, (_, i) => can(x + (i - (rows - row - 1) / 2) * .84, bottom + row * CAN.high))).flat();
}
// Two posts with a beam on them
const gate = (x, bottom, wide, high, post = wood) => [
  post(x - wide / 2 + .25, bottom, .34, high), post(x + wide / 2 - .25, bottom, .34, high), wood(x, bottom + high, wide, .3)];
const boxes = (x, amount, size = 1.1) => Array.from({ length: amount }, (_, i) => wood(x, i * size, size, size));

/* ---------- The drawn stands ---------- */

const EASY = [
  { par: 1, pieces: [wood(8, 0, 3, 1), ...pyramid(8, 1, 2)] },
  { par: 2, pieces: [...boxes(6.5, 1), can(6.5, 1.1), ...boxes(9.5, 2), can(9.5, 2.2)] },
  { par: 3, pieces: [...gate(8, 0, 3, 1.8), can(8, 0), can(7.3, 2.1), can(8.7, 2.1)] },
  { par: 1, pieces: [steel(8.5, 3, 3, .3), can(7.6, 3.3), can(8.5, 3.3), can(9.4, 3.3)] },
  { par: 2, pieces: [...gate(8.5, 0, 3, 1.4, glass), ...pyramid(8.5, 1.7, 2)] },
  { par: 2, pieces: [stone(6, 0, .8, 2.6), can(6, 2.6), wood(9.5, 0, 2.4, 1), can(9, 1), can(10, 1)] },
  { par: 2, pieces: [...gate(8, 0, 2.4, 1.5), ...gate(8, 1.8, 2.4, 1.5), can(8, 0), can(8, 1.8), can(8, 3.6)] },
  { par: 2, pieces: [wood(8.5, 0, 4, 1), ...pyramid(8.5, 1, 4)] }
];
const MEDIUM = [
  { par: 2, pieces: [stone(6, 0, .7, 3), can(8.2, 0), can(9.4, 0), can(6, 3)] },
  { par: 3, pieces: [steel(6.5, 4.5, 2, .3), can(6.1, 4.8), can(7, 4.8), ...boxes(9.5, 2), can(9.5, 2.2), can(11, 0)] },
  { par: 3, pieces: [...gate(6.5, 0, 2.2, 1.6, stone), can(6.5, 0), can(6.5, 1.9), ...gate(10, 0, 2.2, 2.6, glass), can(10, 2.9), can(10, 0)] },
  { par: 3, pieces: [steel(5.5, 0, .4, 4), wood(8.5, 0, 2.6, 1.2), ...pyramid(8.5, 1.2, 3)] },
  { par: 2, pieces: [...gate(8, 0, 4, 1.4), wood(8, 0, .34, 1.4), can(7.1, 0), can(8.9, 0), ...gate(8, 1.7, 2.6, 1.4), can(8, 1.7), can(8, 3.4)] },
  { par: 3, pieces: [steel(8, 5.4, 4.4, .3), wood(8, 0, 3.4, .8), ...pyramid(8, .8, 3), can(8, 5.7)] },
  { par: 3, pieces: [stone(7, 0, 1.6, 1), stone(7, 1, 1.2, 1), can(7, 2), stone(10, 0, 1.6, 1), glass(10, 1, .34, 2), wood(10, 3, 1.4, .3), can(10, 3.3)] },
  { par: 3, pieces: [steel(6, 1.5, 1.4, .3), can(6, 1.8), steel(8.4, 3.5, 1.4, .3), can(8.4, 3.8), steel(10.6, 5.5, 1.4, .3), can(10.6, 5.8)] }
];
const HARD = [
  { par: 4, pieces: [steel(5.5, 0, .4, 4.4), can(7.4, 0), ...boxes(8.9, 2), can(8.9, 2.2), can(10.4, 0)] },
  { par: 3, pieces: [steel(8.5, 3.6, 5, .3), wood(8.5, 0, 4, .6), can(7.2, .6), can(8.5, .6), can(9.8, .6), can(10.4, 3.9)] },
  { par: 3, pieces: [...gate(6.8, 0, 2.2, 1.6, stone), can(6.8, 1.9), ...gate(10, 0, 2.4, 1.6), can(10, 0), can(10, 1.9), steel(8.4, 0, .4, 2.6)] },
  { par: 4, pieces: [steel(6, 0, .4, 3), steel(6.5, 3, 1.4, .3), can(8.4, 0), can(9.4, 0), can(6.6, 3.3), steel(10.8, 5, 1.2, .3), can(10.8, 5.3)] },
  { par: 3, pieces: [...gate(8, 0, 3.4, 1.4, glass), ...gate(8, 1.7, 3.4, 1.4, glass), ...gate(8, 3.4, 3.4, 1.4, glass), can(8, 0), can(7.4, 1.7), can(8.6, 1.7), can(8, 3.4), can(8, 5.1)] },
  { par: 3, pieces: [stone(5.4, 0, .9, 1.6), can(5.4, 1.6), stone(7.2, 0, .9, 3), can(7.2, 3), stone(9, 0, .9, 4.4), can(9, 4.4), can(11, 0)] },
  { par: 2, pieces: [steel(5.6, 5.5, 2, .3), can(5.6, 5.8), steel(9, 0, .4, 1.4), wood(9, 1.4, 4.4, .3), can(7.4, 1.7), can(10.6, 1.7), can(9, 1.7)] },
  { par: 3, pieces: [...gate(6.6, 0, 2.4, 1.6), ...gate(9.8, 0, 2.4, 1.6), wood(8.2, 1.9, 5.4, .3), can(6.6, 0), ...gate(8.2, 2.2, 2.4, 1.6, glass), can(8.2, 2.2), can(8.2, 4.1), can(6.4, 2.2), can(10, 2.2)] }
];

/* ---------- New stands ----------
   Every part gets its middle and three dice, and says how wide it is. */

const PARTS = [
  { wide: 2.4, make: (x, [a]) => (a < .5 ? [wood(x, 0, 2.4, 1), ...pyramid(x, 1, 2)] : [stone(x, 0, 2.2, .8), ...pyramid(x, .8, 2)]) },
  { wide: 2.5, make: (x, [a, b, c]) => [...gate(x, 0, 2.3, 1.4 + a, [wood, stone, glass][Math.floor(b * 3)]), can(x, 1.7 + a), ...(c < .6 ? [can(x, 0)] : [])] },
  { wide: 1.1, make: (x, [a, b]) => { const high = 1.6 + a * 2.6; return [(b < .5 ? stone : steel)(x, 0, .8, high), can(x, high)]; } },
  { wide: 2.4, make: (x, [a, b]) => { const high = 2 + a * 3.4; return [steel(x, high, 2.2, .3), can(x - .55, high + .3), ...(b < .6 ? [can(x + .55, high + .3)] : [])]; } },
  { wide: 1.4, make: (x, [a]) => { const amount = a < .5 ? 1 : 2; return [...boxes(x, amount), can(x, amount * 1.1)]; } },
  { wide: 2.5, make: (x, [a]) => [...gate(x, 0, 2.3, 1.5, a < .5 ? glass : wood), ...gate(x, 1.8, 2.3, 1.4), can(x, 1.8), can(x, 3.5)] },
  { wide: 1, make: x => [can(x, 0)] },
  { wide: 3.2, make: x => [wood(x, 0, 3, .8), ...pyramid(x, .8, 3)] }
];

// The same seed always gives the same stand. The Daily game counts on that: changing anything here changes it.
function makeStand(seed) {
  let step = 0;
  const roll = () => seededRandom(seed, ++step);
  const parts = [], room = 7.4;
  let wide = 0;
  for (let tries = 0; tries < 6 && parts.length < 3; tries++) {
    const part = PARTS[Math.floor(roll() * PARTS.length)], dice = [roll(), roll(), roll()];
    if (wide + part.wide + .3 > room || parts.some(other => other.part === part)) continue;
    parts.push({ part, dice });
    wide += part.wide + .3;
  }
  // What is left of the room comes in between
  const gap = (room - wide) / (parts.length + 1), pieces = [];
  let x = 4.2 + gap * roll();
  for (const { part, dice } of parts) {
    pieces.push(...part.make(x + part.wide / 2, dice));
    x += part.wide + .3 + gap;
  }
  return { pieces };
}
