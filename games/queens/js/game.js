/*
  Lone Queens, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'lonequeens';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

// What can be on a square
const EMPTY = 0, CROSS = 1, QUEEN = 2;

// All modes, in the order of the start screen. The words are in texts.js: a mode's name
// has the same key as the mode itself, and about holds the key of its description.
// daily:     one puzzle per date; the day of the week decides the level
// variant:   behind the Variants button instead of on the start screen itself
// rules:     what is different from the normal rules, see the top of generator.js
const MODES = {
  daily:   { levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS },
  chess:   { about: 'aboutChess', levels: CHESS_LEVELS, rules: { longReach: true } },
  knight:  { about: 'aboutKnight', levels: KNIGHT_LEVELS, rules: { knight: true }, variant: true },
  two:     { about: 'aboutTwo', levels: TWO_LEVELS, rules: { perGroup: 2 }, variant: true }
};
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

const settings = { showGuarded: true, showClashes: true, ...load(SETTINGS_KEY) };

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
  const { levels, daily, rules } = MODES[mode], level = levels[saved?.level];
  if (!level || saved.mode !== mode || !Array.isArray(saved.history)) return null;
  const isList = (list, length) => Array.isArray(list) && list.length === length;
  if (!isList(saved.areaOf, level.size ** 2) || !isList(saved.cells, level.size ** 2)) return null;
  if (!isList(saved.queens, level.size * (rules?.perGroup || 1))) return null;
  if (daily && saved.date !== today()) return null;   // yesterday's puzzle is gone
  return saved;
}

/* ---------- Starting ---------- */

// `date` is only there for the Daily puzzle.
function startGame({ areaOf, queens }, mode, level, date) {
  game = {
    mode, level, date,
    areaOf,                             // for each square the number of its area
    queens,                             // the solution: for each row the column of its queen or queens
    cells: areaOf.map(() => EMPTY),     // what the player put on the board
    history: [],                        // one entry per move, for undo
    hints: 0,
    seconds: 0,
    finished: false
  };
  saveGame();
}

/* ---------- Questions about the board ---------- */

// The shape (see makeShape in generator.js) of the current game. Made once per game.
let shape = null, shapeFor = null, solution = null;
function shapeNow() {
  if (shapeFor !== game.areaOf) {
    const size = MODES[game.mode].levels[game.level].size;
    shape = makeShape(size, game.areaOf, MODES[game.mode].rules);
    solution = cellsOf(size, game.queens);        // the squares where the queens belong
    shapeFor = game.areaOf;
  }
  return shape;
}

const placedQueens = () => game.cells.flatMap((content, cell) => (content === QUEEN ? [cell] : []));
const isSolutionCell = cell => shapeNow() && solution.includes(cell);
const queensNeeded = () => game.queens.length;

// All squares where no queen may stand any more. A Set is a list without doubles.
const guardedSquares = () => findGuarded(shapeNow(), placedQueens());

// The queens that guard each other
function clashingQueens() {
  const guarded = guardedSquares();
  return placedQueens().filter(cell => guarded.has(cell));
}

/* ---------- Moves ---------- */

// Changes some squares. `changes` is a list of [square, new content].
// With `together` the change belongs to the last move, so one undo takes it all back.
function change(changes, together = false) {
  const real = changes.filter(([cell, content]) => game.cells[cell] !== content);
  if (game.finished || !real.length) return;
  const before = real.map(([cell]) => [cell, game.cells[cell]]);
  if (together && game.history.length) game.history.at(-1).push(...before);
  else game.history.push(before);
  for (const [cell, content] of real) game.cells[cell] = content;
  // There is only one solution, so the right number of queens without a clash is always it
  game.finished = placedQueens().length === queensNeeded() && !clashingQueens().length;
  saveGame();
}

// One tap: empty -> cross -> queen -> empty
const nextContent = cell => (game.cells[cell] + 1) % 3;

// Takes back the last move. Returns a square that changed, or null if there is no move.
function undo() {
  if (game.finished || !game.history.length) return null;
  const move = game.history.pop();
  for (const [cell, content] of move.toReversed()) game.cells[cell] = content;
  saveGame();
  return move[0][0];
}

// One second of playing has passed.
function tick() {
  game.seconds++;
  if (game.seconds % 10 === 0) saveGame();
}

/* ---------- Hints ---------- */

// Finds out what the player could do next, and why. Returns:
//   text:    the explanation
//   because: the squares that prove it
//   changes: what to put on the board, for change()
function findHint() {
  const shape = shapeNow(), queens = placedQueens();

  // First the mistakes, because reasoning from a mistake leads nowhere
  const wrongQueens = queens.filter(cell => !isSolutionCell(cell));
  if (wrongQueens.length) {
    return { text: t('wrongQueen'), because: [], changes: [[wrongQueens[0], EMPTY]] };
  }
  const wrongCross = game.cells.findIndex((content, cell) => content === CROSS && isSolutionCell(cell));
  if (wrongCross !== -1) {
    return { text: t('wrongCross'), because: [], changes: [[wrongCross, EMPTY]] };
  }

  const guarded = guardedSquares();
  const isOpen = game.cells.map((content, cell) => content === EMPTY && !guarded.has(cell));
  const step = findNextStep(shape, isOpen, group => group.cells.filter(cell => game.cells[cell] === QUEEN).length);
  if (!step) {                 // should not happen, but a hint must always help
    const cell = game.cells.findIndex((content, i) => content !== QUEEN && isSolutionCell(i));
    return { text: t('queenHere'), because: [], changes: [[cell, QUEEN]] };
  }
  return {
    text: shape.perGroup > 1 ? explainTwo(step) : explain(step),
    because: step.because,
    changes: step.remove ? step.remove.map(cell => [cell, CROSS]) : step.queens.map(cell => [cell, QUEEN])
  };
}

// Puts a step from findNextStep() into words
function explain({ reason, groups, into, remove }) {
  const count = groups.length, { kind } = groups[0];
  if (reason === 'only') return t('hintOnly', { kind: t(kind) });
  if (reason === 'blocks') return t('hintBlocks', { n: remove.length, kind: t(kind) });
  if (count === 1) return t('hintInside', { n: remove.length, kind: t(kind), into: t(into[0].kind) });
  return t('hintGroups', { n: remove.length, count: t('count' + count), kinds: t(kind + 'Many'), intos: t(into[0].kind + 'Many') });
}

// The same for Two queens, where a group can still need one queen or two
function explainTwo({ reason, groups, into, remove, queens }) {
  const { kind } = groups[0];
  if (reason === 'only') return t('hintOnlyTwo', { n: queens.length, kind: t(kind) });
  if (reason === 'blocks') return t('hintBlocksTwo', { n: remove.length, kind: t(kind) });
  if (into.length === 1) return t('hintFill', { n: remove.length, into: t(into[0].kind) });
  return t('hintFillMany', { n: remove.length, intos: t(into[0].kind + 'Many') });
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
