/*
  Nine Men's Morris, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules, and those of all variants.

  The board is a list of points. Each point has a name like on a chessboard: "a1" is at the bottom left.
  A move is a short text:
    d2         put a new piece on d2
    d2-d3      move a piece from d2 to d3
    d2-d3xa1   the same, and take the piece on a1 because you made a mill (three in a row)

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  const EMPTY = -1;        // otherwise a point holds the number of the player, 0 or 1

  /* ---------- The boards ----------
     Squares inside each other, with lines through the middle of the sides. `rings` lists the squares by their
     distance to the centre: [3, 2, 1] is the big board. `slanted` also draws lines through the corners.
     centreLater: the very first piece may not go to the centre, because then the first player could always win. */

  const VARIANTS = {
    classic:  { rings: [3, 2, 1], pieces: 9, flying: true },
    noFlying: { rings: [3, 2, 1], pieces: 9 },
    lasker:   { rings: [3, 2, 1], pieces: 10, flying: true, moveEarly: true },   // move or place, as you like
    twelve:   { rings: [3, 2, 1], pieces: 12, flying: true, slanted: true },
    six:      { rings: [2, 1], pieces: 6 },
    three:    { rings: [1], pieces: 3, middle: true, slanted: true, firstMillWins: true, centreLater: true }
  };

  const boards = {};       // every board is worked out once

  function boardOf(mode) {
    if (boards[mode]) return boards[mode];
    const { rings, slanted, middle } = VARIANTS[mode], size = rings[0];
    const places = [];     // [x, y] from the centre
    for (const far of rings) {
      for (const y of [-1, 0, 1]) for (const x of [-1, 0, 1]) if (x || y) places.push([x * far, y * far]);
    }
    if (middle) places.push([0, 0]);
    const at = (x, y) => places.findIndex(place => place[0] === x && place[1] === y);
    const names = places.map(([x, y]) => 'abcdefg'[x + size] + (y + size + 1));

    // Three in a row, always in the order in which they are connected
    const lines = [];
    for (const far of rings) {
      for (const side of [-far, far]) {
        lines.push([at(-far, side), at(0, side), at(far, side)], [at(side, -far), at(side, 0), at(side, far)]);
      }
    }
    if (middle) {
      lines.push([at(-1, 0), at(0, 0), at(1, 0)], [at(0, -1), at(0, 0), at(0, 1)]);
      lines.push([at(-1, -1), at(0, 0), at(1, 1)], [at(-1, 1), at(0, 0), at(1, -1)]);
    } else if (rings.length === 3) {
      const ways = [[1, 0], [-1, 0], [0, 1], [0, -1], ...(slanted ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [])];
      for (const [x, y] of ways) lines.push([at(3 * x, 3 * y), at(2 * x, 2 * y), at(x, y)]);
    }
    const links = lines.flatMap(([a, b, c]) => [[a, b], [b, c]]);
    if (rings.length === 2) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) links.push([at(2 * x, 2 * y), at(x, y)]);

    const neighbours = places.map((_, point) => links.filter(link => link.includes(point)).map(([a, b]) => (a === point ? b : a)));
    const linesOf = places.map((_, point) => lines.filter(line => line.includes(point)).map(line => line.filter(other => other !== point)));
    return boards[mode] = { mode, size, places, names, lines, links, neighbours, linesOf, ...VARIANTS[mode] };
  }

  /* ---------- A round ----------
     points:  what is on every point
     hand:    how many pieces each player still has to place
     turns:   how many moves were made
     quiet:   moves since the last piece was placed or taken
     seen:    the situations since then as text, because three times the same is a draw */

  function newRound({ mode, starter }) {
    const { places, pieces } = boardOf(mode);
    return { mode, points: places.map(() => EMPTY), hand: [pieces, pieces], turn: starter, turns: 0, quiet: 0, seen: [], last: null, over: null };
  }

  const countOf = ({ points }, player) => points.reduce((sum, piece) => sum + (piece === player), 0);

  // Would a piece of this player on this point be part of a mill? `from` is the point it comes from.
  function makesMill({ linesOf }, points, point, player, from = -1) {
    return linesOf[point].some(([a, b]) => points[a] === player && points[b] === player && a !== from && b !== from);
  }

  // The pieces you may take after a mill: not from a mill, unless there are no others.
  function takeable(board, points, other) {
    const all = [];
    points.forEach((piece, point) => { if (piece === other) all.push(point); });
    const loose = all.filter(point => !makesMill(board, points, point, other));
    return loose.length ? loose : all;
  }

  const mayFly = (table, player, count = countOf(table, player)) => Boolean(boardOf(table.mode).flying) && !table.hand[player] && count === 3;

  // All moves as numbers: { from, to, take }. from is -1 for a new piece, take is -1 when nothing is taken.
  function listMoves(table, player = table.turn) {
    const board = boardOf(table.mode), { points, hand } = table, moves = [];
    // The pieces to take do not depend on the move: only the other player's pieces matter
    let victims = null;
    const add = (from, to) => {
      if (board.firstMillWins || !makesMill(board, points, to, player, from)) return moves.push({ from, to, take: -1 });
      victims ??= takeable(board, points, 1 - player);
      if (!victims.length) return moves.push({ from, to, take: -1 });
      for (const take of victims) moves.push({ from, to, take });
    };
    if (hand[player]) {
      const isFirst = board.centreLater && hand[0] + hand[1] === 2 * board.pieces;
      points.forEach((piece, to) => { if (piece === EMPTY && !(isFirst && board.names[to] === 'b2')) add(-1, to); });
    }
    if (!hand[player] || board.moveEarly) {
      const flies = mayFly(table, player);
      points.forEach((piece, from) => {
        if (piece !== player) return;
        if (flies) points.forEach((target, to) => { if (target === EMPTY) add(from, to); });
        else for (const to of board.neighbours[from]) if (points[to] === EMPTY) add(from, to);
      });
    }
    return moves;
  }

  const moveToText = (mode, { from, to, take }) => {
    const { names } = boardOf(mode);
    return (from < 0 ? '' : names[from] + '-') + names[to] + (take < 0 ? '' : 'x' + names[take]);
  };
  function textToMove(mode, text) {
    const { names } = boardOf(mode), [way, take] = text.split('x'), [from, to] = way.includes('-') ? way.split('-') : [null, way];
    return { from: names.indexOf(from), to: names.indexOf(to), take: names.indexOf(take) };
  }

  const allowedMoves = table => listMoves(table).map(move => moveToText(table.mode, move));

  function play(table, text) {
    const board = boardOf(table.mode), move = textToMove(table.mode, text), { points, hand, turn } = table, other = 1 - turn;
    if (move.from < 0) hand[turn]--; else points[move.from] = EMPTY;
    points[move.to] = turn;
    if (move.take >= 0) points[move.take] = EMPTY;
    table.last = move;
    table.turns++;
    table.turn = other;

    const isFinal = move.from < 0 || move.take >= 0;       // something that can never be turned back
    table.quiet = isFinal ? 0 : table.quiet + 1;
    if (isFinal) table.seen = [];
    const situation = points.map(piece => piece + 1).join('') + other;
    table.seen.push(situation);

    const end = (winner, reason) => { table.over = { winner, reason }; };
    if (board.firstMillWins && makesMill(board, points, move.to, turn)) end(turn, 'mill');
    else if (!board.firstMillWins && countOf(table, other) + hand[other] < 3) end(turn, 'few');
    else if (!points.includes(EMPTY) && !hand[0] && !hand[1]) end(-1, 'full');
    else if (!listMoves(table).length) end(turn, 'stuck');
    else if (table.seen.filter(old => old === situation).length >= 3) end(-1, 'repeated');
    else if (table.quiet >= 100) end(-1, 'quiet');         // fifty moves each without anything happening
  }

  return { EMPTY, VARIANTS, boardOf, newRound, allowedMoves, play, listMoves, moveToText, textToMove, countOf, makesMill, mayFly };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
