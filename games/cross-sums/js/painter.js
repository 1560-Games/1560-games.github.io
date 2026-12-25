/*
  1560 Games Cross sums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  painter.js: draws the board, picks a square and types a digit in it. logic-own-board.js uses PAINTER.
  All places are counted in squares.
*/

const EDGE = .04;             // a little room for the thick line around the board
let pickedCell = -1;              // the square that you type in, or -1
let writesNotes = false;      // do the digits become small notes?

const placeOf = ({ width }, cell) => [EDGE + cell % width, EDGE + Math.floor(cell / width), 1, 1];

// The first white square on the way, or -1. The arrow keys jump over dark squares.
function nextSquare({ width, height, solution }, from, stepX, stepY) {
  let x = from % width + stepX, y = Math.floor(from / width) + stepY;
  for (; x >= 0 && y >= 0 && x < width && y < height; x += stepX, y += stepY) if (solution[y * width + x]) return y * width + x;
  return -1;
}
const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

const [PAPER, LINE, STRONG, DARK, ON_DARK, SOFT_ON_DARK, WRONG_ON_DARK, INK, WRONG, PEER, SAME, NOTE, EVENS] = Array(13).keys();   // numbers in LOOK.colours

const PAINTER = {
  size: ({ board: { width, height } }) => [width + 2 * EDGE, height + 2 * EDGE],

  touch(kind, x, y, { board }) {
    if (kind === 'cancel') pickedCell = -1;
    if (!kind.endsWith('down')) return;
    const column = Math.floor(x - EDGE), row = Math.floor(y - EDGE), cell = row * board.width + column;
    writesNotes = kind === 'second down';               // logic-screen.js does this when the button Notes is on
    pickedCell = column >= 0 && column < board.width && board.solution[cell] ? cell : -1;
  },

  key(key, { board, digits, notes }) {
    if (key === 'Enter') writesNotes = !writesNotes;
    if (ARROWS[key]) {
      const next = pickedCell < 0 ? board.solution.findIndex(Boolean) : nextSquare(board, pickedCell, ...ARROWS[key]);
      if (next >= 0) pickedCell = next;
    }
    if (pickedCell < 0) return;
    if (key === 'Backspace' || key === '0') return digits[pickedCell] || notes[pickedCell] ? [pickedCell, 0] : null;
    if (key < '1' || key > '9') return;
    const digit = Number(key);
    if (writesNotes) return [pickedCell, digit, 'note'];
    return [pickedCell, digits[pickedCell] === digit ? 0 : digit];            // the same digit again takes it away
  },

  draw(context, square, state) {
    const { board, digits, notes } = state, { width, height, solution, runs, runsOf } = board, colour = number => paper.colours[number];
    const solved = RULES.isSolved(state), states = runs.map((_, number) => stateOfRun(board, digits, number));
    const near = new Set(solved || pickedCell < 0 ? [] : runsOf[pickedCell].flatMap(number => runs[number].cells));
    context.translate(EDGE * square, EDGE * square);
    context.fillStyle = colour(STRONG);
    context.fillRect(-EDGE * square, -EDGE * square, (width + 2 * EDGE) * square, (height + 2 * EDGE) * square);

    for (const cell of solution.keys()) {
      context.save();
      context.translate(cell % width * square, Math.floor(cell / width) * square);
      const isWhite = solution[cell] > 0;
      context.fillStyle = colour(!isWhite ? DARK : solved ? PAPER : cell === pickedCell ? SAME : near.has(cell) ? PEER : PAPER);
      context.fillRect(0, 0, square, square);
      context.strokeStyle = colour(isWhite ? LINE : DARK);
      context.lineWidth = Math.max(1, square * .025);
      context.strokeRect(0, 0, square, square);
      if (isWhite) {
        if (board.showsEven && solution[cell] % 2 === 0) drawEven(context, square);
        const isWrong = !solved && digits[cell] && runsOf[cell].some(number => states[number] === 'wrong');
        if (digits[cell]) write(context, digits[cell], square / 2, square / 2, square * .66, colour(isWrong ? WRONG : INK), 600);
        else drawNotes(context, square, notes[cell]);
      }
      context.restore();
    }
    drawTotals(context, square, board, states);
    context.strokeStyle = colour(STRONG);
    context.lineWidth = Math.max(1, square * .05);
    context.strokeRect(0, 0, width * square, height * square);
    if (!solved) showGroups(state);
  }
};

// Writes in the exact middle of a place: the browser's own "middle" is a bit too low for digits
function write(context, text, x, y, size, colour, weight) {
  context.font = `${weight} ${size}px ${paper.font}`;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.fillStyle = colour;
  context.fillText(text, x, y + context.measureText('0').actualBoundingBoxAscent / 2);
}

function drawNotes(context, square, mask) {
  for (const digit of digitsIn(mask)) {
    const x = (digit - 1) % 3, y = Math.floor((digit - 1) / 3);
    write(context, digit, square * (.2 + x * .3), square * (.2 + y * .3), square * .29, paper.colours[NOTE], 600);
  }
}

// A ring for an even digit
function drawEven(context, square) {
  context.strokeStyle = paper.colours[EVENS];
  context.lineWidth = Math.max(1.5, square * .06);
  context.beginPath();
  context.arc(square / 2, square / 2, square * .42, 0, 2 * Math.PI);
  context.stroke();
}

// The totals, in the dark squares. The one at the top right is for the row to its right, the one at the bottom left for the
// column below it.
function drawTotals(context, square, { width, runs }, states) {
  for (const cell of new Set(runs.map(({ clueAt }) => clueAt))) {
    const x = cell % width * square, y = Math.floor(cell / width) * square;
    context.strokeStyle = paper.colours[SOFT_ON_DARK];
    context.lineWidth = Math.max(1, square * .025);
    context.beginPath();
    context.moveTo(x + square * .06, y + square * .06);
    context.lineTo(x + square * .94, y + square * .94);
    context.stroke();
  }
  for (const [number, { clueAt, across, total, isHidden }] of runs.entries()) {
    const text = isHidden ? '?' : String(total), size = square * (text.length > 3 ? .29 : text.length > 2 ? .33 : .39);
    const x = (clueAt % width + (across ? .67 : .33)) * square, y = (Math.floor(clueAt / width) + (across ? .27 : .74)) * square;
    const colour = paper.colours[states[number] === 'wrong' ? WRONG_ON_DARK : states[number] === 'right' ? SOFT_ON_DARK : ON_DARK];
    write(context, text, x, y, size, colour, 700);
  }
}

/* ---------- Which digits fit? ----------
   Below the board stands which groups of digits make the two totals of the square you picked. */

const ROOM_FOR = 26;          // so many digits and spaces fit on one line. More groups would not help much either

function showGroups({ board, digits }) {
  const shows = pickedCell >= 0 && settings.showGroups;
  document.getElementById('legend').hidden = shows;
  for (const [i, id] of ['groups-across', 'groups-down'].entries()) {
    const line = document.getElementById(id), number = shows ? board.runsOf[pickedCell][i] : -1;
    line.hidden = !shows;
    if (!shows) continue;
    const { total, isHidden, cells } = board.runs[number], groups = groupsLeft(board, digits, number);
    const text = !groups.length ? t('noGroup') : isHidden || groups.length * (cells.length + 2) > ROOM_FOR ? t('manyGroups', { n: groups.length })
      : groups.map(group => digitsIn(group).join('')).sort().join('  ');
    const start = t(isHidden ? 'hiddenIn' : board.isProduct ? 'productIn' : 'totalIn', { total, n: cells.length });
    if (line.dataset.shown === start + text) continue;
    line.dataset.shown = start + text;
    line.innerHTML = `<b>${i ? '↓' : '→'} ${start}</b> ${text}`;
  }
}
