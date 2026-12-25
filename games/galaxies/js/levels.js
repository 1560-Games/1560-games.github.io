/*
  Galaxies, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'galaxies';

// the id is width x height, d = level n. Level u also exists, but then you must sometimes guess.
const LEVELS = { easy: '5x6dn', medium: '7x8dn', hard: '8x10dn', expert: '10x12dn' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '13x16dn' } }
};

// A tap draws a line, and a drag from a star puts an arrow in a square
const INPUT = { drag: true, dragSecond: true };

const LOOK = {
  smallest: 26,
  colours: [
    'var(--paper)',        // paper
    'var(--galaxy)',       // galaxies that are right
    'var(--galaxy)',       // not used
    'var(--star)',         // stars
    'var(--ink)',          // the edge of a star
    'var(--line)',         // thin lines
    'var(--ink)',          // lines you drew
    'var(--own)',          // arrows
    'var(--accent)'        // the place picked with the keyboard
  ]
};
