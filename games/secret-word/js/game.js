/*
  Secret word, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules of the game. Saving, the clock and the best times are in word-game.js.
  This file never touches the page itself; after a change, the screen calls draw() to show the new situation.
*/

// Do not change this name after release: players would lose their saved games and statistics.
const STORAGE_NAME = 'secretword';

// The words, filled by words-en.js and the other languages. Those files are made by tools/make-words.js.
const WORDS = {};

// The levels are how long the word is.
const LENGTHS = { letters4: 4, letters5: 5, letters6: 6 };

// See word-game.js for the usual parts. This game adds:
//   guesses:  how many guesses you get
//   words:    how many words you look for at the same time
//   strict:   every guess has to fit what you know
//   first:    you get the first letter
const MODES = {
  daily:   { about: 'aboutDaily', levels: { letters5: 5 }, daily: true, guesses: 7 },
  classic: { about: 'aboutClassic', levels: LENGTHS, guesses: 7 },
  first:   { about: 'aboutFirst', levels: LENGTHS, guesses: 6, first: true, variant: true },
  strict:  { about: 'aboutStrict', levels: LENGTHS, guesses: 7, strict: true, variant: true },
  two:     { about: 'aboutTwo', levels: LENGTHS, guesses: 9, words: 2, variant: true }
};

/* ---------- The words ---------- */

const answersOf = (language, length) =>
  WORDS[language].answers[length].split(' ').map(word => ({ word, plain: plainWord(word, language) }));

// The word of the day: one step further in the list every day. The list starts again after a year or more.
function answerOfTheDay(language, length) {
  const now = new Date(), list = answersOf(language, length);
  const day = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 11, 1)) / 86400000);
  return list[((day % list.length) + list.length) % list.length];   // also fine for a clock that is years behind
}

// Is this a word? The lists are unpacked the first time we need them: "ABOUTOVEUSE" is ABOUT, ABOVE and ABUSE.
const unpacked = {};
function isWord(word, language) {
  const length = word.length;
  unpacked[language + length] ??= new Set(WORDS[language].accepted[length].split(' ').flatMap(group =>
    group.slice(2).match(new RegExp(`.{${length - 2}}`, 'g')).map(rest => group.slice(0, 2) + rest)));
  return unpacked[language + length].has(word);
}

/* ---------- Making a game ---------- */

function makeGame(mode, level, dice, language) {
  const { daily, words = 1, first } = MODES[mode], length = LENGTHS[level], today = answerOfTheDay(language, length);
  // The word of the day is not used for Classic, or somebody could already know it
  const answers = daily ? [today]
    : takeWords(answersOf(language, length).filter(({ plain }) => plain !== today.plain), words, mode, dice, language);
  return {
    answers,                                      // { word: 'forêt', plain: 'FORET' }
    guesses: [],                                  // in capitals, oldest first
    given: first ? [{ word: 0, place: 0 }] : []   // letters that a hint gave away, or the first letter
  };
}

const isWhole = saved => [saved.answers, saved.guesses, saved.given].every(Array.isArray) && saved.answers.length > 0;

/* ---------- Questions about the game ---------- */

const lengthNow = () => game.answers[0].plain.length;
const guessesLeft = () => MODES[game.mode].guesses - game.guesses.length;
const isFound = ({ plain }) => game.guesses.includes(plain);

// How good is a guess? Gives for every letter:
//   'right'  this letter, on this place
//   'near'   the letter is in the word, but on another place
//   'no'     the letter is not in the word, or not this many times
function marksOf(guess, answer) {
  const marks = [...guess].map((letter, i) => (answer[i] === letter ? 'right' : 'no'));
  const left = [...answer].filter((_, i) => marks[i] !== 'right');      // letters that are still to be found
  [...guess].forEach((letter, i) => {
    const place = left.indexOf(letter);
    if (marks[i] === 'right' || place === -1) return;
    marks[i] = 'near';
    left.splice(place, 1);
  });
  return marks;
}

// What we know about a letter, for the colour of its key. With two words, only words that are not found yet count.
function markOfLetter(letter) {
  const open = game.answers.filter(answer => !isFound(answer));
  const marks = (open.length ? open : game.answers).flatMap(({ plain }) => game.guesses.flatMap(guess =>
    marksOf(guess, plain).filter((_, i) => guess[i] === letter)));
  return ['right', 'near', 'no'].find(mark => marks.includes(mark));
}

// Why a guess is not allowed: [key of a text, values], or null if it is fine
function whyNot(guess) {
  if (guess.length < lengthNow()) return ['tooShort', { n: lengthNow() }];
  if (game.guesses.includes(guess)) return ['already', {}];
  if (!isWord(guess, game.language)) return ['notAWord', { word: guess }];
  if (!MODES[game.mode].strict) return null;
  const [{ plain }] = game.answers;
  for (const earlier of game.guesses) {
    const marks = marksOf(earlier, plain);
    for (const [i, letter] of [...earlier].entries()) {
      if (marks[i] === 'right' && guess[i] !== letter) return ['strictPlace', { letter, n: i + 1 }];
    }
    // As many of a letter as we know there are
    for (const letter of new Set(earlier)) {
      const known = marks.filter((mark, i) => mark !== 'no' && earlier[i] === letter).length;
      if (guess.split(letter).length - 1 < known) return [known > 1 ? 'strictMore' : 'strictLetter', { letter, n: known }];
    }
  }
  return null;
}

/* ---------- Moves ---------- */

// Plays a guess that whyNot() has nothing against.
function playGuess(guess) {
  game.guesses.push(guess);
  if (game.answers.every(isFound)) endGame(true);
  else if (!guessesLeft()) endGame(false);
  else saveGame();
}

// Gives away a letter that you do not know yet. Returns { word, place, letter }, or null if you know all of them.
function giveLetter() {
  for (const [word, answer] of game.answers.entries()) {
    if (isFound(answer)) continue;
    const places = [...answer.plain].map((_, place) => place).filter(place =>
      !game.guesses.some(guess => guess[place] === answer.plain[place]) &&
      !game.given.some(given => given.word === word && given.place === place));
    if (!places.length) continue;
    const place = pickFrom(places, Math.random);
    game.given.push({ word, place });
    game.hints++;
    saveGame();
    return { word, place, letter: answer.plain[place] };
  }
  return null;
}

/* ---------- Statistics ---------- */

const countAs = ({ won, seconds, hints, guesses }) => ({ won, seconds, help: hints > 0, guesses: guesses.length });

COLUMNS.averageGuesses = { text: 'statGuesses', show: ({ games }) => averageOf(wonOf(games), 'guesses') };
COLUMNS.times = { text: 'statTimes', show: ({ games }) => games.length };

function makeStatistics() {
  const games = readStatistics();
  const tables = modeTables({ columnsOf: () => ['played', 'won', 'averageGuesses', 'bestTime'], bestOf: bestTimeOf });
  const daily = tables.pop();                       // the only mode with a single level
  daily.title = t('daily');
  daily.rows[0].name = t('letters5');
  // How often you needed 1 guess, 2 guesses and so on, in the modes with one word
  const single = wonOf(games).filter(({ mode }) => !MODES[mode].words);
  const amounts = {
    title: t('statInGuesses'), columns: ['times'],
    rows: Array.from({ length: 7 }, (_, i) => ({ name: t('inGuesses', { n: i + 1 }), games: single.filter(({ guesses }) => guesses === i + 1) }))
  };
  return { facts: puzzleFacts({ canLose: true }), tables: [daily, ...tables, amounts] };
}
