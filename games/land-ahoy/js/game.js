/*
  Land Ahoy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules of the game. Saving, the clock and the best scores are in word-game.js.
  This file never touches the page itself; after a change, the screen calls draw() to show the new situation.

  For every country there are up to three questions, called steps:
    shape   which country has this outline? You pick one of four names
    flag    which flag belongs to this country? You pick one of four flags
    place   where is this city or monument? You put a pin on the map
*/

// Do not change this name after release: players would lose their saved games and best scores.
const STORAGE_NAME = 'landahoy';

/* ---------- Countries and places ---------- */

const GAME_LANGUAGES = ['en', 'nl', 'fr', 'de'];
// The names at the end of a line in countries.js, cities.js or sights.js. One name counts for all languages.
const pickName = (line, first) => line[first + GAME_LANGUAGES.indexOf(language)] ?? line[first];

const CODES = Object.keys(COUNTRIES);
const partOf = code => COUNTRIES[code][0];
const levelOf = code => COUNTRIES[code][1];
const countryName = code => pickName(COUNTRIES[code], 2);

// These are only a few tiny islands or a single town, so nobody would know their outline
const NO_SHAPE = ['ki', 'mh', 'fm', 'tv', 'nr', 'mv', 'pw', 'va', 'mc'];

// These flags are the same on a small screen, so they never stand next to each other
const SAME_FLAGS = [['ro', 'td'], ['id', 'mc']];
const isSameFlag = (a, b) => SAME_FLAGS.some(pair => pair.includes(a) && pair.includes(b));

// All places of a country to find on the map. `key` is the English name, saved games remember that.
// level: how well known it is, 1 to 3
function placesOf(code) {
  const sights = (SIGHTS[code] ?? []).map(line => ({ key: line[3], kind: 'sight', level: line[0], at: [line[1], line[2]], line }));
  const cities = CITIES[code].map(line => ({
    key: line[3], kind: line[0] ? 'capital' : 'city', level: line[0] && levelOf(code) === 1 ? 1 : 2, at: [line[1], line[2]], line
  }));
  return [...sights, ...cities];
}
const placeOf = (code, key) => placesOf(code).find(place => place.key === key);
const placeName = (code, key) => pickName(placeOf(code, key).line, 3);

/* ---------- The ways to play ---------- */

const JOURNEY = ['shape', 'flag', 'place'];
const BY_DIFFICULTY = { easy: { known: [1] }, medium: { known: [2] }, hard: { known: [3] }, expert: { known: [4, 3] } };
const PARTS = ['europe', 'africa', 'asia', 'northAmerica', 'southAmerica', 'oceania'];

// See word-game.js for the usual parts. This game adds:
//   steps:   the questions for every country
//   count:   how many countries there are. Without it, they go on until the time or your mistakes run out
//   lives:   the game is over after this many mistakes
//   rounds:  the steps come one after the other, each in a round of its own that lasts `timed` seconds
//   friends: play in turns; the level says how many players there are, and `count` is for each player
//   online:  two friends can also play this online, see onlineWords below
// And in a level:
//   known:   the levels in countries.js that join in. Without it, easy ones come first
//   part:    only this part of the world
const MODES = {
  daily:   { about: 'aboutDaily', levels: { mixed: {} }, daily: true, steps: JOURNEY, count: 5 },
  journey: { about: 'aboutJourney', levels: BY_DIFFICULTY, steps: JOURNEY, count: 5, online: true },
  part:    { about: 'aboutPart', levels: Object.fromEntries(PARTS.map(part => [part, { part }])), steps: JOURNEY, count: 5, online: true },
  friends: { about: 'aboutFriends', levels: { two: { players: 2 }, three: { players: 3 }, four: { players: 4 } }, friends: true, friend: true, steps: JOURNEY, count: 3, noHints: true },
  shapes:  { about: 'aboutShapes', levels: BY_DIFFICULTY, steps: ['shape'], count: 10, variant: true, online: true },
  flags:   { about: 'aboutFlags', levels: BY_DIFFICULTY, steps: ['flag'], count: 10, variant: true, online: true },
  places:  { about: 'aboutPlaces', levels: BY_DIFFICULTY, steps: ['place'], count: 10, variant: true, online: true },
  rounds:  { about: 'aboutRounds', levels: { mixed: {} }, steps: JOURNEY, rounds: true, timed: 120, variant: true, online: true },
  timed:   { about: 'aboutTimed', levels: { mixed: {} }, steps: ['flag'], timed: 120, variant: true, online: true },
  lives:   { about: 'aboutLives', levels: { mixed: {} }, steps: JOURNEY, lives: 3, variant: true, online: true }
};

const RECENT_KEY = STORAGE_NAME + '.recent';
const FULL_POINTS = 100;           // for one question
const GOOD_PLACE = 50;             // a pin with fewer points than this is a mistake

const playersOf = ({ mode, level }) => MODES[mode].levels[level].players ?? 1;
const countOf = ({ mode, level }) => (MODES[mode].count ? MODES[mode].count * playersOf({ mode, level }) : null);

// The questions for every country. With rounds, that is only the one of this round, counted from 0
const stepsOf = (mode, round = 0) => (MODES[mode].rounds ? [MODES[mode].steps[round]] : MODES[mode].steps);
const roundOf = ({ mode, asked, at }) => (MODES[mode].rounds ? MODES[mode].steps.indexOf(asked[at].step) : 0);

/* ---------- Making a game ---------- */

// How well known country number `place` is, when they start easy and get harder
function risingLevel(place, count) {
  const part = count ? place / count : place / 15;       // without an end: hard from country 11 on
  return part < .4 ? 1 : part < .8 ? 2 : 3;
}

const canAsk = (code, steps) => !(steps.includes('shape') && NO_SHAPE.includes(code));

// Takes one country that is not in `taken` yet: the one you did not have for the longest time. When others get the same
// countries, in the daily game or online, that does not count.
function takeCountry(mode, level, steps, place, taken, dice) {
  const { daily } = MODES[mode], { known, part, players = 1 } = MODES[mode].levels[level];
  const isShared = dice !== Math.random, recent = isShared ? [] : load(RECENT_KEY) ?? [], free = CODES.filter(code => !taken.includes(code) && canAsk(code, steps) && (!part || partOf(code) === part));
  if (!free.length) return null;
  // With friends, everybody gets a country of the same level in one round
  const rising = risingLevel(Math.floor(place / players), MODES[mode].count);
  const wanted = known?.[0] ?? (daily ? Math.min(rising, 2) : rising);       // the daily game has no hard countries
  const older = known ?? [wanted];
  // How little a country fits: first its level, then how recently you had it
  const last = taken.at(-1);
  const cost = code => (older.includes(levelOf(code)) ? older.indexOf(levelOf(code)) * 40 : 1000 * (1 + Math.abs(levelOf(code) - wanted))) +
    recent.lastIndexOf(code) + 1 + (!part && last && partOf(code) === partOf(last) ? 25 : 0);
  const chosen = shuffle(free, dice).reduce((best, code) => (cost(code) < cost(best) ? code : best));
  if (!isShared) save(RECENT_KEY, [...recent.filter(old => old !== chosen), chosen]);
  return chosen;
}

// Three wrong answers next to the right one. In the harder levels these are neighbours, or flags that look like it.
function makeOptions(step, code, difficulty, dice) {
  const fits = other => other !== code && (step === 'flag' ? !isSameFlag(code, other) : canAsk(other, ['shape']));
  const others = shuffle(CODES.filter(fits), dice), sameWorld = others.filter(other => partOf(other) === partOf(code));
  const known = others.filter(other => levelOf(other) <= Math.max(2, difficulty));
  const first = [];
  if (step === 'flag' && difficulty > 1) first.push(...shuffle(FLAGS_ALIKE[code].split(' ').filter(fits), dice).slice(0, difficulty === 2 ? 1 : 2));
  if (step === 'shape' && difficulty > 1) first.push(...sameWorld);
  const chosen = [];
  for (const other of [...first, ...known]) {
    if (chosen.length < 3 && !chosen.includes(other) && !chosen.some(one => step === 'flag' && isSameFlag(one, other))) chosen.push(other);
  }
  return shuffle([code, ...chosen], dice);
}

// A city or monument that is as well known as the level asks. Monuments come a little more often than cities.
function choosePlace(code, difficulty, dice) {
  const all = placesOf(code), known = all.filter(({ level }) => level <= Math.max(1, difficulty));
  const fitting = known.length ? known : all, sights = fitting.filter(({ kind }) => kind === 'sight'), cities = fitting.filter(({ kind }) => kind !== 'sight');
  const list = !cities.length || (sights.length && dice() < .6) ? sights : cities;
  return pickFrom(list, dice).key;
}

// All questions about one country.
//   options: the codes of the four countries you can choose from. picked: the code you chose, or where you put the pin
//   gone: options that a hint took away. hint: was there a hint? points: how many you got, once you answered
function makeStop(mode, level, place, taken, dice, round) {
  const steps = stepsOf(mode, round), code = takeCountry(mode, level, steps, place, taken, dice);
  if (!code) return [];
  const difficulty = MODES[mode].levels[level].known?.[0] ?? levelOf(code);
  return steps.map(step => ({
    step, country: code, picked: null, hint: false,
    ...(step === 'place' ? { place: choosePlace(code, difficulty, dice) } : { options: makeOptions(step, code, difficulty, dice), gone: [] })
  }));
}

// The daily countries are the same in every language, so a family can compare. That is why it has its own dice.
function makeGame(mode, level, dice) {
  if (MODES[mode].daily) dice = makeDice(seedFrom(`${STORAGE_NAME}.${today()}`));
  const asked = [], taken = [];
  for (let i = 0; i < (countOf({ mode, level }) ?? 1); i++) {
    asked.push(...makeStop(mode, level, i, taken, dice));
    taken.push(asked.at(-1).country);
  }
  return { asked, at: 0, ...(MODES[mode].friends ? {} : { score: 0 }) };
}

const isWhole = saved => Array.isArray(saved.asked) && saved.at < saved.asked.length && saved.asked.every(({ step, country, place, options }) =>
  CODES.includes(country) && (step === 'place' ? Boolean(placeOf(country, place)) : options?.every(code => CODES.includes(code))));

/* ---------- Questions about the game ---------- */

const askedNow = () => game.asked[game.at];
const answered = () => game.asked.filter(({ picked }) => picked !== null);
const stepsNow = () => stepsOf(game.mode).length;
const stopNow = () => Math.floor(game.at / stepsNow());           // the how manieth country this is, from 0
// The countries that were asked, with rounds only those of this round
const countriesNow = () => game.asked.filter(({ step }) => step === askedNow().step).map(({ country }) => country);

// A hint costs half of the points, but it does not make a good answer wrong
const isRight = ({ step, country, picked, points, hint }) => (step === 'place' ? points * (hint ? 2 : 1) >= GOOD_PLACE : picked === country);
// How many answers were right, of all questions or of one kind: { right, all }
function countRight(step) {
  const questions = answered().filter(question => !step || question.step === step);
  return { right: questions.filter(isRight).length, all: questions.length };
}
const mistakes = () => answered().filter(question => !isRight(question)).length;

const playerOf = place => Math.floor(place / stepsNow()) % playersOf(game);
const scoresOfPlayers = () => Array.from({ length: playersOf(game) }, (_, player) =>
  game.asked.reduce((sum, { points = 0 }, i) => sum + (playerOf(i) === player ? points : 0), 0));

// Within 100 kilometres you get everything, and after that it goes down: 64 at 500, 37 at 1000, 12 at 2000 kilometres.
// The right country is always worth half, because some countries are very large.
function pointsForPin(pin, code, key) {
  const { at } = placeOf(code, key), km = kilometres(pin, at);
  const points = Math.round(FULL_POINTS * Math.exp(-Math.max(0, km - 100) / 900));
  return { km: Math.round(km), points: Math.max(points < 5 ? 0 : points, isInCountry(pin, code) ? GOOD_PLACE : 0) };
}

// Is there nothing to ask after this question?
function isLast() {
  const { lives, timed } = MODES[game.mode];
  if (lives && mistakes() >= lives) return true;
  if (game.at + 1 < game.asked.length) return false;
  if (!lives && !timed) return true;
  const taken = new Set(countriesNow()), steps = stepsOf(game.mode, roundOf(game));
  return !CODES.some(code => !taken.has(code) && canAsk(code, steps));
}

/* ---------- Moves ---------- */

function giveAnswer(picked, result) {
  const question = askedNow();
  Object.assign(question, { picked, ...result });
  if (question.hint) question.points = Math.round(question.points / 2);
  if ('score' in game) game.score += question.points;
  saveGame();
}

// Returns true if the answer is right, and null if this one cannot be chosen.
function pickOption(code) {
  const question = askedNow();
  if (game.finished || question.picked !== null || !question.options?.includes(code) || question.gone.includes(code)) return null;
  giveAnswer(code, { points: code === question.country ? FULL_POINTS : 0 });
  return isRight(question);
}

// `pin` is [latitude, longitude], and `result` is { km, points }. Returns true for a good place, and null if there is nothing to
// point at now.
function pinPlace(pin, result = pointsForPin(pin, askedNow().country, askedNow().place)) {
  const question = askedNow();
  if (game.finished || question.step !== 'place' || question.picked !== null) return null;
  giveAnswer(pin.map(value => Math.round(value * 1000) / 1000), result);
  return isRight(question);
}

// Goes on after an answer: to the next question, or to the end.
function goOn() {
  if (game.finished || askedNow().picked === null) return;
  if (isLast()) return endGame(!MODES[game.mode].friends);
  if (game.at + 1 === game.asked.length) {
    const taken = countriesNow();
    game.asked.push(...makeStop(game.mode, game.level, taken.length, taken, diceNow(roundOf(game) * 1000 + taken.length), roundOf(game)));
  }
  game.at++;
  saveGame();
}

// word-game.js calls this when the time is up. A question without an answer does not count, so it goes away.
function nextRound() {
  const { rounds, steps } = MODES[game.mode], round = roundOf(game) + 1;
  if (!rounds || round === steps.length) return false;
  if (askedNow().picked === null) game.asked.pop();
  game.asked.push(...makeStop(game.mode, game.level, 0, [], diceNow(round * 1000), round));
  game.at = game.asked.length - 1;
  game.seconds = 0;
  saveGame();
  return true;
}

const canHint = () => !game.finished && askedNow().picked === null && !askedNow().hint;

// Takes two wrong answers away. On the map, the screen colours the country.
function takeHint() {
  const question = askedNow();
  question.hint = true;
  if (question.options) question.gone = shuffle(question.options.filter(code => code !== question.country), Math.random).slice(0, 2);
  game.hints++;
  saveGame();
}

/* ---------- Statistics ---------- */

function countAs({ mode, won, seconds, hints, score }) {
  if (MODES[mode].friends) return null;
  const pins = answered().filter(({ step }) => step === 'place'), shapes = countRight('shape'), flags = countRight('flag');
  return {
    won, seconds: seconds + roundOf(game) * (MODES[mode].timed ?? 0), help: hints > 0, score,
    shapes: shapes.all, shapesRight: shapes.right, flags: flags.all, flagsRight: flags.right,
    pins: pins.length, km: pins.reduce((sum, { km }) => sum + km, 0),
    seen: [...new Set(answered().map(({ country }) => country))].join(' ')
  };
}

function makeStatistics() {
  const games = onlineTurns.otherGames(), seen = new Set(games.flatMap(({ seen }) => (seen ? seen.split(' ') : []))), pins = sumOf(games, 'pins');
  return {
    facts: games.length ? [
      [t('statShapes'), percent(sumOf(games, 'shapesRight'), sumOf(games, 'shapes'))],
      [t('statFlags'), percent(sumOf(games, 'flagsRight'), sumOf(games, 'flags'))],
      [t('statPins'), pins ? t('distance', { km: showNumber(Math.round(sumOf(games, 'km') / pins)) }) : '-'],
      [t('statSeen', { all: CODES.length }), seen.size],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [...modeTables({ columnsOf: () => ['played', 'bestScore', 'averageScore'], bestOf: bestTimeOf }), onlineTurns.table()]
  };
}

// 1234 -> "1,234", or as the language writes it
const showNumber = number => new Intl.NumberFormat(language).format(number);

/* ---------- Online ----------
   What word-online.js has to know. A line is the code of a country, such as "be", or a pin on the map:
     pin 51.053 3.722 12 100    the latitude and longitude, how many kilometres it was away, and the points
   Each phone can work out the last two by itself, but in rare cases one of them rounds up and the other one down. So the
   numbers of the line count, as long as they are nearly the same. */

const onlineWords = {
  game: 'land-ahoy',
  play(text) {
    const pin = text.match(/^pin (-?\d{1,2}(?:\.\d{1,3})?) (-?\d{1,3}(?:\.\d{1,3})?) (\d{1,5}) (\d{1,3})$/)?.slice(1).map(Number);
    if (!pin && !CODES.includes(text)) return false;
    if (askedNow().picked !== null) goOn();
    if (!pin) return pickOption(text) !== null;
    if (askedNow().step !== 'place') return false;
    const [lat, lon, km, points] = pin, own = pointsForPin([lat, lon], askedNow().country, askedNow().place);
    const isNear = Math.abs(own.km - km) <= 2 && Math.abs(own.points - points) <= 1;
    return pinPlace([lat, lon], isNear ? { km, points } : own) !== null;
  },
  isDone: () => game.finished || (askedNow().picked !== null && isLast()),
  goOn,
  countDone: () => answered().length,
  pointsAfter: n => answered().slice(0, n).reduce((sum, { points }) => sum + points, 0),
  howTo: () => t('onlineHow')
};
