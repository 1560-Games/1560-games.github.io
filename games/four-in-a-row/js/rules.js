/*
  1560 Games Four in a Row, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules, for every variant. It knows nothing about the page or about saving.

  Everything is inside makeRules(), because the computer player needs a copy of its own in the
  background, see the end of computer.js. So do not use anything from outside this function here.
*/

function makeRules() {
  // The two players. The opponent of a player is always -player.
  const YELLOW = 1, PINK = -1;

  /* All ways to play, in the order of the list on the screen. Each has a name and a
     description in texts.js: 'classic' and 'classicAbout'.
       columns, rows: the size of the board
       goal:          how many discs in a row you need
       round:         true: the left and right edges are joined, so a row may go on at the other side
       avoid:         true: whoever makes a row loses
       takeOut:       true: instead of dropping a disc, you may take out one of your own at the bottom
     The ids are in saved games, so never rename them. Adding a variant is just adding a line. */
  const VARIANTS = {
    classic: { columns: 7, rows: 6, goal: 4 },
    small:   { columns: 6, rows: 5, goal: 4 },
    big:     { columns: 9, rows: 7, goal: 4 },
    five:    { columns: 9, rows: 7, goal: 5 },
    round:   { columns: 7, rows: 6, goal: 4, round: true },
    avoid:   { columns: 7, rows: 6, goal: 4, avoid: true },
    takeout: { columns: 7, rows: 6, goal: 4, takeOut: true }
  };

  /* A square is a number: column * rows + row, and row 0 is at the BOTTOM.
     So the squares of one column are next to each other. On the classic board:
        5 11 17 ...
        ...
        1  7 13 ...
        0  6 12 ...   */

  /* ---------- All possible rows of a board ----------
     A "line" is a list of 4 (or 5) squares that would win. The classic board has 69 of them.
     We make the list once per variant. After that, nobody has to search the board for rows:
     we only keep count of how many discs each line has. */
  const madeBoards = {};

  function boardOf(variant) {
    if (madeBoards[variant]) return madeBoards[variant];
    const { columns, rows, goal, round } = VARIANTS[variant];
    const lines = [];
    for (let column = 0; column < columns; column++) {
      for (let row = 0; row < rows; row++) {
        // to the right, up, and the two diagonals
        for (const [right, up] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
          const line = [];
          for (let step = 0; step < goal; step++) {
            let x = column + right * step;
            const y = row + up * step;
            if (round) x %= columns;                       // past the right edge comes the left edge
            if (x < columns && y >= 0 && y < rows) line.push(x * rows + y);
          }
          if (line.length === goal) lines.push(line);
        }
      }
    }
    // For every square: the numbers of the lines that go through it
    const linesAt = Array.from({ length: columns * rows }, (_, square) =>
      lines.flatMap((line, number) => (line.includes(square) ? [number] : [])));
    // The columns from the middle to the sides: the middle is usually best, so the computer looks there first
    const middleFirst = Array.from({ length: columns }, (_, column) => column)
      .sort((a, b) => Math.abs(a - (columns - 1) / 2) - Math.abs(b - (columns - 1) / 2));
    return madeBoards[variant] = { ...VARIANTS[variant], squares: columns * rows, lines, linesAt, middleFirst };
  }

  /* ---------- A position ----------
     board:   per square 0 (empty), YELLOW or PINK
     heights: per column the number of discs
     turn:    who is to move
     yellow, pink: per line the number of discs of that player
     yellowDone, pinkDone: the number of lines a player has completed
     past:    the moves that were made, to take them back */
  function startPosition(variant, first = YELLOW) {
    const shape = boardOf(variant);
    return {
      variant, shape, turn: first,
      board: new Int8Array(shape.squares), heights: new Int8Array(shape.columns),
      yellow: new Int8Array(shape.lines.length), pink: new Int8Array(shape.lines.length),
      yellowDone: 0, pinkDone: 0, past: []
    };
  }

  // Puts a disc on a square and updates the counts
  function put(position, square, player) {
    const { goal, linesAt } = position.shape;
    position.board[square] = player;
    for (const line of linesAt[square]) {
      if (player === YELLOW) { if (++position.yellow[line] === goal) position.yellowDone++; }
      else if (++position.pink[line] === goal) position.pinkDone++;
    }
  }

  function remove(position, square) {
    const { goal, linesAt } = position.shape;
    const player = position.board[square];
    position.board[square] = 0;
    for (const line of linesAt[square]) {
      if (player === YELLOW) { if (position.yellow[line]-- === goal) position.yellowDone--; }
      else if (position.pink[line]-- === goal) position.pinkDone--;
    }
  }

  /* ---------- Moves ----------
     A move is a number: 0 to columns - 1 drops a disc in that column, and from `columns` on
     it takes out the bottom disc: columns + 2 takes out the disc at the bottom of column 2.
     In a saved game a move is text: '3' drops in the third column, 'x3' takes out there. */
  const isTakeOut = (position, move) => move >= position.shape.columns;
  const columnOf = (position, move) => move % position.shape.columns;

  function moveToText(position, move) {
    return (isTakeOut(position, move) ? 'x' : '') + (columnOf(position, move) + 1);
  }

  // Gives null when the text is not a move that is allowed now
  function textToMove(position, text) {
    return movesNow(position).find(move => moveToText(position, move) === text) ?? null;
  }

  // All allowed moves, from the middle to the sides. It does not look whether the game is over.
  function movesNow({ shape, board, heights, turn }) {
    const moves = [];
    for (const column of shape.middleFirst) if (heights[column] < shape.rows) moves.push(column);
    if (shape.takeOut) {
      for (const column of shape.middleFirst) if (board[column * shape.rows] === turn) moves.push(shape.columns + column);
    }
    return moves;
  }

  function makeMove(position, move) {
    const { shape, board, heights } = position, column = columnOf(position, move), bottom = column * shape.rows;
    if (isTakeOut(position, move)) {
      // Every disc above it falls one square
      const top = bottom + --heights[column];
      remove(position, bottom);
      for (let square = bottom; square < top; square++) {
        const player = board[square + 1];
        remove(position, square + 1);
        put(position, square, player);
      }
    } else put(position, bottom + heights[column]++, position.turn);
    position.past.push(move);
    position.turn = -position.turn;
  }

  function takeBack(position) {
    const move = position.past.pop();
    const { shape, board, heights } = position, column = columnOf(position, move), bottom = column * shape.rows;
    position.turn = -position.turn;
    if (isTakeOut(position, move)) {
      for (let square = bottom + heights[column]++; square > bottom; square--) {
        const player = board[square - 1];
        remove(position, square - 1);
        put(position, square, player);
      }
      put(position, bottom, position.turn);
    } else remove(position, bottom + --heights[column]);
  }

  /* ---------- The end ---------- */

  // Who has won: YELLOW, PINK, or 0 for nobody (yet)
  function winnerOf(position) {
    if (!position.yellowDone && !position.pinkDone) return 0;
    const mover = -position.turn;                          // who made the last move
    // Taking out a disc can complete a row for both. Then the player who did it wins.
    const both = position.yellowDone && position.pinkDone;
    const maker = both ? mover : position.yellowDone ? YELLOW : PINK;
    return position.shape.avoid ? -maker : maker;
  }

  // null while the game goes on, otherwise { winner, reason }
  function findEnd(position) {
    const winner = winnerOf(position);
    if (winner) return { winner, reason: 'row' };
    if (!movesNow(position).length) return { winner: 0, reason: 'full' };
    if (position.shape.takeOut && timesSeen(position) >= 3) return { winner: 0, reason: 'repeat' };
    return null;
  }

  // How often this same situation was on the board. Only possible when discs can be taken out.
  function timesSeen(position) {
    const { board, turn, variant, past } = position, now = board.join() + turn;
    const first = past.length % 2 ? -turn : turn;
    const again = startPosition(variant, first);
    let count = Number(again.board.join() + again.turn === now);
    for (const move of past) {
      makeMove(again, move);
      if (again.board.join() + again.turn === now) count++;
    }
    return count;
  }

  // The squares of all completed rows, to show them
  function rowSquares({ shape, yellow, pink }) {
    const done = shape.lines.filter((_, number) => yellow[number] === shape.goal || pink[number] === shape.goal);
    return [...new Set(done.flat())];
  }

  return { YELLOW, PINK, VARIANTS, boardOf, startPosition, movesNow, makeMove, takeBack, isTakeOut, columnOf,
    moveToText, textToMove, winnerOf, findEnd, rowSquares };
}

const rules = makeRules();

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules, rules };
