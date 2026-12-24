/*
  Lone Queens, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: makes the puzzles and finds the hints. It knows nothing about the screen.

  How a puzzle is stored
  - The squares are numbered left to right, top to bottom. On a 7 by 7 board: 0 to 48.
  - `areaOf` is a list that says for each square in which coloured area it is.
  - `queens` is the solution: for each row, the column of its queen. With two queens per row,
    those are two numbers after each other: [1, 5, 3, 7] is 1 and 5 for the first row, 3 and 7 for the second.
  - A "group" is a row, a column or an area. Every group must get one queen, or two in Two queens.
  - `rules` says what is different from the normal game. Everything in it can be left out:
      longReach: queens guard their whole diagonal, as in chess. Otherwise only the squares that touch them
      knight:    queens also guard the squares that are a chess knight's jump away
      perGroup:  how many queens there are in every row, column and area, normally 1
*/

// size:   the number of rows, columns, areas and queens
// effort: the hardest kind of reasoning needed (see findNextStep below)
// about:  the key of its description in texts.js
const LEVELS = {
  easy:   { size: 6, effort: 1, about: 'oneStep' },
  medium: { size: 7, effort: 2, about: 'oneAhead' },
  hard:   { size: 8, effort: 3, about: 'twoAreas' },
  expert: { size: 9, effort: 4, about: 'threeAreas' },
  giant:  { size: 10, effort: 4, about: 'threeAreas' }
};

// With whole diagonals each queen rules out more squares, so the boards can be bigger
const CHESS_LEVELS = {
  easy:   { size: 7, effort: 1, about: 'oneStep' },
  medium: { size: 8, effort: 2, about: 'oneAhead' },
  hard:   { size: 9, effort: 3, about: 'twoAreas' }
};
// On smaller boards there are hardly any ways to place queens that also guard a knight's jump
const KNIGHT_LEVELS = {
  easy:   { size: 8, effort: 1, about: 'oneStep' },
  medium: { size: 8, effort: 2, about: 'oneAhead' },
  hard:   { size: 9, effort: 3, about: 'twoAreas' },
  expert: { size: 10, effort: 4, about: 'threeAreas' }
};
// 8 by 8 has only two ways to place sixteen queens, so Two queens starts at 9 by 9
const TWO_LEVELS = {
  easy:   { size: 9, effort: 2, about: 'oneAhead' },
  medium: { size: 9, effort: 3, about: 'twoAreas' },
  hard:   { size: 10, effort: 4, about: 'threeAreas' }
};

/* ---------- The board: which squares belong together ---------- */

// Works out everything about a board that stays the same during a game.
function makeShape(size, areaOf, { longReach = false, knight = false, perGroup = 1 } = {}) {
  const all = areaOf.map((_, cell) => cell);
  const rowOf = all.map(cell => Math.floor(cell / size));
  const colOf = all.map(cell => cell % size);
  const collect = (kind, placeOf) => Array.from({ length: size }, (_, number) =>
    ({ kind, number, cells: all.filter(cell => placeOf[cell] === number) }));
  // guarded[cell] = the squares where no other queen may stand once there is one on `cell`.
  // With two queens per group, one queen does not close her row, column and area yet.
  const guarded = all.map(cell => all.filter(other => {
    if (other === cell) return false;
    const down = Math.abs(rowOf[other] - rowOf[cell]), across = Math.abs(colOf[other] - colOf[cell]);
    if (perGroup === 1 && (down === 0 || across === 0 || areaOf[other] === areaOf[cell])) return true;
    return Math.max(down, across) === 1 || (longReach && down === across) || (knight && down * across === 2);
  }));
  return {
    size, areaOf, rowOf, colOf, guarded, perGroup,
    rows: collect('row', rowOf), cols: collect('column', colOf), areas: collect('area', areaOf)
  };
}

const groupsOf = shape => [...shape.areas, ...shape.rows, ...shape.cols];

// All squares where no queen may stand any more, now that there are queens on these squares: a Set
function findGuarded(shape, queenCells) {
  const closed = new Set(queenCells.flatMap(cell => shape.guarded[cell]));
  if (shape.perGroup > 1) {                       // a group is closed once it has all its queens
    for (const { cells } of groupsOf(shape)) {
      const inside = cells.filter(cell => queenCells.includes(cell));
      if (inside.length < shape.perGroup) continue;
      // Too many queens in a group: then the queens themselves are in the wrong place too
      for (const cell of cells) if (inside.length > shape.perGroup || !inside.includes(cell)) closed.add(cell);
    }
  }
  return closed;
}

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

// Returns a shuffled copy of a list (the "Fisher-Yates" shuffle)
function shuffled(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ---------- Finding solutions ---------- */

// Would a queen in this row and column be guarded by one that is already in `queens`?
// Only looks at touching, diagonals and knight's jumps: search() itself counts rows, columns and areas.
function isGuardedBy(queens, row, col, { longReach, knight, perGroup = 1 }) {
  for (let i = queens.length - 1; i >= 0; i--) {
    const down = row - Math.floor(i / perGroup), across = Math.abs(queens[i] - col);
    if (down > 2 && !longReach) return false;     // too far up to matter, and the rest is even further
    if (down <= 1 && across <= 1) return true;
    if ((longReach && down === across) || (knight && down * across === 2)) return true;
  }
  return false;
}

// Places queens in row after row, and steps back when it gets stuck ("backtracking").
// `found` is called for every solution. It returns true to stop searching.
function search(size, areaOf, rules, columnOrder, found) {
  const { perGroup = 1 } = rules;
  const queens = [], areaUsed = Array(size).fill(0), colUsed = Array(size).fill(0);
  // The areas that end in each row must have all their queens by then
  const endsIn = Array.from({ length: size }, () => []);
  if (areaOf) for (let area = 0; area < size; area++) endsIn[Math.floor(areaOf.lastIndexOf(area) / size)].push(area);

  // `from` is where to go on in the row, so that we do not find every pair of queens twice
  const tryNext = from => {
    const row = Math.floor(queens.length / perGroup), isNewRow = queens.length % perGroup === 0;
    if (isNewRow && row > 0 && areaOf && endsIn[row - 1].some(area => areaUsed[area] < perGroup)) return false;
    if (row === size) return found([...queens]);
    for (let i = isNewRow ? 0 : from; i < size; i++) {
      const col = columnOrder[i], area = areaOf ? areaOf[row * size + col] : row;    // no areas yet: skip that rule
      if (colUsed[col] === perGroup || areaUsed[area] === perGroup || isGuardedBy(queens, row, col, rules)) continue;
      queens.push(col);
      areaUsed[area]++;
      colUsed[col]++;
      if (tryNext(i + 1)) return true;
      queens.pop();
      areaUsed[area]--;
      colUsed[col]--;
    }
    return false;
  };
  tryNext(0);
}

// The squares of a solution
const cellsOf = (size, queens) => queens.map((col, i) => Math.floor(i * size / queens.length) * size + col);

// Finds a solution that differs from the one we want, or null if ours is the only one.
function findOtherSolution(size, areaOf, rules, wanted) {
  let other = null;
  search(size, areaOf, rules, Array.from({ length: size }, (_, col) => col), queens => {
    if (queens.every((col, i) => col === wanted[i])) return false;
    other = queens;
    return true;
  });
  return other;
}

/* ---------- Making the areas ---------- */

// The squares left, right, above and below
function neighbours(size, cell) {
  const list = [], col = cell % size;
  if (col > 0) list.push(cell - 1);
  if (col < size - 1) list.push(cell + 1);
  if (cell >= size) list.push(cell - size);
  if (cell < size * (size - 1)) list.push(cell + size);
  return list;
}

// Every queen starts an area of one square. The areas then grow until the board is full.
// With two queens per area, an area starts as a path from one queen to another.
// Returns null if the queens cannot be joined two by two.
function growAreas(size, queens, random) {
  const areaOf = Array(size * size).fill(-1);
  const numbers = Array.from({ length: size }, (_, i) => i);
  const names = shuffled(numbers, random);                        // so the colours differ per puzzle
  const starts = queens.length === size ? cellsOf(size, queens).map(cell => [cell]) : joinInPairs(size, queens, random);
  if (!starts) return null;
  starts.forEach((cells, i) => cells.forEach(cell => { areaOf[cell] = names[i]; }));
  const speed = numbers.map(() => 0.15 + random());               // some areas grow faster than others
  let empty = areaOf.filter(area => area === -1).length;
  while (empty > 0) {
    const cell = Math.floor(random() * areaOf.length);
    if (areaOf[cell] !== -1) continue;
    const around = neighbours(size, cell).map(next => areaOf[next]).filter(area => area !== -1);
    if (!around.length) continue;
    const area = pickFrom(around, random);
    if (random() > speed[area]) continue;
    areaOf[cell] = area;
    empty--;
  }
  return areaOf;
}

// Joins every queen with a queen nearby. Returns a list of paths (the squares from one queen to the other),
// or null if a queen is left over with nobody in reach.
function joinInPairs(size, queens, random) {
  const alone = new Set(shuffled(cellsOf(size, queens), random)), used = new Set(), paths = [];
  while (alone.size) {
    const [start] = alone;
    alone.delete(start);
    // Walk outwards from this queen, one step at a time, until we meet another one
    const cameFrom = new Map([[start, null]]);
    let end = -1;
    for (const from of cameFrom.keys()) {                         // the list grows while we walk through it
      if (alone.has(from)) { end = from; break; }
      for (const next of shuffled(neighbours(size, from), random)) {
        if (!cameFrom.has(next) && !used.has(next)) cameFrom.set(next, from);
      }
    }
    if (end === -1) return null;
    alone.delete(end);
    const path = [];
    for (let cell = end; cell !== null; cell = cameFrom.get(cell)) { path.push(cell); used.add(cell); }
    paths.push(path);
  }
  return paths;
}

// Is the area still in one piece when this square is taken out?
function staysWhole(size, areaOf, cell) {
  const area = areaOf[cell];
  const rest = areaOf.flatMap((other, i) => (other === area && i !== cell ? [i] : []));
  const reached = new Set([rest[0]]);
  for (const from of reached) {                                   // the set grows while we walk through it
    for (const next of neighbours(size, from)) if (next !== cell && areaOf[next] === area) reached.add(next);
  }
  return reached.size === rest.length;
}

// Changes the areas until our solution is the only one. As long as there is another solution, one
// of its queens stands on a square we can give to the area next to it. That breaks the other solution.
// Returns false if it does not work out; then we start again with new areas.
function makeUnique(size, areaOf, rules, queens, random) {
  const wanted = cellsOf(size, queens);
  for (let round = 0; round < 60; round++) {
    const other = findOtherSolution(size, areaOf, rules, queens);
    if (!other) return true;
    const changes = [];
    for (const cell of cellsOf(size, other)) {
      if (wanted.includes(cell) || !staysWhole(size, areaOf, cell)) continue;
      for (const next of neighbours(size, cell)) if (areaOf[next] !== areaOf[cell]) changes.push([cell, areaOf[next]]);
    }
    if (!changes.length) return false;
    const [cell, area] = pickFrom(changes, random);
    areaOf[cell] = area;
  }
  return false;
}

/* ---------- Reasoning like a person ---------- */

// Every way to pick `count` things from a list
function combinations(list, count) {
  if (count === 0) return [[]];
  return list.flatMap((first, i) => combinations(list.slice(i + 1), count - 1).map(rest => [first, ...rest]));
}

// Is there room for this many queens on these squares, without touching?
function hasRoom(shape, cells, count) {
  if (count === 1) return cells.length > 0;
  return cells.some(one => cells.some(two => one !== two && !shape.guarded[one].includes(two)));
}

const sum = numbers => numbers.reduce((total, number) => total + number, 0);

// Finds the easiest next step. `isOpen[cell]` says if a queen could still stand there.
// `placedIn(group)` says how many queens a group already has.
// Returns { effort, reason, queens or remove, because }, or null if there is no step:
//   queens:  a queen must stand on each of these squares
//   remove:  no queen can stand on these squares
//   because: the squares that prove it
function findNextStep(shape, isOpen, placedIn, maxEffort = 4) {
  // open: the squares that are left in a group. need: how many queens must still go there.
  const withOpen = list => list
    .map(group => ({ ...group, need: shape.perGroup - placedIn(group), open: group.cells.filter(cell => isOpen[cell]) }))
    .filter(group => group.need > 0);
  const rows = withOpen(shape.rows), cols = withOpen(shape.cols), areas = withOpen(shape.areas);
  const groups = [...areas, ...rows, ...cols];

  // Effort 1: a group with just as many squares left as it needs queens
  for (const group of groups) {
    if (group.open.length === group.need) return { effort: 1, reason: 'only', groups: [group], queens: group.open, because: group.open };
  }

  // If two areas only have room in the same two rows, those rows get their queens from these areas.
  // So the rest of the two rows is out. The same goes for one area in one row, or three in three.
  // (With two queens per group we compare how many queens the areas and the rows still need.)
  const confined = (count, effort) => {
    for (const [from, to, placeOf] of [[areas, rows, shape.rowOf], [areas, cols, shape.colOf],
                                       [rows, areas, shape.areaOf], [cols, areas, shape.areaOf]]) {
      // A group with room in too many places can never be part of the pattern
      const placesOf = group => new Set(group.open.map(cell => placeOf[cell]));
      const useful = from.filter(group => placesOf(group).size <= count * shape.perGroup);
      for (const picked of combinations(useful, count)) {
        const because = picked.flatMap(group => group.open);
        const places = new Set(because.map(cell => placeOf[cell]));
        const into = to.filter(group => places.has(group.number));
        if (sum(into.map(group => group.need)) !== sum(picked.map(group => group.need))) continue;
        const remove = into.flatMap(group => group.open).filter(cell => !because.includes(cell));
        if (remove.length) return { effort, reason: 'confined', groups: picked, into, remove, because };
      }
    }
    return null;
  };

  const single = confined(1, 1);
  if (single || maxEffort < 2) return single;

  // Effort 2: with a queen on this square, a whole group would have too little room for its other queens
  const closedBy = isOpen.map((open, cell) => {
    if (!open || shape.perGroup === 1) return shape.guarded[cell];
    const full = groups.filter(group => group.need === 1 && group.cells.includes(cell));
    return [...shape.guarded[cell], ...full.flatMap(group => group.cells)];
  });
  let best = null;
  for (const group of groups) {
    const remove = isOpen.flatMap((open, cell) => {
      const need = group.need - (group.cells.includes(cell) ? 1 : 0);
      if (!open || !need) return [];
      return hasRoom(shape, group.open.filter(other => other !== cell && !closedBy[cell].includes(other)), need) ? [] : [cell];
    });
    // The fewer squares in the group, the easier it is to see
    if (remove.length && (!best || group.open.length < best.because.length)) {
      best = { effort: 2, reason: 'blocks', groups: [group], remove, because: group.open };
    }
  }
  if (best || maxEffort < 3) return best;

  // Effort 3: two groups at once. Effort 4: three or four.
  return confined(2, 3) || (maxEffort < 4 ? null : confined(3, 4) || confined(4, 4));
}

// Solves the puzzle with the steps above, without ever guessing.
// Returns the hardest effort that was needed, or Infinity if these steps are not enough.
function measureEffort(shape) {
  const isOpen = shape.areaOf.map(() => true), placed = [];
  let hardest = 0;
  while (placed.length < shape.size * shape.perGroup) {
    const step = findNextStep(shape, isOpen, group => placed.filter(cell => group.cells.includes(cell)).length);
    if (!step) return Infinity;
    hardest = Math.max(hardest, step.effort);
    if (step.remove) for (const cell of step.remove) isOpen[cell] = false;
    else {
      placed.push(...step.queens);
      for (const cell of [...step.queens, ...findGuarded(shape, placed)]) isOpen[cell] = false;
    }
  }
  return hardest;
}

/* ---------- Making a puzzle ---------- */

// Makes puzzles until one has exactly the effort we want. It is "async" so it can take
// short breaks, in which the browser can draw the screen and react to taps.
async function makePuzzle({ size, effort }, { seed, ...rules } = {}) {
  const random = seed === undefined ? Math.random : makeSeededRandom(seed);
  const columns = Array.from({ length: size }, (_, col) => col);
  let lastBreak = Date.now();
  while (true) {
    let queens;
    search(size, null, rules, shuffled(columns, random), found => { queens = found; return true; });
    if (rules.perGroup === 2) queens = queens.map((col, i) => Math[i % 2 ? 'max' : 'min'](col, queens[i ^ 1]));   // left one first
    const areaOf = growAreas(size, queens, random);
    if (areaOf && makeUnique(size, areaOf, rules, queens, random) &&
        measureEffort(makeShape(size, areaOf, rules)) === effort) return { areaOf, queens };
    if (Date.now() - lastBreak > 30) {
      await new Promise(resolve => setTimeout(resolve));
      lastBreak = Date.now();
    }
  }
}

// Only used by the test in tests/, which runs outside the browser.
if (typeof module !== 'undefined') {
  module.exports = { LEVELS, CHESS_LEVELS, KNIGHT_LEVELS, TWO_LEVELS, cellsOf, makeShape, makePuzzle, measureEffort, search, neighbours, findNextStep };
}
