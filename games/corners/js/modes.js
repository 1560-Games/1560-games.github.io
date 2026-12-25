/*
  Corner to Corner, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'corners';

const FEATURES = {};

const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };

const MODES = {
  classic:  { players: [2, 3, 4] },
  duel:     { players: [2] },
  small:    { players: [2], variant: true },
  stones:   { players: [2], variant: true },
  anywhere: { players: [2], variant: true },
  partners: { players: [4], variant: true }
};
