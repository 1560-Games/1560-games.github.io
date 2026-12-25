/*
  Sliding blocks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  blocks.js: the board, where a block can go, and finding the shortest way out.

  A board is written as one text, the id:   6x6line:18:..bbc...
  First the size and the kind of board, then the fewest moves it takes, and then one letter per square, row by row:
  a is the block that must get out, the other letters are the other blocks, # is a stone and . is empty.
    line   every block slides along its own length; block a leaves on the right
    free   blocks slide in every direction; block a, a big square, leaves at the bottom in the middle
*/

function readBoard(id) {
  const [, width, height, kind, fewest, letters] = id.match(/^(\d+)x(\d+)(line|free):(\d+):([a-z.#]+)$/) ?? [];
  const board = { width: Number(width), height: Number(height), kind, fewest: Number(fewest), stones: [], blocks: [] };
  if (letters?.length !== board.width * board.height) throw Error('This is no board: ' + id);
  const places = [];
  for (const letter of [...new Set(letters)].sort()) {
    const cells = [...letters].flatMap((other, cell) => (other === letter ? [cell] : []));
    if (letter === '.') continue;
    if (letter === '#') { board.stones = cells; continue; }
    const first = cells[0], last = cells.at(-1);
    places.push(first);
    board.blocks.push({ width: last % board.width - first % board.width + 1, height: Math.floor(last / board.width) - Math.floor(first / board.width) + 1 });
  }
  return { board, places };
}

// What stands on every square? 0 is empty and 1 is a stone or the rest of a block. The upper left square of a block
// has a number for its size, so blocks of the same size look the same: it does not matter which one is where.
function fillSquares({ width, height, stones, blocks }, places) {
  const squares = new Uint8Array(width * height);
  for (const cell of stones) squares[cell] = 1;
  for (let number = 0; number < blocks.length; number++) {
    const block = blocks[number], first = places[number];
    for (let y = 0; y < block.height; y++) for (let x = 0; x < block.width; x++) squares[first + y * width + x] = 1;
    squares[first] = number ? 10 * block.width + block.height : 2;
  }
  return squares;
}

const isOut = ({ width, height, kind, blocks: [block] }, places) =>
  (kind === 'line' ? places[0] % width === width - block.width : places[0] === (height - block.height) * width + (width - block.width) / 2);

// Can a block slide in this direction at all? In a "line" board only along its own length.
const canTurn = ({ kind }, block, across) => kind === 'free' || across === block.width > block.height;

// Are the squares that a block enters empty, when it goes one step from `place`? Only those on its front side matter.
function canStep({ width, height }, block, place, dx, dy, squares) {
  const x = place % width, y = (place - x) / width;
  if (dx) {
    const front = dx > 0 ? x + block.width : x - 1;
    if (front < 0 || front >= width) return false;
    for (let row = y; row < y + block.height; row++) if (squares[row * width + front]) return false;
  } else {
    const front = dy > 0 ? y + block.height : y - 1;
    if (front < 0 || front >= height) return false;
    for (let column = x; column < x + block.width; column++) if (squares[front * width + column]) return false;
  }
  return true;
}

// All places where a block can slide to in one move. It stands on `squares` itself, so take it off first.
function reachOf(board, number, places, squares) {
  const { width } = board, block = board.blocks[number], start = places[number], found = [start];
  const across = canTurn(board, block, true), down = canTurn(board, block, false), before = squares[start];
  const paint = value => { for (let y = 0; y < block.height; y++) for (let x = 0; x < block.width; x++) squares[start + y * width + x] = value; };
  paint(0);
  for (let next = 0; next < found.length; next++) {
    const from = found[next];
    if (across && canStep(board, block, from, 1, 0, squares) && !found.includes(from + 1)) found.push(from + 1);
    if (across && canStep(board, block, from, -1, 0, squares) && !found.includes(from - 1)) found.push(from - 1);
    if (down && canStep(board, block, from, 0, 1, squares) && !found.includes(from + width)) found.push(from + width);
    if (down && canStep(board, block, from, 0, -1, squares) && !found.includes(from - width)) found.push(from - width);
  }
  paint(1);
  squares[start] = before;
  found.shift();
  return found;
}

// Looks at all positions one move away, then two moves away, and so on. visit(places, step) gets each one, where step
// is { before, move: [block, place], length }. It stops as soon as visit() gives true.
function explore(board, starts, visit, most = Infinity) {
  const seen = new Set(), queue = [];
  // Two positions are the same if they look the same. Blocks in a "line" board never change places with each other,
  // so there the list of places is enough, and that is faster.
  const nameOf = places => String.fromCharCode.apply(null, board.kind === 'line' ? places : fillSquares(board, places));
  for (const places of starts) {
    const name = nameOf(places), step = { length: 0 };
    if (seen.has(name)) continue;
    seen.add(name);
    queue.push({ places, step });
    if (visit(places, step)) return;
  }
  for (let next = 0; next < queue.length && queue.length < most; next++) {
    const { places, step } = queue[next], squares = fillSquares(board, places);
    queue[next] = null;                                    // its memory can be used again
    for (let number = 0; number < board.blocks.length; number++) {
      for (const place of reachOf(board, number, places, squares)) {
        const now = places.slice();
        now[number] = place;
        const name = nameOf(now);
        if (seen.has(name)) continue;
        seen.add(name);
        const newStep = { before: step, move: [number, place], length: step.length + 1 };
        queue.push({ places: now, step: newStep });
        if (visit(now, newStep)) return;
      }
    }
  }
}

// The shortest way out: a list of moves [block, place]
function shortestWay(board, places) {
  let end = null;
  explore(board, [places], (now, step) => { if (isOut(board, now)) end = step; return Boolean(end); });
  const moves = [];
  for (let step = end; step?.move; step = step.before) moves.unshift(step.move);
  return moves;
}
