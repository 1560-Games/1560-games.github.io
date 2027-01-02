/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  random.js: chance, for the games that make their own puzzles. Change it only in games/shared/, and carefully:
  any change in the numbers changes the Daily puzzles of every game that loads this file.
  In a game, index.html loads it before generator.js. In a test: Object.assign(globalThis, require('../../shared/random.js')).
*/

// A dice that always throws the same numbers for the same seed (the method is called mulberry32).
// The Daily puzzle uses the date as seed, so everybody gets the same one. Without a seed every puzzle is new.
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32;
  };
}

const pickFrom = (list, random) => list[Math.floor(random() * list.length)];

// A mixed copy of a list. The list itself stays as it is.
function shuffled(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

if (typeof module !== 'undefined') module.exports = { makeSeededRandom, pickFrom, shuffled };
