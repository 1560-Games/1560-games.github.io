/*
  Bridges, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'bridges';

// the id is width x height, i = percent islands, e = how spread out, m = most bridges side by side, L = no loops, d = level 0 to 2.
const LEVELS = { easy: '7x9i30e10m2d0', medium: '7x9i30e10m2d1', hard: '9x11i30e10m2d1', expert: '9x12i30e10m2d2' };

const MODES = {
  daily:   { rule: 'mostTwo', daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', rule: 'mostTwo', levels: LEVELS },
  noLoops: { about: 'aboutNoLoops', rule: 'ruleNoLoops', variant: true, levels: { easy: '7x9i30e10m2Ld0', medium: '7x9i30e10m2Ld1', hard: '9x11i30e10m2Ld2' } },
  four:    { about: 'aboutFour', rule: 'ruleFour', variant: true, levels: { easy: '7x9i30e10m4d0', medium: '7x9i30e10m4d1', hard: '9x11i30e10m4d2' } }
};

const INPUT = { drag: true };

const LOOK = {
  smallest: 0,
  colours: [
    'var(--paper)',        // paper
    'var(--ink)',          // islands and bridges
    'var(--good)',         // flash at the end
    'var(--line)',         // not used
    'var(--good)',         // while dragging
    'var(--same)',         // an island you marked as ready
    'var(--line)',         // not used
    'var(--line)',         // not used
    'var(--wrong)',        // mistakes
    'var(--same)'          // the island picked with the keyboard
  ]
};
