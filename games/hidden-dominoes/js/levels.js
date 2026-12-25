/*
  Hidden dominoes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'hiddendominoes';

// the id is the highest number on the dominoes, d = level t, b, h or e.
// Level e takes too long to make on a phone. Level a also exists, but then there can be more than one solution.
const LEVELS = { easy: '4dt', medium: '5db', hard: '6dh', expert: '7dh' };
const describe = (level, id) => `${t('upTo', { n: parseInt(id) })}, ${t(ABOUT_LEVEL[level])}`;

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', describe, levels: LEVELS },
  giant:   { about: 'aboutGiantMode', describe, variant: true, levels: { giant: '9db' } }
};

const INPUT = { between: true, digits: id => parseInt(id) };

const LOOK = {
  smallest: 26,
  // The lines between two squares are one pixel, which you cannot see on a sharp screen
  rect(context, x, y, width, height, colour) {
    if (colour !== 5) return false;
    const more = Math.ceil(context.canvas.width / 400);
    context.fillStyle = paper.colours[colour];
    if (width < height) context.fillRect(x - more, y, width + 2 * more, height);
    else context.fillRect(x, y - more, width, height + 2 * more);
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--ink)',          // numbers
    'var(--domino)',       // dominoes
    'var(--double)',       // two dominoes that are the same
    'var(--ink)',          // numbers on a domino
    'var(--own)',          // lines: no domino here
    'var(--lit)',          // the numbers you light up
    'var(--lit)'           // the second one
  ]
};
