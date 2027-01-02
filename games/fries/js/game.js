/*
  1560 Games Fries to Rockets, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, how amounts of money are written, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'fries';

// size: how many kinds of shops. rocket: the price of its first part. pace: everything pays so many times more.
const LEVELS = {
  easy:   { size: 6, rocket: 2e7, pace: 4, about: 'aboutEasy' },
  medium: { size: 7, rocket: 1e9, pace: 6, about: 'aboutMedium' },
  hard:   { size: 9, rocket: 2e11, pace: 16, about: 'aboutHard' }
};
const { easy, medium } = LEVELS;

/* All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, lowest, isTime and showScore.
   offer: what is special about the world, see OFFERS in rules.js. helpersMax: how many helpers there are. */
const MODES = {
  classic: { about: 'aboutClassic', levels: { medium: {} }, showScore: stars => stars + ' ★' },
  daily:   { about: 'aboutDaily', levels: { easy, medium }, daily: true, lowest: true, isTime: true, offer: OFFERS[1] },
  sprint:  { about: 'aboutSprint', levels: LEVELS, lowest: true, isTime: true },
  three:   { about: 'aboutThree', levels: LEVELS, variant: true, lowest: true, isTime: true, helpersMax: 3 }
};

// `at` is until when the town has worked. Only the long game uses it: that one goes on while you are away.
const isLong = ({ mode } = game) => mode === 'classic';
const makeWorld = (mode, level, seed) => ({
  ...makeTown({ seed, ...MODES[mode].levels[level], offer: MODES[mode].offer, helpersMax: MODES[mode].helpersMax }), at: Date.now()
});

// Lets the town catch up with the real clock. Returns { seconds, got }. A clock that was set back counts as no time.
function catchUp({ world } = game, now = Date.now()) {
  const seconds = Math.max(0, (now - world.at) / 1000);
  world.at = now;
  return { seconds, got: work(world, seconds) };
}

/* ---------- Writing money ---------- */

// Per language: the short names for a thousand, a million and so on. Beyond these it becomes 1.23e36.
const BIG_NAMES = {
  en: ['k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'],
  nl: ['k', 'mln', 'mld', 'bln', 'bld', 'trn', 'trd', 'qdn', 'qdd', 'qnn'],
  fr: ['k', 'M', 'Md', 'Bn', 'Bd', 'Tn', 'Td', 'Qn', 'Qd', 'Qt'],
  de: ['k', 'Mio', 'Mrd', 'Bio', 'Brd', 'Trio', 'Trd', 'Quadr', 'Qrd', 'Quint']
};
// Making one of these takes the browser far more time than using it, so they are kept
const writers = {};
const writeNumber = (number, digits) => (writers[language + digits] ??= new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits })).format(number);

// 12345678 -> "12.3 M". What you have is rounded down and prices go up, so that nothing looks affordable when it is not.
function money(amount, round = Math.floor) {
  if (amount < 1e4) return writeNumber(round(amount), 0);
  let group = Math.floor(Math.log10(amount) / 3);
  const shown = () => { const size = amount / 1000 ** group, digits = size >= 100 ? 0 : size >= 10 ? 1 : 2; return [round(size * 10 ** digits) / 10 ** digits, digits]; };
  if (shown()[0] >= 1000) group++;
  const [size, digits] = shown();
  return writeNumber(size, digits) + '\u00A0' + (BIG_NAMES[language][group - 1] ?? 'e' + group * 3);
}
const price = amount => money(amount, Math.ceil);

/* ---------- The statistics ---------- */

// In the long game the score is the number of stars, and in the others the time
const detailsOf = ({ world, seconds, mode }) => (isLong({ mode }) ? { score: world.stars, world: world.number } : { score: Math.round(seconds), won: true });

// To the next world. Every launch of the long game counts as one game. `before` is the time that was counted already.
function flyTo(next) {
  const { seconds, before = 0 } = game;
  game.world = { ...next, at: Date.now() };
  game.counted = undefined;
  countGame(game, { ...detailsOf(game), seconds: Math.round(seconds - before) });
  game.before = seconds;
  updateBest();
  saveGame();
}

const shortest = ({ games, best }) => Math.min(best || Infinity, ...games.map(({ score }) => score));
COLUMNS.fastest = { text: 'statBest', show: row => (Number.isFinite(shortest(row)) ? formatTime(shortest(row)) : null) };
COLUMNS.usual = { text: 'statAverage', show: ({ games }) => (games.length ? formatTime(Math.round(averageOf(games, 'score'))) : null) };
COLUMNS.mostStars = { text: 'statBest', show: ({ best }) => (best ? best + ' ★' : null) };

// What the statistics page shows
function makeStatistics() {
  const games = readStatistics(), long = games.filter(isLong);
  const tables = modeTables({ columnsOf: mode => (isLong({ mode }) ? ['played', 'mostStars'] : ['played', 'fastest', 'usual']),
    bestOf: (mode, level) => (MODES[mode].daily ? 0 : bestScore(mode, level)) });     // the saved best of the Daily is only that of today;
  // The long game has no levels, so it is in the last table. Here that is not for variants.
  const last = tables.pop();
  return {
    facts: games.length ? [
      [t('statRockets'), games.length],
      [t('statWorld'), Math.max(1, ...long.map(({ world }) => world))],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [{ ...last, title: t('classic'), rows: [{ ...last.rows[0], name: t('statLaunches') }] }, ...tables]
  };
}
