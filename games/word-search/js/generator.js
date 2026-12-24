/*
  Word search, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: makes the grid. It is a list of letters, row after row.
  A place in the grid is { cell, direction, length }: where a word starts, and which way it goes.
*/

// The eight directions as [columns, rows] per step
const DIRECTIONS = {
  right: [1, 0], down: [0, 1], downRight: [1, 1], upRight: [1, -1],
  left: [-1, 0], up: [0, -1], upLeft: [-1, -1], downLeft: [-1, 1]
};

// All cells of a place, or null if it runs off the grid
function cellsOf({ cell, direction, length }, width, height) {
  const [stepX, stepY] = DIRECTIONS[direction], x = cell % width, y = Math.floor(cell / width);
  const endX = x + stepX * (length - 1), endY = y + stepY * (length - 1);
  if (endX < 0 || endX >= width || endY < 0 || endY >= height) return null;
  return Array.from({ length }, (_, i) => cell + i * (stepX + stepY * width));
}

// Everywhere a word stands in the grid, in any of the eight directions
function findWord(letters, word, width, height) {
  const places = [];
  letters.forEach((letter, cell) => {
    if (letter !== word[0]) return;
    for (const direction of Object.keys(DIRECTIONS)) {
      const place = { cell, direction, length: word.length }, cells = cellsOf(place, width, height);
      if (cells?.every((at, i) => letters[at] === word[i])) places.push(place);
    }
  });
  return places;
}

// Words that would cause trouble: a word inside another one, or one that reads the same backwards.
function withoutTwins(words) {
  const backwards = word => [...word].reverse().join('');
  return words.filter(({ plain }, i) => plain !== backwards(plain) &&
    !words.some((other, j) => i !== j && (other.plain.includes(plain) || other.plain.includes(backwards(plain)))
      && (other.plain.length > plain.length || j < i)));
}

// The best place for a word, or null. `value(fresh, crossed)` says how good a place is, from the number of cells
// that are still empty and the number that already have the right letter.
function bestPlace(letters, word, { width, height, directions }, value, dice) {
  let best = null, bestValue = -Infinity;
  for (let cell = 0; cell < letters.length; cell++) {
    for (const direction of directions) {
      const cells = cellsOf({ cell, direction, length: word.length }, width, height);
      if (!cells?.every((at, i) => !letters[at] || letters[at] === word[i])) continue;
      const crossed = cells.filter(at => letters[at]).length;
      if (crossed === word.length) continue;            // it would lie on top of another word
      const worth = value(word.length - crossed, crossed, direction) + dice();
      if (worth > bestValue) [best, bestValue] = [{ cell, direction, length: word.length }, worth];
    }
  }
  return best;
}

// Puts words in an empty grid. Every direction gets about as many words. Returns { letters, places }, or null.
function placeWords(words, size, dice) {
  const letters = Array(size.width * size.height).fill(''), places = [], used = {};
  // Long words first, because they are the hardest to fit
  for (const { plain } of [...words].sort((a, b) => b.plain.length - a.plain.length)) {
    const place = bestPlace(letters, plain, size,
      (fresh, crossed, direction) => Math.min(crossed, 2) * .5 - (used[direction] ?? 0) * 1.2 + dice() * 2, dice);
    if (!place) return null;
    cellsOf(place, size.width, size.height).forEach((at, i) => { letters[at] = plain[i]; });
    used[place.direction] = (used[place.direction] ?? 0) + 1;
    places.push(place);
  }
  return { letters, places };
}

// The normal puzzle: words in the grid, and other letters around them.
function makeGrid(list, size, dice) {
  const candidates = withoutTwins(list).filter(({ plain }) => plain.length <= Math.max(size.width, size.height));
  // The other letters come from the same list, so that rare letters such as Q stay rare
  const others = list.map(({ plain }) => plain).join('');
  for (;;) {
    const words = shuffle(candidates, dice).slice(0, size.words);
    const placed = placeWords(words, size, dice);
    if (!placed) continue;
    for (let i = 0; i < 20; i++) {
      const letters = placed.letters.map(letter => letter || pickFrom(others, dice));
      // Every word has to be there exactly once
      if (words.every(({ plain }) => findWord(letters, plain, size.width, size.height).length === 1)) return { letters, words };
    }
  }
}

// The secret message: the words fill the whole grid, except for a few cells. The letters in those cells,
// from left to right and from top to bottom, are one more word of the same theme.
// We put in words that fill as many empty cells as possible, until what is left fits a word. Often that fails
// and we start again. That goes fast: usually the grid is ready in a tenth of a second.
function makeFullGrid(list, size, dice) {
  const { width, height } = size, all = withoutTwins(list);
  for (;;) {
    const letters = Array(width * height).fill(''), words = [];
    let empty = letters.length;
    for (const word of shuffle(all, dice)) {
      // At the start words may cross. Near the end every empty cell counts.
      const place = bestPlace(letters, word.plain, size, (fresh, crossed) => fresh + (empty > letters.length / 2 ? crossed * 1.5 : 0), dice);
      if (!place) continue;
      const cells = cellsOf(place, width, height), fresh = cells.filter(at => !letters[at]).length;
      if (fresh < 2 || empty - fresh < 4) continue;
      cells.forEach((at, i) => { letters[at] = word.plain[i]; });
      words.push(word);
      empty -= fresh;
      if (empty > 11) continue;

      const message = shuffle(all.filter(other => !words.includes(other) && other.plain.length === empty), dice)
        .find(({ plain }) => {
          let next = 0;
          const full = letters.map(letter => letter || plain[next++]);
          return [...words, { plain }].every(other => findWord(full, other.plain, width, height).length === (other.plain === plain ? 0 : 1));
        });
      if (!message) continue;
      let next = 0;
      return { letters: letters.map(letter => letter || message.plain[next++]), words, message };
    }
  }
}
