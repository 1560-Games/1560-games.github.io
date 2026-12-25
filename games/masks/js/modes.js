/*
  Masks and Gables, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'masks';

const FEATURES = { hidden: true };

const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };

const MODES = {
  classic:  { players: [4, 3, 2] },
  short:    { players: [4, 3, 2] },
  faces:    { players: [4, 3, 2], variant: true },
  friendly: { players: [4, 3, 2], variant: true },
  wonders:  { players: [4, 3, 2], variant: true },
  partners: { players: [4], variant: true }
};
