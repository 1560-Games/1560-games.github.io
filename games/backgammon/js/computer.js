/*
  Backgammon, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It looks at every way to play the dice, and asks a small "neural network" how good each of the positions is.
  Such a network is a long list of numbers that turns a position into a few chances. Nobody wrote those numbers down:
  they come from playing more than half a million games against itself, see ../training/train.c.
  The best level also looks at every throw the other player can have next.
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   mistake: how far its judgement of a position can be off. 1 is the difference between even and a sure win
  //   ahead:   how many of its best ideas it checks against all throws of the other player
  const LEVELS = {
    easy:   { mistake: .5, ahead: 0 },
    medium: { mistake: .14, ahead: 0 },
    hard:   { mistake: .06, ahead: 0 },
    expert: { mistake: 0, ahead: 6 }
  };
  const { BAR } = rules;

  /* ---------- The network ----------
     inputs: numbers that describe the position (see describe) -> hidden: 48 or 64 cells -> 5 chances:
     win, win double, lose double, win triple, lose triple */

  const networks = {};

  // The numbers are saved as text, two letters' worth of bytes each, to keep the file small
  function networkFor(mode) {
    const name = rules.VARIANTS[mode].pins ? 'pins' : 'usual';
    if (networks[name]) return networks[name];
    const { inputs, hidden, scale, numbers } = BRAINS[name];
    const bytes = Uint8Array.from(atob(numbers), letter => letter.charCodeAt(0));
    const all = Float32Array.from(new Int16Array(bytes.buffer), number => number * scale);
    let at = 0;
    const take = length => all.subarray(at, at += length);
    return networks[name] = {
      hidden, inputs,
      weights: take(inputs * hidden), offsets: take(hidden), outWeights: take(5 * hidden), outOffsets: take(5), cells: new Float32Array(hidden)
    };
  }

  // Calls put(place, value) for every number that is not zero. `mine` is the player who just moved.
  function describe({ count, wait, held }, mine, put) {
    for (const other of [0, 1]) {
      const player = other ? 1 - mine : mine, own = count[player], base = other * 99;
      let pips = 0;
      for (let point = 1; point < BAR; point++) {
        const n = own[point], place = base + (point - 1) * 4;
        if (!n) continue;
        pips += n * point;
        if (n === 1) { put(place, 1); continue; }
        put(place + 1, 1);
        if (n > 2) put(place + 2, 1);
        if (n > 3) put(place + 3, (n - 3) / 2);
      }
      pips += own[BAR] * BAR;
      if (own[BAR] > wait[player]) put(base + 96, (own[BAR] - wait[player]) / 2);
      if (wait[player]) put(base + 97, wait[player] / 5);
      if (own[0]) put(base + 98, own[0] / 5);
      put(198 + other, pips / 100);
      for (const point of held[player]) put(200 + other * 24 + point - 1, 1);
    }
  }

  const squash = value => 1 / (1 + Math.exp(-value));

  function chancesOf(position, mine) {
    const { hidden, weights, offsets, outWeights, outOffsets, cells } = networkFor(position.mode);
    cells.set(offsets);
    describe(position, mine, (place, value) => {
      for (let cell = 0, at = place * hidden; cell < hidden; cell++) cells[cell] += weights[at + cell] * value;
    });
    for (let cell = 0; cell < hidden; cell++) cells[cell] = squash(cells[cell]);
    return Array.from({ length: 5 }, (_, out) => {
      let sum = outOffsets[out];
      for (let cell = 0; cell < hidden; cell++) sum += outWeights[out * hidden + cell] * cells[cell];
      return squash(sum);
    });
  }

  // From -1 (surely lost) to 1 (surely won), and up to 3 when double and triple wins count
  function valueOf(position, mine, countsDouble) {
    if (rules.isDone(position, mine)) return countsDouble ? rules.worthOf(position, mine)[0] : 1;
    const [win, winDouble, loseDouble, winTriple, loseTriple] = chancesOf(position, mine);
    return 2 * win - 1 + (countsDouble ? winDouble - loseDouble + winTriple - loseTriple : 0);
  }

  /* ---------- Choosing ---------- */

  // Every position you can reach with these dice, once, with the first step that leads there
  function waysToPlay(position, player, dice) {
    const ways = new Map(), seen = new Set();
    const go = (now, left, first) => {
      const steps = left.length && !rules.isDone(now, player) ? rules.listSteps(now, player, left) : [];
      if (!steps.length) {
        const key = now.count.join();
        if (!ways.has(key)) ways.set(key, { position: now, first });
        return;
      }
      for (const [from, die] of steps) {
        const next = rules.copyPosition(now), rest = left.slice();
        rules.step(next, player, from, die);
        rest.splice(rest.indexOf(die), 1);
        const key = next.count.join() + rest.length + rest[0];
        if (seen.has(key)) continue;
        seen.add(key);
        go(next, rest, first ?? `${from}-${die}`);
      }
    };
    go(rules.copyPosition(position), dice, null);
    return [...ways.values()];
  }

  // The value of a position for `mine`, after the best answer of the other player to each of the 21 throws
  function valueAhead(position, mine, countsDouble) {
    if (rules.isDone(position, mine)) return valueOf(position, mine, countsDouble);
    let sum = 0;
    for (let high = 1; high <= 6; high++) {
      for (let low = 1; low <= high; low++) {
        const dice = high === low ? [high, high, high, high] : [high, low];
        let best = -Infinity;
        for (const { position: next } of waysToPlay(position, 1 - mine, dice)) best = Math.max(best, valueOf(next, 1 - mine, countsDouble));
        sum -= best * (high === low ? 1 : 2);
      }
    }
    return sum / 36;
  }

  function chooseStep(table, level, random) {
    const { mistake, ahead } = LEVELS[level], { turn, goal } = table, countsDouble = goal > 0;
    const ways = waysToPlay(table, turn, table.left);
    const noise = () => (random() + random() - 1) * mistake;
    for (const way of ways) way.value = valueOf(way.position, turn, countsDouble) + noise();
    ways.sort((a, b) => b.value - a.value);
    if (ahead && ways.length > 1) {
      const best = ways.slice(0, ahead).filter(({ value }) => value > ways[0].value - .25);
      for (const way of best) way.value = valueAhead(way.position, turn, countsDouble);
      return best.reduce((a, b) => (b.value > a.value ? b : a)).first;
    }
    return ways[0].first;
  }

  // The cube. Someone who is asked should go on with at least a quarter of the chances, because giving up
  // costs a point for sure. So double when the other is close to that point, but not when a double win is likely.
  function chooseCube(table, level, random) {
    const { turn, phase } = table, noise = (random() + random() - 1) * LEVELS[level].mistake;
    const asker = phase === 'answer' ? 1 - turn : turn;
    const value = -valueOf(table, 1 - asker, true) + noise;                // for the one who may double, before the throw
    if (phase === 'answer') return value > .58 ? 'drop' : 'take';
    return value > .42 && value < .95 ? 'double' : 'roll';
  }

  function choose(table, level, random) {
    if (table.phase !== 'move') return rules.allowedMoves(table).length > 1 ? chooseCube(table, level, random) : 'roll';
    return chooseStep(table, level, random) ?? 'pass';
  }

  return { choose, chancesOf };
}

// What the worker needs besides the functions, see makeWorker() in board-match.js
const workerParts = () => `const BRAINS = ${JSON.stringify(BRAINS)};`;

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') {
  globalThis.BRAINS = require('./brains.js').BRAINS;
  module.exports = { makeComputer };
}
