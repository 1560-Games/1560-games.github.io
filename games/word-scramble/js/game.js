/*
  Word scramble, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the rules of the game. Saving, the clock and the best times are in word-game.js.
  This file never touches the page itself; after a change, the screen calls draw() to show the new situation.
*/

// Do not change this name after release: players would lose their saved games and best times.
const STORAGE_NAME = 'wordscramble';

// letters: the shortest and the longest word. theme: do you see what kind of word it is?
const LEVELS = {
  easy:   { letters: [3, 5], theme: true },
  medium: { letters: [5, 7], theme: true },
  hard:   { letters: [7, 9], theme: true },
  expert: { letters: [8, 12] }
};
const { easy, medium, hard } = LEVELS;

// See word-game.js for the usual parts. This game adds:
//   words:  how many words there are in one game
//   odd:    there is one letter too many
const MODES = {
  daily:   { levels: LEVELS, daily: true, words: 5 },
  classic: { about: 'aboutClassic', levels: LEVELS, words: 5 },
  odd:     { about: 'aboutOdd', levels: { easy, medium, hard }, words: 5, odd: true, variant: true },
  timed:   { about: 'aboutTimed', levels: { easy, medium, hard }, timed: 180, variant: true }
};

/* ---------- Making a game ---------- */

// Takes new words and mixes their letters. Short words come first.
function makeWords(count, mode, level, dice, language) {
  const { letters: [shortest, longest], theme } = MODES[mode].levels[level];
  const list = wordsOf(language).filter(({ plain }) => plain.length >= shortest && plain.length <= longest);
  return takeWords(list, count, mode, dice, language).sort((a, b) => a.plain.length - b.plain.length).map(({ word, plain, theme: kind }) => {
    const also = ANAGRAMS[language][plain]?.split(' ') ?? [];
    const odd = MODES[mode].odd ? pickFrom(lettersOf(language).filter(letter => !plain.includes(letter) && !'QXYÄÖÜ'.includes(letter)), dice) : '';
    let tiles;
    do tiles = shuffle([...plain, ...odd], dice).join(''); while ([plain, ...also].some(answer => tiles.includes(answer)));
    return { word, plain, also, tiles, theme: theme ? kind : null };
  });
}

function makeGame(mode, level, dice, language) {
  const { words, timed } = MODES[mode], list = makeWords(words ?? 1, mode, level, dice, language);
  // placed: for every open place the number of the tile that lies there, or null
  return { words: list, at: 0, placed: Array(list[0].plain.length).fill(null), ...(timed ? { score: 0 } : {}) };
}

const isWhole = saved => Array.isArray(saved.words) && Array.isArray(saved.placed) && saved.at < saved.words.length;

/* ---------- Questions about the game ---------- */

const wordNow = () => game.words[game.at];
const builtWord = () => game.placed.map(tile => (tile === null ? ' ' : wordNow().tiles[tile])).join('');
const isFull = () => !game.placed.includes(null);
const isRight = () => [wordNow().plain, ...wordNow().also].includes(builtWord());

/* ---------- Moves ---------- */

// Puts a tile on the first open place. Returns 'right' or 'wrong' if that was the last place.
function placeTile(tile) {
  const place = game.placed.indexOf(null);
  if (place === -1 || game.placed.includes(tile)) return;
  game.placed[place] = tile;
  return checkWord();
}

function checkWord() {
  if (!isFull()) return saveGame();
  if (!isRight()) { saveGame(); return 'wrong'; }
  if ('score' in game) game.score++;
  if (!MODES[game.mode].timed && game.at === game.words.length - 1) endGame(true);
  else saveGame();
  return 'right';
}

// Takes a tile back to the row
function takeBack(place) {
  game.placed[place] = null;
  saveGame();
}

function clearWord() {
  game.placed.fill(null);
  saveGame();
}

// Against the clock there is always another word. Otherwise we go to the next of the five.
function nextWord() {
  if (MODES[game.mode].timed) game.words = makeWords(1, game.mode, game.level, Math.random, game.language);
  else game.at++;
  game.placed = Array(wordNow().plain.length).fill(null);
  saveGame();
}

// Gives the tiles another order. The tiles that are placed move along.
function mixTiles() {
  const word = wordNow(), order = shuffle([...word.tiles].map((_, tile) => tile), Math.random);
  word.tiles = order.map(tile => word.tiles[tile]).join('');
  game.placed = game.placed.map(tile => (tile === null ? null : order.indexOf(tile)));
  saveGame();
}

// Puts the next right letter on its place, and takes away what was wrong. Returns the same as placeTile().
function giveLetter() {
  const { plain, tiles } = wordNow(), wrong = [...plain].findIndex((letter, i) => tiles[game.placed[i]] !== letter);
  game.hints++;
  // Tiles further on may be right as well, but then the word would be full of holes. So everything after it goes back.
  game.placed.fill(null, wrong);
  game.placed[wrong] = [...tiles].findIndex((letter, tile) => letter === plain[wrong] && !game.placed.includes(tile));
  return checkWord();
}

/* ---------- Statistics ---------- */

const countAs = ({ won, seconds, hints, score, words }) =>
  (score === undefined ? { won, seconds, help: hints > 0, words: words.length } : { score, seconds });

function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statWords'), sumOf(games, 'words') + sumOf(games, 'score')],
      [t('statNoHints'), wonOf(games).filter(({ mode, help }) => !MODES[mode].timed && !help).length],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: mode => (MODES[mode].timed ? ['played', 'bestScore', 'averageScore'] : ['solved', 'bestTime', 'averageTime']),
      bestOf: bestTimeOf
    }).filter(({ rows }) => rows.length)
  };
}
