/*
  2048, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'game2048';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

const UNDO_LIMIT = 200;      // how many moves we remember
const FOUR_CHANCE = 0.1;     // 1 in 10 new tiles is a 4, the others are a 2

// size: rows and columns. goal: the tile to make. about: the key of the description in texts.js.
// A level of a variant fills in { size } and { goal } in the text 'aboutBoard' instead.
const LEVELS = {
  easy:   { size: 5, goal: 2048, about: 'aboutEasy' },
  medium: { size: 4, goal: 2048, about: 'aboutMedium' },
  hard:   { size: 3, goal: 256, about: 'aboutHard' }
};
// With a stone on the board there is one square less, so the goals are lower
const STONE_LEVELS = {
  easy:   { size: 5, goal: 2048, about: 'aboutBoard' },
  medium: { size: 4, goal: 512, about: 'aboutBoard' },
  hard:   { size: 3, goal: 64, about: 'aboutBoard' }
};
const FIBONACCI_LEVELS = {
  easy:   { size: 5, goal: 2584, about: 'aboutBoard' },
  medium: { size: 4, goal: 987, about: 'aboutBoard' },
  hard:   { size: 3, goal: 144, about: 'aboutBoard' }
};

// All modes, in the order of the start screen. The words are in texts.js.
// daily: the same new tiles for everyone on that date, always on the medium board
// variant:   stands behind the Variants button, not on the start screen itself
// stone:     one square holds a stone that never moves
// fibonacci: other tiles and another rule for joining them, see joins() below
const MODES = {
  daily:   { about: 'aboutDaily', levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS },
  stone:     { about: 'aboutStone', levels: STONE_LEVELS, variant: true, stone: true },
  fibonacci: { about: 'aboutFibonacci', levels: FIBONACCI_LEVELS, variant: true, fibonacci: true }
};
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or started.
let game = null;

const settings = { showArrows: false, ...load(SETTINGS_KEY) };

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

// Only a game that is over goes into the statistics, see countGame() in statistics-page.js. Reaching
// the goal counts at once, because many people stop there. If you play on, the score is updated later.
function saveGame() {
  if (!game) return;
  if (game.finished || (game.won && !game.counted)) countGame(game, detailsOf(game));
  save(saveKey(game.mode), game);
}

const detailsOf = state => ({ won: state.won, score: state.score, tile: highestTile(state) });

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (!saved || saved.mode !== mode || !Object.hasOwn(MODES[mode].levels, saved.level) || !Array.isArray(saved.history)) return null;
  if (!Array.isArray(saved.board) || saved.board.length !== sizeOf(saved) ** 2) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's game is gone
  return saved;
}

/* ---------- Starting ---------- */

function startGame(mode, level) {
  const old = readSavedGame(mode);
  if (old?.counted) countGame(old, detailsOf(old));  // the score went up after reaching the goal
  game = {
    mode,
    level,
    ...(MODES[mode].daily && { date: today() }),     // only there for the Daily game
    seed: MODES[mode].daily ? today() : Math.floor(Math.random() * 2 ** 31),
    board: Array(MODES[mode].levels[level].size ** 2).fill(0),   // row by row; 0 is an empty square
    tilesAdded: 0,
    moves: 0,
    score: 0,
    won: false,                                      // was the goal reached?
    finished: false,                                 // is there no move left? The app also reads this and date
    history: []                                      // how things were before each move, for undo
  };
  // -1 as the step: these dice are not used for any tile
  if (MODES[mode].stone) game.board[Math.floor(seededRandom(game.seed, -1) * game.board.length)] = STONE;
  addTile();
  addTile();
  saveGame();
}

/* ---------- The dice ---------- */

// A number from 0 up to 1 that looks random, but is always the same for the same seed and step.
// (This is the known "mulberry32" formula.) Careful: another formula also changes the Daily game.
function seededRandom(seed, step) {
  let n = (seed + Math.imul(step, 0x6D2B79F5)) | 0;
  n = Math.imul(n ^ (n >>> 15), n | 1);
  n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
  return ((n ^ (n >>> 14)) >>> 0) / 2 ** 32;
}

// Puts a new 2 or 4 (in Fibonacci a 1 or 2) on an empty square and returns that square.
// The dice only depend on how many tiles came before. So undoing a move and making
// the same move again gives the same tile: undo cannot be used to throw again.
function addTile() {
  const empty = game.board.flatMap((value, cell) => value === 0 ? [cell] : []);
  const cell = empty[Math.floor(seededRandom(game.seed, game.tilesAdded * 2) * empty.length)];
  game.board = [...game.board];
  const [usual, higher] = MODES[game.mode].fibonacci ? [1, 2] : [2, 4];
  game.board[cell] = seededRandom(game.seed, game.tilesAdded * 2 + 1) < FOUR_CHANCE ? higher : usual;
  game.tilesAdded++;
  return cell;
}

/* ---------- Moving ---------- */

const STONE = -1;            // the number on the board for a stone

// The tiles of Fibonacci. Every number is the sum of the two before it.
const FIBONACCI = [1, 2];
while (FIBONACCI.length < 40) FIBONACCI.push(FIBONACCI.at(-1) + FIBONACCI.at(-2));

// Do these two tiles become one? The new tile is always their sum.
// Normally they must be the same. In Fibonacci they must follow each other, or both be a 1.
function joins(a, b, fibonacci) {
  if (!fibonacci) return a === b;
  return a + b === 2 || Math.abs(FIBONACCI.indexOf(a) - FIBONACCI.indexOf(b)) === 1;
}

// For each direction: the lines of the board, starting at the wall that the tiles slide to.
function linesTowards(direction, size) {
  const numbers = Array.from({ length: size }, (_, i) => i);
  return numbers.map(line => numbers.map(step => {
    const fromEnd = size - 1 - step;
    return { left: line * size + step, right: line * size + fromEnd,
      up: step * size + line, down: fromEnd * size + line }[direction];
  }));
}

// What a move would do, without doing it:
// board   the board afterwards, still without a new tile
// slides  every tile that was there: { from, to, value }
// merged  the squares where two tiles became one
// points  the sum of the merged tiles
function slide(board, size, direction, fibonacci = false) {
  const result = { board: Array(board.length).fill(0), slides: [], merged: [], points: 0 };
  for (const line of linesTowards(direction, size)) {
    let target = 0;                    // how many squares of this line are filled so far
    let mayMerge = false;              // a tile that was just merged cannot merge again in the same move
    for (const [place, from] of line.entries()) {
      const value = board[from];
      if (value === 0) continue;
      if (value === STONE) {           // stays where it is, and the tiles behind it stop against it
        result.board[from] = STONE;
        target = place + 1;
        mayMerge = false;
        continue;
      }
      const last = line[target - 1];
      if (mayMerge && joins(result.board[last], value, fibonacci)) {
        result.board[last] += value;
        result.points += result.board[last];
        result.merged.push(last);
        result.slides.push({ from, to: last, value });
        mayMerge = false;
      } else {
        const to = line[target++];
        result.board[to] = value;
        result.slides.push({ from, to, value });
        mayMerge = true;
      }
    }
  }
  result.changed = result.board.some((value, cell) => value !== board[cell]);
  return result;
}

const DIRECTIONS = ['up', 'right', 'down', 'left'];

// Makes a move. Returns what happened, for the animation, or null if nothing can move that way.
function move(direction) {
  const result = slideNow(direction);
  if (!result.changed) return null;
  const { history, ...now } = game;
  history.push(now);
  if (history.length > UNDO_LIMIT) history.shift();

  game.board = result.board;
  game.score += result.points;
  game.moves++;
  const added = addTile();
  const justWon = !game.won && highestTile() >= levelOf().goal;
  if (justWon) game.won = true;
  game.finished = hasEnded();
  updateBest();
  saveGame();
  return { ...result, added, justWon };
}

const canUndo = () => game.history.length > 0;

// Takes back the last move, also when you were stuck. Returns false if that is not possible.
function undo() {
  if (!canUndo()) return false;
  const { history, counted } = game;
  game = { ...history.pop(), history, counted };     // it is still the same game for the statistics
  saveGame();
  return true;
}

/* ---------- Questions about the game ---------- */

// These work for the current game, and also for a saved one that you pass in.
const levelOf = (state = game) => MODES[state.mode].levels[state.level];
const sizeOf = (state = game) => levelOf(state).size;
const slideNow = (direction, state = game) => slide(state.board, sizeOf(state), direction, MODES[state.mode].fibonacci);
const highestTile = (state = game) => Math.max(...state.board);
const hasEnded = (state = game) => !DIRECTIONS.some(direction => slideNow(direction, state).changed);

/* ---------- Best scores ---------- */

// One best score per level. Daily keeps only today's.
const bestKey = (mode, level) => MODES[mode].daily ? mode : `${mode}-${level}`;

function bestScore(mode, level) {
  const best = (load(BEST_KEY) || {})[bestKey(mode, level)];
  return best && (!MODES[mode].daily || best.date === today()) ? best.score : 0;
}

function updateBest() {
  if (MODES[game.mode].daily && game.date !== today()) return;     // started before midnight
  if (game.score <= bestScore(game.mode, game.level)) return;
  const all = load(BEST_KEY) || {};
  all[bestKey(game.mode, game.level)] = { score: game.score, date: today() };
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
      [t('statGoal'), wonOf(games).length],
      [t('statTile'), Math.max(...games.map(played => played.tile))]
    ] : [],
    tables: modeTables({ columnsOf: () => ['played', 'bestScore', 'averageScore'], bestOf: bestScore })
  };
}

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
