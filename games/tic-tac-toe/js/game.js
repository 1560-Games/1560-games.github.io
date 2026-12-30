/*
  1560 Games Tic-tac-toe, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the memory of the game: who plays which variant, the moves, undo, the score and saving.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
  The rules are in rules.js, the computer player is in computer.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games.
const STORAGE_NAME = 'tictactoe';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const SCORES_KEY = STORAGE_NAME + '.scores';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

// All modes, in the order of the start screen. `name` and `about` are keys in texts.js.
const MODES = {
  computer: { name: 'againstComputer', about: 'againstComputerAbout', levels: COMPUTER_LEVELS },
  friend:   { name: 'againstFriend', about: 'againstFriendAbout' },
  online:   { name: 'online', about: 'onlineAbout' }       // a friend on another phone. There can be many of these games.
};
const isMode = name => Object.hasOwn(MODES, name);

const COMPUTER = 2;      // against the computer you are player 1, and the computer is player 2

// The current game, null until one is started or loaded:
//   mode, variant: a key of MODES and one of VARIANTS
//   level:         a key of COMPUTER_LEVELS, or null in a game between two people
//   first:         the player who began, 1 or 2
//   moves:         all moves as numbers, see rules.js. The rest follows from this.
//   help:          true after an undo or a hint against the computer. Such a game does not count.
//   human, place, turn and more: only online, see online-mode.js
let game = null;

let position = null;     // the situation on the board, see rules.js. It follows from game.moves.

// starts: who begins against the computer: 'turns', 'me' or 'computer'
// next:   who begins the next game when you take turns, for each mode
const settings = { variant: 'classic', level: 'easy', starts: 'turns', next: { computer: 1, friend: 1 }, ...load(SETTINGS_KEY) };
const saveSettings = () => save(SETTINGS_KEY, settings);

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

function saveGame() {
  if (game?.place) onlineGames.keep(game);
  else if (game) save(saveKey(game.mode), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (saved?.mode !== mode || !Object.hasOwn(VARIANTS, saved.variant) || !Array.isArray(saved.moves)) return null;
  if (![1, 2].includes(saved.first)) return null;
  if (MODES[mode].levels && !Object.hasOwn(MODES[mode].levels, saved.level)) return null;
  return playMoves(saved) ? saved : null;
}

const isUnfinished = saved => Boolean(saved) && playMoves(saved).winner === null;

/* ---------- From the list of moves to the board ---------- */

// Plays all moves from the start and returns the position, or null if a move is not allowed.
function playMoves({ variant, first, moves }) {
  const position = rules.startPosition(variant, first);
  for (const move of moves) {
    if (!rules.isLegal(position, move)) return null;
    rules.play(position, move);
  }
  if (position.winner === null && rules.isRepeated(position)) position.winner = 0;
  return position;
}

// Call this whenever game.moves changed.
function replay() {
  position = playMoves(game);
  if (game.ended) position.winner = game.ended.winner;     // a friend online can give up
}

function openGame(saved) {
  game = saved;
  replay();
}

function startGame(mode, variant, level = null) {
  const takeTurns = mode === 'friend' || settings.starts === 'turns';
  const first = takeTurns ? settings.next[mode] : settings.starts === 'me' ? 1 : COMPUTER;
  openGame({ mode, variant, level: MODES[mode].levels ? level : null, first, moves: [], help: false });
  saveGame();
}

/* ---------- Playing ---------- */

const isOver = () => position.winner !== null;

// Is it the turn of somebody with this phone, and not of the computer or of a friend online?
const isHumanTurn = () => !isOver() && (game.place ? position.turn === game.human : !(game.mode === 'computer' && position.turn === COMPUTER));

function playMove(move) {
  if (game.place) return onlineMode.say(String(move));
  game.moves.push(move);
  replay();
  if (isOver()) finishGame();
  saveGame();
}

function finishGame() {
  settings.next[game.mode] = rules.other(game.first);
  saveSettings();
  if (!game.help) countGame(game, position.winner);
}

// Undo goes back to the player's own turn, so against the computer it usually takes back two moves.
// A move that you sent to a friend online is a move.
const canUndo = () => !isOver() && !game.place && game.moves.length > (game.mode === 'computer' && game.first === COMPUTER ? 1 : 0);

function undo() {
  if (!canUndo()) return;
  do {
    game.moves.pop();
    replay();
  } while (!isHumanTurn());
  if (game.mode === 'computer') game.help = true;
  saveGame();
}

/* ---------- The score ----------
   Every variant and level has its own score: [draws, won by player 1, won by player 2].
   So score[winner] is the number to raise, because a draw has winner 0.
   Online you count as player 1, also when you are player 2 on the board. */

const scoreName = ({ mode, variant, level } = game) => [mode, variant, level].filter(Boolean).join('.');   // 'computer.classic.easy'
const readScores = () => load(SCORES_KEY) ?? {};
const readScore = (played = game) => readScores()[scoreName(played)] ?? [0, 0, 0];

function countGame(played, winner) {
  const score = readScore(played);
  score[winner]++;
  save(SCORES_KEY, { ...readScores(), [scoreName(played)]: score });
}

function clearScore() {
  save(SCORES_KEY, { ...readScores(), [scoreName()]: [0, 0, 0] });
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. It is counted from the scores. */

function makeStatistics() {
  const variants = Object.keys(VARIANTS), levels = Object.keys(COMPUTER_LEVELS);
  const countOf = played => {
    const [drawn, won, lost] = readScore(played);          // seen from player 1, and that is you
    return { won, drawn, lost };
  };
  const computer = variants.map(variant => ({
    title: t('statTitle', { mode: t('againstComputer'), name: t(variant) }), columns: ['won', 'drawn', 'lost'],
    rows: levels.map(level => ({ name: t(level), count: countOf({ mode: 'computer', variant, level }) }))
  }));
  const [online, friends] = ['online', 'friend'].map(mode => variants.map(variant => ({ name: t(variant), count: countOf({ mode, variant }) })));
  return {
    facts: scoreFacts(computer.flatMap(({ rows }) => rows), friends, t('againstFriend')),
    tables: [...computer, { title: t('online'), columns: ['won', 'drawn', 'lost'], rows: online }, {
      title: t('againstFriend'), columns: ['won', 'drawn', 'lost'],
      headings: [t('player', { n: 1 }), t('statDrawn'), t('player', { n: 2 })], rows: friends
    }]
  };
}

const clearStatistics = () => save(SCORES_KEY, {});

/* ---------- Online games ----------
   What online-mode.js has to know. The setup of a game is { variant, first, side }. */

const onlineRules = {
  game: 'tic-tac-toe',
  sides: [1, 2],
  read: ({ variant, first }) => (Object.hasOwn(VARIANTS, variant) && [1, 2].includes(first) ? { variant, first } : null),
  begin: ({ variant, first }) => rules.startPosition(variant, first),
  play(position, text) {
    const move = rules.legalMoves(position).find(move => String(move) === text);
    if (move === undefined) return null;
    rules.play(position, move);
    return move;
  },
  findEnd(position) {
    if (position.winner !== null) return { winner: position.winner, reason: position.winner ? 'row' : 'full' };
    return rules.isRepeated(position) ? { winner: 0, reason: 'repeated' } : null;
  },
  detailsOf: ({ variant }) => ({ variant }),
  onResult: ({ ended: { winner }, human, ...saved }) => countGame(saved, !winner ? 0 : winner === human ? 1 : 2)
};
