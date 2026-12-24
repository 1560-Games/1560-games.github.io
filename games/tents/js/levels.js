/*
  Tents, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'tents';

// the id is width x height, d = level e or t.
const LEVELS = { easy: '7x8de', medium: '8x10de', hard: '8x10dt', expert: '10x13dt' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '14x18dt' } }
};

const INPUT = { drag: true, edges: [.5, .5, 1.5, 1.5] };

const LOOK = {
  smallest: 24,
  colours: [
    'var(--paper)',        // squares you have not decided yet
    'var(--ink-soft)',     // lines and numbers
    'var(--grass)',        // grass
    'var(--trunk)',        // trunk of a tree
    'var(--leaves)',       // leaves of a tree
    'var(--tent)',         // tents
    'var(--wrong)',        // mistakes
    'var(--on-wrong)',     // the sign in a mistake
    'var(--trunk)'         // trunk of a tree with a mistake
  ]
};
