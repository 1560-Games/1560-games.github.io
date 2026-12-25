/*
  Dominoes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'dominoes';

const FEATURES = { hidden: true };

const LEVELS = { easy: {}, medium: {}, hard: {} };

const MODES = {
  classic:  { players: [2, 3, 4], goals: [0, 50, 100] },
  block:    { players: [2, 3, 4], goals: [0, 50, 100], variant: true },
  fives:    { players: [2, 3, 4], goals: [50, 100, 200], variant: true },
  threes:   { players: [2, 3, 4], goals: [50, 100, 200], variant: true },
  nines:    { players: [2, 3, 4], goals: [0, 100, 200], variant: true },
  partners: { players: [4], goals: [0, 50, 100], variant: true }
};
