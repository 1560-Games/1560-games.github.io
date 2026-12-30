/*
  Banners and Borders, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'borders';

// A turn has many moves here, so online you see more of them again
const FEATURES = { mostShown: 20 };

const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };

const MODES = {
  classic:  { players: [4, 3, 2] },
  short:    { players: [4, 3, 2] },
  newLand:  { players: [4, 3, 2], variant: true },
  capitals: { players: [4, 3, 2], variant: true },
  walls:    { players: [4, 3, 2], variant: true },
  partners: { players: [4], variant: true },
  conquest: { players: [4, 3, 2], variant: true }
};
