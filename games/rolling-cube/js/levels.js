/*
  Rolling cube, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'rollingcube';

// the id is a letter for the solid, then the size of the board: c = cube, t = 4 faces, o = 8 faces, i = 20 faces.
const LEVELS = { easy: 'c3x3', medium: 'c4x4', hard: 'c5x5', expert: 'c6x6' };

const describe = (level, id) => {
  const [n, m] = id.match(/\d+/g).map(Number);
  // A board of triangles is a hexagon: the two numbers say how long its sides are
  return id[0] === 'c' ? t('sizeBy', { n, m }) : t('triangles', { n: n * n + m * m + 4 * n * m });
};

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', describe, levels: LEVELS },
  four:    { about: 'aboutFour', describe, variant: true, levels: { easy: 't1x2', medium: 't2x3', hard: 't3x3' } },
  eight:   { about: 'aboutEight', describe, variant: true, levels: { easy: 'o2x2', medium: 'o2x3', hard: 'o3x3' } },
  twenty:  { about: 'aboutTwenty', describe, variant: true, levels: { medium: 'i3x3', hard: 'i4x4' } },
  giant:   { about: 'aboutGiantMode', describe, variant: true, levels: { giant: 'c9x9' } }
};

// A swipe rolls the solid, and so does a tap beside it. See before_press() in puzzles/cube.c.
const INPUT = { oneButton: true, drag: true };

const LOOK = {
  smallest: 0,             // you can swipe anywhere, so the squares may be small
  count: 'moves',
  outline: .05,
  colours: [
    'var(--paper)',        // paper, empty squares and faces without paint
    'var(--edge)',         // lines
    'var(--paint)'         // paint
  ]
};
