/*
  Nonogram, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: other numbers for a level also change the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'nonogram';

// A level that makes a new puzzle, see makePuzzle() in generator.js. It also keeps its size, for the words below it.
const level = options => Object.assign(random => makePuzzle(options, random), { size: options });

// A level that takes one of our own drawings
const drawings = name => Object.assign(random => {
  const rows = rowsOf(PICTURES[name][random(PICTURES[name].length)]);
  return `${rows[0].length}x${rows.length}:${digitsOf(rows)}`;
}, { size: { width: rowsOf(PICTURES[name][0])[0].length, height: rowsOf(PICTURES[name][0]).length } });

const rowsOf = ({ rows }) => rows.trim().split('\n');
const digitsOf = rows => rows.join('').replaceAll('.', '0').replaceAll('#', '1');

// "10 by 15, combine several clues"
const describe = (name, { size: { width: n, height: m } }) => `${t('sizeBy', { n, m })}, ${t(ABOUT_LEVEL[name])}`;

const LEVELS = {
  easy: level({ width: 5, height: 5 }),
  medium: level({ width: 10, height: 10, rounds: [3, 6] }),
  hard: level({ width: 10, height: 15, rounds: [6, 99] }),
  expert: level({ width: 15, height: 15, rounds: [9, 99], full: 55 })
};

const MODES = {
  daily:    { daily: true, levels: LEVELS },
  classic:  { about: 'aboutClassic', levels: LEVELS, describe },
  pictures: { about: 'aboutPictures', rule: 'rulePictures', variant: true, describe, levels: { medium: drawings('medium'), hard: drawings('hard') } },
  colours:  { about: 'aboutColours', rule: 'ruleColours', variant: true, describe, levels: {
    easy: level({ width: 5, height: 5, colours: 2, full: 65 }),
    medium: level({ width: 10, height: 10, colours: 2, full: 65 }),
    hard: level({ width: 10, height: 15, colours: 2, full: 60, rounds: [6, 99] }) } },
  missing:  { about: 'aboutMissing', rule: 'ruleMissing', variant: true, describe, levels: {
    easy: level({ width: 5, height: 5, full: 65, hide: true }),
    medium: level({ width: 10, height: 10, full: 62, hide: true }),
    hard: level({ width: 10, height: 15, full: 60, hide: true }) } },
  giant:    { about: 'aboutGiantMode', variant: true, describe, levels: { giant: level({ width: 20, height: 20, full: 56 }) } }
};

const FILLED = number => `<i class="swatch colour${number}"></i>`;
const CROSS_PICTURE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';

const INPUT = {
  drag: true,
  tools: mode => (mode === 'colours'
    ? [{ name: 'toolFirst', picture: FILLED(1) }, { name: 'toolSecond', picture: FILLED(2) }, { name: 'toolCross', picture: CROSS_PICTURE }]
    : [{ name: 'toolFill', picture: FILLED(1) }, { name: 'toolCross', picture: CROSS_PICTURE }])
};

const LOOK = {
  smallest: 17,
  enlarged: 28,
  follow: true,
  options: { autoCross: { standard: false } },
  // What the drawing was, in the variant "Pictures"
  result() {
    const digits = boardNow().board.picture.join('');
    const drawing = game.mode === 'pictures' && Object.values(PICTURES).flat().find(picture => digitsOf(rowsOf(picture)) === digits);
    return drawing ? t('youDrew', { name: t(drawing.name) }) : '';
  },
  colours: [
    'var(--paper)', 'var(--line)', 'var(--line-strong)',   // the paper, and the thin and thick lines
    'var(--first)', 'var(--second)', 'var(--ink-soft)',    // filled squares, and crosses
    'var(--ink)', 'var(--done)', 'var(--peer)'             // numbers, numbers that are ready, and the stripes behind them
  ]
};
