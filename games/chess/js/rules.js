/*
  1560 Games Chess, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of chess, and nothing else. Which moves are allowed, what does
  a move change, is a king in check, is the game over?

  How things are written down here:
  - The board is a list of 64 squares, read like a page: 0 is a8 (top left), 7 is h8, 63 is h1.
  - White pieces are 1 to 6, black pieces are -1 to -6, and 0 is an empty square.
  - A side is 1 for white and -1 for black, so `piece * side > 0` means "a piece of that side".
  - A move is one number that holds three things: from, to and the piece a pawn becomes.
    One number is much faster than an object, and the computer looks at millions of moves.

  Everything is inside one function, because computer.js also needs a copy of these rules
  in a background worker (see there).
*/

function makeRules() {
  const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6;
  const WHITE = 1, BLACK = -1;
  const LETTERS = ' pnbrqk';                       // the place of a letter is the number of the piece

  const rowOf = square => square >> 3;             // the same as Math.floor(square / 8), but faster
  const colOf = square => square & 7;              // the same as square % 8
  const listOf = side => (side === WHITE ? 0 : 1); // where a side stands in a list of two

  /* ---------- Where pieces can go on an empty board ----------
     Worked out once, so that later we only have to look it up. */

  const ALL = Array.from({ length: 64 }, (_, square) => square);

  // The squares you pass when you keep going in one direction
  function walk(from, down, right, furthest = 7) {
    const squares = [];
    for (let step = 1; step <= furthest; step++) {
      const row = rowOf(from) + down * step, col = colOf(from) + right * step;
      if (row < 0 || row > 7 || col < 0 || col > 7) break;
      squares.push(row * 8 + col);
    }
    return squares;
  }
  const STRAIGHT = [[-1, 0], [1, 0], [0, -1], [0, 1]], DIAGONAL = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const JUMPS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];

  const ROOK_LINES = ALL.map(from => STRAIGHT.map(([down, right]) => walk(from, down, right)));
  const BISHOP_LINES = ALL.map(from => DIAGONAL.map(([down, right]) => walk(from, down, right)));
  const QUEEN_LINES = ALL.map(from => [...ROOK_LINES[from], ...BISHOP_LINES[from]]);
  const KNIGHT_STEPS = ALL.map(from => JUMPS.flatMap(([down, right]) => walk(from, down, right, 1)));
  const KING_STEPS = ALL.map(from => [...STRAIGHT, ...DIAGONAL].flatMap(([down, right]) => walk(from, down, right, 1)));
  const LINES = [, , , BISHOP_LINES, ROOK_LINES, QUEEN_LINES];      // LINES[BISHOP] and so on
  // The squares a pawn can capture on: PAWN_HITS[0] for white, PAWN_HITS[1] for black
  const PAWN_HITS = [-1, 1].map(down => ALL.map(from => [...walk(from, down, -1, 1), ...walk(from, down, 1, 1)]));

  /* ---------- Moves as numbers ---------- */

  // A number is a row of bits. We use bits 0-5 for "from", 6-11 for "to" and 12-14 for "becomes".
  const makeMoveNumber = (from, to, becomes = 0) => from | (to << 6) | (becomes << 12);
  const fromOf = move => move & 63;
  const toOf = move => (move >> 6) & 63;
  const becomesOf = move => move >> 12;

  const squareName = square => 'abcdefgh'[colOf(square)] + (8 - rowOf(square));
  const squareNumber = name => (8 - Number(name[1])) * 8 + 'abcdefgh'.indexOf(name[0]);

  // Moves as text, such as "e2e4" or "a7a8q". Saved games use this. Chess programs and
  // Lichess use the same way of writing (it is called UCI).
  const moveToText = move => squareName(fromOf(move)) + squareName(toOf(move)) + (becomesOf(move) ? LETTERS[becomesOf(move)] : '');
  // Returns the allowed move with this text, or undefined
  const textToMove = (position, text) => legalMoves(position).find(move => moveToText(move) === text);

  /* ---------- A position ----------
     board:    the 64 squares
     turn:     the side to move
     castling: which castlings are still possible: 1 white short, 2 white long, 4 black short, 8 black long
     passant:  the square behind a pawn that just moved two squares, or -1
     quiet:    moves since the last capture or pawn move, counted for each side (100 = 50 moves each)
     kings:    where the white and the black king are
     codeA/B:  two numbers that are (almost certainly) different for every position, to recognise it later
     past:     what is needed to take moves back
     losing:   true in antichess: you must capture when you can, the king is a piece like the others,
               and whoever has no pieces or no moves left wins */

  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  // Reads a position from FEN, the usual way to write a position on one line.
  function readPosition(fen = START, losing = false) {
    const [rows, turn, castling, passant, quiet = 0] = fen.split(' ');
    const position = {
      board: new Int8Array(64), turn: turn === 'b' ? BLACK : WHITE,
      castling: [...'KQkq'].reduce((sum, letter, i) => sum + (castling.includes(letter) ? 1 << i : 0), 0),
      passant: passant === '-' ? -1 : squareNumber(passant),
      quiet: Number(quiet), kings: [0, 0], codeA: 0, codeB: 0, past: [], losing
    };
    let square = 0;
    for (const letter of rows.replaceAll('/', '')) {
      if (letter >= '1' && letter <= '8') { square += Number(letter); continue; }
      const piece = LETTERS.indexOf(letter.toLowerCase()) * (letter === letter.toLowerCase() ? BLACK : WHITE);
      if (Math.abs(piece) === KING) position.kings[listOf(piece > 0 ? WHITE : BLACK)] = square;
      put(position, square++, piece);
    }
    if (position.passant >= 0) mix(position, FOR_PASSANT + position.passant);
    mix(position, FOR_CASTLING + position.castling);
    return position;
  }

  // Random numbers for the codes: one for every piece on every square, castling right and so on.
  // They always come out the same, because the "dice" start from a fixed number.
  let dice = 20261223;
  function randomBits() {
    dice = (dice + 0x6D2B79F5) | 0;
    let bits = Math.imul(dice ^ (dice >>> 15), 1 | dice);
    bits = (bits + Math.imul(bits ^ (bits >>> 7), 61 | bits)) ^ bits;
    return bits ^ (bits >>> 14);
  }
  const bitsA = Int32Array.from({ length: 13 * 64 + 64 + 16 }, randomBits);
  const bitsB = Int32Array.from({ length: 13 * 64 + 64 + 16 }, randomBits);
  const FOR_PASSANT = 13 * 64, FOR_CASTLING = FOR_PASSANT + 64;
  // "Exclusive or" (^=) puts a number into the code. Doing it again takes it out.
  function mix(position, which) {
    position.codeA ^= bitsA[which];
    position.codeB ^= bitsB[which];
  }
  function switchTurn(position) {
    position.turn = -position.turn;
    position.codeA = ~position.codeA;
  }

  // Puts a piece on a square, or empties it with 0. Keeps the code right.
  function put(position, square, piece) {
    const old = position.board[square];
    if (old) mix(position, (old + 6) * 64 + square);
    if (piece) mix(position, (piece + 6) * 64 + square);
    position.board[square] = piece;
  }

  /* ---------- Is a square under attack? ---------- */

  function isAttacked(board, square, by) {
    for (const from of PAWN_HITS[listOf(-by)][square]) if (board[from] === PAWN * by) return true;
    for (const from of KNIGHT_STEPS[square]) if (board[from] === KNIGHT * by) return true;
    for (const from of KING_STEPS[square]) if (board[from] === KING * by) return true;
    // Look along each line until the first piece
    for (const line of ROOK_LINES[square]) for (const from of line) {
      const piece = board[from] * by;
      if (piece === ROOK || piece === QUEEN) return true;
      if (piece) break;
    }
    for (const line of BISHOP_LINES[square]) for (const from of line) {
      const piece = board[from] * by;
      if (piece === BISHOP || piece === QUEEN) return true;
      if (piece) break;
    }
    return false;
  }
  const isCheck = ({ board, kings, turn, losing }) => !losing && isAttacked(board, kings[listOf(turn)], -turn);

  /* ---------- Finding moves ---------- */

  // All moves by the way the pieces move. Some may leave the own king in check: legalMoves() removes those.
  // With `onlyCaptures` it gives captures and new queens, for the computer.
  function roughMoves(position, onlyCaptures = false) {
    const { board, turn } = position, moves = [];
    for (let from = 0; from < 64; from++) {
      const piece = board[from] * turn;
      if (piece <= 0) continue;
      if (piece === PAWN) {
        addPawnMoves(position, from, moves, onlyCaptures);
      } else if (piece === KNIGHT || piece === KING) {
        for (const to of (piece === KNIGHT ? KNIGHT_STEPS : KING_STEPS)[from]) {
          const target = board[to] * turn;
          if (target < 0 || (target === 0 && !onlyCaptures)) moves.push(makeMoveNumber(from, to));
        }
      } else {
        for (const line of LINES[piece][from]) for (const to of line) {
          const target = board[to] * turn;
          if (target < 0 || (target === 0 && !onlyCaptures)) moves.push(makeMoveNumber(from, to));
          if (target) break;                        // no piece can jump over another, except the knight
        }
      }
    }
    if (!onlyCaptures) addCastling(position, moves);
    return moves;
  }

  function addPawnMoves({ board, turn, passant, losing }, from, moves, onlyCaptures) {
    const ahead = from - 8 * turn;                  // up the board for white, down for black
    const lastRow = turn === WHITE ? 0 : 7, firstRow = turn === WHITE ? 6 : 1;
    const choices = onlyCaptures ? [QUEEN] : losing ? [QUEEN, ROOK, BISHOP, KNIGHT, KING] : [QUEEN, ROOK, BISHOP, KNIGHT];
    const add = to => {
      if (rowOf(to) !== lastRow) moves.push(makeMoveNumber(from, to));
      else for (const becomes of choices) moves.push(makeMoveNumber(from, to, becomes));
    };
    if (!board[ahead]) {
      if (!onlyCaptures || rowOf(ahead) === lastRow) add(ahead);
      if (!onlyCaptures && rowOf(from) === firstRow && !board[ahead - 8 * turn]) add(ahead - 8 * turn);
    }
    for (const to of PAWN_HITS[listOf(turn)][from]) if (board[to] * turn < 0 || to === passant) add(to);
  }

  // The king may not castle out of check or through an attacked square. (Ending in check is
  // not allowed either, but legalMoves() already takes care of that for every move.)
  function addCastling({ board, turn, castling }, moves) {
    const king = turn === WHITE ? 60 : 4;
    const short = castling & (turn === WHITE ? 1 : 4), long = castling & (turn === WHITE ? 2 : 8);
    if ((!short && !long) || isAttacked(board, king, -turn)) return;
    if (short && !board[king + 1] && !board[king + 2] && !isAttacked(board, king + 1, -turn)) {
      moves.push(makeMoveNumber(king, king + 2));
    }
    if (long && !board[king - 1] && !board[king - 2] && !board[king - 3] && !isAttacked(board, king - 1, -turn)) {
      moves.push(makeMoveNumber(king, king - 2));
    }
  }

  // Does this move keep the own king safe? We simply try it.
  function isSafe(position, move) {
    makeMove(position, move);
    const safe = !isAttacked(position.board, position.kings[listOf(-position.turn)], position.turn);
    takeBack(position);
    return safe;
  }
  function legalMoves(position) {
    const moves = roughMoves(position);
    if (!position.losing) return moves.filter(move => isSafe(position, move));
    const captures = moves.filter(move => isCapture(position, move));
    return captures.length ? captures : moves;
  }

  // Does this move take a piece? En passant it goes to an empty square.
  const isCapture = ({ board, turn, passant }, move) =>
    board[toOf(move)] !== 0 || (board[fromOf(move)] === PAWN * turn && toOf(move) === passant);

  /* ---------- Making a move and taking it back ---------- */

  // A move from or to one of these squares ends the right to castle there
  const CASTLING_LEFT = new Uint8Array(64).fill(15);
  Object.entries({ e1: 12, h1: 14, a1: 13, e8: 3, h8: 11, a8: 7 }).forEach(([name, left]) => { CASTLING_LEFT[squareNumber(name)] = left; });

  // Writes down everything a move cannot restore by itself
  function remember(position, move, captured) {
    const { castling, passant, quiet, codeA, codeB } = position;
    position.past.push({ move, captured, castling, passant, quiet, codeA, codeB });
  }

  function makeMove(position, move) {
    const { board, turn, passant } = position;
    const from = fromOf(move), to = toOf(move), piece = board[from], kind = piece * turn;
    remember(position, move, board[to]);

    position.quiet = kind === PAWN || board[to] ? 0 : position.quiet + 1;
    put(position, from, 0);
    put(position, to, becomesOf(move) * turn || piece);
    if (passant >= 0) mix(position, FOR_PASSANT + passant);
    position.passant = -1;

    if (kind === PAWN) {
      if (to === passant) put(position, to + 8 * turn, 0);          // en passant: the captured pawn stands behind
      const between = (from + to) / 2;
      // After two squares, remember the square in between, but only if a pawn could capture there
      if (Math.abs(to - from) === 16 && PAWN_HITS[listOf(turn)][between].some(square => board[square] === -piece)) {
        position.passant = between;
        mix(position, FOR_PASSANT + between);
      }
    }
    if (kind === KING) {
      position.kings[listOf(turn)] = to;
      if (Math.abs(to - from) === 2) moveRook(position, from, to);
    }
    const castling = position.castling & CASTLING_LEFT[from] & CASTLING_LEFT[to];
    if (castling !== position.castling) {
      mix(position, FOR_CASTLING + position.castling);
      mix(position, FOR_CASTLING + castling);
      position.castling = castling;
    }
    switchTurn(position);
  }

  // Castling: the rook jumps to the other side of the king
  function moveRook(position, kingFrom, kingTo) {
    const corner = kingTo > kingFrom ? kingFrom + 3 : kingFrom - 4;
    put(position, (kingFrom + kingTo) / 2, position.board[corner]);
    put(position, corner, 0);
  }

  function takeBack(position) {
    const { board, past } = position;
    const { move, captured, castling, passant, quiet, codeA, codeB } = past.pop();
    position.turn = -position.turn;
    if (move) {                                                     // 0 means that the turn was skipped
      const { turn } = position, from = fromOf(move), to = toOf(move);
      const piece = becomesOf(move) ? PAWN * turn : board[to], kind = piece * turn;
      board[from] = piece;
      board[to] = captured;
      if (kind === PAWN && to === passant) board[to + 8 * turn] = -piece;
      if (kind === KING) {
        position.kings[listOf(turn)] = from;
        if (Math.abs(to - from) === 2) {
          board[to > from ? from + 3 : from - 4] = board[(from + to) / 2];
          board[(from + to) / 2] = 0;
        }
      }
    }
    position.castling = castling;
    position.passant = passant;
    position.quiet = quiet;
    position.codeA = codeA;
    position.codeB = codeB;
  }

  // Skips a turn. Not allowed in chess, but useful for the computer when it thinks ahead.
  function skipTurn(position) {
    remember(position, 0, 0);
    if (position.passant >= 0) mix(position, FOR_PASSANT + position.passant);
    position.passant = -1;
    position.quiet = 0;
    switchTurn(position);
  }

  /* ---------- Is the game over? ---------- */

  // How often was this same position on the board before, with the same side to move?
  function countRepeats({ past, quiet, codeA, codeB }) {
    let count = 0;
    // After a capture or a pawn move an older position can never return, so stop looking there
    for (let back = 2; back <= quiet && back <= past.length; back += 2) {
      const old = past[past.length - back];
      if (old.codeA === codeA && old.codeB === codeB) count++;
    }
    return count;
  }

  // True when nobody has enough pieces left to ever give checkmate
  function tooFewPieces(board) {
    let knights = 0;
    const bishops = [0, 0];                                         // on light and on dark squares
    for (let square = 0; square < 64; square++) {
      const kind = Math.abs(board[square]);
      if (kind === PAWN || kind === ROOK || kind === QUEEN) return false;
      if (kind === KNIGHT) knights++;
      if (kind === BISHOP) bishops[(rowOf(square) + colOf(square)) % 2]++;
    }
    return knights + bishops[0] + bishops[1] <= 1 || (!knights && (!bishops[0] || !bishops[1]));
  }

  // Returns null while the game goes on. Otherwise { winner, reason }, with winner 0 for a draw.
  function findEnd(position) {
    if (!legalMoves(position).length) {
      if (position.losing) {
        const hasPieces = position.board.some(piece => piece * position.turn > 0);
        return { winner: position.turn, reason: hasPieces ? 'noMoves' : 'gaveAll' };
      }
      return isCheck(position) ? { winner: -position.turn, reason: 'checkmate' } : { winner: 0, reason: 'stalemate' };
    }
    if (!position.losing && tooFewPieces(position.board)) return { winner: 0, reason: 'pieces' };
    if (countRepeats(position) >= 2) return { winner: 0, reason: 'repeat' };
    if (position.quiet >= 100) return { winner: 0, reason: 'fifty' };
    return null;
  }

  // The short way to write a move, as in chess books: "Nf3", "exd5", "O-O", "Qh7#".
  // `letters` are the letters of the pieces, because every language has its own (" PNBRQK" in English).
  // Call this before the move is made.
  function describeMove(position, move, letters) {
    const { board, turn } = position, from = fromOf(move), to = toOf(move), kind = board[from] * turn;
    const captures = isCapture(position, move);
    let text;
    if (kind === KING && Math.abs(to - from) === 2) text = to > from ? 'O-O' : 'O-O-O';
    else if (kind === PAWN) {
      text = (captures ? squareName(from)[0] + 'x' : '') + squareName(to) + (becomesOf(move) ? '=' + letters[becomesOf(move)] : '');
    } else {
      // When another piece of the same kind can go there too, say which one it is: "Nbd2" or "R1e2"
      const others = legalMoves(position).map(other => (toOf(other) === to ? fromOf(other) : -1))
        .filter(square => square >= 0 && square !== from && board[square] === board[from]);
      let which = '';
      if (others.length) {
        const [col, row] = squareName(from);
        if (!others.some(square => colOf(square) === colOf(from))) which = col;
        else which = others.some(square => rowOf(square) === rowOf(from)) ? col + row : row;
      }
      text = letters[kind] + which + (captures ? 'x' : '') + squareName(to);
    }
    makeMove(position, move);
    if (isCheck(position)) text += legalMoves(position).length ? '+' : '#';
    takeBack(position);
    return text;
  }

  return {
    PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK,
    rowOf, colOf, listOf, fromOf, toOf, becomesOf, squareName, moveToText, textToMove,
    readPosition, roughMoves, legalMoves, isCapture, makeMove, takeBack, skipTurn,
    isAttacked, isCheck, countRepeats, tooFewPieces, findEnd, describeMove
  };
}

const rules = makeRules();

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules, rules };
