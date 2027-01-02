/*
  1560 Games Cross sums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: reasoning about the sums, and making new puzzles.
  This file never touches the page, so the tests can use it too.

  A `run` is a row of white squares next to or below each other, with one sum. In a run no digit comes twice.
  The digits that are still possible in a square are kept as one number, a "mask": bit 0 stands for the digit 1,
  bit 1 for the digit 2, and so on. So 0b000000101 means "1 or 3", and ALL means "anything from 1 to 9".

  The id of a puzzle says everything about it, for example "4x3+:000000120034". That is: 4 wide, 3 high, sums (+), and
  then all squares from left to right. 0 is a dark square, another number is the answer of a white one. After that
  may come "?2,5": the sums of runs 2 and 5 are hidden. "*" instead of "+" means products, and "e" after it shows
  where the even digits are.
*/

const ALL = 0b111111111, EVEN = 0b010101010;
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const bitOf = digit => 1 << (digit - 1);
const digitsIn = mask => DIGITS.filter(digit => mask & bitOf(digit));
const isSure = mask => mask !== 0 && (mask & (mask - 1)) === 0;       // exactly one digit left
const digitOf = mask => 32 - Math.clz32(mask);                        // which one, if isSure()

// For every mask: how many digits it has, their sum and their product
const COUNT = [], SUM = [], PRODUCT = [];
for (let mask = 0; mask <= ALL; mask++) {
  const digits = digitsIn(mask);
  COUNT[mask] = digits.length;
  SUM[mask] = digits.reduce((sum, digit) => sum + digit, 0);
  PRODUCT[mask] = digits.reduce((product, digit) => product * digit, 1);
}

/* ---------- Reading a puzzle ---------- */

function readBoard(id) {
  const [, w, h, sign, even, squares, hidden = ''] = id.match(/^(\d+)x(\d+)([+*])(e?):(\d+)(?:\?([\d,]+))?$/);
  const board = makeRuns(Number(w), Number(h), [...squares].map(Number));
  Object.assign(board, { isProduct: sign === '*', showsEven: Boolean(even) });
  const isHidden = new Set(hidden.split(',').filter(Boolean).map(Number));
  board.runs.forEach((run, number) => { run.isHidden = isHidden.has(number); });
  giveTotals(board);
  if (squares.length !== board.width * board.height || !board.runs.length || board.runs.some(({ cells }) => cells.length > 9)) throw Error('unknown puzzle');
  return board;
}

// Finds all runs. runsOf[cell] holds the numbers of the two runs of a white square: across and down.
function makeRuns(width, height, solution) {
  const runs = [], runsOf = solution.map(() => []);
  for (const [step, size, next, lines] of [[1, width, width, height], [width, height, 1, width]]) {
    for (let line = 0; line < lines; line++) {
      let run = null;
      for (let place = 0; place < size; place++) {
        const cell = line * next + place * step;
        if (!solution[cell]) { run = null; continue; }
        if (!run) runs.push(run = { across: step === 1, clueAt: cell - step, cells: [] });
        run.cells.push(cell);
        runsOf[cell].push(runs.length - 1);
      }
    }
  }
  return { width, height, solution, runs, runsOf };
}

const totalOf = (digits, isProduct) => digits.reduce((total, digit) => (isProduct ? total * digit : total + digit), isProduct ? 1 : 0);

function giveTotals({ runs, solution, isProduct }) {
  for (const run of runs) run.total = totalOf(run.cells.map(cell => solution[cell]), isProduct);
}

/* ---------- Reasoning ---------- */

// All groups of different digits that fit a run. A hidden sum fits every group.
const known = new Map();
function groupsFor({ cells: { length }, total, isHidden }, isProduct) {
  const key = `${length}${isHidden ? '?' : (isProduct ? '*' : '+') + total}`;
  if (!known.has(key)) {
    known.set(key, COUNT.map((_, mask) => mask).filter(mask => COUNT[mask] === length &&
      (isHidden || (isProduct ? PRODUCT : SUM)[mask] === total)));
  }
  return known.get(key);
}

// Looks at one run only. Gets the possible digits of its squares, and gives back what is left of them.
// This finds everything that can be known from one run. It keeps for every square which groups of digits can stand in the
// squares before it, and then goes back from the groups that fit the sum.
const seen = Array.from({ length: 10 }, () => new Uint8Array(ALL + 1));
function reasonRun(groups, masks) {
  // Making a puzzle asks the same question about the same run over and over, so the answers are kept
  let answers = answered.get(groups);
  if (!answers) answered.set(groups, answers = new Map());
  const key = masks.join();
  if (!answers.has(key)) {
    if (answers.size > 5000) answers.clear();
    answers.set(key, workOutRun(groups, masks));
  }
  return answers.get(key);
}
const answered = new Map();        // for each list of groups: { '511,511': [...] }

function workOutRun(groups, masks) {
  const size = masks.length, left = Array(size).fill(0);
  if (masks.every(isSure)) return masks.reduce((all, mask) => all | mask, 0) && groups.includes(masks.reduce((all, mask) => all | mask, 0)) ? masks : left;
  const lists = [[0]];
  for (let i = 0; i < size; i++) {
    const now = seen[i + 1], list = [];
    now.fill(0);
    for (const used of lists[i]) {
      for (let rest = masks[i] & ~used; rest; rest &= rest - 1) {
        const next = used | (rest & -rest);
        if (!now[next]) { now[next] = 1; list.push(next); }
      }
    }
    lists.push(list);
  }
  let ends = groups.filter(group => seen[size][group]);
  for (let i = size - 1; i >= 0; i--) {
    const before = new Set();
    for (const group of ends) {
      for (let rest = masks[i] & group; rest; rest &= rest - 1) {
        const bit = rest & -rest, used = group ^ bit;
        if (i === 0 ? used === 0 : seen[i][used]) { left[i] |= bit; before.add(used); }
      }
    }
    ends = [...before];
  }
  return left;
}

// What is possible before you start: anything, or only even or odd digits where the board says so
const startMasks = ({ solution, showsEven }) =>
  solution.map(digit => (!digit ? 0 : !showsEven ? ALL : digit % 2 ? ALL & ~EVEN : EVEN));

// Goes on for as long as one run after the other tells something new. `rounds` says how many times we looked at the
// whole board, so it tells how hard the puzzle is. With `stop` it stops as soon as stop(masks) is true.
function solveByRuns(board, start = startMasks(board), stop = () => false) {
  const masks = [...start], { runs, runsOf, isProduct } = board;
  let waiting = new Set(runs.keys()), rounds = 0;
  while (waiting.size) {
    const next = new Set();
    rounds++;
    for (const number of waiting) {
      const { cells } = runs[number];
      const found = reasonRun(groupsFor(runs[number], isProduct), cells.map(cell => masks[cell]));
      for (const [i, cell] of cells.entries()) {
        if (found[i] === masks[cell]) continue;
        masks[cell] = found[i];
        if (!found[i]) return { masks, rounds, open: Infinity };           // this cannot be right
        for (const other of runsOf[cell]) if (other !== number) next.add(other);
      }
    }
    if (stop(masks)) break;
    waiting = next;
  }
  return { masks, rounds, open: masks.filter(mask => mask && !isSure(mask)).length };
}

/* ---------- Making a puzzle ---------- */

function shuffled(list, random) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const other = random(i + 1);
    [mixed[i], mixed[other]] = [mixed[other], mixed[i]];
  }
  return mixed;
}

// Which squares are dark? The picture looks the same upside down. No run is a single square, and all white squares hang
// together. `dark` is how many of a hundred squares are dark, apart from the edge with the sums.
function makeShape({ width, height, dark, longest }, random) {
  const inner = [];
  for (let y = 1; y < height; y++) for (let x = 1; x < width; x++) inner.push(y * width + x);
  const other = cell => (height - Math.floor(cell / width)) * width + width - cell % width;     // the same place upside down
  for (;;) {
    const shape = Array(width * height).fill(0);
    for (const cell of inner) shape[cell] = 1;
    let toDo = Math.round(inner.length * dark / 100);
    for (let again = 0; again < 3; again++) for (const cell of shuffled(inner, random)) {
      if (!shape[cell]) continue;
      if (toDo <= 0 && !hasLongRun(shape, width, longest)) return shape;
      const next = [...shape];
      next[cell] = next[other(cell)] = 0;
      if (!isGoodShape(next, width)) continue;
      toDo -= cell === other(cell) ? 1 : 2;
      shape[cell] = shape[other(cell)] = 0;
    }
  }
}

// These two are asked for every square of every shape, so they only look at neighbours. The top row and the left column
// are always dark, so a run never goes on past the edge.
function hasLongRun(shape, width, longest) {
  for (const step of [1, width]) {
    for (let cell = 0; cell < shape.length; cell++) {
      if (!shape[cell] || shape[cell - step]) continue;               // not the first square of a run
      let length = 1;
      while (shape[cell + length * step]) length++;
      if (length > longest) return true;
    }
  }
  return false;
}

function isGoodShape(shape, width) {
  let white = 0;
  for (let cell = 0; cell < shape.length; cell++) {
    if (!shape[cell]) continue;
    white++;
    if (!(shape[cell - 1] || shape[cell + 1]) || !(shape[cell - width] || shape[cell + width])) return false;
  }
  if (!white) return false;
  const reached = Array(shape.length).fill(false), list = [shape.indexOf(1)];
  reached[list[0]] = true;
  for (const cell of list) for (const next of [cell - 1, cell + 1, cell - width, cell + width]) {
    if (shape[next] && !reached[next]) { reached[next] = true; list.push(next); }
  }
  return list.length === white;
}

// Puts a digit in every white square, without a digit twice in a run. Returns null if it got stuck.
function fillShape(shape, width, height, random) {
  const { runs, runsOf } = makeRuns(width, height, shape), digits = shape.map(() => 0), used = runs.map(() => 0);
  const white = [...shape.keys()].filter(cell => shape[cell]);
  while (white.length) {
    const freeIn = cell => ALL & ~runsOf[cell].reduce((mask, number) => mask | used[number], 0);
    const place = white.reduce((best, cell, i) => (COUNT[freeIn(cell)] < COUNT[freeIn(white[best])] ? i : best), 0);
    const [cell] = white.splice(place, 1), free = digitsIn(freeIn(cell));
    if (!free.length) return null;
    digits[cell] = free[random(free.length)];
    for (const number of runsOf[cell]) used[number] |= bitOf(digits[cell]);
  }
  return digits;
}

// Changes digits until the sums give every digit away. Every step changes one square that is still open, and stays if
// that does not leave more squares open. Returns the board, or null if that does not work out.
function makeUnique(board, random) {
  const { solution, runs, runsOf } = board;
  giveTotals(board);
  let now = solveByRuns(board);
  for (let tries = 0; now.open && tries < 260; tries++) {
    const open = now.masks.flatMap((mask, cell) => (mask && !isSure(mask) ? [cell] : []));
    const cell = open[random(open.length)], old = solution[cell];
    const taken = runsOf[cell].flatMap(number => runs[number].cells).reduce((mask, other) => mask | bitOf(solution[other]), 0);
    const free = digitsIn(ALL & ~taken);
    if (!free.length) continue;
    solution[cell] = free[random(free.length)];
    giveTotals(board);
    const next = solveByRuns(board);
    if (next.open <= now.open) now = next;
    else { solution[cell] = old; giveTotals(board); }
  }
  return now.open ? null : now;
}

// Hides sums for as long as the puzzle can be solved without them
function hideTotals(board, percent, random) {
  let toDo = Math.round(board.runs.length * percent / 100);
  for (const run of shuffled(board.runs, random)) {
    if (!toDo) return;
    run.isHidden = true;
    if (solveByRuns(board).open) run.isHidden = false; else toDo--;
  }
}

/* Gives the id of a new puzzle. The options:
     width, height     with the dark edge for the sums, so one more than the white part
     dark, longest     see makeShape()
     rounds            [fewest, most]: how hard, see solveByRuns(). If it takes too long to find one, the nearest one will do
     product, even     see the id above
     hide              hides so many of a hundred sums */
function makePuzzle(options, random) {
  const { width, height, rounds: [fewest, most], product = false, even = false, hide = 0 } = options;
  let best = null, bestMiss = Infinity;
  for (let tries = 0, made = 0; made < 12 && (tries < 60 || !best); tries++) {
    const digits = fillShape(makeShape(options, random), width, height, random);
    if (!digits) continue;
    const board = Object.assign(makeRuns(width, height, digits), { isProduct: product, showsEven: even });
    if (!makeUnique(board, random)) continue;
    made++;
    if (hide) hideTotals(board, hide, random);
    const { rounds } = solveByRuns(board), miss = Math.max(0, fewest - rounds, rounds - most);
    if (miss < bestMiss) [best, bestMiss] = [board, miss];
    if (!miss) break;
  }
  const hidden = best.runs.flatMap(({ isHidden }, number) => (isHidden ? [number] : []));
  return `${width}x${height}${product ? '*' : '+'}${even ? 'e' : ''}:${best.solution.join('')}${hidden.length ? '?' + hidden : ''}`;
}
