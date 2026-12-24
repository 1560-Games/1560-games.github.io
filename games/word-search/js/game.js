/*
  Word search, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules of the game. Saving, the clock and the best times are in word-game.js.
  This file never touches the page itself; after a change, the screen calls draw() to show the new situation.
*/

// Do not change this name after release: players would lose their saved games and best times.
const STORAGE_NAME = 'wordsearch';

const STRAIGHT = ['right', 'down'], SLANTED = [...STRAIGHT, 'downRight', 'upRight'], ALL = Object.keys(DIRECTIONS);

// How big the grid is, how many words are in it and which way they can go
const LEVELS = {
  easy:   { width: 8, height: 8, words: 7, directions: STRAIGHT, about: 'waysStraight' },
  medium: { width: 10, height: 10, words: 10, directions: SLANTED, about: 'waysSlanted' },
  hard:   { width: 11, height: 12, words: 13, directions: ALL, about: 'waysAll' },
  expert: { width: 12, height: 14, words: 16, directions: ALL, about: 'waysAll' }
};

// For the secret message the words fill the whole grid. So this needs many words, and a smaller grid.
const FULL_LEVELS = {
  easy:   { width: 7, height: 7, directions: STRAIGHT, about: 'waysStraight' },
  medium: { width: 8, height: 9, directions: SLANTED, about: 'waysSlanted' },
  hard:   { width: 9, height: 11, directions: ALL, about: 'waysAll' }
};

// See word-game.js for the usual parts. This game adds:
//   message:  the letters that are left over make one more word
//   noList:   you only see how long the words are
const MODES = {
  daily:   { levels: LEVELS, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS },
  message: { about: 'aboutMessage', levels: FULL_LEVELS, message: true, variant: true },
  noList:  { about: 'aboutNoList', levels: LEVELS, noList: true, variant: true }
};

/* ---------- Making a game ---------- */

function makeGame(mode, level, dice, language) {
  const size = MODES[mode].levels[level], theme = pickFrom(Object.keys(THEMES), dice);
  const list = wordsOf(language).filter(word => word.theme === theme);
  const { letters, words, message } = MODES[mode].message ? makeFullGrid(list, size, dice) : makeGrid(list, size, dice);
  const byName = words.map(({ word, plain }) => ({ word, plain })).sort((a, b) => a.plain.localeCompare(b.plain));
  return {
    theme, width: size.width, height: size.height, letters: letters.join(''),
    // In the list by the alphabet, or from short to long if you only see the lengths
    words: MODES[mode].noList ? byName.sort((a, b) => a.plain.length - b.plain.length) : byName,
    message: message?.word,
    found: []             // { word, cell, direction }: word is a number in the list. In the order you found them
  };
}

const isWhole = saved => typeof saved.letters === 'string' && saved.letters.length === saved.width * saved.height &&
  Array.isArray(saved.words) && Array.isArray(saved.found);

/* ---------- Questions about the game ---------- */

const isFound = number => game.found.some(({ word }) => word === number);
const placeOf = ({ word, cell, direction }) => cellsOf({ cell, direction, length: game.words[word].plain.length }, game.width, game.height);

// The cells from one cell to another in a straight line, or null if they are not in line
function lineBetween(from, to) {
  const { width, height } = game;
  const columns = to % width - from % width, rows = Math.floor(to / width) - Math.floor(from / width);
  if (columns && rows && Math.abs(columns) !== Math.abs(rows)) return null;
  const direction = Object.keys(DIRECTIONS).find(name =>
    DIRECTIONS[name][0] === Math.sign(columns) && DIRECTIONS[name][1] === Math.sign(rows)) ?? 'right';
  return cellsOf({ cell: from, direction, length: Math.max(Math.abs(columns), Math.abs(rows)) + 1 }, width, height);
}

// The cells that are not in any word: they hold the secret message
function cellsLeft() {
  const used = new Set(game.found.flatMap(placeOf));
  return [...game.letters].map((_, cell) => cell).filter(cell => !used.has(cell));
}

/* ---------- Moves ---------- */

// Marks a line of cells, if it is a word from the list. It may be marked from either end.
// Returns the number of the word, or -1.
function markLine(cells) {
  for (const line of [cells, [...cells].reverse()]) {
    const text = line.map(cell => game.letters[cell]).join('');
    const word = game.words.findIndex(({ plain }, i) => plain === text && !isFound(i));
    if (word !== -1) { markWord(word); return word; }
  }
  return -1;
}

function markWord(word) {
  const [{ cell, direction }] = findWord([...game.letters], game.words[word].plain, game.width, game.height);
  game.found.push({ word, cell, direction });
  if (game.found.length === game.words.length) endGame(true);
  else saveGame();
}

// The next word that is not found yet, and the cell where it starts
function findHint() {
  const word = game.words.findIndex((_, i) => !isFound(i));
  const [{ cell }] = findWord([...game.letters], game.words[word].plain, game.width, game.height);
  game.hints++;
  saveGame();
  return { word, cell };
}

/* ---------- Statistics ---------- */

const countAs = ({ won, seconds, hints, words }) => ({ won, seconds, help: hints > 0, words: words.length });

function makeStatistics() {
  const games = readStatistics(), facts = puzzleFacts();
  if (facts.length) facts[1] = [t('statWords'), sumOf(games, 'words')];
  return { facts, tables: modeTables({ columnsOf: () => ['solved', 'bestTime', 'averageTime'], bestOf: bestTimeOf }).filter(({ rows }) => rows.length) };
}
