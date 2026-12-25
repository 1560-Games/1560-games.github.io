/*
  Nonogram, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  painter.js: draws the board with its numbers, and fills squares under your finger. logic-own-board.js uses PAINTER.
  All places are counted in squares. The numbers stand left of the rows and above the columns. On an enlarged board
  they stay in sight: paper.scrolled() says how far the board has moved, and the numbers move back just as far.
*/

const DIGIT = .56, LINE_HEIGHT = .78, ROOM = .25;       // the room for a number, counted in squares

// How wide is a number? A box in a colour needs a bit more room.
const widthOf = ({ length }, colours) => (length > 9 ? DIGIT * 1.5 : DIGIT) + (colours > 1 ? .16 : 0);

// How much room do the numbers need, left and above?
function marginsOf(board) {
  if (!board.margins) {
    const rows = board.clues.slice(0, board.height), columns = board.clues.slice(board.height);
    const left = rows.map(clue => (clue ?? []).reduce((sum, group) => sum + widthOf(group, board.colours) + .06, 0));
    board.margins = [Math.max(1, ...left) + ROOM, Math.max(1, ...columns.map(clue => (clue ?? []).length * LINE_HEIGHT)) + ROOM];
  }
  return board.margins;
}

// The place around some squares, for the ring of a hint
function placeOf(board, cells) {
  const [left, top] = marginsOf(board), first = cells[0], last = cells.at(-1), { width } = board;
  const [x, y] = [first % width, Math.floor(first / width)];
  return [left + x, top + y, last % width - x + 1, Math.floor(last / width) - y + 1];
}

/* ---------- Filling squares ---------- */

let stroke = null;       // { mark, first, instead, cells, along } while a finger is on the board
let chosenTool = 0;      // 0 is the first colour, then the second one if there is one, and then the cross

// Which square is here? -1 outside the board and under the numbers.
function cellAt(board, x, y) {
  const [left, top] = marginsOf(board), [movedX, movedY] = paper.scrolled().map(pixels => pixels / squareNow());
  if (x < left + movedX || y < top + movedY) return -1;
  const [column, row] = [Math.floor(x - left), Math.floor(y - top)];
  return column < board.width && row < board.height ? row * board.width + column : -1;
}
const squareNow = () => engine.squareSize();

// A stroke goes along one row or one column, and only changes squares that looked like the first one.
function goOn({ board: { width }, marks }, cell) {
  const { first, cells } = stroke;
  stroke.along ??= cell === first ? null : Math.floor(cell / width) === Math.floor(first / width) ? 'row' : 'column';
  if (!stroke.along) return;
  const step = stroke.along === 'row' ? 1 : width;
  const place = part => (stroke.along === 'row' ? part % width : Math.floor(part / width));
  const distance = place(cell) - place(first);
  cells.length = 0;
  for (let i = 0; i <= Math.abs(distance); i++) {
    const next = first + Math.sign(distance) * i * step;
    if (marks[next] === stroke.instead) cells.push(next);
  }
}

// Crosses for the empty squares of every line that is ready, if the player wants that
function crossesAfter({ board, marks }, [mark, ...cells]) {
  const next = marks.map((old, cell) => (cells.includes(cell) ? mark : old));
  const ready = board.lines.filter((line, number) => line.some(cell => cells.includes(cell)) && isLineDone(board, next, number));
  return [CROSS, ...new Set(ready.flat().filter(cell => !next[cell]))];
}

/* ---------- Drawing ---------- */

const [PAPER, THIN, THICK, FIRST, SECOND, CROSSED, INK, SOFT, STRIPE] = [0, 1, 2, 3, 4, 5, 6, 7, 8];     // numbers in LOOK.colours

const PAINTER = {
  size: ({ board }) => { const [left, top] = marginsOf(board); return [left + board.width + .08, top + board.height + .08]; },

  tool(number) { chosenTool = number; },

  touch(kind, x, y, state) {
    const { board, marks } = state;
    if (kind === 'cancel') stroke = null;
    const cell = kind === 'cancel' ? -1 : cellAt(board, x, y);
    if (kind.endsWith('down') && cell >= 0) {
      const wanted = kind === 'second down' || chosenTool >= board.colours ? CROSS : chosenTool + 1;
      stroke = { mark: marks[cell] === wanted ? 0 : wanted, first: cell, instead: marks[cell], cells: [cell], along: null };
    }
    if (!stroke) return null;
    if (cell >= 0) goOn(state, cell);
    if (!kind.endsWith('up')) return null;
    const group = [stroke.mark, ...stroke.cells], fills = stroke.mark && stroke.mark !== CROSS;
    stroke = null;
    return settings.autoCross && fills ? [group, crossesAfter(state, group)] : [group];
  },

  draw(context, square, { board, marks }) {
    const { width, height } = board, [left, top] = marginsOf(board).map(part => part * square);
    const now = stroke ? marks.map((mark, cell) => (stroke.cells.includes(cell) ? stroke.mark : mark)) : marks;
    const solved = RULES.isSolved({ board, marks: now }), colour = number => paper.colours[number];
    context.fillStyle = colour(PAPER);
    context.fillRect(0, 0, left + (width + 1) * square, top + (height + 1) * square);

    for (const [cell, mark] of now.entries()) {
      if (!mark || (mark === CROSS && solved)) continue;
      const x = left + cell % width * square, y = top + Math.floor(cell / width) * square;
      if (mark !== CROSS) {
        context.fillStyle = colour(mark === 1 ? FIRST : SECOND);
        if (solved) context.fillRect(x, y, square + .5, square + .5);       // no lines in between: a real picture
        else { context.beginPath(); context.roundRect(x + square * .06, y + square * .06, square * .88, square * .88, square * .1); context.fill(); }
        continue;
      }
      context.strokeStyle = colour(CROSSED);
      context.lineWidth = Math.max(1, square * .07);
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(x + square * .33, y + square * .33); context.lineTo(x + square * .67, y + square * .67);
      context.moveTo(x + square * .67, y + square * .33); context.lineTo(x + square * .33, y + square * .67);
      context.stroke();
    }
    if (!solved) {
      drawGrid(context, square, board, left, top, line => line % 5 !== 0, colour(THIN), 1);
      drawGrid(context, square, board, left, top, line => line % 5 === 0, colour(THICK), Math.max(1.5, square * .06));
    }
    drawClues(context, square, board, now, left, top);
  }
};

function drawGrid(context, square, { width, height }, left, top, wanted, colour, thickness) {
  context.strokeStyle = colour;
  context.lineWidth = thickness;
  context.lineCap = 'butt';
  context.beginPath();
  for (let x = 0; x <= width; x++) if (wanted(x)) { context.moveTo(left + x * square, top); context.lineTo(left + x * square, top + height * square); }
  for (let y = 0; y <= height; y++) if (wanted(y)) { context.moveTo(left, top + y * square); context.lineTo(left + width * square, top + y * square); }
  context.stroke();
}

function drawClues(context, square, board, marks, left, top) {
  const { width, height, clues, colours } = board, [movedX, movedY] = paper.scrolled(), colour = number => paper.colours[number];
  // A strip in the colour of the paper, so squares of an enlarged board go away under the numbers
  context.fillStyle = colour(PAPER);
  context.fillRect(movedX, movedY, left - 1, top + (height + 1) * square);
  context.fillRect(movedX, movedY, left + (width + 1) * square, top - 1);

  // Every second line gets a light stripe, and so do the lines under your finger
  const touched = stroke && [Math.floor(stroke.cells.at(-1) / width), height + stroke.cells.at(-1) % width];
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  for (const rowsNow of [true, false]) {
    context.save();
    context.beginPath();                                       // keeps the numbers out of the corner of the other ones
    if (rowsNow) context.rect(movedX, movedY + top, left, height * square); else context.rect(movedX + left, movedY, width * square, top);
    context.clip();
    for (const [number, clue] of clues.entries()) {
      const isRow = number < height;
      if (isRow !== rowsNow) continue;
      const place = isRow ? top + number * square : left + (number - height) * square, done = isLineDone(board, marks, number);
      if (number % 2 === (isRow ? 0 : height % 2) || touched?.includes(number)) {
        context.fillStyle = colour(touched?.includes(number) ? THIN : STRIPE);
        if (isRow) context.fillRect(movedX, place, left, square); else context.fillRect(place, movedY, square, top);
      }
      // From the board outwards, so the last number stands next to the board
      let distance = ROOM / 2;
      for (const group of [...(clue ?? [{ length: '?' }])].reverse()) {
        const size = isRow ? widthOf(group, colours) + .06 : LINE_HEIGHT, middle = (distance + size / 2) * square;
        const [x, y] = isRow ? [movedX + left - middle, place + square / 2] : [place + square / 2, movedY + top - middle];
        distance += size;
        let ink = colour(done || !clue ? SOFT : INK);
        if (colours > 1 && clue) {
          const boxWidth = (widthOf(group, colours) - .02) * square, boxHeight = (LINE_HEIGHT - .1) * square;
          context.globalAlpha = done ? .35 : 1;
          context.fillStyle = colour(group.colour === 1 ? FIRST : SECOND);
          context.beginPath();
          context.roundRect(x - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight, square * .12);
          context.fill();
          context.globalAlpha = 1;
          ink = colour(PAPER);
        }
        context.fillStyle = ink;
        context.font = `${done ? 500 : 700} ${square * .62}px ${paper.font}`;
        context.fillText(group.length, x, y + context.measureText('0').actualBoundingBoxAscent / 2);
      }
    }
    context.restore();
  }
}
