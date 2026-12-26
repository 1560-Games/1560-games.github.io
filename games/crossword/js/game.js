/*
  Crossword, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules of the game. Making the crossword is in generator.js, the words are in clues.js. Saving, the
  clock and the best times are in word-game.js.
  This file never touches the page itself; after a change, the screen calls draw() to show the new situation.
*/

// Do not change this name after release: players would lose their saved games and best times.
const STORAGE_NAME = 'crossword';

/* ---------- The ways to play ---------- */

// across, down: the largest size of the crossword. words: how many words it has at most.
// known: which part of the words is of the easy kind in clues.js
const LEVELS = {
  easy:   { across: 8, down: 8, words: 9, known: 1 },
  medium: { across: 9, down: 9, words: 12, known: .6 },
  hard:   { across: 11, down: 11, words: 17, known: .3 },
  expert: { across: 13, down: 13, words: 24, known: .2 }
};
const { easy, medium, hard } = LEVELS;
const CLUE_LANGUAGES = ['en', 'nl', 'fr', 'de'];

// See word-game.js for the usual parts. This game adds:
//   translate: the clue is the same word in another language; the level is that language
//   code:      every letter has a number. Only some words have a clue
//   fit:       there are no clues, but you get the words and find out where they go
const MODES = {
  daily:     { levels: LEVELS, daily: true },
  classic:   { about: 'aboutClassic', levels: LEVELS },
  translate: {
    about: 'aboutTranslate', translate: true, variant: true,
    // Every language except the one you play in
    get levels() { return Object.fromEntries(CLUE_LANGUAGES.filter(code => code !== language).map(code => [code, { ...medium, from: code }])); }
  },
  code:      { about: 'aboutCode', levels: { easy, medium, hard }, code: true, variant: true },
  fit:       { about: 'aboutFit', levels: LEVELS, fit: true, variant: true }
};

/* ---------- The words ---------- */

// All words of a language: { word: 'café', plain: 'CAFE', clue, isEasy }. With `from`, the clue is the word in that
// language, and words that are the same in both are left out: that would be too easy.
function wordsWithClues(language, from) {
  const at = code => 1 + CLUE_LANGUAGES.indexOf(code) * 2;
  return CLUES.trim().split('\n').map(line => line.split('|')).flatMap(parts => {
    const word = parts[at(language)], clue = from ? parts[at(from)] : parts[at(language) + 1];
    if (word === '-' || clue === '-') return [];
    const plain = plainWord(word, language);
    if (from && plainWord(clue, from) === plain) return [];
    return [{ word, plain, clue, isEasy: parts[0] === '1' }];
  });
}

// Chooses the words that may be used: a few times more than needed, so that they can be fitted together well.
// Outside the Daily puzzle, words you had not long ago come last.
function chooseWords(mode, level, dice, language) {
  const { words: most, across, known, from } = MODES[mode].levels[level];
  const all = wordsWithClues(language, from).filter(({ plain }) => plain.length <= across), key = `${STORAGE_NAME}.recent.${language}`;
  const recent = MODES[mode].daily ? [] : load(key) ?? [], mixed = shuffle(all, dice);
  const oldFirst = mixed.map(entry => [recent.lastIndexOf(entry.plain), entry]).sort((a, b) => a[0] - b[0]).map(([, entry]) => entry);
  const wanted = most * 7, simple = oldFirst.filter(({ isEasy }) => isEasy).slice(0, Math.ceil(wanted * known));
  return [...simple, ...oldFirst.filter(({ isEasy }) => !isEasy).slice(0, wanted - simple.length)];
}

function rememberWords(mode, places, language) {
  if (MODES[mode].daily) return;
  const key = `${STORAGE_NAME}.recent.${language}`;
  save(key, [...load(key) ?? [], ...places.map(({ word }) => word)].slice(-160));
}

/* ---------- Making a game ----------
   A word in the crossword is { word, x, y, down, clue }: where its first letter is, and if it goes down.
   A square is written as "x,y", counted from the top left. */

const cellsOf = ({ word, x, y, down }) => [...word].map((letter, i) => ({ letter, x: x + (down ? 0 : i), y: y + (down ? i : 0) }));
const cellKey = ({ x, y }) => `${x},${y}`;
const solutionOf = places => Object.fromEntries(places.flatMap(place => cellsOf(place).map(cell => [cellKey(cell), cell.letter])));

// In the variant with numbers, clues go to the words that together have as many different letters as possible.
// Letters that no clue helps you to are given. So you never have to guess.
function hideClues(places, most) {
  const missing = new Set(places.flatMap(({ word }) => [...word])), kept = new Set();
  const gain = ({ word }) => new Set([...word].filter(letter => missing.has(letter))).size;
  while (kept.size < most && missing.size) {
    const best = places.filter(place => !kept.has(place)).reduce((a, b) => (gain(b) > gain(a) ? b : a));
    if (!gain(best)) break;
    kept.add(best);
    for (const letter of best.word) missing.delete(letter);
  }
  for (const place of places) if (!kept.has(place)) delete place.clue;
  return [...missing];
}

function makeGame(mode, level, dice, language) {
  const { code, fit } = MODES[mode], rules = MODES[mode].levels[level];
  const places = makeCrossword(chooseWords(mode, level, dice, language), rules, dice);
  rememberWords(mode, places, language);
  // letters: what you filled in, by square. fixed: squares that you got from the game, those do not change any more
  const made = { places, letters: {}, fixed: [] };
  if (code) {
    const solution = solutionOf(places), given = hideClues(places, Math.ceil(places.length * .45));
    made.code = shuffle([...new Set(Object.values(solution))], dice).join('');        // the first letter is number 1
    for (const [key, letter] of Object.entries(solution)) {
      if (given.includes(letter)) { made.letters[key] = letter; made.fixed.push(key); }
    }
  }
  if (fit) {
    // put: the word that lies on every place, as a number in `bank`, or null. The longest word is there already
    made.bank = places.map(({ word }) => word).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
    made.put = places.map(() => null);
    const longest = places.reduce((best, { word }, i) => (word.length > places[best].word.length ? i : best), 0);
    made.put[longest] = made.bank.indexOf(places[longest].word);
    made.start = longest;
  }
  return made;
}

const isWhole = saved => Array.isArray(saved.places) && saved.places.length > 0 && Array.isArray(saved.fixed) && saved.letters !== null &&
  typeof saved.letters === 'object' && (!MODES[saved.mode].fit || (Array.isArray(saved.put) && Array.isArray(saved.bank))) &&
  (!MODES[saved.mode].code || typeof saved.code === 'string');

/* ---------- Questions about the game ---------- */

const solution = () => solutionOf(game.places);

// The numbers in the corners: every square where a word starts gets the next one. { "x,y": 3 }
function numbersOf(places) {
  const starts = [...new Map(places.map(place => [cellKey(place), place])).values()].sort((a, b) => a.y - b.y || a.x - b.x);
  return Object.fromEntries(starts.map((place, i) => [cellKey(place), i + 1]));
}

// Which places go through a square: [across, down] as numbers in game.places, or -1
const placesAt = key => [false, true].map(down => game.places.findIndex(place => place.down === down && cellsOf(place).some(cell => cellKey(cell) === key)));

// What you see in the squares. In the variant with loose words, those words fill them.
function lettersNow({ places, letters, put, bank } = game) {
  if (!put) return letters;
  return Object.assign({}, ...put.map((word, i) => (word === null ? {} : solutionOf([{ ...places[i], word: bank[word] }]))));
}

function filledWords(saved = game) {
  if (saved.put) return saved.put.filter(word => word !== null).length;
  return saved.places.filter(place => cellsOf(place).every(cell => saved.letters[cellKey(cell)])).length;
}

const wrongCells = () => Object.entries(solution()).filter(([key, letter]) => game.letters[key] && game.letters[key] !== letter).map(([key]) => key);

/* ---------- Moves with letters ---------- */

// All squares that change along with this one: with numbers, those with the same number
function sameCells(key) {
  if (!game.code) return [key];
  const right = solution();
  return Object.keys(right).filter(other => right[other] === right[key]);
}

const numberOf = key => game.code.indexOf(solution()[key]) + 1;

// Puts a letter in a square, or takes it away with null. Returns 'fixed' if the square cannot change, 'full' if the
// crossword is full but not right, and 'solved' if it is.
function setLetter(key, letter) {
  if (game.fixed.includes(key)) return 'fixed';
  if (game.code && letter) {
    // A letter has one number only, so it goes away on another number
    if (game.fixed.some(other => game.letters[other] === letter)) return 'taken';
    for (const other of Object.keys(game.letters)) if (game.letters[other] === letter) delete game.letters[other];
  }
  for (const other of sameCells(key)) {
    if (letter) game.letters[other] = letter;
    else delete game.letters[other];
  }
  return checkEnd();
}

function checkEnd() {
  const right = solution(), keys = Object.keys(right), isFull = keys.every(key => game.letters[key]);
  if (isFull && keys.every(key => game.letters[key] === right[key])) {
    endGame(true);
    return 'solved';
  }
  saveGame();
  return isFull ? 'full' : 'ok';
}

// Shows the right letter in this square, or else in the first square of the word that is not right yet, or anywhere.
// Returns the square.
function giveLetter(key, place) {
  const right = solution(), isOpen = other => game.letters[other] !== right[other];
  const chosen = [key, ...cellsOf(place).map(cellKey), ...Object.keys(right)].find(isOpen);
  const letter = right[chosen], cells = sameCells(chosen);
  for (const other of Object.keys(game.letters)) if (game.code && game.letters[other] === letter) delete game.letters[other];
  for (const other of cells) game.letters[other] = letter;
  game.fixed.push(...cells);
  game.hints++;
  checkEnd();
  return chosen;
}

/* ---------- Moves with whole words ---------- */

// Does this word fit in length and with the words that cross this place?
function wordFits(place, word) {
  const text = game.bank[word];
  if (text.length !== game.places[place].word.length) return false;
  const put = game.put.map((other, i) => (i === place || other === word ? null : other)), there = lettersNow({ ...game, put });
  return cellsOf({ ...game.places[place], word: text }).every(cell => (there[cellKey(cell)] ?? cell.letter) === cell.letter);
}

// Lays a word on a place. It leaves its old place. Returns false if it does not fit.
function putWord(place, word) {
  if (place === game.start || word === game.put[game.start] || !wordFits(place, word)) return false;
  game.put = game.put.map(other => (other === word ? null : other));
  game.put[place] = word;
  if (game.put.every(other => other !== null)) endGame(true);
  else saveGame();
  return true;
}

function takeWord(place) {
  if (place === game.start) return;
  game.put[place] = null;
  saveGame();
}

// Lays the right word on this place, or on the first one that is not right yet. Words in its way go back to the list.
function giveWord(place) {
  const isOpen = i => game.put[i] === null || game.bank[game.put[i]] !== game.places[i].word;
  const chosen = [place, ...game.places.keys()].find(isOpen), word = game.bank.indexOf(game.places[chosen].word);
  const own = cellsOf(game.places[chosen]).map(cell => [cellKey(cell), cell.letter]);
  game.put = game.put.map((other, i) => {
    if (other === null || i === chosen || other === word) return null;
    const there = solutionOf([{ ...game.places[i], word: game.bank[other] }]);
    return own.every(([key, letter]) => (there[key] ?? letter) === letter) ? other : null;
  });
  game.hints++;
  putWord(chosen, word);
  return chosen;
}

/* ---------- Statistics ---------- */

const countAs = ({ won, seconds, hints, places }) => ({ won, seconds, help: hints > 0, words: places.length });

function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statWords'), sumOf(games, 'words')],
      [t('statNoHints'), wonOf(games).filter(played => !played.help).length],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: () => ['solved', 'bestTime', 'averageTime'],
      bestOf: bestTimeOf,
      // Every language here, also the one you play in now
      levelsOf: mode => (MODES[mode].translate ? Object.fromEntries(CLUE_LANGUAGES.map(code => [code, {}])) : MODES[mode].levels)
    })
  };
}
