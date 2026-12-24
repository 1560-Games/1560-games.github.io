/*
  Block puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  puzzles.js: makes the puzzles for the mode Clear.

  The trick is to work backwards. We start with the empty board at the end of the puzzle
  and undo one invented move at a time: put back a line that was cleared, then take away
  the shape that filled it. After a few steps we have a start board, and we know for
  certain that it can be solved, because we just walked the solution in reverse.
*/

// The names of the levels are in texts.js and language.js.
// shapes: how many shapes you get. kinds: how often each group of shapes comes up (see shapes.js).
// tricky: throw away puzzles that you can solve by simply taking the best looking move each time.
const CLEAR_LEVELS = {
  easy:   { shapes: 3, kinds: LEVELS.easy },
  medium: { shapes: 4, kinds: LEVELS.medium, tricky: true },
  hard:   { shapes: 5, kinds: LEVELS.medium, tricky: true },
  expert: { shapes: 6, kinds: LEVELS.hard,   tricky: true }
};

const CLEAR_LAYOUT = LAYOUTS.square;
const START_TILE = 100000;   // squares that are there from the start get this number or higher

// Returns { board, tray, solution }. The solution is a list of { drawing, cells } in the right order.
function makeClearPuzzle(level, random = Math.random) {
  while (true) {
    const puzzle = tryClearPuzzle(level, random);
    if (puzzle && !(level.tricky && solvedByLooks(puzzle))) return puzzle;
  }
}

// One attempt. Returns null when it gets stuck or the result is dull.
function tryClearPuzzle(level, random) {
  let board = Array(CLEAR_LAYOUT.squares).fill(0);
  const solution = [];
  let clearingMoves = 0;
  while (solution.length < level.shapes) {
    // About one move in three only prepares and clears nothing. The last move always clears.
    const clears = !solution.length || random() < 0.65;
    const step = undoInventedMove(board, clears, level.kinds, random);
    if (!step) return null;
    board = step.board;
    if (clears) clearingMoves++;
    solution.unshift(step.move);              // unshift adds at the front: this move comes earlier
  }
  if (clearingMoves < 2 || board.filter(Boolean).length < 8) return null;
  const tray = solution.map(move => move.drawing);
  for (let i = tray.length - 1; i > 0; i--) { // shuffle, so the order is not given away
    const j = Math.floor(random() * (i + 1));
    [tray[i], tray[j]] = [tray[j], tray[i]];
  }
  return { board: board.map((id, cell) => (id ? START_TILE + cell : 0)), tray, solution };
}

// Goes one move back in time from `board`.
function undoInventedMove(board, clears, kinds, random) {
  let full = board, lines = [];
  if (clears) {
    // A line that was just cleared is empty now. Fill one or two of those again.
    const empty = CLEAR_LAYOUT.lines.filter(line => line.every(cell => board[cell] === 0));
    const amount = random() < 0.4 ? 2 : 1;
    for (let i = 0; i < amount && empty.length; i++) {
      lines.push(empty.splice(Math.floor(random() * empty.length), 1)[0]);
    }
    if (!lines.length) return null;
    full = [...board];
    for (const line of lines) for (const cell of line) full[cell] = 1;
    // Another line may have become full by accident. Then it would have been cleared too.
    if (CLEAR_LAYOUT.lines.filter(line => line.every(cell => full[cell])).length !== lines.length) return null;
  }
  // Find a shape that could have been the last one placed: it lies on full squares,
  // and it has a square in every cleared line (otherwise that line was full before).
  for (let attempt = 0; attempt < 30; attempt++) {
    const drawing = randomShape(kinds, random);
    if (drawing === 'X') continue;            // a single square makes it too easy
    const places = CLEAR_LAYOUT.places[drawing].filter(({ cells }) =>
      cells.every(cell => full[cell]) && lines.every(line => line.some(cell => cells.includes(cell))));
    if (!places.length) continue;
    const { cells } = pickFrom(places, random);
    const before = [...full];
    for (const cell of cells) before[cell] = 0;
    return { board: before, move: { drawing, cells } };
  }
  return null;
}

// Does it work to take the best looking move every time?
function solvedByLooks({ board, tray }) {
  tray = [...tray];
  while (board.some(Boolean)) {
    const [move] = rankMoves(CLEAR_LAYOUT, board, tray, false);
    if (!move) return false;
    board = boardAfter(CLEAR_LAYOUT, board, move.place.cells, 1).board;
    tray[move.slot] = null;
  }
  return true;
}
