/*
  1560 Games Tic-tac-toe, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of every variant. It knows nothing about the page or about saving.

  Some words that are used everywhere:
  - A player is 1 or 2.
  - A mark is CROSS (1) or NOUGHT (2). Player 1 normally has the crosses and player 2 the noughts,
    but there are variants where that is different. So for every square we keep both: which mark
    is there (`marks`) and who put it there (`owners`). 0 means empty.
  - A square is a number, counted from the top left: 0, 1, 2 is the first row of a 3x3 board.
  - A move is one number too: square * 2 for a cross, and square * 2 + 1 for a nought.
*/

const CROSS = 1, NOUGHT = 2;

// To add a variant: add it here, and its name and explanation in texts.js.
//   size:      squares per side
//   inARow:    how many marks in a row end the game
//   keep:      each player has at most this many marks on the board, the oldest one disappears
//   lineLoses: whoever makes the row loses
//   marks:     'own' (1 is cross, 2 is nought), 'free' (choose every turn) or 'crosses' (only crosses)
//   nested:    nine small boards, see "Ultimate" below
const VARIANTS = {
  classic:  { size: 3, inARow: 3, marks: 'own' },
  vanish:   { size: 3, inARow: 3, marks: 'own', keep: 3 },
  big:      { size: 5, inARow: 4, marks: 'own' },
  ultimate: { size: 9, inARow: 3, marks: 'own', nested: true },
  reverse:  { size: 3, inARow: 3, marks: 'own', lineLoses: true },
  wild:     { size: 3, inARow: 3, marks: 'free' },
  crosses:  { size: 3, inARow: 3, marks: 'crosses', lineLoses: true }
};

// Everything is inside one function, because the computer player also runs this code in
// the background, see "Thinking in the background" in computer.js.
function makeRules(variants) {

  const squareOf = move => move >> 1;               // the same as dividing by 2 and rounding down
  const markOf = move => (move & 1) + 1;            // an even move is a cross, an odd one a nought
  const makeMove = (square, mark) => square * 2 + mark - 1;
  const other = player => 3 - player;

  /* ---------- Lines ---------- */

  // All rows of `inARow` squares on a board: across, down and both diagonals.
  function findLines(size, inARow) {
    const lines = [];
    for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) {
      for (const [down, right] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const lastRow = row + down * (inARow - 1), lastCol = col + right * (inARow - 1);
        if (lastRow >= size || lastCol >= size || lastCol < 0) continue;
        lines.push(Array.from({ length: inARow }, (_, i) => (row + down * i) * size + col + right * i));
      }
    }
    return lines;
  }

  // For every square the lines it is part of, so that after a move we only check those
  const linesPerSquare = (count, lines) => Array.from({ length: count }, (_, square) => lines.filter(line => line.includes(square)));

  // Returns the first line that is completely filled with `value`, or null
  const fullLine = (squares, lines, value) => lines.find(line => line.every(square => squares[square] === value)) ?? null;

  /* ---------- Ultimate ----------
     A 9x9 board that is really nine small boards of 3x3. Both the small boards and the places in a
     small board are numbered 0 to 8. You win a small board with three in a row, and the game with
     three small boards in a row. The place you choose decides in which small board the other plays. */

  const boardOf = square => Math.floor(square / 27) * 3 + Math.floor(square % 9 / 3);
  const placeOf = square => Math.floor(square / 9) % 3 * 3 + square % 3;
  const squareAt = (board, place) => (Math.floor(board / 3) * 3 + Math.floor(place / 3)) * 9 + board % 3 * 3 + place % 3;
  const OPEN = 0, FULL = 3;                         // a small board is OPEN, won by 1 or 2, or FULL

  /* ---------- Shapes: what never changes during a game ---------- */

  const range = count => Array.from({ length: count }, (_, i) => i);
  // The squares from the centre outwards. Good moves are often near the centre, and the computer
  // thinks much faster when it looks at good moves first.
  function fromCentre(size, squares) {
    const middle = (size - 1) / 2;
    const distance = square => Math.abs(Math.floor(square / size) - middle) + Math.abs(square % size - middle);
    return squares.toSorted((a, b) => distance(a) - distance(b));
  }

  const shapes = {};
  for (const [name, variant] of Object.entries(variants)) {
    const count = variant.size ** 2;
    let lines = findLines(variant.nested ? 3 : variant.size, variant.inARow);
    const smallLines = lines;                       // in Ultimate also the lines of the nine boards together
    let order = fromCentre(variant.size, range(count)), boardOrder = null, linesOfBoard = null;
    if (variant.nested) {
      linesOfBoard = range(9).map(board => smallLines.map(line => line.map(place => squareAt(board, place))));
      lines = linesOfBoard.flat();
      const places = fromCentre(3, range(9));
      boardOrder = range(9).map(board => places.map(place => squareAt(board, place)));   // the squares of each small board
      order = places.map(place => range(9).map(board => squareAt(board, place))).flat();
    }
    shapes[name] = { ...variant, name, count, order, boardOrder, lines, linesOfBoard, linesAt: linesPerSquare(count, lines), smallLines, smallLinesAt: linesPerSquare(9, smallLines) };
  }

  /* ---------- A position ----------
       turn:   the player to move
       past:   what we need to take moves back, one object per move
       winner: null while the game goes on, 0 for a draw, otherwise 1 or 2
       line:   the squares of the row that ended the game, or null. In Ultimate the three small boards.
       small:  only in Ultimate: the state of the nine small boards */

  function startPosition(variant, first = 1) {
    const shape = shapes[variant];
    return {
      shape, turn: first, past: [], winner: null, line: null, filled: 0,
      marks: new Array(shape.count).fill(0),
      owners: new Array(shape.count).fill(0),
      small: shape.nested ? new Array(9).fill(OPEN) : null
    };
  }

  // In Ultimate: the small board you must play in, or -1 when you may choose
  function boardToPlay({ small, past }) {
    if (!small || !past.length) return -1;
    const board = placeOf(past.at(-1).square);
    return small[board] === OPEN ? board : -1;
  }

  // The square whose mark disappears with the next move, or -1.
  // Each player has `keep` marks, so it is the move of keep * 2 turns ago.
  const nextToVanish = ({ shape, past }) => (shape.keep && past.length >= shape.keep * 2 ? past.at(-shape.keep * 2).square : -1);

  // The squares where the player to move may put a mark
  function freeSquares(position) {
    const { shape, marks, small } = position;
    if (position.winner !== null) return [];
    const board = boardToPlay(position);
    if (board >= 0) return shape.boardOrder[board].filter(square => marks[square] === 0);
    return shape.order.filter(square => marks[square] === 0 && (!small || small[boardOf(square)] === OPEN));
  }

  // Which marks may a player use?
  function marksFor({ shape, turn }) {
    if (shape.marks === 'free') return [CROSS, NOUGHT];
    return [shape.marks === 'crosses' ? CROSS : turn];
  }

  function legalMoves(position) {
    const marks = marksFor(position), moves = [];
    for (const square of freeSquares(position)) for (const mark of marks) moves.push(makeMove(square, mark));
    return moves;
  }

  const isLegal = (position, move) => legalMoves(position).includes(move);

  // Plays a move. Does not check whether it is allowed, because the computer calls this very often.
  function play(position, move) {
    const { shape, turn, marks, owners, small } = position;
    const square = squareOf(move), mark = markOf(move);

    const gone = nextToVanish(position);            // the oldest mark leaves first
    position.past.push({ square, gone, goneMark: gone >= 0 ? marks[gone] : 0 });
    if (gone >= 0) { marks[gone] = 0; owners[gone] = 0; position.filled--; }
    marks[square] = mark;
    owners[square] = turn;
    position.filled++;
    position.turn = other(turn);

    let line = fullLine(marks, shape.linesAt[square], mark);
    if (small) {
      const board = boardOf(square);
      if (line) small[board] = turn;
      else if (isSmallFull(marks, board)) small[board] = FULL;
      line = line && fullLine(small, shape.smallLinesAt[board], turn);
    }
    if (line) {
      position.line = line;
      position.winner = shape.lineLoses ? other(turn) : turn;
    } else if (small ? !small.includes(OPEN) : position.filled === shape.count) position.winner = 0;
  }

  function isSmallFull(marks, board) {
    for (let place = 0; place < 9; place++) if (marks[squareAt(board, place)] === 0) return false;
    return true;
  }

  // Takes the last move back.
  function takeBack(position) {
    const { marks, owners, small } = position, { square, gone, goneMark } = position.past.pop();
    const player = other(position.turn);
    marks[square] = 0;
    owners[square] = 0;
    position.filled--;
    if (gone >= 0) { marks[gone] = goneMark; owners[gone] = player; position.filled++; }
    if (small) small[boardOf(square)] = OPEN;       // it must have been open, or you could not play there
    position.turn = player;
    position.winner = null;
    position.line = null;
  }

  // Vanishing marks could go round in circles for ever. So the third time that the same marks are on
  // the board in the same order, with the same player to move, it is a draw. The last six moves
  // decide what the board looks like, so we only have to compare those.
  function isRepeated({ shape, past }) {
    if (!shape.keep) return false;
    const length = shape.keep * 2, squares = past.map(({ square }) => square);
    const now = squares.slice(-length).join();
    let times = 0;
    for (let end = squares.length; end >= length; end -= 2) if (squares.slice(end - length, end).join() === now) times++;
    return times >= 3;
  }

  return { shapes, squareOf, markOf, makeMove, other, boardOf, placeOf, squareAt, startPosition, boardToPlay, nextToVanish, freeSquares, marksFor, legalMoves, isLegal, play, takeBack, isRepeated };
}

const rules = makeRules(VARIANTS);

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { VARIANTS, rules, CROSS, NOUGHT };
