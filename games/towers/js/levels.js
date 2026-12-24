/*
  Towers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'towers';

// the id is the number of towers in a row, d = level e, h or x. Level u also exists, but then you must guess.
const LEVELS = { easy: '4de', medium: '5de', hard: '5dh', expert: '6dh' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutSeven', variant: true, levels: { easy: '7de', medium: '7dh', hard: '7dx' } }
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
