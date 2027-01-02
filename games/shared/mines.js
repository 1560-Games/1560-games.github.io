/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  mines.js: the reasoning of Minesweeper, the same for squares and hexagons. It finds the next logical step, and that is
  used twice: to check that a new field can be cleared without a guess, and to explain a hint while you play.
  Used by Minesweeper and Hexagon Minesweeper. Change it only in games/shared/.

  A cell is a square or a hexagon, and it is simply a number. This file does not know the shape of the field: `around`
  holds for each cell the list of cells that its number counts, see findNeighbours() in the game's generator.js.
  Careful: any change in this file can change the Daily fields.
*/

/* ---------- The field ---------- */

// Everything that follows from the place of the mines. `mineCells` is a list of cells.
function makeField(around, mineCells) {
  const isMine = new Uint8Array(around.length);
  for (const cell of mineCells) isMine[cell] = 1;
  const numbers = around.map(list => list.reduce((sum, cell) => sum + isMine[cell], 0));
  return { around, isMine, numbers, total: mineCells.length };
}

// Which cells open when you tap this one? A cell with a 0 opens everything around it.
function cellsToOpen(field, open, cell) {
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

// Every open number gives a clue: "there are 2 mines in these 3 closed cells".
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

// Finds cells that are certainly safe or certainly a mine. It never looks at where the mines are,
// only at what a player can see: `open` and `known` (mines already found) hold a 1 for such cells.
// Returns null when there is nothing to find, or:
//   reason:  'one', 'two', 'suppose' or 'count'
//   because: the numbers that prove it
//   safe, mines: the cells it is about
// With `shortest` it looks for the explanation with the fewest numbers, which takes longer.
function findNextStep(field, open, known, think, shortest = false) {
  const clues = collectClues(field, open, known);
  const step = (reason, because, safe, mines) => ({ reason, because: because.filter(at => at >= 0), safe, mines });

  // One number: it has all its mines already, or it needs every closed cell
  const single = wantSafe => clues.find(({ cells, mines }) => mines === (wantSafe ? 0 : cells.length));
  let clue = single(true);
  if (clue) return step(clue.at < 0 ? 'count' : 'one', [clue.at], clue.cells, []);
  clue = single(false);
  if (clue) return step(clue.at < 0 ? 'count' : 'one', [clue.at], [], clue.cells);
  if (think < 2) return null;

  // Two numbers next to each other. If a needs so many more mines than b that all cells only a has
  // must be mines, then the cells only b has are safe.
  const cluesOf = new Map();             // for each closed cell, the numbers around it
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

  // Suppose a cell is a mine (or safe). If some number then cannot be right, the opposite is true.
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

// Supposes something about one cell and fills in what follows from it, one number at a time.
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
  const openUp = cell => { for (const at of cellsToOpen(field, open, cell)) { open[at] = 1; done++; } };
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

// Lays mines on some of the `places` and moves them until the field is good. Returns { mines, result }.
// 1. Spread the mines at random.
// 2. Solve it with logic. Not good yet? Move one mine near the place where it got stuck, and solve it again.
//    Keep the change unless it got worse, which score() tells.
async function layMines(around, places, { count, start, think, tries, isGood, score, random }) {
  const pick = list => pickFrom(list, random);
  let mines = shuffled(places, random).slice(0, count);
  let field = makeField(around, mines), result = solve(field, start, think);
  let pauseAt = Date.now() + 30;

  for (let tried = 0; !isGood(result) && tried < tries; tried++) {
    if (Date.now() > pauseAt) {          // let the browser breathe, so the page does not freeze
      await new Promise(resolve => setTimeout(resolve, 0));
      pauseAt = Date.now() + 30;
    }
    const { open, known } = result;
    const stuck = places.filter(cell => !open[cell] && !known[cell]);
    const edge = stuck.filter(cell => around[cell].some(next => open[next]));
    const one = pick(edge.length ? edge : stuck.length ? stuck : places);
    const others = (random() < .5 && stuck.length ? stuck : places).filter(cell => field.isMine[cell] !== field.isMine[one]);
    if (!others.length) continue;
    const other = pick(others);
    const [from, to] = field.isMine[one] ? [one, other] : [other, one];
    const newMines = mines.map(cell => (cell === from ? to : cell));
    const newField = makeField(around, newMines), newResult = solve(newField, start, think);
    if (score(newResult) >= score(result)) [mines, field, result] = [newMines, newField, newResult];
  }
  return { mines: mines.sort((a, b) => a - b), result };
}

// The kind of step that makes a field hard enough for its level, see think in LEVELS
const HARDER_STEP = { 1: 'one', 2: 'two', 3: 'suppose' };
