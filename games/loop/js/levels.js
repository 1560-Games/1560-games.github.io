/*
  Loop, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'loop';

// the id is width x height, t = the shape of the tiles (the list GRIDLIST in upstream/loopy.c, from 0), d = level e, n, t or h.
const LEVELS = { easy: '5x7t0de', medium: '7x9t0dn', hard: '8x11t0dt', expert: '10x13t0dh' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  honeycomb: { about: 'aboutHoneycomb', variant: true, noSize: true, levels: { easy: '4x6t2de', medium: '5x6t2dn', hard: '6x7t2dh' } },
  triangles: { about: 'aboutTriangles', variant: true, noSize: true, levels: { easy: '5x6t1de', medium: '6x8t1dn', hard: '7x10t1dh' } },
  pentagons: { about: 'aboutPentagons', variant: true, noSize: true, levels: { easy: '3x4t4de', medium: '4x5t4dn', hard: '5x6t4dh' } },
  octagons:  { about: 'aboutOctagons', variant: true, noSize: true, levels: { easy: '3x4t6de', medium: '4x5t6dn', hard: '4x5t6dh' } },
  penrose:   { about: 'aboutPenrose', variant: true, noSize: true, levels: { easy: '6x8t12de', medium: '8x10t12dn', hard: '10x12t12dh' } },
  hats:      { about: 'aboutHats', variant: true, noSize: true, levels: { easy: '6x6t16de', medium: '6x8t16dn', hard: '6x8t16dh' } },
  giant:     { about: 'aboutGiantMode', variant: true, levels: { giant: '14x18t0dt' } }
};

const INPUT = {};

const LOOK = {
  smallest: 24,
  colours: [
    'var(--paper)',        // paper
    'var(--ink)',          // the loop, points and clues
    'var(--line)',         // lines you have not decided yet
    'var(--good)',         // flash at the end
    'var(--wrong)',        // mistakes
    'var(--done)',         // clues that have all their lines
    'var(--line)'          // lines you crossed out
  ]
};
