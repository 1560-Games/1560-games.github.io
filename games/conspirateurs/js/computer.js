/*
  Conspirateurs, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It gives every man who is still outside a shelter of his own, the nearest first, and counts the steps they need together.
  A good move makes that number small for itself, or large for the others. Expert also plays its best ideas a few turns
  on, with the best answers of the others.
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   mistake:  how far its judgement of a move can be off, in steps
  //   overlook: the chance that it does not notice a move at all
  //   depth:    how many turns it plays on, and with how many ideas in each turn
  const LEVELS = {
    easy:   { mistake: 2.5, overlook: .5 },
    medium: { mistake: 1.2, overlook: .3 },
    hard:   { mistake: .3, overlook: 0 },
    expert: { mistake: 0, overlook: 0, depth: 6, ideas: 8 }
  };
  const SECONDS = .9;                                      // the longest time to think
  const NO_SHELTER = 14, WIN = 200;

  let board, table, cells, near, stopAt;

  // For every point all shelters with their distance in steps, the nearest first
  const nearOf = {};
  function lookAround() {
    const { size, shelters, names } = board, far = (a, b) => Math.max(Math.abs(a % size - b % size), Math.abs(Math.floor(a / size) - Math.floor(b / size)));
    near = nearOf[size + '-' + shelters.length] ??= names.map((_, point) =>
      shelters.map(shelter => ({ shelter, steps: far(point, shelter) })).sort((a, b) => a.steps - b.steps));
  }

  // How many steps the men of this player still need, each to a shelter of his own
  function stepsOf(player) {
    let waiting = table.men[player].filter(point => !board.isShelter[point]).map(point => ({ list: near[point], at: 0 })), sum = 0;
    const taken = new Set();
    for (let steps = 1; waiting.length && steps < board.size; steps++) {
      waiting = waiting.filter(man => {
        for (; man.at < man.list.length && man.list[man.at].steps <= steps; man.at++) {
          const { shelter } = man.list[man.at];
          if (cells[shelter] >= 0 || taken.has(shelter)) continue;
          taken.add(shelter);
          sum += steps;
          return false;
        }
        return true;
      });
    }
    return sum + waiting.length * NO_SHELTER;
  }

  // How good this is for a player, when `steps` holds what everybody still needs: the own side against the best other side
  function judge(steps, player) {
    let own = 0;
    const others = {};
    steps.forEach((count, other) => {
      if (rules.areTogether(table, player, other)) own += count;
      else { const side = board.partners ? other % 2 : other; others[side] = (others[side] ?? 0) + count; }
    });
    return Math.min(...Object.values(others)) - own;
  }

  function step({ from, to }, player) {
    const men = table.men[player];
    men[men.indexOf(from)] = to;
    cells[from] = rules.EMPTY;
    cells[to] = player;
  }

  // The moves of a player with what everybody needs after it, the best first
  function weigh(player, steps) {
    table.turn = player;
    const moves = rules.listMoves(table, cells).filter(({ from }) => !board.isShelter[from]);
    return moves.map(move => {
      step(move, player);
      // The others only notice it when a shelter is taken
      const after = steps.map((count, other) => (other === player || board.isShelter[move.to] ? stepsOf(other) : count));
      if (after.every((count, other) => !count || !rules.areTogether(table, player, other))) after[player] -= WIN;
      step({ from: move.to, to: move.from }, player);
      return { move, steps: after, score: judge(after, player) };
    }).sort((a, b) => b.score - a.score);
  }

  // Plays on from here with the best ideas of everyone, and gives what everybody needs at the end. null: out of time
  function playOn(player, steps, depth, ideas) {
    if (Date.now() > stopAt) return null;
    const list = weigh(player, steps), next = (player + 1) % table.players;
    if (!list.length) return depth > 1 ? playOn(next, steps, depth - 1, ideas) : steps;
    if (depth === 1 || list[0].steps[player] < 0) return list[0].steps;
    let best = null, top = -Infinity;
    for (const { move, steps: after } of list.slice(0, ideas)) {
      step(move, player);
      const end = playOn(next, after, depth - 1, ideas);
      step({ from: move.to, to: move.from }, player);
      if (!end) return null;
      const score = judge(end, player);
      if (score > top) { top = score; best = end; }
    }
    return best;
  }

  // A place in the meeting area is good when a shelter is near, and when you can leap towards one at once
  function weighPlaces(moves) {
    const player = table.turn, stepsAt = point => near[point][0].steps;
    const gain = (over, from) => {
      const leap = board.around[from].find(([next]) => next === over)[1];
      return leap >= 0 && cells[leap] < 0 ? Math.max(0, stepsAt(from) - stepsAt(leap)) : 0;
    };
    return moves.map(move => {
      let score = -stepsAt(move.to);
      for (const [next] of board.around[move.to]) {
        if (cells[next] < 0) continue;
        score += .3 * gain(next, move.to) + (rules.areTogether(table, player, cells[next]) ? .3 : -.3) * gain(move.to, next);
      }
      return { move, score };
    }).sort((a, b) => b.score - a.score);
  }

  function choose(current, level, random) {
    table = structuredClone(current);
    board = rules.boardOf(table);
    cells = rules.cellsOf(table);
    lookAround();
    stopAt = Date.now() + SECONDS * 1000;
    const { mistake, overlook, depth, ideas } = LEVELS[level], player = table.turn, isPlacing = rules.isPlacing(table);
    const steps = isPlacing ? [] : table.men.map((_, other) => stepsOf(other));
    let list = isPlacing ? weighPlaces(rules.listMoves(table, cells)) : weigh(player, steps);
    if (!list.length) return rules.allowedMoves(current)[0];
    const noticed = list.filter(() => random() >= overlook);
    if (noticed.length) list = noticed;
    // A little chance, so that equally good moves take turns
    for (const idea of list) idea.score += (random() + random() - 1) * (mistake || .2);
    list.sort((a, b) => b.score - a.score);
    let best = list[0];
    if (depth && !isPlacing && list[0].steps[player] >= 0) {
      const next = (player + 1) % table.players;
      list = list.slice(0, ideas * 2);
      for (let further = 1; further < depth; further++) {
        let top = -Infinity, found = null;
        for (const idea of list) {
          step(idea.move, player);
          const end = playOn(next, idea.steps, further, ideas);
          step({ from: idea.move.to, to: idea.move.from }, player);
          if (!end) { found = null; break; }
          // Between equals: the move that brings the most right now
          const score = judge(end, player) + idea.score * .05;
          if (score > top) { top = score; found = idea; }
        }
        if (!found) break;                                 // out of time: keep the answer of the round before
        best = found;
        list = [best, ...list.filter(idea => idea !== best)];
      }
    }
    return rules.moveToText(current, best.move);
  }

  return { choose };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
