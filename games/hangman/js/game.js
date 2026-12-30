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
//   online:  two friends can also play this online, with this many words. See onlineWords below
const MODES = {
  daily:   { levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS, online: 3 },
  friend:  { about: 'aboutFriend', levels: { friend: { balloons: 8 } }, friend: true, noHints: true, online: 1 },
  vowels:  { about: 'aboutVowels', levels: { easy: { balloons: 3, theme: true, shortest: 5 }, hard: { balloons: 3, shortest: 7 } }, vowels: true, variant: true, online: 5 },
  flight:  { about: 'aboutFlight', levels: { flight: { balloons: 7, theme: true } }, flight: true, noHints: true, variant: true, online: Infinity }
};

const VOWELS = 'AEIOUYÄÖÜ';

/* ---------- Making a game ---------- */

function pickWord(mode, level, dice, language, had = []) {
  const { theme, shortest = 4 } = MODES[mode].levels[level];
  const list = wordsOf(language).filter(({ plain }) => plain.length >= shortest && !had.includes(plain));
  const [word] = takeWords(list, 1, mode, dice, language);
  return { word: word.word, plain: word.plain, theme: theme ? word.theme : null, guessed: '' };
}

// With a friend, `extra` has the word and perhaps a clue. Online there are more words after each other. Then a game also has:
//   at, past   how many words you had before this one, and those words: [{ plain, points }]
//   given      online with a friend: the word that you thought of. Your own word is null until the friend has sent it
function makeGame(mode, level, dice, language, extra) {
  const { balloons } = MODES[mode].levels[level], online = extra.isOnline ? { at: 0, past: [] } : {};
  if (online.past && MODES[mode].friend) return { word: null, plain: null, clue: '', guessed: '', balloons, given: null, ...online };
  if (MODES[mode].friend) return { word: extra.word, plain: plainWord(extra.word, language), clue: extra.clue, guessed: '', balloons };
  return { ...pickWord(mode, level, dice, language), balloons, ...(MODES[mode].flight ? { score: 0 } : {}), ...online };
}

const isWhole = saved => typeof saved.plain === 'string' && typeof saved.guessed === 'string' && saved.balloons > 0;

// Can this be guessed? A friend may type more than one word, such as "ice cream" or "jack-in-the-box".
// Gives the key of a text that says what is wrong, or null.
function whyNotThisWord(word, language) {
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
const isWordOver = () => isComplete() || !balloonsLeft();
// Does another word come after this one?
const hasNextWord = () => (MODES[game.mode].flight ? isComplete() : Boolean(game.past) && game.at + 1 < MODES[game.mode].online);

/* ---------- Moves ---------- */

// Returns 'right', 'wrong', or undefined if that letter cannot be played any more.
function guessLetter(letter) {
  if (game.finished || isShown(letter) || game.guessed.includes(letter)) return;
  game.guessed += letter;
  if (isComplete() && MODES[game.mode].flight) game.score++;
  if (isWordOver() && !hasNextWord()) endGame(isComplete()); else saveGame();
  return game.plain.includes(letter) ? 'right' : 'wrong';
}

// The next word. In Long flight the balloons that are left come along, and a word without mistakes gives one back.
function nextWord() {
  const { mode, level, past } = game;
  const balloons = MODES[mode].flight ? Math.min(MOST_BALLOONS, balloonsLeft() + (wrongLetters().length ? 0 : 1)) : MODES[mode].levels[level].balloons;
  if (past) {
    past.push({ plain: game.plain, points: pointsNow() });
    game.at++;
  }
  Object.assign(game, pickWord(mode, level, diceNow(game.at), game.language, past?.map(({ plain }) => plain)), { balloons });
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
  const games = onlineTurns.otherGames(), words = games.filter(({ mode }) => !MODES[mode].flight);
  return {
    facts: games.length ? [
      [t('statWon'), percent(wonOf(words).length, words.length)],
      [t('statNoMistakes'), wonOf(words).filter(({ help }) => !help).length],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [...modeTables({
      columnsOf: mode => (MODES[mode].flight ? ['played', 'bestScore', 'averageScore'] : ['played', 'won', 'bestTime']),
      bestOf: bestTimeOf
    }), onlineTurns.table()]
  };
}

/* ---------- Online ----------
   What word-online.js has to know. A line is a letter, or a word that a player thought of for the friend:
     word {"language":"en","word":"ice cream","clue":"cold"} */

// What the word on the screen is worth: a point for every balloon that is left, and in Long flight a point for every word
const pointsNow = () => (!game.plain || !isComplete() ? 0 : MODES[game.mode].flight ? 1 : balloonsLeft());

const LONGEST_WORD = 24, LONGEST_CLUE = 40;

// The word in such a line, or null when it cannot be guessed
function readWordLine(text) {
  let sent;
  try { sent = JSON.parse(text.slice('word '.length)); } catch { return null; }
  const { language, word, clue } = sent ?? {};
  if (!Object.hasOwn(LANGUAGES, language ?? '') || typeof word !== 'string' || typeof clue !== 'string') return null;
  if (word.length > LONGEST_WORD || clue.length > LONGEST_CLUE || whyNotThisWord(word, language)) return null;
  return { language, word, clue, plain: plainWord(word, language) };
}

const onlineWords = {
  game: 'hangman',
  hasLanguage: true,
  play(text) {
    if (!game.plain || !lettersOf(game.language).includes(text)) return false;
    if (isWordOver() && hasNextWord()) nextWord();
    return Boolean(guessLetter(text));
  },
  // The word of one player is for the game of the other
  hear(games, seat, text) {
    if (!text.startsWith('word ')) return false;
    const sent = MODES[games[seat].mode].friend && !games[seat].given && readWordLine(text);
    if (sent) {
      games[seat].given = sent.word;
      Object.assign(games[1 - seat], sent);
    }
    return true;
  },
  wakes: text => text.startsWith('word '),
  canAct: () => !onlineWords.isDone() && (Boolean(game.plain) || !game.given),
  isDone: () => Boolean(game.plain) && isWordOver() && !hasNextWord() && game.given !== null,
  goOn: nextWord,
  countDone: () => game.at + Number(Boolean(game.plain) && isWordOver()),
  pointsAfter: n => [...game.past.map(({ points }) => points), pointsNow()].slice(0, n).reduce((sum, points) => sum + points, 0),
  howTo: ({ mode, language }) => (MODES[mode].friend ? t('onlineHowFriend') : `${t(MODES[mode].flight ? 'onlineHowFlight' : 'onlineHow', { n: MODES[mode].online })} ${t('onlineWordsIn', { name: LANGUAGES[language] })}`)
};
