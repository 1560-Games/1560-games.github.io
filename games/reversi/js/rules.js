/*
  1560 Games Reversi, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Reversi, and of all its variants.

  The board is one long list of numbers, row after row, with an extra edge of "holes" all around:
  a line of discs then always stops by itself, and we never have to check for the end of the board.
  On a board of 8 by 8, a row in the list is therefore 10 long. Moving 1 to the right is +1, and
  moving one row down is +10.

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see computer.js.
*/

function makeRules() {
  // What can be on a square. The colours are each other's opposite, so -side is the other player.
  const BLACK = 1, WHITE = -1, EMPTY = 0, HOLE = 2;

  // Makes the start of a game. A variant looks like this, and everything may be left out:
  //   size:  6, 8 or 10
  //   goal:  'most' or 'fewest', which number of discs wins
  //   start: 'classic', or 'free' when the players place the first four discs themselves
  //   holes: the squares that do not take part, for example ['b3', 'g6']
  function makePosition({ size = 8, goal = 'most', start = 'classic', holes = [] } = {}) {
    const width = size + 2, cells = new Int8Array(width * width).fill(HOLE), squares = [];
    const position = {
      size, width, cells,
      squares,                         // the places in `cells` that are really on the board
      steps: [1, -1, width, -width, width + 1, -width - 1, width - 1, 1 - width],   // the eight directions
      aim: goal === 'fewest' ? -1 : 1,
      turn: BLACK,                     // 0 when the game is over
      passed: 0,                       // the side that just had to skip its turn
      placing: 0,                      // how many of the first four discs the players still have to place
      ahead: 0                         // black discs minus white discs
    };
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) squares.push((row + 1) * width + col + 1);
    }
    for (const square of squares) cells[square] = EMPTY;
    for (const name of holes) cells[nameToSquare(position, name)] = HOLE;
    position.squares = squares.filter(square => cells[square] !== HOLE);

    const middle = (size / 2) * width + size / 2;          // the top left one of the four in the middle
    position.middle = [middle, middle + 1, middle + width, middle + width + 1];
    if (start === 'free') position.placing = 4;
    else position.middle.forEach((square, i) => { cells[square] = i === 0 || i === 3 ? WHITE : BLACK; });
    return position;
  }

  /* ---------- Names of squares: "a1" is the top left one ---------- */

  const rowOf = (position, square) => Math.floor(square / position.width) - 1;
  const colOf = (position, square) => square % position.width - 1;
  const squareAt = (position, row, col) => (row + 1) * position.width + col + 1;
  const squareName = (position, square) => 'abcdefghij'[colOf(position, square)] + (rowOf(position, square) + 1);

  // Gives -1 for a name that is not on this board
  function nameToSquare(position, name) {
    const col = 'abcdefghij'.indexOf(String(name)[0]), row = Number(String(name).slice(1)) - 1;
    const isInside = col >= 0 && col < position.size && Number.isInteger(row) && row >= 0 && row < position.size;
    return isInside ? squareAt(position, row, col) : -1;
  }

  /* ---------- Moves ---------- */

  // Would a disc of this side on this empty square turn at least one disc?
  function canTake({ cells, steps }, square, side) {
    for (const step of steps) {
      let at = square + step;
      if (cells[at] !== -side) continue;                   // the neighbour must be of the other side
      do at += step; while (cells[at] === -side);          // walk to the end of that row of discs
      if (cells[at] === side) return true;                 // our own disc closes it in
    }
    return false;
  }

  // All squares where this side may play
  function movesFor(position, side) {
    const { cells, squares, middle, placing } = position, moves = [];
    for (const square of placing ? middle : squares) {
      if (cells[square] === EMPTY && (placing || canTake(position, square, side))) moves.push(square);
    }
    return moves;
  }

  // Puts a disc down and turns the closed-in ones. Returns the turned squares, takeBack() needs them.
  function place(position, square, side) {
    const { cells, steps } = position, turned = [];
    if (position.placing) position.placing--;              // the first four discs turn nothing
    else for (const step of steps) {
      let at = square + step;
      if (cells[at] !== -side) continue;
      do at += step; while (cells[at] === -side);
      if (cells[at] !== side) continue;
      for (at -= step; at !== square; at -= step) turned.push(at);
    }
    cells[square] = side;
    for (const at of turned) cells[at] = side;
    position.ahead += side * (1 + 2 * turned.length);
    return turned;
  }

  // Undoes place(). `wasPlacing` is the value of position.placing before it.
  function takeBack(position, square, side, turned, wasPlacing) {
    const { cells } = position;
    cells[square] = EMPTY;
    for (const at of turned) cells[at] = -side;
    position.ahead -= side * (1 + 2 * turned.length);
    position.placing = wasPlacing;
  }

  // A real move: puts the disc down and decides whose turn it is. Somebody who cannot move is skipped.
  function makeMove(position, square) {
    const side = position.turn, turned = place(position, square, side);
    position.passed = 0;
    if (movesFor(position, -side).length) position.turn = -side;
    else if (movesFor(position, side).length) position.passed = -side;
    else position.turn = 0;
    return turned;
  }

  /* ---------- The end ---------- */

  function countDiscs({ cells, squares }) {
    const count = { black: 0, white: 0 };
    for (const square of squares) {
      if (cells[square] === BLACK) count.black++;
      if (cells[square] === WHITE) count.white++;
    }
    return count;
  }

  // null while the game goes on, otherwise { winner, reason } with BLACK, WHITE or 0 for a draw
  function findEnd(position) {
    if (position.turn) return null;
    return { winner: Math.sign(position.ahead) * position.aim, reason: position.aim === 1 ? 'most' : 'fewest' };
  }

  return {
    BLACK, WHITE, EMPTY, HOLE, makePosition, rowOf, colOf, squareAt, squareName, nameToSquare,
    canTake, movesFor, place, takeBack, makeMove, countDiscs, findEnd
  };
}

const rules = makeRules();

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { rules };
