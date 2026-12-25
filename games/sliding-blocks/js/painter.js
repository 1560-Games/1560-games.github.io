/*
  Sliding blocks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  painter.js: draws the board, and lets a block follow your finger. logic-own-board.js uses PAINTER.
  All places are counted in squares, and the frame around the board is EDGE wide.
*/

const EDGE = .4;

// The place of a block on the picture, for the ring of a hint
const placeOf = ({ width, blocks }, number, place) =>
  [place % width + EDGE, Math.floor(place / width) + EDGE, blocks[number].width, blocks[number].height];

/* ---------- The block under your finger ---------- */

let held = null;         // { number, x, y, grabX, grabY }: where the block is now, and where your finger holds it

// Which block is here? -1 if there is none.
function blockAt({ board, places }, x, y) {
  return board.blocks.findIndex((block, number) => {
    const [left, top, width, height] = placeOf(board, number, places[number]);
    return x >= left && x < left + width && y >= top && y < top + height;
  });
}

// Does the held block fit with its corner at (x, y)? These can lie between two squares.
function fits({ board }, squares, x, y) {
  const { width, height } = board, block = board.blocks[held.number], small = .001;
  if (x < -small || y < -small || x + block.width > width + small || y + block.height > height + small) return false;
  for (let row = Math.floor(y + small); row < y + block.height - small; row++) {
    for (let column = Math.floor(x + small); column < x + block.width - small; column++) if (squares[row * width + column]) return false;
  }
  return true;
}

// Brings the held block to the finger in small steps, so it never jumps over another block.
// Sideways it may slip into a gap when it is nearly in front of it.
function follow(state, fingerX, fingerY) {
  const { board, places } = state, block = board.blocks[held.number], STEP = .1, SLIP = .4;
  const others = { ...board, blocks: board.blocks.filter((_, number) => number !== held.number) };
  const squares = fillSquares(others, places.filter((_, number) => number !== held.number));
  const target = { x: fingerX - held.grabX, y: fingerY - held.grabY };
  for (let steps = 0, moved = true; moved && steps < 200; steps++) {
    moved = false;
    for (const [along, aside] of [['x', 'y'], ['y', 'x']]) {
      const left = target[along] - held[along];
      if (!canTurn(board, block, along === 'x') || Math.abs(left) < .001) continue;
      const next = { [along]: held[along] + Math.max(-STEP, Math.min(STEP, left)), [aside]: held[aside] };
      if (!fits(state, squares, next.x, next.y)) {
        next[aside] = Math.round(held[aside]);
        if (Math.abs(next[aside] - held[aside]) > SLIP || !fits(state, squares, next.x, next.y)) {
          // The last bit up to the block in the way
          const against = { [along]: Math.round(held[along]), [aside]: held[aside] };
          if (Math.abs(against[along] - held[along]) < STEP && fits(state, squares, against.x, against.y)) held[along] = against[along];
          continue;
        }
      }
      moved = Math.abs(next.x - held.x) + Math.abs(next.y - held.y) > .001;
      Object.assign(held, next);
    }
  }
}

/* ---------- Drawing ---------- */

const [TRAY, HOLLOW, MAIN, LYING, STANDING, SQUARE, STONE, MARK, ARROW] = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // numbers in LOOK.colours

const PAINTER = {
  motionTime: .22,

  size: ({ board }) => [board.width + 2 * EDGE, board.height + 2 * EDGE],

  touch(kind, x, y, state) {
    if (kind === 'down') {
      const number = blockAt(state, x, y);
      if (number < 0) return null;
      const [left, top] = placeOf(state.board, number, state.places[number]).map(part => part - EDGE);
      held = { number, x: left, y: top, grabX: x - left, grabY: y - top };
    }
    if (kind === 'cancel') held = null;
    if (!held) return null;
    follow(state, x, y);
    if (kind !== 'up') return null;
    const { number } = held, place = Math.round(held.y) * state.board.width + Math.round(held.x);
    held = null;
    return place === state.places[number] ? null : [number, place];
  },

  draw(context, square, { board, places }, motion) {
    const { width, height, blocks, stones } = board, colour = number => paper.colours[number];
    const box = (x, y, w, h, gap, round) => {
      context.beginPath();
      context.roundRect((x + EDGE + gap) * square, (y + EDGE + gap) * square, (w - 2 * gap) * square, (h - 2 * gap) * square, round * square);
    };
    context.fillStyle = colour(TRAY);
    context.fillRect(0, 0, (width + 2 * EDGE) * square, (height + 2 * EDGE) * square);
    context.fillStyle = colour(HOLLOW);
    box(0, 0, width, height, 0, .12);
    context.fill();
    context.strokeStyle = colour(TRAY);                                                  // thin lines between the squares
    context.globalAlpha = .25;
    context.lineWidth = Math.max(1, square * .02);
    context.beginPath();
    for (let x = 1; x < width; x++) { context.moveTo((x + EDGE) * square, EDGE * square); context.lineTo((x + EDGE) * square, (height + EDGE) * square); }
    for (let y = 1; y < height; y++) { context.moveTo(EDGE * square, (y + EDGE) * square); context.lineTo((width + EDGE) * square, (y + EDGE) * square); }
    context.stroke();
    context.globalAlpha = 1;
    drawExit(context, square, board, Math.floor(places[0] / width));

    for (const cell of stones) {
      context.fillStyle = colour(STONE);
      box(cell % width, Math.floor(cell / width), 1, 1, .05, .3);
      context.fill();
    }
    blocks.forEach((block, number) => {
      let x = places[number] % width, y = Math.floor(places[number] / width);
      if (motion) {
        const from = motion.from.places[number], part = 1 - (1 - motion.part) ** 2;      // fast at first, then slower
        x = from % width + (x - from % width) * part;
        y = Math.floor(from / width) + (y - Math.floor(from / width)) * part;
      }
      if (held?.number === number) ({ x, y } = held);
      if (!number && !held && !motion && isOut(board, places)) {                         // it sticks out of the exit
        if (board.kind === 'line') x += EDGE; else y += EDGE;
      }
      const kind = !number ? MAIN : block.width > block.height ? LYING : block.width < block.height ? STANDING : SQUARE;
      context.fillStyle = colour(kind);
      box(x, y, block.width, block.height, .05, .16);
      context.fill();
      drawGrip(context, square, board, block, number, x + EDGE + block.width / 2, y + EDGE + block.height / 2);
    });
  }
};

// The gap in the frame where the main block must go, with an arrow
function drawExit(context, square, { width, height, kind, blocks: [block] }, row) {
  const [x, y, w, h] = kind === 'line' ? [width + EDGE - .04, row + EDGE, EDGE + .04, 1]
    : [(width - block.width) / 2 + EDGE, height + EDGE - .04, block.width, EDGE + .04];
  context.fillStyle = paper.colours[HOLLOW];
  context.fillRect(x * square, y * square, w * square, h * square);
  context.fillStyle = paper.colours[ARROW];
  const [middleX, middleY, size] = [(x + w / 2) * square, (y + h / 2) * square, square * .12];
  context.beginPath();
  for (const [along, aside] of [[1, 0], [-1, -1.3], [-1, 1.3]]) {
    context.lineTo(middleX + (kind === 'line' ? along : aside) * size, middleY + (kind === 'line' ? aside : along) * size);
  }
  context.fill();
}

// Lines along the way a block slides. The main block has an arrow instead.
function drawGrip(context, square, { kind }, block, number, x, y) {
  context.strokeStyle = paper.colours[MARK];
  context.lineCap = context.lineJoin = 'round';
  context.lineWidth = Math.max(1.5, square * .06);
  context.beginPath();
  if (!number) {
    const [dx, dy] = kind === 'line' ? [1, 0] : [0, 1], size = square * .26;
    context.moveTo((x * square) - dx * size, y * square - dy * size);
    context.lineTo(x * square + dx * size, y * square + dy * size);
    for (const side of [-1, 1]) {
      context.moveTo(x * square + dx * size, y * square + dy * size);
      context.lineTo(x * square + (dx * .25 + dy * side * .75) * size, y * square + (dy * .25 + dx * side * .75) * size);
    }
    context.lineWidth *= 1.5;
  } else if (kind === 'line') {
    const lying = block.width > block.height, half = (Math.max(block.width, block.height) / 2 - .4) * square;
    for (const side of [-.12, .12]) {
      const [dx, dy] = lying ? [half, 0] : [0, half], [sideX, sideY] = lying ? [0, side * square] : [side * square, 0];
      context.moveTo(x * square - dx + sideX, y * square - dy + sideY);
      context.lineTo(x * square + dx + sideX, y * square + dy + sideY);
    }
  } else {
    context.arc(x * square, y * square, square * .1, 0, 2 * Math.PI);
  }
  context.stroke();
}
