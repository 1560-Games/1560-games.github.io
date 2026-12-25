/*
  Mahjong, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  painter.js: draws the stacks of tiles, and picks the tile under your finger. logic-own-board.js uses PAINTER.
  All places are counted in tiles: one is the width of a tile. A tile is HIGH high.
  Every layer lies a little more to the left and higher than the one below it, so you can see that it is on top.
*/

const HIGH = 4 / 3, RISE_X = .13, RISE_Y = .15, MARGIN = .12, PATH_MARGIN = .4;
const [TILE, SIDE, OUTLINE, BACK, PICKED, REFUSED] = [0, 1, 2, 3, 4, 5];   // numbers in LOOK.colours

const isFlat = layout => layout.layers === 1;                       // the boards for "Paths" need room for a line around them
const marginOf = layout => (isFlat(layout) ? PATH_MARGIN : MARGIN);

// The upper left corner of a tile
function cornerOf(layout, tile) {
  const { x, y, z } = layout.tiles[tile], margin = marginOf(layout), top = layout.layers - 1;
  return [margin + x / 2 + (top - z) * RISE_X, margin + y / 2 * HIGH + (top - z) * RISE_Y];
}

// The place for the ring of a hint
const placeOf = (layout, tile) => [...cornerOf(layout, tile), 1, HIGH];

let pickedTile = null;       // the tile you tapped first
let refusedTile = null;      // a tile you tapped that cannot go yet

// The highest tile here, or -1
function tileAt({ layout, gone }, x, y) {
  return layout.tiles.findLastIndex((_, tile) => {
    if (gone[tile]) return false;
    const [left, top] = cornerOf(layout, tile);
    return x >= left && x < left + 1 && y >= top && y < top + HIGH;
  });
}

const PAINTER = {
  motionTime: .3,
  showTaps: true,

  size({ layout }) {
    const margin = marginOf(layout), top = layout.layers - 1;
    return [layout.width + 2 * margin + (top + 1) * RISE_X, layout.height * HIGH + 2 * margin + (top + 1) * RISE_Y];
  },

  // First one tile and then the other one. A tap on the same tile puts it back.
  touch(kind, x, y, state) {
    if (kind === 'cancel') pickedTile = refusedTile = null;
    if (kind !== 'down') return null;
    const tile = tileAt(state, x, y), first = pickedTile, { layout, kind: rules, faces, gone } = state;
    pickedTile = refusedTile = null;
    if (tile < 0 || tile === first) return null;
    if (rules !== 'paths' && !isFree(layout, gone, tile)) { refusedTile = tile; pickedTile = first; return null; }
    if (first !== null && isPair(rules, faces[first], faces[tile])) {
      if (canGo(state, first, tile)) return [first, tile];
      refusedTile = tile;                                   // the same face, but no line can join them
    }
    pickedTile = tile;
    return null;
  },

  draw(context, square, state, motion) {
    const { layout, kind, faces, gone } = state;
    if (pickedTile !== null && gone[pickedTile]) pickedTile = null;
    if (refusedTile !== null && gone[refusedTile]) refusedTile = null;
    layout.tiles.forEach((_, tile) => {
      // Tiles that go or come back fade while they do
      const before = motion ? motion.from.gone[tile] : gone[tile];
      if (gone[tile] && before) return;
      context.globalAlpha = before === gone[tile] ? 1 : gone[tile] ? 1 - motion.part : motion.part;
      const free = kind === 'paths' || isFree(layout, gone, tile);
      const [x, y] = cornerOf(layout, tile).map(part => part * square);
      drawTile(context, square, x, y, faces[tile], {
        colour: tile === pickedTile ? PICKED : kind === 'hidden' && !free && !gone[tile] ? BACK : TILE,
        hidden: kind === 'hidden' && !free && !gone[tile],
        dimmed: settings.dimmed && !free && !gone[tile],
        refused: tile === refusedTile,
        height: layout.tiles[tile].z,
        depth: layout.layers - 1 - layout.tiles[tile].z
      });
    });
    context.globalAlpha = 1;
    if (motion && kind === 'paths') drawPath(context, square, state, motion);
  }
};

function drawTile(context, square, x, y, face, { colour, hidden, dimmed, refused, height, depth }) {
  const round = square * .11, wide = square * .98, high = square * HIGH * .985;
  const box = (dx, dy) => { context.beginPath(); context.roundRect(x + dx, y + dy, wide, high, round); };
  if (height) {                                             // a shadow on the tiles below
    context.fillStyle = 'rgb(30 15 50 / .3)';
    box(square * .24, square * .26);
    context.fill();
  }
  context.fillStyle = paper.colours[SIDE];                  // the thickness, to the right and below
  box(square * RISE_X, square * RISE_Y);
  context.fill();
  box(square * RISE_X / 2, square * RISE_Y / 2);
  context.fill();
  context.fillStyle = paper.colours[colour];
  box(0, 0);
  context.fill();
  if (depth && colour !== PICKED) {                         // the lower a tile lies, the darker it is
    context.fillStyle = `rgb(120 85 30 / ${depth * .11})`;
    context.fill();
  }
  context.strokeStyle = paper.colours[refused ? REFUSED : OUTLINE];
  context.lineWidth = refused ? square * .08 : Math.max(1, square * .025);
  context.stroke();
  if (!hidden) drawFace(context, face, x + wide / 2, y + high / 2, square);
  if (dimmed) {
    context.fillStyle = 'rgb(30 20 60 / .35)';
    box(0, 0);
    context.fill();
  }
}

// The line between the two tiles that go away
function drawPath(context, square, { layout, gone }, { from, part }) {
  const pair = gone.flatMap((isGone, tile) => (isGone && !from.gone[tile] ? [tile] : []));
  const corners = pair.length === 2 && pathBetween(layout, from.gone, ...pair);
  if (!corners) return;                                     // for example with undo
  const margin = marginOf(layout), inside = (value, size) => Math.max(-.7, Math.min(size - .3, value));
  context.strokeStyle = paper.colours[PICKED];
  context.globalAlpha = 1 - part ** 3;
  context.lineWidth = square * .14;
  context.lineCap = context.lineJoin = 'round';
  context.beginPath();
  for (const [x, y] of corners) context.lineTo((margin + inside(x, layout.width) + .5) * square, (margin + (inside(y, layout.height) + .5) * HIGH) * square);
  context.stroke();
  context.globalAlpha = 1;
}
