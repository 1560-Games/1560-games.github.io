/*
  Slant, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'slant';

// the id is width x height, d = level e or h.
const LEVELS = { easy: '5x6de', medium: '7x9de', hard: '8x10dh', expert: '10x13dh' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '14x18dh' } }
};

const INPUT = {};

const LOOK = {
  smallest: 26,
  crop: .55,
  outline: .05,
  // The lines between the squares are one pixel wide in the puzzle. That is too thin for a sharp screen.
  rect(context, x, y, width, height, colour) {
    const thick = Math.max(1, Math.round(engine.squareSize() * .035));
    if (colour !== 1 || (width > 1 && height > 1)) return false;
    context.fillStyle = paper.colours[1];
    context.fillRect(x - (width === 1 ? (thick - 1) / 2 : 0), y - (height === 1 ? (thick - 1) / 2 : 0), Math.max(width, thick), Math.max(height, thick));
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--line)',         // lines between the squares, and the flash at the end
    'var(--ink)',          // numbers
    'var(--stroke)',       // slanted lines and the edges of the circles
    'var(--stroke)',       // the same
    'var(--wrong)',        // mistakes
    'var(--same)',         // the square of the arrow keys
    'var(--paper)'         // squares with a line
  ]
};
