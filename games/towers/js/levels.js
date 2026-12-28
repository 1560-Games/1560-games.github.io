/*
  Towers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'towers';

// the id is the number of towers in a row, d = level e, h or x. The size does not change how hard the thinking is:
//   e: one number at the edge and one row or column at a time are enough
//   h: also working out every way to fill a row that fits the numbers at its edge
//   x: also longer chains: "if this is a 3, then that is a 5, and then..."
// Level u also exists, but then you must guess.
const DAILY = { easy: '4de', medium: '5de', hard: '5dh', expert: '6dh' };
const DIFFICULTIES = { easy: 'de', medium: 'dh', hard: 'dx' };

const MODES = {
  daily:   { daily: true, levels: DAILY },
  classic: { about: 'aboutClassic', sizes: { small: '4', medium: '5', large: '6' }, difficulties: DIFFICULTIES,
    formerly: { easy: 'small-easy', medium: 'medium-easy', hard: 'medium-medium', expert: 'large-medium' } },
  giant:   { about: 'aboutSeven', variant: true, sizes: { giant: '7' }, difficulties: DIFFICULTIES,
    formerly: { easy: 'giant-easy', medium: 'giant-medium', hard: 'giant-hard' } }
};

const INPUT = {
  // Pressing Enter twice changes nothing, but tells the puzzle that the picked square must stay picked after a number
  afterTap: [0x20D, 0x20D],
  numbers: id => Number(id[0])
};

const LOOK = {
  smallest: 20,
  options: { flat: { env: 'TOWERS_2D', on: 'y', off: 'n', standard: false } },
  colours: [
    'var(--paper)',        // paper
    'var(--ink)',          // lines and given numbers
    'var(--own)',          // your own numbers
    'var(--same)',         // the square you picked
    'var(--wrong)',        // mistakes
    'var(--ink-soft)',     // notes
    'var(--done)'          // clues you marked as ready
  ]
};
