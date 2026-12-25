/*
  Ludo, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules, and those of all variants.

  Every piece has a number that says how far it is: -1 is still at home, 0 is the first square of the round,
  and so on, up to the finish. All players count from their own first square.
  There are four seats around the board, clockwise from the bottom left. Two players sit opposite each other.
  A move is one of these:
    roll       throw the die
    0 to 3     move that piece
    pass       nothing can move, or three sixes in a row

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // round:   squares all the way round
  // last:    where a piece enters its own lane
  // finish:  where a piece is home. On the European board that is not one place but four, one for each piece
  // safe:    squares where nobody is sent home, counted from the first square of each player
  const WIDE = { round: 52, last: 50, finish: 56, pieces: 4, leaveWith: [6], safe: [0, 8], blocks: true };
  const VARIANTS = {
    classic:  WIDE,
    quick:    { ...WIDE, pieces: 2, leaveWith: [1, 6], startsOut: true },
    hunt:     { ...WIDE, safe: [], blocks: false, hitThrowsAgain: true },
    peaceful: { ...WIDE, peaceful: true },
    partners: { ...WIDE, partners: true },
    european: { round: 40, last: 39, finish: 40, pieces: 4, leaveWith: [6], safe: [], european: true }
  };

  /* ---------- A round ----------
     seats:   the seat of every player, 0 to 3
     tokens:  for every player how far each piece is
     die:     what was thrown and still has to be used, or null
     shown:   the last throw, which stays visible
     sixes:   how many sixes in a row
     tries:   on the European board you may throw three times when all your pieces are at home
     places:  who has all pieces home, in that order
     playOn:  the extra rule: the others go on for second place and further
     hits, throws, sixCount: for the statistics, per player */

  function newRound({ mode, players, starter, extra }) {
    const { pieces, startsOut } = VARIANTS[mode], list = value => Array(players).fill(value);
    return {
      mode, seats: players === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, players),
      tokens: list().map(() => Array.from({ length: pieces }, (_, i) => (startsOut && !i ? 0 : -1))),
      die: null, shown: null, sixes: 0, tries: 0, turn: starter, places: [], playOn: Boolean(extra?.playOn),
      hits: list(0), throws: list(0), sixCount: list(0), last: null, over: null
    };
  }

  /* ---------- Where is everybody? ---------- */

  const isHome = (mode, far) => far >= VARIANTS[mode].finish;
  const isDone = ({ mode, tokens }, player) => tokens[player].every(far => isHome(mode, far));
  const areTogether = ({ mode }, one, other) => one === other || Boolean(VARIANTS[mode].partners) && (one + other) % 2 === 0;

  // Whose pieces does the player move? With partners: those of the partner, once your own are home.
  const moverOf = (table, player = table.turn) => (VARIANTS[table.mode].partners && isDone(table, player) ? (player + 2) % 4 : player);

  // The square on the round, the same number for everybody, or -1 for a piece at home or in its lane
  function squareOf({ mode, seats }, player, far) {
    const { round, last } = VARIANTS[mode];
    return far < 0 || far > last ? -1 : (seats[player] * round / 4 + far) % round;
  }
  const isSafe = (mode, square) => VARIANTS[mode].safe.includes(square % (VARIANTS[mode].round / 4));

  // The pieces of others on a square, as [player, piece]
  function othersOn(table, player, square) {
    const found = [];
    if (square < 0) return found;
    table.tokens.forEach((list, other) => {
      if (!areTogether(table, player, other)) list.forEach((far, piece) => { if (squareOf(table, other, far) === square) found.push([other, piece]); });
    });
    return found;
  }

  /* ---------- Moves ---------- */

  // Where does a piece go with this throw? null when it cannot move.
  function goalOf(table, player, far, die) {
    const { mode, tokens } = table, { finish, leaveWith, blocks, european, peaceful, pieces } = VARIANTS[mode];
    if (far < 0 && !leaveWith.includes(die)) return null;
    const to = far < 0 ? 0 : far + die, furthest = european ? finish + pieces - 1 : finish;
    if (to > furthest || (far === finish && !european)) return null;
    if (european && tokens[player].includes(to)) return null;          // there is room for only one
    if (blocks && !peaceful) {
      // Two pieces of one colour together cannot be sent home, except on a safe square, where everybody fits
      const square = squareOf(table, player, to), others = othersOn(table, player, square);
      if (!isSafe(mode, square) && others.some(([other], i) => others.some(([same], j) => i !== j && same === other))) return null;
    }
    return to;
  }

  // The pieces that can move, as numbers. Pieces on the same place are the same choice, so only the first one counts.
  function listMoves(table) {
    const { mode, die } = table, player = moverOf(table), own = table.tokens[player], { european } = VARIANTS[mode];
    const moves = own.map((_, piece) => piece).filter(piece => own.indexOf(own[piece]) === piece && goalOf(table, player, own[piece], die) !== null);
    if (european && own.includes(-1)) {
      // With a six a new piece must come out. After that its first square must be made free again.
      const leaves = moves.filter(piece => own[piece] < 0), first = moves.filter(piece => own[piece] === 0);
      if (leaves.length) return leaves;
      if (first.length) return first;
    }
    return moves;
  }

  const isThirdSix = ({ mode, sixes }) => sixes >= 3 && !VARIANTS[mode].european;

  function allowedMoves(table) {
    if (table.die === null) return ['roll'];
    const moves = isThirdSix(table) ? [] : listMoves(table);
    return moves.length ? moves.map(String) : ['pass'];
  }

  function play(table, move, random) {
    const { mode, turn } = table;
    if (move === 'roll') {
      table.die = table.shown = 1 + Math.floor(random() * 6);
      table.throws[turn]++;
      table.last = { player: turn, move };
      if (table.die === 6) { table.sixes++; table.sixCount[turn]++; }
      return;
    }
    let again = table.die === 6 && !isThirdSix(table);
    if (move === 'pass') {
      table.last = { player: turn, move };
      // Three tries on the European board when no piece is on the round
      const { european, finish } = VARIANTS[mode], own = table.tokens[turn];
      const waits = european && own.includes(-1) && own.every(far => far < 0 || far >= finish);
      if (waits && !again && ++table.tries < 3) again = true;
    } else {
      const player = moverOf(table), piece = Number(move), from = table.tokens[player][piece], to = goalOf(table, player, from, table.die);
      table.tokens[player][piece] = to;
      const hit = hitsAt(table, player, to);
      for (const [other, victim] of hit) table.tokens[other][victim] = -1;
      table.hits[turn] += hit.length;
      table.tries = 3;                                     // the extra tries are only for who has nothing to move
      if (hit.length && VARIANTS[mode].hitThrowsAgain) again = true;
      table.last = { player, move, piece, from, to, hit };
      if (isDone(table, turn) && isDone(table, moverOf(table))) {
        finish(table);
        again = false;
      }
    }
    table.die = null;
    if (table.over || again) return;
    do table.turn = (table.turn + 1) % table.tokens.length; while (table.places?.includes(table.turn));
    table.sixes = table.tries = 0;
  }

  // The player whose turn it is has everything home. Is the round over, or do the others play on?
  function finish(table) {
    const { turn, tokens, playOn } = table, places = table.places ??= [];      // older saved games have no places
    places.push(turn);
    if (playOn && places.length < tokens.length - 1) return;
    if (playOn) places.push(tokens.findIndex((_, player) => !places.includes(player)));
    table.over = { winner: places[0], reason: 'home' };
  }

  // Which pieces go back home when a piece of this player lands here?
  function hitsAt(table, player, to) {
    const square = squareOf(table, player, to);
    return VARIANTS[table.mode].peaceful || square < 0 || isSafe(table.mode, square) ? [] : othersOn(table, player, square);
  }

  return { VARIANTS, newRound, allowedMoves, play, areTogether, moverOf, squareOf, isSafe, isHome, goalOf, hitsAt, isDone };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
