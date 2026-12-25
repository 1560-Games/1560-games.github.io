/*
  Net, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'net';

// the id is width x height, b = the chance of a wall between two tiles, w = the cables go on past the edge.
const LEVELS = { easy: '5x6', medium: '6x8', hard: '8x10', expert: '9x12' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  walls:   { about: 'aboutWalls', rule: 'ruleWalls', variant: true, levels: { easy: '6x7b0.2', medium: '8x10b0.2', hard: '10x13b0.2' } },
  roundTheEdge: { about: 'aboutRoundTheEdge', rule: 'ruleRoundTheEdge', variant: true, levels: { easy: '5x5w', medium: '6x7w', hard: '7x9w' } },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '14x18' } }
};

const INPUT = {};

const LOOK = {
  smallest: 26,
  outline: .05,            // makes the cables thicker
  colours: [
    'var(--paper)',        // tiles
    'var(--same)',         // tiles you locked
    'var(--line)',         // lines between the tiles
    'var(--ink)',          // cables, and the block in the middle
    'var(--lamp-off)',     // lamps that are not connected
    'var(--power)',        // cables and lamps that are connected
    'var(--wall)',         // walls
    'var(--wrong)'         // mistakes
  ]
};
