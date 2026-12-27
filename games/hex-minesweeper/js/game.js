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
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

// zoomed and cellSize: enlarge the cells of a big field, and to how many pixels
const settings = { zoomed: true, cellSize: 42, openAround: true, ...load(SETTINGS_KEY) };

// What a tap does: a flag on a phone, but with a mouse the left button opens, as everywhere. The player can choose.
// A phone with a pen also says that it has a fine pointer, so phones are asked by name.
settings.tapOpens ??= !/Android|iPhone|iPad/.test(globalThis.navigator?.userAgent) && Boolean(globalThis.matchMedia?.('(pointer: fine)').matches);

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

// A game that is over goes into the statistics, see countGame() in statistics-page.js.
function saveGame() {
  if (!game) return;
  if (isOver()) countGame(game, { won: game.finished, seconds: game.seconds, help: hadHelp() });
  save(saveKey(game.mode), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (!saved || saved.mode !== mode || !Object.hasOwn(LEVELS, saved.level)) return null;
  const size = Array.isArray(saved.cells) && saved.cells.every(place => Number.isInteger(place?.x) && Number.isInteger(place.y)) ? saved.cells.length : 0;
  const isCellList = list => Array.isArray(list) && list.every(cell => Number.isInteger(cell) && cell >= 0 && cell < size);
  if (!(size > 0) || ![saved.mines, saved.open, saved.flags, saved.lastStep].every(isCellList)) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's field is gone
  return saved;
}

/* ---------- Starting ---------- */

// `date` is only there for the Daily field.
function startGame({ cells, mines, start }, mode, level, date) {
  game = {
    mode, level, date,
    cells,              // the places { x, y } of the cells, see generator.js. This is the shape of the field
    mines,              // the cells with a mine
    start,              // the cell that is open from the beginning
    open: [],           // the cells that are open
    flags: [],          // the cells with a flag
    lastStep: [],       // the cells opened by the last tap, to take back a mine
    hints: 0,
    mistakes: 0,        // how many mines the player opened
    seconds: 0,
    lost: false,        // true while an opened mine is on the board
    finished: false     // true when the field is cleared
  };
  clearField();
}

// Back to the beginning of this same field. The clock and the hints go on, so it is no trick for a best time.
function clearField() {
  game.open = cellsToOpen(fieldNow(), [], game.start);
  game.flags = [];
  game.lastStep = [];
  game.lost = false;
  saveGame();
}

/* ---------- Questions about the field ---------- */

// The numbers and neighbours (see makeField in generator.js). Made once per game.
let field = null, fieldFor = null;
function fieldNow() {
  if (fieldFor !== game.mines) {
    field = makeField(findNeighbours(game.cells, LEVELS[game.level], MODES[game.mode]), game.mines);
    fieldFor = game.mines;
  }
  return field;
}

const isOpen = cell => game.open.includes(cell);
const isFlag = cell => game.flags.includes(cell);
const minesLeft = () => game.mines.length - game.flags.length;
const isOver = () => game.lost || game.finished;

// A list of cells as a row of zeros and ones, the way generator.js wants it
function marks(cells) {
  const list = new Uint8Array(game.cells.length);
  for (const cell of cells) list[cell] = 1;
  return list;
}

/* ---------- Moves ---------- */

// Opens some cells, and everything around a cell without a number. Flags stay closed.
function openCells(cells) {
  if (isOver()) return;
  const field = fieldNow(), open = marks(game.open), step = [];
  for (const cell of cells) {
    if (isFlag(cell)) continue;
    for (const at of cellsToOpen(field, open, cell)) { open[at] = 1; step.push(at); }
  }
  if (!step.length) return;
  game.open.push(...step);
  game.flags = game.flags.filter(cell => !open[cell]);   // a wrong flag in the middle of an empty area
  game.lastStep = step;
  if (step.some(cell => field.isMine[cell])) {
    game.lost = true;
    game.mistakes++;
  } else if (game.open.length === open.length - game.mines.length) {
    game.finished = true;
    game.flags = [...game.mines];
  }
  saveGame();
}

// Puts a flag on a closed cell, or takes it away.
function toggleFlag(cell) {
  if (isOver() || isOpen(cell)) return;
  game.flags = isFlag(cell) ? game.flags.filter(other => other !== cell) : [...game.flags, cell];
  saveGame();
}

// The cells that open when you tap an open number: everything around it that has no flag,
// but only if it has as many flags as its number says.
function cellsAround(cell) {
  const { around, numbers } = fieldNow();
  if (!isOpen(cell) || !numbers[cell]) return [];
  if (around[cell].filter(isFlag).length !== numbers[cell]) return [];
  return around[cell].filter(next => !isOpen(next) && !isFlag(next));
}

// After a mine: closes the cells of the last tap again, so the player can go on.
function takeBack() {
  if (!game.lost) return;
  game.open = game.open.filter(cell => !game.lastStep.includes(cell));
  game.lastStep = [];
  game.lost = false;
  saveGame();
}

// One second of playing has passed.
function tick() {
  game.seconds++;
  if (game.seconds % 10 === 0) saveGame();
}

/* ---------- Hints ---------- */

// Finds out what the player could do next, and why. Returns:
//   text:    the explanation
//   because: the numbers that prove it
//   target:  the cells it is about
//   action:  'open', 'flag' or 'unflag'
function findHint() {
  const field = fieldNow();

  // First the mistakes, because reasoning from a wrong flag leads nowhere
  const wrong = game.flags.find(cell => !field.isMine[cell]);
  if (wrong !== undefined) return { text: t('wrongFlag'), because: [], target: [wrong], action: 'unflag' };

  const step = findNextStep(field, marks(game.open), marks(game.flags), 3, true);
  if (!step) {                           // should not happen, but a hint must always help
    const cell = field.numbers.findIndex((_, i) => !field.isMine[i] && !isOpen(i));
    return { text: t('safeHere'), because: [], target: [cell], action: 'open' };
  }
  const safe = step.safe.length > 0, target = safe ? step.safe : step.mines;
  return { text: explain(step, safe, target.length), because: step.because, target, action: safe ? 'open' : 'flag' };
}

// Puts a step from findNextStep() into words
function explain({ reason, counts }, safe, n) {
  if (reason === 'one') return t(safe ? 'hintOneSafe' : 'hintOneMine', { n });
  if (reason === 'two') return t(safe ? 'hintTwoSafe' : 'hintTwoMine', { n });
  if (reason === 'count') return t(safe ? 'hintCountSafe' : 'hintCountMine', { n });
  return (counts ? t('hintCountToo') + ' ' : '') + t(safe ? 'hintSupposeSafe' : 'hintSupposeMine', { n });
}

function doHint({ target, action }) {
  if (action === 'open') openCells(target);
  else target.forEach(toggleFlag);       // puts flags on, or takes a wrong one away
}

/* ---------- Best times ---------- */

// Only a field cleared without help counts for a best time.
const hadHelp = () => game.hints > 0 || game.mistakes > 0;

// Stores the time if it is the fastest for this level.
// Returns the best time so far in seconds, or undefined.
function updateBest() {
  const best = load(BEST_KEY) || {};
  const key = `${game.mode}-${game.level}`;
  if (!hadHelp() && !(best[key] <= game.seconds)) {
    best[key] = game.seconds;
    save(BEST_KEY, best);
  }
  return best[key];
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. Clearing it also forgets the best times,
   because they are on that page too. */

// A mine counts as lost, until you take it back and clear the field after all.
const makeStatistics = () => ({
  facts: puzzleFacts({ helpText: 'statNoHelp', canLose: true }),
  tables: modeTables({
    columnsOf: () => ['played', 'won', 'bestTime', 'averageTime'],
    bestOf: bestTimeOf, levelsOf: () => LEVELS
  })
});

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
