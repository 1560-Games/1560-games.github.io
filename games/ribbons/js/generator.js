/*
  Ribbons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: the shape of a board, and making new puzzles that have exactly one solution.

  A board is written as one text, the id:   5x5square:aabbbcab...
  First the size and the kind of board, and then the solution: one letter per square that says which ribbon runs
  there. A ribbon never touches itself in a solution, so the letters are enough to see how it runs. Boards with
  walls have a second part, after another colon: for every square 0 to 3 (1 = a wall on the right, 2 = below it).
*/

/* ---------- The shape of a board ---------- */

// Everything about a board that never changes while you play. Squares are numbered row by row.
//   square  each square has four neighbours
//   wrap    the same, but the right edge goes on at the left, and the bottom at the top
//   hex     hexagons with six neighbours; every second row is moved half a hexagon to the right
function makeShape(width, height, kind, walls = '') {
  const count = width * height;
  const neighbours = Array.from({ length: count }, (_, cell) => {
    const x = cell % width, y = Math.floor(cell / width), shift = y % 2;
    const steps = kind === 'hex'
      ? [[1, 0], [-1, 0], [shift - 1, 1], [shift, 1], [shift - 1, -1], [shift, -1]]
      : [[1, 0], [-1, 0], [0, 1], [0, -1]];
    return steps.map(([dx, dy]) => {
      if (kind === 'wrap') return (y + dy + height) % height * width + (x + dx + width) % width;
      return x + dx >= 0 && x + dx < width && y + dy >= 0 && y + dy < height ? cell + dy * width + dx : -1;
    }).filter(other => other >= 0 && !isWall(walls, width, cell, other));
  });
  return { width, height, kind, walls, count, neighbours };
}

// "5x5square:aabb..." -> the shape and the solution
function readBoard(id) {
  const [, width, height, kind, letters, walls = ''] = id.match(/^(\d+)x(\d+)(square|wrap|hex):([a-z]+)(?::([0-3]+))?$/) ?? [];
  const count = width * height;
  if (letters?.length !== count || (walls && walls.length !== count)) throw Error('This is no board: ' + id);
  return { shape: makeShape(Number(width), Number(height), kind, walls), colours: [...letters].map(letter => letter.charCodeAt(0) - 97) };
}

// Is there a wall between these two squares? A wall is written down at the left or the upper one of the two.
function isWall(walls, width, cell, other) {
  if (!walls) return false;
  const [first, second] = cell < other ? [cell, other] : [other, cell];
  return Boolean(Number(walls[first]) & (second === first + 1 ? 1 : 2));
}

/* ---------- Counting the solutions ----------
   We go over the squares one by one, and keep every way in which the ribbons can run so far. Two ways that look
   the same from here on are counted together, so there are never many of them. For the squares still to come we
   only need to know:
     FREE   no ribbon comes in yet
     FULL   nothing more may come in
     other  a ribbon comes in, and this is its other end: a square (number + 2), or a dot (DOT + its colour) */

const FREE = 0, FULL = 1, DOT = 1000;

// dots[cell] is the colour of the dot on that square, or -1
function countSolutions(shape, dots) {
  const later = shape.neighbours.map((cells, cell) => [...new Set(cells)].filter(other => other > cell));
  let furthest = 0, ways = new Map([['', 1]]);
  for (let cell = 0; cell < shape.count; cell++) {
    const start = cell, end = furthest = Math.max(furthest, cell, ...later[cell]);
    const next = new Map();
    let ends;                    // the squares from `start` to `end`, for the way we are looking at
    const read = square => ends[square - start], write = (square, value) => { ends[square - start] = value; };

    // Joins two ends of ribbons. Each is a square or a dot.
    const join = (one, two) => {
      if (one >= DOT && two >= DOT) return one === two;       // from dot to dot: only with the same colour
      if (one < DOT) write(one - 2, two);
      if (two < DOT) write(two - 2, one);
      return true;
    };
    // Lets a ribbon, with its other end at `from`, go into a square. Returns false if that cannot be.
    const enter = (from, square) => {
      const there = read(square);
      if (there === FULL || from === square + 2) return false;   // the second one would be a circle
      if (dots[square] >= 0) { write(square, FULL); return join(from, DOT + dots[square]); }
      if (there === FREE) { write(square, from); return from >= DOT || (write(from - 2, square + 2), true); }
      write(square, FULL);
      return join(from, there);
    };
    const keep = count => {
      let length = ends.length;
      while (length > 1 && ends[length - 1] === FREE) length--;
      const key = String.fromCharCode(...ends.slice(1, length));
      next.set(key, (next.get(key) ?? 0) + count);
    };

    for (const [key, count] of ways) {
      const before = Array.from({ length: end - start + 1 }, (_, place) => (place < key.length ? key.charCodeAt(place) : FREE));
      const here = before[0];
      ends = before;
      if (here === FULL) { keep(count); continue; }
      if (here !== FREE || dots[cell] >= 0) {
        const from = dots[cell] >= 0 ? DOT + dots[cell] : here;
        for (const square of later[cell]) {
          ends = [...before];
          if (enter(from, square)) keep(count);
        }
        continue;
      }
      // A new piece of ribbon that leaves this square on two sides
      for (const [index, one] of later[cell].entries()) for (const two of later[cell].slice(index + 1)) {
        ends = [...before];
        const first = read(one);
        if (first === FULL) continue;
        // First to one side. What comes out there is where the other side starts.
        const from = dots[one] >= 0 ? DOT + dots[one] : first === FREE ? one + 2 : first;
        if (from === two + 2) continue;
        if (dots[one] >= 0 || first !== FREE) write(one, FULL);
        if (enter(from, two)) keep(count);
      }
    }
    ways = next;
  }
  return ways.get('') ?? 0;
}

/* ---------- Making a puzzle ---------- */

const SHORTEST = 3;              // squares in the shortest ribbon

// The colour per square -> the dots: squares with only one neighbour of their own colour
function dotsOf(shape, colours) {
  return colours.map((colour, cell) =>
    (shape.neighbours[cell].filter(other => colours[other] === colour).length === 1 ? colour : -1));
}

// Fills the board with ribbons that do not touch themselves. Returns the colour per square.
function layRibbons(shape, amount, random) {
  const colours = Array.from({ length: shape.count }, (_, cell) => cell);   // every square its own ribbon at first
  const size = Array(shape.count).fill(1), touching = cell => shape.neighbours[cell].filter(other => colours[other] === colours[cell]);
  let ribbons = shape.count;
  // Joins two ribbons at their ends, if they touch nowhere else
  const tryJoin = (cell, other) => {
    const [one, two] = [colours[cell], colours[other]];
    if (one === two || touching(cell).length > 1 || touching(other).length > 1) return false;
    let contacts = 0;
    for (let square = 0; square < shape.count; square++) {
      if (colours[square] === one) contacts += shape.neighbours[square].filter(next => colours[next] === two).length;
    }
    if (contacts > 1) return false;
    for (let square = 0; square < shape.count; square++) if (colours[square] === two) colours[square] = one;
    size[one] += size[two];
    ribbons--;
    return true;
  };
  for (let tries = shape.count * 40; tries > 0 && ribbons > amount; tries--) {
    const cell = random(shape.count), near = shape.neighbours[cell];
    if (!near.length) return null;
    const other = near[random(near.length)];
    // Short ribbons first, so that they come out about equally long
    if (size[colours[cell]] + size[colours[other]] > shape.count / amount * 1.8 && tries > shape.count * 10) continue;
    tryJoin(cell, other);
  }
  const names = [...new Set(colours)];
  if (ribbons > amount || names.some(name => size[name] < SHORTEST)) return null;
  return colours.map(colour => names.indexOf(colour));
}

// Moves one square from the end of a ribbon to the end of another one. Returns the new colours, or null.
function changeRibbons(shape, colours, random) {
  const cell = random(shape.count), near = shape.neighbours[cell], other = near[random(near.length)];
  const [old, colour] = [colours[cell], colours[other]];
  const alike = (square, name) => shape.neighbours[square].filter(next => colours[next] === name).length;
  if (old === colour || alike(cell, old) !== 1 || alike(other, colour) !== 1 || alike(cell, colour) !== 1) return null;
  if (colours.filter(name => name === old).length <= SHORTEST) return null;
  return colours.with(cell, colour);
}

// Makes a puzzle with exactly one solution, and gives its colours. It starts with any board and changes it bit by bit.
// A change stays if it does not give more solutions than before.
function makePuzzle(shape, amount, random) {
  for (;;) {
    let colours = null;
    while (!colours) colours = layRibbons(shape, amount, random);
    let solutions = countSolutions(shape, dotsOf(shape, colours));
    for (let tries = 0; tries < 400 && solutions > 1; tries++) {
      const changed = changeRibbons(shape, colours, random);
      if (!changed) continue;
      const count = countSolutions(shape, dotsOf(shape, changed));
      if (count <= solutions) [colours, solutions] = [changed, count];
    }
    if (solutions === 1) return colours;
  }
}
