/*
  Mancala, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules, and those of all variants.

  The pits are one list. With six pits on each side, 0 to 5 belong to player 0, from left to right at the bottom,
  and 6 to 11 to player 1, from right to left at the top. So "the next pit" is always one further in the list,
  against the clock. A move is the number of a pit as text, such as "3".

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // side:   pits on each side
  // seeds:  how many are in every pit at the start
  const VARIANTS = {
    classic:   { side: 6, seeds: 4 },
    oware:     { side: 6, seeds: 4, oware: true },         // no seeds in your own store, and taking on the other side
    avalanche: { side: 6, seeds: 4, goesOn: true },        // pick up again from the pit where you end
    full:      { side: 6, seeds: 6 },
    small:     { side: 4, seeds: 3 },
    surprise:  { side: 6, seeds: 4, shuffled: true },      // a different number in every pit
    fewest:    { side: 6, seeds: 4, aim: -1 }              // the fewest seeds win
  };

  /* ---------- A round ----------
     pits:   the number of seeds in every pit
     store:  the seeds each player has collected
     again:  true when the player whose turn it is just got another turn
     best:   the most seeds that each player collected in one move, for the statistics
     seen:   only in Oware: the situations since the last seed was collected, as text. When one comes back, the round is over */

  function newRound({ mode, starter }, random) {
    const { side, seeds, shuffled } = VARIANTS[mode], half = Array(side).fill(shuffled ? 1 : seeds);
    // Both sides get the same numbers in the same order, so it stays fair
    if (shuffled) for (let left = side * (seeds - 1); left > 0; left--) half[Math.floor(random() * side)]++;
    return { mode, pits: [...half, ...half], store: [0, 0], turn: starter, best: [0, 0], seen: [], last: null, again: false, over: null };
  }

  const ownerOf = (side, pit) => (pit < side ? 0 : 1);
  const opposite = (side, pit) => 2 * side - 1 - pit;
  function sideSum({ pits }, side, player) {
    let sum = 0;
    for (let pit = player * side; pit < (player + 1) * side; pit++) sum += pits[pit];
    return sum;
  }

  /* ---------- Sowing ----------
     Changes pits and store. Returns true if the same player may go again.
     `log` is a list that gets every small step, so that the screen can show them one by one:
       { type: 'lift', pit }  { type: 'drop', pit } or { type: 'drop', store }  { type: 'take', pits } */

  function sow(state, start, log) {
    const { mode, pits, store, turn } = state, { side, oware, goesOn } = VARIANTS[mode], count = 2 * side;
    let pit = start, inHand = pits[pit], inStore = false;
    pits[pit] = 0;
    log?.push({ type: 'lift', pit });
    while (inHand > 0) {
      // Your own store lies after your last pit. In Oware nothing is dropped there.
      if (!oware && !inStore && pit === (turn + 1) * side - 1) {
        store[turn]++;
        inStore = true;
        inHand--;
        log?.push({ type: 'drop', store: turn });
        continue;
      }
      inStore = false;
      pit = (pit + 1) % count;
      if (oware && pit === start) continue;                // the pit where you started stays empty
      pits[pit]++;
      inHand--;
      log?.push({ type: 'drop', pit });
      if (!inHand && goesOn && pits[pit] > 1) {
        inHand = pits[pit];
        pits[pit] = 0;
        log?.push({ type: 'lift', pit });
      }
    }
    if (inStore) return true;
    if (oware) takeOware(state, pit, log);
    else if (!goesOn && pits[pit] === 1 && ownerOf(side, pit) === turn && pits[opposite(side, pit)]) {
      const across = opposite(side, pit);
      store[turn] += 1 + pits[across];
      pits[pit] = pits[across] = 0;
      log?.push({ type: 'take', pits: [pit, across] });
    }
    return false;
  }

  // In Oware you take pits of the other side that now have 2 or 3 seeds, from the last one backwards.
  // Taking everything the other player has is not allowed: then you take nothing.
  function takeOware({ mode, pits, store, turn }, last, log) {
    const { side } = VARIANTS[mode], taken = [];
    for (let pit = last; pit >= 0 && ownerOf(side, pit) !== turn && (pits[pit] === 2 || pits[pit] === 3); pit--) taken.push(pit);
    if (!taken.length || taken.reduce((sum, pit) => sum + pits[pit], 0) === sideSum({ pits }, side, 1 - turn)) return;
    for (const pit of taken) { store[turn] += pits[pit]; pits[pit] = 0; }
    log?.push({ type: 'take', pits: taken });
  }

  /* ---------- Moves ---------- */

  // The pits you may empty, as numbers
  function listMoves({ mode, pits, turn }) {
    const { side, oware } = VARIANTS[mode], moves = [];
    for (let pit = turn * side; pit < (turn + 1) * side; pit++) if (pits[pit]) moves.push(pit);
    // In Oware you must give the other player seeds if there are none left on that side
    if (oware && !sideSum({ pits }, side, 1 - turn)) return moves.filter(pit => pits[pit] >= (turn + 1) * side - pit);
    return moves;
  }

  // Does a move on { mode, pits, store, turn }. Returns true when the round is over.
  function step(state, pit, log) {
    const { side, oware, seeds } = VARIANTS[state.mode];
    if (!sow(state, pit, log)) state.turn = 1 - state.turn;
    if (oware) {
      if (Math.max(...state.store) > side * seeds) return true;        // more than half
      if (listMoves(state).length) return false;
    } else if (sideSum(state, side, 0) && sideSum(state, side, 1)) return false;
    collectAll(state);
    return true;
  }

  // At the end everybody gets the seeds that are still on their own side.
  function collectAll({ mode, pits, store }) {
    const { side } = VARIANTS[mode];
    for (const player of [0, 1]) store[player] += sideSum({ pits }, side, player);
    pits.fill(0);
  }

  const allowedMoves = table => listMoves(table).map(String);

  // Above zero when this player is ahead
  const aheadOf = ({ mode, store }, player) => (store[player] - store[1 - player]) * (VARIANTS[mode].aim ?? 1);

  function play(table, move) {
    const { turn, store } = table, had = store[turn], both = store[0] + store[1];
    let isOver = step(table, Number(move)), reason = 'empty';
    table.last = Number(move);
    table.again = !isOver && table.turn === turn;
    if (!isOver) table.best[turn] = Math.max(table.best[turn], store[turn] - had);
    else if (VARIANTS[table.mode].oware && table.pits.some(Boolean)) reason = 'half';
    if (VARIANTS[table.mode].oware && !isOver) {
      if (store[0] + store[1] > both) table.seen = [];
      const situation = [...table.pits, table.turn].join();
      if (table.seen.includes(situation)) {
        collectAll(table);
        isOver = true;
        reason = 'repeated';
      }
      table.seen.push(situation);
    }
    if (!isOver) return;
    const ahead = aheadOf(table, 0);
    table.over = { winner: ahead > 0 ? 0 : ahead < 0 ? 1 : -1, reason };
  }

  // The small steps of a move, for the screen
  function stepsOf(table, move) {
    const state = { mode: table.mode, pits: [...table.pits], store: [...table.store], turn: table.turn }, log = [];
    sow(state, Number(move), log);
    return log;
  }

  return { VARIANTS, newRound, allowedMoves, play, listMoves, step, stepsOf, sideSum, aheadOf };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
