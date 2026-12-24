/*
  Target number, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules and the memory of the game.
  It changes the `game` object and saves it. It never touches the page itself;
  after a change, screen.js calls draw() to show the new situation.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'targetnumber';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';

// Each mode has a saved game for every age. So a parent and a child can both be in the middle of one.
const saveKey = (mode, age) => `${STORAGE_NAME}.game.${mode}.${age}`;
// The last Daily puzzle is also saved here, because the app looks here to see if today's puzzle is done
const DAILY_KEY = STORAGE_NAME + '.game.daily';

const TIMED_SECONDS = 180;

// All modes, in the order of the start screen. The words are in texts.js: a mode's name has the same key
// as the mode itself, and about holds the key of its description. The level of a game is an age, see ages.js.
//   daily:    one puzzle per date and age
//   timed:    as many targets as you can before the time is up
//   all:      every number must be used
//   variant:  behind the Variants button instead of on the start screen itself
// The other words are rules for makePuzzle() in generator.js.
const MODES = {
  daily:   { about: 'aboutDaily', levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS },
  timed:   { about: 'aboutTimed', levels: LEVELS, timed: true },
  useAll:  { about: 'aboutUseAll', levels: LEVELS, all: true, variant: true },
  make24:  { about: 'aboutMake24', levels: LEVELS, all: true, make24: true, variant: true },
  broken:  { about: 'aboutBroken', levels: LEVELS, broken: true, variant: true },
  powers:  { about: 'aboutPowers', levels: LEVELS, powers: true, variant: true }
};
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or made.
let game = null;

/* ---------- Saving ---------- */

// save() and load() are in basics.js.

// A finished game goes into the statistics, see countGame() in statistics-page.js.
function saveGame() {
  if (!game) return;
  if (game.finished) {
    const { seconds } = game;
    if (MODES[game.mode].timed) countGame(game, { score: game.score, seconds });
    else countGame(game, { won: !game.givenUp, seconds, help: game.hints > 0 });
  }
  save(saveKey(game.mode, game.level), game);
  if (MODES[game.mode].daily) save(DAILY_KEY, game);
}

// Returns the saved game of a mode for the chosen age, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const age = chosenAge(), saved = load(saveKey(mode, age));
  if (saved?.mode !== mode || saved.level !== age) return null;
  if (![saved.numbers, saved.ops, saved.steps].every(Array.isArray) || !Number.isInteger(saved.target)) return null;
  if (MODES[mode].daily && saved.date !== today()) return null;   // yesterday's puzzle is gone
  return saved;
}

/* ---------- Starting ---------- */

// Starts a new game for the chosen age.
function startGame(mode) {
  const level = chosenAge(), date = MODES[mode].daily ? today() : undefined;
  // The date and the age together are the starting number of the dice
  const seed = date && date * 10 + Object.keys(LEVELS).indexOf(level);
  game = {
    mode, level, date,
    ...makePuzzle(level, MODES[mode], seed),   // numbers, target, ops and broken
    steps: [],          // what the player did: [place, op, place]. The result lies on the second place
    score: 0,           // targets reached, only in Timed
    hints: 0,
    seconds: 0,
    finished: false,
    givenUp: false
  };
  saveGame();
}

// The next target in Timed. The clock and the score go on.
function nextTarget() {
  Object.assign(game, makePuzzle(game.level, MODES[game.mode]), { steps: [] });
  saveGame();
}

/* ---------- Questions about the game ---------- */

// What lies on every place now: a number, or null if it has been used.
// We do not save this, but work it out from the steps. That keeps undo simple: just forget the last step.
function valuesNow(steps = game.steps) {
  const values = [...game.numbers];
  for (const [from, op, to] of steps) {
    values[to] = calculate(values[from], op, values[to]);
    values[from] = null;
  }
  return values;
}

// The same as a list of { value, place }, without the empty places
const tilesNow = () => valuesNow().map((value, place) => ({ value, place })).filter(({ value }) => value !== null);

// Every step as { a, op, b, result }
function stepsWithNumbers(steps = game.steps) {
  return steps.map(([from, op, to], i) => {
    const before = valuesNow(steps.slice(0, i));
    return { a: before[from], op, b: before[to], result: calculate(before[from], op, before[to]) };
  });
}

// All steps as one calculation, for example "(75 + 1) × 6 = 456". Brackets only where they are needed.
function asOneLine(steps) {
  // How strongly a sign binds. A plain number needs no brackets at all.
  const strength = { plus: 1, minus: 1, times: 2, divide: 2, power: 3 }, PLAIN = 4;
  const parts = game.numbers.map(value => ({ text: String(value), strength: PLAIN }));
  const within = (part, wanted) => (part.strength < wanted ? `(${part.text})` : part.text);
  let last = 0;
  for (const [from, op, to] of steps) {
    const mine = strength[op], a = parts[from], b = parts[to];
    // 8 − (3 − 1) is not 8 − 3 − 1, but 8 + (3 + 1) is 8 + 3 + 1
    const left = within(a, op === 'power' ? PLAIN : mine);
    const right = within(b, op === 'plus' || op === 'times' ? mine : mine + 1);
    const text = op === 'power' ? writePower(left, b.text) : `${left} ${signOf(op)} ${right}`;
    parts[to] = { text, strength: mine };
    last = to;
  }
  return `${parts[last].text} = ${game.target}`;
}

const signOf = op => t('sign' + op);

// 5 and 2 become 5². An exponent that is a calculation itself stays on the line: 2^(1 + 2)
const writePower = (base, exponent) => (/^\d+$/.test(exponent)
  ? base + [...exponent].map(digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]).join('')
  : `${base}^(${exponent})`);

const writeStep = (a, op, b) => (op === 'power' ? writePower(a, String(b)) : `${a} ${signOf(op)} ${b}`);

// The shortest way from these tiles to the target, or null. First without large numbers on the way.
function shortestSteps(tiles) {
  const rules = { ops: game.ops, all: Boolean(MODES[game.mode].all) };
  return findSteps(tiles, game.target, { ...rules, limit: LEVELS[game.level].limit }) ?? findSteps(tiles, game.target, rules);
}

// The shortest way from the start
const solution = () => shortestSteps(game.numbers.map((value, place) => ({ value, place })));

/* ---------- Moves ---------- */

// Why a calculation is not allowed: the key of a text, or null if it is fine
function whyNot(from, op, to) {
  const values = valuesNow(), a = values[from], b = values[to];
  if (calculate(a, op, b) !== null) return null;
  if (op === 'minus') return 'tooLow';
  return op === 'divide' ? 'notWhole' : 'tooBig';
}

// Calculates with two tiles. The result comes on the second place.
// Returns 'solved', 'useRest' (it is the target, but not all numbers are used), 'missed' (nothing left) or undefined.
function playStep(from, op, to) {
  if (game.finished || whyNot(from, op, to)) return;
  game.steps.push([from, op, to]);
  const { timed, all } = MODES[game.mode], left = tilesNow().length, reached = valuesNow()[to] === game.target;
  const solved = reached && (!all || left === 1);
  if (solved && timed) game.score++;
  if (solved && !timed) game.finished = true;
  saveGame();
  if (solved) return 'solved';
  return reached ? 'useRest' : left === 1 ? 'missed' : undefined;
}

// Takes back the last step. Returns that step, or null if there is none.
function undo() {
  if (game.finished || !game.steps.length) return null;
  const step = game.steps.pop();
  saveGame();
  return step;
}

// Stops this puzzle and lets screen.js show a solution.
function giveUp() {
  game.givenUp = game.finished = true;
  saveGame();
}

// One second of playing has passed.
function tick() {
  game.seconds++;
  if (MODES[game.mode].timed && game.seconds >= TIMED_SECONDS) game.finished = true;
  if (game.finished || game.seconds % 10 === 0) saveGame();
}

/* ---------- Hints ---------- */

// What the player could do next. Returns { text, step }, or { text, back } if the target cannot be reached
// any more. `back` is how many steps to take back.
function findHint() {
  const steps = shortestSteps(tilesNow());
  if (steps) {
    const [from, op, to] = steps[0], values = valuesNow();
    return { text: t(steps.length === 1 ? 'hintLast' : 'hintStep', { step: writeStep(values[from], op, values[to]) }), step: steps[0] };
  }
  const kept = game.steps;
  let back = 0;
  do {
    back++;
    game.steps = kept.slice(0, kept.length - back);
  } while (!shortestSteps(tilesNow()));
  game.steps = kept;
  return { text: t('hintBack', { n: back }), back };
}

/* ---------- Best times and scores ---------- */

// Stores the time if it is the fastest for this age, or in Timed the score if it is the highest.
// Games with hints do not count. Returns the best one so far, or undefined.
function updateBest() {
  const best = load(BEST_KEY) || {};
  const key = `${game.mode}-${game.level}`, { timed } = MODES[game.mode];
  const isBetter = timed ? game.score > (best[key] ?? 0) : !game.hints && !game.givenUp && !(best[key] <= game.seconds);
  if (isBetter) {
    best[key] = timed ? game.score : game.seconds;
    save(BEST_KEY, best);
  }
  return best[key];
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. Clearing it also forgets the best times,
   because they are on that page too. */

function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statTargets'), wonOf(games).length + sumOf(games, 'score')],
      [t('statNoHints'), wonOf(games).filter(played => !played.help).length + sumOf(games, 'score')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: mode => (MODES[mode].timed ? ['played', 'bestScore', 'averageScore'] : ['solved', 'bestTime', 'averageTime']),
      bestOf: bestTimeOf
    })
  };
}

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
