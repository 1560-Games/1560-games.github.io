/*
  Crazy Eights, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of card-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'crazyeights';

const LEVELS = { easy: {}, medium: {}, hard: {} };

const MODES = {
  daily:     { daily: true, players: [3], goals: [0] },
  classic:   { players: [2, 3, 4], goals: [0, 100, 200] },
  actions:   { variant: true, players: [2, 3, 4], goals: [0, 100, 200] },
  pesten:    { variant: true, players: [2, 3, 4], goals: [0, 100, 200] },
  maumau:    { variant: true, players: [2, 3, 4], goals: [0, 100, 200] },
  countdown: { variant: true, players: [2, 3, 4], goals: [0] },
  drawOn:    { variant: true, players: [2, 3, 4], goals: [0, 100, 200] }
};
