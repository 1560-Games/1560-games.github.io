/*
  Mancala, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It tries its moves, the answers to them, the answers to those and so on, and gives the boards at
  the end a number: high is good for the side to move. It then picks the move that stays best even
  when the other side answers as well as it can. This is called "alpha-beta search".
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   depth:    how many moves it looks ahead
  //   mistake:  how far its judgement of a move can be off, in seeds
  //   overlook: the chance that it does not notice a move at all
  const LEVELS = {
    easy:   { depth: 1, mistake: 30, overlook: .3 },
    medium: { depth: 2, mistake: 1.6, overlook: .05 },
    hard:   { depth: 4, mistake: .8, overlook: 0 },
    expert: { depth: 60, mistake: 0, overlook: 0 }
  };
  const SECONDS = .8;                                      // the longest time to think
  const WIN = 1000, INFINITE = 1000000;

  let stopAt, looked, stopped;

  // How good is the board for the player who has to move, while the game is still going on?
  // Seeds on your own side are worth a little, because they are yours at the end.
  function evaluate(state) {
    const { side, aim = 1, oware } = rules.VARIANTS[state.mode], { turn } = state;
    const near = rules.sideSum(state, side, turn) - rules.sideSum(state, side, 1 - turn);
    return rules.aheadOf(state, turn) + near * aim * (oware ? .05 : .2);
  }

  function search(state, depth, low, high) {
    if ((++looked & 255) === 0 && Date.now() > stopAt) stopped = true;
    if (stopped) return 0;
    if (depth <= 0) return evaluate(state);
    let best = -INFINITE;
    // The pits next to your store first: they often give another turn
    for (const pit of rules.listMoves(state).reverse()) {
      const score = tryMove(state, pit, depth, low, high);
      if (score > best) best = score;
      if (best > low) low = best;
      if (low >= high) break;
    }
    return best;
  }

  // The value of a move for the player who does it. That player may have another turn afterwards.
  function tryMove(state, pit, depth, low, high) {
    const next = { mode: state.mode, pits: state.pits.slice(), store: state.store.slice(), turn: state.turn };
    if (rules.step(next, pit)) {
      const ahead = rules.aheadOf(next, state.turn);
      return ahead + Math.sign(ahead) * WIN;
    }
    return next.turn === state.turn ? search(next, depth - 1, low, high) : -search(next, depth - 1, -high, -low);
  }

  function choose(table, level, random) {
    looked = 0;
    stopped = false;
    stopAt = Date.now() + SECONDS * 1000;
    const { depth: furthest, mistake, overlook } = LEVELS[level];
    let moves = rules.listMoves(table).reverse();
    const noticed = moves.filter(() => random() >= overlook);
    if (noticed.length) moves = noticed;
    let best = moves[0];
    if (mistake) {
      let top = -Infinity;
      for (const pit of moves) {
        const score = tryMove(table, pit, furthest, -INFINITE, INFINITE) + (random() + random() - 1) * 2 * mistake;
        if (score > top) { top = score; best = pit; }
      }
    } else {
      // First look 1 move ahead, then 2, then 3, until the time is up. The best move of one round is tried
      // first in the next, which makes that much faster.
      for (let depth = 1; depth <= furthest && !stopped; depth++) {
        let low = -INFINITE;
        for (const pit of moves) {
          const score = tryMove(table, pit, depth, low, INFINITE);
          if (stopped) break;
          if (score > low) { low = score; best = pit; }
        }
        moves = [best, ...moves.filter(pit => pit !== best)];
        if (low >= WIN) break;                             // a sure win, looking further does not help
      }
    }
    return String(best);
  }

  return { choose };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
