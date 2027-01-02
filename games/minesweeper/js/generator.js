/*
  Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: the shape of the field, and making minefields that can be cleared without a guess.
  The reasoning is in shared/mines.js, which index.html loads first, together with shared/random.js.

  Squares are numbered from left to right and from top to bottom, starting at 0.
  Careful: any change in this file can change the Daily fields.
*/

// think: how hard the reasoning may get
//   1 = look at one number, 2 = compare two numbers, 3 = suppose something and follow it through
// atLeast: how many steps must really be that hard, or the field would be too easy for its level
const LEVELS = {
  easy:   { width: 8,  height: 10, mines: 10, think: 1, atLeast: 0, about: 'oneNumber' },
  medium: { width: 10, height: 14, mines: 22, think: 2, atLeast: 1, about: 'twoNumbers' },
  hard:   { width: 14, height: 20, mines: 52, think: 3, atLeast: 1, about: 'thinkAhead' },
  expert: { width: 16, height: 30, mines: 99, think: 3, atLeast: 3, about: 'bigField' }
};

/* ---------- The field ---------- */

// For each square the list of squares around it, at most 8.
// noEdges: the left side joins the right side and the top joins the bottom, so every square has 8.
function findNeighbours(width, height, noEdges = false) {
  return Array.from({ length: width * height }, (_, cell) => {
    const row = Math.floor(cell / width), col = cell % width, list = [];
    if (noEdges) {
      // "+ height" and "% height" make row -1 the last row, and the row after the last one row 0
      for (const r of [row - 1, row, row + 1]) for (const c of [col - 1, col, col + 1]) {
        if (r !== row || c !== col) list.push((r + height) % height * width + (c + width) % width);
      }
      return list;
    }
    for (let r = Math.max(0, row - 1); r <= Math.min(height - 1, row + 1); r++) {
      for (let c = Math.max(0, col - 1); c <= Math.min(width - 1, col + 1); c++) {
        if (r !== row || c !== col) list.push(r * width + c);
      }
    }
    return list;
  });
}

/* ---------- Making a field ---------- */

// Makes a field that never needs a guess: { mines, start }. `start` is the square that is open already.
// 1. Spread the mines at random, but keep them away from the start.
// 2. Solve it with logic. Stuck? Move one mine near the place where it got stuck, and solve it again.
//    Keep the change unless it got worse.
// 3. No luck after many tries, or too easy for the level? Start over.
async function makePuzzle({ width, height, mines: count, think, atLeast }, { seed, noEdges = false } = {}) {
  const random = seed === undefined ? Math.random : makeSeededRandom(seed);
  const around = findNeighbours(width, height, noEdges);

  for (;;) {
    const start = (1 + Math.floor(random() * (height - 2))) * width + 1 + Math.floor(random() * (width - 2));
    const places = around.map((_, cell) => cell).filter(cell => cell !== start && !around[start].includes(cell));
    const { mines, result } = await layMines(around, places,
      { count, start, think, tries: 250, isGood: ({ solved }) => solved, score: ({ done }) => done, random });
    if (result.solved && result.used[HARDER_STEP[think]] >= atLeast) return { mines, start };
  }
}
