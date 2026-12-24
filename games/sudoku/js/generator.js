/*
  Sudoku, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: makes the puzzles. It knows nothing about the screen.

  How a puzzle is stored
  - The grid is one list of numbers, read left to right, top to bottom: 81 numbers
    for a 9 by 9 grid, 36 for a 6 by 6 grid. A 0 means "empty".
  - A "shape" says how big the grid is and which cells belong together (see makeShape).
    Every function gets the shape it must work with, so new grids need no new solver.
  - The digits that could still go in a cell are stored as a "bitmask":
    one number that works like a row of on/off switches.
    Switch 1 is worth 1, switch 2 is worth 2, switch 3 is worth 4, and so on.
    So {1, 3} is stored as 1 + 4 = 5. Computers compare these very quickly.
      a & b   = the switches that are on in both
      a | b   = the switches that are on in either
      a & ~b  = the switches of a, with those of b turned off
*/

// A "board" says what you play on: { size: 'nine', rule: 'none' }. These are the choices.
// rows and columns are those of one box, so a 6 by 6 grid has boxes of 2 by 3.
const SIZES = {
  four:  { rows: 2, columns: 2 },
  five:  { rows: 1, columns: 5 },
  six:   { rows: 2, columns: 3 },
  seven: { rows: 1, columns: 7 },
  eight: { rows: 2, columns: 4 },
  nine:  { rows: 3, columns: 3 },
  ten:     { rows: 2, columns: 5 },
  twelve:  { rows: 3, columns: 4 },
  fifteen: { rows: 3, columns: 5 },
  sixteen: { rows: 4, columns: 4 }
};
// What each rule means is in texts.js. To add one, put it here and teach makeRegularShape or
// digPuzzle what it does.
const RULES = ['none', 'chaos', 'diagonal', 'windows', 'evenodd', 'knight', 'king', 'dots', 'greater', 'killer', 'thermo'];

// The rules that work on a size. The four windows only fit in a 9 by 9 grid. Chaos stops at 10 by 10,
// because it takes far too long to find boxes that can be filled in a bigger grid. King needs some room
// and also gets slow on big grids. Killer and Thermo stop at 9 by 9: with more digits the sums are no fun.
// 5 and 7 are prime numbers, so those grids cannot be divided into rectangular boxes. Their "boxes" are
// simply the rows, which adds no rule. They only get the extra rules that make up for that.
const hasBoxes = size => SIZES[size].rows > 1;
const rulesFor = size => RULES.filter(rule => {
  const digits = SIZES[size].rows * SIZES[size].columns;
  if (!hasBoxes(size) && ['none', 'diagonal', 'windows', 'evenodd', 'knight'].includes(rule)) return false;
  if (rule === 'windows') return size === 'nine';
  if (rule === 'king') return digits >= 5 && digits <= 12;
  if (rule === 'killer' || rule === 'thermo') return digits <= 9;
  return rule !== 'chaos' || digits <= 10;
});

// The levels of each size.
// clues:  stop removing digits when this many are left
// effort: the hardest kind of reasoning needed (see findNextStep below)
// about:  the key of its description in texts.js
const LEVELS = {
  four: {                 // so small that single squares always solve it
    easy:   { clues: 8,  effort: 1, about: 'halfFilled' },
    medium: { clues: 5,  effort: 1, about: 'fewerDigits' }
  },
  five: {
    easy:   { clues: 11, effort: 1, about: 'halfFilled' },
    medium: { clues: 7,  effort: 1, about: 'fewerDigits' },
    hard:   { clues: 5,  effort: 2, about: 'needsPairs' }
  },
  six: {
    easy:   { clues: 18, effort: 1, about: 'halfFilled' },
    medium: { clues: 13, effort: 1, about: 'fewerDigits' },
    hard:   { clues: 9,  effort: 2, about: 'needsPairs' }
  },
  seven: {
    easy:   { clues: 24, effort: 1, about: 'halfFilled' },
    medium: { clues: 18, effort: 1, about: 'fewerDigits' },
    hard:   { clues: 13, effort: 2, about: 'needsPairs' }
  },
  eight: {
    easy:   { clues: 32, effort: 1, about: 'halfFilled' },
    medium: { clues: 25, effort: 1, about: 'fewerDigits' },
    hard:   { clues: 19, effort: 2, about: 'needsPairs' },
    expert: { clues: 18, effort: 3, about: 'needsPatterns' }
  },
  nine: {
    easy:   { clues: 40, effort: 1, about: 'manyDigits' },
    medium: { clues: 31, effort: 1, about: 'fewerDigits' },
    hard:   { clues: 24, effort: 2, about: 'needsPairs' },
    expert: { clues: 22, effort: 3, about: 'needsPatterns' }
  },
  ten: {
    easy:   { clues: 50, effort: 1, about: 'halfFilled' },
    medium: { clues: 40, effort: 1, about: 'fewerDigits' },
    hard:   { clues: 32, effort: 2, about: 'needsPairs' }
  },
  twelve: {
    easy:   { clues: 74, effort: 1, about: 'halfFilled' },
    medium: { clues: 58, effort: 1, about: 'fewerDigits' },
    hard:   { clues: 48, effort: 2, about: 'needsPairs' }
  },
  fifteen: {
    easy:   { clues: 116, effort: 1, about: 'halfFilled' },
    medium: { clues: 98, effort: 1, about: 'fewerDigits' },
    hard:   { clues: 86, effort: 2, about: 'needsPairs' }
  },
  sixteen: {
    easy:   { clues: 132, effort: 1, about: 'halfFilled' },
    medium: { clues: 112, effort: 1, about: 'fewerDigits' },
    hard:   { clues: 98, effort: 2, about: 'needsPairs' }
  }
};

// With an extra rule there is no Expert, to keep the choice short.
// The marks of Dots, Greater than, Killer and Thermo give a lot away, so those puzzles start with far fewer digits.
// For Hard we even take away every digit that can be missed: some start with an empty grid.
function levelsFor({ size, rule }) {
  const { expert, ...others } = LEVELS[size], { easy, medium, hard } = others;
  if (rule === 'none') return LEVELS[size];
  if (!['dots', 'greater', 'killer', 'thermo'].includes(rule)) return others;
  return {
    easy: { ...easy, clues: Math.round(easy.clues * .65), about: rule === 'dots' || rule === 'greater' ? 'digitsAndSigns' : 'someDigits' },
    medium: { ...medium, clues: Math.round(medium.clues * .4) },
    ...(hard && { hard: { ...hard, clues: 0 } })
  };
}

// Endless mode climbs these steps, one per puzzle: fewer digits first, then harder logic.
// The last step repeats for as long as the player survives.
const ENDLESS_STEPS = [
  { clues: 44, effort: 1 }, { clues: 41, effort: 1 }, { clues: 38, effort: 1 },
  { clues: 35, effort: 1 }, { clues: 33, effort: 1 }, { clues: 31, effort: 1 },
  { clues: 29, effort: 1 }, { clues: 30, effort: 2 }, { clues: 28, effort: 2 },
  { clues: 26, effort: 2 }, { clues: 24, effort: 2 }, { clues: 28, effort: 3 },
  { clues: 26, effort: 3 }, { clues: 24, effort: 3 }, { clues: 22, effort: 3 }
];

/* ---------- Small helpers for bitmasks ---------- */

const bitOf = digit => 1 << (digit - 1);           // digit 3 -> 4
const digitOf = bit => 32 - Math.clz32(bit);       // 4 -> digit 3 (clz32 counts the zeros in front)

/* ---------- Shapes: which cells belong together ---------- */

// Makes a shape from the size of the grid and a list that says, for each cell,
// in which box it is. The boxes can have any form, as long as each has `size` cells.
// Two extras are possible:
//   extraUnits: more groups of cells that must hold every digit, such as the diagonals
//   steps:      a digit may not be one of these steps away from the same digit, see STEPS below
function makeShape(size, boxOf, { extraUnits = [], steps = [] } = {}) {
  const rowOf = boxOf.map((_, cell) => Math.floor(cell / size));
  const colOf = boxOf.map((_, cell) => cell % size);

  // units: the groups that must hold every digit once. First all rows,
  // then all columns, then all boxes, then the extra ones.
  const units = Array.from({ length: size * 3 }, () => []);
  boxOf.forEach((box, cell) => {
    units[rowOf[cell]].push(cell);
    units[size + colOf[cell]].push(cell);
    units[size * 2 + box].push(cell);
  });
  units.push(...extraUnits);

  // unitsOf[cell]: the numbers of the units this cell is in
  const unitsOf = boxOf.map((_, cell) => [...units.keys()].filter(i => units[i].includes(cell)));

  // peers[cell]: all other cells that may not hold the same digit as this cell
  const peers = boxOf.map((_, cell) => {
    const together = unitsOf[cell].flatMap(i => units[i]);
    together.push(...cellsAt(size, cell, steps));
    return [...new Set(together)].filter(other => other !== cell);
  });

  const digits = Array.from({ length: size }, (_, i) => i + 1);
  const allDigits = 2 ** size - 1;              // all switches on
  const allowed = boxOf.map(() => allDigits);   // per cell: the digits that may ever go there, as a bitmask
  const noBoxes = boxOf.every((box, cell) => box === rowOf[cell]);   // see hasBoxes at the top
  return { size, digits, allDigits, rowOf, colOf, boxOf, noBoxes, units, unitsOf, peers, allowed, extraUnits, evenCells: [], signs: [], cages: [], lines: [] };
}

// How two chess pieces move, as [rows down, columns to the right]. The knight goes two steps one way and
// one step sideways. The king goes one step, but its straight steps stay in the row or column, which must
// differ anyway. So only the four corners count.
const STEPS = {
  knight: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]],
  king: [[1, 1], [1, -1], [-1, 1], [-1, -1]]
};

// The cells that are one of these steps away from a cell, as far as they are on the board
function cellsAt(size, cell, steps) {
  const row = Math.floor(cell / size), column = cell % size;
  return steps
    .map(([down, right]) => [row + down, column + right])
    .filter(([r, c]) => r >= 0 && r < size && c >= 0 && c < size)
    .map(([r, c]) => r * size + c);
}

// The same shape with some shaded cells, which only take even digits
function withEvenCells(shape, evenCells) {
  const even = shape.digits.filter(digit => digit % 2 === 0).reduce((mask, digit) => mask | bitOf(digit), 0);
  return { ...shape, evenCells, allowed: shape.allowed.map((mask, cell) => (evenCells.includes(cell) ? mask & even : mask)) };
}

/* ---------- Signs between two cells: Dots and Greater than ---------- */

// Every sign says something about a cell and its neighbour to the right or below.
// A pair of 1 and 2 fits both dots. It always gets a black one.
const SIGNS = {
  black: (one, two) => one === two * 2 || two === one * 2,
  white: (one, two) => Math.abs(one - two) === 1 && one + two !== 3,
  more:  (one, two) => one > two,
  less:  (one, two) => one < two
};

// The same shape with signs: a list of { cells: [first, second], sign: 'black' }.
// partners says, for every sign and every digit, which digits the other cell can hold.
function withSigns(shape, signs) {
  const partners = {};
  for (const [name, fits] of Object.entries(SIGNS)) {
    const table = test => [0, ...shape.digits.map(other =>
      shape.digits.filter(digit => test(digit, other)).reduce((mask, digit) => mask | bitOf(digit), 0))];
    partners[name] = { first: table((digit, other) => fits(digit, other)), second: table((digit, other) => fits(other, digit)) };
  }
  return { ...shape, signs, partners };
}

// Finds the signs that belong to a solution.
// Dots shows all of them. Greater than only shows them inside the boxes, if there are any.
function findSigns({ size, boxOf, colOf, noBoxes }, rule, solution) {
  const names = rule === 'dots' ? ['black', 'white'] : ['more', 'less'];
  const signs = [];
  for (const cell of solution.keys()) {
    for (const next of [colOf[cell] < size - 1 && cell + 1, cell + size < solution.length && cell + size]) {
      if (next === false || (rule === 'greater' && !noBoxes && boxOf[next] !== boxOf[cell])) continue;
      const sign = names.find(name => SIGNS[name](solution[cell], solution[next]));
      if (sign) signs.push({ cells: [cell, next], sign });
    }
  }
  return signs;
}

/* ---------- Groups with a total (Killer) and lines (Thermo) ---------- */

// The same shape, where all cells of a group must also differ from each other
function withDifferent(shape, groups) {
  const peers = shape.peers.map((list, cell) =>
    [...new Set([...list, ...groups.filter(group => group.includes(cell)).flat()])].filter(other => other !== cell));
  return { ...shape, peers };
}

// The same shape with cages: a list of { cells: [3, 4, 12], total: 17 }. The digits of a cage add up to
// its total and are all different.
function withCages(shape, cages) {
  return { ...withDifferent(shape, cages.map(({ cells }) => cells)), cages };
}

// The same shape with lines: a list of lists of cells. The digits rise from the first cell to the last.
function withLines(shape, lines) {
  return { ...withDifferent(shape, lines), lines };
}

// Cuts the whole grid into cages of 2 to 4 cells. Each cage grows from one cell, one neighbour at a time.
// A cell that is left over joins a cage next to it, or stays alone if its digit is in all of those.
function findCages(shape, solution) {
  const { size } = shape, cages = [], cageOf = [];
  const neighbours = cell => shuffled(cellsAt(size, cell, [[0, 1], [1, 0], [0, -1], [-1, 0]]));
  const canJoin = (cage, cell) => cage.every(other => solution[other] !== solution[cell]);
  for (const start of shuffled(solution.keys())) {
    if (cageOf[start]) continue;
    const cage = [start], wanted = 2 + Math.floor(random() * 3);
    cageOf[start] = cage;
    while (cage.length < wanted) {
      const next = shuffled(cage).flatMap(neighbours).find(cell => !cageOf[cell] && canJoin(cage, cell));
      if (next === undefined) break;
      cage.push(next);
      cageOf[next] = cage;
    }
    if (cage.length > 1) { cages.push(cage); continue; }
    const host = neighbours(start).map(cell => cageOf[cell]).find(other => other && other.length < 5 && canJoin(other, start));
    if (host) { host.push(start); cageOf[start] = host; }
    else cages.push(cage);
  }
  return cages.map(cells => ({
    cells: cells.sort((a, b) => a - b),
    total: cells.reduce((sum, cell) => sum + solution[cell], 0)
  }));
}

// Finds lines on which the digits rise, from cell to neighbour, until there are about as many lines as digits.
// Lines never cross or share a cell. A line has 3 cells or more, and stops sooner on a small grid.
function findLines(shape, solution) {
  const { size } = shape, lines = [], used = new Set();
  const longest = Math.min(size - 1, 6);
  for (const start of shuffled(solution.keys())) {
    if (lines.length >= size - 1) break;
    if (used.has(start)) continue;
    const line = [start];
    while (line.length < longest) {
      const next = shuffled(cellsAt(size, line.at(-1), [[0, 1], [1, 0], [0, -1], [-1, 0]]))
        .filter(cell => !used.has(cell) && solution[cell] > solution[line.at(-1)])
        .sort((a, b) => solution[a] - solution[b])[0];       // the smallest step up gives the longest line
      if (next === undefined) break;
      line.push(next);
    }
    if (line.length < 3) continue;
    lines.push(line);
    for (const cell of line) used.add(cell);
  }
  return lines;
}

/* ---------- Regular and irregular grids ---------- */

// A grid with normal, rectangular boxes, plus the extra groups of cells of a rule
function makeRegularShape({ rows, columns }, rule) {
  const size = rows * columns, line = [...Array(size).keys()];   // 0, 1, 2...
  const boxOf = Array.from({ length: size * size }, (_, cell) =>
    Math.floor(cell / size / rows) * rows + Math.floor(cell % size / columns));
  const extraUnits = {
    // Both long diagonals. In a 9 by 9 grid: cells 0, 10, 20... and cells 8, 16, 24...
    diagonal: [line.map(i => i * (size + 1)), line.map(i => (i + 1) * (size - 1))],
    // Four extra boxes of 3 by 3. These numbers are their top left cells.
    windows: [10, 14, 46, 50].map(corner => line.map(i => corner + Math.floor(i / 3) * 9 + i % 3))
  }[rule];
  return makeShape(size, boxOf, { extraUnits, steps: STEPS[rule] });
}

// The shape of a board, made once and then remembered. In Chaos every puzzle has a shape of its
// own, and in Even/odd, Dots, Greater than, Killer and Thermo its own marks. For those this is the normal grid.
const madeShapes = {};
function shapeOf({ size, rule }) {
  return madeShapes[size + rule] ??= makeRegularShape(SIZES[size], rule);
}

// Chaos: irregular boxes. We start with the normal boxes and let neighbours swap
// cells many times. A swap only counts if both boxes stay in one piece.
function makeChaosShape(normal) {
  const { size } = normal, boxOf = [...normal.boxOf];

  const neighbours = cell => [
    cell % size > 0 && cell - 1, cell % size < size - 1 && cell + 1,
    cell >= size && cell - size, cell < size * (size - 1) && cell + size
  ].filter(other => other !== false);

  // Walks through a box from its first cell. If it reaches all of them, the box is in one piece.
  const inOnePiece = box => {
    const reached = [boxOf.indexOf(box)];
    for (const cell of reached) {             // the list grows while we walk through it
      for (const next of neighbours(cell)) {
        if (boxOf[next] === box && !reached.includes(next)) reached.push(next);
      }
    }
    return reached.length === size;
  };

  const allCells = [...boxOf.keys()];
  for (let swaps = 0; swaps < boxOf.length * 1.25;) {
    // Cell `one` moves to a neighbouring box, and cell `two` of that box comes back.
    const one = shuffled(allCells)[0], from = boxOf[one];
    const to = boxOf[shuffled(neighbours(one))[0]];
    if (to === from) continue;
    const two = shuffled(allCells.filter(cell =>
      boxOf[cell] === to && neighbours(cell).some(next => boxOf[next] === from)))[0];
    boxOf[one] = to;
    boxOf[two] = from;
    if (inOnePiece(from) && inOnePiece(to)) swaps++;
    else { boxOf[one] = from; boxOf[two] = to; }  // it broke a box: swap back
  }
  return makeShape(size, boxOf);
}

const emptyGrid = shape => Array(shape.size ** 2).fill(0);
// How many switches are on in a bitmask
function countBits(mask) {
  let count = 0;
  for (; mask; mask &= mask - 1) count++; // each round turns the lowest switch off
  return count;
}

// All chance in this file comes from this function. Normally it is the browser's own dice.
// For the Daily puzzle, makePuzzle swaps in dice that roll the same on every device.
let random = Math.random;

// Makes dice from a starting number (the "seed"). The same seed always gives the same
// series of numbers between 0 and 1. This recipe is known as "mulberry32".
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32;
  };
}

// Returns a shuffled copy of a list (the "Fisher-Yates" shuffle)
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ---------- Solving like a person ---------- */

// Turns a digit into a definite answer and crosses it off in all peers.
function place(shape, grid, options, cell, digit) {
  grid[cell] = digit;
  options[cell] = 0;
  for (const peer of shape.peers[cell]) options[peer] &= ~bitOf(digit);
}

// Turns off some options in some cells. Returns true if that changed anything.
function remove(options, cells, mask) {
  let changed = false;
  for (const cell of cells) {
    if (options[cell] & mask) { options[cell] &= ~mask; changed = true; }
  }
  return changed;
}

// Dots and Greater than: crosses off the digits that fit no digit of the neighbour across a sign.
// Returns true if that changed anything.
function useSigns({ signs, partners }, grid, options) {
  let changed = false;
  for (const { cells: [first, second], sign } of signs) {
    for (const [cell, other, table] of [[first, second, partners[sign].first], [second, first, partners[sign].second]]) {
      if (grid[cell]) continue;
      let left = grid[other] ? bitOf(grid[other]) : options[other], fits = 0;
      for (; left; left &= left - 1) fits |= table[digitOf(left & -left)]; // each round takes the lowest switch
      if (options[cell] & ~fits) { options[cell] &= fits; changed = true; }
    }
  }
  return changed;
}

// All sets of `count` different digits that add up to `total`, as bitmasks. For example 2 digits with
// total 5 in a 9 by 9 grid: {1, 4} and {2, 3}. Worked out once for each question and then remembered.
const foundSets = {};
function setsFor(size, count, total) {
  return foundSets[[size, count, total]] ??= findSets(size, count, total);
}
// Takes `size` as the highest digit, or leaves it out, and goes on with the digits below it.
function findSets(size, count, total) {
  if (count === 0) return total === 0 ? [0] : [];
  if (size === 0 || total <= 0) return [];
  return [...findSets(size - 1, count - 1, total - size).map(set => set | bitOf(size)), ...findSets(size - 1, count, total)];
}

// Killer: looks which sets of digits can still fill the empty cells of each cage, and crosses off
// every digit that is in none of them. Returns true if that changed anything.
function useCages({ size, cages }, grid, options) {
  let changed = false;
  for (const { cells, total } of cages) {
    let rest = total, count = 0, possible = 0;       // possible: the digits that fit in some empty cell
    for (const cell of cells) {
      if (grid[cell]) rest -= grid[cell];
      else { count++; possible |= options[cell]; }
    }
    if (!count) continue;
    let fits = 0;
    for (const set of setsFor(size, count, rest)) {
      // Every digit of the set needs a cell, and every cell needs a digit of the set
      if (!(set & ~possible) && cells.every(cell => grid[cell] || options[cell] & set)) fits |= set;
    }
    for (const cell of cells) {
      if (!grid[cell] && options[cell] & ~fits) { options[cell] &= fits; changed = true; }
    }
  }
  return changed;
}

// Thermo: every digit is higher than the lowest option before it on the line, and lower than the
// highest option after it. Returns true if that changed anything.
function useLines({ lines, allDigits }, grid, options) {
  let changed = false;
  for (const line of lines) {
    let above = allDigits, below = allDigits;        // the digits that are high enough, and low enough
    const visit = (cell, allowed) => {
      if (options[cell] & ~allowed) { options[cell] &= allowed; changed = true; }
      return grid[cell] ? bitOf(grid[cell]) : options[cell];
    };
    for (const cell of line) {
      const mask = visit(cell, above), lowest = mask & -mask;
      above = allDigits & ~(lowest * 2 - 1);         // turns off this digit and all lower ones
    }
    for (const cell of [...line].reverse()) {
      const mask = visit(cell, below);
      below = mask ? bitOf(digitOf(mask)) - 1 : 0;   // turns off this digit and all higher ones
    }
  }
  return changed;
}

// Effort 1. Fills in every cell with one option left, and every digit with one place left in a
// unit, and goes on until there are none. This runs thousands of times for each puzzle we make,
// so it is written for speed.
function stepSingles(shape, grid, options) {
  let progress = false, changed = true;
  while (changed) {
    changed = useSigns(shape, grid, options);
    if (useCages(shape, grid, options)) changed = true;
    if (useLines(shape, grid, options)) changed = true;
    for (let cell = 0; cell < grid.length; cell++) {
      const mask = options[cell];
      if (mask && !(mask & (mask - 1))) { place(shape, grid, options, cell, digitOf(mask)); changed = true; }
    }
    for (const unit of shape.units) {
      let once = 0, more = 0;                  // digits with at least one place, and with two or more
      for (const cell of unit) { more |= once & options[cell]; once |= options[cell]; }
      const single = once & ~more;
      if (!single) continue;
      for (const cell of unit) {
        const bit = options[cell] & single;
        // Two such digits in one cell means that this grid cannot be finished: leave it as it is.
        if (bit && !(bit & (bit - 1))) { place(shape, grid, options, cell, digitOf(bit)); changed = true; }
      }
    }
    progress ||= changed;
  }
  return progress;
}

// Effort 2. If all spots for a digit in one unit also share another unit,
// the digit can be crossed off in the rest of that other unit.
function stepSharedUnit(shape, options) {
  for (const unit of shape.units) {
    for (const digit of shape.digits) {
      const spots = unit.filter(cell => options[cell] & bitOf(digit));
      if (spots.length < 2) continue;
      for (const other of shape.units) {
        if (other === unit || !spots.every(cell => other.includes(cell))) continue;
        if (remove(options, other.filter(cell => !spots.includes(cell)), bitOf(digit))) return true;
      }
    }
  }
  return false;
}

// Effort 2 (count 2) or 3 (count 3). Two cells that share the same two options
// use those digits up, so the rest of the unit cannot have them. Same for three.
function stepNakedGroup(shape, options, count) {
  for (const unit of shape.units) {
    const open = unit.filter(cell => options[cell]);
    if (open.length <= count) continue;
    // Tries every group of `count` cells, one cell at a time.
    const tryGroup = (from, group, mask) => {
      if (countBits(mask) > count) return false;
      if (group.length === count) {
        return remove(options, open.filter(cell => !group.includes(cell)), mask);
      }
      for (let i = from; i < open.length; i++) {
        if (tryGroup(i + 1, [...group, open[i]], mask | options[open[i]])) return true;
      }
      return false;
    };
    if (tryGroup(0, [], 0)) return true;
  }
  return false;
}

// Effort 2. Two digits that only fit in the same two cells: nothing else fits there.
function stepHiddenPair(shape, options) {
  for (const unit of shape.units) {
    const seen = {}; // "cellA,cellB" -> the digit we already saw with exactly these spots
    for (const digit of shape.digits) {
      const spots = unit.filter(cell => options[cell] & bitOf(digit));
      if (spots.length !== 2) continue;
      const key = spots.join();
      if (seen[key]) {
        const others = shape.allDigits & ~(bitOf(digit) | bitOf(seen[key]));
        if (remove(options, spots, others)) return true;
      }
      seen[key] = digit;
    }
  }
  return false;
}

// Effort 2, Killer. The digits of a row, column or box always add up to the same: 45 in a 9 by 9 grid.
// So if the cages inside it leave one cell open, that cell is known. The same goes for the only
// cell that sticks out when we add up all cages that touch it.
function stepUnitTotal({ size, cages, units }, grid, options) {
  if (!cages.length) return false;
  const unitTotal = size * (size + 1) / 2;
  const sum = list => list.reduce((a, b) => a + b, 0);
  for (const unit of units) {
    const touching = cages.filter(({ cells }) => cells.some(cell => unit.includes(cell)));
    const inside = touching.filter(({ cells }) => cells.every(cell => unit.includes(cell)));
    const leftOver = unit.filter(cell => !inside.some(({ cells }) => cells.includes(cell)));
    const outside = touching.flatMap(({ cells }) => cells).filter(cell => !unit.includes(cell));
    for (const [cells, total] of [[leftOver, unitTotal - sum(inside.map(cage => cage.total))],
      [outside, sum(touching.map(cage => cage.total)) - unitTotal]]) {
      const open = cells.filter(cell => !grid[cell]);
      if (open.length !== 1) continue;
      const digit = total - sum(cells.map(cell => grid[cell]));
      if (digit >= 1 && digit <= size && remove(options, open, ~bitOf(digit))) return true;
    }
  }
  return false;
}

// Effort 3, "X-wing". A digit has two spots in each of two rows, in the same two
// columns. Those columns are then used up for that digit (and the same sideways).
function stepXWing(shape, options) {
  for (const [first, crossFirst, crossOf] of [[0, shape.size, shape.colOf], [shape.size, 0, shape.rowOf]]) {
    for (const digit of shape.digits) {
      const seen = {}; // "crossA,crossB" -> the spots of the first line with that pattern
      for (let i = 0; i < shape.size; i++) {
        const spots = shape.units[first + i].filter(cell => options[cell] & bitOf(digit));
        if (spots.length !== 2) continue;
        const key = spots.map(cell => crossOf[cell]).join();
        if (seen[key]) {
          const corners = [...seen[key], ...spots];
          const lines = spots.flatMap(cell => shape.units[crossFirst + crossOf[cell]]);
          if (remove(options, lines.filter(cell => !corners.includes(cell)), bitOf(digit))) return true;
        }
        seen[key] = spots;
      }
    }
  }
  return false;
}

// Effort 3, "XY-wing". A cell with options AB sees a cell with AC and a cell with BC.
// Whatever the first cell is, one of the other two must be C.
function stepXYWing(shape, options) {
  for (let pivot = 0; pivot < options.length; pivot++) {
    if (countBits(options[pivot]) !== 2) continue;
    const wings = shape.peers[pivot].filter(cell =>
      countBits(options[cell]) === 2 && countBits(options[cell] & options[pivot]) === 1);
    for (const one of wings) {
      for (const two of wings) {
        const shared = options[one] & options[two];
        // Together the three cells must hold exactly three digits, and C is not in the pivot.
        if (one >= two || countBits(shared) !== 1 || shared & options[pivot]) continue;
        if (countBits(options[one] | options[two] | options[pivot]) !== 3) continue;
        if (remove(options, shape.peers[one].filter(cell => shape.peers[two].includes(cell)), shared)) return true;
      }
    }
  }
  return false;
}

// Finds one step forward, always trying the easiest idea first, but nothing harder than `limit`.
// Returns the effort of that step, or 0 when it is stuck.
function findNextStep(shape, grid, options, limit) {
  if (stepSingles(shape, grid, options)) return 1;
  if (limit < 2) return 0;
  if (stepUnitTotal(shape, grid, options) || stepSharedUnit(shape, options) || stepNakedGroup(shape, options, 2) || stepHiddenPair(shape, options)) return 2;
  if (limit < 3) return 0;
  if (stepNakedGroup(shape, options, 3) || stepXWing(shape, options) || stepXYWing(shape, options)) return 3;
  return 0;
}

// Solves the puzzle by logic and returns the hardest effort it needed (1, 2 or 3).
// Returns 0 when effort `limit` is not enough. Logic never guesses, so a puzzle that it can
// finish has exactly one solution.
// If `keep` is given, the finished grid is copied into it.
function measureEffort(shape, puzzle, limit = 3, keep = null) {
  const grid = emptyGrid(shape), options = [...shape.allowed];
  puzzle.forEach((digit, cell) => { if (digit) place(shape, grid, options, cell, digit); });
  let hardest = 0;
  while (grid.includes(0)) {
    const effort = findNextStep(shape, grid, options, limit);
    if (!effort) return 0;
    hardest = Math.max(hardest, effort);
  }
  if (keep) grid.forEach((digit, i) => { keep[i] = digit; });
  return hardest;
}

/* ---------- Making a puzzle ---------- */

// Makes a random full grid. It tries a digit in the cell with the fewest options, fills in what
// follows from that, and goes back when it gets stuck. Returns null after too many tries,
// because some Chaos shapes cannot be filled at all.
function fillGrid(shape) {
  let tries = 0;
  const search = (grid, options) => {
    stepSingles(shape, grid, options);
    let best = -1, fewest = shape.size + 1;
    for (const cell of grid.keys()) {
      if (grid[cell]) continue;
      const count = countBits(options[cell]);
      if (count === 0) return null;                    // nothing fits here: go back
      if (count < fewest) { best = cell; fewest = count; }
    }
    if (best === -1) return grid;
    for (const digit of shuffled(shape.digits)) {
      if (!(options[best] & bitOf(digit)) || ++tries > 200) continue;
      const nextGrid = [...grid], nextOptions = [...options];
      place(shape, nextGrid, nextOptions, best, digit);
      const full = search(nextGrid, nextOptions);
      if (full) return full;
    }
    return null;
  };
  // In an empty grid all cells are alike, so a shuffled first row makes a good start
  const grid = emptyGrid(shape), options = [...shape.allowed];
  shuffled(shape.digits).forEach((digit, cell) => {
    if (options[cell] & bitOf(digit)) place(shape, grid, options, cell, digit);
  });
  return search(grid, options);
}

// Some rules put marks on the board that follow from the solution. This adds them to the shape.
function markSolution(shape, rule, solution) {
  if (rule === 'evenodd') {              // shade half of the even digits: 18 of the 36 in a 9 by 9 grid
    const even = shuffled(solution.keys()).filter(cell => solution[cell] % 2 === 0);
    return withEvenCells(shape, even.slice(0, even.length / 2));
  }
  if (rule === 'dots' || rule === 'greater') {
    const signs = findSigns(shape, rule, solution);
    // Without boxes there are signs between all cells. Half of them is enough, and gives better hard puzzles.
    if (rule === 'greater' && shape.noBoxes) return withSigns(shape, shuffled(signs).slice(0, signs.length / 2));
    return withSigns(shape, signs);
  }
  if (rule === 'killer') return withCages(shape, findCages(shape, solution));
  if (rule === 'thermo') return withLines(shape, findLines(shape, solution));
  return shape;
}

// Makes one puzzle: fill a grid, then take digits away as long as the puzzle can still be solved
// with the effort of this level. Returns null if that fails or if the result is too easy.
function digPuzzle(board, { clues, effort }) {
  const normal = shapeOf(board);
  const plain = board.rule === 'chaos' ? makeChaosShape(normal) : normal;
  const solution = fillGrid(plain);
  if (!solution) return null;
  const shape = markSolution(plain, board.rule, solution);
  const puzzle = [...solution];
  let left = puzzle.length;
  for (const cell of shuffled(puzzle.keys())) {
    if (left <= clues) break;
    puzzle[cell] = 0;
    if (measureEffort(shape, puzzle, effort)) left--;
    else puzzle[cell] = solution[cell];           // needed after all: put it back
  }
  return measureEffort(shape, puzzle) === effort ? { shape, puzzle, solution } : null;
}

// Keeps making puzzles for a board (see SIZES and RULES at the top) until one has the right level.
// The target is one of the levels or ENDLESS_STEPS above.
// "async" with the short waits lets the screen stay alive while we search.
// With a `seed` you get the same puzzle on every device.
async function makePuzzle(board, target, seed) {
  const dice = seed === undefined ? Math.random : makeSeededRandom(seed);
  let lastBreak = Date.now();
  while (true) {
    random = dice;          // set for every attempt, because another search may run during our breaks
    const made = digPuzzle(board, target);
    if (made) return made;
    if (Date.now() - lastBreak > 30) {
      await new Promise(resolve => setTimeout(resolve));
      lastBreak = Date.now();
    }
  }
}

// Only used by the test in tests/, which runs outside the browser.
if (typeof module !== 'undefined') {
  module.exports = { SIZES, LEVELS, ENDLESS_STEPS, rulesFor, levelsFor, shapeOf, measureEffort, makePuzzle };
}
