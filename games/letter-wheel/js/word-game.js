/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  word-game.js: the memory that all word games share: starting, saving, best times and statistics.
  This file is the same in every word game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.
  It never touches the page; after a change, word-screen.js calls draw().

  Each language has its own saved games, because the words are different. So you can be in the middle of a Dutch and
  a French puzzle at the same time.

  What a game needs, in its js/game.js:
  - STORAGE_NAME: the start of every name we save under. Never change it after release.
  - MODES: all modes, in the order of the start screen. The words are in texts.js.
      about:    the key of its description
      levels:   the levels, with whatever the game itself needs to know about them
      daily:    one puzzle per date and language. With several levels, the day of the week decides the level
      variant:  behind the Variants button instead of on the start screen itself
      timed:    stops after this many seconds, and then counts the score
      noHints:  there is no Hint button. A timed game has none either
  - makeGame(mode, level, dice, language): what is special about this puzzle, as an object. Only use `dice` for chance.
  - isWhole(saved): is everything there that makeGame() makes?
  - countAs(game): what the statistics remember about a finished game, see countGame() in statistics-page.js.
    Give null for a game that should not count
  - makeStatistics(): what the statistics page shows
  - nextRound(): optional, for a timed game with several rounds. When the time is up it starts the next round and
    returns true, or returns false if this was the last one
  A friend on another phone: see word-online.js.
*/

const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}.${language}`;
// The last Daily puzzle is also saved here, because the app looks here to see if today's puzzle is done
const DAILY_KEY = STORAGE_NAME + '.game.daily';
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

/* ---------- Saving ---------- */

// save() and load() are in basics.js. The language in the name is that of the game, which can differ from the
// language of the page for a moment, just after somebody changed it.
function saveGame() {
  if (!game || game.isCopy) return;                        // a copy: see word-online.js
  if (game.place) return onlineGames.keep(game);
  const line = game.finished && countAs(game);
  if (line) countGame(game, line);
  save(`${STORAGE_NAME}.game.${game.mode}.${game.language}`, game);
  if (MODES[game.mode].daily) save(DAILY_KEY, game);
}

// Returns the saved game of a mode in this language, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (saved?.mode !== mode || saved.language !== language || !Object.hasOwn(MODES[mode].levels, saved.level)) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's puzzle is gone
  return isWhole(saved) ? saved : null;
}

/* ---------- Starting ---------- */

// The level of a mode that has only one, or of the Daily puzzle
function onlyLevel(mode) {
  const levels = Object.keys(MODES[mode].levels);
  return levels.length === 1 ? levels[0] : MODES[mode].daily ? dailyLevel() : null;
}

// `extra` is for something that the player chose, such as the word for a friend.
function startGame(mode, level = onlyLevel(mode), extra = {}) {
  const date = MODES[mode].daily ? today() : undefined;
  // The date, the game and the language together are the seed of the dice: same day, same puzzle
  const dice = date ? makeDice(seedFrom(`${STORAGE_NAME}.${date}.${language}`)) : Math.random;
  game = {
    mode, level, date, language,
    ...makeGame(mode, level, dice, language, extra),
    hints: 0, seconds: 0, finished: false, won: false
  };
  saveGame();
}

// The dice for what comes while you play. Against a friend online both get the same, whoever is there first. So `step` is a
// number of its own for everything that is chosen.
const diceNow = step => (game.seed === undefined ? Math.random : makeDice(game.seed + step));

/* ---------- Choosing words, for games that load word-themes.js ---------- */

// All words of a language: { word: 'Pâtes', plain: 'PATES', theme: 'food' }
const wordsOf = language => Object.entries(THEMES).flatMap(([theme, words]) =>
  words[language].split(' ').map(word => ({ word, plain: plainWord(word, language), theme })));

// Takes `count` words out of a list. Words you had not long ago wait until later. That is not possible when others have to
// get the same words: in the Daily puzzle, and against a friend online.
function takeWords(list, count, mode, dice, language) {
  if (dice !== Math.random) return shuffle(list, dice).slice(0, count);
  const key = `${STORAGE_NAME}.recent.${language}`, recent = load(key) ?? [];
  const fresh = list.filter(({ plain }) => !recent.includes(plain));
  const taken = shuffle(fresh.length >= count ? fresh : list, dice).slice(0, count);
  save(key, [...recent, ...taken.map(({ plain }) => plain)].slice(-150));
  return taken;
}

/* ---------- While playing ---------- */

// One second of playing has passed. Returns true if the time is up.
function tick() {
  const { timed } = MODES[game.mode];
  game.seconds++;
  if (timed && game.seconds >= timed) {
    if (game.place) wordOnline.sayTime(); else timeUp();
    return true;
  }
  if (game.seconds % 10 === 0) saveGame();
  return false;
}

function timeUp() {
  if (typeof nextRound !== 'function' || !nextRound()) endGame(true);
}

function endGame(won) {
  game.finished = true;
  game.won = won;
  saveGame();
}

/* ---------- Best times and scores ---------- */

// Stores the time if it is the fastest for this level, or for a game with points the score if it is the highest.
// A lost game and a time with hints do not count. Returns the best one so far, or undefined.
function updateBest() {
  const best = load(BEST_KEY) ?? {}, key = `${game.mode}-${game.level}`, hasScore = 'score' in game;
  const isBetter = hasScore ? game.score > (best[key] ?? 0) : game.won && !game.hints && !(best[key] <= game.seconds);
  if (isBetter) {
    best[key] = hasScore ? game.score : game.seconds;
    save(BEST_KEY, best);
  }
  return best[key];
}

// Clearing the statistics also forgets the best times, because they are on that page too.
function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
