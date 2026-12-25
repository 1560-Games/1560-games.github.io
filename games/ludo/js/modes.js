/*
  Ludo, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'ludo';

const FEATURES = {};

const LEVELS = { easy: {}, medium: {}, hard: {} };

const MODES = {
  classic:  { players: [2, 3, 4] },
  european: { players: [2, 3, 4], variant: true },
  quick:    { players: [2, 3, 4], variant: true },
  hunt:     { players: [2, 3, 4], variant: true },
  peaceful: { players: [2, 3, 4], variant: true },
  partners: { players: [4], variant: true }
};

// Extra options in the menu, see board-match-screen.js
// Extra rules to tick in the pop-up for a new game. `fits` tells when such a rule is of any use
const EXTRA_RULES = [{ name: 'playOn', fits: ({ mode, players }) => players > 2 && mode !== 'partners' }];

const OPTIONS = [{ name: 'autoMove' }];
