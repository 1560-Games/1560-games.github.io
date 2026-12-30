/*
  Dunes and Dikes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'dunes';

// Building and trading takes many moves, so online you see more of them again
const FEATURES = { mostShown: 14 };

const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };

const MODES = {
  classic: { players: [4, 3, 2] },
  short:   { players: [4, 3, 2] },
  calm:    { players: [4, 3, 2], variant: true },
  steady:  { players: [4, 3, 2], variant: true },
  mist:    { players: [4, 3, 2], variant: true },
  lagoon:  { players: [4, 3, 2], variant: true },
  large:   { players: [4, 3, 2], variant: true }
};
