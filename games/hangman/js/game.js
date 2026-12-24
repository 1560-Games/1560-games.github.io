/*
  Hangman, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules of the game. Saving, the clock and the best times are in word-game.js.
  This file never touches the page itself; after a change, the screen calls draw() to show the new situation.
*/

// Do not change this name after release: players would lose their saved games and statistics.
const STORAGE_NAME = 'hangman';

// balloons: how many wrong letters you can have. theme: do you see what kind of word it is?
const LEVELS = {
  easy:   { balloons: 9, theme: true },
  medium: { balloons: 7, theme: true },
  hard:   { balloons: 7, shortest: 6 },
  expert: { balloons: 5, shortest: 6 }
};
const MOST_BALLOONS = 9;     // the picture has room for this many

// See word-game.js for the usual parts. This game adds:
//   vowels:  you get the consonants, and look for the other letters
//   friend:  somebody else types the word
//   flight:  word after word, until the balloons are gone
const MODES = {
  daily:   { levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS },
  friend:  { about: 'aboutFriend', levels: { friend: { balloons: 8 } }, friend: true, noHints: true },
  vowels:  { about: 'aboutVowels', levels: { easy: { balloons: 3, theme: true, shortest: 5 }, hard: { balloons: 3, shortest: 7 } }, vowels: true, variant: true },
  flight:  { about: 'aboutFlight', levels: { flight: { balloons: 7, theme: true } }, flight: true, noHints: true, variant: true }
};

const VOWELS = 'AEIOUYÄÖÜ';

/* ---------- Making a game ---------- */

function pickWord(mode, level, dice, language) {
  const { theme, shortest = 4 } = MODES[mode].levels[level];
  const list = wordsOf(language).filter(({ plain }) => plain.length >= shortest);
  const [word] = takeWords(list, 1, mode, dice, language);
  return { word: word.word, plain: word.plain, theme: theme ? word.theme : null, guessed: '' };
}

// With a friend, `extra` has the word and perhaps a clue.
function makeGame(mode, level, dice, language, extra) {
  const { balloons } = MODES[mode].levels[level];
  if (MODES[mode].friend) return { word: extra.word, plain: plainWord(extra.word, language), clue: extra.clue, guessed: '', balloons };
  return { ...pickWord(mode, level, dice, language), balloons, ...(MODES[mode].flight ? { score: 0 } : {}) };
}

const isWhole = saved => typeof saved.plain === 'string' && typeof saved.guessed === 'string' && saved.balloons > 0;

// Can this be guessed? A friend may type more than one word, such as "ice cream" or "jack-in-the-box".
// Gives the key of a text that says what is wrong, or null.
function whyNotThisWord(word) {
  const letters = lettersOf(language), plain = plainWord(word, language);
  if ([...plain].some(sign => !letters.includes(sign) && !" -'’".includes(sign))) return 'onlyLetters';
  return new Set([...plain].filter(sign => letters.includes(sign))).size < 2 ? 'tooShort' : null;
}

/* ---------- Questions about the game ---------- */

// Letters that you see from the start: spaces and hyphens, and with Only vowels all consonants
const isGiven = sign => !lettersOf(game.language).includes(sign) || Boolean(MODES[game.mode].vowels && !VOWELS.includes(sign));
const isShown = sign => isGiven(sign) || game.guessed.includes(sign);
const wrongLetters = () => [...game.guessed].filter(letter => !game.plain.includes(letter));
const balloonsLeft = () => game.balloons - wrongLetters().length;
const isComplete = () => [...game.plain].every(isShown);

/* ---------- Moves ---------- */

// Returns 'right', 'wrong', or undefined if that letter cannot be played any more.
function guessLetter(letter) {
  if (game.finished || isShown(letter) || game.guessed.includes(letter)) return;
  game.guessed += letter;
  const { flight } = MODES[game.mode];
  if (isComplete()) {
    if (flight) { game.score++; saveGame(); } else endGame(true);
  } else if (!balloonsLeft()) endGame(false);
  else saveGame();
  return game.plain.includes(letter) ? 'right' : 'wrong';
}

// Long flight: the next word. The balloons that are left come along, and a word without mistakes gives one back.
function nextWord() {
  const balloons = Math.min(MOST_BALLOONS, balloonsLeft() + (wrongLetters().length ? 0 : 1));
  Object.assign(game, pickWord(game.mode, game.level, Math.random, game.language), { balloons });
  saveGame();
}

// Gives a letter that is still hidden
function giveLetter() {
  const hidden = [...new Set(game.plain)].filter(sign => !isShown(sign)), letter = pickFrom(hidden, Math.random);
  game.hints++;
  guessLetter(letter);
  return letter;
}

/* ---------- Statistics ---------- */

// A word from a friend does not count: the friend and you share this phone.
function countAs({ mode, won, seconds, hints, score }) {
  if (MODES[mode].friend) return null;
  if (MODES[mode].flight) return { score, seconds };
  return { won, seconds, help: hints > 0 || wrongLetters().length > 0 };
}

function makeStatistics() {
  const games = readStatistics(), words = games.filter(({ mode }) => !MODES[mode].flight);
  return {
    facts: games.length ? [
      [t('statWon'), percent(wonOf(words).length, words.length)],
      [t('statNoMistakes'), wonOf(words).filter(({ help }) => !help).length],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: mode => (MODES[mode].flight ? ['played', 'bestScore', 'averageScore'] : ['played', 'won', 'bestTime']),
      bestOf: bestTimeOf
    })
  };
}
