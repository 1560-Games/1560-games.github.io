/*
  Filling, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'filling';

// the id is width x height. The puzzle has no levels of its own: a larger board has larger areas to work out.
const LEVELS = { easy: '5x6', medium: '7x8', hard: '8x10', expert: '9x12' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '11x15' } }
};

const INPUT = {
  drag: true, oneButton: true, edges: [.5, .5, .5, .5],
  numbers: id => Math.min(9, Math.max(...id.split('x'))),      // no area is larger than this
  noNotes: true,
  eraseKey: 48                                                 // the key 0. Backspace only lets go of the squares
};

const LOOK = {
  smallest: 26,
  colours: [
    'var(--paper)',        // paper
    'var(--ink)',          // lines and given numbers
    'var(--same)',         // the squares you picked
    'var(--ready)',        // areas that are complete
    'var(--too-large)',    // areas that are too large
    'var(--own)',          // your own numbers
    'var(--accent)'        // the square of the arrow keys
  ]
};
