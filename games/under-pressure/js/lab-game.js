/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  lab-game.js: the rules and the memory of the physics and maths games for school: dice, rounds, points, mistakes, the clock,
  saving and statistics. It never touches the page; after a change, lab-screen.js calls draw().
  This file is the same in every such game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". ../graph-ride is a good example of a game that uses it.

  What a game needs, in its js/exercises.js:
  - STORAGE_NAME    the start of every name we save under, such as 'graphride'. Never rename it.
  - TOPICS          the names of the topics, such as ['gates', 'brake']
  - MAKERS          for every topic a function (dice, level) that makes an exercise. level is 0 (easy) to 3 (expert).
  An exercise is an object:
    type       the key of the question in texts.js. The hint is under the same name with Hint behind it,
               or under the key in `hint` when exercises share one.
    values     the numbers in the question. A value that is a word, such as 'oil', is a key in texts.js.
               With = in front it is not a key but a formula that is shown as it stands, such as '=x² − 4'.
    kind       how you answer: 'number' (type it), 'step' (minus and plus, or drag in the picture),
               'choice' (pick one of the options) or 'toggle' (switch arrows on and off)
    fields     what you must find, one or more: { id, name, unit, answer, tolerance }
               step also has low, high, step and start; choice has options (numbers, keys or formulas with =).
               The unit 'π/12' shows 10 as 5π/6.
    solution   the sums, one text per line. {id} is filled in with the answer of a field, or with a value.
    extra      more numbers for the solution, that are not in the question (may be left out)
    explain    a key in texts.js with one sentence that is shown with the solution (may be left out)
    miss       'tip' uses the texts tipHigh and tipLow when a single number is wrong (may be left out)
  Changing how exercises are made also changes the Daily round.
*/

/* ---------- The dice ---------- */

// Gives a function that throws numbers from 0 up to 1. The same seed always gives the same row of numbers.
// (This is the known "mulberry32" formula.)
function makeDice(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let n = Math.imul(state ^ (state >>> 15), state | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 2 ** 32;
  };
}

// One seed out of several numbers
const mixSeed = (...numbers) => numbers.reduce((seed, number) => Math.imul(seed ^ number, 0x01000193) ^ (seed >>> 13), 0x811C9DC5);

const pick = (dice, list) => list[Math.floor(dice() * list.length)];

// A number from low to high, in steps: between(dice, 10, 50, 5) gives 10, 15, 20 ... 50
const between = (dice, low, high, step = 1) => round(low + step * Math.floor(dice() * (Math.floor((high - low) / step + 1e-9) + 1)), 6);

// Throws until the numbers come out nicely
function until(make, isGood) {
  for (let tries = 0; tries < 20000; tries++) {
    const made = make();
    if (isGood(made)) return made;
  }
  throw Error('No exercise found');
}

const round = (number, decimals = 1) => Math.round(number * 10 ** decimals) / 10 ** decimals;
// Three figures that matter: 1234.5 becomes 1230, 0.04567 becomes 0.0457
const figures = (number, count = 3) => Number(number.toPrecision(count));
const isMultiple = (number, step) => Math.abs(number / step - Math.round(number / step)) < 1e-9;
const degrees = angle => angle * Math.PI / 180;

const ROUNDING = 0.02;            // how far off a rounded answer may be: 2%

// g in N/kg, which is the same as m/s². Easy calculates with 10.
const gravityOf = level => (level === 0 ? 10 : 9.81);

/* ---------- Right or wrong ---------- */

// The tiny margin is for the way computers store numbers such as 0.1
const isFieldRight = ({ answer, tolerance = 0 }, given) => (typeof answer === 'number' && typeof given === 'number'
  ? Math.abs(given - answer) <= Math.abs(answer) * tolerance + 1e-6 : given === answer);
const isRight = ({ fields }, given) => fields.every(field => isFieldRight(field, given[field.id]));
const rightAnswer = ({ fields }) => Object.fromEntries(fields.map(({ id, answer }) => [id, answer]));

/* ---------- Modes and levels ---------- */

const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const LEVEL_KEY = STORAGE_NAME + '.level';

const ROUND = 5;             // exercises in a round
const TRIES = 2;             // answers you may give to one exercise in a round
const FULL_POINTS = 2;       // right at once, without the hint. Any other right answer gives 1.

// Easy, medium and hard follow the school curriculum (ages 14 to 16). Expert goes beyond it on purpose.
const LEVELS = { easy: {}, medium: {}, hard: {}, expert: {} };
const LEVEL_NAMES = Object.keys(LEVELS);

// The level the player picked on the start screen
function chosenLevel() {
  const level = load(LEVEL_KEY);
  return Object.hasOwn(LEVELS, level ?? '') ? level : 'easy';
}
// Daily has the level of the weekday, see basics.js.
const levelOf = mode => (MODES[mode].daily ? dailyLevel() : chosenLevel());

// topic:    only exercises about this. Without it, the topics take turns.
// daily:    the same round for everyone on that date
// variant:  stands behind the Variants button
// seconds:  as many as you can before the time is up, one try each
// mistakes: go on until you have made this many, one try each
const MODES = {
  daily: { about: 'aboutDaily', levels: LEVELS, daily: true },
  mix: { about: 'aboutMix', levels: LEVELS },
  ...Object.fromEntries(TOPICS.map(topic => [topic, { levels: LEVELS, topic }])),
  clock: { about: 'aboutClock', levels: LEVELS, variant: true, seconds: 300 },
  lives: { about: 'aboutLives', levels: LEVELS, variant: true, mistakes: 3 }
};
const isMode = name => Object.hasOwn(MODES, name);

// A round has five exercises and points. The two variants go on, and count the right answers.
const isRound = state => !MODES[state.mode].variant;
const triesIn = state => (isRound(state) ? TRIES : 1);

// Everything about the current game. It stays null until a game is loaded or started.
let game = null;

/* ---------- Saving ---------- */

// Every mode has its own saved game for every level. Daily has one, because the start screen of the app looks at it.
const saveKey = (mode, level) => `${STORAGE_NAME}.game.${mode}` + (MODES[mode].daily ? '' : '.' + level);

function saveGame() {
  if (!game) return;
  if (game.finished) countGame(game, { score: game.score, topics: game.topics });   // see statistics-page.js
  save(saveKey(game.mode, game.level), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode, level = levelOf(mode)) {
  const saved = load(saveKey(mode, level));
  if (!saved || saved.mode !== mode || (saved.level !== level && !MODES[mode].daily) || !Array.isArray(saved.points) || !saved.exercise?.fields) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;                     // yesterday's round is gone
  return saved;
}

/* ---------- Starting ---------- */

function startGame(mode, level = levelOf(mode)) {
  const { daily, seconds } = MODES[mode];
  game = {
    mode,
    level,
    ...(daily && { date: today() }),                 // only there for the Daily round
    seed: daily ? today() : Math.floor(Math.random() * 2 ** 31),
    exercise: null,                                  // the exercise of this moment
    used: [],                                        // the last few exercises, so none comes back soon
    points: [],                                      // what every finished exercise gave
    score: 0,
    mistakes: 0,                                     // exercises that ended with a wrong answer
    topics: {},                                      // for the statistics: { gates: [exercises, right at once] }
    tries: 0,                                        // answers given to this exercise
    given: null,                                     // the last answer to this exercise: { id: value }
    hint: false,                                     // was the hint opened?
    done: false,                                     // is this exercise over? Then the screen shows the sum.
    ...(seconds && { left: seconds }),               // the clock
    finished: false                                  // The app also reads this and date
  };
  makeNext();
  saveGame();
}

// The topic of an exercise. In a mix all topics come by before one comes back, in an order of their own,
// and never the same topic twice in a row.
function topicOf(state, number) {
  const { topic } = MODES[state.mode];
  if (topic) return topic;
  let order = [];
  for (let group = 0; group <= Math.floor(number / TOPICS.length); group++) {
    const dice = makeDice(mixSeed(state.seed, 7, group)), left = [...TOPICS], last = order.at(-1);
    order = [];
    while (left.length) order.push(...left.splice(Math.floor(dice() * left.length), 1));
    if (order[0] === last) order.push(order.shift());
  }
  return order[number % TOPICS.length];
}

function makeExercise(topic, level, seed) {
  const exercise = { topic, ...MAKERS[topic](makeDice(seed), LEVEL_NAMES.indexOf(level)) }, { kind, fields } = exercise, [first] = fields;
  // If every field happens to start on its answer, the first one starts a step beside it
  if (kind === 'step' && fields.every(({ start = 0, answer }) => start === answer)) first.start = first.answer + (first.answer < first.high ? first.step : -first.step);
  return exercise;
}

// Makes the next exercise. It only depends on the seed and the level, so Daily is the same for everyone.
function makeNext() {
  const number = game.points.length, level = LEVEL_NAMES.indexOf(game.level), topic = topicOf(game, number);
  const numbersOf = made => made.type + JSON.stringify(made.values);
  let again = 0;
  do game.exercise = makeExercise(topic, game.level, mixSeed(game.seed, level, number, again));
  while (game.used.includes(numbersOf(game.exercise)) && ++again < 50);
  game.used = [...game.used, numbersOf(game.exercise)].slice(-20);
}

/* ---------- Playing ---------- */

// Gives an answer: an object with a value for every field. Returns { right, over }.
function giveAnswer(given) {
  if (!game || game.finished || game.done) return null;
  const right = isRight(game.exercise, given), atOnce = right && game.tries === 0 && !game.hint;
  game.given = { ...given };
  game.tries++;
  game.done = right || game.tries >= triesIn(game);
  if (game.done) {
    const points = !right ? 0 : !isRound(game) ? 1 : atOnce ? FULL_POINTS : 1;
    game.points.push(points);
    game.score += points;
    if (!right) game.mistakes++;
    const { topic } = game.exercise, [asked, first] = game.topics[topic] ?? [0, 0];
    game.topics[topic] = [asked + 1, first + (atOnce ? 1 : 0)];
    if (isLast()) finish();
  }
  saveGame();
  return { right, over: game.done };
}

// Is there nothing left after this exercise?
function isLast() {
  const { mistakes, seconds } = MODES[game.mode];
  if (isRound(game)) return game.points.length >= ROUND;
  return Boolean((mistakes && game.mistakes >= mistakes) || (seconds && game.left <= 0));
}

function finish() {
  game.finished = true;
  updateBest();
}

function nextExercise() {
  if (!game.done || game.finished) return;
  Object.assign(game, { tries: 0, given: null, hint: false, done: false });
  makeNext();
  saveGame();
}

function useHint() {
  if (game.done || !isRound(game)) return;
  game.hint = true;
  saveGame();
}

// One second less. Returns true when the time is up. The exercise you were doing does not count.
function tick() {
  if (!game?.left || game.done || game.finished) return false;
  game.left--;
  if (game.left <= 0) finish();
  if (game.left % 5 === 0 || game.finished) saveGame();
  return game.finished;
}

/* ---------- Best scores ---------- */

const bestScore = (mode, level) => (load(BEST_KEY) ?? {})[`${mode}-${level}`];

function updateBest() {
  const best = load(BEST_KEY) ?? {}, key = `${game.mode}-${game.level}`;
  game.isBest = game.score > (best[key] ?? 0);
  if (!game.isBest) return;
  best[key] = game.score;
  save(BEST_KEY, best);
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. Next to a table per mode there is one per topic,
   so you can see what goes well and what needs practice. */

Object.assign(COLUMNS, {
  asked: { text: 'statExercises', show: ({ asked }) => asked },
  atOnce: { text: 'statAtOnce', show: ({ asked, atOnce }) => (asked ? percent(atOnce, asked) : null) }
});

function makeStatistics() {
  const games = readStatistics();
  const topics = TOPICS.map(topic => {
    const add = place => games.reduce((sum, played) => sum + (played.topics?.[topic]?.[place] ?? 0), 0);
    return { name: t(topic), asked: add(0), atOnce: add(1) };
  });
  const asked = sumOf(topics, 'asked');
  return {
    facts: games.length ? [
      [t('statPlayed'), games.length],
      [t('statExercises'), asked],
      [t('statAtOnce'), percent(sumOf(topics, 'atOnce'), asked)]
    ] : [],
    tables: [
      { title: t('topics'), columns: ['asked', 'atOnce'], rows: topics },
      ...modeTables({ columnsOf: () => ['played', 'bestScore', 'averageScore'], bestOf: bestScore })
    ]
  };
}

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
