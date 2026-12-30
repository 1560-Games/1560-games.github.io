/*
  1560 Games Reversi, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the memory of the game: who plays, which moves were made, undo and saving.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
  The rules are in rules.js, the computer player is in computer.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games.
const STORAGE_NAME = 'reversi';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

const { BLACK, WHITE } = rules;

// All modes, in the order of the start screen. `name` and `about` are keys in texts.js.
const MODES = {
  computer: { name: 'againstComputer', about: 'againstComputerAbout', levels: COMPUTER_LEVELS },
  friend:   { name: 'againstFriend', about: 'againstFriendAbout' },
  online:   { name: 'online', about: 'onlineAbout' }       // a friend on another phone. There can be many of these games.
};
const isMode = name => Object.hasOwn(MODES, name);

/* ---------- Variants ----------
   Every choice can be combined with every other one. NORMAL is the game as most people know it. */

const VARIANTS = {
  size:  [6, 8, 10],
  goal:  ['most', 'fewest'],
  start: ['classic', 'free'],
  holes: ['none', 'some']
};
const NORMAL = { size: 8, goal: 'most', start: 'classic', holes: 'none' };
const HOLE_PAIRS = { 6: 1, 8: 2, 10: 3 };                  // how many pairs of holes a board gets

// Picks random holes. They come in pairs, opposite each other, so that the board is as fair as without them.
// They stay away from the middle, where the game starts.
function pickHoles(size) {
  const position = rules.makePosition({ size }), holes = [];
  while (holes.length < HOLE_PAIRS[size] * 2) {
    const square = position.squares[Math.floor(Math.random() * position.squares.length)];
    const row = rules.rowOf(position, square), col = rules.colOf(position, square), last = size - 1;
    const isMiddle = [row, col].every(at => Math.abs(at - last / 2) < 2);
    const pair = [square, rules.squareAt(position, last - row, last - col)].map(at => rules.squareName(position, at));
    if (!isMiddle && !holes.includes(pair[0])) holes.push(...pair);
  }
  return holes;
}

// From the choices in the pop-up to the variant of one game, see makePosition() in rules.js
const makeVariant = ({ size, goal, start, holes }) => ({ size, goal, start, holes: holes === 'some' ? pickHoles(size) : [] });

const isNormal = ({ size, goal, start, holes }) => size === NORMAL.size && goal === NORMAL.goal && start === NORMAL.start && !holes.length;

function isVariant(variant) {
  if (!variant || !Array.isArray(variant.holes)) return false;
  if (!['size', 'goal', 'start'].every(name => VARIANTS[name].includes(variant[name]))) return false;
  const position = rules.makePosition({ size: variant.size });
  return variant.holes.every(name => rules.nameToSquare(position, name) >= 0);
}

/* ---------- The current game ---------- */

// null until a game is started or loaded:
//   mode, level: a key of MODES, and of its levels (null when it has none)
//   human:       the side of the player against the computer, BLACK or WHITE (0 when both are people)
//   variant:     size, goal, start and holes
//   moves:       all moves as text, for example ['d3', 'c5']. The rest follows from this.
//   ended:       null, or { winner, reason: 'resign' } when somebody gave up
//   help:        true after an undo or a hint
//   counted:     true when it is in the statistics, so that it never counts twice
//   place, turn and more: only online, see online-mode.js. `human` is then your side.
let game = null;

// These follow from game.moves, see replay():
let position = null;     // the situation on the board, see rules.js
let result = null;       // null while the game goes on, otherwise { winner, reason }
let turns = [];          // whose turn it was before each move. Skipped turns make this irregular.

const settings = { color: 'black', ...NORMAL, showMoves: true, faceEachOther: true, ...load(SETTINGS_KEY) };
for (const name of Object.keys(VARIANTS)) if (!VARIANTS[name].includes(settings[name])) settings[name] = NORMAL[name];

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

function saveGame() {
  if (game?.place) onlineGames.keep(game);
  else if (game) save(saveKey(game.mode), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode)), { levels } = MODES[mode];
  if (saved?.mode !== mode || !Array.isArray(saved.moves) || !isVariant(saved.variant)) return null;
  if (levels && (!Object.hasOwn(levels, saved.level) || ![BLACK, WHITE].includes(saved.human))) return null;
  return playMoves(saved) ? saved : null;
}

/* ---------- From the list of moves to the board ---------- */

// Plays the moves of a game from the start. Returns the position and whose turn it was
// before each move, or null if a move is not allowed.
function playMoves({ variant, moves }) {
  const position = rules.makePosition(variant), turns = [];
  for (const name of moves) {
    const square = rules.nameToSquare(position, name);
    if (!position.turn || !rules.movesFor(position, position.turn).includes(square)) return null;
    turns.push(position.turn);
    rules.makeMove(position, square);
  }
  return { position, turns };
}

// Call this whenever game.moves or game.ended changed.
function replay() {
  ({ position, turns } = playMoves(game));
  result = rules.findEnd(position) ?? game.ended;
}

function openGame(saved) {
  game = saved;
  replay();
}

function startGame(mode, level, human, variant) {
  openGame({ mode, level, human, variant, moves: [], ended: null, help: false, counted: false });
  saveGame();
}

const isUnfinished = saved => Boolean(saved) && !saved.ended && playMoves(saved).position.turn !== 0;

/* ---------- Playing ---------- */

// Is it a person's turn, and not the computer's?
const isHumanTurn = () => !result && (!game.human || position.turn === game.human);

const allowedMoves = () => (result ? [] : rules.movesFor(position, position.turn));

function playMove(name) {
  if (game.place) return onlineMode.say(name);
  game.moves.push(name);
  replay();
  countWhenOver();
  saveGame();
}

// Puts a finished game in the statistics. You may still undo and play on, but the first result stands.
function countWhenOver(played = game, end = result) {
  if (!end || played.counted) return;
  const { mode, level, human, variant, help } = played, discs = rules.countDiscs(playMoves(played).position);
  addToStatistics({ mode, level, human, variant, ...end, ...discs, help, date: new Date().toISOString() });
  played.counted = true;
}

// Undo goes back to the last time it was the player's own turn. Against the computer that is usually two
// moves, but more when the computer played twice. Returns -1 when there is nothing to undo.
// A move that you sent to a friend online is a move.
const undoPoint = () => (game.ended || game.place ? -1 : game.human ? turns.lastIndexOf(game.human) : game.moves.length - 1);
const canUndo = () => undoPoint() >= 0;

function undo() {
  if (!canUndo()) return;
  game.moves.length = undoPoint();
  game.help = true;
  replay();
  saveGame();
}

function giveUp() {
  game.ended = { winner: game.human ? -game.human : -position.turn, reason: 'resign' };
  replay();
  countWhenOver();
  saveGame();
}

/* ---------- Online games ----------
   What online-mode.js has to know. The setup of a game is { variant, side }. */

const onlineRules = {
  game: 'reversi',
  sides: [BLACK, WHITE],
  read({ variant }) {
    if (!isVariant(variant)) return null;
    // Holes in the middle would stop the first four discs
    const { size, goal, start, holes } = variant, position = rules.makePosition({ size });
    const isRight = holes.length <= HOLE_PAIRS[size] * 2 && !position.middle.some(square => holes.includes(rules.squareName(position, square)));
    return isRight ? { variant: { size, goal, start, holes } } : null;
  },
  begin: ({ variant }) => rules.makePosition(variant),
  play(position, name) {
    const square = rules.nameToSquare(position, name);
    if (square < 0 || !rules.movesFor(position, position.turn).includes(square)) return null;
    rules.makeMove(position, square);
    return name;
  },
  findEnd: position => rules.findEnd(position),
  detailsOf: saved => ({ variant: saved.variant, ...rules.countDiscs(playMoves(saved).position) }),
  onResult: saved => countWhenOver(saved, saved.ended)
};
