/*
  Haunted mirrors, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'hauntedmirrors';

// The id is width x height, d = how hard the thinking is. The size does not change that:
//   e: one line of sight at a time is enough
//   n: also what several lines of sight have in common
// Level t also exists, but then you must try things out.
const DAILY = { easy: '4x4de', medium: '5x5dn', hard: '5x6dn', expert: '6x7dn' };
const DIFFICULTIES = { easy: 'de', medium: 'dn' };

const MODES = {
  daily:   { daily: true, levels: DAILY },
  classic: { about: 'aboutClassic', sizes: { small: '4x4', medium: '5x5', large: '6x7' }, difficulties: DIFFICULTIES,
    formerly: { easy: 'small-easy', medium: 'medium-easy', hard: 'medium-medium', expert: 'large-medium' } },
  giant:   { about: 'aboutGiantMode', variant: true, sizes: { giant: '7x7' }, difficulties: DIFFICULTIES,
    formerly: { giant: 'giant-medium' } }
};

/* The monsters, drawn around the middle, from -20 to 20. Each is a list of shapes and their colours.
   The same drawings are on the board, above it and on the buttons. */
const EDGE = '#231744';
const EYES = ['M-9-4a3 3.6 0 1 0 6 0a3 3.6 0 1 0-6 0zM3-4a3 3.6 0 1 0 6 0a3 3.6 0 1 0-6 0z', EDGE];
const MONSTERS = {
  G: { name: 'ghost', shapes: [
    ['M0-18C-10-18-15-11-15-2V17L-10 12-5 17 0 12 5 17 10 12 15 17V-2C15-11 10-18 0-18z', '#a9dcf5'],
    EYES, ['M-3 5a3 3.5 0 1 0 6 0a3 3.5 0 1 0-6 0z', EDGE]] },
  V: { name: 'vampire', shapes: [
    ['M0-17C-11-17-16-9-16 0C-16 10-9 17 0 17S16 10 16 0C16-9 11-17 0-17z', '#ffd6d6'],
    ['M-16 1C-17-10-11-18 0-18S17-10 16 1L11-8 5-9 0-3-5-9-11-8z', '#a3123a'],
    ['M-8 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0zM3.2 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0z', EDGE],
    ['M-8 7H8L5.5 13.5 3 8H-3L-5.5 13.5z', EDGE], ['M-7 7.5H-3L-5 12zM3 7.5H7L5 12z', '#fff']] },
  Z: { name: 'zombie', shapes: [
    ['M-13-15H13Q16-15 16-12V12Q16 16 12 16H-12Q-16 16-16 12V-12Q-16-15-13-15z', '#8fce6a'],
    ['M-11.5-8.5L-9.5-10.5 -7-8 -4.5-10.5 -2.5-8.5 -5-6 -2.5-3.5 -4.5-1.5 -7-4 -9.5-1.5 -11.5-3.5 -9-6z', EDGE],
    ['M2.5-8.5L4.5-10.5 7-8 9.5-10.5 11.5-8.5 9-6 11.5-3.5 9.5-1.5 7-4 4.5-1.5 2.5-3.5 5-6z', EDGE],
    ['M-10 5H10V8H-10z', EDGE], ['M1 8H7V11Q7 14 4 14T1 11z', '#e0607a']] }
};
const monsterPicture = letter => `<svg class="sign" viewBox="-20 -20 40 40" aria-hidden="true">${MONSTERS[letter].shapes
  .map(([path, colour]) => `<path d="${path}" style="fill: ${colour}; stroke: none"/>`).join('')}</svg>`;

const INPUT = {
  // Pressing Enter twice changes nothing, but tells the puzzle that the picked square must stay picked
  afterTap: [0x20D, 0x20D],
  numbers: () => 3,
  numberPicture: number => monsterPicture('GVZ'[number - 1]),
  numberName: number => MONSTERS['GVZ'[number - 1]].name,
  startKeys: [65]                                    // the letter A: the puzzle writes letters, see text() below
};

const LOOK = {
  smallest: 0,
  crop: .2,
  line: .07,
  // The puzzle writes G, V or Z, and we draw that monster there. The numbers get the letters of the page.
  text(context, x, y, size, text, colour, align) {
    const monster = MONSTERS[text];
    if (!monster) {
      context.font = `600 ${size}px ${paper.font}`;
      context.fillStyle = paper.colours[colour];
      context.textAlign = align;
      context.textBaseline = 'alphabetic';
      if (align === 'left') x += size * .2;          // how many there are, a little further from its monster
      context.fillText(text, x, y + context.measureText('0').actualBoundingBoxAscent / 2);
      return true;
    }
    context.save();
    context.translate(x, y);
    context.scale(size * 1.6 / 40, size * 1.6 / 40);
    for (const shape of monster.shapes) {
      shape.path ??= new Path2D(shape[0]);
      context.fillStyle = shape[1];
      context.fill(shape.path);
    }
    context.restore();
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--line-strong)',  // lines
    'var(--ink)',          // numbers and mirrors
    'var(--wrong)',        // numbers that cannot be right any more
    'var(--same)',         // the square you picked
    'var(--same)',         // the flash at the end
    'var(--paper)',        // three colours that we do not use, see MONSTERS
    'var(--paper)',
    'var(--paper)',
    'var(--done)'          // numbers you marked as ready
  ]
};
