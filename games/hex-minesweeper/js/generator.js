/*
  Hexagon Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: the shape of the field, and making minefields that can be cleared without a guess.
  The reasoning is in shared/mines.js, which index.html loads first, together with shared/random.js.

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

/* ---------- Making a field ---------- */

// Gaps have a few mines less: logic runs into dead ends sooner there.
const mineCount = (level, { twoRings, gaps }, size) => Math.round(size * (twoRings ? level.wideShare : level.share) * (gaps ? .88 : 1));

// Makes a field that never needs a guess: { cells, mines, start }. `start` is the cell that is open already.
// `mode` is one of the MODES in game.js. Its shape is made first, and then:
// 1. Spread the mines at random, but keep them away from the start.
// 2. Solve it with logic. Stuck? Move one mine near the place where it got stuck, and solve it again.
//    Keep the change unless it got worse.
// 3. Solved, but too easy for the level? Then go on moving mines in the same way, until it takes enough hard steps.
// 4. No luck after many tries? Start over, with a new shape if it has gaps.
async function makePuzzle(level, mode = {}, seed) {
  const random = seed === undefined ? Math.random : makeSeededRandom(seed);
  const { think, atLeast } = level, harder = HARDER_STEP[think];
  const isGood = ({ solved, used }) => solved && used[harder] >= atLeast;
  // How good a field is already: how far you get, and after that how many hard steps it takes
  const score = ({ solved, done, used }) => done + (solved ? used[harder] : 0);

  for (;;) {
    let cells = makeCells(level, mode);
    if (mode.gaps) cells = cutGaps(cells, level, random);
    const around = findNeighbours(cells, level, mode), all = cells.map((_, cell) => cell);
    const count = mineCount(level, mode, cells.length);
    // Start in the middle of an open place and not in a corner
    const most = Math.max(...around.map(list => list.length)), start = pickFrom(all.filter(cell => around[cell].length === most), random);
    const places = all.filter(cell => cell !== start && !around[start].includes(cell));
    const { mines, result } = await layMines(around, places, { count, start, think, tries: 600, isGood, score, random });
    if (isGood(result)) return { cells, mines, start };
  }
}
