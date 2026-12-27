/*
  Hexagon Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: makes the minefields, and finds the next logical step.
  The same step finder is used twice: to check that a new field can be cleared
  without a guess, and to explain a hint while you play.

  Reasoning works as in ordinary Minesweeper. What is different here is the field: hexagons, in several shapes.
  A cell is a place { x, y } on the field. y is the row, and x counts in half cells, because each row lies half a cell
  further than the one above it:

       0   2   4        row 0
         1   3   5      row 1
       0   2   4        row 2

  So the six neighbours of a cell are always at x - 2 and x + 2 in its own row, and at x - 1 and x + 1 in the rows above
  and below. A field is a list of cells, and everywhere else a cell is simply its number in that list.
  Careful: any change in this file can change the Daily fields.
*/

// width:   cells in the longest row. height: the number of rows, always odd
// corners: how many rows it takes from the narrow top to the full width
// think: how hard the reasoning may get
//   1 = look at one number, 2 = compare two numbers, 3 = suppose something and follow it through
// atLeast: how many steps must really be that hard, or the field would be too easy for its level
// share:   how many of the cells have a mine. wideShare is the same in Two rings, where every number sees 18 cells
const LEVELS = {
  easy:   { width: 7,  height: 11, corners: 3, share: .16, wideShare: .08, think: 1, atLeast: 0, about: 'oneNumber' },
  medium: { width: 9,  height: 15, corners: 4, share: .20, wideShare: .10, think: 2, atLeast: 2, about: 'twoNumbers' },
  hard:   { width: 12, height: 19, corners: 5, share: .23, wideShare: .11, think: 3, atLeast: 2, about: 'thinkAhead' },
  expert: { width: 15, height: 27, corners: 7, share: .25, wideShare: .12, think: 3, atLeast: 3, about: 'bigField' }
};

/* ---------- The field ---------- */

// The cells of a level. Most fields are a tall hexagon. Without edges it is a rectangle, because that joins up on all sides;
// its number of rows must then be even.
function makeCells({ width, height, corners }, { noEdges = false } = {}) {
  const cells = [], rows = noEdges ? height - 1 : height;
  for (let y = 0; y < rows; y++) {
    const fromEnd = Math.min(y, height - 1 - y);
    // How far the row starts from the left, and ends from the right: less and less in the corners, then 0, 1, 0, 1
    const inset = fromEnd < corners ? corners - fromEnd : (fromEnd - corners) % 2;
    if (noEdges) for (let i = 0; i < width; i++) cells.push({ x: i * 2 + y % 2, y });
    else for (let x = inset; x <= (width - 1) * 2 - inset; x += 2) cells.push({ x, y });
  }
  return cells;
}

const DIRECTIONS = [[-1, -1], [1, -1], [-2, 0], [2, 0], [-1, 1], [1, 1]];

// Gives a function that finds the number of the cell at a place, or undefined.
function cellFinder(cells, level, { noEdges = false } = {}) {
  const across = level.width * 2, rows = level.height - 1;
  const wrap = (x, y) => (noEdges ? `${(x + across) % across},${(y + rows) % rows}` : `${x},${y}`);
  const numbers = new Map(cells.map(({ x, y }, cell) => [`${x},${y}`, cell]));
  return (x, y) => numbers.get(wrap(x, y));
}

// For each cell the list of cells that its number counts: the 6 around it, or 18 with twoRings.
function findNeighbours(cells, level, mode = {}) {
  const cellAt = cellFinder(cells, level, mode);
  const near = cells.map(({ x, y }) => DIRECTIONS.map(([dx, dy]) => cellAt(x + dx, y + dy)).filter(cell => cell !== undefined));
  if (!mode.twoRings) return near;
  // Straight from the places and not by way of the neighbours, so a number also looks across a gap
  return cells.map(({ x, y }, cell) => {
    const found = new Set();
    for (const [ax, ay] of DIRECTIONS) for (const [bx, by] of [[0, 0], ...DIRECTIONS]) found.add(cellAt(x + ax + bx, y + ay + by));
    found.delete(cell);
    found.delete(undefined);
    return [...found].sort((a, b) => a - b);
  });
}

// Cuts gaps out of a field, so that it gets a new shape every time. Small clumps of cells are the building blocks, and
// most fields get them in mirror image or turned half a circle. Returns the cells that are left.
function cutGaps(cells, level, random) {
  const cellAt = cellFinder(cells, level), right = (level.width - 1) * 2, bottom = level.height - 1;
  const [flip, turn] = [[true, false], [false, true], [true, true], [false, false]][Math.floor(random() * 4)];
  const gone = new Set(), wanted = cells.length * (.14 + random() * .08);
  const isGood = () => {
    // Every cell keeps at least three neighbours, and you can walk from each cell to every other one
    const left = cells.map((_, cell) => cell).filter(cell => !gone.has(cell)), reached = new Set([left[0]]);
    const around = cell => DIRECTIONS.map(([dx, dy]) => cellAt(cells[cell].x + dx, cells[cell].y + dy)).filter(next => next !== undefined && !gone.has(next));
    for (const cell of reached) for (const next of around(cell)) reached.add(next);
    return reached.size === left.length && left.every(cell => around(cell).length > 2);
  };
  for (let tries = 0; tries < 200 && gone.size < wanted; tries++) {
    const clump = [cells[Math.floor(random() * cells.length)]];
    for (let size = 1 + Math.floor(random() * 4); clump.length < size;) {
      const { x, y } = clump[Math.floor(random() * clump.length)], [dx, dy] = DIRECTIONS[Math.floor(random() * 6)];
      clump.push({ x: x + dx, y: y + dy });
    }
    const added = [];
    for (const { x, y } of clump) {
      const places = [[x, y]];
      if (flip) places.push([right - x, y]);
      if (turn) places.push(...places.map(([x, y]) => [right - x, bottom - y]));
      for (const place of places) {
        const cell = cellAt(...place);
        if (cell !== undefined && !gone.has(cell)) { gone.add(cell); added.push(cell); }
      }
    }
    if (!isGood()) for (const cell of added) gone.delete(cell);
  }
  return cells.filter((_, cell) => !gone.has(cell));
}

// Everything that follows from the place of the mines. `mineCells` is a list of cells.
function makeField(around, mineCells) {
  const isMine = new Uint8Array(around.length);
  for (const cell of mineCells) isMine[cell] = 1;
  const numbers = around.map(list => list.reduce((sum, cell) => sum + isMine[cell], 0));
  return { around, isMine, numbers, total: mineCells.length };
}

// Which cells open when you tap this one? A cell with a 0 opens everything around it.
function cellsToOpen(field, open, cell) {
  if (open[cell]) return [];
  const found = [cell], seen = new Set(found);
  for (const at of found) {              // this list grows while we walk through it
    if (field.numbers[at] || field.isMine[at]) continue;
    for (const next of field.around[at]) {
      if (!open[next] && !seen.has(next)) { seen.add(next); found.push(next); }
    }
  }
  return found;
}

/* ---------- Finding the next step ---------- */

// Every open number gives a clue: "there are 2 mines in these 3 closed cells".
// The number of mines in the whole field is a clue too. It has at: -1.
function collectClues(field, open, known) {
  const clues = [], unknown = [];
  let left = field.total;
  for (let cell = 0; cell < open.length; cell++) {
    if (known[cell]) left--;
    else if (!open[cell]) unknown.push(cell);
    if (!open[cell] || !field.numbers[cell]) continue;
    const cells = [];
    let mines = field.numbers[cell];
    for (const next of field.around[cell]) {
      if (known[next]) mines--;
      else if (!open[next]) cells.push(next);
    }
    if (cells.length) clues.push({ at: cell, cells, mines });
  }
  if (unknown.length) clues.push({ at: -1, cells: unknown, mines: left });
  return clues;
}

// Finds cells that are certainly safe or certainly a mine. It never looks at where the mines are,
// only at what a player can see: `open` and `known` (mines already found) hold a 1 for such cells.
// Returns null when there is nothing to find, or:
//   reason:  'one', 'two', 'suppose' or 'count'
//   because: the numbers that prove it
//   safe, mines: the cells it is about
// With `shortest` it looks for the explanation with the fewest numbers, which takes longer.
function findNextStep(field, open, known, think, shortest = false) {
  const clues = collectClues(field, open, known);
  const step = (reason, because, safe, mines) => ({ reason, because: because.filter(at => at >= 0), safe, mines });

  // One number: it has all its mines already, or it needs every closed cell
  const single = wantSafe => clues.find(({ cells, mines }) => mines === (wantSafe ? 0 : cells.length));
  let clue = single(true);
  if (clue) return step(clue.at < 0 ? 'count' : 'one', [clue.at], clue.cells, []);
  clue = single(false);
  if (clue) return step(clue.at < 0 ? 'count' : 'one', [clue.at], [], clue.cells);
  if (think < 2) return null;

  // Two numbers next to each other. If a needs so many more mines than b that all cells only a has
  // must be mines, then the cells only b has are safe.
  const cluesOf = new Map();             // for each closed cell, the numbers around it
  clues.forEach((clue, i) => {
    if (clue.at < 0) return;
    for (const cell of clue.cells) cluesOf.get(cell)?.push(i) ?? cluesOf.set(cell, [i]);
  });
  for (const a of clues) {
    if (a.at < 0) continue;
    for (const i of new Set(a.cells.flatMap(cell => cluesOf.get(cell)))) {
      const b = clues[i];
      if (a === b) continue;
      const onlyA = a.cells.filter(cell => !b.cells.includes(cell));
      if (a.mines - b.mines !== onlyA.length) continue;
      const onlyB = b.cells.filter(cell => !a.cells.includes(cell));
      if (onlyA.length || onlyB.length) return step('two', [a.at, b.at], onlyB, onlyA);
    }
  }
  if (think < 3) return null;

  // Suppose a cell is a mine (or safe). If some number then cannot be right, the opposite is true.
  const everywhere = clues.at(-1)?.cells ?? [];
  const farAway = everywhere.filter(cell => !cluesOf.has(cell));    // nothing known: one stands for all
  let best = null;
  for (const cell of [...cluesOf.keys(), ...farAway.slice(0, 1)]) {
    for (const mine of [1, 0]) {
      const proof = findContradiction(clues, cluesOf, cell, mine);
      if (!proof || (best && proof.length >= best.size)) continue;
      const cells = cluesOf.has(cell) ? [cell] : farAway;
      best = step('suppose', proof, mine ? cells : [], mine ? [] : cells);
      best.size = proof.length;
      best.counts = proof.includes(-1);  // the number of mines left is part of the proof
      if (!shortest) return best;
    }
  }
  return best;
}

// Supposes something about one cell and fills in what follows from it, one number at a time.
// Returns the numbers that prove it is impossible, or null if nothing goes wrong.
function findContradiction(clues, cluesOf, cell, mine) {
  const value = new Map([[cell, mine]]), reason = new Map();
  const free = clues.map(clue => clue.cells.length), needed = clues.map(clue => clue.mines);
  const last = clues.length - 1;         // the clue about the whole field
  const todo = [cell];
  for (const at of todo) {
    const touched = [...(cluesOf.get(at) ?? []), last];
    for (const i of touched) { free[i]--; needed[i] -= value.get(at); }
    for (const i of touched) {
      if (needed[i] < 0 || needed[i] > free[i]) {
        // Walk back: which numbers led to this one?
        const proof = new Set([i]);
        for (const p of proof) {
          for (const c of clues[p].cells) if (reason.has(c)) proof.add(reason.get(c));
        }
        return [...proof].map(p => clues[p].at);
      }
    }
    for (const i of touched) {
      if (!free[i] || (needed[i] !== 0 && needed[i] !== free[i])) continue;
      const all = needed[i] ? 1 : 0;
      for (const next of clues[i].cells) {
        if (value.has(next)) continue;
        value.set(next, all);
        reason.set(next, i);
        todo.push(next);
      }
    }
  }
  return null;
}

/* ---------- Making a field ---------- */

// Gaps have a few mines less: logic runs into dead ends sooner there.
const mineCount = (level, { twoRings, gaps }, size) => Math.round(size * (twoRings ? level.wideShare : level.share) * (gaps ? .88 : 1));

// Plays a field from the start with pure logic. Tells how far that gets, and how hard it was.
function solve(field, start, think) {
  const open = new Uint8Array(field.isMine.length), known = new Uint8Array(field.isMine.length);
  const used = { one: 0, two: 0, suppose: 0, count: 0 };
  let done = 0;
  const openUp = cell => { for (const at of cellsToOpen(field, open, cell)) { open[at] = 1; done++; } };
  openUp(start);

  // Most steps look at one number. Going round the whole field with those first is much faster
  // than asking findNextStep() for them one by one. The steps are the same.
  function easySteps() {
    for (let changed = true; changed;) {
      changed = false;
      for (let cell = 0; cell < open.length; cell++) {
        if (!open[cell] || !field.numbers[cell]) continue;
        let free = 0, left = field.numbers[cell];
        for (const next of field.around[cell]) {
          if (known[next]) left--;
          else if (!open[next]) free++;
        }
        if (!free || (left !== 0 && left !== free)) continue;
        for (const next of field.around[cell]) {
          if (open[next] || known[next]) continue;
          if (left) { known[next] = 1; done++; } else openUp(next);
        }
        used.one++;
        changed = true;
      }
    }
  }

  easySteps();
  for (let step; (step = findNextStep(field, open, known, think)); easySteps()) {
    used[step.reason]++;
    step.safe.forEach(openUp);
    for (const cell of step.mines) { known[cell] = 1; done++; }
  }
  return { open, known, used, done, solved: done === open.length };
}

// A dice that always throws the same numbers for the same seed (the method is called mulberry32).
// The Daily field uses the date as seed, so everybody gets the same one.
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Makes a field that never needs a guess: { cells, mines, start }. `start` is the cell that is open already.
// `mode` is one of the MODES in game.js. Its shape is made first, and then:
// 1. Spread the mines at random, but keep them away from the start.
// 2. Solve it with logic. Stuck? Move one mine near the place where it got stuck, and solve it again.
//    Keep the change unless it got worse.
// 3. Solved, but too easy for the level? Then go on moving mines in the same way, until it takes enough hard steps.
// 4. No luck after many tries? Start over, with a new shape if it has gaps.
async function makePuzzle(level, mode = {}, seed) {
  const random = seed === undefined ? Math.random : makeSeededRandom(seed);
  const pick = list => list[Math.floor(random() * list.length)];
  const { think, atLeast } = level, harder = { 1: 'one', 2: 'two', 3: 'suppose' }[think];
  const isGood = ({ solved, used }) => solved && used[harder] >= atLeast;
  // How good a field is already: how far you get, and after that how many hard steps it takes
  const score = ({ solved, done, used }) => done + (solved ? used[harder] : 0);
  let pauseAt = Date.now() + 30;

  for (;;) {
    let cells = makeCells(level, mode);
    if (mode.gaps) cells = cutGaps(cells, level, random);
    const around = findNeighbours(cells, level, mode), all = cells.map((_, cell) => cell);
    const count = mineCount(level, mode, cells.length);
    // Start in the middle of an open place and not in a corner
    const most = Math.max(...around.map(list => list.length)), start = pick(all.filter(cell => around[cell].length === most));
    const places = all.filter(cell => cell !== start && !around[start].includes(cell));
    const shuffled = [...places];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    let mines = shuffled.slice(0, count);
    let field = makeField(around, mines), result = solve(field, start, think);

    for (let tries = 0; !isGood(result) && tries < 600; tries++) {
      if (Date.now() > pauseAt) {        // let the browser breathe, so the page does not freeze
        await new Promise(resolve => setTimeout(resolve, 0));
        pauseAt = Date.now() + 30;
      }
      const { open, known } = result;
      const stuck = places.filter(cell => !open[cell] && !known[cell]);
      const edge = stuck.filter(cell => around[cell].some(next => open[next]));
      const one = pick(edge.length ? edge : stuck.length ? stuck : places);
      const others = (random() < .5 && stuck.length ? stuck : places).filter(cell => field.isMine[cell] !== field.isMine[one]);
      if (!others.length) continue;
      const other = pick(others);
      const [from, to] = field.isMine[one] ? [one, other] : [other, one];
      const newMines = mines.map(cell => (cell === from ? to : cell));
      const newField = makeField(around, newMines), newResult = solve(newField, start, think);
      if (score(newResult) >= score(result)) [mines, field, result] = [newMines, newField, newResult];
    }
    if (isGood(result)) return { cells, mines: mines.sort((a, b) => a - b), start };
  }
}
