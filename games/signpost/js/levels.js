/*
  Signpost, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'signpost';

// the id is width x height, c = the route goes from corner to corner.
const LEVELS = { easy: '4x4c', medium: '5x5c', hard: '6x6c', expert: '7x8c' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  freeStart: { about: 'aboutFreeStart', variant: true, levels: { easy: '4x5', medium: '5x6', hard: '6x7' } },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '9x11c' } }
};

const INPUT = { drag: true, pick: true };

// Every piece of route gets its own colour: 15 of them, but no red, because that is a mistake. The first is for numbers.
const ROUTE = ['var(--paper)', ...Array.from({ length: 15 }, (_, i) => 40 + (8 + i * 4) % 15 * 20)
  .map(hue => `light-dark(hsl(${hue} 75% 82%), hsl(${hue} 42% 34%))`)];
const mixed = (part, other) => ROUTE.map(colour => `color-mix(in srgb, ${colour} ${part}%, ${other})`);

const LOOK = {
  smallest: 0,
  colours: [
    'var(--paper)',        // paper
    'var(--line)',         // not used
    'var(--line)',         // not used
    'var(--line)',         // lines
    'var(--own)',          // the square picked with the keyboard
    'var(--wrong)',        // mistakes
    'var(--own)',          // the arrow you drag from
    'var(--ink)',          // arrows
    'var(--line)',         // squares you cannot go to
    'var(--ink)',          // numbers you found
    'var(--own)',          // given numbers
    'var(--own)',          // the same, when the square is ready
    ...ROUTE,
    ...mixed(65, 'var(--ink)'),      // arrows of squares that are ready
    ...mixed(80, 'var(--ink)'),      // arrows of squares you cannot go to
    ...mixed(50, 'var(--paper)')     // those squares themselves
  ]
};
