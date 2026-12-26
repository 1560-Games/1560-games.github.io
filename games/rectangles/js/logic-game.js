/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  logic-game.js: the memory of a logic puzzle: starting, saving, undo, hints and statistics.
  This file is the same in every logic puzzle. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  The puzzle itself, with its rules and all moves, lives in the engine (see logic-board.js). `game` holds
  what the engine does not know: the mode and level, the clock and the number of hints.
  This file never touches the page; after a change, logic-screen.js calls draw().

  What a game needs, in its js/levels.js:
  - STORAGE_NAME: the start of every name we save under. Never change it after release.
  - MODES: all modes, in the order of the start screen. The words are in texts.js.
      daily:    one puzzle per date; the day of the week decides the level
      variant:  behind the Variants button instead of on the start screen itself
      about:    the key of its description
      rule:     the key of an extra rule, for the page with the rules
      levels:   for each level the id of the puzzle: its size and how hard it is, in Simon Tatham's notation.
                It can also be one fixed board, or a function that makes a board: see puzzleId() in logic-board.js
      describe: a function (level, id) that gives the words below a level, instead of its size
      points:   true if you play for the highest score. The game is then over when there are no moves left
  - INPUT and LOOK: how the board reacts and looks, see logic-screen.js.
*/

const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

// zoomed and cellSize: enlarge the squares of a big board, and to how many pixels
const settings = { zoomed: true, cellSize: LOOK.enlarged ?? 42, ...load(SETTINGS_KEY) };

/* ---------- Saving ---------- */

// save() and load() are in basics.js. A finished game goes into the statistics, see countGame() in statistics-page.js.
function saveGame() {
  if (!game) return;
  if (engine) {
    game.board = saveBoard();
    game.moves = engine.moveNumber() - 1;
  }
  if (game.finished) {
    const points = MODES[game.mode].points ? { score: game.score } : {};
    countGame(game, { won: !game.stuck, seconds: game.seconds, help: game.hints > 0, ...points });
  }
  save(saveKey(game.mode), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (saved?.mode !== mode || typeof saved.board !== 'string' || !Object.hasOwn(MODES[mode].levels, saved.level)) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's puzzle is gone
  return saved;
}

/* ---------- Starting ---------- */

// `date` is only there for the Daily puzzle. It is the seed then, so everybody gets the same puzzle.
function startGame(mode, level, date) {
  const seed = date ?? Math.floor(Math.random() * 1e15);
  makeBoard(puzzleId(MODES[mode].levels[level], seed));
  game = { mode, level, date, board: '', moves: 0, hints: 0, seconds: 0, finished: false };
  saveGame();
}

// Goes on with a saved game. Returns false if the puzzle in it cannot be read.
function openGame(saved) {
  if (!openBoard(saved.board)) return false;
  game = saved;
  return true;
}

/* ---------- Moves ---------- */

// Call this after everything that may have changed the board.
function afterMove() {
  if (!game.finished) {
    game.finished = Boolean(engine.isSolved());
    if (MODES[game.mode].points || LOOK.canLose) {
      if (MODES[game.mode].points) game.score = engine.countNow();
      game.stuck = isStuck();                      // the end of the game, but the board is not cleared
      game.finished ||= game.stuck;
    }
    if (game.finished) delete game.points;         // the puzzle is over, so there is nothing to go back to
  }
  saveGame();
}

// No moves left, although the puzzle is not solved? Most puzzles never have this.
const isStuck = () => Boolean(engine.isStuck());

// One second of playing has passed.
function tick() {
  game.seconds++;
  if (game.seconds % 10 === 0) saveGame();
}

/* ---------- Save points ----------
   Try something out, and go back when it turns out wrong. They are in the saved game, as long as the puzzle is not
   finished. One point is { number, moves, seconds, picture, board }: the board as a text and a tiny picture of it.
   The point without a number is where you were just before you went back. */

const MOST_POINTS = 12;                            // each takes a few kilobytes of the browser's storage

function addPoint(picture) {
  const points = game.points ??= [];
  const number = Math.max(0, ...points.map(point => point.number ?? 0)) + 1;
  points.push({ number, moves: engine.moveNumber() - 1, seconds: game.seconds, picture, board: saveBoard() });
  saveGame();
  return number;
}

// Goes back to a point. Returns false if that fails. The clock and the number of hints go on, so it is no trick for a best time.
function goToPoint(point, picture) {
  const now = saveBoard(), others = game.points.filter(({ number }) => number);
  if (!others.some(({ board }) => board === now)) {
    others.push({ moves: engine.moveNumber() - 1, seconds: game.seconds, picture, board: now });
  }
  if (!openBoard(point.board)) return false;
  game.points = others;
  saveGame();
  return true;
}

function removePoint(point) {
  game.points = game.points.filter(other => other !== point);
  saveGame();
}

/* ---------- Hints ---------- */

// Looks for the next step. Returns null if there is none, or:
//   mistake: true if this step takes back something wrong
//   back:    how many moves it takes back, because the puzzle cannot be solved any more from here. Usually 0
//   place:   [x, y, width, height] on the picture, in its own pixels
function askEngineForHint() {
  const found = engine.findHint();
  if (!found) return null;
  game.hints++;
  return { mistake: found === 2, back: engine.movesBack(), kind: engine.hintKind?.(), place: readHintPlace() };
}

const readHintPlace = () => [...new Int32Array(engine.memory.buffer, engine.hintPlace(), 4)];

// The same hint after the board got another size
function placeOfHint() {
  engine.findHint();
  return readHintPlace();
}

/* ---------- Best times ---------- */

// Stores the time if it is the fastest for this level. Games with hints do not count.
// Returns the best time so far in seconds, or undefined.
function updateBest() {
  const best = load(BEST_KEY) || {};
  const key = `${game.mode}-${game.level}`;
  if (!game.hints && !game.stuck && !(best[key] <= game.seconds)) {
    best[key] = game.seconds;
    save(BEST_KEY, best);
  }
  return best[key];
}

// The highest score so far, for a mode with points. It comes from the statistics.
const bestScoreOf = (mode, level) => Math.max(0, ...readStatistics()
  .filter(played => played.mode === mode && played.level === level).map(({ score }) => score));

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. Clearing it also forgets the best times,
   because they are on that page too. */

const makeStatistics = () => ({
  facts: puzzleFacts({ canLose: LOOK.canLose }),
  tables: modeTables({
    columnsOf: mode => (MODES[mode].points ? ['played', 'bestScore', 'averageScore']
      : LOOK.canLose ? ['played', 'won', 'bestTime', 'averageTime'] : ['solved', 'bestTime', 'averageTime']),
    bestOf: bestTimeOf
  })
    .filter(({ rows }) => rows.length)
});

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
