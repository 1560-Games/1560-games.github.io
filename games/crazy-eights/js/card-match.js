/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  card-match.js: the memory of a card game that is played in rounds, against the computer or with friends on one
  phone: who plays, the cards on the table, the points per round, undo, saving and statistics.
  It never touches the page. After a change, card-match-screen.js shows the new situation.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  What a game needs, see ../crazy-eights for an example:
  - modes.js has a STORAGE_NAME and MODES. A mode is { levels, players, goals } and can have daily or variant:
      players: the numbers of players you can pick, such as [2, 3, 4]
      goals:   the lengths you can pick, in points. 0 is a single round
  - rules.js has an object `rules` with these functions:
      newRound({ variant, players, starter }, random)   gives the table of a new round
      isAllowed(table, move)  may the player whose turn it is do this move? A move is a short text
      play(table, move, random)   does a move. It changes the table.
    The game may keep anything in a table, as long as it can be saved. This file only looks at:
      table.turn    the number of the player whose turn it is, from 0
      table.over    null, or { winner, points } when the round is over: the points each player gets.
                    The winner is -1 when nobody wins.
  - computer.js has chooseMove(table, level, random), which gives a move that is allowed.
  A friend on another phone: see board-match-online.js, which the board games use too.
*/

const SETTINGS_KEY = STORAGE_NAME + '.settings';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;

const isMode = name => Object.hasOwn(MODES, name);

// Can you play this game with a friend on another phone? And in which modes: those for two.
const hasOnline = typeof onlineGames !== 'undefined';
const hasGroups = false;                                   // more than two people online: not in the card games yet
const onlineModes = () => Object.keys(MODES).filter(mode => MODES[mode].players.includes(2));
// board-match-online.js asks for these. Card games have nothing special there: the dice decide who starts
const FEATURES = {};
const extraRules = () => [];

// The current game, null until one is started or loaded:
//   mode:     a key of MODES
//   level:    'easy', 'medium' or 'hard', or 'friends' without computer players
//   players:  how many play. Player 0 is you, but online you can also be player 1, see me()
//   people:   how many of them are persons on this phone: 1, or everyone
//   goal:     the points that win the game, or 0 for a single round
//   seed, throws: the dice, see dice() below
//   table:    the cards, see rules.js
//   rounds:   the points of every finished round, for example [[0, 12], [31, 0]]
//   past:     how the game was before each of your moves, for Undo
//   hints, undos: how much help you took
//   finished, winner: the end of the whole game
//   counted:  belongs to statistics-page.js
//   date:     only in the Daily game
//   starter:  only online: the player who starts the first round. Otherwise that is player 0
//   place...: only online, see board-match-online.js
let game = null;

// What you picked last time in the pop-up for a new game, and the options
const settings = { people: 1, players: 0, goal: 0, fourColours: false, showFits: true, fast: false, ...load(SETTINGS_KEY) };

function changeSetting(name, value) {
  settings[name] = value;
  save(SETTINGS_KEY, settings);
}

/* ---------- Saving ---------- */

// save() and load() are in basics.js.
function saveGame() {
  if (game?.place) onlineGames.keep(game);
  else if (game) save(saveKey(game.mode), game);
}

// Returns the saved game, or null if there is none, it is damaged, or it is the Daily game of another day.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (saved?.mode !== mode || !Array.isArray(saved.table?.hands) || !Array.isArray(saved.rounds) || !Array.isArray(saved.past)) return null;
  if (saved.table.hands.length !== saved.players) return null;
  return MODES[mode].daily && saved.date !== today() ? null : saved;
}

const isUnfinished = saved => Boolean(saved) && !saved.finished;

/* ---------- Dice ----------
   Every throw follows from the seed and the number of the throw. So after an undo the same cards come again,
   and the Daily game is the same for everyone who plays the same moves. */

function dice() {
  game.throws++;
  return makeSeededRandom(game.seed + Math.imul(game.throws, 0x9E3779B1))();
}

// Dice for the computer players. They throw often while they think, but that counts as one throw here.
const thinkingDice = () => makeSeededRandom(Math.floor(dice() * 2 ** 32));

/* ---------- Playing ---------- */

function startGame({ mode, level, players, people = 1, goal = 0 }) {
  const { daily } = MODES[mode];
  game = {
    mode, level, players, people, goal,
    seed: daily ? today() : Math.floor(Math.random() * 2 ** 32), throws: 0,
    table: null, rounds: [], past: [], hints: 0, undos: 0, finished: false, winner: null, counted: false,
    ...(daily && { date: today() })
  };
  startRound();
}

function startRound() {
  dealRound();
  saveGame();
}

// The players take turns to start a round.
function dealRound() {
  const { mode, players, starter = 0, rounds } = game, variant = MODES[mode].daily ? 'classic' : mode;
  game.table = rules.newRound({ variant, players, starter: (starter + rounds.length) % players }, dice);
  game.past = [];
}

// Your number. On one phone player 0 is you, online it is your seat at the table.
const me = () => game.place?.seat ?? 0;

// Does somebody at this phone play for this player?
const isPerson = player => (game.place ? player === me() : player < game.people);
const isPersonsTurn = () => !game.table.over && isPerson(game.table.turn);
// Not every game can make a list of all moves. Rummy only knows whether a move is allowed.
const allowedMoves = () => rules.legalMoves?.(game.table) ?? [];

// Does a move of the player whose turn it is. Returns false if it is not allowed.
function playMove(move) {
  if (game.table.over || !rules.isAllowed(game.table, move)) return false;
  if (game.place) {
    onlineScreen.say(move);                                // board-match-online.js does it, on both phones
    return true;
  }
  // With friends there is no undo: the next player may have seen something already
  if (game.people === 1 && isPersonsTurn()) {
    game.past.push(JSON.stringify({ table: game.table, throws: game.throws }));
    if (game.past.length > 40) game.past.shift();
  }
  rules.play(game.table, move, dice);
  if (game.table.over) finishRound();
  if (game.finished) countFinished();
  saveGame();
  return true;
}

const totals = () => Array.from({ length: game.players }, (_, player) => game.rounds.reduce((sum, points) => sum + points[player], 0));

function finishRound() {
  const { winner, points } = game.table.over;
  game.rounds.push(points);
  const scores = totals(), best = Math.max(...scores), leaders = scores.filter(score => score === best).length;
  if (game.goal ? best < game.goal || leaders > 1 : winner === -1) return;     // another round
  game.finished = true;
  game.winner = game.goal ? scores.indexOf(best) : winner;
}

// Puts the game in the statistics
function countFinished() {
  countGame(game, {
    ...(game.place && { level: 'online' }),
    won: isWon(), help: game.hints + game.undos > 0, players: game.players,
    ...(game.people > 1 && { winner: game.winner })
  });
}

const isWon = () => game.winner === me();

const canUndo = () => game.past.length > 0;

// Goes back to just before your last move, so the moves of the computers are taken back too.
function undoMove() {
  if (!canUndo()) return;
  const { table, throws } = JSON.parse(game.past.pop());
  if (game.table.over) game.rounds.pop();
  Object.assign(game, { table, throws, finished: false, winner: null, undos: game.undos + 1 });
  saveGame();
}

// A good move for the player whose turn it is. It asks the strongest computer player, who only sees
// what this player can see. Asking twice gives the same answer, and it does not change the cards to come.
const findHint = () => chooseMove(game.table, 'hard', makeSeededRandom(game.seed + game.throws));

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. */

COLUMNS.lostGames = { text: 'statLost', show: ({ games }) => games.length - wonOf(games).length };

function makeStatistics() {
  const games = readStatistics(), alone = games.filter(({ level }) => level !== 'friends' && level !== 'online');
  const together = games.filter(({ level }) => level === 'friends'), withOnline = games.filter(({ level }) => level === 'online');
  const tables = Object.keys(MODES).map(mode => ({
    title: t(mode), columns: ['played', 'won', 'lostGames'],
    rows: Object.keys(LEVELS).map(level => ({ name: t(level), games: alone.filter(played => played.mode === mode && played.level === level) }))
  }));
  const online = {
    title: t('online'), columns: ['played', 'won', 'lostGames'],
    rows: onlineModes().map(mode => ({ name: t(mode), games: withOnline.filter(played => played.mode === mode) }))
  };
  const winners = [0, 1, 2, 3].map(player => ({ name: t('playerNumber', { n: player + 1 }), games: together.filter(({ winner }) => winner === player) }));
  return {
    facts: games.length ? [
      [t('statPlayed'), games.length],
      [t('statWon'), percent(wonOf(alone).length, alone.length)],
      [t('statNoHelp'), wonOf(alone).filter(({ help }) => !help).length]
    ] : [],
    tables: [...tables, ...(hasOnline ? [online] : []), { title: t('withFriends'), columns: ['played'], headings: [t('statWon')], rows: winners }]
  };
}

const clearStatistics = () => save(STATISTICS_KEY, []);
