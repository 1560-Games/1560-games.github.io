/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-game.js: the memory that all arcade games share: starting, saving, best scores and settings.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  An arcade game has a `world`: everything that moves, as plain numbers and lists. The rules in rules.js play
  it in small steps. What a game needs, in its own js/game.js, loaded before this file:
  - STORAGE_NAME          the start of every name it saves under
  - MODES                 the ways to play: { about, levels, daily, variant, noScore, picksRules }, see below
  - makeWorld(mode, level, seed)   gives a new world
  - detailsOf(played)     what the statistics keep of a finished game, for example { score }
  - makeStatistics()      see statistics-page.js

  In MODES, `levels` is an object with a line per level, each with an `about` (a key in texts.js).
    daily       the same game for everybody on that date
    variant     stands behind the Variants button
    noScore     there is no best score, because you win or lose
    picksRules  its levels are not difficulties but different rules
    asksPlayers its levels are numbers of players. Then texts.js needs pickPlayers and otherPlayers
    numbered    the highest number, if its levels have a number instead of a name, see arcade-numbers.js
    lowest      the lowest score is the best, as in golf or with a time
    isTime      the score is a number of seconds, shown as 1:15
    showScore   a function that writes the score in another way, such as an amount of money
*/

const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;    // each mode has its own saved game
const isMode = name => Object.hasOwn(MODES, name);

const settings = { sound: true, showArrows: false, ...load(SETTINGS_KEY) };

function changeSetting(name, value) {
  settings[name] = value;
  save(SETTINGS_KEY, settings);
}

// The current game, null until one is started or loaded:
//   mode, level   keys of MODES and its levels
//   date          only in the Daily game
//   number        only in a way to play with numbered levels
//   seconds       how long you have played
//   world         see rules.js
//   finished      is it over? The app reads this too
let game = null;

/* ---------- Dice ---------- */

// A number from 0 up to 1 that looks random, but is always the same for the same seed and step.
// (This is the known "mulberry32" formula.) Careful: another formula also changes the Daily games.
function seededRandom(seed, step) {
  let n = (seed + Math.imul(step, 0x6D2B79F5)) | 0;
  n = Math.imul(n ^ (n >>> 15), n | 1);
  n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
  return ((n ^ (n >>> 14)) >>> 0) / 2 ** 32;
}

/* ---------- Starting and saving ---------- */

function startGame(mode, level, number) {
  const { daily, numbered } = MODES[mode], seed = daily ? today() : numbered ? number : Math.floor(Math.random() * 2 ** 31);
  game = { mode, level, ...(daily && { date: today() }), ...(numbered && { number }), seconds: 0, finished: false, world: makeWorld(mode, level, seed) };
  saveGame();
}

function saveGame() {
  if (game?.place) onlineGames.keep(game);                 // a friend on another phone, see arcade-online.js
  else if (game) save(saveKey(game.mode), game);
}

// Call this once, when the game is over
function finishGame() {
  game.finished = true;
  game.seconds = Math.round(game.seconds);
  countGame(game, { ...detailsOf(game), seconds: game.seconds });
  updateBest();
  saveGame();
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (saved?.mode !== mode || !Object.hasOwn(MODES[mode].levels, saved.level) || !saved.world) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's game is gone
  return saved;
}

// A game that you have not really started yet is not worth a question
const canContinue = saved => Boolean(saved) && !saved.finished && saved.seconds > 0;

/* ---------- Best scores ---------- */

// One best score per level. Daily keeps only today's.
const bestKey = (mode, level) => MODES[mode].daily ? mode : `${mode}-${level}`;

function bestScore(mode, level) {
  const best = load(BEST_KEY)?.[bestKey(mode, level)];
  return best && (!MODES[mode].daily || best.date === today()) ? best.score : 0;
}

// How a score is shown: as it is, or as a time
const scoreText = (mode, score) => MODES[mode].showScore?.(score) ?? (MODES[mode].isTime ? formatTime(score) : score);

// Is this score as good as the best one, or better? 0 means that there is no best score yet.
const isAsGood = (mode, score, best) => !best || (MODES[mode].lowest ? score <= best : score >= best);

function updateBest() {
  const { mode, level } = game, { noScore, daily } = MODES[mode];
  if (noScore || (daily && game.date !== today())) return;        // started before midnight
  const { score } = detailsOf(game), best = bestScore(mode, level);
  if (!score || score === best || !isAsGood(mode, score, best)) return;
  save(BEST_KEY, { ...load(BEST_KEY), [bestKey(mode, level)]: { score, date: today() } });
}

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
