/*
  Tents, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'tents';

// The id is width x height, d = how hard the thinking is: e or t. The size does not change that:
//   e: one number, or one tree and the squares around it, is enough
//   t: also working out every way to place the tents of a row, and what all those ways have in common
const DAILY = { easy: '7x8de', medium: '8x10dt', hard: '8x10dt', expert: '10x13dt' };
const DIFFICULTIES = { easy: 'de', medium: 'dt' };

const MODES = {
  daily:   { daily: true, levels: DAILY },
  classic: { about: 'aboutClassic', sizes: { small: '7x8', medium: '8x10', large: '10x13' }, difficulties: DIFFICULTIES,
    formerly: { easy: 'small-easy', medium: 'medium-easy', hard: 'medium-medium', expert: 'large-medium' } },
  giant:   { about: 'aboutGiantMode', variant: true, sizes: { giant: '14x18' }, difficulties: DIFFICULTIES,
    formerly: { giant: 'giant-medium' } }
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
