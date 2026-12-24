/*
  Target number, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: makes the puzzles. The levels are ages, see ages.js.
  Careful after a release: a change here also changes the Daily puzzles.
*/

/*
  One line per age:
    count:   how many numbers you get
    small:   the small numbers go from 1 up to this
    big:     big numbers to pick from, and bigs: how many of them you get
    ops:     the operations you may use
    from, to:  the target lies between these
    needs:   how many numbers the shortest way to the target uses. This decides how hard it is.
    quick:   the same for Timed, where it has to go faster
    limit:   we make the target without going above this on the way
*/
const FOUR_OPS = ['plus', 'minus', 'times', 'divide'];
const LEVELS = {
  age8: { count: 4, small: 10, big: [], bigs: 0, ops: ['plus', 'minus', 'times'], from: 10, to: 50, needs: [2, 3], quick: [2, 2], limit: 100 },
  age10: { count: 5, small: 10, big: [20, 25, 50], bigs: 1, ops: FOUR_OPS, from: 20, to: 200, needs: [3, 3], quick: [2, 3], limit: 500 },
  age12: { count: 6, small: 10, big: [25, 50, 75, 100], bigs: 1, ops: FOUR_OPS, from: 100, to: 500, needs: [3, 4], quick: [3, 3], limit: 1000 },
  age14: { count: 6, small: 10, big: [25, 50, 75, 100], bigs: 2, ops: FOUR_OPS, from: 100, to: 999, needs: [4, 4], quick: [3, 3], limit: 5000 },
  age16: { count: 6, small: 10, big: [12, 25, 37, 50, 62, 75, 87, 100], bigs: 2, ops: FOUR_OPS, from: 100, to: 999, needs: [5, 5], quick: [3, 4], limit: 10000 }
};

// What the variants change in those lines, per age
const ALL_COUNTS = { age8: 3, age10: 4, age12: 4, age14: 5, age16: 6 };        // Use them all: how many numbers
const MAKE24_SMALL = { age8: 6, age10: 9, age12: 10, age14: 13, age16: 13 };    // Make 24: up to which number
// Make 24 for older players: there is no solution with only these operations
const MAKE24_WITHOUT = { age14: ['plus', 'minus'], age16: ['plus', 'minus', 'times'] };

/* ---------- Dice ---------- */

// Dice that always give the same throws for the same starting number (the "seed").
// The Daily puzzle uses the date and the age as seed, so everyone gets the same puzzle without a server.
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32;
  };
}

const pickFrom = (list, random) => list[Math.floor(random() * list.length)];

// Takes some things from a list, never the same place twice
function takeFrom(list, amount, random) {
  const left = [...list];
  return Array.from({ length: amount }, () => left.splice(Math.floor(random() * left.length), 1)[0]);
}

/* ---------- Making a puzzle ---------- */

// The numbers, the big ones first. A small number can be there twice, a big one only once.
function pickNumbers({ count, small, big, bigs }, random) {
  const smalls = Array.from({ length: small * 2 }, (_, i) => (i >> 1) + 1);
  return [...takeFrom(big, bigs, random), ...takeFrom(smalls, count - bigs, random)].sort((a, b) => b - a);
}

// Calculates with some of the numbers, at random. Gives the result and the operations that were used,
// or null if it got stuck. So there is always a way to a target that is made like this.
function playAtRandom(numbers, amount, { ops, limit }, random) {
  const left = takeFrom(numbers, amount, random), used = [];
  while (left.length > 1) {
    const [a, b] = takeFrom([0, 1].map(() => left.splice(Math.floor(random() * left.length), 1)[0]), 2, random);
    const op = pickFrom(ops, random);
    // Times 1, divided by 1 and the power of 1 change nothing, so they make a dull puzzle
    const dull = op === 'times' || op === 'power' ? a === 1 || b === 1 : op === 'divide' && b === 1;
    const result = dull ? null : calculate(a, op, b, limit);
    if (result === null) return null;
    left.push(result);
    used.push(op);
  }
  return { target: left[0], used };
}

// Makes a puzzle: { numbers, target, ops, broken }. `kind` is a mode from game.js, for its rules.
// With a seed you always get the same one.
function makePuzzle(age, kind = {}, seed) {
  const random = seed === undefined ? Math.random : makeSeededRandom(seed);
  const level = { ...LEVELS[age] };
  let [least, most] = kind.timed ? level.quick : level.needs;
  if (kind.powers) {
    level.ops = [...level.ops, 'power'];
    least = most = Math.min(least, 4);      // with five numbers there is nearly always a way without a power
  }
  if (kind.all) {
    level.count = ALL_COUNTS[age];
    level.bigs = Math.min(level.bigs, level.count - 3);
    least = most = level.count;
  }
  if (kind.make24) {
    Object.assign(level, { count: 4, small: MAKE24_SMALL[age], bigs: 0, from: 24, to: 24 });
    least = most = 4;
  }

  // Usually a few dozen tries are enough. If it really does not work out, any puzzle that can be solved is good.
  for (let tries = 0; ; tries++) {
    const broken = kind.broken ? pickFrom(level.ops, random) : null;
    const ops = level.ops.filter(op => op !== broken);
    const numbers = pickNumbers(level, random);
    const needs = least + Math.floor(random() * (most - least + 1));
    const played = playAtRandom(numbers, needs, { ops, limit: level.limit }, random);
    if (!played || played.target < level.from || played.target > level.to) continue;
    const { target, used } = played, puzzle = { numbers, target, ops, broken };
    if (numbers.includes(target) && !kind.make24) continue;
    if (tries > 5000) return puzzle;

    const tiles = numbers.map((value, place) => ({ value, place }));
    if (kind.powers) {
      // The power must be worth it: without it you need more numbers
      if (!used.includes('power') || findSteps(tiles, target, { ops: FOUR_OPS, most: needs })) continue;
    }
    if (kind.make24) {
      const without = MAKE24_WITHOUT[age];
      if (without && findSteps(tiles, target, { ops: without, all: true })) continue;
    }
    // Not too easy: there may be no shorter way
    if (!kind.all && !kind.make24 && findSteps(tiles, target, { ops, most: needs - 1 })) continue;
    return puzzle;
  }
}
