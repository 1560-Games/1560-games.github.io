/*
  Sliding blocks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the moves, the end and the hints. logic-own-board.js uses RULES.

  A state is { board, places }: the board of blocks.js, and for every block the square of its upper left corner.
  A move is [block, place]: the number of a block and where it goes. Block 0 is the one that must get out.
*/

const RULES = {
  start: id => readBoard(id),

  apply({ board, places }, [number, place]) {
    if (!reachOf(board, number, places, fillSquares(board, places)).includes(place)) return null;
    return { board, places: places.with(number, place) };
  },

  isSolved: ({ board, places }) => isOut(board, places),

  // The first move of the shortest way out. We remember it, because the screen may ask twice.
  hint(state) {
    if (!knownHints.has(state)) {
      const { board, places } = state, [move] = shortestWay(board, places);
      knownHints.set(state, move ? { move, place: placeOf(board, move[0], places[move[0]]) } : null);
    }
    return knownHints.get(state);
  }
};
const knownHints = new WeakMap();      // forgets a state by itself when nobody uses it any more
