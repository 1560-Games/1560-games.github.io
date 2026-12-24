/*
  Target number, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  solver.js: calculates, and finds out how a target can be reached. It knows nothing about the page or
  about saved games. The generator uses it to measure how hard a puzzle is, and the hints use it too.
*/

const BIGGEST = 999999;      // no result may be larger, so it always fits on a tile

// One calculation. Gives null if it is not allowed: every result is a whole number of at least 1.
function calculate(a, op, b, limit = BIGGEST) {
  const result = { plus: a + b, minus: a - b, times: a * b, divide: a / b, power: a ** b }[op];
  return Number.isInteger(result) && result >= 1 && result <= limit ? result : null;
}

/*
  Finds the shortest way to the target: the one that uses the fewest numbers.
    tiles:  a list of { value, place }. `place` is where the tile lies, and comes back in the answer.
    ops:    the operations you may use, such as ['plus', 'minus']
    all:    true if every tile must be used
    most:   do not look for ways that use more tiles than this
    limit:  no result on the way may be larger than this
  Returns a list of steps [place, op, place], or null if there is no way. The result of a step lies on the
  second place, just like in the game.

  Trying everything would take millions of calculations. So we do it from two sides. Of every group of up to three
  tiles we write down everything it can make. For a larger group we split it in two, and ask: if the small part
  makes 6 and we want 456, what must the other part make? 450, 462, 76 or 2736. Then we look for those.
*/
function findSteps(tiles, target, { ops, all = false, most = tiles.length, limit = BIGGEST }) {
  // A group of tiles is a number of which every bit is a tile: 0b101 is the first and the third tile.
  const sizeOf = group => { let size = 0; for (; group; group &= group - 1) size++; return size; };
  const everything = 2 ** tiles.length - 1;

  // All ways to split a group in two, with the smallest part first
  function* splits(group) {
    for (let part = (group - 1) & group; part; part = (part - 1) & group) {
      if (sizeOf(part) * 2 <= sizeOf(group)) yield [part, group ^ part];
    }
  }

  // Everything a small group can make when all its tiles are used: a Map from the result to how you get it.
  // How you get it is { place } for a tile, or { a, op, b } where a and b are again such things.
  const made = new Map();
  function resultsOf(group) {
    if (made.has(group)) return made.get(group);
    const results = new Map();
    if (sizeOf(group) === 1) {
      const { value, place } = tiles[Math.log2(group)];
      results.set(value, { place });
    } else for (const [small, large] of splits(group)) {
      for (const [x, wayX] of resultsOf(small)) for (const [y, wayY] of resultsOf(large)) for (const op of ops) {
        for (const [a, wayA, b, wayB] of [[x, wayX, y, wayY], [y, wayY, x, wayX]]) {
          const result = calculate(a, op, b, limit);
          if (result !== null && !results.has(result)) results.set(result, { a: wayA, op, b: wayB });
        }
      }
    }
    made.set(group, results);
    return results;
  }

  // If one part makes x and we want the goal, what must the other part (y) make?
  // The second one of each pair is for x on the right of the sign, the first one for x on the left.
  const otherParts = {
    plus: (x, goal) => [goal - x, goal - x],
    minus: (x, goal) => [x - goal, goal + x],
    times: (x, goal) => [goal / x, goal / x],
    divide: (x, goal) => [x / goal, goal * x],
    power: (x, goal) => [Math.round(Math.log(goal) / Math.log(x)), Math.round(goal ** (1 / x))]
  };

  // How the whole group can make this goal, or undefined
  function findWay(group, goal) {
    if (sizeOf(group) <= 3) return resultsOf(group).get(goal);
    for (const [small, large] of splits(group)) {
      for (const [x, wayX] of resultsOf(small)) for (const op of ops) {
        const [right, left] = otherParts[op](x, goal);
        if (calculate(x, op, right, limit) === goal && right <= limit) {
          const wayY = findWay(large, right);
          if (wayY) return { a: wayX, op, b: wayY };
        }
        if (calculate(left, op, x, limit) === goal && left <= limit) {
          const wayY = findWay(large, left);
          if (wayY) return { a: wayY, op, b: wayX };
        }
      }
    }
  }

  // Turns a way into the list of steps, and gives the last result and its place.
  // Plus and times start with the largest number, because 454 + 2 reads easier than 2 + 454.
  function writeSteps({ a, op, b, place }, steps) {
    if (!op) return tiles.find(tile => tile.place === place);
    let from = writeSteps(a, steps), to = writeSteps(b, steps);
    if ((op === 'plus' || op === 'times') && from.value < to.value) [from, to] = [to, from];
    steps.push([from.place, op, to.place]);
    return { value: calculate(from.value, op, to.value), place: to.place };
  }

  for (let size = all ? tiles.length : 2; size <= most; size++) {
    for (let group = 1; group <= everything; group++) {
      if (sizeOf(group) !== size) continue;
      const way = findWay(group, target), steps = [];
      if (way) { writeSteps(way, steps); return steps; }
    }
  }
  return null;
}
