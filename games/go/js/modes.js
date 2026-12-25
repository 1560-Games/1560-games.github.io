/*
  Go, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  modes.js: the ways to play, in the order of the start screen. The rules of each are in rules.js.
  What the fields mean is at the top of board-match.js.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'go';

const FEATURES = { facing: true, asksStart: true };

const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };

const MODES = {
  nine:      { players: [2] },
  thirteen:  { players: [2] },
  nineteen:  { players: [2] },
  capture:   { players: [2], variant: true },
  headStart: { players: [2], variant: true },
  surprise:  { players: [2], variant: true },
  oneColour: { players: [2], variant: true },
  endless:   { players: [2], variant: true }
};

// Extra options in the menu, see board-match-screen.js
const OPTIONS = [{ name: 'askFirst' }];
