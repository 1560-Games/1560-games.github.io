/*
  Flip, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'flip';

// the id is width x height, c = every square turns a cross, r = every square turns another shape.
const LEVELS = { easy: '3x3c', medium: '4x4c', hard: '5x5c', expert: '6x6c' };

// A board where a tap turns the square itself and the squares at these distances. `steps` is a list of [x, y].
// We start with a light board and tap a few squares, so there is always a way back.
const shapes = (size, steps) => random => {
  const cells = size * size;
  const turned = Array.from({ length: cells }, (_, cell) => {
    const x = cell % size, y = Math.floor(cell / size);
    const others = steps.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && a < size && b >= 0 && b < size);
    return [cell, ...others.map(([a, b]) => b * size + a)];
  });
  const board = Array(cells).fill(0);
  while (!board.includes(1)) {
    for (let cell = 0; cell < cells; cell++) if (random(2)) for (const other of turned[cell]) board[other] ^= 1;
  }
  // Simon Tatham's notation: for every square which ones it turns, then the board. Four squares are one hex digit.
  const hex = bits => (bits.join('').padEnd(Math.ceil(bits.length / 4) * 4, '0').match(/.{4}/g))
    .map(four => parseInt(four, 2).toString(16)).join('');
  const shape = turned.flatMap(list => Array.from({ length: cells }, (_, other) => Number(list.includes(other))));
  return `${size}x${size}:${hex(shape)},${hex(board)}`;
};
const DIAGONAL = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];

const SIZES = { easy: 4, medium: 5, hard: 6 };
const describe = level => t('sizeBy', { n: SIZES[level], m: SIZES[level] }) + ', ' + t(ABOUT_LEVEL[level]);
const everySize = steps => Object.fromEntries(Object.entries(SIZES).map(([level, size]) => [level, shapes(size, steps)]));

const MODES = {
  daily:    { daily: true, levels: LEVELS },
  classic:  { about: 'aboutClassic', levels: LEVELS },
  diagonal: { about: 'aboutDiagonal', rule: 'ruleSigns', variant: true, describe, levels: everySize(DIAGONAL) },
  knight:   { about: 'aboutKnight', rule: 'ruleSigns', variant: true, describe, levels: everySize(KNIGHT) },
  mixed:    { about: 'aboutMixed', rule: 'ruleSigns', variant: true, levels: { easy: '3x3r', medium: '4x4r', hard: '5x5r' } },
  giant:    { about: 'aboutGiantMode', variant: true, levels: { giant: '9x9c' } }
};

const INPUT = { oneButton: true };

const LOOK = {
  smallest: 26,
  count: 'moves',
  colours: [
    'var(--seam)',         // the edge, and behind a square that turns over
    'var(--off)',          // dark squares
    'var(--on)',           // light squares
    'var(--seam)',         // lines between the squares
    'var(--sign)',         // the little drawing in a square
    'var(--own)',          // not used
    'var(--alarm)'         // the drawing in the square picked with the keyboard
  ]
};
