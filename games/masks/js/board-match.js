/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  board-match.js: the memory of a board game for two to four players, against the computer or with friends on
  one phone: who plays, the table, the points per round, undo, saving, statistics and asking the computer.
  It never touches the page. After a change, board-match-screen.js shows the new situation.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  What a game needs, see ../morris for a short example:
  - modes.js has STORAGE_NAME, LEVELS, MODES and FEATURES:
      MODES     the ways to play. A mode is { players, goals } and can have variant: true
                  players: the numbers of players you can pick, such as [2, 3, 4]
                  goals:   the lengths you can pick, in points. Leave it out for games without points
      FEATURES  what is special about this game, everything may be left out:
                  facing:     two players sit opposite each other, with their names above and below the board
                  asksStart:  you can pick who starts. Otherwise the dice decide
                  hidden:     players have something that the others may not see, so the phone goes from hand to hand
                  noUndo:     no move can be taken back, because it shows you something
                  mostShown:  online: how many moves of your friend you see again when you come back. Normally 8
    and if you can tick extra rules in the pop-up for a new game:
      EXTRA_RULES   a list of { name, fits }. fits({ mode, players }) tells if the rule is of any use there.
                    The texts are called name and nameInfo
  - rules.js has a function makeRules(), which gives an object with:
      newRound({ mode, players, round, starter, extra, goal, rounds, online }, random)   the table of a new round.
                                   extra holds the ticked extra rules, such as { playOn: true },
                                   goal is 0 or the points that win, rounds has the points so far, see below,
                                   online is true against a friend on another phone
      allowedMoves(table)          the moves of the player whose turn it is. A move is a short text
      play(table, move, random)    does a move. It changes the table
      areTogether(table, a, b)     only for games with partners: are players a and b on the same side?
    The game may keep anything in a table, as long as it can be saved as text. This file only looks at:
      table.turn    the number of the player whose turn it is, from 0
      table.over    null, or { winner, points } when the round is over. The winner is -1 when nobody wins.
                    points is a list with the points of every player, only for games with points
  - computer.js has a function makeComputer(rules), which gives an object with:
      choose(table, level, random)   a move that is allowed, or a promise of one
    makeRules() and makeComputer() may not use anything from outside themselves, see makeWorker() below.
    If the computer needs more, such as a big table of numbers, a function workerParts() gives it as JavaScript text.
  - screen.js can have extraDetails() and extraFacts(games) for the statistics page.
  Friends on other phones: see board-match-online.js.
*/

const rules = makeRules();

const SETTINGS_KEY = STORAGE_NAME + '.settings';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;

const isMode = name => Object.hasOwn(MODES, name);

// Can you play this game with a friend on another phone? And in which modes for just the two of you?
const hasOnline = typeof onlineGames !== 'undefined';
const onlineModes = () => Object.keys(MODES).filter(mode => MODES[mode].players.includes(2));

// Also with three or more people, or with computer players? Then the page loads online-group.js too.
const hasGroups = hasOnline && typeof onlineGroup !== 'undefined';

// The current game, null until one is started or loaded:
//   mode, level: a key of MODES and of LEVELS. The level is null when only people play
//   players:  how many play. Player 0 is you, but online you can be any of them, see me()
//   people:   how many of them are persons on this phone. They come first: with 2 people, those are players 0 and 1.
//   goal:     the points that win the game, or 0 for a single round
//   extra:    the ticked extra rules, for example { playOn: true }
//   starter:  the player who starts the first round
//   seed, throws: the dice, see dice() below
//   table:    the board, see rules.js
//   rounds:   the points of every finished round, for example [[0, 12], [31, 0]]
//   past:     how the game was before each choice of a person, for Undo
//   hints, undos: how much help you took
//   finished, winner: the end of the whole game
//   counted:  belongs to statistics-page.js
//   place...: only online, see board-match-online.js
let game = null;

// What you picked last time in the pop-up for a new game, and the options
const settings = { people: 1, players: 0, goal: 0, start: 0, fast: false, showMoves: true, faceEachOther: true, autoMove: true, ...load(SETTINGS_KEY) };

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

// Returns the saved game, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (saved?.mode !== mode || !Array.isArray(saved.rounds) || !Array.isArray(saved.past)) return null;
  if (!(saved.table?.turn >= 0) || !MODES[mode].players.includes(saved.players)) return null;
  if (saved.people < saved.players && !Object.hasOwn(LEVELS, saved.level)) return null;
  return saved;
}

const isUnfinished = saved => Boolean(saved) && !saved.finished;

/* ---------- Dice ----------
   Every throw follows from the seed and the number of the throw. So after an undo the same dice come again,
   and undoing until you throw a six does not work. */

// Gives a function that works like Math.random(), but with the same numbers for the same seed
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32;
  };
}

function dice() {
  game.throws++;
  return makeSeededRandom(game.seed + Math.imul(game.throws, 0x9E3779B1))();
}

/* ---------- Playing ---------- */

function startGame({ mode, level = null, players, people = 1, goal = 0, starter = 0, extra = {} }) {
  game = {
    mode, level, players, people, goal, starter, extra,
    seed: Math.floor(Math.random() * 2 ** 32), throws: 0,
    table: null, rounds: [], past: [], hints: 0, undos: 0, finished: false, winner: null, counted: false
  };
  startRound();
}

function startRound() {
  dealRound();
  saveGame();
}

// The players take turns to start a round.
function dealRound() {
  const { mode, players, starter, rounds, extra, goal, place } = game;
  game.table = rules.newRound({ mode, players, round: rounds.length, starter: (starter + rounds.length) % players, extra, goal, rounds, online: Boolean(place) }, dice);
  game.past = [];
}

// Your number. On one phone player 0 is you, online it is your seat at the table. In a group the teams can change that.
const me = () => (game.group ? game.group.order.indexOf(game.place.seat) : game.place?.seat ?? 0);

// Does somebody at this phone play for this player? In a group the computer can play for you.
const isPerson = player => (game.place ? player === me() && (!game.group || onlineGroup.isPerson(game.group, game.place.seat)) : player < game.people);
const isPersonsTurn = () => !game.table.over && isPerson(game.table.turn);
const allowedMoves = () => (game.table.over ? [] : rules.allowedMoves(game.table));

// With hidden things there is no undo between friends: the next player may have seen something already.
// And online a move that you sent is a move.
const hasUndo = () => !game.place && !FEATURES.noUndo && (!FEATURES.hidden || game.people === 1);

// Does a move of the player whose turn it is. Returns false if it is not allowed.
function playMove(move) {
  if (game.place) {
    onlineScreen.say(move);                                // board-match-online.js does it, on both phones
    return true;
  }
  const moves = allowedMoves();
  if (!moves.includes(move)) return false;
  // Undo goes back to your last real choice, so not to a move that was the only one
  if (hasUndo() && isPersonsTurn() && moves.length > 1) {
    game.past.push(JSON.stringify({ table: game.table, throws: game.throws }));
    if (game.past.length > 60) game.past.shift();
  }
  rules.play(game.table, move, dice);
  if (game.table.over) finishRound();
  if (game.finished) countFinished();
  saveGame();
  return true;
}

const totals = () => Array.from({ length: game.players }, (_, player) => game.rounds.reduce((sum, points) => sum + points[player], 0));

const areTogether = (one, other) => one === other || Boolean(rules.areTogether?.(game.table, one, other));

// Did you win, alone or with your partner? Not when the computer had to finish it for you.
const isWon = () => game.winner >= 0 && isPerson(me()) && areTogether(me(), game.winner);

function finishRound() {
  const { winner, points } = game.table.over;
  if (points) game.rounds.push(points);
  if (game.goal) {
    const scores = totals(), best = Math.max(...scores), leader = scores.indexOf(best);
    const isTie = scores.some((score, player) => score === best && !areTogether(player, leader));
    if (best < game.goal || isTie) return;                 // another round
    game.winner = leader;
  } else game.winner = winner;
  game.finished = true;
}

// Puts the game in the statistics
function countFinished() {
  countGame(game, {
    level: game.place ? 'online' : game.people > 1 ? 'friends' : game.level,
    won: isWon(), drawn: game.winner === -1, help: game.hints + game.undos > 0, players: game.players,
    ...(game.people > 1 && { winner: game.winner }),
    ...(typeof extraDetails === 'function' && extraDetails())
  });
}

const canUndo = () => game.past.length > 0;

// Goes back to just before your last choice, so what the computers did after it is taken back too.
function undoMove() {
  if (!canUndo()) return;
  const { table, throws } = JSON.parse(game.past.pop());
  if (game.table.over?.points) game.rounds.pop();
  Object.assign(game, { table, throws, finished: false, winner: null, undos: game.undos + 1 });
  saveGame();
}

/* ---------- Asking the computer ----------
   Thinking can take a second. On the page itself, everything would freeze meanwhile. A Worker runs beside
   the page. Normally you give it the address of a file, but browsers refuse that when index.html is opened by
   double-click. So we make its code from the functions we already have: writing a function between ${ }
   gives its source text. */

let worker = null;
let giveAnswer = null;     // what to do with the answer. null when nobody waits for one

function makeWorker() {
  const code = `
    const makeSeededRandom = ${makeSeededRandom};
    const computer = (${makeComputer})((${makeRules})());
    ${typeof workerParts === 'function' ? workerParts() : ''}
    onmessage = async ({ data }) => postMessage(await computer.choose(data.table, data.level, makeSeededRandom(data.seed)));`;
  return new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
}

// Use it with await: the answer is a move. The seed decides what the computer does by chance.
function askComputer(level, seed, table = game.table) {
  const question = { table, level, seed };
  return new Promise(resolve => {
    giveAnswer = move => { giveAnswer = null; resolve(move); };
    // Without a worker the game still works, but the page freezes while the computer thinks
    const withoutWorker = () => {
      worker = null;
      setTimeout(async () => giveAnswer?.(await makeComputer(rules).choose(structuredClone(question.table), level, makeSeededRandom(seed))), 20);
    };
    try {
      worker ??= makeWorker();
      worker.onmessage = ({ data }) => giveAnswer?.(data);
      worker.onerror = withoutWorker;
      worker.postMessage(question);
    } catch { withoutWorker(); }
  });
}

// Ends the thinking at once. The answer never comes, and the next question starts a new worker.
function stopComputer() {
  if (!giveAnswer) return;
  giveAnswer = null;
  worker?.terminate();
  worker = null;
}

const askForMove = () => askComputer(game.level, Math.floor(dice() * 2 ** 32));

// A good move for the player whose turn it is, from the strongest computer player.
// Asking twice gives the same answer, and it does not change the dice to come.
const askForHint = () => askComputer(Object.keys(LEVELS).at(-1), game.seed + game.throws);

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. */

function mostWinsInARow(games) {
  let most = 0, now = 0;
  for (const { won } of games) {
    now = won ? now + 1 : 0;
    most = Math.max(most, now);
  }
  return most;
}

function makeStatistics() {
  const games = readStatistics(), alone = games.filter(({ level }) => level !== 'friends' && level !== 'online');
  const together = games.filter(({ level }) => level === 'friends'), withOnline = games.filter(({ level }) => level === 'online');
  const countOf = list => {
    const won = wonOf(list).length, drawn = list.filter(played => played.drawn).length;
    return { won, drawn, lost: list.length - won - drawn };
  };
  const tables = Object.keys(MODES).map(mode => ({
    title: t(mode), columns: ['won', 'drawn', 'lost'],
    rows: Object.keys(LEVELS).map(level => {
      const list = alone.filter(played => played.mode === mode && played.level === level);
      return { name: t(level), games: list, count: countOf(list) };
    })
  }));
  const online = {
    title: t('online'), columns: ['won', 'drawn', 'lost'],
    rows: onlineModes().map(mode => {
      const list = withOnline.filter(played => played.mode === mode);
      return { name: t(mode), games: list, count: countOf(list) };
    })
  };
  const winners = [0, 1, 2, 3].map(player => ({ name: t('playerNumber', { n: player + 1 }), games: together.filter(({ winner }) => winner === player) }));
  return {
    facts: games.length ? [
      [t('statPlayed'), games.length],
      [t('statWon'), percent(wonOf(alone).length, alone.length)],
      [t('statNoHelp'), wonOf(alone).filter(({ help }) => !help).length],
      [t('statRow'), mostWinsInARow(alone)],
      ...(typeof extraFacts === 'function' ? extraFacts(games) : [])
    ] : [],
    tables: [...tables, ...(hasOnline ? [online] : []), { title: t('withFriends'), columns: ['played'], headings: [t('statWon')], rows: winners }]
  };
}

const clearStatistics = () => save(STATISTICS_KEY, []);

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeSeededRandom };
