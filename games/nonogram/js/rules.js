/*
  Nonogram, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the moves, the end and the hints. logic-own-board.js uses RULES.

  A state is { board, marks }: the board of generator.js, and what the player put on every square:
  0 nothing, 1 or 2 filled with that colour, CROSS a cross.
  A move is a list of [mark, square, square...]: all those squares get that mark.
*/

const CROSS = 3;

const RULES = {
  start(id) {
    const board = readBoard(id);
    return { board, marks: Array(board.picture.length).fill(0) };
  },

  apply({ board, marks }, move) {
    const next = [...marks];
    for (const [mark, ...cells] of move) for (const cell of cells) next[cell] = mark;
    if (next.length !== marks.length || next.every((mark, cell) => mark === marks[cell])) return null;
    return { board, marks: next };
  },

  // Crosses are only a help for the player, you do not need them
  isSolved: ({ board, marks }) => marks.every((mark, cell) => (mark === CROSS ? 0 : mark) === board.picture[cell]),

  // First a mistake, and otherwise the row or column that tells you most
  hint({ board, marks }) {
    const { picture, lines, clues } = board;
    const wrong = marks.findIndex((mark, cell) => mark && (mark === CROSS ? 0 : mark) !== picture[cell]);
    if (wrong >= 0) return { mistake: true, move: [[0, wrong]], place: placeOf(board, [wrong]) };

    const known = nothingKnown(board).map((all, cell) => (marks[cell] === CROSS ? EMPTY : marks[cell] ? sureOf(marks[cell]) : all));
    let best = null;
    for (const [number, line] of lines.entries()) {
      const found = reasonLine(clues[number], line.map(cell => known[cell]));
      const news = line.flatMap((cell, place) => (isSure(found[place]) && !isSure(known[cell]) ? [{ cell, value: found[place] }] : []));
      const filled = news.filter(({ value }) => value !== EMPTY).length, points = filled * 100 + news.length;
      if (points > (best?.points ?? 0)) best = { points, news, line };
    }
    // With two colours it can take a few lines together: "this one is filled, but I do not know yet with which colour"
    if (!best) {
      const isNew = (value, cell) => isSure(value) && !isSure(known[cell]);
      const { squares } = solveByLines(board, known, now => now.some(isNew)), cell = squares.findIndex(isNew);
      if (cell < 0) return null;
      best = { news: [{ cell, value: squares[cell] }], line: [cell] };
    }
    const move = [1, 2, CROSS].map(mark => [mark, ...best.news.filter(({ value }) => value === (mark === CROSS ? EMPTY : sureOf(mark))).map(({ cell }) => cell)])
      .filter(group => group.length > 1);
    return { move, place: placeOf(board, best.line) };
  }
};

// Does a line look exactly as its numbers say? Then the numbers may turn grey. It can still be wrong for the rest.
const isLineDone = ({ lines, clues }, marks, number) => Boolean(clues[number]) &&
  JSON.stringify(clueOf(lines[number].map(cell => (marks[cell] === CROSS ? 0 : marks[cell])))) === JSON.stringify(clues[number]);
