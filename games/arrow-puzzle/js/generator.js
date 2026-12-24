/*
  Arrow puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: makes the puzzles. It knows nothing about the screen.

  How a puzzle is stored
  - The squares are numbered left to right, top to bottom. On a board of 6 columns
    the first row is 0 to 5 and the second row starts at 6.
  - `inside` says for each square if it is part of the board. In the Shapes mode some are not.
  - An arrow is { cells, direction }. `cells` runs from the tail to the head.
    `direction` is 0, 1, 2 or 3: up, right, down or left.
  - The "way out" of an arrow is every square straight in front of its head, up to the edge.
    An arrow can leave when no other arrow is on its way out.

  Taking an arrow away only ever makes room, so the player can never get stuck.
  A puzzle is solvable when there is one order in which all arrows can leave.
*/

// about:      the key of its description in texts.js
// cols, rows: the size of the board
// longest:    the greatest length of an arrow, in squares
// tries:      how many boards we make, to keep the best one
// tangled:    keep the board with the longest chain of arrows waiting for each other (or the shortest)
const LEVELS = {
  easy:   { about: 'levelEasy',   cols: 6,  rows: 7,  longest: 5,  tries: 6,  tangled: false },
  medium: { about: 'levelMedium', cols: 8,  rows: 10, longest: 8,  tries: 15, tangled: true },
  hard:   { about: 'levelHard',   cols: 11, rows: 13, longest: 12, tries: 20, tangled: true },
  expert: { about: 'levelExpert', cols: 14, rows: 17, longest: 16, tries: 24, tangled: true },
  giant:  { about: 'levelGiant',  cols: 18, rows: 24, longest: 20, tries: 8,  tangled: true }
};

// The Shapes mode leaves squares out, so its boards have a few more rows and columns.
const SHAPE_LEVELS = {
  easy:   { about: 'levelEasy',   cols: 9,  rows: 9,  longest: 5,  tries: 6,  tangled: false },
  medium: { about: 'levelMedium', cols: 11, rows: 11, longest: 8,  tries: 15, tangled: true },
  hard:   { about: 'levelHard',   cols: 13, rows: 14, longest: 12, tries: 20, tangled: true },
  expert: { about: 'levelExpert', cols: 15, rows: 17, longest: 16, tries: 24, tangled: true },
  giant:  { about: 'levelGiant',  cols: 21, rows: 23, longest: 20, tries: 8,  tangled: true }
};

/* ---------- Shapes ----------
   Each shape says if a point belongs to it. x runs from -1 (left) to 1 (right),
   y from -1 (top) to 1 (bottom). Add a shape here and it joins in by itself. */
const SHAPES = {
  heart: (x, y) => {
    const side = Math.abs(x);
    return y < -.1 ? (side - .5) ** 2 + ((y + .3) / 1.35) ** 2 <= .27 : side <= 1.02 - (y + .1) * .93;
  },
  circle: (x, y) => x * x + y * y <= 1.02,
  diamond: (x, y) => Math.abs(x) + Math.abs(y) <= 1.08,
  house: (x, y) => (y < -.1 ? Math.abs(x) <= (y + 1.12) * 1.05 : Math.abs(x) <= .8 && !(Math.abs(x) < .2 && y > .45)),
  tree: (x, y) => (y > .62 ? Math.abs(x) <= .22 : Math.abs(x) <= (y < -.35 ? (y + 1.15) * .8 : y < .15 ? (y + .75) * .95 : (y + .5) * .92)),
  cat: (x, y) => {
    const side = Math.abs(x);
    return y < -.35 ? side <= .92 && side >= .92 - (y + 1.1) * 1.1 : x * x * .95 + ((y - .1) / .9) ** 2 <= 1.05;
  },
  cross: (x, y) => Math.abs(x) <= .4 || Math.abs(y) <= .4,
  ring: (x, y) => x * x + y * y <= 1.02 && x * x + y * y >= .13
};

/* ---------- Dice ---------- */

// Dice that always give the same throws for the same starting number (the "seed").
// The Daily puzzle uses the date as seed, so everyone gets the same puzzle without a server.
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32;
  };
}

const pickFrom = (list, random) => list[Math.floor(random() * list.length)];

/* ---------- The board ---------- */

// The square next to `cell` in a direction, or -1 at the edge of the board
function nextCell(cell, direction, cols, rows) {
  const col = cell % cols, row = Math.floor(cell / cols);
  if (direction === 0) return row > 0 ? cell - cols : -1;
  if (direction === 1) return col < cols - 1 ? cell + 1 : -1;
  if (direction === 2) return row < rows - 1 ? cell + cols : -1;
  return col > 0 ? cell - 1 : -1;
}

// All squares in front of a head, the nearest first
function wayOut(head, direction, cols, rows) {
  const way = [];
  for (let cell = nextCell(head, direction, cols, rows); cell !== -1; cell = nextCell(cell, direction, cols, rows)) way.push(cell);
  return way;
}

// Lets the arrows leave in rounds: everything that is free goes, then we look again.
// Returns the number of rounds, or 0 if some arrows can never leave.
function countRounds({ cols, rows, arrows }) {
  const taken = new Set(arrows.flatMap(arrow => arrow.cells));
  const ways = new Map(arrows.map(arrow => [arrow, wayOut(arrow.cells.at(-1), arrow.direction, cols, rows)]));
  let left = arrows, rounds = 0;
  while (left.length) {
    const free = left.filter(arrow => !ways.get(arrow).some(cell => taken.has(cell)));
    if (!free.length) return 0;
    for (const arrow of free) for (const cell of arrow.cells) taken.delete(cell);
    left = left.filter(arrow => !free.includes(arrow));
    rounds++;
  }
  return rounds;
}

/* ---------- Making a puzzle ---------- */

// Fills one board with arrows. We work backwards: the first arrow we put down is the last one to leave.
function fillBoard({ cols, rows, longest }, inside, random) {
  const arrows = [];
  const empty = new Set(inside.flatMap((yes, cell) => (yes ? [cell] : [])));
  const next = (cell, direction) => nextCell(cell, direction, cols, rows);
  const emptyAround = cell => [0, 1, 2, 3].map(direction => next(cell, direction)).filter(other => empty.has(other));

  // Draws an arrow backwards from its head. Returns null if there is no room for it.
  function drawArrow(head, direction) {
    const way = new Set(wayOut(head, direction, cols, rows));
    const neck = next(head, (direction + 2) % 4);        // the square behind the head, so the tip sits straight
    if (!empty.has(neck)) return null;
    const cells = [head, neck];
    const length = 2 + Math.floor(random() * (longest - 1));
    while (cells.length < length) {
      const options = emptyAround(cells.at(-1)).filter(cell => !cells.includes(cell) && !way.has(cell));
      if (!options.length) break;
      // Prefer squares in a corner, otherwise they stay behind as holes
      const room = options.map(cell => emptyAround(cell).filter(other => !cells.includes(other)).length);
      const least = Math.min(...room);
      cells.push(pickFrom(random() < .7 ? options.filter((_, i) => room[i] === least) : options, random));
    }
    return { cells: cells.reverse(), direction };
  }

  // Every place where a head could go. `mustBeFree`: with nothing on its way out yet.
  const findHeads = mustBeFree => [...empty].flatMap(head => [0, 1, 2, 3].flatMap(direction => {
    if (!empty.has(next(head, (direction + 2) % 4))) return [];
    const way = wayOut(head, direction, cols, rows);
    if (mustBeFree && way.some(cell => inside[cell] && !empty.has(cell))) return [];
    return [{ head, direction, depth: way.filter(cell => empty.has(cell)).length }];
  }));

  const add = arrow => {
    arrows.push(arrow);
    for (const cell of arrow.cells) empty.delete(cell);
  };

  // 1. Arrows with an open way out. Later arrows fill that way, and so the waiting begins.
  for (let heads = findHeads(true); heads.length; heads = findHeads(true)) {
    // Of three random places take the one furthest from the edge, so the board fills from the inside
    const { head, direction } = [1, 2, 3].map(() => pickFrom(heads, random)).reduce((a, b) => (b.depth > a.depth ? b : a));
    add(drawArrow(head, direction));
  }

  // 2. Short arrows in what is left, as long as everything can still leave
  for (const { head, direction } of findHeads(false)) {
    if (!empty.has(head)) continue;
    const arrow = drawArrow(head, direction);
    if (arrow && countRounds({ cols, rows, arrows: [...arrows, arrow] })) add(arrow);
  }

  // 3. Make tails longer to fill the last holes
  for (let changed = true; changed;) {
    changed = false;
    for (const arrow of arrows) {
      const way = wayOut(arrow.cells.at(-1), arrow.direction, cols, rows);
      for (const cell of emptyAround(arrow.cells[0])) {
        if (way.includes(cell)) continue;
        arrow.cells.unshift(cell);
        if (countRounds({ cols, rows, arrows })) { empty.delete(cell); changed = true; break; }
        arrow.cells.shift();
      }
    }
  }
  return { arrows, holes: empty.size };
}

// Makes a puzzle for a level. With the same `seed` you always get the same puzzle.
// `withShape` picks one of SHAPES, otherwise the board is a full rectangle.
function makePuzzle(level, { withShape = false, seed } = {}) {
  const random = seed === undefined ? Math.random : makeSeededRandom(seed);
  const { cols, rows, tries, tangled } = level;
  const shape = withShape ? pickFrom(Object.keys(SHAPES), random) : null;
  const inside = Array.from({ length: cols * rows }, (_, cell) => {
    if (!shape) return true;
    const x = (cell % cols - (cols - 1) / 2) / (cols / 2), y = (Math.floor(cell / cols) - (rows - 1) / 2) / (rows / 2);
    return SHAPES[shape](x, y);
  });

  let best = null;
  for (let i = 0; i < tries; i++) {
    const { arrows, holes } = fillBoard(level, inside, random);
    const rounds = countRounds({ cols, rows, arrows });
    // A hole in the board is ugly, so it weighs as much as two rounds
    const score = (tangled ? rounds : -rounds) - holes * 2;
    if (!best || score > best.score) best = { score, arrows };
  }
  // In a random order, so the numbers of the arrows say nothing about the solution
  const arrows = best.arrows;
  for (let i = arrows.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arrows[i], arrows[j]] = [arrows[j], arrows[i]];
  }
  return { cols, rows, shape, inside, arrows };
}

// Only for the tests, which run in Node.js. A browser skips this.
if (typeof module !== 'undefined') module.exports = { LEVELS, SHAPE_LEVELS, SHAPES, makePuzzle, countRounds, wayOut, nextCell };
