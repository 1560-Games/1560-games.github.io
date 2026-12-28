/*
  Unequal, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'unequal';

// the id is the number of squares in a row, a = neighbours instead of larger and smaller, d = level e, k or x.
// The size does not change how hard the thinking is:
//   e: one sign and one row or column at a time are enough
//   k: also "these two squares share the same two numbers, so the others cannot have those"
//   x: also longer chains: "if this is a 3, then that is a 5, and then..."
// Level r also exists, but then you must guess.
const DAILY = { easy: '4de', medium: '5dk', hard: '6dk', expert: '6dx' };
const DIFFICULTIES = { easy: 'de', medium: 'dk', hard: 'dx' };

const MODES = {
  daily:      { daily: true, levels: DAILY },
  classic:    { about: 'aboutClassic', sizes: { small: '4', medium: '5', large: '6' }, difficulties: DIFFICULTIES,
    formerly: { easy: 'small-easy', medium: 'medium-medium', hard: 'large-medium', expert: 'large-hard' } },
  neighbours: { about: 'aboutNeighbours', rule: 'ruleNeighbours', variant: true,
    sizes: { small: '5a', medium: '6a', large: '7a' }, difficulties: DIFFICULTIES,        // 4 by 4 would always be easy
    formerly: { easy: 'small-easy', medium: 'small-medium', hard: 'medium-medium', expert: 'medium-hard' } },
  giant:      { about: 'aboutLarge', variant: true, sizes: { large: '7', giant: '8' }, difficulties: DIFFICULTIES,
    formerly: { medium: 'large-medium', hard: 'large-hard', expert: 'giant-hard' } }
};

const INPUT = {
  // Pressing Enter twice changes nothing, but tells the puzzle that the picked square must stay picked after a number
  afterTap: [0x20D, 0x20D],
  numbers: id => Number(id[0])
};

const LOOK = {
  smallest: 26,
  colours: [
    'var(--paper)',        // paper
    'var(--ink)',          // squares, and the bars of Neighbours
    'var(--ink)',          // given numbers and signs
    'var(--own)',          // your own numbers
    'var(--wrong)',        // mistakes
    'var(--ink-soft)',     // notes
    'var(--same)',         // the square you picked
    'var(--done)'          // signs you marked as ready
  ]
};
