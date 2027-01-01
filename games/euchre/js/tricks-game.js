/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tricks-game.js: the memory of a trick-taking game: the deals, the score, undo, saving and statistics.
  It changes the `game` object and saves it. It never touches the page itself; after a change,
  tricks-screen.js calls draw() to show the new situation.
  This file is the same in every trick-taking game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  What a game must have in its js/words.js: STORAGE_NAME, the start of every name we save under.
*/

const SETTINGS_KEY = STORAGE_NAME + '.settings';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;

// Every variant is a way to play. Classic is on the start screen, the others are behind the Variants button.
const MODES = Object.fromEntries(Object.keys(VARIANTS).map(id => [id, { levels: COMPUTER_LEVELS, variant: id !== 'classic' }]));
const hasOnline = typeof onlineScreen !== 'undefined';    // can you play with friends on other phones?
const isMode = name => Object.hasOwn(MODES, name);

// How long the computer waits before it plays a card, and how long a finished trick stays, in milliseconds
const SPEEDS = { calm: { card: 1000, trick: 1900 }, normal: { card: 600, trick: 1200 }, fast: { card: 220, trick: 600 } };
const settings = { length: 'long', speed: 'normal', fourColours: false, ...load(SETTINGS_KEY) };
if (!Object.hasOwn(SPEEDS, settings.speed)) settings.speed = 'normal';
if (!['short', 'long'].includes(settings.length)) settings.length = 'long';

function changeSetting(name, value) {
  settings[name] = value;
  save(SETTINGS_KEY, settings);
}

// The current game, null until one is started or loaded:
//   mode, level, length   a key of VARIANTS, a key of COMPUTER_LEVELS, and 'short' or 'long'
//   rounds                the points per side of every finished deal
//   dealer, number        who deals, and how many deals there were before this one
//   carry                 what goes on to the next deal, such as the bags in Spades
//   dealt                 the table right after dealing, see tricks-rules.js
//   actions               everything that was done since. The table now follows from this
//   closed                true when the points of this deal are in `rounds`
//   finished              true when the whole game is over
//   help                  how often you used a hint or undo
//   tally                 special things to count for the statistics, such as shooting the moon
//   online                only for a game with friends on other phones, see tricks-online.js
let game = null;
let table = null;        // the situation now, see replay()

const partnerOf = (variant, seat) => (GAME.sides(variant) < GAME.seats(variant) ? (seat + 2) % 4 : -1);

// How well a computer player plays. Your partner never plays below Hard: losing because of them is no fun.
function levelOf(seat) {
  const isWeak = ['easy', 'medium'].includes(game.level);
  return COMPUTER_LEVELS[isWeak && seat === partnerOf(game.mode, 0) ? 'hard' : game.level];
}

/* ---------- Saving ---------- */

function saveGame() {
  if (!game) return;
  if (game.finished) countThisGame();
  save(saveKey(game.mode), game);
}

// Returns the saved game, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (saved?.mode !== mode || !Object.hasOwn(COMPUTER_LEVELS, saved.level) || !Array.isArray(saved.actions) || !Array.isArray(saved.rounds)) return null;
  try { return playActions(saved) ? saved : null; } catch { return null; }
}

/* ---------- From the list of actions to the table ---------- */

// Plays the actions from the deal on. Returns the table, or null if one is not allowed.
function playActions({ dealt, actions }) {
  const table = copyTable(dealt);
  for (const action of actions) {
    if (table.phase === 'done' || !isLegal(table, action)) return null;
    doAction(table, action);
  }
  return table;
}

function openGame(saved) {
  game = saved;
  table = playActions(game);
}

/* ---------- Deals ---------- */

function startGame(mode, level, length = settings.length) {
  const seats = GAME.seats(mode);
  // The player after the dealer often starts. Who deals first is chance.
  game = { mode, level, length, rounds: [], dealer: Math.floor(Math.random() * seats), number: 0, carry: null, help: 0, tally: {}, finished: false };
  dealCards();
}

function dealCards() {
  const { mode, dealer, number, carry } = game;
  game.dealt = RULES.deal({ variant: mode, dealer, number, carry }, Math.random);
  game.actions = [];
  game.closed = false;
  table = copyTable(game.dealt);
  saveGame();
}

function nextDeal() {
  if (!game.closed || game.finished) return;
  game.dealer = (game.dealer + 1) % GAME.seats(game.mode);
  // When everybody passed, the cards are dealt again. That is not a round.
  if (!RULES.isVoid?.(table)) game.number++;
  dealCards();
}

// The score per side
const scoresOf = ({ mode, rounds }) => Array.from({ length: GAME.sides(mode) }, (_, side) => rounds.reduce((sum, points) => sum + points[side], 0));

// Does something for the player on turn. The action must be allowed.
function doMove(action) {
  game.actions.push(action);
  doAction(table, action);
  if (table.phase === 'done') closeDeal();
  saveGame();
}

function closeDeal() {
  game.closed = true;
  if (RULES.isVoid?.(table)) return;
  game.rounds.push(RULES.pointsOf(table));
  game.carry = RULES.carry?.(table) ?? null;
  addToTally(game.tally, table);
  if (GAME.isOver(game.mode, game.length, scoresOf(game))) game.finished = true;
}

// Counts the special things of a deal
function addToTally(tally, table) {
  for (const [name, count] of Object.entries(RULES.tally?.(table) ?? {})) tally[name] = (tally[name] ?? 0) + count;
}

// The place of every side: 1 for the best. Equal scores share a place.
function placesOf(played) {
  const scores = scoresOf(played);
  return scores.map(score => 1 + scores.filter(other => (GAME.low ? other < score : other > score)).length);
}

/* ---------- Undo ----------
   Goes back to your own last choice, and also takes back what the others did after it. */

function undoPoint() {
  if (!game || game.closed || game.online) return -1;      // your friends have seen it
  const before = copyTable(game.dealt);
  let point = -1;
  game.actions.forEach((action, i) => {
    // Your last card is played by itself, so that is not a choice
    if (before.turn === 0 && (before.phase !== 'play' || before.hands[0].length > 1)) point = i;
    doAction(before, action);
  });
  return point;
}

function undo() {
  const point = undoPoint();
  if (point === -1) return;
  game.actions.length = point;
  game.help++;
  table = playActions(game);
  saveGame();
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. */

function countThisGame(played = game, changes = {}) {
  const place = placesOf(played)[0];
  countGame(played, { won: place === 1, place, score: scoresOf(played)[0], rounds: played.rounds.length, help: played.help > 0, ...played.tally, ...changes });
}

COLUMNS.place = { text: 'statPlace', show: ({ games }) => averageOf(games, 'place') };

function makeStatistics() {
  const games = readStatistics(), won = wonOf(games);
  return {
    facts: games.length ? [
      [t('statWon'), percent(won.length, games.length)],
      [t('statNoHelp'), won.filter(played => !played.help).length],
      ...specialFacts(games)
    ] : [],
    // With partners there are only two places, so then the average place says nothing new
    tables: modeTables({ levelsOf: () => ({ ...COMPUTER_LEVELS, ...(hasOnline && { online: true }) }), columnsOf: mode => (GAME.sides(mode) > 2 ? ['played', 'won', 'place'] : ['played', 'won']), bestOf: () => undefined })
  };
}

const clearStatistics = () => save(STATISTICS_KEY, []);
