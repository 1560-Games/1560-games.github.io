/*
  Mahjong, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  layouts.js: how the tiles are stacked. Every layout is a list of layers, from the table upwards. A layer is a list of
  blocks of tiles: [x, y, tiles next to each other, tiles below each other]. x and y are counted in half tiles, because
  a tile may lie on the middle of two or four others. The number of tiles must be even.
  Most layouts are higher than they are wide, so the tiles are as large as possible on a phone.
  Careful: a saved game knows its layout by its name, and its tiles by their place in the list. So never change a
  layout after it is released; add a new one instead.
*/

// A shape in rows with different widths, in the middle of a board that is `board` tiles wide
const rowsOf = (board, y, widths) => widths.map((width, row) => [board - width, y + 2 * row, width, 1]);

const LAYOUTS = {
  // Easy: about 50 tiles
  hill: [[[0, 0, 6, 6]], [[2, 3, 4, 3]], [[4, 5, 2, 1]]],
  cross: [[[2, 0, 4, 8], [0, 4, 1, 4], [10, 4, 1, 4]], [[3, 4, 3, 4]], [[5, 6, 1, 2]]],
  gate: [[[0, 0, 3, 6], [8, 0, 3, 6], [6, 4, 1, 2]], [[1, 2, 2, 4], [9, 2, 2, 4]]],
  // Medium: about 80 tiles
  pyramid: [[[0, 0, 6, 8]], [[2, 2, 4, 6]], [[4, 4, 2, 4]]],
  diamond: [rowsOf(8, 0, [2, 4, 6, 8, 8, 6, 4, 2]), rowsOf(8, 2, [2, 4, 6, 6, 4, 2]), rowsOf(8, 4, [2, 4, 4, 2]), rowsOf(8, 6, [2, 2])],
  ring: [[[0, 0, 7, 3], [0, 6, 2, 2], [10, 6, 2, 2], [0, 10, 7, 3]], [[1, 1, 6, 2], [1, 11, 6, 2]], [[3, 2, 4, 1], [3, 12, 4, 1]]],
  // Hard: 120 tiles
  temple: [[[0, 0, 8, 8]], [[2, 2, 6, 6]], [[4, 4, 4, 4]], [[6, 6, 2, 2]]],
  ship: [[[4, 0, 4, 2], [0, 4, 8, 6], [4, 16, 4, 2]], [[4, 2, 4, 2], [2, 6, 6, 4], [4, 14, 4, 2]], [[4, 6, 4, 4]]],
  bridges: [[[0, 0, 8, 3], [0, 7, 8, 3], [0, 14, 8, 3]], [[2, 1, 6, 2], [2, 8, 6, 2], [2, 15, 6, 2]], [[4, 2, 4, 1], [4, 9, 4, 1], [4, 16, 4, 1]]],
  // Expert: a whole set of 144 tiles
  mountain: [[[0, 0, 8, 9]], [[2, 2, 6, 7]], [[4, 4, 4, 5]], [[6, 6, 2, 3]], [[6, 7, 2, 2]]],
  jewel: [rowsOf(8, 0, [2, 4, 6, 8, 8, 8, 8, 6, 4, 2]), rowsOf(8, 1, [2, 4, 6, 8, 8, 8, 6, 4, 2]), rowsOf(8, 2, [2, 4, 6, 8, 8, 6, 4, 2])],
  fort: [[[0, 0, 8, 9]], [[0, 0, 3, 3], [10, 0, 3, 3], [4, 7, 4, 2], [0, 12, 3, 3], [10, 12, 3, 3]],
    [[1, 1, 2, 2], [11, 1, 2, 2], [4, 7, 4, 2], [1, 13, 2, 2], [11, 13, 2, 2]], [[2, 2, 1, 1], [12, 2, 1, 1], [2, 14, 1, 1], [12, 14, 1, 1]]],
  // The best known one of all: wide, so on a phone you enlarge it or turn the phone
  turtle: [[[2, 0, 12, 1], [6, 2, 8, 1], [4, 4, 10, 1], [2, 6, 12, 2], [4, 10, 10, 1], [6, 12, 8, 1], [2, 14, 12, 1], [0, 7, 1, 1], [26, 7, 2, 1]],
    [[8, 2, 6, 6]], [[10, 4, 4, 4]], [[12, 6, 2, 2]], [[13, 7, 1, 1]]],
  // Flat boards, for "Paths"
  flatEasy: [[[0, 0, 6, 8]]],
  flatMedium: [[[0, 0, 8, 9]]],
  flatHard: [[[0, 0, 8, 12]]]
};

// All tiles of a layout, from the table upwards, and which other tiles lie against them
const knownLayouts = {};
function readLayout(name) {
  if (!Object.hasOwn(LAYOUTS, name)) throw Error('There is no layout ' + name);
  return knownLayouts[name] ??= makeLayout(LAYOUTS[name]);
}

function makeLayout(layers) {
  const tiles = layers.flatMap((blocks, z) => blocks.flatMap(([x, y, wide, high]) =>
    Array.from({ length: wide * high }, (_, number) => ({ x: x + 2 * (number % wide), y: y + 2 * Math.floor(number / wide), z }))));
  tiles.sort((one, two) => one.z - two.z || one.y - two.y || one.x - two.x);
  const find = test => tiles.map(tile => tiles.flatMap((other, number) => (test(tile, other) ? [number] : [])));
  const besides = (tile, other) => tile.z === other.z && Math.abs(tile.y - other.y) < 2;
  return {
    tiles,
    width: Math.max(...tiles.map(({ x }) => x)) / 2 + 1,
    height: Math.max(...tiles.map(({ y }) => y)) / 2 + 1,
    layers: layers.length,
    above: find((tile, other) => other.z === tile.z + 1 && Math.abs(tile.x - other.x) < 2 && Math.abs(tile.y - other.y) < 2),
    left: find((tile, other) => besides(tile, other) && other.x === tile.x - 2),
    right: find((tile, other) => besides(tile, other) && other.x === tile.x + 2)
  };
}
