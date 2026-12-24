/*
  Klondike, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  games.js: what makes Klondike Klondike, and the variants. All choices are explained at the top of
  solitaire-rules.js. The words are in texts.js: a level's name has the same key as the level itself.
  about: the key of the line below its name. help: the keys of its rules, for "How to play".
*/

// The start of every name we save under. Never change it, or players lose their saved games.
const STORAGE_NAME = 'klondike';

// Column 1 has one card, column 2 has two, and so on. Only the last one is face up.
const stairs = columns => Array.from({ length: columns }, (_, i) => [i, 1]);

const KLONDIKE = { deal: stairs(7), build: 'colour', empty: 'king' };
const help = ['helpGoalUp', 'helpColour', 'helpKing'];

// turns: 2 means that you can go through the draw pile three times
const LEVELS = {
  easy:   makeRules({ ...KLONDIKE, about: 'aboutEasy', help: [...help, 'helpDraw1'], stock: { draw: 1 } }),
  medium: makeRules({ ...KLONDIKE, about: 'aboutMedium', help: [...help, 'helpDraw1', 'helpThrice'], stock: { draw: 1, turns: 2 } }),
  hard:   makeRules({ ...KLONDIKE, about: 'aboutHard', help: [...help, 'helpDraw3'], stock: { draw: 3 } }),
  expert: makeRules({ ...KLONDIKE, about: 'aboutExpert', help: [...help, 'helpDraw3', 'helpThrice'], stock: { draw: 3, turns: 2 } })
};

// One card in the first column, and five face-up cards on all others
const YUKON = { deal: [[0, 1], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5]], lift: 'all', empty: 'king' };

const VARIANTS = {
  open:      makeRules({ ...KLONDIKE, about: 'aboutOpen', help: ['helpOpen', ...help, 'helpDraw3'], deal: stairs(7).map(([down, up]) => [0, down + up]), stock: { draw: 3 } }),
  yukon:     makeRules({ ...YUKON, about: 'aboutYukon', help: ['helpGoalUp', 'helpColour', 'helpAll', 'helpKing', 'helpNoStock'] }),
  russian:   makeRules({ ...YUKON, build: 'suit', about: 'aboutRussian', help: ['helpGoalUp', 'helpSuit', 'helpAll', 'helpKing', 'helpNoStock'] }),
  easthaven: makeRules({ ...KLONDIKE, about: 'aboutEasthaven', help: [...help, 'helpRows'], deal: Array(7).fill([2, 1]), stock: { rows: true, always: true } }),
  double:    makeRules({ ...KLONDIKE, about: 'aboutDouble', help: ['helpDouble', ...help, 'helpDraw1'], decks: 2, deal: stairs(9), stock: { draw: 1 } })
};

// All ways to play, in the order of the start screen. Each has its own saved game.
// daily: one deal per date; the day of the week decides the level
const MODES = {
  daily:    { levels: LEVELS, daily: true },
  classic:  { levels: LEVELS, about: 'aboutClassic' },
  ...variantModes(VARIANTS)       // behind the Variants button, see solitaire-rules.js
};
