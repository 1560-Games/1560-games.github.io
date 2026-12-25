/*
  Sum blocks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'sumblocks';

// the id is the number of squares in a row, d = level e, n, h or x, m = only multiplication.
// Level u also exists, but then you must guess.
const LEVELS = { easy: '4de', medium: '5dn', hard: '6dh', expert: '6dx' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  times:   { about: 'aboutTimes', rule: 'ruleTimes', variant: true, levels: { easy: '4dem', medium: '5dem', hard: '6dnm', expert: '6dhm' } },
  giant:   { about: 'aboutLarge', variant: true, levels: { medium: '7dn', hard: '8dh' } }
};

const INPUT = {
  // Pressing Enter twice changes nothing, but tells the puzzle that the picked square must stay picked after a number
  afterTap: [0x20D, 0x20D],
  numbers: id => Number(id[0])
};

const LOOK = {
  smallest: 30,
  colours: [
    'var(--paper)',        // paper
    'var(--ink)',          // lines and results
    'var(--own)',          // your own numbers
    'var(--same)',         // the square you picked
    'var(--wrong)',        // mistakes
    'var(--ink-soft)'      // notes
  ]
};
