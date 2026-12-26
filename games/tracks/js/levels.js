/*
  Tracks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'tracks';

// the id is width x height, d = level e, t or h.
const LEVELS = { easy: '6x7de', medium: '7x8dt', hard: '8x10dt', expert: '9x11dh' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '13x16dt' } }
};

const INPUT = { drag: true };

const LOOK = {
  smallest: 26,
  colours: [
    'var(--paper)',        // paper
    'var(--same)',         // squares with rails
    'var(--line)',         // lines
    'var(--ink)',          // numbers, A and B
    'var(--own)',          // the place picked with the keyboard
    'var(--rail)',         // rails and crosses
    'var(--ink)',          // rails that were there at the start
    'var(--sleeper)',      // the wood under the rails
    'var(--good)',         // while dragging: this comes
    'var(--line)',         // while dragging: this goes
    'var(--wrong)',        // mistakes
    'var(--good)',         // flash at the end
    'var(--wrong-paper)',  // behind a number with a mistake
    // From here on the colours of js/landscape.js, in the order of its list PAINT
    'var(--river)', 'var(--wave)', 'var(--deck)', 'var(--railing)', 'var(--hill)', 'var(--slope)', 'var(--shade)', 'var(--snow)',
    'var(--tunnel)', 'var(--engine)', 'var(--wagon)', 'var(--roof)', 'var(--smoke)', 'var(--fixed)'
  ],
  // The river, the mountains, the numbers and the train: see js/landscape.js
  options: { scenery: { standard: true } },
  rect: (...rectangle) => paintGround(...rectangle),
  drawn: () => drawLandscape(),
  finish: showResult => driveTrain(showResult),
  fixedEdge: () => numbersEdge()
};
