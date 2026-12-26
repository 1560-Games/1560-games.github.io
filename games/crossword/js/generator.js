/*
  Crossword, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: puts words together into a crossword.

  It starts with a long word in the middle. Then it looks at every word that is left, on every place where it crosses
  a word that is there, and takes the best one: the one with the most crossings. That goes on until there are enough
  words. The dice make every try a little different, and the best of all tries is the crossword.
  Changing this file changes the puzzles of the day.
*/

const TRIES = 30;

// words: { plain, clue }, more than needed. Returns the places, see game.js.
function makeCrossword(words, { across, down: high, words: most }, dice) {
  let best = null;
  for (let i = 0; i < TRIES; i++) {
    const made = tryCrossword(shuffle(words, dice), across, high, most, dice);
    // As many words as asked for first, then many crossings and a crossword that is not much wider than high
    const score = made.places.length * 5 + made.crossed * 2 - Math.abs(made.width - made.height) * 2;
    if (!best || score > best.score) best = { ...made, score };
  }
  return best.places.sort((a, b) => a.y - b.y || a.x - b.x || a.down - b.down);
}

function tryCrossword(words, across, high, most, dice) {
  // The squares lie in one long row. An extra edge all around is always empty, so we never look outside.
  const wide = across + 2, grid = Array(wide * (high + 2)).fill(''), isEdge = at => at % wide === 0 || at % wide > across || at < wide || at >= wide * (high + 1);
  const used = new Set(), places = [];
  let crossed = 0;

  // How many words are crossed on this place? 0 means that it cannot go there.
  const crossings = (word, start, step) => {
    const aside = step === 1 ? wide : 1, end = start + step * word.length;
    if (isEdge(start) || isEdge(end - step) || (step === 1 && Math.floor(start / wide) !== Math.floor((end - step) / wide))) return 0;
    if (grid[start - step] || grid[end]) return 0;             // it would get longer than it is
    let count = 0, before = false;
    for (let i = 0, at = start; i < word.length; i++, at += step) {
      const there = grid[at];
      if (there) {
        if (there !== word[i] || before) return 0;             // another letter, or on top of a word in the same direction
        count++;
      } else if (grid[at - aside] || grid[at + aside]) return 0;   // it would make a word that nobody meant
      before = Boolean(there);
    }
    return count;
  };
  const put = ({ plain, clue }, start, step) => {
    for (let i = 0; i < plain.length; i++) grid[start + i * step] = plain[i];
    used.add(plain);
    places.push({ word: plain, clue, x: start % wide - 1, y: Math.floor(start / wide) - 1, down: step !== 1 });
  };

  const first = words.slice(0, 12).reduce((a, b) => (b.plain.length > a.plain.length ? b : a));
  put(first, wide * Math.ceil(high / 2) + 1 + Math.floor((across - first.plain.length) / 2), 1);

  while (places.length < most) {
    let choice = null;
    // Which squares have which letter
    const cells = {};
    grid.forEach((letter, at) => { if (letter) (cells[letter] ??= []).push(at); });
    for (const entry of words) {
      const { plain } = entry;
      if (used.has(plain)) continue;
      for (let i = 0; i < plain.length; i++) {
        for (const at of cells[plain[i]] ?? []) {
          for (const step of [1, wide]) {
            const start = at - i * step;
            if (start < 0) continue;
            const count = crossings(plain, start, step);
            if (!count) continue;
            // Many crossings are good, and so is a longer word. The dice decide between equals
            const score = count * 6 + plain.length * .7 + dice() * 3;
            if (!choice || score > choice.score) choice = { entry, start, step, score, count };
          }
        }
      }
    }
    if (!choice) break;
    put(choice.entry, choice.start, choice.step);
    crossed += choice.count;
  }

  // Cut off what is empty
  const left = Math.min(...places.map(({ x }) => x)), top = Math.min(...places.map(({ y }) => y));
  for (const place of places) { place.x -= left; place.y -= top; }
  return { places, crossed, ...sizeOf(places) };
}

const sizeOf = places => ({
  width: Math.max(...places.map(({ word, x, down }) => x + (down ? 1 : word.length))),
  height: Math.max(...places.map(({ word, y, down }) => y + (down ? word.length : 1)))
});
