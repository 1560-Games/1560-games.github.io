/*
  1560 Games Pike and Powder, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the memory of the game: the battle, the armies you saved, your notes and the settings.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
  The rules are in rules.js, the computer player is in computer.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games.
const STORAGE_NAME = 'army';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const ARMIES_KEY = STORAGE_NAME + '.armies';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;

// All modes, in the order of the start screen. `name` and `about` are keys in texts.js.
// Computer and friend are always the classic battle. Everything else is behind the Variants button.
const MODES = {
  computer: { name: 'classic', about: 'classicAbout' },
  friend:   { name: 'againstFriend', about: 'againstFriendAbout' },
  online:   { name: 'online', about: 'onlineAbout' },      // a friend on another phone. There can be many of these games.
  daily:    { name: 'dailyBattle', about: 'dailyBattleAbout' },
  variants: { name: 'variants', about: 'variantsAbout', variant: true }
};
// The full board with the ponds and the normal rules. You do choose your own army.
const CLASSIC = { ...rules.NORMAL, size: 'full' };
const isClassic = ({ size, map, no, see, armies }) =>
  size === CLASSIC.size && map === CLASSIC.map && !no.length && see === CLASSIC.see && armies === CLASSIC.armies;

const isMode = name => Object.hasOwn(MODES, name);

// The current game, null until one is started or loaded:
//   mode, level:  keys of MODES and COMPUTER_LEVELS. level is null with two players.
//   battle:       size, map and variants, see NORMAL in rules.js
//   phase:        'draft' (picking one of three), 'setup' or 'battle'. Online also 'wait', when the friend is not ready
//   player:       who is picking or setting up now, 0 or 1. Against the computer you are always 0.
//   armies:       the pieces of both players, see rules.js
//   setups:       where they stand at the start
//   names:        which army it is: a key of READY_ARMIES, the id of your own army, or null
//   offers:       the groups you can pick from now, only in the phase 'draft'
//   first, moves: who began, and all moves as text. The rest follows from this.
//   notes:        what you wrote on enemy pieces: notes[player][piece] is a letter
//   help:         was a hint used?
//   human, place, turn, host, luck and more: only online, see onlineRules at the end and online-mode.js
//   finished, date (of the daily battle), counted (see statistics-page.js)
let game = null;

// These follow from game.moves, see replay():
let position = null;
let events = [];         // what happened in every turn, see makeMove() in rules.js
let onlineState = null;  // only online: see online-battle.js

const isBattle = battle => battle && Object.hasOwn(rules.SIZES, battle.size) && Object.hasOwn(rules.MAPS, battle.map) &&
  Array.isArray(battle.no) && battle.no.every(kind => Object.hasOwn(rules.FORBIDS, kind)) && rules.SIGHTS.includes(battle.see) && rules.ARMIES.includes(battle.armies);

// battle:   the choices for the next variant, onlineBattle: for the next one online       army: the army you used last, for each size
// opponent: for the variants, 'computer' or 'friend'
// remember: keep showing enemy pieces that were revealed
const settings = { battle: rules.NORMAL, onlineBattle: CLASSIC, opponent: 'computer', army: { quick: 'standard', full: 'standard' }, remember: true, ...load(SETTINGS_KEY) };
if (!isBattle(settings.battle)) settings.battle = rules.NORMAL;
if (!isBattle(settings.onlineBattle)) settings.onlineBattle = CLASSIC;

function changeSetting(name, value) {
  settings[name] = value;
  save(SETTINGS_KEY, settings);
}

/* ---------- Your own armies ----------
   A list of { id, name, size, setup }. The pieces follow from the setup. */

function readArmies() {
  const list = load(ARMIES_KEY);
  return (Array.isArray(list) ? list : []).filter(({ size, setup } = {}) => readCode(codeOf(String(setup), size)));
}

// Adds an army, or replaces the one with the same id. Returns the id.
function saveArmy({ id, name, size, setup }) {
  const list = readArmies(), place = list.findIndex(army => army.id === id);
  const army = { id: place >= 0 ? id : 'own' + Date.now(), name, size, setup };
  if (place >= 0) list[place] = army; else list.push(army);
  save(ARMIES_KEY, list);
  return army.id;
}

const deleteArmy = id => save(ARMIES_KEY, readArmies().filter(army => army.id !== id));

// `id` is a key of READY_ARMIES or the id of your own army. Returns { army, setup, name }, or null.
// The name of a ready-made army is a key in texts.js, the name of your own is what you typed.
function findArmy(id, size) {
  if (Object.hasOwn(READY_ARMIES, id)) return { army: READY_ARMIES[id][size], ready: id };
  const own = readArmies().find(army => army.id === id && army.size === size);
  return own ? { army: armyOf(own.setup), setup: own.setup, name: own.name } : null;
}

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

function saveGame() {
  if (game?.place) onlineGames.update(game);
  else if (game) save(saveKey(game.mode), game);
}

// Returns the saved game, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (saved?.mode !== mode || !isBattle(saved.battle) || !Array.isArray(saved.moves) || !['draft', 'setup', 'battle'].includes(saved.phase)) return null;
  if (mode === 'daily' && saved.date !== today()) return null;
  const withFriend = mode === 'friend' || (mode === 'variants' && saved.level === null);
  if (!withFriend && !Object.hasOwn(COMPUTER_LEVELS, saved.level)) return null;
  if (!Array.isArray(saved.armies) || !Array.isArray(saved.setups) || !Array.isArray(saved.notes)) return null;
  return saved;
}

const isUnfinished = saved => Boolean(saved) && !saved.finished;

/* ---------- Starting ---------- */

const enemyOf = player => 1 - player;

function startGame(mode, battle, level = null) {
  game = {
    mode, level, battle: { ...battle, no: [...battle.no] }, phase: 'setup', player: 0, armies: [null, null], setups: [null, null], names: [null, null],
    offers: null, first: Math.random() < .5 ? 0 : 1, moves: [], notes: [{}, {}], help: false, finished: false
  };
  prepare();
  saveGame();
}

// The same battle for everybody today: the date is the seed of the dice.
function startDaily() {
  const random = makeDice(today() + 1560), maps = Object.keys(rules.MAPS);
  const no = [[], [], [], ['kegs'], ['sappers'], ['specials']][Math.floor(random() * 6)];
  const battle = { size: 'quick', map: pick(maps, random), no, see: 'pieces', armies: 'random' };
  const armies = [rules.randomArmy(battle, random), rules.randomArmy(battle, random)];
  const first = random() < .5 ? 0 : 1, enemySetup = placeArmy(armies[1], battle, random);
  startGame('daily', battle, dailyLevel());
  Object.assign(game, { armies, first, setups: [placeArmy(armies[0], battle, random), enemySetup], date: today() });
  replay();
  saveGame();
}

// Gives the player whose turn it is to prepare an army, or the first three groups to pick from.
function prepare() {
  const { battle, player } = game, given = game.place && onlineBattle.givenArmy(onlineState, player);
  if (battle.armies === 'draft') {
    game.phase = 'draft';
    game.armies[player] = 'F';
    game.offers = offerThree('F', battle);
  } else {
    game.phase = 'setup';
    if (given) useArmy(given);
    else if (battle.armies === 'random') useArmy(rules.randomArmy(battle, Math.random));
    else if (battle.armies === 'same' && player === 1 && !game.place) useArmy(game.armies[0]);
    else takeArmy(settings.army[battle.size]);
  }
  replay();
}

// Uses one of the ready-made armies or your own. What this battle forbids is replaced.
function takeArmy(id) {
  const { battle, player } = game, found = findArmy(id, battle.size) ?? findArmy('standard', battle.size);
  if (!findArmy(id, battle.size)) id = 'standard';
  const fits = !rules.problemWith(found.army, battle);
  useArmy(fits ? found.army : rules.fitArmy(found.army, battle, Math.random), fits ? found.setup : null, id);
  if (againstComputer() || game.place || player === 0) changeSetting('army', { ...settings.army, [battle.size]: id });
}

function useArmy(army, setup = null, name = null) {
  const { player, battle } = game;
  game.armies[player] = army;
  game.names[player] = name;
  game.setups[player] = setup && canLeave(setup, battle) ? setup : placeArmy(army, battle);
}

// In the phase 'draft': takes one of the three groups
function takeOffer(group) {
  const { player, battle } = game;
  game.armies[player] = rules.sortArmy(game.armies[player] + group);
  game.offers = offerThree(game.armies[player], battle);
  if (!game.offers.length) {
    game.offers = null;
    game.phase = 'setup';
    useArmy(game.armies[player]);
  }
  replay();
  saveGame();
}

function shuffleSetup() {
  game.setups[game.player] = placeArmy(game.armies[game.player], game.battle);
  replay();
  saveGame();
}

// Swaps two places of your setup, counted as in homeCells() in rules.js. One of them can be empty.
function swapPlaces(a, b) {
  const places = [...game.setups[game.player]];
  [places[a], places[b]] = [places[b], places[a]];
  game.setups[game.player] = places.join('');
  replay();
  saveGame();
}

const canStart = () => canLeave([...game.setups[game.player]], game.battle);

// You are ready with your setup. With two players the other one is next, otherwise the battle starts.
function finishSetup() {
  const { mode, battle, player } = game;
  if (game.place) return onlineMode.say(onlineBattle.sealLine(game.setups[player], battle));
  if (!againstComputer() && player === 0) {
    game.player = 1;
    prepare();
  } else {
    if (mode !== 'daily') {
      game.armies[1] = armyForComputer();
      game.setups[1] = placeArmy(game.armies[1], battle);
    }
    game.phase = 'battle';
    replay();
  }
  saveGame();
}

function armyForComputer() {
  const { battle, level, armies } = game;
  if (battle.armies === 'same') return armies[0];
  if (battle.armies === 'draft') return draftArmy(battle);
  if (battle.armies === 'random') return rules.randomArmy(battle, Math.random);
  const ready = level === 'beginner' ? ['standard'] : Object.keys(READY_ARMIES);
  // Now and then an army that nobody has seen before
  if (level !== 'beginner' && Math.random() < .25) return rules.randomArmy(battle, Math.random);
  return rules.fitArmy(READY_ARMIES[pick(ready, Math.random)][battle.size], battle, Math.random);
}

/* ---------- From the list of moves to the board ---------- */

// Call this whenever the setups or the moves changed. During the setup there are only your own pieces.
function replay() {
  if (game.place) return replayOnline();
  const { battle, setups, first, moves, phase, player } = game;
  events = [];
  position = rules.startPosition(battle, phase === 'battle' ? setups : setups.map((setup, i) => (i === player ? setup ?? '' : '')), first);
  if (phase !== 'battle') return;
  for (const text of moves) {
    const move = rules.textToMove(position, text);
    if (!move) break;                                      // a damaged game: keep what we have
    remember(move);
  }
}

// Online the battle follows from the lines of both phones. Until you are both ready there are only your own pieces.
function replayOnline() {
  const { battle, first, human, armies, moves } = game, player = human - 1;
  onlineState = onlineBattle.read(game, player);
  const { sealed, secrets, shown } = onlineState;
  events = onlineState.events;
  Object.assign(game, { player, finished: Boolean(game.ended) });
  if (onlineState.position) {
    position = onlineState.position;
    game.phase = 'battle';
    game.armies = sealed.map(({ army }, i) => (shown[i] ?? secrets[i] ? armyOf((shown[i] ?? secrets[i]).split(' ')[0]) : army));
    return;
  }
  if (sealed[player] || game.finished || onlineBattle.turnFor(onlineState, player) !== player) game.phase = 'wait';
  else if (!armies[player]) {                              // you can begin to set up
    prepare();
    return saveGame();
  }
  position = rules.startPosition(battle, [0, 1].map(i => (i === player ? secrets[i] ?? game.setups[i] ?? '' : '')), first);
}

function remember(move) {
  const event = rules.makeMove(position, move);
  rules.note(position, event);
  events.push(event);
}

function openGame(saved) {
  game = saved;
  replay();
}

/* ---------- Playing ---------- */

const againstComputer = () => game.level !== null;

// Is it the turn of a person with this phone, and not of the computer or of a friend online?
function isHumanTurn() {
  if (game.phase !== 'battle' || position.winner !== null) return false;
  if (game.place) return !game.finished && onlineState.stage === 'battle' && !onlineState.asked && onlineState.turn === game.player;
  return !againstComputer() || position.turn === 0;
}

function playMove(text) {
  const move = rules.textToMove(position, text);
  if (!move) return false;
  if (game.place) {
    onlineMode.say(onlineBattle.moveLine(onlineState, text));
    return true;
  }
  remember(move);
  game.moves.push(text);
  if (position.winner !== null) {
    game.finished = true;
    countBattle();
  }
  saveGame();
  return true;
}

function giveUp() {
  // Written down as the end of the game, because it does not follow from the moves
  game.finished = true;
  game.gaveUp = againstComputer() ? 0 : position.turn;
  countBattle();
  saveGame();
}

// 0, 1 or 'nobody', and why. null while the battle goes on.
function resultNow() {
  if (game.place) return game.ended && { winner: game.ended.winner ? game.ended.winner - 1 : 'nobody', reason: game.ended.reason };
  if (game.gaveUp !== undefined) return { winner: enemyOf(game.gaveUp), reason: 'gaveUp' };
  return position.winner === null ? null : { winner: position.winner, reason: position.reason };
}

function writeNote(player, piece, letter) {
  if (letter) game.notes[player][piece] = letter; else delete game.notes[player][piece];
  saveGame();
}

/* ---------- Statistics ----------
   countGame() and the page itself are in statistics-page.js. */

function countBattle() {
  const { winner, reason } = resultNow(), { size, map, no, see, armies } = game.battle, result = winner === 'nobody' ? 'drawn' : winner === 0 ? 'won' : 'lost';
  countGame(game, {
    result, reason, won: result === 'won', size, map, no, see, armies, army: game.names[0], enemyArmy: game.names[1],
    turns: Math.ceil(position.plies / 2), help: game.help
  });
}

function makeStatistics() {
  const games = readStatistics(), alone = games.filter(({ level }) => level);
  const countOf = list => Object.fromEntries(['won', 'drawn', 'lost'].map(result => [result, list.filter(played => played.result === result).length]));
  const table = (title, groups) => ({ title, columns: ['won', 'drawn', 'lost'], rows: groups.map(([name, list]) => ({ name, count: countOf(list) })) });
  const own = readArmies(), ids = [...Object.keys(READY_ARMIES), ...own.map(({ id }) => id)];
  const friends = games.filter(({ level, mode }) => !level && mode !== 'online'), withOnline = games.filter(({ mode }) => mode === 'online');
  return {
    facts: games.length ? [
      [t('statWon'), percent(wonOf(alone).length, alone.length)],
      [t('statNoHelp'), wonOf(alone).filter(({ help }) => !help).length],
      [t('averageTurns'), averageOf(games, 'turns')]
    ] : [],
    tables: [
      table(t('statComputer'), [
        ...Object.keys(COMPUTER_LEVELS).map(level => [t(level), alone.filter(played => played.mode !== 'daily' && played.level === level)]),
        [t('dailyBattle'), alone.filter(({ mode }) => mode === 'daily')]
      ]),
      table(t('perArmy'), ids.map(id => [own.find(army => army.id === id)?.name.replace(/[<>&"]/g, '') ?? t(id), alone.filter(({ army }) => army === id)])),
      table(t('perSize'), Object.keys(rules.SIZES).map(size => [t(size), alone.filter(played => played.size === size)])),
      table(t('online'), Object.keys(rules.SIZES).map(size => [t(size), withOnline.filter(played => played.size === size)])),
      { ...table(t('againstFriend'), [[t('battles'), friends]]), headings: [t('gold'), t('statDrawn'), t('turquoise')] }
    ]
  };
}

const clearStatistics = () => save(STATISTICS_KEY, []);

/* ---------- Online games ----------
   What online-mode.js has to know. The setup of a game is { battle, first, side }. There the sides are 1 and 2, because 0 is a
   draw: side 1 is player 0. */

const turnsOf = moves => Math.ceil(moves.filter(([, text]) => /^\d/.test(text)).length / 2);

const onlineRules = {
  game: 'army',
  sides: [1, 2],
  read({ battle, first, side }, luck = 0) {
    if (!isBattle(battle) || ![0, 1].includes(first)) return null;
    const { size, map, no, see, armies } = battle;
    return {
      battle: { size, map, no: [...no], see, armies }, first, host: side - 1, luck,
      phase: 'setup', armies: [null, null], setups: [null, null], names: [null, null], offers: null, notes: [{}, {}], finished: false
    };
  },
  begin: saved => onlineBattle.begin(saved),
  turnFor: (state, side) => onlineBattle.turnFor(state, side - 1) + 1,
  play: (state, text, side) => (onlineBattle.hear(state, side - 1, text) ? [side - 1, text] : null),
  findEnd: ({ result }) => result && { winner: result.winner === 'nobody' ? 0 : result.winner + 1, reason: result.reason },
  answer: () => onlineBattle.answer(onlineState, game.player),
  detailsOf: ({ battle, moves }) => ({ battle, turns: turnsOf(moves) }),
  onResult(saved) {
    const { ended: { winner, reason }, human, names, moves, battle: { size, map, no, see, armies } } = saved, result = !winner ? 'drawn' : winner === human ? 'won' : 'lost';
    countGame(saved, { result, reason, won: result === 'won', size, map, no, see, armies, army: names[human - 1], turns: turnsOf(moves), help: false });
  }
};
