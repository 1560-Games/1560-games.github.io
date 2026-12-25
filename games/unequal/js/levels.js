/*
  Unequal, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'unequal';

// the id is the number of squares in a row, a = neighbours instead of larger and smaller, d = level e, k or x.
// Level r also exists, but then you must guess.
const LEVELS = { easy: '4de', medium: '5dk', hard: '6dk', expert: '6dx' };

const MODES = {
  daily:      { daily: true, levels: LEVELS },
  classic:    { about: 'aboutClassic', levels: LEVELS },
  neighbours: { about: 'aboutNeighbours', rule: 'ruleNeighbours', variant: true, levels: { easy: '4ade', medium: '5adk', hard: '6adk', expert: '6adx' } },
  giant:      { about: 'aboutLarge', variant: true, levels: { medium: '7dk', hard: '7dx', expert: '8dx' } }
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
