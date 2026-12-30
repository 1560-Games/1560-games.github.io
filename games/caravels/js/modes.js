/*
  Caravels and Cannons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'caravels';

const FEATURES = { hidden: true, asksStart: true, noUndo: true };

const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };

const MODES = {
  classic:  { players: [2] },
  bay:      { players: [2] },
  broadside: { players: [2], variant: true },
  islands:  { players: [2], variant: true },
  flotilla: { players: [2], variant: true },
  fog:      { players: [2], variant: true }
};

// Extra rules to tick for a new game. In the flotilla both always apply, see rules.js.
const EXTRA_RULES = [
  { name: 'fireOn', fits: ({ mode }) => !['broadside', 'flotilla'].includes(mode) },
  { name: 'apart', fits: ({ mode }) => mode !== 'flotilla' }
];

const OPTIONS = [{ name: 'oneTap', only: () => game.mode !== 'broadside' }];
