/*
  Rummy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of card-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'rummy';

const LEVELS = { easy: {}, medium: {}, hard: {} };

const MODES = {
  daily:    { daily: true, players: [3], goals: [0] },
  classic:  { players: [2, 3, 4], goals: [0, 100, 200] },
  gin:      { variant: true, players: [2], goals: [0, 50, 100] },
  jokers:   { variant: true, players: [2, 3, 4], goals: [0, 200, 500] },
  highAces: { variant: true, players: [2, 3, 4], goals: [0, 100, 200] },
  allAtOnce: { variant: true, players: [2, 3, 4], goals: [0, 100, 200] }
};
