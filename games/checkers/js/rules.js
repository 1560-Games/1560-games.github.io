/*
  1560 Games Checkers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of the game, and nothing else. Which moves are allowed, what does
  a move change, is the game over?

  The rules differ per country. All differences are in one table, RULES below. The rest of this
  file reads that table and never asks "is this Russian checkers?".

  How things are written down here:
  - Only the dark squares count. They have a number: 1 is top left, and we count like reading a page.
    So 1 to 50 on a board of 10 by 10, and 1 to 32 on a board of 8 by 8. Players use the same numbers.
  - Black starts at the top and moves down, white starts at the bottom and moves up.
  - A white man is 1, a white king is 2, a black man is -1, a black king is -2, and 0 is an empty square.
  - A side is 1 for white and -1 for black, so `piece * side > 0` means "a piece of that side".

  Everything is inside one function, because computer.js also needs a copy of these rules
  in a background worker (see there).
*/

function makeRules() {
  const MAN = 1, KING = 2;
  const WHITE = 1, BLACK = -1;
  const listOf = side => (side === WHITE ? 0 : 1); // where a side stands in a list of two

  /* ---------- The rules per country ----------
     size:        squares along one side of the board
     first:       the side that makes the first move
     flying:      a king may move and jump over any distance, otherwise one step at a time
     manBack:     a man may also capture backwards
     straight:    pieces may also capture along rows and columns, not only diagonally
     most:        which capture you must choose. 'count': the one that takes the most pieces. 'value': the one
                  that is worth the most, where a king counts for almost two men. null: you are free to choose
     crownInJump: a man that reaches the other side during a capture is a king at once and goes on as a king.
                  Otherwise it only becomes a king when its move ends there
     kingRest:    after this many moves in a row with the same king, another piece must move first
     repeats:     the same position for the third time is a draw
     kingMoves:   a draw after this many moves of both sides with only kings and without a capture
     endings:     more draws, when few pieces are left. `few` and `many` say what the two sides must have,
                  and `moves` how many moves they still get
     letters:     squares are written as c3 instead of 22 */
  const oneKing = side => side.kings === 1 && side.men === 0;
  const total = side => side.kings + side.men;
  // The short endings on the 8x8 boards of Russia and Brazil
  const EIGHT_ENDINGS = [
    { few: oneKing, many: side => side.kings > 0 && total(side) <= 2, moves: 5 },
    { few: oneKing, many: side => side.kings >= 3 && side.men === 0, moves: 15 },
    { few: side => side.kings > 0, many: (side, other) => side.kings > 0 && [4, 5].includes(total(side) + total(other)), moves: 30 },
    { few: side => side.kings > 0, many: (side, other) => side.kings > 0 && [6, 7].includes(total(side) + total(other)), moves: 60 }
  ];
  const RULES = {
    international: {
      size: 10, first: WHITE, flying: true, manBack: true, straight: false, most: 'count', crownInJump: false,
      kingRest: 0, repeats: true, kingMoves: 25, letters: false,
      endings: [
        { few: oneKing, many: side => side.kings > 0 && total(side) <= 2, moves: 5 },
        { few: oneKing, many: side => side.kings > 0 && total(side) === 3, moves: 16 }
      ]
    },
    english: {
      size: 8, first: BLACK, flying: false, manBack: false, straight: false, most: null, crownInJump: false,
      kingRest: 0, repeats: true, kingMoves: 40, letters: false, endings: []
    },
    brazilian: {
      size: 8, first: WHITE, flying: true, manBack: true, straight: false, most: 'count', crownInJump: false,
      kingRest: 0, repeats: true, kingMoves: 15, letters: true, endings: EIGHT_ENDINGS
    },
    russian: {
      size: 8, first: WHITE, flying: true, manBack: true, straight: false, most: null, crownInJump: true,
      kingRest: 0, repeats: true, kingMoves: 15, letters: true, endings: EIGHT_ENDINGS
    },
    // The official Frisian rules have no draw for repeating or for many king moves. We added 25 king moves,
    // because against the computer there is nobody to agree on a draw with.
    frisian: {
      size: 10, first: WHITE, flying: true, manBack: true, straight: true, most: 'value', crownInJump: false,
      kingRest: 3, repeats: false, kingMoves: 25, letters: false,
      endings: [
        { few: oneKing, many: oneKing, moves: 2 },
        { few: oneKing, many: side => side.kings === 2 && side.men === 0, moves: 7 }
      ]
    }
  };

  // What you play for, with any of the rules above
  const GOALS = ['normal', 'giveaway', 'firstKing'];

  /* ---------- The board ----------
     Inside this file the board is one long list with a border of two squares around it. A piece at the
     edge that looks further finds OUTSIDE, so we never have to check for the edge ourselves.
     A place in this list is called a cell. In the list, one step down is `width` further. */

  const OUTSIDE = 9, TAKEN = 8;                    // TAKEN: jumped over, but still on the board until the move ends

  function makeBoard(size) {
    const width = size + 4;
    const cells = [0], numbers = new Uint8Array(width * width), rows = new Int8Array(width * width).fill(-1), cols = new Int8Array(width * width).fill(-1);
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const cell = (row + 2) * width + col + 2;
        rows[cell] = row;
        cols[cell] = col;
        if ((row + col) % 2 === 0) continue;       // a light square
        numbers[cell] = cells.length;
        cells.push(cell);
      }
    }
    // Forwards for white first, so that a man looks at the first two of white's or of black's list
    const up = [-width - 1, -width + 1], down = [width - 1, width + 1];
    return {
      size, width, cells, numbers, rows, cols, last: cells.length - 1,
      forward: [up, down], diagonal: [...up, ...down], all: [...up, ...down, -2, 2, -2 * width, 2 * width],
      lastRow: [0, size - 1]                       // where white and black get a king
    };
  }
  const BOARDS = { 8: makeBoard(8), 10: makeBoard(10) };

  /* ---------- Codes for positions ----------
     Every piece on every cell has a random number. Together they give the position a code, which makes
     it quick to see whether we had the same position before ("Zobrist hashing"). Two codes of 32 bits,
     because with one, two different positions would now and then get the same code. */

  let seed = 1560;
  function randomNumber() {                        // always the same series of numbers
    seed = (seed + 0x6D2B79F5) | 0;
    let number = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    number = (number + Math.imul(number ^ (number >>> 7), 61 | number)) ^ number;
    return number ^ (number >>> 14);
  }
  const makeCodes = () => Array.from({ length: 11 }, () => Int32Array.from({ length: 196 }, randomNumber));
  const CODES_A = makeCodes(), CODES_B = makeCodes();   // CODES_A[piece + 2][cell], and [5 + ...] for resting kings
  const TURN_A = randomNumber(), TURN_B = randomNumber();

  function flipCode(position, list, cell) {
    position.codeA ^= CODES_A[list][cell];
    position.codeB ^= CODES_B[list][cell];
  }

  /* ---------- Positions ---------- */

  // Makes a position. Without `text` it is the start of the game.
  // Text is the usual notation, "W:W31,K40:B2,3": white to move, white has a man on 31 and a king on 40.
  function readPosition(name = 'international', goal = 'normal', text = null) {
    const rule = RULES[name], place = BOARDS[rule.size];
    const position = {
      rule, goal, place, turn: rule.first,
      board: new Int8Array(place.width * place.width).fill(OUTSIDE),
      men: [0, 0], kings: [0, 0],                  // how many, for white and black
      quiet: 0,                                    // turns since the last capture or move of a man
      still: 0,                                    // turns since the last capture or new king
      runCell: [0, 0], runCount: [0, 0],           // for kingRest: the last king and how often it moved in a row
      codeA: 0, codeB: 0,
      past: []                                     // everything takeBack() needs
    };
    const put = (number, piece) => {
      position.board[place.cells[number]] = piece;
      if (!piece) return;
      position[Math.abs(piece) === KING ? 'kings' : 'men'][listOf(Math.sign(piece))]++;
      flipCode(position, piece + 2, place.cells[number]);
    };
    for (let number = 1; number <= place.last; number++) put(number, 0);
    if (text) {
      const [turn, ...sides] = text.split(':');
      position.turn = turn === 'W' ? WHITE : BLACK;
      for (const side of sides) {
        const color = side[0] === 'W' ? WHITE : BLACK;
        for (const item of side.slice(1).split(',').filter(Boolean)) put(Number(item.replace('K', '')), (item[0] === 'K' ? KING : MAN) * color);
      }
    } else {
      const each = rule.size / 2 * (rule.size / 2 - 1);    // two empty rows in the middle
      for (let number = 1; number <= each; number++) {
        put(number, BLACK * MAN);
        put(place.last + 1 - number, WHITE * MAN);
      }
    }
    return position;
  }

  /* ---------- Which moves are possible? ----------
     A move is an object:
       from, to:  cells
       captured:  the cells of the pieces it takes, empty for a normal step
       path:      for a capture, every cell where the piece lands, up to and including `to`
       crowns:    true when a man becomes a king */

  const NOTHING = [];

  // `everyPath`: a king can often take the same pieces along different paths. That is one and the same move.
  // The screen wants to know all paths, to follow the player's taps. The computer does not.
  function legalMoves(position, everyPath = false) {
    const captures = findCaptures(position, everyPath);
    return captures.length ? captures : findSteps(position);     // when you can capture, you must
  }

  function findSteps(position) {
    const { board, turn, place, rule } = position, own = listOf(turn), moves = [];
    const { cells, rows } = place, lastRow = place.lastRow[own];
    // A king that has to rest first. Not when a player has only kings.
    const resting = rule.kingRest && position.men[own] && position.runCount[own] >= rule.kingRest ? position.runCell[own] : 0;
    for (let number = 1; number < cells.length; number++) {
      const from = cells[number], kind = board[from] * turn;
      if (kind === MAN) {
        for (const step of place.forward[own]) {
          const to = from + step;
          if (board[to] === 0) moves.push({ from, to, captured: NOTHING, path: NOTHING, crowns: rows[to] === lastRow });
        }
      } else if (kind === KING && from !== resting) {
        for (const step of place.diagonal) {
          for (let to = from + step; board[to] === 0; to += step) {
            moves.push({ from, to, captured: NOTHING, path: NOTHING, crowns: false });
            if (!rule.flying) break;
          }
        }
      }
    }
    return moves;
  }

  function findCaptures(position, everyPath) {
    const { board, turn, place, rule } = position, own = listOf(turn);
    const { cells, rows } = place, lastRow = place.lastRow[own];
    const manSteps = rule.straight ? place.all : rule.manBack ? place.diagonal : place.forward[own];
    const kingSteps = rule.straight ? place.all : place.diagonal;
    let moves = [], best = 0;
    const captured = [], path = [];
    let from = 0, startsAsMan = false;

    // The cell of the piece that a jump in this direction would take, or 0
    function victimOf(cell, step, isKing) {
      let next = cell + step;
      if (isKing && rule.flying) while (board[next] === 0) next += step;
      const kind = board[next] * -turn;
      return (kind === MAN || kind === KING) && board[next + step] === 0 ? next : 0;
    }

    // Tries all ways to go on capturing from this cell. Returns false when there are none.
    function goOn(cell, isKing, value) {
      let found = false;
      for (const step of isKing ? kingSteps : manSteps) {
        const victim = victimOf(cell, step, isKing);
        if (!victim) continue;
        found = true;
        const piece = board[victim];
        const newValue = value + (rule.most === 'value' && Math.abs(piece) === KING ? 199 : 100);
        board[victim] = TAKEN;
        captured.push(victim);
        // A flying king can choose where it lands, but it must land where it can go on, if there is such a place
        const landings = [], ends = [];
        for (let to = victim + step; board[to] === 0; to += step) {
          landings.push(to);
          if (!isKing || !rule.flying) break;
        }
        for (const to of landings) {
          const becomesKing = !isKing && rows[to] === lastRow;
          path.push(to);
          if (!goOn(to, isKing || (becomesKing && rule.crownInJump), newValue)) ends.push(to);
          path.pop();
        }
        if (ends.length === landings.length) {
          for (const to of ends) {
            path.push(to);
            keep(to, startsAsMan && (rows[to] === lastRow || (isKing && rule.crownInJump)), newValue);
            path.pop();
          }
        }
        captured.pop();
        board[victim] = piece;
      }
      return found;
    }

    // Adds a finished capture to the list, unless there is a better one
    function keep(to, crowns, value) {
      if (rule.most) {
        const worth = value * 2 + (rule.most === 'value' && !startsAsMan ? 1 : 0);   // equal? Then the king goes first
        if (worth < best) return;
        if (worth > best) { best = worth; moves = []; }
      }
      const move = { from, to, captured: captured.slice(), path: path.slice(), crowns };
      if (!everyPath && captured.length > 1 && moves.some(other => isSameMove(other, move))) return;
      moves.push(move);
    }

    for (let number = 1; number < cells.length; number++) {
      const cell = cells[number], piece = board[cell], kind = piece * turn;
      if (kind !== MAN && kind !== KING) continue;
      from = cell;
      startsAsMan = kind === MAN;
      board[cell] = 0;                             // the piece may pass its own first square again
      goOn(cell, !startsAsMan, 0);
      board[cell] = piece;
    }
    return moves;
  }

  // The same piece, the same last square and the same captured pieces, perhaps in another order
  const isSameMove = (one, two) => one.from === two.from && one.to === two.to &&
    one.captured.length === two.captured.length && one.captured.every(cell => two.captured.includes(cell));

  /* ---------- Making a move ---------- */

  function makeMove(position, move) {
    const { board, turn, men, kings, rule, runCell, runCount } = position, { from, to, captured, crowns } = move;
    const own = listOf(turn), other = 1 - own, piece = board[from], after = crowns ? KING * turn : piece;
    position.past.push({
      move, piece, pieces: captured.length ? captured.map(cell => board[cell]) : NOTHING,
      quiet: position.quiet, still: position.still, codeA: position.codeA, codeB: position.codeB,
      runCell: runCell[own], runCount: runCount[own]
    });

    board[from] = 0;
    flipCode(position, piece + 2, from);
    for (const cell of captured) {
      const taken = board[cell];
      (taken * taken === 1 ? men : kings)[other]--;
      board[cell] = 0;
      flipCode(position, taken + 2, cell);
    }
    board[to] = after;
    flipCode(position, after + 2, to);
    if (crowns) { men[own]--; kings[own]++; }

    if (rule.kingRest) {
      // The code must also know which king has moved how often, because that decides what is allowed
      if (runCount[own]) flipCode(position, 4 + own * 3 + runCount[own], runCell[own]);
      const isKingStep = piece * turn === KING && !captured.length;
      runCount[own] = !isKingStep ? 0 : runCell[own] === from && runCount[own] ? Math.min(runCount[own] + 1, rule.kingRest) : 1;
      runCell[own] = to;
      if (runCount[own]) flipCode(position, 4 + own * 3 + runCount[own], to);
    }

    position.quiet = captured.length || piece * turn === MAN ? 0 : position.quiet + 1;
    position.still = captured.length || crowns ? 0 : position.still + 1;
    position.turn = -turn;
    position.codeA ^= TURN_A;
    position.codeB ^= TURN_B;
  }

  function takeBack(position) {
    const { move, piece, pieces, ...before } = position.past.pop();
    const { board, men, kings } = position, turn = -position.turn, own = listOf(turn), other = 1 - own;
    board[move.to] = 0;
    board[move.from] = piece;
    move.captured.forEach((cell, i) => {
      board[cell] = pieces[i];
      (pieces[i] * pieces[i] === 1 ? men : kings)[other]++;
    });
    if (move.crowns) { men[own]++; kings[own]--; }
    position.turn = turn;
    position.quiet = before.quiet;
    position.still = before.still;
    position.codeA = before.codeA;
    position.codeB = before.codeB;
    position.runCell[own] = before.runCell;
    position.runCount[own] = before.runCount;
  }

  /* ---------- Is the game over? ---------- */

  // How often did we have this position before? Before a capture or a move of a man it was always different.
  function countRepeats({ past, quiet, codeA, codeB }) {
    let count = 0;
    for (let back = 2; back <= quiet; back += 2) {
      const before = past[past.length - back];
      if (before?.codeA === codeA && before.codeB === codeB) count++;
    }
    return count;
  }

  // A draw because of the number of moves: 'kingMoves', 'ending' or null.
  function findSlowDraw({ rule, goal, quiet, still, men, kings }) {
    if (quiet >= rule.kingMoves * 2) return 'kingMoves';
    if (goal !== 'normal' || still < 4) return null;       // in Giveaway a small ending can still be won
    const white = { men: men[0], kings: kings[0] }, black = { men: men[1], kings: kings[1] };
    const fits = rule.endings.some(({ few, many, moves }) => still >= moves * 2 &&
      ((few(white) && many(black, white)) || (few(black) && many(white, black))));
    return fits ? 'ending' : null;
  }

  // Did the last move end the game, because it made the first king?
  const hasFirstKing = ({ goal, past }) => goal === 'firstKing' && past.length > 0 && past.at(-1).move.crowns;

  // Returns null while the game goes on, otherwise { winner, reason }. A winner of 0 is a draw.
  function findEnd(position) {
    const { turn, goal, rule, men, kings } = position, own = listOf(turn);
    if (hasFirstKing(position)) return { winner: -turn, reason: 'firstKing' };
    if (!legalMoves(position).length) {
      // Whoever cannot move has lost, or has won when the goal is to lose everything
      return { winner: goal === 'giveaway' ? turn : -turn, reason: men[own] + kings[own] ? 'noMoves' : 'noPieces' };
    }
    if (rule.repeats && countRepeats(position) >= 2) return { winner: 0, reason: 'repeat' };
    const reason = findSlowDraw(position);
    return reason && { winner: 0, reason };
  }

  /* ---------- Moves as text ----------
     A step is "32-28". A capture has every square where the piece lands: "26x17x8". */

  function moveToText({ place }, { from, to, captured, path }) {
    const numbers = [from, ...(captured.length ? path : [to])].map(cell => place.numbers[cell]);
    return numbers.join(captured.length ? 'x' : '-');
  }

  // Returns the move that belongs to a text, or undefined if it is not allowed
  const textToMove = (position, text) => legalMoves(position, true).find(move => moveToText(position, move) === text);

  // The name of a square for people: 32, or c3 in the countries that use letters
  function squareName({ rule, place }, cell) {
    return rule.letters ? 'abcdefgh'[place.cols[cell]] + (rule.size - place.rows[cell]) : String(place.numbers[cell]);
  }

  // A move for people, short: only the first and last square
  const describeMove = (position, { from, to, captured }) =>
    squareName(position, from) + (captured.length ? '×' : '-') + squareName(position, to);

  return {
    MAN, KING, WHITE, BLACK, RULES, GOALS, listOf, readPosition, legalMoves, isSameMove, makeMove, takeBack,
    countRepeats, findSlowDraw, hasFirstKing, findEnd, moveToText, textToMove, squareName, describeMove
  };
}

const rules = makeRules();

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { rules, makeRules };
