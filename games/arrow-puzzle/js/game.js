/*
  Arrow puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'arrowpuzzle';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

// A wrong tap adds this many seconds. Otherwise tapping everything quickly would be the fastest way.
const BUMP_SECONDS = 5;

// All modes, in the order of the start screen. The words are in texts.js: a mode's name
// has the same key as the mode itself, and about holds the key of its description.
// daily:     one puzzle per date; the day of the week decides the level
// mistakes:  so many wrong taps end the game. In the other modes a wrong tap costs time.
// withShape: the board is a heart, a cat and so on, see SHAPES in generator.js
const MODES = {
  daily:   { levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS },
  shapes:  { about: 'aboutShapes', levels: SHAPE_LEVELS, withShape: true },
  mistakes: { about: 'aboutMistakes', levels: LEVELS, mistakes: 3 }
};
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

// zoomed and cellSize: enlarge the squares of a big board, and to how many pixels
const settings = { showWay: true, zoomed: true, cellSize: 42, ...load(SETTINGS_KEY) };

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

// A game that is over goes into the statistics, see countGame() in statistics-page.js.
function saveGame() {
  if (!game) return;
  if (game.finished || game.lost) countGame(game, { won: game.finished, seconds: game.seconds, help: game.hints > 0 });
  save(saveKey(game.mode), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (!saved || saved.mode !== mode || !Object.hasOwn(MODES[mode].levels, saved.level)) return null;
  const squares = saved.cols * saved.rows;
  if (!Array.isArray(saved.inside) || saved.inside.length !== squares) return null;
  const isSquare = cell => Number.isInteger(cell) && cell >= 0 && cell < squares;
  if (!Array.isArray(saved.arrows) || !saved.arrows.every(arrow =>
    Array.isArray(arrow?.cells) && arrow.cells.length > 1 && arrow.cells.every(isSquare) && [0, 1, 2, 3].includes(arrow.direction))) return null;
  if (!Array.isArray(saved.gone) || !saved.gone.every(number => saved.arrows[number])) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's puzzle is gone
  return saved;
}

/* ---------- Starting ---------- */

// `date` is only there for the Daily puzzle.
function startGame({ cols, rows, inside, arrows }, mode, level, date) {
  game = {
    mode, level, date,
    cols, rows, inside, arrows,   // the puzzle, see the top of generator.js
    gone: [],                     // the numbers of the arrows that have left
    hints: 0,
    bumps: 0,                     // wrong taps
    seconds: 0,
    finished: false,              // all arrows are gone
    lost: false                   // too many wrong taps
  };
  saveGame();
}

// Puts all arrows back. The clock and the hints stay, so it is no trick for a best time.
// The wrong taps stay too, except where they are counted: there you get all your chances back.
function restart() {
  game.gone = [];
  if (mistakesAllowed()) game.bumps = 0;
  game.lost = false;
  saveGame();
}

/* ---------- Questions about the board ----------
   Arrows are named by their number: their place in the list game.arrows. */

// How many wrong taps end this game, or undefined if they never do
const mistakesAllowed = () => MODES[game.mode].mistakes;

const isGone = number => game.gone.includes(number);
const arrowsLeft = () => game.arrows.flatMap((_, number) => (isGone(number) ? [] : [number]));

// The number of the arrow on a square, or -1
const arrowAt = cell => game.arrows.findIndex((arrow, number) => arrow.cells.includes(cell) && !isGone(number));

// Looks straight ahead from the tip of an arrow. Returns:
//   steps:   the number of empty squares before something is in the way, or before the edge
//   blocker: the number of the arrow in the way, or -1 if the way is free
function lookAhead(number) {
  const { cells, direction } = game.arrows[number];
  const way = wayOut(cells.at(-1), direction, game.cols, game.rows);
  const steps = way.findIndex(cell => arrowAt(cell) !== -1);
  return steps === -1 ? { steps: way.length, blocker: -1 } : { steps, blocker: arrowAt(way[steps]) };
}

/* ---------- Moves ---------- */

// The player taps an arrow: it leaves, or it bumps. Returns what lookAhead() saw.
function tapArrow(number) {
  const ahead = lookAhead(number);
  if (ahead.blocker === -1) {
    game.gone.push(number);
    game.finished = game.gone.length === game.arrows.length;
  } else {
    game.bumps++;
    if (mistakesAllowed()) game.lost = game.bumps >= mistakesAllowed();
    else game.seconds += BUMP_SECONDS;
  }
  saveGame();
  return ahead;
}

// One second of playing has passed.
function tick() {
  game.seconds++;
  if (game.seconds % 10 === 0) saveGame();
}

// The number of an arrow that can leave now. We pick the one that most others are waiting for.
function findHint() {
  const left = arrowsLeft(), ahead = left.map(lookAhead);
  const waiting = number => ahead.filter(({ blocker }) => blocker === number).length;
  return left.filter((_, i) => ahead[i].blocker === -1).reduce((a, b) => (waiting(b) > waiting(a) ? b : a));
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

// You can only lose where the wrong taps are counted
const makeStatistics = () => ({
  facts: puzzleFacts(),
  tables: modeTables({
    columnsOf: mode => [...(MODES[mode].mistakes ? ['played'] : []), 'solved', 'bestTime', 'averageTime'],
    bestOf: bestTimeOf
  })
});

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
