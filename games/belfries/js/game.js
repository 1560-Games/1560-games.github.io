/*
  1560 Games Belfries and Bastions, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, the levels, the stars and the statistics.
  The rules are in rules.js. Starting, saving and best times are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'belfries';

// brain: see computer.js. about: the key of the description in texts.js.
const LEVELS = {
  easy:   { brain: 'easy', about: 'aboutEasy' },
  medium: { brain: 'medium', about: 'aboutMedium' },
  hard:   { brain: 'hard', about: 'aboutHard' }
};
// With two people on one phone you choose the rules instead
const TOGETHER = {
  plain:  { about: 'aboutPlain' },
  apart:  { about: 'aboutApart' },
  single: { about: 'aboutSingle' }
};

// The list of battles shows your stars, so `about` is worked out again every time it is asked for
const CAMPAIGN = Object.fromEntries(Array.from({ length: BATTLES }, (_, i) => ['battle' + (i + 1), { get about() { return 'stars' + bestStars('battle' + (i + 1)); } }]));
const numberOf = battle => Number(battle.slice(6));          // 'battle12' is number 12

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and so on.
// rule: see rules.js. colours: how many players there are.
const TIMED = { lowest: true, isTime: true };
const MODES = {
  daily:    { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, ...TIMED },
  journey:  { about: 'aboutJourney', levels: CAMPAIGN, picksRules: true, noScore: true },
  classic:  { about: 'aboutClassic', levels: LEVELS, ...TIMED },
  together: { about: 'aboutTogether', levels: TOGETHER, picksRules: true, noScore: true },
  rivals:   { about: 'aboutRivals', levels: LEVELS, variant: true, colours: 4, ...TIMED },
  apart:    { about: 'aboutApart', levels: LEVELS, variant: true, rule: 'apart', ...TIMED },
  single:   { about: 'aboutSingle', levels: LEVELS, variant: true, rule: 'single', ...TIMED },
  hidden:   { about: 'aboutHidden', levels: LEVELS, variant: true, rule: 'hidden', ...TIMED }
};

function makeWorld(mode, level, seed) {
  if (mode === 'journey') return makeBelfryWorld(makeBattle(numberOf(level)));
  const { colours = 2, rule = mode === 'together' ? level : 'plain' } = MODES[mode];
  let step = 0;
  const map = makeMap(() => seededRandom(seed, 1000000 + step++), { colours });
  const brain = mode === 'together' ? null : LEVELS[level].brain;
  return makeBelfryWorld({ ...map, rule, seed, brains: [null, ...Array(colours - 1).fill(brain)] });
}

/* ---------- Stars for the campaign ---------- */

const hasWon = ({ world }) => world.over === 0;

function starsOf(played) {
  const par = parOf(numberOf(played.level));
  return !hasWon(played) ? 0 : played.seconds <= par ? 3 : played.seconds <= par * 2 ? 2 : 1;
}

// The most stars you ever got in a battle
const bestStars = battle => readStatistics().reduce((most, { mode, level, stars }) => (mode === 'journey' && level === battle ? Math.max(most, stars) : most), 0);
const allStars = () => Object.keys(CAMPAIGN).reduce((sum, battle) => sum + bestStars(battle), 0);

/* ---------- Statistics ---------- */

// The score is your time, and 0 when you did not win: then it is never a best time.
// Two people on one phone can both win, so that game does not count as won or lost.
const detailsOf = played => ({
  score: hasWon(played) ? Math.max(1, Math.round(played.seconds)) : 0,
  taken: played.world.taken,
  ...(played.mode !== 'together' && { won: hasWon(played) }),
  ...(played.mode === 'journey' && { stars: starsOf(played) })
});

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics(), alone = games.filter(({ mode }) => mode !== 'together');
  return {
    facts: games.length ? [
      [t('statWon'), percent(wonOf(alone).length, alone.length)],
      [t('statTaken'), sumOf(games, 'taken')],
      [t('statStars'), `${allStars()}/${BATTLES * 3}`],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: mode => (mode === 'together' ? ['played'] : mode === 'journey' ? ['played', 'won'] : ['played', 'won', 'bestTime']),
      bestOf: (mode, level) => bestScore(mode, level) || undefined
    })
  };
}
