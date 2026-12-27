/*
  Tracks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'tracks';

// The id is width x height, d = how hard the thinking is (the size does not change that), l = which landscapes there can be.
//   e: counting the squares in a row, and following the rails
//   t: also "this row has room for one more, so these rails must go on here"
//   h: also "the railway goes in and out of this corner, so an even number of rails must cross its edge"
// The landscapes are 1 for a river, 2 for mountains and 4 for crossings, added up. Not every puzzle gets all of them.
const LANDSCAPES = { rivers: 1, mountains: 2, crossings: 4 };
const DAILY = { easy: '6x7del7', medium: '7x8dtl7', hard: '8x10dtl7', expert: '9x11dhl7' };

// What a mode with sizes needs. The player chooses the landscapes in the New game pop-up.
const CHOOSE = {
  difficulties: { easy: 'de', medium: 'dt', hard: 'dh' },
  choices: Object.keys(LANDSCAPES),
  withChoices(id, chosen) {
    const sum = Object.entries(LANDSCAPES).reduce((total, [name, number]) => total + (chosen[name] === false ? 0 : number), 0);
    return sum ? `${id}l${sum}` : id;
  }
};

const MODES = {
  daily:   { daily: true, levels: DAILY },
  classic: { about: 'aboutClassic', sizes: { small: '7x7', medium: '8x10', large: '9x11' }, ...CHOOSE,
    formerly: { easy: 'small-easy', medium: 'small-medium', hard: 'medium-medium', expert: 'large-hard' } },
  giant:   { about: 'aboutGiantMode', variant: true, sizes: { giant: '13x16' }, ...CHOOSE, formerly: { giant: 'giant-medium' } }
};

const INPUT = {
  drag: true,
  refused: (x, y) => whyNoRails(x, y)               // in js/landscape.js
};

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
  // The river, the mountains, the crossings, the numbers and the train: see js/landscape.js
  rect: (...rectangle) => paintGround(...rectangle),
  drawn: () => { drawTrainButton(); drawLandscape(); },
  finish: showResult => driveTrain(showResult),
  fixedEdge: () => numbersEdge()
};
