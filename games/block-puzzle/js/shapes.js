/*
  Block puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  shapes.js: the boards, the shapes, the levels, and which shapes you get.
  It knows nothing about the page or about saving.
*/

const SHAPES_PER_DEAL = 3;       // the player gets this many shapes at a time

/* ---------- The boards ----------
   What is on the board is a list with a number for each square, left to right and then top to bottom.
   On an 8 by 8 board those are the squares 0 to 63. A 0 is an empty square.
   A "layout" says what the board itself looks like: its size, and which squares are part of it. */

// The boards that are not a full square: X is a square, a dot is not part of the board.
// To add a board, add its drawing here, and a level for it in ODD_LEVELS below.
const ODD_BOARDS = {
  cross:     ['..XXXXX..', '..XXXXX..', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', '..XXXXX..', '..XXXXX..'],
  ring:      ['XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX'],
  heart:     ['.XXX.XXX.', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...'],
  hourglass: ['XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX'],
  diamond:   ['...XXX...', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...']
};

// Works out what we need to know about a board. The result holds:
//   isInside: for each square if it is part of the board
//   lines:    every row, column and box that disappears when it is full, as lists of square numbers.
//             A gap in a row or column cuts it in two, and then each part counts on its own.
//   linesAt:  for each square the lines it is in
//   places:   for each shape every spot where it fits on the empty board. `cells` are the squares it covers there.
function makeLayout(rows, hasBoxes = false) {
  const size = rows.length, squares = size * size;
  const isInside = Array.from({ length: squares }, (_, cell) => rows[Math.floor(cell / size)][cell % size] === 'X');
  const lines = [];
  const addParts = cells => {
    let part = [];
    for (const cell of [...cells, null]) {               // the null at the end closes the last part
      if (cell !== null && isInside[cell]) part.push(cell);
      else if (part.length) { lines.push(part); part = []; }
    }
  };
  const numbers = Array.from({ length: size }, (_, i) => i);
  for (const i of numbers) {
    addParts(numbers.map(j => i * size + j));   // row i
    addParts(numbers.map(j => j * size + i));   // column i
  }
  if (hasBoxes) {
    for (const box of numbers) {
      const start = Math.floor(box / 3) * 3 * size + box % 3 * 3;
      lines.push(numbers.map(i => start + Math.floor(i / 3) * size + i % 3));
    }
  }
  const linesAt = isInside.map((_, cell) => lines.filter(line => line.includes(cell)));

  const places = {};
  for (const [drawing, shape] of Object.entries(SHAPES)) {
    places[drawing] = [];
    for (let row = 0; row <= size - shape.rows; row++) {
      for (let col = 0; col <= size - shape.cols; col++) {
        const cells = shape.tiles.map(([r, c]) => (row + r) * size + col + c);
        if (cells.every(cell => isInside[cell])) places[drawing].push({ row, col, cells });
      }
    }
  }
  return { size, squares, isInside, hasBoxes, lines, linesAt, places };
}

/* ---------- The shapes ---------- */

// Each shape is drawn as text: X is a square, a dot is a hole, / starts a new row.
// They are sorted in groups, because a level decides how often each group comes up.
// To add a shape, add its drawing here. The program works out the turned versions itself.
const SHAPE_GROUPS = {
  small:  ['X', 'XX', 'XXX', 'X./XX'],
  medium: ['XXXX', 'XX/XX', 'X../XXX', '..X/XXX'],
  large:  ['XXXXX', 'XXX/XXX', 'X../X../XXX', 'XXX/XXX/XXX'],
  tricky: ['X./.X', 'X../.X./..X', 'X.X/XXX', '.X./XXX/.X.']
};

// Turns a drawing a quarter to the right: 'XX/X.' -> 'XX/.X'
function turnDrawing(drawing) {
  const rows = drawing.split('/');
  return [...rows[0]].map((_, col) => rows.map(row => row[col]).reverse().join('')).join('/');
}

// Makes everything we want to know about one drawing.
// tiles:  the squares of the shape itself, as [row, col]
function makeShape(drawing) {
  const lines = drawing.split('/');
  const rows = lines.length, cols = lines[0].length;
  const tiles = [];
  lines.forEach((line, row) => [...line].forEach((mark, col) => {
    if (mark === 'X') tiles.push([row, col]);
  }));
  return { drawing, rows, cols, tiles };
}

// SHAPES['XX/X.'] holds one shape in one position. A turned shape has its own entry.
const SHAPES = {};
// SHAPE_TURNS['XX/X.'] lists that drawing and its turned versions, without doubles.
const SHAPE_TURNS = {};
for (const drawing of Object.values(SHAPE_GROUPS).flat()) {
  const turns = [drawing];
  while (!turns.includes(turnDrawing(turns.at(-1)))) turns.push(turnDrawing(turns.at(-1)));
  for (const turned of turns) {
    SHAPES[turned] = makeShape(turned);
    SHAPE_TURNS[turned] = turns;
  }
}

// All boards. The names are saved with a game, so do not change them.
const fullBoard = size => Array(size).fill('X'.repeat(size));
const LAYOUTS = { square: makeLayout(fullBoard(8)), boxes: makeLayout(fullBoard(9), true) };
for (const [name, rows] of Object.entries(ODD_BOARDS)) LAYOUTS[name] = makeLayout(rows);

/* ---------- The levels ---------- */

// The numbers say how often a group comes up, compared to the other groups.
// about: the key of its description in texts.js
const LEVELS = {
  easy:   { about: 'manySmall',              small: 5, medium: 4, large: 1, tricky: 0 },
  medium: { about: 'mixedSizes',             small: 3, medium: 4, large: 2, tricky: 1 },
  hard:   { about: 'moreLarge',              small: 2, medium: 3, large: 4, tricky: 3 }
};

// Odd boards: here the board is what you choose, and the mix of shapes is always the same.
const ODD_LEVELS = Object.fromEntries(Object.keys(ODD_BOARDS).map(name => [name, { ...LEVELS.medium, layout: name }]));

/* ---------- Chance ---------- */

// Dice that always roll the same row of numbers for the same seed (the "mulberry32" recipe).
// That gives everyone the same Daily game, and gives the same shapes again after an undo.
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32;
  };
}

const pickFrom = (list, random) => list[Math.floor(random() * list.length)];

// First picks a group, then a shape from that group, then one of its turned versions.
function randomShape(level, random) {
  const groups = Object.keys(SHAPE_GROUPS);
  const total = groups.reduce((sum, group) => sum + level[group], 0);
  let left = random() * total;
  const group = groups.find(name => (left -= level[name]) < 0);
  return pickFrom(SHAPE_TURNS[pickFrom(SHAPE_GROUPS[group], random)], random);
}

/* ---------- Dealing ---------- */

const isFree = (board, place) => place.cells.every(cell => board[cell] === 0);
const placesFor = (layout, board, drawing) => layout.places[drawing].filter(place => isFree(board, place));

// Dig: locked squares have a number from LOCKED on. An odd number has two locks, an even number has one.
const LOCKED = 900000;
const lockOn = (cell, isDouble) => LOCKED + cell * 2 + (isDouble ? 1 : 0);
const isLocked = id => id >= LOCKED;
// What is left of a square when its line is cleared: one lock fewer, or nothing
const cleanUp = id => (isLocked(id) && id % 2 === 1 ? id - 1 : 0);

// What happens if number `id` is put on these squares? Changes nothing itself.
// Returns the board afterwards and the full lines that were cleared from it.
function boardAfter(layout, board, cells, id) {
  const next = [...board];
  for (const cell of cells) next[cell] = id;
  const cleared = layout.lines.filter(line => line.every(cell => next[cell] !== 0));
  // A Set, because a square in two full lines must lose only one lock
  for (const cell of new Set(cleared.flat())) next[cell] = cleanUp(next[cell]);
  return { board: next, cleared };
}

// Can all these shapes be placed, one after the other, in some order?
// It simply tries. `budget` limits the work, so a phone never has to wait:
// if the answer is not found in time, we treat it as a no.
function canPlaceAll(layout, board, drawings, budget = { tries: 1500 }) {
  if (!drawings.length) return true;
  return drawings.some((drawing, i) => {
    const others = drawings.filter((_, j) => j !== i);
    return placesFor(layout, board, drawing).some(place =>
      budget.tries-- > 0 && canPlaceAll(layout, boardAfter(layout, board, place.cells, 1).board, others, budget));
  });
}

// Deals the next three shapes. A "fair" deal can always be placed completely if you
// find the right order and spots, so you never lose by bad luck alone.
function dealShapes({ level, seed, dealNumber, fair, layout, board }) {
  const random = makeSeededRandom(seed + dealNumber * 7919);   // other dice for every deal
  const deal = () => Array.from({ length: SHAPES_PER_DEAL }, () => randomShape(level, random));
  if (!fair) return deal();
  for (let attempt = 0; attempt < 20; attempt++) {
    const shapes = deal();
    if (canPlaceAll(layout, board, shapes)) return shapes;
  }
  return Array(SHAPES_PER_DEAL).fill('X');    // a very full board: single squares always fit
}

/* ---------- Dig: the locks ---------- */

// Puts locks on empty squares, spread over the board. Returns the new board.
// amount: how many squares, doubles: how many of those get two locks
// tray:   the shapes the player still has. They must keep a chance, so we look for another spread if they do not fit.
function addLocks({ layout, board, amount, doubles, tray, random }) {
  for (let left = amount; left > 0; left--) {            // on a crowded board fewer locks may have to do
    for (let attempt = 0; attempt < 10; attempt++) {
      const next = [...board];
      const isTooFull = cell => layout.linesAt[cell].some(line => line.filter(other => next[other] !== 0).length > line.length / 2);
      for (let i = 0; i < left; i++) {
        const options = next.flatMap((id, cell) => (id === 0 && layout.isInside[cell] && !isTooFull(cell) ? [cell] : []));
        if (!options.length) break;
        const cell = pickFrom(options, random);
        next[cell] = lockOn(cell, i < doubles);
      }
      if (next.filter(isLocked).length === left && canPlaceAll(layout, next, tray)) return next;
    }
  }
  // No room at all: then lock some squares that are already full. That never makes the board fuller.
  const next = [...board], full = board.flatMap((id, cell) => (id !== 0 ? [cell] : []));
  for (let i = 0; i < amount && full.length; i++) {
    const [cell] = full.splice(Math.floor(random() * full.length), 1);
    next[cell] = lockOn(cell, i < doubles);
  }
  return next;
}
