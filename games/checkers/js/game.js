/*
  1560 Games Checkers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the memory of the game: who plays, which moves were made, undo and saving.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
  The rules are in rules.js, the computer player is in computer.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games.
const STORAGE_NAME = 'checkers';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

const { WHITE, BLACK, KING } = rules;

// All modes, in the order of the start screen. `name` and `about` are keys in texts.js.
const MODES = {
  computer: { name: 'againstComputer', about: 'againstComputerAbout', levels: COMPUTER_LEVELS },
  friend:   { name: 'againstFriend', about: 'againstFriendAbout' }
};
const isMode = name => Object.hasOwn(MODES, name);

// The order in which the player can choose the rules. What they mean is in RULES in rules.js.
const RULE_NAMES = ['international', 'english', 'brazilian', 'russian', 'frisian'];

// The current game, null until one is started or loaded:
//   mode, level: a key of MODES, and of its levels (null when it has none)
//   rules, goal: a key of RULES and one of GOALS in rules.js
//   human:       the side of the player against the computer, WHITE or BLACK (0 when both are people)
//   moves:       all moves as text, for example ['32-28', '19-23', '28x19']. The rest follows from this.
//   ended:       null, or { winner, reason } when somebody gave up or both agreed to a draw
//   help:        true after an undo or a hint
//   counted:     true when it is in the statistics, so that it never counts twice
let game = null;

// These follow from game.moves, see replay():
let position = null;     // the situation on the board, see rules.js
let result = null;       // null while the game goes on, otherwise { winner, reason }
let options = [];        // all allowed moves, along every path

// `rules` is null until the player chooses, see usualRules() in screen.js
const settings = { rules: null, goal: 'normal', color: 'white', showMoves: true, showNumbers: false, turnBoard: false, ...load(SETTINGS_KEY) };

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

function saveGame() {
  if (game) save(saveKey(game.mode), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode)), { levels } = MODES[mode];
  if (saved?.mode !== mode || !Array.isArray(saved.moves)) return null;
  if (!Object.hasOwn(rules.RULES, saved.rules) || !rules.GOALS.includes(saved.goal)) return null;
  if (levels && (!Object.hasOwn(levels, saved.level) || ![WHITE, BLACK].includes(saved.human))) return null;
  return playMoves(saved) ? saved : null;
}

/* ---------- From the list of moves to the board ---------- */

// Plays all moves of a game from the start and returns the position, or null if a move is not allowed.
function playMoves({ rules: name, goal, moves }) {
  const position = rules.readPosition(name, goal);
  for (const text of moves) {
    const move = rules.textToMove(position, text);
    if (!move) return null;
    rules.makeMove(position, move);
  }
  return position;
}

// Call this whenever game.moves or game.ended changed.
function replay() {
  position = playMoves(game);
  result = rules.findEnd(position) ?? game.ended;
  options = result ? [] : rules.legalMoves(position, true);
}

function openGame(saved) {
  game = saved;
  replay();
}

// `choices` holds rules, goal, level and human
function startGame(mode, choices) {
  openGame({ mode, level: null, human: 0, ...choices, moves: [], ended: null, help: false, counted: false });
  saveGame();
}

/* ---------- Playing ---------- */

// Is it a person's turn, and not the computer's?
const isHumanTurn = () => !result && (!game.human || position.turn === game.human);

function playMove(text) {
  game.moves.push(text);
  replay();
  countWhenOver();
  saveGame();
}

// Puts a finished game in the statistics. After the end you may still undo and play on,
// but the first result stands.
function countWhenOver() {
  if (!result || game.counted) return;
  const { mode, rules, goal, level, human, moves, help } = game;
  addToStatistics({ mode, rules, goal, level, human, ...result, moves: countMoves(moves), help, date: new Date().toISOString() });
  game.counted = true;
}

// One move of each side together counts as one
const countMoves = moves => Math.ceil(moves.length / 2);

// Undo goes back to the player's own turn, so against the computer it usually takes back two moves.
// After giving up or agreeing on a draw the game is really over.
const canUndo = () => !game.ended && game.moves.length > (game.human === -position.rule.first ? 1 : 0);

function undo() {
  if (!canUndo()) return;
  do game.moves.pop(); while (game.human && (game.moves.length % 2 ? -1 : 1) * position.rule.first !== game.human);
  game.help = true;
  replay();
  saveGame();
}

// Ends the game early. The reason is 'resign' or 'agreed'.
function endGame(winner, reason) {
  game.ended = { winner, reason };
  replay();
  countWhenOver();
  saveGame();
}

/* ---------- Questions about the game ---------- */

// The moves in the short notation, such as ['32-28', '19-23', '28×19'].
function moveNames() {
  return position.past.map(({ move }) => rules.describeMove(position, move));
}

// How many pieces a side has captured
function capturedBy(side) {
  const other = rules.listOf(-side), { size } = position.rule;
  return size / 2 * (size / 2 - 1) - position.men[other] - position.kings[other];
}

// Is there anything to capture? Then you must.
const mustCapture = () => options.length > 0 && options[0].captured.length > 0;
