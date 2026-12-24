/*
  Test Tubes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'watersort';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

// All modes, in the order of the start screen. The words are in texts.js: a mode's name
// has the same key as the mode itself, and about holds the key of its description.
// daily:   one puzzle per date; the day of the week decides the level
// mystery: you only see a layer once it has been at the top
// variant: stands behind the Variants button, not on the start screen itself
const MODES = {
  daily:   { levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS },
  mystery: { about: 'aboutMystery', levels: MYSTERY_LEVELS, mystery: true },
  tall:    { about: 'aboutTall', levels: TALL_LEVELS, variant: true },
  spare:   { about: 'aboutSpare', levels: SPARE_LEVELS, variant: true }
};
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

const settings = { showSigns: false, ...load(SETTINGS_KEY) };

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

// A finished game goes into the statistics, see countGame() in statistics-page.js.
function saveGame() {
  if (!game) return;
  if (game.finished) countGame(game, { won: true, seconds: game.seconds, help: game.hints > 0 });
  save(saveKey(game.mode), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  const level = Object.hasOwn(MODES[mode].levels, saved?.level ?? '') && MODES[mode].levels[saved.level];
  if (!level || saved.mode !== mode) return null;
  if (![saved.tubes, saved.hidden, saved.history].every(Array.isArray)) return null;
  const { colours, height = HEIGHT, spare = EMPTY_TUBES } = level;
  if (saved.tubes.length !== colours + spare || saved.hidden.length !== saved.tubes.length) return null;
  // Of every colour there must be exactly one tube full
  if (!saved.tubes.every(tube => Array.isArray(tube) && tube.length <= height)) return null;
  const layers = saved.tubes.flat();
  for (let colour = 0; colour < colours; colour++) {
    if (layers.filter(layer => layer === colour).length !== height) return null;
  }
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's puzzle is gone
  return saved;
}

/* ---------- Starting ---------- */

// `date` is only there for the Daily puzzle.
function startGame(tubes, mode, level, date) {
  game = {
    mode, level, date,
    tubes,                              // the colours in each tube, from the bottom to the top
    hidden: tubes.map(tube => (MODES[mode].mystery ? tube.length : 0)),   // how many layers at the bottom are still a secret
    history: [],                        // one [from, to, amount] per pour, for undo
    hints: 0,
    seconds: 0,
    finished: false
  };
  reveal();
  saveGame();
}

// The colour at the top of a tube is never a secret. What you have seen stays visible, also after undo.
function reveal() {
  game.hidden = game.hidden.map((hidden, i) => Math.min(hidden, game.tubes[i].length - topRun(game.tubes[i])));
}

/* ---------- Moves ---------- */

// How many layers fit in the tubes of this game
const heightNow = () => MODES[game.mode].levels[game.level].height ?? HEIGHT;

const canPour = (from, to) => !game.finished && pourAmount(game.tubes[from], game.tubes[to], heightNow()) > 0;
const isStuck = () => !game.finished && !usefulPours(game.tubes, heightNow()).length;

// Pours from one tube into another. Returns how many layers moved.
function pour(from, to) {
  if (!canPour(from, to)) return 0;
  const amount = pourAmount(game.tubes[from], game.tubes[to], heightNow());
  game.tubes = afterPour(game.tubes, [from, to], heightNow());
  game.history.push([from, to, amount]);
  reveal();
  game.finished = isSorted(game.tubes, heightNow());
  saveGame();
  return amount;
}

// Takes back the last pour, or the last few. Returns false if there is nothing to take back.
function undo(times = 1) {
  if (game.finished || !game.history.length) return false;
  game.tubes = tubesBefore(times);
  game.history.length -= times;
  saveGame();
  return true;
}

// How the tubes were, some pours ago
function tubesBefore(times) {
  const tubes = game.tubes.map(tube => [...tube]);
  const pours = times ? game.history.slice(-times).toReversed() : [];
  for (const [from, to, amount] of pours) tubes[from].push(...tubes[to].splice(-amount));
  return tubes;
}

// One second of playing has passed.
function tick() {
  game.seconds++;
  if (game.seconds % 10 === 0) saveGame();
}

/* ---------- Hints ---------- */

let plan = null;     // the solution that the last hint came from: { name, pours }

// Finds out what the player could do next. Returns one of these:
//   { pour: [from, to], text }    a pour that leads to a solution
//   { back: 3, text }             first take back this many pours
function findHint() {
  // Follow the solution of the last hint if the player did what it said. A new one every
  // time could send the player round in circles.
  const name = game.tubes.join('|');
  let pours = plan?.name === name ? plan.pours : solve(game.tubes, heightNow());
  if (!pours) {
    // Find the last moment from which it could still be solved. Every earlier moment can be solved
    // too, so we can halve the search each time.
    let bad = 0, good = game.history.length;
    while (good - bad > 1) {
      const middle = Math.floor((good + bad) / 2);
      if (solve(tubesBefore(middle), heightNow())) good = middle; else bad = middle;
    }
    return { back: good, text: t('hintBack', { n: good }) };
  }
  const [first, ...rest] = pours, next = afterPour(game.tubes, first, heightNow());
  plan = { name: next.join('|'), pours: rest };
  return { pour: first, text: t(reasonFor(first, next)) };
}

// Why is this pour useful? Returns the key of a text.
function reasonFor([from, to], next) {
  if (isComplete(next[to], heightNow())) return 'hintFull';
  if (!next[from].length) return 'hintEmpties';
  return game.tubes[to].length ? 'hintJoin' : 'hintSpace';
}

/* ---------- Best times ---------- */

// Stores the time if it is the fastest for this level. Games with hints do not count.
// Returns the best time so far in seconds, or undefined.
function updateBest() {
  const best = load(BEST_KEY) || {};
  const key = `${game.mode}-${game.level}`;
  if (!game.hints && !(best[key] <= game.seconds)) {
    best[key] = game.seconds;
    save(BEST_KEY, best);
  }
  return best[key];
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. Clearing it also forgets the best times,
   because they are on that page too. */

const makeStatistics = () => ({
  facts: puzzleFacts(),
  tables: modeTables({ columnsOf: () => ['solved', 'bestTime', 'averageTime'], bestOf: bestTimeOf })
});

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
