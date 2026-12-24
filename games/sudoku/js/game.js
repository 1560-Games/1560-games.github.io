/*
  Sudoku, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

const SETTINGS_KEY = 'playfield.sudoku.settings';
const BEST_KEY = 'playfield.sudoku.best';
const STATISTICS_KEY = 'playfield.sudoku.statistics';

// The ways to play. The words are in texts.js: a mode's name has the same key as the mode
// itself, and about holds the key of one line about it.
// daily:  one puzzle per date; the day of the week decides the level
// start:  the mode is played in "runs": puzzle after puzzle until you lose. This is what you
//         get for one whole run. In a mode without it, the player picks a level.
// boards: the player also picks a size and an extra rule. All other modes are plain 9 by 9 sudoku.
const MODES = {
  daily:    { daily: true },
  classic:  { about: 'aboutClassic' },
  endless:  { about: 'aboutEndless', start: { hints: 3, lives: 5 } },
  timed:    { about: 'aboutTimed', start: { hints: 3, timeLeft: 180 } }, // seconds
  variants: { about: 'aboutVariants', boards: true }
};
const isMode = name => Object.hasOwn(MODES, name);

// What you play on is a "board": a size and at most one extra rule (SIZES and RULES in generator.js).
const PLAIN = { size: 'nine', rule: 'none' };

// The rules to choose from in Variants. 9 by 9 without a rule is missing there, because that is Classic.
const variantRules = size => rulesFor(size).filter(rule => size !== 'nine' || rule !== 'none');
const VARIANTS = Object.keys(SIZES).flatMap(size => variantRules(size).map(rule => ({ size, rule })));

// A short name for a variant: 'six', 'chaos' or 'six-chaos'
const boardName = ({ size, rule }) => [size, rule].filter(part => part !== 'nine' && part !== 'none').join('-');

// What is special about a board, for example "6x6 Chaos". Empty for the plain one.
const describeBoard = ({ size, rule }) => [size !== 'nine' && t(size), rule !== 'none' && t(rule)].filter(Boolean).join(' ');

// Every mode has its own saved game, and so has every variant. You can switch without losing anything.
// Never change these names: they are how the games on people's phones are found again.
// The first Classic game was saved as 'game', long before there was anything else.
const saveKey = (mode, board) => 'playfield.sudoku.' +
  (MODES[mode].boards ? boardName(board) : mode === 'classic' ? 'game' : mode);

const TIME_STEP = 10;   // Timed: seconds won by a correct digit, or lost by a wrong one

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

// variant: the board you last played on in Variants
// bigCell: how big the squares of an enlarged big board are, in pixels, or 0 to show the whole board
const settings = { showMistakes: true, highlightSame: true, variant: null, bigCell: 50, ...load(SETTINGS_KEY) };

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

// A solved puzzle or a finished run goes into the statistics, see countGame() in statistics-page.js.
function saveGame() {
  if (!game) return;
  if (game.run?.over) countGame(game, { score: game.run.solved, seconds: game.seconds });
  else if (game.finished && !game.run) {
    countGame(game, { board: boardName(game.board), won: true, seconds: game.seconds, help: game.hints > 0 });
  }
  save(saveKey(game.mode, game.board), game);
}

// With some rules every puzzle has something of its own on the board, which is saved with the game:
//   boxOf:     for each cell in which box it is
//   evenCells: the list of shaded cells
//   signs:     the list of signs between two cells, see withSigns() in generator.js
//   cages:     the list of groups with their totals, see withCages()
//   lines:     the list of lines, see withLines()
const OWN_PART = { chaos: 'boxOf', evenodd: 'evenCells', dots: 'signs', greater: 'signs', killer: 'cages', thermo: 'lines' };

// That part of a shape or a game, for example { signs: [...] }. Empty for all other rules.
const ownPart = (board, from) => (OWN_PART[board.rule] ? { [OWN_PART[board.rule]]: from[OWN_PART[board.rule]] } : {});

// Returns the saved game of a mode (in Variants: of one board), or null if there is none or it is damaged.
function readSavedGame(mode, board) {
  const saved = load(saveKey(mode, board));
  if (!saved || !Array.isArray(saved.history)) return null;     // first, because shapeOf() is a lot of work
  const cellCount = shapeOf(board).size ** 2;
  const isGrid = list => Array.isArray(list) && list.length === cellCount;
  if (![saved.puzzle, saved.solution, saved.digits, saved.notes].every(isGrid)) return null;
  if (!Object.values(ownPart(board, saved)).every(Array.isArray)) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's puzzle is gone
  if (MODES[mode].start ? !saved.run : !levelsFor(board)[saved.level]) return null;
  // Older saved games have no board yet, and call 6x6 and Chaos a mode of their own
  return Object.assign(saved, { mode, board });
}

// Can the player go on with this saved game? A solved puzzle in a run counts too: the next one is waiting.
const canContinue = saved => Boolean(saved) && (saved.run ? !saved.run.over : !saved.finished);

// The board of a mode. In Variants the one you last played on. If we don't know that,
// one with a game to go on with, or else 9 by 9 Chaos.
function lastBoard(mode) {
  if (!MODES[mode].boards) return PLAIN;
  const last = settings.variant;
  return VARIANTS.find(board => board.size === last?.size && board.rule === last?.rule)
    ?? VARIANTS.find(board => canContinue(readSavedGame(mode, board))) ?? { size: 'nine', rule: 'chaos' };
}

function rememberVariant(board) {
  settings.variant = board;
  save(SETTINGS_KEY, settings);
}

/* ---------- Starting ---------- */

// `extra` holds the rest: always { mode, board }, and then
//   Classic and Variants: level, such as 'easy'
//   Daily: level and date
//   Endless and Timed: run, and seconds for the time played so far
//   with some rules: what this puzzle has of its own, see OWN_PART
function startGame(puzzle, solution, extra) {
  game = {
    puzzle,                     // the digits you start with; they never change
    solution,
    digits: [...puzzle],        // what is on the board now, 0 = empty
    notes: puzzle.map(() => 0),  // small digits per cell, as a bitmask (see generator.js)
    history: [],                // one entry per move, for undo
    mistakes: 0,
    hints: 0,
    seconds: 0,
    finished: false,
    paid: [],                   // Timed: the cells that already gave their extra seconds
    ...extra
  };
  saveGame();
}

// The part of a run that carries over from puzzle to puzzle
function freshRun(mode) {
  return { number: 1, solved: 0, over: false, ...MODES[mode].start };
}

// How hard puzzle number 1, 2, 3... of a run is. After the last step it stays the same.
function runTarget(number) {
  return ENDLESS_STEPS[Math.min(number, ENDLESS_STEPS.length) - 1];
}

/* ---------- Questions about the board ---------- */

// The shape of the current game. With some rules (see OWN_PART) every game has its own,
// which we make once from what was saved.
let ownShape = null, ownShapeFor = null;
function shapeNow() {
  const { boxOf, evenCells, signs, cages, lines } = game;
  const normal = shapeOf(game.board);
  if (!OWN_PART[game.board.rule]) return normal;
  if (ownShapeFor !== game) {
    ownShape = boxOf ? makeShape(normal.size, boxOf) : signs ? withSigns(normal, signs) : cages ? withCages(normal, cages)
      : lines ? withLines(normal, lines) : withEvenCells(normal, evenCells);
    ownShapeFor = game;
  }
  return ownShape;
}

const isGiven = cell => game.puzzle[cell] !== 0;
const isWrong = cell => game.digits[cell] !== 0 && game.digits[cell] !== game.solution[cell];
const hasEnded = () => game.finished || Boolean(game.run?.over);   // solved, or the run is lost
const showsMistakes = () => settings.showMistakes || Boolean(game.run); // always on in a run
const hintsLeft = () => (game.run ? game.run.hints : Infinity);
const isFull = () => !game.digits.includes(0);

// How many of this digit still have to be placed
function countLeft(digit) {
  return Math.max(0, shapeNow().size - game.digits.filter(other => other === digit).length);
}

/* ---------- Moves ---------- */

// Remembers how some cells look now, so that undo can put them back.
function remember(cells) {
  game.history.push(cells.map(cell => [cell, game.digits[cell], game.notes[cell]]));
}

// Puts a digit in a cell and removes that note from the row, column, box and so on.
function setDigit(cell, digit) {
  const bit = bitOf(digit);
  const peersWithNote = shapeNow().peers[cell].filter(peer => game.notes[peer] & bit);
  remember([cell, ...peersWithNote]);
  game.digits[cell] = digit;
  game.notes[cell] = 0;
  for (const peer of peersWithNote) game.notes[peer] &= ~bit;
  game.finished = game.digits.every((value, i) => value === game.solution[i]);
  if (game.finished && game.run) {
    game.run.solved++;
    updateBestRun();
  }
}

// The player enters a digit. Entering the same digit again takes it away.
// Returns 'wrong' for a counted mistake, 'paid' when it earned time, otherwise ''.
function enterDigit(cell, digit) {
  if (hasEnded() || isGiven(cell)) return '';
  if (game.digits[cell] === digit) { eraseCell(cell); return ''; }
  setDigit(cell, digit);
  let result = '';
  if (showsMistakes() && isWrong(cell)) {
    result = 'wrong';
    game.mistakes++;
    if (game.mode === 'endless') loseLife();
    if (game.mode === 'timed') changeTime(-TIME_STEP);
  } else if (game.mode === 'timed' && !game.paid.includes(cell)) {
    result = 'paid';
    game.paid.push(cell);       // each cell pays once, so erasing and refilling is no trick
    changeTime(TIME_STEP);
  }
  saveGame();
  return result;
}

// Endless. Undo does not give a life back.
function loseLife() {
  game.run.lives--;
  if (game.run.lives === 0) game.run.over = true;
}

// Timed. Adds seconds to the clock, or takes them off. At zero the run is over.
function changeTime(seconds) {
  game.run.timeLeft = Math.max(0, game.run.timeLeft + seconds);
  if (game.run.timeLeft === 0) game.run.over = true;
}

// One second of playing has passed.
function tick() {
  game.seconds++;
  if (game.mode === 'timed') changeTime(-1);
  if (game.seconds % 10 === 0 || hasEnded()) saveGame();
}

// Stops a run on request. The score so far stays.
function endRun() {
  game.run.over = true;
  saveGame();
}

// Switches one note on or off. ^ ("exclusive or") flips a single switch of the bitmask.
function toggleNote(cell, digit) {
  if (hasEnded() || game.digits[cell]) return;
  remember([cell]);
  game.notes[cell] ^= bitOf(digit);
  saveGame();
}

function eraseCell(cell) {
  if (hasEnded() || isGiven(cell) || (!game.digits[cell] && !game.notes[cell])) return;
  remember([cell]);
  game.digits[cell] = 0;
  game.notes[cell] = 0;
  saveGame();
}

// Takes back the last move. Returns the cell it was about, or null if there is none.
function undo() {
  if (hasEnded() || !game.history.length) return null;
  const move = game.history.pop();
  for (const [cell, digit, notes] of move) {
    game.digits[cell] = digit;
    game.notes[cell] = notes;
  }
  saveGame();
  return move[0][0];
}

// Fills in the right digit. Returns false if the cell was already right or no hints are left.
function giveHint(cell) {
  if (hasEnded() || hintsLeft() === 0 || game.digits[cell] === game.solution[cell]) return false;
  setDigit(cell, game.solution[cell]);
  game.paid?.push(cell);        // a hint never earns time (?. because older saved games have no list)
  game.hints++;
  if (game.run) game.run.hints--;
  saveGame();
  return true;
}

/* ---------- Winning ---------- */

// 'easy', 'six-easy' or 'daily-easy'. Do not change these either.
const bestKey = (mode, board, level) => [mode === 'daily' ? 'daily' : boardName(board), level].filter(Boolean).join('-');

// Stores the time if it is the fastest for this level and board. Games with hints do not count.
// Returns the best time so far in seconds, or undefined.
function updateBest() {
  const best = load(BEST_KEY) || {}, key = bestKey(game.mode, game.board, game.level);
  if (!game.hints && !(best[key] <= game.seconds)) {
    best[key] = game.seconds;
    save(BEST_KEY, best);
  }
  return best[key];
}

// Endless and Timed: the most puzzles solved in one run. Stored after every solved puzzle.
const bestRun = mode => (load(BEST_KEY) || {})[mode] || 0;
function updateBestRun() {
  if (game.run.solved > bestRun(game.mode)) save(BEST_KEY, { ...load(BEST_KEY), [game.mode]: game.run.solved });
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. Clearing it also forgets the best times,
   because they are on that page too. */

// Daily and Classic have a table each, then the runs, then a table for every variant you have played.
function makeStatistics() {
  const games = readStatistics(), best = load(BEST_KEY) ?? {}, puzzles = wonOf(games);
  const boardTable = (title, mode, board) => ({
    title, columns: ['solved', 'bestTime', 'averageTime'],
    rows: Object.keys(levelsFor(board)).map(level => ({
      name: t(level),
      games: puzzles.filter(played => played.mode === mode && played.board === boardName(board) && played.level === level),
      best: best[bestKey(mode, board, level)]
    }))
  });
  const runs = Object.keys(MODES).filter(mode => MODES[mode].start);
  return {
    facts: games.length ? [
      [t('statSolved'), puzzles.length + sumOf(games, 'score')],
      [t('statNoHints'), puzzles.filter(played => !played.help).length],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [
      boardTable(t('daily'), 'daily', PLAIN),
      boardTable(t('classic'), 'classic', PLAIN),
      {
        title: t('statRuns'), columns: ['played', 'bestScore', 'averageScore'],
        headings: [t('statPlayed'), t('statMostSolved'), t('statAverage')],
        rows: runs.map(mode => ({ name: t(mode), games: games.filter(played => played.mode === mode), best: bestRun(mode) }))
      },
      ...VARIANTS.map(board => boardTable(describeBoard(board), 'variants', board))
    ]
  };
}

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
