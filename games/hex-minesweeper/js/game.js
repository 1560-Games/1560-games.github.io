/*
  Hexagon Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'hexminesweeper';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

// All modes, in the order of the start screen. The words are in texts.js: a mode's name
// has the same key as the mode itself, and about holds the key of its description.
// daily:   one field per date; the day of the week decides the level
// variant: stands behind the Variants button, and not on the start screen itself
// gaps, twoRings and noEdges change the field, see generator.js. rule holds the key of the extra rule
const MODES = {
  daily:    { daily: true },
  classic:  { about: 'aboutClassic' },
  gaps:     { about: 'aboutGaps', rule: 'gapsRule', variant: true, gaps: true },
  twoRings: { about: 'aboutTwoRings', rule: 'twoRingsRule', variant: true, twoRings: true },
  noEdges:  { about: 'aboutNoEdges', rule: 'edgeRule', variant: true, noEdges: true }
};

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

const settings = { ...MINE_SETTINGS, ...load(SETTINGS_KEY) };

/* ---------- Saving and starting ---------- */

// The rest of the memory of the game is in shared/mines-screen.js: saving, opening, flags and hints.

// For each cell the cells that its number counts
const neighboursNow = () => findNeighbours(game.cells, LEVELS[game.level], MODES[game.mode]);

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (!saved || saved.mode !== mode || !Object.hasOwn(LEVELS, saved.level)) return null;
  const isField = Array.isArray(saved.cells) && saved.cells.every(place => Number.isInteger(place?.x) && Number.isInteger(place.y));
  if (!isField || !hasCellLists(saved, saved.cells.length)) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's field is gone
  return saved;
}

// `date` is only there for the Daily field.
function startGame({ cells, mines, start }, mode, level, date) {
  game = {
    mode, level, date,
    cells,              // the places { x, y } of the cells, see generator.js. This is the shape of the field
    mines,              // the cells with a mine
    start,              // the cell that is open from the beginning
    ...freshGame()
  };
  clearField();
}
