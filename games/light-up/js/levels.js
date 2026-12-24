/*
  Light Up, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'lightup';

// the id is width x height, b = percent walls, s = how the walls mirror each other, d = level 0 or 1. Level 2 also exists, but then you must sometimes guess.
const LEVELS = { easy: '7x7b20s4d0', medium: '7x9b20s2d1', hard: '9x11b20s2d1', expert: '10x13b20s2d1' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  fewWalls:  { about: 'aboutFewWalls', variant: true, levels: { easy: '7x9b10s2d0', medium: '8x10b10s2d1', hard: '10x13b10s2d1' } },
  manyWalls: { about: 'aboutManyWalls', variant: true, levels: { easy: '7x9b35s2d0', medium: '8x10b35s2d1', hard: '10x13b35s2d1' } },
  giant:     { about: 'aboutGiantMode', variant: true, levels: { giant: '14x18b20s2d1' } }
};

const INPUT = {};

const LOOK = {
  smallest: 26,
  colours: [
    'var(--floor)',        // dark squares
    'var(--line)',         // thin lines
    'var(--wall)',         // walls and dots
    'var(--lamp)',         // lamps, and numbers on the walls
    'var(--lit)',          // lit squares
    'var(--alarm)',        // mistakes
    'var(--own)'           // the square picked with the keyboard
  ]
};
