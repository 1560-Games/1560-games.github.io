/*
  1560 Games Gable Cat, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, the levels, the stars and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'gables';

// hardest: the highest rank of the pieces at the start, and after how many pieces it goes up by one. See pieces.js.
const LEVELS = {
  easy:   { lives: 9, hardest: { rank: 1, every: 9 }, about: 'aboutEasy' },
  medium: { lives: 6, hardest: { rank: 2, every: 7 }, about: 'aboutMedium' },
  hard:   { lives: 3, hardest: { rank: 3, every: 6 }, about: 'aboutHard' }
};
const STREET_LIVES = 9;            // a cat has nine lives

// The list of streets shows your stars, so `about` is worked out again every time it is asked for
const JOURNEY = Object.fromEntries(Object.keys(STREETS).map(id => [id, { get about() { return 'stars' + bestStars(id); } }]));

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and so on.
// numbered: how many streets the game can make itself, see makeStreet() in makers.js and arcade-numbers.js. rule: see rules.js. isDark: you only see what is near.
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'plain' },
  journey: { about: 'aboutJourney', levels: JOURNEY, picksRules: true, noScore: true },
  streets: { about: 'aboutStreets', levels: { streets: {} }, numbered: 9999, noScore: true },
  classic: { about: 'aboutClassic', levels: LEVELS, rule: 'plain' },
  run:     { about: 'aboutRun', levels: LEVELS, variant: true, rule: 'run' },
  night:   { about: 'aboutNight', levels: LEVELS, variant: true, rule: 'plain', isDark: true },
  ice:     { about: 'aboutIce', levels: LEVELS, variant: true, rule: 'ice', look: 'snow' },
  feather: { about: 'aboutFeather', levels: LEVELS, variant: true, rule: 'feather' }
};

const DAY_LOOKS = ['morning', 'noon', 'evening', 'snow'];

// The cat you chose. The Daily game always has the ginger one, or you could not compare your scores.
const chosenBreed = () => (Object.hasOwn(BREEDS, settings.breed ?? '') ? settings.breed : 'ginger');

function makeWorld(mode, level, seed) {
  const breed = MODES[mode].daily ? 'ginger' : chosenBreed();
  if (mode === 'journey') return makeCatWorld({ ...STREETS[level], breed, lives: STREET_LIVES, seed: 0 });
  if (mode === 'streets') return makeCatWorld({ ...makeStreet(seed), breed, lives: STREET_LIVES, seed });
  // The Daily game keeps to the typed pieces, so that a date still gives the roofs it always gave
  const { rule, isDark, look, daily } = MODES[mode], { lives, hardest } = MODES[mode].levels[level];
  return makeCatWorld({ rule, breed, lives, hardest, seed, isMade: !daily, look: isDark ? 'night' : look ?? DAY_LOOKS[Math.floor(seededRandom(seed, 999) * DAY_LOOKS.length)] });
}

// Does this way to play have streets with a bell at the end?
const hasBell = mode => mode === 'journey' || mode === 'streets';

// For the pop-up of arcade-numbers.js
const RANK_NAMES = ['easy', 'easy', 'medium', 'hard', 'expert'];
const describeNumber = (mode, number) => t(RANK_NAMES[rankOfStreet(number) - 1]);

/* ---------- Stars for the streets ---------- */

// One star for ringing the bell, one for three quarters of the fish, and one for not losing a single life
const FISH_STAR = .75;
const starsOf = ({ over, fish, allFish, lost }) => (over !== 'won' ? 0 : 1 + (fish >= allFish * FISH_STAR) + (lost === 0));

// The most stars you ever got in a street
const bestStars = street => readStatistics().reduce((most, { mode, level, stars }) => (mode === 'journey' && level === street ? Math.max(most, stars) : most), 0);

/* ---------- Statistics ---------- */

const detailsOf = ({ mode, number, world }) => ({
  score: world.score, fish: world.fish, far: world.far,
  ...(number && { number }),
  ...(hasBell(mode) && { stars: starsOf(world), won: world.over === 'won' })
});

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics(), stars = Object.keys(STREETS).reduce((sum, street) => sum + bestStars(street), 0);
  return {
    facts: games.length ? [
      [t('statFish'), sumOf(games, 'fish')],
      [t('statStars'), `${stars}/${Object.keys(STREETS).length * 3}`],
      [t('statFar'), t('metres', { n: Math.max(...games.map(played => played.far)) })],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: withNumberTable(modeTables({ columnsOf: mode => (mode === 'journey' ? ['played', 'won'] : ['played', 'bestScore', 'averageScore']), bestOf: bestScore }), 'streets')
  };
}
