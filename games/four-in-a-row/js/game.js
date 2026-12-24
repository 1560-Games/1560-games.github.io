/*
  1560 Games Four in a Row, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the memory of the game: who plays, which moves were made, undo, scores and saving.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
  The rules are in rules.js, the computer player is in computer.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games.
const STORAGE_NAME = 'fourinarow';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const SCORES_KEY = STORAGE_NAME + '.scores';
// Each mode has a saved game per variant, so trying another variant never costs you a game
const saveKey = (mode, variant) => `${STORAGE_NAME}.game.${mode}.${variant}`;

const { YELLOW, PINK, VARIANTS } = rules;

// All modes, in the order of the start screen. `name` and `about` are keys in texts.js.
const MODES = {
  computer: { name: 'againstComputer', about: 'againstComputerAbout', levels: COMPUTER_LEVELS },
  friend:   { name: 'againstFriend', about: 'againstFriendAbout' }
};
const isMode = name => Object.hasOwn(MODES, name);

// The current game, null until one is started or loaded:
//   mode, variant: a key of MODES, and of VARIANTS in rules.js
//   level:         a key of COMPUTER_LEVELS, or null with two players
//   first:         who began, YELLOW or PINK. Against the computer you are always yellow.
//   moves:         all moves as text, for example ['4', '4', 'x4'], see rules.js. The rest follows from this.
//   counted:       true when it is in the scores, so that it never counts twice
let game = null;

// These follow from game.moves, see replay():
let position = null;     // the situation on the board, see rules.js
let result = null;       // null while the game goes on, otherwise { winner, reason }

// The variant on the start screen, and who starts against the computer: 'you', 'computer' or 'random'
const settings = { variant: 'classic', starter: 'you', ...load(SETTINGS_KEY) };
if (!Object.hasOwn(VARIANTS, settings.variant)) settings.variant = 'classic';
if (!['you', 'computer', 'random'].includes(settings.starter)) settings.starter = 'you';

function changeSetting(name, value) {
  settings[name] = value;
  save(SETTINGS_KEY, settings);
}

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

function saveGame() {
  if (game) save(saveKey(game.mode, game.variant), game);
}

// Returns the saved game, or null if there is none or it is damaged.
function readSavedGame(mode, variant) {
  const saved = load(saveKey(mode, variant)), { levels } = MODES[mode];
  if (saved?.mode !== mode || saved.variant !== variant || !Array.isArray(saved.moves)) return null;
  if (![YELLOW, PINK].includes(saved.first) || (levels && !Object.hasOwn(levels, saved.level))) return null;
  return playMoves(saved) ? saved : null;
}

const isUnfinished = saved => Boolean(saved) && !rules.findEnd(playMoves(saved));

/* ---------- From the list of moves to the board ---------- */

// Plays the moves from the start and returns the position, or null if a move is not allowed.
function playMoves({ variant, first, moves }) {
  const position = rules.startPosition(variant, first);
  for (const text of moves) {
    const move = rules.textToMove(position, text);
    if (move === null || rules.winnerOf(position)) return null;
    rules.makeMove(position, move);
  }
  return position;
}

// Call this whenever game.moves changed.
function replay() {
  position = playMoves(game);
  result = rules.findEnd(position);
}

function openGame(saved) {
  game = saved;
  replay();
}

function startGame(mode, variant, level = null) {
  let first;
  if (level) {
    const starter = settings.starter === 'random' ? (Math.random() < .5 ? 'you' : 'computer') : settings.starter;
    first = starter === 'you' ? YELLOW : PINK;
  } else first = nextToStart(variant);
  openGame({ mode, variant, level, first, moves: [], counted: false });
  saveGame();
}

// Starting is an advantage, so two players take turns to start. A game without moves does not count.
function nextToStart(variant) {
  const last = readSavedGame('friend', variant);
  if (!last) return YELLOW;
  return last.moves.length ? -last.first : last.first;
}

/* ---------- Playing ---------- */

// Is it a person's turn, and not the computer's?
const isHumanTurn = () => !result && (!game.level || position.turn === YELLOW);

function playMove(text) {
  game.moves.push(text);
  replay();
  if (result && !game.counted) {
    addToScores();
    game.counted = true;
  }
  saveGame();
}

// Undo goes back to the player's own turn, so against the computer it usually takes back two moves.
const canUndo = () => game.moves.length > (game.level && game.first === PINK ? 1 : 0);

function undo() {
  if (!canUndo()) return;
  do {
    game.moves.pop();
    replay();
  } while (game.level && position.turn !== YELLOW);
  saveGame();
}

/* ---------- Scores ----------
   Per variant and level: how many games won, drawn and lost. With two players that is seen from yellow.
   You may undo the end of a game and play on, but the first result stands. */

const scoreName = ({ mode, variant, level }) => [mode, variant, level].filter(Boolean).join('.');

function readScore(played) {
  const { won = 0, drawn = 0, lost = 0 } = load(SCORES_KEY)?.[scoreName(played)] ?? {};
  return { won, drawn, lost };
}

function addToScores() {
  const score = readScore(game);
  score[result.winner === YELLOW ? 'won' : result.winner === PINK ? 'lost' : 'drawn']++;
  save(SCORES_KEY, { ...load(SCORES_KEY), [scoreName(game)]: score });
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. It is counted from the scores. */

function makeStatistics() {
  const variants = Object.keys(VARIANTS), levels = Object.keys(COMPUTER_LEVELS);
  const computer = variants.map(variant => ({
    title: t('statTitle', { mode: t('againstComputer'), name: t(variant) }), columns: ['won', 'drawn', 'lost'],
    rows: levels.map(level => ({ name: t(level), count: readScore({ mode: 'computer', variant, level }) }))
  }));
  const friends = variants.map(variant => ({ name: t(variant), count: readScore({ mode: 'friend', variant }) }));
  return {
    facts: scoreFacts(computer.flatMap(({ rows }) => rows), friends, t('againstFriend')),
    tables: [...computer, {
      title: t('againstFriend'), columns: ['won', 'drawn', 'lost'],
      headings: [t('yellow'), t('statDrawn'), t('pink')], rows: friends
    }]
  };
}

const clearStatistics = () => save(SCORES_KEY, {});
