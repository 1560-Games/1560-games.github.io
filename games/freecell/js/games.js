/*
  FreeCell, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  games.js: what makes FreeCell FreeCell, and the variants. All choices are explained at the top of
  solitaire-rules.js. The words are in texts.js: a level's name has the same key as the level itself.
  about: the key of the line below its name, with {n} for the free cells.
  help: the keys of its rules, for "How to play".
*/

// The start of every name we save under. Never change it, or players lose their saved games.
const STORAGE_NAME = 'freecell';

const FREECELL = { deal: [7, 7, 7, 7, 6, 6, 6, 6].map(up => [0, up]), build: 'colour', empty: 'any', limited: true, pcDeal: true };
const help = ['helpGoalUp', 'helpColour', 'helpAnyEmpty', 'helpCells', 'helpLimited'];

const LEVELS = {
  easy:   makeRules({ ...FREECELL, about: 'aboutEasy', help, cells: 5 }),
  medium: makeRules({ ...FREECELL, about: 'aboutMedium', help: [...help, 'helpNumbers'], cells: 4 }),
  hard:   makeRules({ ...FREECELL, about: 'aboutHard', help, cells: 3 }),
  expert: makeRules({ ...FREECELL, about: 'aboutExpert', help, cells: 2, weights: { goal: 9.5, cell: 2, hole: 9, neat: 1.5, loose: 1.5, buried: 4 } })
};

const VARIANTS = {
  bakers:    makeRules({ ...FREECELL, about: 'aboutBakers', help: ['helpGoalUp', 'helpSuit', 'helpAnyEmpty', 'helpCells', 'helpLimited'], build: 'suit', cells: 4 }),
  eightOff:  makeRules({ about: 'aboutEightOff', help: ['helpGoalUp', 'helpSuit', 'helpKing', 'helpCells', 'helpLimited'], deal: Array(8).fill([0, 6]), cells: 8, filled: 4, build: 'suit', empty: 'king', limited: true }),
  seaTowers: makeRules({ about: 'aboutSeaTowers', help: ['helpGoalUp', 'helpSuit', 'helpKing', 'helpCells', 'helpLimited'], deal: Array(10).fill([0, 5]), cells: 4, filled: 2, build: 'suit', empty: 'king', limited: true })
};

// All ways to play, in the order of the start screen. Each has its own saved game.
// daily:    one deal per date; the day of the week decides the level
// byNumber: the level for which the player can type the number of a deal
const MODES = {
  daily:    { levels: LEVELS, daily: true },
  classic:  { levels: LEVELS, about: 'aboutClassic', byNumber: 'medium' },
  ...variantModes(VARIANTS)       // behind the Variants button, see solitaire-rules.js
};
