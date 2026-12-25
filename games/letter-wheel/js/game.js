/*
  Letter wheel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules of the game. Saving, the clock and the best times are in word-game.js.
  This file never touches the page itself; after a change, the screen calls draw() to show the new situation.
*/

// Do not change this name after release: players would lose their saved games and best times.
const STORAGE_NAME = 'letterwheel';

// The wheels and the words, filled by wheels-en.js and the other languages. Those are made by tools/make-wheels.js.
const WHEELS = {};

// letters: how many there are on the wheel. words: how many words the puzzle has at most.
const LEVELS = {
  easy:   { letters: 5, words: 6 },
  medium: { letters: 6, words: 9 },
  hard:   { letters: 7, words: 12 },
  expert: { letters: 8, words: 15 }
};
const { easy, medium, hard, expert } = LEVELS;

// See word-game.js for the usual parts. This game adds:
//   middle:  one letter stands in the middle of the wheel and is in every word. There is no crossword, but a list
//   mist:    you do not see the crossword before you find a word
const MODES = {
  daily:   { levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS },
  middle:  { about: 'aboutMiddle', levels: { medium, hard, expert }, middle: true, variant: true },
  mist:    { about: 'aboutMist', levels: LEVELS, mist: true, variant: true },
  timed:   { about: 'aboutTimed', levels: { easy, medium, hard }, timed: 180, variant: true }
};

/* ---------- Words ---------- */

// "ABOUT,OVE,USE" is short for ABOUT, ABOVE and ABUSE, see tools/make-wheels.js. Unpacking is only needed once.
const unpack = text => text.split(' ').flatMap(group => group.slice(2).split(',').map(end => group.slice(0, 2) + end));
const unpacked = {};
function listOf(language, name) {
  return unpacked[language + name] ??= unpack(WHEELS[language][name]);
}

// Can you spell the word with these letters? Every letter counts once.
function fits(word, letters) {
  const left = [...letters];
  return [...word].every(letter => {
    const place = left.indexOf(letter);
    if (place !== -1) left.splice(place, 1);
    return place !== -1;
  });
}

const knownWords = (letters, language) => listOf(language, 'words').filter(word => fits(word, letters));

// Is it a word at all? Then it counts as an extra word, if it is not in the puzzle.
const isWord = (word, language) => listOf(language, 'words').includes(word) || listOf(language, 'also').includes(word);

/* ---------- Making the crossword ----------
   A word in the crossword is { word, x, y, down }: where its first letter is, and if it goes down.
   The first word goes in the middle. Every next one has to cross a word that is there. We do that many times in
   another order, and keep the best one: most words first, then the smallest crossword. */

const MOST_ACROSS = 10, MOST_DOWN = 10;      // so that the squares stay large enough on a phone
const TRIES = 60;

const cellsOf = ({ word, x, y, down }) => [...word].map((letter, i) => ({ letter, x: x + (down ? 0 : i), y: y + (down ? i : 0) }));
const cellKey = ({ x, y }) => `${x},${y}`;

// How many words does it cross on this place? 0 means that it cannot go there.
function crossings(place, letters) {
  const { word, x, y, down } = place, along = down ? [0, 1] : [1, 0], aside = down ? [1, 0] : [0, 1];
  const at = (px, py) => letters.get(`${px},${py}`);
  // The squares just before and after the word have to be empty
  if (at(x - along[0], y - along[1]) || at(x + along[0] * word.length, y + along[1] * word.length)) return 0;
  let crossed = 0, before = false;
  for (const { letter, x: px, y: py } of cellsOf(place)) {
    const there = at(px, py);
    // Two letters in a row that are there already: it would lie on top of a word, such as MIST on MIS
    if (there && (there !== letter || before)) return 0;
    before = Boolean(there);
    if (there) crossed++;
    // A new letter next to another word would make a word that nobody meant
    else if (at(px + aside[0], py + aside[1]) || at(px - aside[0], py - aside[1])) return 0;
  }
  return crossed === word.length ? 0 : crossed;
}

function sizeOf(places) {
  const ends = places.map(({ word, x, y, down }) => ({ x: x + (down ? 0 : word.length - 1), y: y + (down ? word.length - 1 : 0) }));
  const left = Math.min(...places.map(({ x }) => x)), top = Math.min(...places.map(({ y }) => y));
  return { left, top, width: Math.max(...ends.map(({ x }) => x)) - left + 1, height: Math.max(...ends.map(({ y }) => y)) - top + 1 };
}

function tryCrossword(words, most, dice) {
  const places = [], letters = new Map();
  const put = place => {
    places.push(place);
    for (const cell of cellsOf(place)) letters.set(cellKey(cell), cell.letter);
  };
  put({ word: words[0], x: 0, y: 0, down: words[0].length > MOST_ACROSS });
  for (const word of words.slice(1)) {
    if (places.length === most) break;
    const options = [];
    for (const old of places) {
      for (const [i, letter] of [...old.word].entries()) {
        for (const [j, other] of [...word].entries()) {
          if (letter !== other) continue;
          const place = { word, down: !old.down, x: old.x + (old.down ? -j : i), y: old.y + (old.down ? i : -j) };
          const crossed = crossings(place, letters);
          if (!crossed) continue;
          const { width, height } = sizeOf([...places, place]);
          if (width <= MOST_ACROSS && height <= MOST_DOWN) options.push({ place, cost: width * height - crossed * 8 + dice() * 6 });
        }
      }
    }
    if (options.length) put(options.reduce((best, option) => (option.cost < best.cost ? option : best)).place);
  }
  return places;
}

function makeCrossword(words, most, dice) {
  let best, bestCost = Infinity;
  for (let i = 0; i < TRIES; i++) {
    // The longest words come early, because they are hard to fit in later. The dice change the order a little.
    const order = words.map(word => ({ word, turn: word.length + dice() * 4 })).sort((a, b) => b.turn - a.turn).map(({ word }) => word);
    const places = tryCrossword(order, most, dice), { width, height } = sizeOf(places);
    const cost = width * height + Math.abs(width - height) * 3 - places.length * 1000;
    if (cost < bestCost) [best, bestCost] = [places, cost];
  }
  const { left, top } = sizeOf(best);
  return best.map(({ word, x, y, down }) => ({ word, x: x - left, y: y - top, down }))
    .sort((a, b) => a.y - b.y || a.x - b.x || a.down - b.down);
}

/* ---------- Making a game ---------- */

const MIDDLE_WORDS = [7, 16];     // the variant with a letter in the middle has this many words

// Takes a wheel. Outside the Daily puzzle, wheels you had not long ago wait until later.
function takeWheel(mode, level, dice, language) {
  const all = WHEELS[language].wheels[MODES[mode].levels[level].letters].split(' ').map(word => ({ plain: word }));
  return takeWords(all, 1, mode, dice, language)[0].plain;
}

// The letter for the middle that gives the best number of words, with the words. Null if there is none.
function chooseMiddle(letters, words, dice) {
  const options = [...new Set(letters)].map(middle => ({ middle, words: words.filter(word => word.includes(middle)) }))
    .filter(option => option.words.length >= MIDDLE_WORDS[0] && option.words.length <= MIDDLE_WORDS[1]);
  return options.length ? pickFrom(options, dice) : null;
}

function makeGame(mode, level, dice, language) {
  const { middle: hasMiddle, timed } = MODES[mode], { words: most } = MODES[mode].levels[level];
  let wheel, chosen;
  do {
    wheel = takeWheel(mode, level, dice, language);
    chosen = hasMiddle ? chooseMiddle(wheel, knownWords(wheel, language), dice) : null;
  } while (hasMiddle && !chosen);

  // letters: the wheel, clockwise from the top. In the variant with a middle letter, that letter is the last one.
  let letters;
  const loose = hasMiddle ? wheel.replace(chosen.middle, '') : wheel;
  do letters = shuffle([...loose], dice).join('') + (chosen?.middle ?? ''); while (letters.includes(wheel));

  // places: the words to find. found: which of them you have, by number. open: squares that a hint showed.
  // extra: words that are right but not in the puzzle
  const words = hasMiddle ? chosen.words.sort((a, b) => a.length - b.length || (a < b ? -1 : 1)) : knownWords(wheel, language);
  const places = timed ? [] : hasMiddle ? words.map((word, y) => ({ word, x: 0, y: y * 2, down: false })) : makeCrossword(words, most, dice);
  return { letters, places, found: [], open: [], extra: [], ...(timed ? { score: 0, words: 0 } : {}) };
}

const isWhole = saved => typeof saved.letters === 'string' && [saved.places, saved.found, saved.open, saved.extra].every(Array.isArray);

/* ---------- Questions about the game ---------- */

// All squares of the words you found and of the hints, as a set of "x,y"
const openCells = () => new Set([...game.found.flatMap(i => cellsOf(game.places[i]).map(cellKey)), ...game.open]);

const middleLetter = () => (MODES[game.mode].middle ? game.letters.at(-1) : null);

/* ---------- Moves ---------- */

const WORDS_PER_WHEEL = 5;        // against the clock you get other letters after this many words

// A long word is worth more: 1 point for 3 letters, 2 for 4 letters...
const pointsFor = word => word.length - 2;

// Words of which every square is open are found too, because a crossword can fill them in for you.
function openFullWords() {
  const open = openCells();
  game.places.forEach((place, i) => {
    if (!game.found.includes(i) && cellsOf(place).every(cell => open.has(cellKey(cell)))) game.found.push(i);
  });
  if (game.found.length === game.places.length) endGame(true);
  else saveGame();
}

// Plays a word. Returns the key of what happened:
//   found    it is in the puzzle          extra    a word, but not in the puzzle
//   again    you had it already           short    fewer than three letters
//   noMiddle without the middle letter    noWord   not in the lists
function playWord(word) {
  const { timed } = MODES[game.mode], number = game.places.findIndex(place => place.word === word), middle = middleLetter();
  if (word.length < 3) return 'short';
  if (game.found.includes(number) || game.extra.includes(word)) return 'again';
  if (middle && !word.includes(middle)) return 'noMiddle';
  if (number !== -1) {
    game.found.push(number);
    openFullWords();
    return 'found';
  }
  if (!fits(word, game.letters) || !isWord(word, game.language)) return 'noWord';
  game.extra.push(word);
  if (timed) {
    game.score += pointsFor(word);
    game.words++;
  }
  saveGame();
  return timed ? 'found' : 'extra';
}

// Shows one letter, in the word that has the most letters open: that brings it closest to a word.
// The words from left to right, so the first letter comes first.
function giveLetter() {
  const open = openCells(), leftIn = place => cellsOf(place).filter(cell => !open.has(cellKey(cell)));
  const place = game.places.filter((_, i) => !game.found.includes(i)).sort((a, b) => leftIn(a).length - leftIn(b).length)[0];
  const cell = leftIn(place)[0];
  game.hints++;
  game.open.push(cellKey(cell));
  openFullWords();
  return cell;
}

// Against the clock: other letters
function nextWheel() {
  const { letters } = makeGame(game.mode, game.level, Math.random, game.language);
  Object.assign(game, { letters, extra: [] });
  saveGame();
}

// Turns the letters around in another order. The middle letter stays where it is.
function mixLetters() {
  const middle = middleLetter() ?? '', loose = middle ? game.letters.slice(0, -1) : game.letters;
  let mixed;
  do mixed = shuffle([...loose], Math.random).join(''); while (mixed === loose);
  game.letters = mixed + middle;
  saveGame();
}

/* ---------- Statistics ---------- */

const countAs = ({ won, seconds, hints, score, words, found, extra }) =>
  (score === undefined ? { won, seconds, help: hints > 0, words: found.length, extra: extra.length } : { score, seconds, words });

function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statWords'), sumOf(games, 'words') + sumOf(games, 'extra')],
      [t('statNoHints'), wonOf(games).filter(({ mode, help }) => !MODES[mode].timed && !help).length],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: mode => (MODES[mode].timed ? ['played', 'bestScore', 'averageScore'] : ['solved', 'bestTime', 'averageTime']),
      bestOf: bestTimeOf
    }).filter(({ rows }) => rows.length)
  };
}
