/*
  Physics lab, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game: rounds, points, mistakes, the clock and saving.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'physics';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';

// Every mode has its own saved game for every age. Only Daily has one for all ages, because the app looks at it.
const saveKey = (mode, level) => `${STORAGE_NAME}.game.${mode}` + (MODES[mode].daily ? '' : '.' + level);

const ROUND = 5;             // exercises in a round
const TRIES = 2;             // answers you may give to one exercise in a round
const FULL_POINTS = 2;       // right at once, without the hint. Any other right answer gives 1.

// The levels are the ages, see ages.js. What an age means is in exercises.js.
const LEVELS = Object.fromEntries(Object.keys(AGES).map(age => [age, {}]));

// All modes. The words are in texts.js.
// topic:    only exercises about this. Without it, the four topics take turns.
// daily:    the same round for everyone of that age on that date
// variant:  stands behind the Variants button
// seconds:  as many as you can before the time is up, one try each
// mistakes: go on until you have made this many, one try each
const MODES = {
  daily:  { about: 'aboutDaily', levels: LEVELS, daily: true },
  mix:    { about: 'aboutMix', levels: LEVELS },
  seesaw: { levels: LEVELS, topic: 'seesaw' },
  motion: { levels: LEVELS, topic: 'motion' },
  slope:  { levels: LEVELS, topic: 'slope' },
  beam:   { levels: LEVELS, topic: 'beam' },
  clock:  { about: 'aboutClock', levels: LEVELS, variant: true, seconds: 180 },
  lives:  { about: 'aboutLives', levels: LEVELS, variant: true, mistakes: 3 }
};
const isMode = name => Object.hasOwn(MODES, name);

// A round has five exercises and points. The two variants go on, and count the right answers.
const isRound = state => !MODES[state.mode].variant;
const triesIn = state => (isRound(state) ? TRIES : 1);

// Everything about the current game. It stays null until a game is loaded or started.
let game = null;

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

function saveGame() {
  if (!game) return;
  if (game.finished) countGame(game, { score: game.score, topics: game.topics });   // see statistics-page.js
  save(saveKey(game.mode, game.level), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode, level = chosenAge()) {
  const saved = load(saveKey(mode, level));
  if (!saved || saved.mode !== mode || saved.level !== level || !Array.isArray(saved.points) || !saved.exercise) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;                     // yesterday's round is gone
  return saved;
}

/* ---------- Starting ---------- */

function startGame(mode, level = chosenAge()) {
  const { daily, seconds } = MODES[mode];
  game = {
    mode,
    level,
    ...(daily && { date: today() }),                 // only there for the Daily round
    seed: daily ? today() : Math.floor(Math.random() * 2 ** 31),
    exercise: null,                                  // the exercise of this moment, see exercises.js
    used: [],                                        // the last few exercises, so none comes back soon
    points: [],                                      // what every finished exercise gave
    score: 0,
    mistakes: 0,                                     // exercises that ended with a wrong answer
    topics: {},                                      // for the statistics: { seesaw: [exercises, right at once] }
    tries: 0,                                        // answers given to this exercise
    given: null,                                     // the last answer to this exercise
    hint: false,                                     // was the hint opened?
    done: false,                                     // is this exercise over? Then the screen shows the sum.
    ...(seconds && { left: seconds }),               // the clock
    finished: false                                  // The app also reads this and date
  };
  makeNext();
  saveGame();
}

// The topic of an exercise. In a mix, every four exercises have all four topics, in an order of their own,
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

// Makes the next exercise. It only depends on the seed and the age, so Daily is the same for everyone.
function makeNext() {
  const number = game.points.length, age = Object.keys(AGES).indexOf(game.level), topic = topicOf(game, number);
  const numbersOf = made => made.type + JSON.stringify(made.values);
  let again = 0;
  do game.exercise = makeExercise(topic, game.level, mixSeed(game.seed, age, number, again));
  while (game.used.includes(numbersOf(game.exercise)) && ++again < 50);
  game.used = [...game.used, numbersOf(game.exercise)].slice(-20);
}

/* ---------- Playing ---------- */

// Gives an answer. Returns { right, over }: is it right, and is this exercise over?
function giveAnswer(given) {
  if (!game || game.finished || game.done) return null;
  const right = isRight(game.exercise, given), atOnce = right && game.tries === 0 && !game.hint;
  game.given = given;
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
  return (mistakes && game.mistakes >= mistakes) || (seconds && game.left <= 0);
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
