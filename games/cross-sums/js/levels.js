/*
  1560 Games Cross sums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: other numbers for a level also change the Daily puzzles from that moment on.
*/

// Do not change this name after release: players would lose their saved games and best times.
const STORAGE_NAME = 'crosssums';

// A level makes a new puzzle, see makePuzzle() in generator.js. It also keeps its size, for the words below it.
const level = options => Object.assign(random => makePuzzle(options, random), { size: options });

// "7 by 7, combine several clues". The dark edge with the sums does not count.
const describe = (name, { size: { width, height } }) => `${t('sizeBy', { n: width - 1, m: height - 1 })}, ${t(ABOUT_LEVEL[name])}`;

const LEVELS = {
  easy:   level({ width: 6, height: 6, dark: 20, longest: 4, rounds: [1, 7] }),
  medium: level({ width: 8, height: 8, dark: 25, longest: 5, rounds: [6, 11] }),
  hard:   level({ width: 10, height: 10, dark: 28, longest: 6, rounds: [11, 17] }),
  expert: level({ width: 10, height: 13, dark: 27, longest: 7, rounds: [17, 99] })
};

const MODES = {
  daily:    { daily: true, levels: LEVELS },
  classic:  { about: 'aboutClassic', levels: LEVELS, describe },
  products: { about: 'aboutProducts', rule: 'ruleProducts', variant: true, describe, levels: {
    easy:   level({ width: 6, height: 6, dark: 20, longest: 3, rounds: [1, 4], product: true }),
    medium: level({ width: 8, height: 8, dark: 25, longest: 4, rounds: [3, 7], product: true }),
    hard:   level({ width: 10, height: 10, dark: 28, longest: 4, rounds: [6, 99], product: true }) } },
  even:     { about: 'aboutEven', rule: 'ruleEven', variant: true, describe, levels: {
    easy:   level({ width: 6, height: 6, dark: 12, longest: 5, rounds: [1, 8], even: true }),
    medium: level({ width: 8, height: 8, dark: 20, longest: 6, rounds: [8, 15], even: true }),
    hard:   level({ width: 10, height: 10, dark: 20, longest: 8, rounds: [15, 99], even: true }) } },
  missing:  { about: 'aboutMissing', rule: 'ruleMissing', variant: true, describe, levels: {
    easy:   level({ width: 6, height: 6, dark: 20, longest: 4, rounds: [1, 10], hide: 20 }),
    medium: level({ width: 8, height: 8, dark: 25, longest: 5, rounds: [9, 16], hide: 20 }),
    hard:   level({ width: 10, height: 10, dark: 28, longest: 6, rounds: [14, 99], hide: 20 }) } },
  giant:    { about: 'aboutGiantMode', variant: true, describe, levels: { giant: level({ width: 15, height: 15, dark: 30, longest: 7, rounds: [1, 99] }) } }
};

// Pick a square with a tap, and then type a digit
const INPUT = { oneButton: true, numbers: () => 9 };

const LOOK = {
  smallest: 26,
  enlarged: 40,
  options: { showGroups: { standard: true } },
  colours: [
    'var(--paper)', 'var(--line)', 'var(--line-strong)',                             // white squares, thin and thick lines
    'var(--dark-square)', 'var(--on-dark)', 'var(--soft-on-dark)', 'var(--wrong-on-dark)',     // dark squares with their sums
    'var(--ink)', 'var(--wrong)', 'var(--peer)', 'var(--same)', 'var(--own)',        // digits, mistakes, marks and notes
    'var(--even)'                                                                    // the rings, in the variant "Even and odd"
  ]
};
