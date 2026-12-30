/*
  Conspirateurs, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules, and those of all variants.

  The board is a list of points, row by row from the top. Each point has a name like on a chessboard: "a1" is at the
  bottom left. A move is a short text:
    f8         put a new man on f8
    f8-d6      move the man on f8 to d6, with one step or with a row of leaps
    pass       only when you cannot move at all

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  const EMPTY = -1;        // otherwise a point holds the number of the player

  /* ---------- The boards ----------
     meeting:  the area in the middle where everyone starts: [first column, first row, last column, last row]
     men:      how many men each player has, by the number of players
     top:      the columns of the shelters along the top and the bottom edge
     sides:    the rows of the shelters along the left edge. Along the right edge the middle one is missing, so that with two
               players there is one shelter less than there are men
     With three players the missing shelter is there on the classic board. Otherwise all three could be left with one man
     outside, and then nobody can win. */

  const BOARDS = {
    big:   { size: 17, meeting: [4, 6, 12, 10], men: { 2: 20, 3: 14, 4: 10 }, top: [0, 1, 3, 5, 7, 8, 9, 11, 13, 15, 16], sides: [1, 3, 5, 7, 8, 9, 11, 13, 15] },
    small: { size: 11, meeting: [2, 4, 8, 6], men: { 2: 10, 3: 7, 4: 5 }, top: [1, 3, 5, 7, 9], sides: [1, 3, 5, 7, 9] }
  };
  const VARIANTS = {
    classic: { board: 'big' }, small: { board: 'small' },
    partners: { board: 'big', partners: true }, smallPartners: { board: 'small', partners: true }
  };

  const boards = {};       // every board is worked out once

  function boardOf({ mode, players }) {
    const { board, partners } = VARIANTS[mode], key = mode + players;
    if (boards[key]) return boards[key];
    const { size, meeting: [left, top, right, bottom], men, top: columns, sides } = BOARDS[board], middle = (size - 1) / 2;
    const isShelter = Array(size * size).fill(false), meeting = [], names = [], around = [];
    const add = (x, y) => { isShelter[y * size + x] = true; };
    for (const x of columns) { add(x, 0); add(x, size - 1); }
    for (const y of sides) { add(0, y); if (y !== middle || (players === 3 && board === 'big')) add(size - 1, y); }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const point = y * size + x, next = [];
      names.push('abcdefghijklmnopq'[x] + (size - y));
      if (x >= left && x <= right && y >= top && y <= bottom) meeting.push(point);
      // For every direction: the point next to this one, and the one behind that for a leap (-1 when it is off the board)
      for (const down of [-1, 0, 1]) for (const along of [-1, 0, 1]) {
        const isOn = far => x + along * far >= 0 && x + along * far < size && y + down * far >= 0 && y + down * far < size;
        const at = far => point + far * (down * size + along);
        if ((down || along) && isOn(1)) next.push([at(1), isOn(2) ? at(2) : -1]);
      }
      around.push(next);
    }
    const shelters = isShelter.flatMap((is, point) => (is ? [point] : []));
    return boards[key] = { size, meeting, isShelter, shelters, names, around, men: men[players], partners: Boolean(partners) };
  }

  const areTogether = ({ mode }, one, other) => one === other || (Boolean(VARIANTS[mode].partners) && one % 2 === other % 2);

  /* ---------- A round ----------
     men:      for every player the points where the men are
     hand:     how many men each player still has to place. Nobody moves before all hands are empty
     mayLeave: the extra rule that a man may come out of a shelter again
     turns:    how many moves were made
     most, quiet: the most men that were ever in shelters at the same time, and the moves since then
     passes:   how many players in a row could not move */

  function newRound({ mode, players, starter, extra = {} }, random) {
    const board = boardOf({ mode, players }), men = Array.from({ length: players }, () => []);
    if (extra.scatter) {
      const free = [...board.meeting];
      for (let i = 0; i < board.men * players; i++) men[i % players].push(...free.splice(Math.floor(random() * free.length), 1));
    }
    return {
      mode, players, men, hand: men.map(() => (extra.scatter ? 0 : board.men)), mayLeave: Boolean(extra.mayLeave),
      turn: starter, turns: 0, most: 0, quiet: 0, passes: 0, last: null, over: null
    };
  }

  function cellsOf(table) {
    const cells = Array(boardOf(table).isShelter.length).fill(EMPTY);
    table.men.forEach((points, player) => { for (const point of points) cells[point] = player; });
    return cells;
  }

  const safeOf = (table, player) => table.men[player].filter(point => boardOf(table).isShelter[point]).length;
  const isHome = (table, player) => !table.hand[player] && safeOf(table, player) === table.men[player].length;
  const isPlacing = ({ hand }) => hand.some(count => count > 0);

  // Where the man on this point can go: a Map from each point to the point just before it, so that you can find the way back.
  // A row of leaps may go over anybody, in any direction, and may stop anywhere.
  function reach({ around }, cells, from) {
    const came = new Map([[from, from]]), leaping = [from];
    for (const [next] of around[from]) if (cells[next] === EMPTY) came.set(next, from);
    while (leaping.length) {
      const point = leaping.pop();
      for (const [next, behind] of around[point]) {
        // The man itself has left its old point, so nobody can leap over that
        if (behind < 0 || next === from || cells[next] === EMPTY || cells[behind] !== EMPTY || came.has(behind)) continue;
        came.set(behind, point);
        leaping.push(behind);
      }
    }
    came.delete(from);
    return came;
  }

  // All points on the way of a move, the first and the last too
  function wayOf(table, { from, to }) {
    const came = reach(boardOf(table), cellsOf(table), from), way = [to];
    while (way[0] !== from) way.unshift(came.get(way[0]));
    return way;
  }

  // All moves as numbers: { from, to }. from is -1 for a new man
  function listMoves(table, cells = cellsOf(table)) {
    const board = boardOf(table), { turn } = table;
    if (isPlacing(table)) return board.meeting.filter(point => cells[point] === EMPTY).map(to => ({ from: -1, to }));
    if (isHome(table, turn)) return [];                    // done, only waiting for a partner
    return table.men[turn].filter(from => table.mayLeave || !board.isShelter[from])
      .flatMap(from => [...reach(board, cells, from).keys()].map(to => ({ from, to })));
  }

  function moveToText(table, { from, to }) {
    const { names } = boardOf(table);
    return (from < 0 ? '' : names[from] + '-') + names[to];
  }
  function textToMove(table, text) {
    const { names } = boardOf(table), [to, from] = text.split('-').reverse();
    return { from: names.indexOf(from), to: names.indexOf(to) };
  }

  function allowedMoves(table) {
    const moves = listMoves(table).map(move => moveToText(table, move));
    return moves.length ? moves : ['pass'];
  }

  function play(table, text) {
    const { turn, players, men, hand } = table;
    table.turn = (turn + 1) % players;
    if (text === 'pass') {
      if (++table.passes >= players) table.over = { winner: -1, reason: 'stuck' };
      return;
    }
    const move = textToMove(table, text);
    if (move.from < 0) { men[turn].push(move.to); hand[turn]--; } else men[turn][men[turn].indexOf(move.from)] = move.to;
    table.passes = 0;
    table.last = move;
    table.turns++;
    if (move.from < 0) return;

    const everyone = men.map((_, player) => player), safe = everyone.reduce((sum, player) => sum + safeOf(table, player), 0);
    table.quiet = safe > table.most ? 0 : table.quiet + 1;
    table.most = Math.max(table.most, safe);
    if (everyone.every(player => !areTogether(table, turn, player) || isHome(table, player))) table.over = { winner: turn, reason: 'home' };
    else if (table.quiet >= 100 * players) table.over = { winner: -1, reason: 'quiet' };
  }

  return { EMPTY, boardOf, newRound, allowedMoves, play, areTogether, listMoves, moveToText, textToMove, cellsOf, safeOf, isHome, isPlacing, reach, wayOf };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
