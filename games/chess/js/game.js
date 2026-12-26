/*
  1560 Games Chess, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the memory of the game: who plays, which moves were made, undo and saving.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
  The rules of chess are in rules.js, the computer player is in computer.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games.
const STORAGE_NAME = 'playfield.chess';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

const { WHITE, BLACK } = rules;

/* ---------- Other ways to start ----------
   A start position is written as FEN: the rows from top to bottom, with capitals for white.
   The first "-" after the side to move means: no castling. */

const pickFrom = list => list[Math.floor(Math.random() * list.length)];

// Endgame practice: you have a king and one piece, the computer only a king. The rest is how well it
// defends, as in COMPUTER_LEVELS.
const ENDINGS = {
  queenEnding: { piece: 'Q', depth: 30, seconds: .5, mistake: 0, overlook: 0 },
  rookEnding:  { piece: 'R', depth: 30, seconds: .5, mistake: 0, overlook: 0 }
};

const ANTICHESS_START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1';

// The pieces behind the pawns in a random order, the same for both sides.
// As in the normal game, one bishop is on a light square and the other on a dark one.
function shuffledStart() {
  const row = Array(8).fill('');
  row[pickFrom([0, 2, 4, 6])] = 'b';
  row[pickFrom([1, 3, 5, 7])] = 'b';
  for (const piece of 'qkrrnn') row[pickFrom([...row.keys()].filter(place => !row[place]))] = piece;
  const pieces = row.join('');
  return pieces === 'rnbqkbnr' ? shuffledStart() : `${pieces}/pppppppp/8/8/8/8/PPPPPPPP/${pieces.toUpperCase()} w - - 0 1`;
}

// Three pieces on random squares. White begins, so black may not be in check yet, and the kings
// and the piece may not stand next to the black king.
function endingStart(level) {
  for (;;) {
    const board = Array(64).fill('1');                     // a 1 stands for one empty square
    const [lost, king, piece] = Array.from({ length: 3 }, () => Math.floor(Math.random() * 64));
    const isNear = square => Math.abs(rules.rowOf(square) - rules.rowOf(lost)) <= 1 && Math.abs(rules.colOf(square) - rules.colOf(lost)) <= 1;
    if (isNear(king) || isNear(piece) || king === piece) continue;
    board[lost] = 'k';
    board[king] = 'K';
    board[piece] = ENDINGS[level].piece;
    const fen = Array.from({ length: 8 }, (_, row) => board.slice(row * 8, row * 8 + 8).join('')).join('/') + ' w - - 0 1';
    if (!rules.isAttacked(rules.readPosition(fen).board, lost, WHITE)) return fen;
  }
}

/* ---------- The modes ---------- */

// All modes, in the order of the start screen. `name` and `about` are keys in texts.js.
// Room for later: 'online' for a friend on another phone, and 'lichess' for ranked games.
// Those only need another way to receive a move. Everything else here can stay the same.
// variant:   behind the Variants button, and not in the statistics
// makeStart: gives another start position. It is saved with the game.
// practice:  you always play white, without a clock
// losing:    the rules of antichess, see rules.js
const MODES = {
  computer: { name: 'againstComputer', about: 'againstComputerAbout', levels: COMPUTER_LEVELS },
  friend:   { name: 'againstFriend', about: 'againstFriendAbout' },
  shuffled:  { name: 'shuffled', about: 'shuffledAbout', levels: COMPUTER_LEVELS, variant: true, makeStart: shuffledStart },
  endgame:   { name: 'endgame', about: 'endgameAbout', levels: ENDINGS, variant: true, makeStart: endingStart, practice: true },
  antichess: { name: 'antichess', about: 'antichessAbout', levels: COMPUTER_LEVELS, variant: true, losing: true, makeStart: () => ANTICHESS_START }
};
// The playing times: `minutes` for each player, and `extra` seconds after every move.
// These are common ones. The last two are long enough for ranked games on Lichess later.
const CLOCKS = {
  '3+2':   { minutes: 3, extra: 2 },
  '5+0':   { minutes: 5, extra: 0 },
  '10+0':  { minutes: 10, extra: 0 },
  '15+10': { minutes: 15, extra: 10 }
};
const isMode = name => Object.hasOwn(MODES, name);

// The current game, null until one is started or loaded:
//   mode, level: a key of MODES, and of its levels (null when it has none)
//   human:       the side of the player against the computer, WHITE or BLACK (0 when both are people)
//   start:       another start position, or undefined for the normal one
//   moves:       all moves as text, for example ['e2e4', 'e7e5']. The rest follows from this.
//   ended:       null, or { winner, reason } when it stopped before checkmate: somebody gave up,
//                both agreed to a draw, or the time was up
//   clock:       a key of CLOCKS, or null
//   left:        with a clock: the milliseconds left for white and black
//   help:        true after an undo or a hint
//   counted:     true when it is in the statistics, so that it never counts twice
let game = null;

// These follow from game.moves, see replay():
let position = null;     // the situation on the board, see rules.js
let result = null;       // null while the game goes on, otherwise { winner, reason }

const settings = { color: 'white', clock: 'none', showMoves: true, turnBoard: false, ...load(SETTINGS_KEY) };

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

function saveGame() {
  if (game) save(saveKey(game.mode), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode)), { levels, makeStart } = MODES[mode];
  if (saved?.mode !== mode || !Array.isArray(saved.moves)) return null;
  if (levels && (!Object.hasOwn(levels, saved.level) || ![WHITE, BLACK].includes(saved.human))) return null;
  if (saved.clock && (!Object.hasOwn(CLOCKS, saved.clock) || !Array.isArray(saved.left))) return null;
  if (makeStart && typeof saved.start !== 'string') return null;
  return playMoves(saved) ? saved : null;
}

/* ---------- From the list of moves to the board ---------- */

// The position at the start of a game
const startOf = ({ mode, start }) => rules.readPosition(start, Boolean(MODES[mode].losing));

// Plays the moves of a game from the start and returns the position, or null if a move is not allowed.
function playMoves(played) {
  const position = startOf(played), { moves } = played;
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
}

function openGame(saved) {
  game = saved;
  replay();
}

function startGame(mode, level = null, human = 0, clock = null) {
  const time = clock && CLOCKS[clock].minutes * 60000;
  const start = MODES[mode].makeStart?.(level);
  openGame({ mode, level, human, ...(start && { start }), moves: [], ended: null, clock, left: clock && [time, time], help: false, counted: false });
  saveGame();
}

/* ---------- Playing ---------- */

// Is it a person's turn, and not the computer's?
const isHumanTurn = () => !result && (!game.human || position.turn === game.human);

// The allowed moves of the piece on a square
const movesFrom = square => (result ? [] : rules.legalMoves(position).filter(move => rules.fromOf(move) === square));

function playMove(text) {
  if (game.clock) game.left[rules.listOf(position.turn)] += CLOCKS[game.clock].extra * 1000;
  game.moves.push(text);
  replay();
  countWhenOver();
  saveGame();
}

// Puts a finished game in the statistics. After checkmate you may still undo and play on,
// but the first result stands.
function countWhenOver() {
  if (!result || game.counted || MODES[game.mode].variant) return;
  const { mode, level, human, clock, moves, help } = game;
  addToStatistics({ mode, level, rating: COMPUTER_LEVELS[level]?.rating, human, clock: clock ?? null, ...result, moves: countMoves(moves), help: Boolean(help), date: new Date().toISOString() });
  game.counted = true;
}

// White and black together count as one move, as in chess books
const countMoves = moves => Math.ceil(moves.length / 2);

// Undo goes back to the player's own turn, so against the computer it usually takes back two moves.
// After giving up, a draw or the end of the time the game is really over. With a clock there is no undo.
const canUndo = () => !game.ended && !game.clock && game.moves.length > (game.human === BLACK ? 1 : 0);

function undo() {
  if (!canUndo()) return;
  do game.moves.pop(); while (game.human && (game.moves.length % 2 === 0 ? WHITE : BLACK) !== game.human);
  game.help = true;
  replay();
  saveGame();
}

// Ends the game before checkmate. The reason is 'resign', 'agreed', 'time' or 'timeDraw'.
function endGame(winner, reason) {
  game.ended = { winner, reason };
  replay();
  countWhenOver();
  saveGame();
}

/* ---------- The clock ---------- */

// Takes some milliseconds from the side to move. The clock starts after white's first move.
function spendTime(milliseconds) {
  if (!game?.clock || result || !game.moves.length) return;
  const side = rules.listOf(position.turn);
  game.left[side] = Math.max(0, game.left[side] - milliseconds);
  if (game.left[side] > 0) return;
  // Time is up. You cannot lose against somebody who only has a king left: then it is a draw.
  const other = -position.turn;
  const hasMore = position.board.some(piece => piece * other > 0 && piece * other !== rules.KING);
  if (hasMore || position.losing) endGame(other, 'time');
  else endGame(0, 'timeDraw');
}

/* ---------- Questions about the game ---------- */

// The moves in the short notation, such as ['e4', 'e5', 'Nf3']. `letters` are explained in rules.js.
function moveNames(letters) {
  const position = startOf(game);
  return game.moves.map(text => {
    const move = rules.textToMove(position, text), name = rules.describeMove(position, move, letters);
    rules.makeMove(position, move);
    return name;
  });
}

// What a side has captured, from queen to pawn: a list of piece numbers.
function capturedBy(side) {
  const list = position.past.map(({ captured }) => captured * -side).filter(kind => kind > 0);
  // A pawn captured en passant did not stand on the square the other pawn went to, so it is not
  // in the list yet. Everything that is missing from the pieces at the start and not in the list is such a pawn.
  const left = position.board.filter(piece => piece * side < 0).length;
  const atStart = startOf(game).board.filter(piece => piece * side < 0).length;
  while (list.length + left < atStart) list.push(rules.PAWN);
  return list.sort((a, b) => b - a);
}

// How many points a side is ahead, the way chess players count
const POINTS = [0, 1, 3, 3, 5, 9, 0];
const pointsAhead = side => position.board.reduce((sum, piece) => sum + POINTS[Math.abs(piece)] * Math.sign(piece), 0) * side;
