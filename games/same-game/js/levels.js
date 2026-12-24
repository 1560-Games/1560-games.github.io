/*
  Same Game, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'samegame';

// the id is width x height, c = number of colours, s = a group of n blocks gives (n - s) x (n - s) points.
// These boards can always be cleared. With an r at the end that is not sure, so we only use that for Points.
const LEVELS = { easy: '6x8c3s2', medium: '8x10c3s2', hard: '9x12c4s2', expert: '10x14c4s2' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  points:  { about: 'aboutPoints', rule: 'rulePoints', points: true, levels: { easy: '8x10c3s2r', medium: '10x12c4s2r', hard: '10x14c5s2r' } },
  colours: { about: 'aboutColours', variant: true, levels: { easy: '6x8c5s2', medium: '8x10c5s2', hard: '8x12c5s2' } },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '14x18c4s2' } }
};

const INPUT = { oneButton: true };

// A shape for every colour, so you can also play without seeing the colours well. The middle is at 0, 0 and the
// size is 1. Each shape is a list of corners [x, y]; the first colour gets a circle.
const star = (points, inside) => Array.from({ length: points * 2 }, (_, i) => {
  const angle = Math.PI * i / points, far = i % 2 ? inside : 1;
  return [Math.sin(angle) * far, -Math.cos(angle) * far];
});
const SHAPES = [
  null,                                              // circle
  [[0, -1], [1, 0], [0, 1], [-1, 0]],                // diamond
  [[0, -.9], [1, .8], [-1, .8]],                     // triangle
  [[-.8, -.8], [.8, -.8], [.8, .8], [-.8, .8]],      // square
  star(5, .45),                                      // star
  star(4, .3),                                       // sparkle
  [[-1, -.8], [1, -.8], [0, .9]]                     // triangle upside down
];

const LOOK = {
  smallest: 24,
  count: 'score',
  colours: [
    'var(--floor)',        // empty squares
    'var(--one)', 'var(--two)', 'var(--three)', 'var(--four)', 'var(--five)', 'var(--six)', 'var(--seven)',
    'var(--seven)', 'var(--seven)',                  // the puzzle knows nine colours, we use at most seven
    'var(--floor)',        // the middle of the blocks when no group is left
    'var(--chosen)',       // the group you tapped
    'var(--edge)',         // light edge, and the block picked with the keyboard
    'var(--edge)'          // dark edge
  ],
  // The puzzle draws every block as a square with a smaller one in the middle. There we add the shape.
  rect(context, x, y, width, height, colour) {
    if (width !== height || width < 6 || width * 2 > engine.squareSize() || colour < 1 || colour > SHAPES.length) return false;
    const middleX = x + width / 2, middleY = y + width / 2, size = width * .5, corners = SHAPES[colour - 1];
    context.fillStyle = paper.colours[colour];
    context.fillRect(x, y, width, height);
    context.fillStyle = 'rgb(255 255 255 / .6)';
    context.beginPath();
    if (corners) for (const [a, b] of corners) context.lineTo(middleX + a * size, middleY + b * size);
    else context.arc(middleX, middleY, size * .85, 0, 2 * Math.PI);
    context.fill();
    return true;
  }
};
