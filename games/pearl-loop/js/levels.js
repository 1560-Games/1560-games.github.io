/*
  Pearl loop, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'pearlloop';

// the id is width x height, d = level e or t.
const LEVELS = { easy: '6x6de', medium: '6x8dt', hard: '8x10dt', expert: '9x11dt' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '10x13dt' } }
};

const INPUT = { drag: true };

const LOOK = {
  smallest: 26,
  crop: .3,
  line: .05,
  // Pearls with a spot of light. A light one stays light and a dark one dark, also in dark mode.
  circle(context, x, y, radius, fill) {
    if (fill !== 3 && fill !== 4) return false;
    for (const [move, size, colour] of [[0, 1.12, 'var(--pearl-edge)'], [0, 1, fill === 4 ? 'var(--pearl-light)' : 'var(--pearl-dark)'], [.35, .22, fill === 4 ? 'var(--pearl-edge)' : 'var(--pearl-light)']]) {
      context.beginPath();
      context.arc(x - radius * move, y - radius * move, radius * size, 0, 2 * Math.PI);
      context.fillStyle = paper.colours[LOOK.colours.indexOf(colour)];
      context.fill();
    }
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--paper)',        // not used
    'var(--same)',         // the square of the arrow keys
    'var(--loop)',         // the loop and crosses
    'var(--paper)',        // light pearls, see circle()
    'var(--wrong)',        // mistakes
    'var(--line)',         // lines
    'var(--good)',         // flash at the end
    'var(--good)',         // while dragging: this comes
    'var(--line)',         // while dragging: this goes
    'var(--pearl-edge)',   // our own pearls
    'var(--pearl-light)',
    'var(--pearl-dark)'
  ]
};
