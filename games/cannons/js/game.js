/*
  1560 Games Tower for Tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, the journey, the stars and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'cannons';

// computer: see computer.js. line: how far you see the ball fly.
const LEVELS = {
  easy:   { computer: 'easy', line: 11, about: 'aboutEasy' },
  medium: { computer: 'medium', line: 6.5, about: 'aboutMedium' },
  hard:   { computer: 'hard', line: 3.5, about: 'aboutHard' }
};

// How each way to play differs, see makeDuel() in rules.js
const WINDY = { rule: { wind: 4 } }, MOON = { rule: { pull: 5 } }, POWDER = { stock: { heavy: 4, triple: 4, bomb: 4 } }, TALL = { tower: { bells: 7, high: 12.5 } };

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, lowest, noScore and picksRules,
// arcade-numbers.js for numbered, and online-turns.js for online.
const MODES = {
  daily:    { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, lowest: true },
  journey:  { about: 'aboutJourney', levels: { journey: { line: 7 } }, numbered: 999, noScore: true },
  computer: { about: 'aboutComputer', levels: LEVELS, noScore: true },
  friend:   { about: 'aboutFriend', noScore: true, picksRules: true, online: true, levels: {
    plain:  { line: 7, about: 'aboutPlain' },
    windy:  { line: 7, about: 'aboutWindy', duel: WINDY },
    moon:   { line: 7, about: 'aboutMoon', duel: MOON },
    powder: { line: 7, about: 'aboutPowder', duel: POWDER },
    tall:   { line: 7, about: 'aboutTall', duel: TALL }
  } },
  windy:    { about: 'aboutWindy', levels: LEVELS, variant: true, noScore: true, duel: WINDY },
  moon:     { about: 'aboutMoon', levels: LEVELS, variant: true, noScore: true, duel: MOON },
  powder:   { about: 'aboutPowder', levels: LEVELS, variant: true, noScore: true, duel: POWDER },
  tall:     { about: 'aboutTall', levels: LEVELS, variant: true, noScore: true, duel: TALL }
};

/* ---------- The journey ----------
   Number 1, 2, 3 and so on: the other tower grows, and its gunner aims better, until HARDEST. After that only the towers, the
   hill and the weather differ. */

const HARDEST = 40;

function planDuel(number) {
  const dice = step => seededRandom(number * 101 + 7, step), part = Math.min(1, (number - 1) / (HARDEST - 1));
  const isMoon = number > 9 && dice(1) < .12, isWindy = !isMoon && number > 5 && dice(1) > .65;
  const bells = Math.min(6, 3 + Math.floor(part * 2 + dice(2) * 1.3));
  return {
    rule: isMoon ? MOON.rule : isWindy ? { wind: 2 + part * 2 } : {},
    computer: { error: .16 - part * .09, plans: 1 + Math.round(part * 2) },
    tower: { bells: Math.max(4, bells), high: Math.max(9, 5.5 + bells) },
    otherTower: { bells, high: 5.5 + bells },
    hill: number < 3 ? 2 : 5.5
  };
}

// For the pop-up of arcade-numbers.js
function describeNumber(mode, number) {
  const { rule, otherTower } = planDuel(number);
  return [t('bells', { n: otherTower.bells }), rule.wind && t('windy'), rule.pull && t('moon')].filter(Boolean).join(' \u00b7 ');
}

function makeWorld(mode, level, seed) {
  if (MODES[mode].numbered) return makeDuel({ seed: seed * 31, ...planDuel(seed) });
  const { computer, duel } = MODES[mode].levels[level];
  return makeDuel({ seed, computer: computer ? COMPUTERS[computer] : null, ...MODES[mode].duel, ...duel });
}

/* ---------- Statistics ---------- */

// One star for winning, three with all your bells still there
function starsOf(world) {
  if (world.over !== 0) return 0;
  const part = bellsLeft(world, 0) / world.bells[0];
  return part === 1 ? 3 : part >= .5 ? 2 : 1;
}

// Against the computer you are player 0. With a friend it is player 0 who wins or not. In the Daily the score is the number of
// shots, and only who wins gets one.
function detailsOf({ mode, number, world }) {
  const won = world.over === 0;
  return {
    won, bells: world.bells[1] - bellsLeft(world, 1), ...(world.over === 'draw' && { drawn: true }),
    ...(number && { number, stars: starsOf(world) }), ...(MODES[mode].daily && won && { score: world.shots[0] })
  };
}

COLUMNS.fewest = { text: 'statBest', show: ({ games }) => { const scores = wonOf(games).map(({ score }) => score); return scores.length ? Math.min(...scores) : null; } };
COLUMNS.drew = { text: 'statDrawn', show: ({ games }) => games.filter(({ drawn }) => drawn).length };
COLUMNS.other = { text: 'statLost', show: ({ games }) => games.filter(({ won, drawn }) => !won && !drawn).length };

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = onlineTurns.otherGames(), computer = games.filter(({ mode }) => mode !== 'friend');
  const stars = [...starsByNumber('journey').values()].reduce((sum, n) => sum + n, 0);
  const tables = modeTables({ columnsOf: mode => (mode === 'daily' ? ['played', 'won', 'fewest'] : ['played', 'won', 'drew', 'other']), bestOf: () => 0 });
  // The Daily stands alone in "Variants". With a friend nobody is "you", so there the two players stand next to each other.
  const named = tables.map(table => (table.title === t('variants') ? { ...table, title: t('daily'), columns: ['played', 'won', 'fewest'] }
    : table.title === t('friend') ? { ...table, headings: [t('statPlayed'), t('player', { n: 1 }), t('statDrawn'), t('player', { n: 2 })] } : table));
  return {
    facts: games.length ? [
      [t('statBells'), sumOf(games, 'bells')],
      [t('statComputer'), computer.length ? percent(wonOf(computer).length, computer.length) : '-'],
      [t('statStars'), stars],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [...withNumberTable(named, 'journey'), onlineTurns.table()]
  };
}

/* ---------- Online ----------
   What arcade-online.js has to know. A line is a shot: the angle, how hard, and which ball, such as "shot -0.70000 0.600 iron". */

const onlineMoves = {
  game: 'cannons',
  about: '',
  begin: (world, starter) => { world.player = world.first = starter; },
  play(world, text) {
    const [, angle, power, ball] = text.match(/^shot (-?\d\.\d{5}) ([01]\.\d{3}) ([a-z]+)$/) ?? [];
    if (!Object.hasOwn(BALLS, ball ?? '') || Number(power) > 1 || !canShoot(world) || !hasBall(world, ball)) return null;
    return shoot(world, Number(angle), Number(power), ball);
  },
  step: playDuel,
  isResting: world => canShoot(world) || world.over !== null,
  scoresOf: world => [0, 1].map(side => bellsLeft(world, side)),
  turnText: () => t(game.world.isAnswer ? 'answerNow' : 'onlineYourMove'),
  endText: () => t('mostBells'),
  aside: asideSolids
};

const shotLine = ({ angle, power, ball }) => `shot ${allowedAngle(angle).toFixed(5)} ${Math.max(0, Math.min(1, power)).toFixed(3)} ${ball}`;
