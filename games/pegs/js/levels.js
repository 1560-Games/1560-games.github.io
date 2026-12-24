/*
  Pegs, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'pegs';

// the id is width x height and the kind of board. For "random" the board is another one every time.
const LEVELS = { easy: '5x5random', medium: '6x6random', hard: '7x7random', expert: '8x8random' };

// The classic boards are always the same, except that the first hole of the octagon moves around.
const BOARDS = { easy: '5x7cross', medium: '7x7cross', hard: '7x7octagon', expert: '7x9cross' };

// Old and new figures on the classic board: P is a peg, H a hole and O is outside the board
const figure = (...rows) => '7x7cross:' + rows.join('');
const FIGURES = {
  cross:     figure('OOHHHOO', 'OOHPHOO', 'HHPPPHH', 'HHHPHHH', 'HHHPHHH', 'OOHHHOO', 'OOHHHOO'),
  plus:      figure('OOHHHOO', 'OOHPHOO', 'HHHPHHH', 'HPPPPPH', 'HHHPHHH', 'OOHPHOO', 'OOHHHOO'),
  fireplace: figure('OOPPPOO', 'OOPPPOO', 'HHPPPHH', 'HHPHPHH', 'HHHHHHH', 'OOHHHOO', 'OOHHHOO'),
  pyramid:   figure('OOHHHOO', 'OOHPHOO', 'HHPPPHH', 'HPPPPPH', 'PPPPPPP', 'OOHHHOO', 'OOHHHOO'),
  arrow:     figure('OOHPHOO', 'OOPPPOO', 'HPPPPPH', 'HHHPHHH', 'HHHPHHH', 'OOPPPOO', 'OOPPPOO'),
  diamond:   figure('OOHPHOO', 'OOPPPOO', 'HPPPPPH', 'PPPHPPP', 'HPPPPPH', 'OOPPPOO', 'OOHPHOO')
};

const MODES = {
  daily:    { daily: true, levels: LEVELS },
  classic:  { about: 'aboutClassic', levels: BOARDS },
  surprise: { about: 'aboutSurprise', levels: LEVELS },
  figures:  { about: 'aboutFigures', variant: true, levels: FIGURES, describe: (level, id) => t('pegs', { n: id.match(/P/g).length }) }
};

const INPUT = { oneButton: true, drag: true, pick: true };

const LOOK = {
  smallest: 0,
  count: 'pegsLeft',
  colours: [
    'var(--wood)',         // the board
    'var(--light)',        // light edges
    'var(--hole)',         // dark edges and holes
    'var(--peg)',          // pegs
    'var(--picked)'        // the peg picked with the keyboard
  ]
};
