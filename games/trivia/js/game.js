/*
  Trivia, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules of the game. Saving, the clock and the best scores are in word-game.js.
  This file never touches the page itself; after a change, the screen calls draw() to show the new situation.
*/

// Do not change this name after release: players would lose their saved games and best scores.
const STORAGE_NAME = 'trivia';

/* ---------- The questions ----------
   questions-nature.js and the others fill QUESTIONS, a list per theme. A question is written like this:
     [level, English, Dutch, French, German, answers]                          the answers are the same everywhere
     [level, English, Dutch, French, German, answers in those four languages]  the answers have to be translated
   level: 1 is easy, 2 is medium, 3 is hard. Answers are four texts with a | between them. The first one is right,
   the game mixes them. The place in the list is the number of the question. Saved games use that number, so add
   new questions at the end. The puzzle of the day changes when questions are added; that is fine. */
const QUESTIONS = {};
const THEMES_IN_ORDER = ['nature', 'geography', 'history', 'science', 'culture', 'food', 'games', 'everyday'];
const QUESTION_LANGUAGES = ['en', 'nl', 'fr', 'de'];

// "nature12" -> { theme: 'nature', level, text, answers } in the language of the game. Null if there is no such question.
function questionOf(id, language) {
  const [, theme, number] = /^([a-z]+)(\d+)$/.exec(id) ?? [], line = QUESTIONS[theme]?.[number];
  if (!line) return null;
  const place = QUESTION_LANGUAGES.indexOf(language), [level, ...texts] = line;
  return { theme, level, text: texts[place], answers: (texts[4 + place] ?? texts[4]).split('|') };
}

const allQuestions = () => THEMES_IN_ORDER.flatMap(theme => QUESTIONS[theme].map(([level], number) => ({ id: theme + number, theme, level })));

/* ---------- The ways to play ---------- */

// Which questions belong to a level: `difficulty` or `theme`. Without them all questions join in, easy ones first.
const MIXED = { mixed: {} };
const BY_DIFFICULTY = { easy: { difficulty: 1 }, medium: { difficulty: 2 }, hard: { difficulty: 3 } };

// See word-game.js for the usual parts. This game adds:
//   count:   how many questions there are. Without it, they go on until the time or your mistakes run out
//   claims:  you see one answer, and say if it is right
//   lives:   the game is over after this many mistakes
//   friends: play in turns; the level says how many players there are, and `count` is for each player
//   online:  two friends can also play this online, see onlineWords below
const MODES = {
  daily:   { about: 'aboutDaily', levels: MIXED, daily: true, count: 10 },
  classic: { about: 'aboutClassic', levels: { ...BY_DIFFICULTY, ...MIXED }, count: 10, online: true },
  theme:   { about: 'aboutTheme', levels: Object.fromEntries(THEMES_IN_ORDER.map(theme => [theme, { theme }])), count: 10, online: true },
  friends: { about: 'aboutFriends', levels: { two: { players: 2 }, three: { players: 3 }, four: { players: 4 } }, friends: true, friend: true, count: 5, noHints: true },
  claims:  { about: 'aboutClaims', levels: BY_DIFFICULTY, claims: true, count: 15, noHints: true, variant: true, online: true },
  timed:   { about: 'aboutTimed', levels: MIXED, timed: 120, variant: true, online: true },
  lives:   { about: 'aboutLives', levels: MIXED, lives: 3, variant: true, online: true }
};

const HINTS = 2;                   // a hint takes two wrong answers away; this many per game
const RECENT_KEY = STORAGE_NAME + '.recent';

const playersOf = ({ mode, level }) => MODES[mode].levels[level].players ?? 1;
const countOf = ({ mode, level }) => (MODES[mode].count ? MODES[mode].count * playersOf({ mode, level }) : null);

/* ---------- Making a game ---------- */

// How hard question number `place` is, when they start easy and get harder
function risingLevel(place, count) {
  const part = count ? place / count : place / 24;       // without an end: hard from question 17 on
  return part < 1 / 3 ? 1 : part < 2 / 3 ? 2 : 3;
}

// Takes one question that is not in `taken` yet: the one you did not have for the longest time. When others get the same
// questions, in the daily game or online, that does not count.
function takeQuestion(mode, level, place, taken, dice) {
  const { difficulty, theme, players } = MODES[mode].levels[level], isShared = dice !== Math.random;
  const count = countOf({ mode, level }), recent = isShared ? [] : load(RECENT_KEY) ?? [];
  // With friends, everybody gets a question of the same level in one round
  const rising = risingLevel(players ? Math.floor(place / players) : place, players ? count / players : count);
  const wanted = difficulty ?? (MODES[mode].daily ? Math.min(rising, 2) : rising);         // the daily game has no hard questions
  const free = allQuestions().filter(question => !taken.includes(question.id) && (!theme || question.theme === theme));
  const fitting = free.filter(question => question.level === wanted);
  // Two of the same theme after each other is dull, unless you asked for it
  const last = taken.at(-1)?.replace(/\d+/, '');
  const cost = ({ id, theme: own }) => recent.lastIndexOf(id) + (!theme && own === last ? 1000 : 0);
  const id = shuffle(fitting.length ? fitting : free, dice).reduce((best, question) => (cost(question) < cost(best) ? question : best)).id;
  if (!isShared) save(RECENT_KEY, [...recent.filter(old => old !== id), id]);
  return id;
}

// order: which answer stands on which place. picked: the place you chose, null as long as you did not.
// gone: the places that a hint took away. claim: which answer you see in Right or wrong; 0 is the right one.
function makeQuestion(mode, level, place, taken, dice) {
  const id = takeQuestion(mode, level, place, taken, dice);
  const question = { id, order: shuffle([0, 1, 2, 3], dice), picked: null, gone: [] };
  if (MODES[mode].claims) question.claim = dice() < .5 ? 0 : 1 + Math.floor(dice() * 3);
  return question;
}

// The daily questions are the same in every language, so a family can compare. That is why it has its own dice.
function makeGame(mode, level, dice) {
  if (MODES[mode].daily) dice = makeDice(seedFrom(`${STORAGE_NAME}.${today()}`));
  const asked = [];
  for (let i = 0; i < (countOf({ mode, level }) ?? 1); i++) {
    asked.push(makeQuestion(mode, level, i, asked.map(({ id }) => id), dice));
  }
  return { asked, at: 0, ...(MODES[mode].friends ? {} : { score: 0 }) };
}

const isWhole = saved => Array.isArray(saved.asked) && saved.at < saved.asked.length &&
  saved.asked.every(({ id, order }) => Array.isArray(order) && questionOf(id, 'en'));

/* ---------- Questions about the game ---------- */

const askedNow = () => game.asked[game.at];

// The place of the right answer. In Right or wrong there are two places: 0 is "right" and 1 is "wrong".
const rightPlace = question => ('claim' in question ? Number(question.claim !== 0) : question.order.indexOf(0));
const isRight = question => question.picked === rightPlace(question);
const answered = () => game.asked.filter(({ picked }) => picked !== null);
const mistakes = () => answered().filter(question => !isRight(question)).length;

const playerNow = () => game.at % playersOf(game);
const scoresOfPlayers = () => Array.from({ length: playersOf(game) }, (_, player) =>
  game.asked.filter((question, i) => i % playersOf(game) === player && isRight(question)).length);

// Is there nothing to ask after this question?
function isLast() {
  const { lives, timed } = MODES[game.mode];
  if (game.at + 1 >= allQuestions().length) return true;
  return lives ? mistakes() >= lives : !timed && game.at + 1 === game.asked.length;
}

/* ---------- Moves ---------- */

// Returns true if the answer is right, and null if this place cannot be chosen.
function pickAnswer(place) {
  const question = askedNow();
  if (game.finished || question.picked !== null || question.gone.includes(place)) return null;
  question.picked = place;
  if (isRight(question) && 'score' in game) game.score++;
  saveGame();
  return isRight(question);
}

// Goes on after an answer: to the next question, or to the end.
function goOn() {
  if (game.finished || askedNow().picked === null) return;
  if (isLast()) return endGame(!MODES[game.mode].friends);
  if (game.at + 1 === game.asked.length) {
    game.asked.push(makeQuestion(game.mode, game.level, game.asked.length, game.asked.map(({ id }) => id), diceNow(game.asked.length)));
  }
  game.at++;
  saveGame();
}

const canHint = () => !game.finished && game.hints < HINTS && askedNow().picked === null && !askedNow().gone.length;

// Takes two wrong answers away
function takeHint() {
  const question = askedNow(), wrong = [0, 1, 2, 3].filter(place => place !== rightPlace(question));
  question.gone = shuffle(wrong, Math.random).slice(0, 2);
  game.hints++;
  saveGame();
}

/* ---------- Statistics ---------- */

const countAs = ({ mode, won, seconds, hints, score }) =>
  (MODES[mode].friends ? null : { won, seconds, help: hints > 0, score, questions: answered().length });

function makeStatistics() {
  const games = onlineTurns.otherGames();
  return {
    facts: games.length ? [
      [t('statRight'), sumOf(games, 'score')],
      [t('statPart'), percent(sumOf(games, 'score'), sumOf(games, 'questions'))],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [...modeTables({ columnsOf: () => ['played', 'bestScore', 'averageScore'], bestOf: bestTimeOf }), onlineTurns.table()]
  };
}

/* ---------- Online ----------
   What word-online.js has to know. A line is the place of the answer that a player chose, such as "2". */

const onlineWords = {
  game: 'trivia',
  play(text) {
    if (!/^[0-3]$/.test(text)) return false;
    if (askedNow().picked !== null) goOn();
    if ('claim' in askedNow() && Number(text) > 1) return false;
    return pickAnswer(Number(text)) !== null;
  },
  isDone: () => game.finished || (askedNow().picked !== null && isLast()),
  goOn,
  countDone: () => answered().length,
  pointsAfter: n => answered().slice(0, n).filter(isRight).length,
  howTo: () => t('onlineHow')
};
