/*
  Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: makes the minefields, and finds the next logical step.
  The same step finder is used twice: to check that a new field can be cleared
  without a guess, and to explain a hint while you play.

  Squares are numbered from left to right and from top to bottom, starting at 0.
  Careful: any change in this file can change the Daily fields.
*/

// think: how hard the reasoning may get
//   1 = look at one number, 2 = compare two numbers, 3 = suppose something and follow it through
// atLeast: how many steps must really be that hard, or the field would be too easy for its level
const LEVELS = {
  easy:   { width: 8,  height: 10, mines: 10, think: 1, atLeast: 0, about: 'oneNumber' },
  medium: { width: 10, height: 14, mines: 22, think: 2, atLeast: 1, about: 'twoNumbers' },
  hard:   { width: 14, height: 20, mines: 52, think: 3, atLeast: 1, about: 'thinkAhead' },
  expert: { width: 16, height: 30, mines: 99, think: 3, atLeast: 3, about: 'bigField' }
};

/* ---------- The field ---------- */

// For each square the list of squares around it, at most 8.
// noEdges: the left side joins the right side and the top joins the bottom, so every square has 8.
function findNeighbours(width, height, noEdges = false) {
  return Array.from({ length: width * height }, (_, cell) => {
    const row = Math.floor(cell / width), col = cell % width, list = [];
    if (noEdges) {
      // "+ height" and "% height" make row -1 the last row, and the row after the last one row 0
      for (const r of [row - 1, row, row + 1]) for (const c of [col - 1, col, col + 1]) {
        if (r !== row || c !== col) list.push((r + height) % height * width + (c + width) % width);
      }
      return list;
    }
    for (let r = Math.max(0, row - 1); r <= Math.min(height - 1, row + 1); r++) {
      for (let c = Math.max(0, col - 1); c <= Math.min(width - 1, col + 1); c++) {
        if (r !== row || c !== col) list.push(r * width + c);
      }
    }
    return list;
  });
}

// Everything that follows from the place of the mines. `mineCells` is a list of squares.
function makeField(width, height, mineCells, around = findNeighbours(width, height)) {
  const isMine = new Uint8Array(width * height);
  for (const cell of mineCells) isMine[cell] = 1;
  const numbers = around.map(list => list.reduce((sum, cell) => sum + isMine[cell], 0));
  return { width, height, around, isMine, numbers, total: mineCells.length };
}

// Which squares open when you tap this one? A square with a 0 opens everything around it.
function squaresToOpen(field, open, cell) {
  if (open[cell]) return [];
  const found = [cell], seen = new Set(found);
  for (const at of found) {              // this list grows while we walk through it
    if (field.numbers[at] || field.isMine[at]) continue;
    for (const next of field.around[at]) {
      if (!open[next] && !seen.has(next)) { seen.add(next); found.push(next); }
    }
  }
  return found;
}

/* ---------- Finding the next step ---------- */

// Every open number gives a clue: "there are 2 mines in these 3 closed squares".
// The number of mines in the whole field is a clue too. It has at: -1.
function collectClues(field, open, known) {
  const clues = [], unknown = [];
  let left = field.total;
  for (let cell = 0; cell < open.length; cell++) {
    if (known[cell]) left--;
    else if (!open[cell]) unknown.push(cell);
    if (!open[cell] || !field.numbers[cell]) continue;
    const cells = [];
    let mines = field.numbers[cell];
    for (const next of field.around[cell]) {
      if (known[next]) mines--;
      else if (!open[next]) cells.push(next);
    }
    if (cells.length) clues.push({ at: cell, cells, mines });
  }
  if (unknown.length) clues.push({ at: -1, cells: unknown, mines: left });
  return clues;
}

// Finds squares that are certainly safe or certainly a mine. It never looks at where the mines are,
// only at what a player can see: `open` and `known` (mines already found) hold a 1 for such squares.
// Returns null when there is nothing to find, or:
//   reason:  'one', 'two', 'suppose' or 'count'
//   because: the numbers that prove it
//   safe, mines: the squares it is about
// With `shortest` it looks for the explanation with the fewest numbers, which takes longer.
function findNextStep(field, open, known, think, shortest = false) {
  const clues = collectClues(field, open, known);
  const step = (reason, because, safe, mines) => ({ reason, because: because.filter(at => at >= 0), safe, mines });

  // One number: it has all its mines already, or it needs every closed square
  const single = wantSafe => clues.find(({ cells, mines }) => mines === (wantSafe ? 0 : cells.length));
  let clue = single(true);
  if (clue) return step(clue.at < 0 ? 'count' : 'one', [clue.at], clue.cells, []);
  clue = single(false);
  if (clue) return step(clue.at < 0 ? 'count' : 'one', [clue.at], [], clue.cells);
  if (think < 2) return null;

  // Two numbers next to each other. If a needs so many more mines than b that all squares only a has
  // must be mines, then the squares only b has are safe.
  const cluesOf = new Map();             // for each closed square, the numbers around it
  clues.forEach((clue, i) => {
    if (clue.at < 0) return;
    for (const cell of clue.cells) cluesOf.get(cell)?.push(i) ?? cluesOf.set(cell, [i]);
  });
  for (const a of clues) {
    if (a.at < 0) continue;
    for (const i of new Set(a.cells.flatMap(cell => cluesOf.get(cell)))) {
      const b = clues[i];
      if (a === b) continue;
      const onlyA = a.cells.filter(cell => !b.cells.includes(cell));
      if (a.mines - b.mines !== onlyA.length) continue;
      const onlyB = b.cells.filter(cell => !a.cells.includes(cell));
      if (onlyA.length || onlyB.length) return step('two', [a.at, b.at], onlyB, onlyA);
    }
  }
  if (think < 3) return null;

  // Suppose a square is a mine (or safe). If some number then cannot be right, the opposite is true.
  const everywhere = clues.at(-1)?.cells ?? [];
  const farAway = everywhere.filter(cell => !cluesOf.has(cell));    // nothing known: one stands for all
  let best = null;
  for (const cell of [...cluesOf.keys(), ...farAway.slice(0, 1)]) {
    for (const mine of [1, 0]) {
      const proof = findContradiction(clues, cluesOf, cell, mine);
      if (!proof || (best && proof.length >= best.size)) continue;
      const cells = cluesOf.has(cell) ? [cell] : farAway;
      best = step('suppose', proof, mine ? cells : [], mine ? [] : cells);
      best.size = proof.length;
      best.counts = proof.includes(-1);  // the number of mines left is part of the proof
      if (!shortest) return best;
    }
  }
  return best;
}

// Supposes something about one square and fills in what follows from it, one number at a time.
// Returns the numbers that prove it is impossible, or null if nothing goes wrong.
function findContradiction(clues, cluesOf, cell, mine) {
  const value = new Map([[cell, mine]]), reason = new Map();
  const free = clues.map(clue => clue.cells.length), needed = clues.map(clue => clue.mines);
  const last = clues.length - 1;         // the clue about the whole field
  const todo = [cell];
  for (const at of todo) {
    const touched = [...(cluesOf.get(at) ?? []), last];
    for (const i of touched) { free[i]--; needed[i] -= value.get(at); }
    for (const i of touched) {
      if (needed[i] < 0 || needed[i] > free[i]) {
        // Walk back: which numbers led to this one?
        const proof = new Set([i]);
        for (const p of proof) {
          for (const c of clues[p].cells) if (reason.has(c)) proof.add(reason.get(c));
        }
        return [...proof].map(p => clues[p].at);
      }
    }
    for (const i of touched) {
      if (!free[i] || (needed[i] !== 0 && needed[i] !== free[i])) continue;
      const all = needed[i] ? 1 : 0;
      for (const next of clues[i].cells) {
        if (value.has(next)) continue;
        value.set(next, all);
        reason.set(next, i);
        todo.push(next);
      }
    }
  }
  return null;
}

/* ---------- Making a field ---------- */

// Plays a field from the start with pure logic. Tells how far that gets, and how hard it was.
function solve(field, start, think) {
  const open = new Uint8Array(field.isMine.length), known = new Uint8Array(field.isMine.length);
  const used = { one: 0, two: 0, suppose: 0, count: 0 };
  let done = 0;
  const openUp = cell => { for (const at of squaresToOpen(field, open, cell)) { open[at] = 1; done++; } };
  openUp(start);

  // Most steps look at one number. Going round the whole field with those first is much faster
  // than asking findNextStep() for them one by one. The steps are the same.
  function easySteps() {
    for (let changed = true; changed;) {
      changed = false;
      for (let cell = 0; cell < open.length; cell++) {
        if (!open[cell] || !field.numbers[cell]) continue;
        let free = 0, left = field.numbers[cell];
        for (const next of field.around[cell]) {
          if (known[next]) left--;
          else if (!open[next]) free++;
        }
        if (!free || (left !== 0 && left !== free)) continue;
        for (const next of field.around[cell]) {
          if (open[next] || known[next]) continue;
          if (left) { known[next] = 1; done++; } else openUp(next);
        }
        used.one++;
        changed = true;
      }
    }
  }

  easySteps();
  for (let step; (step = findNextStep(field, open, known, think)); easySteps()) {
    used[step.reason]++;
    step.safe.forEach(openUp);
    for (const cell of step.mines) { known[cell] = 1; done++; }
  }
  return { open, known, used, done, solved: done === open.length };
}

// A dice that always throws the same numbers for the same seed (the method is called mulberry32).
// The Daily field uses the date as seed, so everybody gets the same one.
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Makes a field that never needs a guess: { mines, start }. `start` is the square that is open already.
// 1. Spread the mines at random, but keep them away from the start.
// 2. Solve it with logic. Stuck? Move one mine near the place where it got stuck, and solve it again.
//    Keep the change unless it got worse.
// 3. No luck after many tries, or too easy for the level? Start over.
async function makePuzzle({ width, height, mines: count, think, atLeast }, { seed, noEdges = false } = {}) {
  const random = seed === undefined ? Math.random : makeSeededRandom(seed);
  const pick = list => list[Math.floor(random() * list.length)];
  const around = findNeighbours(width, height, noEdges);
  const harder = { 1: 'one', 2: 'two', 3: 'suppose' }[think];
  let pauseAt = Date.now() + 30;

  for (;;) {
    const start = (1 + Math.floor(random() * (height - 2))) * width + 1 + Math.floor(random() * (width - 2));
    const places = around.map((_, cell) => cell).filter(cell => cell !== start && !around[start].includes(cell));
    const isPlace = new Set(places);
    const shuffled = [...places];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    let mines = shuffled.slice(0, count);
    let field = makeField(width, height, mines, around), result = solve(field, start, think);

    for (let tries = 0; !result.solved && tries < 250; tries++) {
      if (Date.now() > pauseAt) {        // let the browser breathe, so the page does not freeze
        await new Promise(resolve => setTimeout(resolve, 0));
        pauseAt = Date.now() + 30;
      }
      const { open, known } = result;
      const stuck = places.filter(cell => !open[cell] && !known[cell]);
      const edge = stuck.filter(cell => around[cell].some(next => open[next]));
      const one = pick(edge.length ? edge : stuck);
      const others = (random() < .5 ? stuck : places).filter(cell => field.isMine[cell] !== field.isMine[one]);
      if (!others.length) continue;
      const other = pick(others);
      const [from, to] = field.isMine[one] ? [one, other] : [other, one];
      const newMines = mines.map(cell => (cell === from ? to : cell));
      const newField = makeField(width, height, newMines, around), newResult = solve(newField, start, think);
      if (newResult.done >= result.done) [mines, field, result] = [newMines, newField, newResult];
    }
    if (result.solved && result.used[harder] >= atLeast && mines.every(cell => isPlace.has(cell))) {
      return { mines: mines.sort((a, b) => a - b), start };
    }
  }
}
