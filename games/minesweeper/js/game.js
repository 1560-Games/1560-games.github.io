/*
  Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'minesweeper';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

// All modes, in the order of the start screen. The words are in texts.js: a mode's name
// has the same key as the mode itself, and about holds the key of its description.
// daily:   one field per date; the day of the week decides the level
// noEdges: the sides of the field join, see findNeighbours() in generator.js
const MODES = {
  daily:   { daily: true },
  classic: { about: 'aboutClassic' },
  noEdges: { about: 'aboutNoEdges', noEdges: true }
};

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

const settings = { ...MINE_SETTINGS, ...load(SETTINGS_KEY) };

/* ---------- Saving and starting ---------- */

// The rest of the memory of the game is in shared/mines-screen.js: saving, opening, flags and hints.

// For each square the squares around it
const neighboursNow = () => findNeighbours(game.width, game.height, MODES[game.mode].noEdges);

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (!saved || saved.mode !== mode || !Object.hasOwn(LEVELS, saved.level)) return null;
  if (!hasCellLists(saved, saved.width * saved.height)) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's field is gone
  return saved;
}

// `date` is only there for the Daily field.
function startGame({ mines, start }, mode, level, date) {
  const { width, height } = LEVELS[level];
  game = {
    mode, level, date,
    width, height,      // in squares
    mines,              // the squares with a mine
    start,              // the square that is open from the beginning
    ...freshGame()
  };
  clearField();
}
