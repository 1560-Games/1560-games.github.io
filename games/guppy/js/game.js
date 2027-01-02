/*
  1560 Games Guppies and Galaxies, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, the levels, how long your fish is, the golden scales and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'guppy';

// What these numbers mean is explained at makeFishWorld() in rules.js
const LEVELS = {
  easy:   { feeds: 1.25, bite: .18, large: .09, hunters: .25, chase: .68, marks: true, about: 'aboutEasy' },
  medium: { feeds: 1, bite: .35, large: .13, hunters: .5, chase: .84, about: 'aboutMedium' },
  hard:   { feeds: .9, bite: .6, large: .18, hunters: .8, chase: .96, about: 'aboutHard' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and so on.
// The other values change the level. In a short game you grow faster, or you would only see the ditch.
const size = { showScore: score => lengthText(score / 1000) };
const journey = { lowest: true, isTime: true };
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, ...size, change: { rule: 'clock', seconds: 120, feeds: 3.5 } },
  classic: { about: 'aboutClassic', levels: LEVELS, ...journey, change: { rule: 'journey' } },
  calm:    { about: 'aboutCalm', levels: { calm: LEVELS.easy }, variant: true, ...journey, change: { rule: 'journey', feeds: 1, calm: true } },
  once:    { about: 'aboutOnce', levels: LEVELS, variant: true, ...size, change: { rule: 'once' } },
  clock:   { about: 'aboutClock', levels: LEVELS, variant: true, ...size, change: { rule: 'clock', seconds: 300, feeds: 2.2 } }
};
const isJourney = mode => MODES[mode].change.rule === 'journey';

const makeWorld = (mode, level, seed) =>
  makeFishWorld({ ...MODES[mode].levels[level], ...MODES[mode].change, seed, scales: isJourney(mode) ? goldenScales() : 0 });

/* ---------- Golden scales ----------
   You get one each time you eat the universe. They stay for ever, and make every next journey quicker.
   A game against the clock or the Daily game does not count them: there everybody is equal. */
const SCALES_KEY = STORAGE_NAME + '.scales';
const goldenScales = () => load(SCALES_KEY) ?? 0;
const addGoldenScale = () => save(SCALES_KEY, goldenScales() + 1);

/* ---------- How long is your fish? ----------
   Growing in the rules always goes at the same pace, but the real world is not that even: from a whale to a planet
   is a larger jump than from a guppy to a pike. So every water has its own real size. These are the lengths
   at which each water starts, in metres, and the end of the last one: the universe that we can see. */
const LENGTHS = [.02, .12, 1.5, 20, 400, 2e6, 2e9, 9.46e15, 8.8e26];
const LIGHT_YEAR = 9.46e15;

function metresOf(grown) {
  const water = Math.min(WATERS.length - 1, Math.floor(grown / SPAN + 1e-9)), part = grown / SPAN - water;
  return LENGTHS[water] * (LENGTHS[water + 1] / LENGTHS[water]) ** part;
}

// Large numbers the way each language writes them: 1.2M, 1,2 mln. and so on. The browser knows these itself.
// Making such a writer takes much longer than using it, so we keep them.
const writers = {};
function numberText(n, digits = 3) {
  const isLarge = n >= 10000, most = !isLarge && n >= 100 ? 4 : digits;
  writers[language + isLarge + most] ??= new Intl.NumberFormat(language, { notation: isLarge ? 'compact' : 'standard', maximumSignificantDigits: most });
  return writers[language + isLarge + most].format(n);
}

function lengthText(grown) {
  const metres = metresOf(grown);
  const [unit, size] = metres < 1 ? ['cm', .01] : metres < 1000 ? ['m', 1] : metres < LIGHT_YEAR * .99 ? ['km', 1000] : ['lightYears', LIGHT_YEAR];
  return t(unit, { n: numberText(metres / size, 2) });
}

/* ---------- Scores and statistics ---------- */

// A journey is about time. Other games are about how large you were: in thousandths, because scores are whole numbers.
const sizeScore = ({ rule, grown, most }) => Math.max(1, Math.round((rule === 'clock' ? grown : most) * 1000));

const detailsOf = ({ mode, seconds, world }) => ({
  score: isJourney(mode) ? Math.round(seconds) : sizeScore(world), won: world.over === 'won',
  eaten: world.eaten, found: world.found, most: Math.round(world.most * 1000)
});

// A column of our own for the statistics page: the best time or size, already in words
COLUMNS.bestInWords = { text: 'statBest', show: ({ best }) => best };
const bestInWords = (mode, level) => bestScore(mode, level) ? scoreText(mode, bestScore(mode, level)) : undefined;

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statEaten'), numberText(sumOf(games, 'eaten'))],
      [t('statLargest'), lengthText(Math.max(...games.map(({ most }) => most)) / 1000)],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf: () => ['played', 'bestInWords'], bestOf: bestInWords })
  };
}
