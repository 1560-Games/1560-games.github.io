/*
  Conspirateurs, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'conspirateurs';

const FEATURES = { asksStart: true, mostShown: 12 };

const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };

const MODES = {
  classic:  { players: [2, 3, 4] },
  small:    { players: [2, 3, 4] },
  partners: { players: [4], variant: true },
  smallPartners: { players: [4], variant: true }
};

// Extra rules to tick in the pop-up for a new game. They fit everywhere
const EXTRA_RULES = [{ name: 'scatter', fits: () => true }, { name: 'mayLeave', fits: () => true }];
