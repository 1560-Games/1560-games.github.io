/*
  Backgammon, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'backgammon';

// The dice decide who starts
const FEATURES = { facing: true };

const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };

const MODES = {
  classic: { players: [2], goals: [0, 3, 5, 7] },
  hyper:   { players: [2], goals: [0, 3, 5, 7], variant: true },
  nack:    { players: [2], goals: [0, 3, 5, 7], variant: true },
  long:    { players: [2], goals: [0, 3, 5, 7], variant: true },
  dutch:   { players: [2], goals: [0, 3, 5], variant: true },
  tapa:    { players: [2], goals: [0, 3, 5], variant: true }
};

// Extra options in the menu, see board-match-screen.js
const OPTIONS = [{ name: 'autoMove' }];
