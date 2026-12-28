/*
  Sum blocks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'sumblocks';

// the id is the number of squares in a row, d = level e, n, h or x, m = only multiplication.
// The size does not change how hard the thinking is:
//   e: which numbers can stand in this block at all
//   n: also in which of its squares each of those numbers can stand
//   h: also which numbers a block surely needs in a row, so that the rest of that row cannot have them
//   x: also longer chains: "if this is a 3, then that is a 5, and then..."
// Level u also exists, but then you must guess.
const DAILY = { easy: '4de', medium: '5dn', hard: '6dh', expert: '6dx' };

const MODES = {
  daily:   { daily: true, levels: DAILY },
  classic: { about: 'aboutClassic', sizes: { small: '4', medium: '5', large: '6' },
    difficulties: { easy: 'de', medium: 'dn', hard: 'dh', expert: 'dx' },
    formerly: { easy: 'small-easy', medium: 'medium-medium', hard: 'large-hard', expert: 'large-expert' } },
  times:   { about: 'aboutTimes', rule: 'ruleTimes', variant: true, sizes: { small: '4', medium: '5', large: '6' },
    difficulties: { easy: 'dem', medium: 'dnm', hard: 'dhm' },
    formerly: { easy: 'small-easy', medium: 'medium-easy', hard: 'large-medium', expert: 'large-hard' } },
  giant:   { about: 'aboutLarge', variant: true, sizes: { large: '7', giant: '8' },
    difficulties: { easy: 'de', medium: 'dn', hard: 'dh' }, formerly: { medium: 'large-medium', hard: 'giant-hard' } }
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
