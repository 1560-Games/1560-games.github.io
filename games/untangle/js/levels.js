/*
  Untangle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'untangle';

// the id is the number of points.
const LEVELS = { easy: '7', medium: '11', hard: '16', expert: '22' };
const describe = (level, id) => t('points', { n: id });

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', describe, levels: LEVELS },
  giant:   { about: 'aboutGiantTangle', describe, variant: true, levels: { giant: '32' } }
};

// A drag that goes past the edge of the board stops there
const INPUT = { oneButton: true, drag: true, dragOnly: true, edges: [0, 0, 0, 0] };

const LOOK = {
  smallest: 0,
  count: 'moves',
  unit: 1.5,               // makes the points big enough for a finger: 18 pixels wide, and you can miss them by 9
  options: { crossings: { standard: true } },        // gives the board the class "crossings", see style.css
  colours: [
    'var(--paper)',        // outside the board
    'var(--paper)',        // paper
    'var(--rope)',         // lines
    'var(--crossed)',      // lines that cross another one
    'var(--rope)',         // the edge of a point
    'var(--knot)',         // points
    'var(--held)',         // the point you hold
    'var(--linked)',       // the points that are tied to it
    'var(--same)',         // flash at the end
    'var(--paper)'         // the same
  ]
};
