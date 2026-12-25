/*
  1560 Games Cross sums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the moves, the end and the hints. logic-own-board.js uses RULES.

  A state is { board, digits, notes }: the board of generator.js, the digit that the player put in every square (0 is
  none), and the small notes in every square, as a mask.
  A move is [cell, digit], where digit 0 empties the square, or [cell, digit, 'note'] to put or take away a small note.
*/

const RULES = {
  start(id) {
    const board = readBoard(id), empty = Array(board.solution.length).fill(0);
    return { board, digits: empty, notes: empty };
  },

  apply(state, [cell, digit, note]) {
    const { board } = state, digits = [...state.digits], notes = [...state.notes];
    if (!board.solution[cell]) return null;
    if (note) {
      if (digits[cell]) return null;
      notes[cell] ^= bitOf(digit);
    } else {
      if (digits[cell] === digit && !(digit === 0 && notes[cell])) return null;
      digits[cell] = digit;
      notes[cell] = 0;
      // This digit cannot come again in the same runs, so its notes there go away
      if (digit) for (const number of board.runsOf[cell]) for (const other of board.runs[number].cells) notes[other] &= ~bitOf(digit);
    }
    return { board, digits, notes };
  },

  isSolved: ({ board, digits }) => digits.every((digit, cell) => digit === board.solution[cell]),

  // First a mistake, and otherwise the square that you can find with the least thinking
  hint({ board, digits }) {
    const { solution } = board;
    const wrong = digits.findIndex((digit, cell) => digit && digit !== solution[cell]);
    if (wrong >= 0) return { mistake: true, move: [wrong, 0], place: placeOf(board, wrong) };
    const start = startMasks(board).map((mask, cell) => (digits[cell] ? bitOf(digits[cell]) : mask));
    const isNew = (mask, cell) => isSure(mask) && !digits[cell];
    const cell = solveByRuns(board, start, masks => masks.some(isNew)).masks.findIndex(isNew);
    return cell < 0 ? null : { move: [cell, solution[cell]], place: placeOf(board, cell) };
  }
};

// How is a run doing? 'right' when it is full with the right total, 'wrong' when something cannot be right, or ''.
function stateOfRun({ runs, isProduct }, digits, number) {
  const { cells, total, isHidden } = runs[number], filled = cells.map(cell => digits[cell]).filter(Boolean);
  if (new Set(filled).size < filled.length) return 'wrong';
  if (filled.length < cells.length) return '';
  return isHidden || totalOf(filled, isProduct) === total ? 'right' : 'wrong';
}

// Which groups of digits still fit in a run, with the digits that are there? Each group is a mask.
function groupsLeft({ runs, solution, isProduct, showsEven }, digits, number) {
  const there = runs[number].cells.reduce((mask, cell) => (digits[cell] ? mask | bitOf(digits[cell]) : mask), 0);
  const evens = runs[number].cells.filter(cell => solution[cell] % 2 === 0).length;      // only the rings may tell this
  return groupsFor(runs[number], isProduct).filter(group => (group & there) === there && (!showsEven || COUNT[group & EVEN] === evens));
}
