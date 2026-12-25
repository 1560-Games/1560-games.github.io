/*
  Nine Men's Morris, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It tries its moves, the answers to them, the answers to those and so on, and gives the boards at
  the end a number: high is good for the side to move. It then picks the move that stays best even
  when the other side answers as well as it can. This is called "alpha-beta search".
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   depth:    how many moves it looks ahead
  //   mistake:  how far its judgement of a move can be off, so that it makes mistakes. A piece is worth 100
  //   overlook: the chance that it does not notice a move at all
  const LEVELS = {
    easy:   { depth: 1, mistake: 90, overlook: .35 },
    medium: { depth: 1, mistake: 15, overlook: .04 },
    hard:   { depth: 2, mistake: 30, overlook: .03 },
    expert: { depth: 30, mistake: 0, overlook: 0 }
  };
  const SECONDS = .9;                                      // the longest time to think
  const WIN = 100000, INFINITE = 1000000;

  let board, table, stopAt, looked, stopped;

  // How good is the board for this player, while the game is still going on?
  function evaluate(player) {
    const { points, hand } = table;
    let score = 0;
    for (const [a, b, c] of board.lines) {
      const mine = (points[a] === player) + (points[b] === player) + (points[c] === player);
      const others = (points[a] === 1 - player) + (points[b] === 1 - player) + (points[c] === 1 - player);
      if (!others) score += mine === 3 ? 26 : mine === 2 ? 12 : 0;
      else if (!mine) score -= others === 3 ? 26 : others === 2 ? 12 : 0;
    }
    let pieces = 0, freedom = 0;
    for (let point = 0; point < points.length; point++) {
      const owner = points[point];
      if (owner < 0) continue;
      const sign = owner === player ? 1 : -1;
      pieces += sign;
      for (const next of board.neighbours[point]) if (points[next] < 0) freedom += sign;
      freedom += sign * board.neighbours[point].length * .4;       // crossings are better than corners
    }
    return score + 100 * (pieces + hand[player] - hand[1 - player]) + 4 * freedom;
  }

  // Does a move without all the bookkeeping of play(). Returns whether the mover wins with it.
  function step({ from, to, take }, player) {
    const { points, hand } = table;
    if (from < 0) hand[player]--; else points[from] = -1;
    points[to] = player;
    if (take >= 0) points[take] = -1;
    if (board.firstMillWins) return rules.makesMill(board, points, to, player);
    return take >= 0 && hand[1 - player] < 3 && rules.countOf(table, 1 - player) + hand[1 - player] < 3;
  }
  function stepBack({ from, to, take }, player) {
    const { points, hand } = table;
    points[to] = -1;
    if (from < 0) hand[player]++; else points[from] = player;
    if (take >= 0) points[take] = 1 - player;
  }

  // The value of a move for the player who does it
  function tryMove(move, player, depth, low, high) {
    const wins = step(move, player);
    const score = wins ? WIN + depth : -search(1 - player, depth - 1, -high, -low);
    stepBack(move, player);
    return score;
  }

  // First the moves that take something: then many of the others can be skipped sooner
  const sortMoves = moves => moves.sort((a, b) => (b.take >= 0) - (a.take >= 0));

  // The value of the board for this player, who has to move. We only need to know it exactly between low and high:
  // above high the other side would not let it come this far, below low we already have something better.
  function search(player, depth, low, high) {
    if ((++looked & 255) === 0 && Date.now() > stopAt) stopped = true;
    if (stopped) return 0;
    if (depth <= 0) return evaluate(player);
    const moves = rules.listMoves(table, player);
    if (!moves.length) return table.points.includes(-1) ? -WIN - depth : 0;
    sortMoves(moves);
    let best = -INFINITE;
    for (const move of moves) {
      const score = tryMove(move, player, depth, low, high);
      if (score > best) best = score;
      if (best > low) low = best;
      if (low >= high) break;
    }
    return best;
  }

  // Going back to a situation that was there before leads to a draw. That is only good news when you are losing.
  function repeats(move, player) {
    if (move.from < 0 || move.take >= 0) return false;
    step(move, player);
    const situation = table.points.map(piece => piece + 1).join('') + (1 - player);
    stepBack(move, player);
    return table.seen.includes(situation);
  }

  function choose(current, level, random) {
    table = structuredClone(current);
    board = rules.boardOf(table.mode);
    looked = 0;
    stopped = false;
    stopAt = Date.now() + SECONDS * 1000;
    const { depth: furthest, mistake, overlook } = LEVELS[level], player = table.turn;

    // A different order every time, so that equally good moves take turns
    let moves = rules.listMoves(table);
    for (let i = moves.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [moves[i], moves[j]] = [moves[j], moves[i]];
    }
    const noticed = moves.filter(() => random() >= overlook);
    if (noticed.length) moves = noticed;
    sortMoves(moves);
    const again = new Map(moves.map(move => [move, repeats(move, player)]));
    const judge = (move, score) => (again.get(move) ? Math.round(score * .3) : score);

    // First look 1 move ahead, then 2, then 3, until the time is up. The best move of one round is tried
    // first in the next, which makes that much faster.
    let best = moves[0];
    if (mistake) {
      let top = -Infinity;
      for (const move of moves) {
        const score = judge(move, tryMove(move, player, furthest, -INFINITE, INFINITE)) + (random() + random() - 1) * 2 * mistake;
        if (score > top) { top = score; best = move; }
      }
    } else {
      for (let depth = 1; depth <= furthest && !stopped; depth++) {
        let low = -INFINITE;
        for (const move of moves) {
          const score = judge(move, tryMove(move, player, depth, again.get(move) ? -INFINITE : low, INFINITE));
          if (stopped) break;
          if (score > low) { low = score; best = move; }
        }
        moves = [best, ...moves.filter(move => move !== best)];
        if (Math.abs(low) >= WIN) break;                   // the end is certain, looking further does not help
      }
    }
    return rules.moveToText(table.mode, best);
  }

  return { choose };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
