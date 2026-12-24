/*
  Block puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'blockpuzzle';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

const MAX_SHAPES = 6;        // the most shapes you can have at a time: the Expert level of Clear
const DAILY_DEALS = 20;      // the Daily game has 20 deals of 3 shapes, so 60 shapes
const UNDO_LIMIT = 200;      // how many moves we remember
const HINTS = 3;             // hints per game. Clear has no limit, because its score is the number of solved puzzles
const START_TIME = 120;      // Timed: seconds on the clock at the start

// Dig: how many squares are locked in the first layer, how many of those have two locks,
// and how many more squares are locked in every next layer, up to `most`.
const LOCKS = {
  easy:   { first: 5, doubles: 0, more: 1, most: 12 },
  medium: { first: 7, doubles: 0, more: 1, most: 14 },
  hard:   { first: 6, doubles: 2, more: 1, most: 14 }
};
const LAYER_POINTS = 50;     // for every layer you finish, times the number of that layer

// All modes, in the order of the start screen. The words are in texts.js: a mode's name
// has the same key as the mode itself, and about holds the key of its description.
// fair:    the three shapes you get can always be placed, see dealShapes() in shapes.js
// canTurn: a switch in the New game pop-up allows turning the shapes
// daily:   the same shapes for everyone on that date, at one fixed level, and the game has an end
// timed:   the clock runs down, and every cleared line adds seconds
// locks:   some squares start locked. Free them all, and there is a new layer.
// layout:  the board, see LAYOUTS in shapes.js. Without it that is the normal one, or the level decides.
// variant: behind the Variants button instead of on the start screen itself
// puzzle:  a start board and a few shapes that can empty it, see puzzles.js. It has its own levels.
const MODES = {
  daily:   { about: 'aboutDaily', daily: true },
  classic: { about: 'aboutClassic', fair: true, canTurn: true },
  timed:   { about: 'aboutTimed', fair: true, canTurn: true, timed: true },
  clear:   { about: 'aboutClear', puzzle: true, levels: CLEAR_LEVELS },
  dig:     { about: 'aboutDig', fair: true, canTurn: true, locks: true, variant: true },
  boxes:   { about: 'aboutBoxes', fair: true, canTurn: true, layout: 'boxes', variant: true },
  odd:     { about: 'aboutOdd', fair: true, canTurn: true, levels: ODD_LEVELS, variant: true }
};
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or started.
let game = null;

const settings = { showClears: true, turning: false, ...load(SETTINGS_KEY) };

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

function saveGame() {
  if (!game) return;
  // The app's home screen reads this, to tick off the Daily game. An undo can make it false again.
  game.finished = hasEnded();
  // For the statistics, see countGame() in statistics-page.js. In Clear only a solved puzzle counts.
  if (MODES[game.mode].puzzle ? isSolved() : game.finished) {
    countGame(game, { won: isSolved(), turning: game.turning, score: game.score, placed: game.placed, lines: game.lines });
  }
  save(saveKey(game.mode), game);
}

const levelsOf = mode => MODES[mode].levels ?? LEVELS;

// The board of a mode and a level, see LAYOUTS in shapes.js
const layoutFor = (mode, level) => LAYOUTS[levelsOf(mode)[level].layout ?? MODES[mode].layout ?? 'square'];

// The first version had a separate mode Turn. A game that was saved there goes on in Classic.
function oldTurnGame() {
  const saved = load(saveKey('turn'));
  return saved && { ...saved, mode: 'classic', turning: true };
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode)) ?? (mode === 'classic' ? oldTurnGame() : null);
  if (!saved || saved.mode !== mode || !levelsOf(mode)[saved.level] || !Array.isArray(saved.history)) return null;
  if (!Array.isArray(saved.board) || saved.board.length !== layoutFor(mode, saved.level).squares) return null;
  if (!Array.isArray(saved.tray) || !saved.tray.every(drawing => drawing === null || SHAPES[drawing])) return null;
  if (MODES[mode].daily && saved.seed !== today()) return null;   // yesterday's game is gone
  saved.hints ??= HINTS;        // games saved before hints existed do not have this yet
  return saved;
}

/* ---------- Starting ---------- */

function startGame(mode, level, turning = false) {
  game = {
    mode,
    level,
    turning,                    // may the player turn the shapes?
    ...(MODES[mode].daily && { date: today() }),     // also for the app's home screen
    seed: MODES[mode].daily ? today() : Math.floor(Math.random() * 2 ** 31),
    // For each square 0 (empty) or the number of the shape that lies there.
    // Every shape gets its own number, so screen.js can draw it as one piece.
    board: Array(layoutFor(mode, level).squares).fill(0),
    tray: [],                   // the three shapes to choose from; null = already used
    dealNumber: 0,
    score: 0,
    placed: 0,                  // how many shapes were placed
    lines: 0,                   // how many lines were cleared
    hints: MODES[mode].puzzle ? null : HINTS,    // null = as many as you like
    ...(MODES[mode].timed && { timeLeft: START_TIME, timeWon: 0 }),   // only adds these in Timed
    ...(MODES[mode].locks && { layer: 0 }),                           // only in Dig
    history: []                 // how things were before each move, for undo
  };
  if (MODES[mode].puzzle) startPuzzle();
  else {
    if (MODES[mode].locks) nextLayer();
    deal();
  }
  saveGame();
}

// Clear: a puzzle has a start board, and you get all its shapes at once.
function startPuzzle() {
  const { board, tray, solution } = makeClearPuzzle(levelsOf(game.mode)[game.level]);
  Object.assign(game, { board, tray: [...tray], solution, startBoard: board, startTray: tray, solved: false });
}

// Puts the puzzle back as it was at the start.
function restartPuzzle() {
  Object.assign(game, { board: game.startBoard, tray: [...game.startTray], score: 0, placed: 0, lines: 0, history: [] });
  saveGame();
}

// Dig: locks the squares of the next layer.
function nextLayer() {
  game.layer++;
  const { first, doubles, more, most } = LOCKS[game.level];
  game.board = addLocks({
    layout: layoutNow(), board: game.board, tray: game.tray.filter(drawing => drawing !== null),
    amount: Math.min(most, first + (game.layer - 1) * more), doubles,
    random: makeSeededRandom(game.seed + game.layer * 104729)      // other dice than for the shapes
  });
}

function deal() {
  game.dealNumber++;
  game.tray = dealShapes({
    level: levelsOf(game.mode)[game.level], seed: game.seed, dealNumber: game.dealNumber,
    fair: MODES[game.mode].fair, layout: layoutNow(), board: game.board
  });
}

/* ---------- Questions about the game ---------- */

// These work for the current game, and also for a saved one that you pass in.

const layoutNow = (state = game) => layoutFor(state.mode, state.level);
const locksLeft = () => game.board.filter(isLocked).length;                          // only in Dig

// Can this shape go anywhere? If you may turn them, one of its turned versions is enough.
function fitsSomewhere(drawing, state = game) {
  const versions = state.turning ? SHAPE_TURNS[drawing] : [drawing];
  return versions.some(version => layoutNow(state).places[version].some(place => isFree(state.board, place)));
}

const isComplete = (state = game) => state.tray.every(drawing => drawing === null);  // only in Daily and Clear
const isTimeUp = (state = game) => state.timeLeft === 0;                             // only in Timed
const isSolved = (state = game) => Boolean(state.solved);                            // only in Clear
const isStuck = (state = game) => !isComplete(state) &&
  !state.tray.some(drawing => drawing !== null && fitsSomewhere(drawing, state));
const hasEnded = (state = game) => isSolved(state) || isTimeUp(state) || isComplete(state) || isStuck(state);
const canUndo = () => game.history.length > 0 && !isTimeUp() && !isSolved();
const hintsLeft = () => game.hints ?? Infinity;
const shapesLeft = (state = game) => state.tray.filter(drawing => drawing !== null).length;

// The free place where this shape covers `cell`, with its middle as close to it as possible.
// Used when you tap a square. Returns undefined if there is none.
function placeCovering(drawing, cell) {
  const { rows, cols } = SHAPES[drawing], { size } = layoutNow();
  return nearestPlace(drawing, Math.floor(cell / size) - (rows - 1) / 2, cell % size - (cols - 1) / 2,
    place => place.cells.includes(cell));
}

// The free place closest to a position, used while dragging. The position can be
// "row 2.3, column 4.8", because a finger does not stop exactly on a square.
function placeNear(drawing, row, col) {
  return nearestPlace(drawing, row, col, place => Math.hypot(place.row - row, place.col - col) <= 0.9);
}

function nearestPlace(drawing, row, col, isAllowed) {
  const distance = place => Math.hypot(place.row - row, place.col - col);
  return placesFor(layoutNow(), game.board, drawing).filter(isAllowed)
    .sort((a, b) => distance(a) - distance(b))[0];
}

/* ---------- Moves ---------- */

// 1 line gives 10 points, 2 at once give 30, 3 give 60, 4 give 100, and so on
// In Timed you also win this many seconds.
const linePoints = count => 10 * count * (count + 1) / 2;

// Remembers how things are now, so that undo can bring them back.
// The three dots make a copy of the object without its history.
function remember() {
  const { history, ...now } = game;
  history.push({ ...now, tray: [...game.tray] });
  if (history.length > UNDO_LIMIT) history.shift();
}

// Puts shape 0, 1 or 2 of the tray on the board. `place` comes from placeCovering() or placeNear().
// Returns the lines that were cleared, the points earned, and in Dig if a new layer began.
function placeShape(slot, place) {
  remember();
  const id = game.placed * MAX_SHAPES + slot + 1;   // a new number each time, that also tells the slot (colour)
  const { board, cleared } = boardAfter(layoutNow(), game.board, place.cells, id);
  let points = place.cells.length + linePoints(cleared.length);
  game.board = board;
  game.tray[slot] = null;
  game.placed++;
  game.lines += cleared.length;
  game.score += points;
  if (MODES[game.mode].timed) {
    game.timeLeft += linePoints(cleared.length);
    game.timeWon += linePoints(cleared.length);
  }
  if (MODES[game.mode].puzzle) game.solved = game.board.every(id => id === 0);
  const lastDeal = MODES[game.mode].puzzle || (MODES[game.mode].daily && game.dealNumber === DAILY_DEALS);
  const isNewLayer = Boolean(MODES[game.mode].locks) && locksLeft() === 0;
  if (isNewLayer) {
    points += LAYER_POINTS * game.layer;
    game.score += LAYER_POINTS * game.layer;
    nextLayer();
  }
  if (isComplete() && !lastDeal) deal();
  updateBest();
  saveGame();
  return { cleared, points, isNewLayer };
}

// Turns a shape a quarter to the right. Only used in games where that is allowed.
function turnShape(slot) {
  game.tray[slot] = turnDrawing(game.tray[slot]);
  saveGame();
}

// Takes back the last move, also when you were stuck. Returns false if that is not possible.
// Hints you used stay used, and the clock keeps running. Only the seconds won by that move are lost again.
function undo() {
  if (!canUndo()) return false;
  const { history, hints, timeLeft, timeWon, counted } = game;
  game = { ...history.pop(), history, hints, counted };
  if (MODES[game.mode].timed) game.timeLeft = Math.max(1, timeLeft - (timeWon - game.timeWon));
  saveGame();
  return true;
}

// Timed: one second has passed.
function tick() {
  game.timeLeft = Math.max(0, game.timeLeft - 1);
  if (game.timeLeft % 10 === 0) saveGame();
}

/* ---------- Hints ---------- */

const SEARCH_TIME = 400;     // milliseconds that Clear may spend on finding a hint

// Returns a good move { slot, drawing, place }, or null if there is none that we can find.
function getHint() {
  if (hasEnded() || hintsLeft() === 0) return null;
  const { puzzle } = MODES[game.mode], { turning } = game;
  const move = puzzle
    ? nextOfSolution() ?? findClearingMove(layoutNow(), game.board, game.tray, Date.now() + SEARCH_TIME)
    : findGoodMove(layoutNow(), game.board, game.tray, turning);
  if (move && game.hints !== null) game.hints--;
  if (move && turning) game.tray[move.slot] = move.drawing;     // a hint can also turn the shape
  saveGame();
  return move;
}

// Clear: we know one solution, because the puzzle was made from it. If the player is
// still somewhere on that route, the next step of it is a sure hint.
function nextOfSolution() {
  const looks = board => board.map(id => (id ? 1 : 0)).join('');
  let board = game.startBoard;
  const left = game.solution.map(step => step.drawing);
  for (const { drawing, cells } of game.solution) {
    const sameShapes = [...left].sort().join() === game.tray.filter(Boolean).sort().join();
    if (sameShapes && looks(board) === looks(game.board)) {
      return { slot: game.tray.indexOf(drawing), drawing, place: layoutNow().places[drawing].find(place => place.cells.join() === cells.join()) };
    }
    board = boardAfter(layoutNow(), board, cells, 1).board;
    left.shift();
  }
  return null;
}

/* ---------- Best scores ---------- */

// One best score per mode and level, and a separate one with turning allowed. Daily keeps only today's. Clear counts the solved puzzles instead.
function bestKey(mode, level, turning) {
  if (MODES[mode].daily) return mode;
  if (mode === 'classic') return `${turning ? 'turn' : mode}-${level}`;   // 'turn' is from when that was a mode of its own
  return `${mode}${turning ? '-turn' : ''}-${level}`;
}

function bestScore(mode, level, turning = false) {
  const best = (load(BEST_KEY) || {})[bestKey(mode, level, turning)];
  return best && (!MODES[mode].daily || best.date === today()) ? best.score : 0;
}

function updateBest() {
  if (MODES[game.mode].daily && game.seed !== today()) return;     // started before midnight
  const best = bestScore(game.mode, game.level, game.turning);
  const score = MODES[game.mode].puzzle ? best + (isSolved() ? 1 : 0) : game.score;
  if (score <= best) return;
  const all = load(BEST_KEY) || {};
  all[bestKey(game.mode, game.level, game.turning)] = { score, date: today() };
  save(BEST_KEY, all);
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. Clearing it also forgets the best scores,
   because they are on that page too. */

function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statPlayed'), games.length],
      [t('statShapes'), sumOf(games, 'placed')],
      [t('statLines'), sumOf(games, 'lines')]
    ] : [],
    tables: Object.keys(MODES).map(mode => ({
      title: t(mode),
      columns: MODES[mode].puzzle ? ['solvedEver'] : ['played', 'bestScore', 'averageScore'],
      rows: rowsOf(mode, games)
    }))
  };
}

// A row per level, and another one for the games in which you could turn the shapes
function rowsOf(mode, games) {
  return Object.keys(levelsOf(mode)).flatMap(level => (MODES[mode].canTurn ? [false, true] : [false]).map(turning => ({
    name: turning ? t('statTurning', { level: t(level) }) : t(level),
    games: games.filter(played => played.mode === mode && played.level === level && Boolean(played.turning) === turning),
    best: bestScore(mode, level, turning)
  })));
}

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
