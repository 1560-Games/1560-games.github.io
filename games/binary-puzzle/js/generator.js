/*
  Binary puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: makes the puzzles and finds the hints. It knows nothing about the screen.

  How a puzzle is stored
  - The squares are numbered left to right, top to bottom. On a 6 by 6 board: 0 to 35.
  - `cells` is a list with for each square a 0, a 1 or EMPTY.
  - A "line" is a row or a column. The rules are the same for both.
*/

const EMPTY = -1;

// size:   the number of rows and columns
// effort: the hardest kind of reasoning needed (see findSteps below)
// about:  the key of its description in texts.js
const LEVELS = {
  easy:   { size: 6, effort: 1, about: 'findPairs' },
  medium: { size: 8, effort: 2, about: 'countLeft' },
  hard:   { size: 10, effort: 3, about: 'wholeLine' },
  expert: { size: 12, effort: 4, about: 'compareLines' },
  giant:  { size: 14, effort: 4, about: 'compareLines' }
};
const HARDEST = 4;

const opposite = value => 1 - value;

/* ---------- The board: which squares form a line ---------- */

// All rows and columns, each with the numbers of its squares
function makeLines(size) {
  const numbers = Array.from({ length: size }, (_, i) => i);
  return [
    ...numbers.map(row => ({ kind: 'row', number: row, cells: numbers.map(col => row * size + col) })),
    ...numbers.map(col => ({ kind: 'column', number: col, cells: numbers.map(row => row * size + col) }))
  ];
}

// The places in a line where three of the same stand together. An empty list means there are none.
function placesOfThree(values) {
  const places = new Set();
  for (let i = 2; i < values.length; i++) {
    if (values[i] !== EMPTY && values[i] === values[i - 1] && values[i] === values[i - 2]) places.add(i - 2).add(i - 1).add(i);
  }
  return [...places];
}

const count = (values, wanted) => values.filter(value => value === wanted).length;

// Every way to fill a line of this length by the rules: as many zeros as ones, never three together.
// There are only 14 for a length of 6 and 518 for a length of 14, so we make the list once and keep it.
const knownLines = {};
function allLines(size) {
  if (knownLines[size]) return knownLines[size];
  const list = [];
  const grow = values => {
    if (values.length === size) return list.push(values);
    for (const value of [0, 1]) {
      const longer = [...values, value];
      if (count(longer, value) <= size / 2 && !placesOfThree(longer.slice(-3)).length) grow(longer);
    }
  };
  grow([]);
  return (knownLines[size] = list);
}

/* ---------- Dice ---------- */

// Dice that always give the same throws for the same starting number (the "seed").
// The Daily puzzle uses the date as seed, so everyone gets the same puzzle without a server.
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32;
  };
}

// Returns a shuffled copy of a list (the "Fisher-Yates" shuffle)
function shuffled(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ---------- Reasoning like a person ---------- */

// Finds the easiest steps in one line.
//   values:    what is in the line now
//   fullLines: the lines of the same kind that are completely filled, as { number, values }
// Returns a list of { effort, reason, places, value, because }, empty when there is no step:
//   places:  the places in the line that must get `value`
//   because: the places that prove it
//   twin:    only for reason "same": the number of the line that would be copied
function findSteps(values, fullLines, maxEffort = HARDEST) {
  const empty = values.flatMap((value, place) => (value === EMPTY ? [place] : []));
  if (!empty.length) return [];
  const steps = [];

  // Effort 1: two of the same together, or with one empty square between them
  for (const place of empty) {
    for (const [a, b, reason] of [[place - 2, place - 1, 'pair'], [place + 1, place + 2, 'pair'], [place - 1, place + 1, 'between']]) {
      if (values[a] === undefined || values[a] === EMPTY || values[a] !== values[b]) continue;
      steps.push({ effort: 1, reason, places: [place], value: opposite(values[a]), because: [a, b] });
      break;
    }
  }
  if (steps.length) return steps;

  // Effort 1: all zeros or all ones are there, so the rest is the other one
  const half = values.length / 2, filled = values.flatMap((value, place) => (value === EMPTY ? [] : [place]));
  for (const value of [0, 1]) {
    if (count(values, value) === half) {
      return [{ effort: 1, reason: 'full', places: empty, value: opposite(value), because: filled.filter(place => values[place] === value) }];
    }
  }
  if (maxEffort < 2) return steps;

  // Effort 2: only one more is needed. If it stands on the wrong place, the rest makes three together.
  for (const last of [0, 1]) {
    if (count(values, last) !== half - 1) continue;
    for (const place of empty) {
      const attempt = values.map((value, i) => (value !== EMPTY ? value : i === place ? last : opposite(last)));
      if (placesOfThree(attempt).length) steps.push({ effort: 2, reason: 'last', places: [place], value: opposite(last), because: filled });
    }
  }
  if (steps.length || maxEffort < 3) return steps;

  // Effort 3: with the wrong digit here, there is no way left to fill the line
  const ways = allLines(values.length).filter(line => line.every((value, i) => values[i] === EMPTY || values[i] === value));
  for (const place of empty) {
    for (const wrong of [0, 1]) {
      if (!ways.some(line => line[place] === wrong)) steps.push({ effort: 3, reason: 'line', places: [place], value: opposite(wrong), because: filled });
    }
  }
  if (steps.length || maxEffort < 4) return steps;

  // Effort 4: with the wrong digit here there is one way left, but it copies another line
  for (const place of empty) {
    for (const wrong of [0, 1]) {
      const left = ways.filter(line => line[place] === wrong);
      const twin = left.length === 1 && fullLines.find(line => line.values.every((value, i) => value === left[0][i]));
      if (twin) steps.push({ effort: 4, reason: 'same', places: [place], value: opposite(wrong), because: [], twin: twin.number });
    }
  }
  return steps;
}

// The steps in every line, for the whole board
function findAllSteps(lines, cells, maxEffort) {
  const filled = lines.map(line => ({ ...line, values: line.cells.map(cell => cells[cell]) }));
  const full = filled.filter(line => !line.values.includes(EMPTY));
  return filled.flatMap(line => findSteps(line.values, full.filter(other => other.kind === line.kind), maxEffort)
    .map(step => ({ ...step, line })));
}

// Solves the puzzle with the steps above, without ever guessing. It only uses a harder step when
// no easier one is left. Returns the hardest effort that was needed, or Infinity if it gets stuck.
// A puzzle that can be solved like this has exactly one solution.
function measureEffort(lines, puzzle, maxEffort = HARDEST) {
  const cells = [...puzzle];
  let effort = 1, hardest = 1;
  while (cells.includes(EMPTY)) {
    const steps = findAllSteps(lines, cells, effort);
    if (!steps.length) {
      if (++effort > maxEffort) return Infinity;
      continue;
    }
    for (const { line, places, value } of steps) for (const place of places) cells[line.cells[place]] = value;
    hardest = Math.max(hardest, effort);
    effort = 1;
  }
  return hardest;
}

/* ---------- Making a puzzle ---------- */

// Fills a whole board by the rules, row by row. It steps back when it gets stuck ("backtracking").
// A bad start can cost a lot of time, so after 5000 tries it begins again with other dice.
function makeSolution(size, random) {
  // Every beginning of a good line, as text such as "0110". Each column must always be one of these.
  const beginnings = new Set(allLines(size).flatMap(line => line.map((_, i) => line.slice(0, i + 1).join(''))));
  while (true) {
    const choices = shuffled(allLines(size), random), rows = [];
    let triesLeft = 5000;
    const fill = columns => {
      if (rows.length === size) return new Set(columns).size === size;     // no two columns the same
      for (const row of choices) {
        if (triesLeft-- <= 0) return false;
        if (rows.includes(row)) continue;                                  // no two rows the same
        const longer = columns.map((column, i) => column + row[i]);
        if (!longer.every(column => beginnings.has(column))) continue;
        rows.push(row);
        if (fill(longer)) return true;
        rows.pop();
      }
      return false;
    };
    if (fill(Array(size).fill(''))) return rows.flat();
  }
}

// Makes puzzles until one has exactly the effort we want. It is "async" so it can take
// short breaks, in which the browser can draw the screen and react to taps.
async function makePuzzle({ size, effort }, seed) {
  const random = seed === undefined ? Math.random : makeSeededRandom(seed);
  const lines = makeLines(size);
  let lastBreak = Date.now();
  while (true) {
    const solution = makeSolution(size, random), cells = [...solution];
    // Take digits away one by one, as long as the puzzle can still be solved without guessing
    for (const cell of shuffled(cells.map((_, i) => i), random)) {
      cells[cell] = EMPTY;
      if (measureEffort(lines, cells, effort) === Infinity) cells[cell] = solution[cell];
      if (Date.now() - lastBreak > 30) {
        await new Promise(resolve => setTimeout(resolve));
        lastBreak = Date.now();
      }
    }
    if (measureEffort(lines, cells) === effort) return { cells, solution };
  }
}

// Only used by the test in tests/, which runs outside the browser.
if (typeof module !== 'undefined') {
  module.exports = { LEVELS, EMPTY, makeLines, allLines, makePuzzle, measureEffort, findAllSteps };
}
