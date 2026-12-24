/*
  Block puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  hints.js: a simple computer player that looks for a good move.
  Like shapes.js it knows nothing about the page or about saving.
  A move is always { slot, drawing, place }: which shape, how it is turned, and where it goes.
*/

// Judges a board: lower is better. It counts the edges between full and empty squares,
// because a ragged board is hard to fill, and adds something for every full square. In Dig every lock that is left counts too.
function roughness({ size, isInside }, board) {
  let edges = 0, full = 0, locks = 0;
  for (let cell = 0; cell < board.length; cell++) {
    if (!isInside[cell]) continue;
    const here = board[cell] !== 0;
    if (here) full++;
    if (isLocked(board[cell])) locks += board[cell] % 2 + 1;
    if (cell % size < size - 1 && isInside[cell + 1] && here !== (board[cell + 1] !== 0)) edges++;
    if (isInside[cell + size] && here !== (board[cell + size] !== 0)) edges++;
  }
  return edges + full * 0.6 + locks * 3;
}

// All moves you can make now, the best looking one first.
function rankMoves(layout, board, tray, turning) {
  const moves = [];
  tray.forEach((shape, slot) => {
    if (shape === null) return;
    for (const drawing of turning ? SHAPE_TURNS[shape] : [shape]) {
      for (const place of placesFor(layout, board, drawing)) {
        moves.push({ slot, drawing, place, value: roughness(layout, boardAfter(layout, board, place.cells, 1).board) });
      }
    }
  });
  return moves.sort((a, b) => a.value - b.value);
}

// The hint for most modes: the best looking move that still leaves room for your other shapes.
// Only the top 15 are checked, to keep it quick.
function findGoodMove(layout, board, tray, turning) {
  const moves = rankMoves(layout, board, tray, turning);
  const leavesRoom = ({ slot, place }) =>
    canPlaceAll(layout, boardAfter(layout, board, place.cells, 1).board, tray.filter((shape, i) => shape !== null && i !== slot));
  return moves.slice(0, 15).find(leavesRoom) ?? moves[0];
}

// The hint for Clear: looks for a first move after which the board can be emptied completely.
// It tries everything, but gives up at the time `deadline` (in milliseconds, like Date.now()).
// Returns null if nothing was found.
function findClearingMove(layout, board, tray, deadline) {
  const left = tray.filter(shape => shape !== null).reduce((sum, shape) => sum + SHAPES[shape].tiles.length, 0);
  if (Date.now() > deadline || !canStillClear(layout, board, left)) return null;
  const tried = new Set();                       // two equal shapes only need to be tried once
  for (let slot = 0; slot < tray.length; slot++) {
    const drawing = tray[slot];
    if (drawing === null || tried.has(drawing)) continue;
    tried.add(drawing);
    const others = tray.map((shape, i) => (i === slot ? null : shape));
    for (const place of placesFor(layout, board, drawing)) {
      const after = boardAfter(layout, board, place.cells, 1).board;
      if (after.every(id => id === 0) || findClearingMove(layout, after, others, deadline)) return { slot, drawing, place };
    }
  }
  return null;
}

// A quick check that saves a lot of searching. A full square only goes away when its row or
// its column gets full. If both have more gaps than we have squares left, it can never work.
function canStillClear(layout, board, squaresLeft) {
  const gaps = new Map(layout.lines.map(line => [line, line.filter(cell => board[cell] === 0).length]));
  return board.every((id, cell) => id === 0 || layout.linesAt[cell].some(line => gaps.get(line) <= squaresLeft));
}
