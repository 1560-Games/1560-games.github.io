/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  solitaire-solver.js: the computer looks for a way to win. The hints use it, and also
  shared/find-deals.js, which chose the deals in js/deals.js.
  This file is the same in every solitaire game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  How it searches
  - Every table gets a number for how much work is left (see workLeft). Lower is better.
  - It always goes on from the best table it has seen, tries every move there, and keeps the new tables.
  - A table it has seen before is skipped.
  So it plays like someone who tries what looks good, and steps back when that leads nowhere.
  It looks at the face-down cards too. If it finds nothing in time, there may still be a way.
*/

// How heavy each kind of work counts. These numbers were found by trying many of them on real deals.
const WEIGHTS = {
  usual:   { goal: 4, stock: 4, waste: 5, turn: 15, cell: 5, hole: 2, down: 10, neat: .5, pair: 0, loose: 2, buried: 3 },
  runs:    { goal: 4, stock: 3.5, waste: 0, turn: 0, cell: 0, hole: 3.5, down: 9, neat: 1.5, pair: .5, loose: 4.5, buried: 3.5 },
  noStock: { goal: 8, stock: 0, waste: 0, turn: 0, cell: 5, hole: 5, down: 7, neat: 1, pair: 0, loose: 2, buried: 3 }
};
const weightsFor = rules => ({
  ...WEIGHTS[rules.goal === 'runs' && rules.stock ? 'runs' : rules.stock ? 'usual' : 'noStock'],
  ...rules.weights       // a game can give its own numbers
});

function workLeft(rules, piles, weights) {
  const { columns, cells, goals, stock, waste, turns } = rules.table;
  let work = 0;
  for (const goal of goals) work -= piles[goal].length * weights.goal;
  for (const cell of cells) if (piles[cell]) work += weights.cell;
  if (stock >= 0) work += piles[stock].length * weights.stock;
  if (waste >= 0) work += piles[waste].length * weights.waste + piles[turns].length * weights.turn;
  for (const column of columns) {
    const pile = piles[column];
    if (!pile) { work -= weights.hole; continue; }
    let lowest = 99;
    for (let i = 0; i < pile.length; i++) {
      const rank = pile.charCodeAt(i) & 15;
      if (isDown(pile[i])) work += weights.down;
      else if (i) {
        if (follows(rules.lift === 'suit' ? 'suit' : rules.build, pile[i], pile[i - 1])) work -= weights.neat;
        else work += follows(rules.build, pile[i], pile[i - 1]) ? -weights.pair : weights.loose;
      }
      if (rank > lowest) work += weights.buried;         // it lies on a card that has to go first
      else lowest = rank;
    }
  }
  return Math.round(work);
}

// Two tables with the same columns in another order are the same table.
function nameOf(rules, piles) {
  const { columns, cells, goals } = rules.table, end = columns.length + cells.length;
  return piles.slice(0, columns.length).sort().join() + '/' + piles.slice(columns.length, end).sort().join('') +
    '/' + piles.slice(end + goals.length).join();
}

// What can be done now, as a list of [move, move, ...]. Going through the draw pile until a card
// can be used counts as one step, otherwise the computer would have to look much further ahead.
function nextSteps(rules, piles) {
  const { stock, waste } = rules.table, most = [];
  const all = listMoves(rules, piles);
  const steps = all.filter(({ from, count, to }) => {
    if (from === waste) return false;
    // In Spider, splitting a run is only useful to make another run of the same suit
    return rules.lift !== 'suit' || count === (most[from] ??= liftable(rules, piles[from])) ||
      (piles[to] && suitOf(piles[to].at(-1)) === suitOf(piles[from].at(-1)));
  }).map(move => [move]);
  if (!rules.stock) return steps;
  if (rules.stock.rows) return canTapStock(rules, piles) ? [...steps, [{ from: stock }]] : steps;

  const seen = new Set();
  let now = piles, taps = [];
  for (;;) {
    const place = now[stock].length + '/' + now[waste].length;
    if (seen.has(place)) return steps;
    seen.add(place);
    const usable = taps.length ? listMoves(rules, now) : all;
    for (const move of usable) if (move.from === waste) steps.push([...taps, move]);
    if (!canTapStock(rules, now)) return steps;
    now = play(rules, now, { from: stock });
    taps = [...taps, { from: stock }];
  }
}

// Starts a search. Call look(1000) to go through 1000 tables, as often as you like. It returns
// the moves to win, or null if it has not found them yet. After that, `ended` tells if there is nothing left to try.
function makeSearch(rules, start) {
  const weights = weightsFor(rules);
  const seen = new Set([nameOf(rules, start)]);
  const LOWEST = 3000;                 // work can be below zero, and a place in a list cannot
  const waiting = [];                  // waiting[work] = the tables with that much work left
  let best = 0;
  const add = (table, work) => {
    const place = Math.max(0, work + LOWEST);
    (waiting[place] ??= []).push(table);
    if (place < best) best = place;
  };
  add({ piles: start, step: [], before: null }, workLeft(rules, start, weights));

  const search = { ended: false, tables: 0, look };
  function look(amount) {
    for (let i = 0; i < amount; i++) {
      while (best < waiting.length && !waiting[best]?.length) best++;
      if (best >= waiting.length) { search.ended = true; return null; }
      const table = waiting[best].pop();
      search.tables++;
      if (isWon(rules, table.piles)) {
        const steps = [];
        for (let at = table; at; at = at.before) steps.push(at.step);
        return steps.reverse().flat();
      }
      for (const step of nextSteps(rules, table.piles)) {
        const piles = step.reduce((now, move) => play(rules, now, move), table.piles);
        const name = nameOf(rules, piles);
        if (seen.has(name)) continue;
        seen.add(name);
        add({ piles, step, before: table }, workLeft(rules, piles, weights));
      }
    }
    return null;
  }
  return search;
}
