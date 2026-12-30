/*
  Drums at Dawn, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'drums';

// A turn has many moves here, so online you see more of them again
const FEATURES = { mostShown: 20 };

const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };

const MODES = {
  classic:  { players: [2, 3, 4] },
  short:    { players: [2, 3, 4] },
  battle:   { players: [2, 3, 4], variant: true },
  castle:   { players: [2, 3, 4], variant: true },
  winter:   { players: [2, 3, 4], variant: true },
  partners: { players: [4], variant: true },
  large:    { players: [2, 3, 4], variant: true }
};
