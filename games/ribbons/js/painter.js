/*
  Ribbons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  painter.js: draws the board, and turns a finger on it into a ribbon. logic-own-board.js uses PAINTER.
  All places are counted in squares: x = 1.5 is one and a half square from the left.
*/

/* ---------- Where is everything? ---------- */

const ROW_HEIGHT = Math.sqrt(3) / 2;       // rows of hexagons fit into each other
const EDGE = 0.55;                         // the open edge around a board of the kind "wrap"

const edgeOf = shape => (shape.kind === 'wrap' ? EDGE : 0);

// The middle of a square or hexagon
function centreOf({ width, kind }, cell) {
  const x = cell % width, y = Math.floor(cell / width);
  if (kind === 'hex') return [x + .5 + (y % 2) / 2, (y + .5) * ROW_HEIGHT + .08];
  const edge = kind === 'wrap' ? EDGE : 0;
  return [x + .5 + edge, y + .5 + edge];
}

// The place for the ring of a hint
const placeOf = (shape, cell) => { const [x, y] = centreOf(shape, cell); return [x - .5, y - .5, 1, 1]; };

// Which square is here? -1 on a line between two, so that a finger near a corner does not take a square by accident.
// Past an open edge you come in again on the other side.
function cellAt(shape, x, y, reach = .42) {
  if (shape.kind === 'wrap') {
    x = (x - EDGE + shape.width) % shape.width + EDGE;
    y = (y - EDGE + shape.height) % shape.height + EDGE;
  }
  for (let cell = 0; cell < shape.count; cell++) {
    const [centreX, centreY] = centreOf(shape, cell);
    if (Math.abs(x - centreX) < reach && Math.abs(y - centreY) < reach) return cell;
  }
  return -1;
}

/* ---------- The ribbon under your finger ---------- */

let pulling = null;      // { colour, cells, at: [x, y], moved } while a finger is on the board

// Lets the ribbon go to a square, if that is possible
function pullTo({ shape, dots }, cell) {
  const { cells, colour } = pulling;
  if (cells.includes(cell)) {                                   // back over itself: it gets shorter
    if (cell !== cells.at(-1)) pulling.moved = true;
    cells.length = cells.indexOf(cell) + 1;
    return;
  }
  const isEnd = cells.length > 1 && dots[cells.at(-1)] === colour;
  const free = square => dots[square] < 0 && !cells.includes(square);
  if (isEnd || !(free(cell) || dots[cell] === colour)) return;
  const near = shape.neighbours[cells.at(-1)];
  if (!near.includes(cell)) {                                   // past a corner: take the square in between
    const between = near.find(square => free(square) && shape.neighbours[square].includes(cell));
    if (between === undefined) return;
    cells.push(between);
  }
  cells.push(cell);
  pulling.moved = true;
}

function startPulling(state, x, y) {
  const cell = cellAt(state.shape, x, y, .5);
  if (cell < 0) return null;
  if (state.dots[cell] >= 0) return { colour: state.dots[cell], cells: [cell], at: [x, y], moved: false };
  const colour = state.paths.findIndex(path => path.includes(cell));
  if (colour < 0) return null;
  const path = state.paths[colour];
  return { colour, cells: path.slice(0, path.indexOf(cell) + 1), at: [x, y], moved: false };
}

/* ---------- Drawing ---------- */

const [CELL, WALL, TEXT] = [0, 1, 2], FIRST_COLOUR = 3;         // numbers in LOOK.colours

const PAINTER = {
  size({ shape }) {
    if (shape.kind === 'hex') return [shape.width + .5, (shape.height - 1) * ROW_HEIGHT + 1.16];
    return [shape.width + 2 * edgeOf(shape), shape.height + 2 * edgeOf(shape)];
  },

  // On a dot, a new ribbon starts. On a ribbon, you go on from that square. A tap on a dot takes its ribbon away.
  touch(kind, x, y, state) {
    if (kind === 'down') pulling = startPulling(state, x, y);
    if (kind === 'cancel') pulling = null;
    if (!pulling) return null;
    // The finger may have jumped, so look at all places in between
    const [fromX, fromY] = pulling.at, steps = Math.ceil(Math.hypot(x - fromX, y - fromY) / .1);
    for (let step = 1; step <= steps; step++) {
      const cell = cellAt(state.shape, fromX + (x - fromX) * step / steps, fromY + (y - fromY) * step / steps);
      if (cell >= 0) pullTo(state, cell);
    }
    pulling.at = [x, y];
    if (kind !== 'up') return null;
    const { colour, cells, moved } = pulling;
    pulling = null;
    return moved || state.dots[cells[0]] === colour && cells.length === 1 ? [colour, ...cells] : null;
  },

  draw(context, square, state) {
    const { shape, dots } = state, at = cell => centreOf(shape, cell).map(part => part * square);
    const showsPull = pulling?.moved;
    const paths = showsPull ? layPath(state.paths, pulling.colour, pulling.cells) : state.paths;
    const colourOf = colour => paper.colours[FIRST_COLOUR + colour];
    const owner = Array(shape.count).fill(-1);
    paths.forEach((path, colour) => { if (path.length > 1) for (const cell of path) owner[cell] = colour; });

    if (shape.kind === 'wrap') drawOpenEdge(context, square, shape);
    for (let cell = 0; cell < shape.count; cell++) {
      cellPath(context, square, shape, at(cell));
      context.fillStyle = paper.colours[CELL];
      context.fill();
      if (owner[cell] < 0) continue;
      context.globalAlpha = .28;                                // a square with a ribbon gets a little of its colour
      context.fillStyle = colourOf(owner[cell]);
      context.fill();
      context.globalAlpha = 1;
    }
    drawWalls(context, square, shape, at);
    for (const [colour, path] of paths.entries()) if (path.length > 1) drawRibbon(context, square, shape, path.map(at), colourOf(colour));

    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.font = `700 ${square * .36}px ${paper.font}`;
    for (const [cell, colour] of dots.entries()) {
      if (colour < 0) continue;
      const [x, y] = at(cell);
      context.fillStyle = colourOf(colour);
      context.beginPath();
      context.arc(x, y, square * .36, 0, 2 * Math.PI);
      context.fill();
      if (!settings.numbers) continue;
      const { actualBoundingBoxAscent: height } = context.measureText('0');
      context.fillStyle = paper.colours[TEXT];
      context.fillText(colour + 1, x, y + height / 2);
    }
    if (pulling) {                                              // a glow around your finger, so you see what you hold
      const [x, y] = at(pulling.cells.at(-1));
      context.globalAlpha = .3;
      context.fillStyle = colourOf(pulling.colour);
      context.beginPath();
      context.arc(x, y, square * .8, 0, 2 * Math.PI);
      context.fill();
      context.globalAlpha = 1;
    }
  }
};

// The outline of a square with round corners, or of a hexagon
function cellPath(context, square, shape, [x, y]) {
  context.beginPath();
  if (shape.kind !== 'hex') return context.roundRect(x - square * .47, y - square * .47, square * .94, square * .94, square * .12);
  for (let corner = 0; corner < 6; corner++) {
    const angle = (corner + .5) * Math.PI / 3;
    context.lineTo(x + Math.cos(angle) * square * .55, y + Math.sin(angle) * square * .55);
  }
  context.closePath();
}

function drawWalls(context, square, shape, at) {
  context.strokeStyle = paper.colours[WALL];
  context.lineWidth = square * .13;
  context.lineCap = 'round';
  context.beginPath();
  for (const [cell, wall] of [...shape.walls].entries()) {
    const [x, y] = at(cell), half = square / 2;
    if (wall & 1) { context.moveTo(x + half, y - half); context.lineTo(x + half, y + half); }
    if (wall & 2) { context.moveTo(x - half, y + half); context.lineTo(x + half, y + half); }
  }
  context.stroke();
}

// Small arrows all around say that you can go out there
function drawOpenEdge(context, square, { width, height }) {
  context.strokeStyle = paper.colours[WALL];
  context.globalAlpha = .45;
  context.lineWidth = Math.max(1, square * .05);
  context.lineCap = context.lineJoin = 'round';
  context.beginPath();
  const arrow = (x, y, dx, dy) => {
    const [tipX, tipY] = [(x + dx * .1) * square, (y + dy * .1) * square], [backX, backY] = [(x - dx * .06) * square, (y - dy * .06) * square];
    context.moveTo(backX - dy * square * .16, backY - dx * square * .16);
    context.lineTo(tipX, tipY);
    context.lineTo(backX + dy * square * .16, backY + dx * square * .16);
  };
  for (let x = 0; x < width; x++) { arrow(x + .5 + EDGE, EDGE / 2, 0, -1); arrow(x + .5 + EDGE, height + EDGE * 1.5, 0, 1); }
  for (let y = 0; y < height; y++) { arrow(EDGE / 2, y + .5 + EDGE, -1, 0); arrow(width + EDGE * 1.5, y + .5 + EDGE, 1, 0); }
  context.stroke();
  context.globalAlpha = 1;
}

// A thick line with a thin lighter line on it, like the thread in a ribbon
function drawRibbon(context, square, shape, points, colour) {
  context.beginPath();
  context.moveTo(...points[0]);
  for (let place = 1; place < points.length; place++) {
    const [fromX, fromY] = points[place - 1], [x, y] = points[place];
    const far = Math.max(Math.abs(x - fromX), Math.abs(y - fromY)) > square * 1.5;
    if (far) {                                                  // out at one side, and in again at the other
      const [dx, dy] = [-Math.sign(x - fromX) * square * 1.02, -Math.sign(y - fromY) * square * 1.02];
      context.lineTo(fromX + dx, fromY + dy);
      context.moveTo(x - dx, y - dy);
    }
    context.lineTo(x, y);
  }
  context.lineCap = context.lineJoin = 'round';
  context.strokeStyle = colour;
  context.lineWidth = square * .4;
  context.stroke();
  context.strokeStyle = '#fff';
  context.globalAlpha = .4;
  context.lineWidth = Math.max(1, square * .05);
  context.stroke();
  context.globalAlpha = 1;
}
