/*
  Singles, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'singles';

// the id is width x height, d = level e or k
const LEVELS = { easy: '5x6de', medium: '6x7dk', hard: '8x9dk', expert: '10x11dk' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '12x15dk' } }
};

const INPUT = {};

const LOOK = {
  smallest: 26,
  colours: [
    'var(--paper)',        // paper
    'var(--paper)',        // not used
    'var(--same)',         // the flash at the end
    'var(--ink)',          // shaded squares and numbers
    'var(--paper)',        // not used
    'var(--faint)',        // numbers under a shaded square
    'var(--line-strong)',  // lines
    'var(--own)',          // the square of the arrow keys
    'var(--wrong)'         // mistakes
  ]
};
