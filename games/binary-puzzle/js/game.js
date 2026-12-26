/*
  Binary puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'binarypuzzle';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

// All modes, in the order of the start screen. The words are in texts.js: a mode's name
// has the same key as the mode itself, and about holds the key of its description.
// daily: one puzzle per date; the day of the week decides the level
const MODES = {
  daily:   { levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS }
};
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

// zoomed and cellSize: enlarge the squares of a big board, and to how many pixels
const settings = { showClashes: true, zoomed: true, cellSize: 42, ...load(SETTINGS_KEY) };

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
  const level = MODES[mode].levels[saved?.level];
  if (!level || saved.mode !== mode || !Array.isArray(saved.history)) return null;
  const isList = (list, length) => Array.isArray(list) && list.length === length;
  if (![saved.puzzle, saved.cells, saved.solution].every(list => isList(list, level.size ** 2))) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's puzzle is gone
  return saved;
}

/* ---------- Starting ---------- */

// `date` is only there for the Daily puzzle.
function startGame({ cells, solution }, mode, level, date) {
  game = {
    mode, level, date,
    size: MODES[mode].levels[level].size,
    puzzle: cells,                      // the digits that are given, all other squares are EMPTY
    solution,
    cells: [...cells],                  // what is on the board now
    history: [],                        // one entry per move, for undo
    hints: 0,
    seconds: 0,
    finished: false
  };
  saveGame();
}

/* ---------- Questions about the board ---------- */

// All rows and columns (see makeLines in generator.js). Made once per size.
let lines = [];
function linesNow() {
  if (lines.length !== game.size * 2) lines = makeLines(game.size);
  return lines;
}

const isGiven = cell => game.puzzle[cell] !== EMPTY;

// Everything on the board that breaks a rule. Returns a list of { rule, cells }:
//   three: three or more of the same together
//   many:  more than half of a line is the same digit
//   same:  two full rows, or two full columns, are the same
function findClashes() {
  const clashes = [], seen = {};
  for (const { kind, cells } of linesNow()) {
    const values = cells.map(cell => game.cells[cell]);
    const three = placesOfThree(values);
    if (three.length) clashes.push({ rule: 'three', cells: three.map(place => cells[place]) });
    for (const value of [0, 1]) {
      if (count(values, value) > game.size / 2) clashes.push({ rule: 'many', cells: cells.filter(cell => game.cells[cell] === value) });
    }
    if (values.includes(EMPTY)) continue;
    const text = kind + values.join('');       // for example "row011001"
    if (seen[text]) clashes.push({ rule: 'same', cells: [...seen[text], ...cells] });
    else seen[text] = cells;
  }
  return clashes;
}

/* ---------- Moves ---------- */

// Changes some squares. `changes` is a list of [square, new content].
// One undo takes them all back.
function change(changes) {
  const real = changes.filter(([cell, content]) => !isGiven(cell) && game.cells[cell] !== content);
  if (game.finished || !real.length) return;
  const before = real.map(([cell]) => [cell, game.cells[cell]]);
  game.history.push(before);
  for (const [cell, content] of real) game.cells[cell] = content;
  // There is only one solution, so a full board without a clash is always it
  game.finished = !game.cells.includes(EMPTY) && !findClashes().length;
  if (game.finished) delete game.points;           // see save-points.js
  saveGame();
}

// One tap: empty -> 0 -> 1 -> empty
const nextContent = cell => ({ [EMPTY]: 0, 0: 1, 1: EMPTY })[game.cells[cell]];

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
  // First the mistakes, because reasoning from a mistake leads nowhere
  const wrong = game.cells.findIndex((value, cell) => value !== EMPTY && value !== game.solution[cell]);
  if (wrong !== -1) return { text: t('wrongDigit', { value: game.cells[wrong] }), because: [], changes: [[wrong, EMPTY]] };

  // The easiest step. Pairs are easier to see than a line that is half full.
  const order = ['pair', 'between', 'full', 'last', 'line', 'same'];
  const step = findAllSteps(linesNow(), game.cells).sort((a, b) => order.indexOf(a.reason) - order.indexOf(b.reason))[0];
  if (!step) {                 // should not happen, but a hint must always help
    const cell = game.cells.indexOf(EMPTY);
    return { text: t('digitHere', { value: game.solution[cell] }), because: [], changes: [[cell, game.solution[cell]]] };
  }
  const { line, reason, places, value, twin } = step;
  const twinLine = linesNow().find(other => other.kind === line.kind && other.number === twin);
  return {
    text: t(HINT_TEXTS[reason], { n: places.length, kind: t(line.kind), value, other: opposite(value) }),
    because: twinLine ? twinLine.cells : step.because.map(place => line.cells[place]),
    changes: places.map(place => [line.cells[place], value])
  };
}

// The text for each reason that findSteps() in generator.js can give
const HINT_TEXTS = { pair: 'hintPair', between: 'hintBetween', full: 'hintFull', last: 'hintLast', line: 'hintLine', same: 'hintSame' };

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
