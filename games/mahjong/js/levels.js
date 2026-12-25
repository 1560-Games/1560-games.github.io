/*
  Mahjong, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: other layouts for a level also change the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'mahjong';

// A level takes one of its layouts, and deals a board that can be cleared
const level = (names, kind = 'pairs') => Object.assign(random => dealBoard(names[random(names.length)], kind, random), { names });

// "80 tiles, a bit of thinking"
const describe = (name, { names }) => `${t('tiles', { n: readLayout(names[0]).tiles.length })}, ${t(ABOUT_LEVEL[name])}`;

const EASY = ['hill', 'cross', 'gate'], MEDIUM = ['pyramid', 'diamond', 'ring'], HARD = ['temple', 'ship', 'bridges'], EXPERT = ['mountain', 'jewel', 'fort'];
const levelsOf = kind => ({ easy: level(EASY, kind), medium: level(MEDIUM, kind), hard: level(HARD, kind) });
const LEVELS = { ...levelsOf('pairs'), expert: level(EXPERT) };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS, describe },
  ten:     { about: 'aboutTen', rule: 'ruleTen', variant: true, levels: levelsOf('ten'), describe },
  paths:   { about: 'aboutPaths', rule: 'rulePaths', variant: true, describe,
             levels: { easy: level(['flatEasy'], 'paths'), medium: level(['flatMedium'], 'paths'), hard: level(['flatHard'], 'paths') } },
  hidden:  { about: 'aboutHidden', rule: 'ruleHidden', variant: true, levels: levelsOf('hidden'), describe },
  giant:   { about: 'aboutTurtle', variant: true, levels: { giant: level(['turtle']) }, describe }
};

const INPUT = { oneButton: true };

const LOOK = {
  smallest: 28,
  enlarged: 40,
  count: 'tilesLeft',
  options: { dimmed: { standard: false } },
  colours: [
    'var(--tile)', 'var(--tile-side)', 'var(--tile-edge)', 'var(--tile-back)',
    'var(--accent)', 'var(--wrong)',                       // the tile you picked, and one that is stuck
    '#1d5fa8', '#c5283d', '#1b8048', '#2b2540', '#d9860b'  // the drawings: blue, red, green, black and yellow
  ]
};
