/*
  Nonogram, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: the numbers around the board, reasoning about one line, and making new puzzles.

  A board is written as one text, the id:   5x5:01100...
  First the size, and then the picture: 0 for an empty square, 1 for a filled one and 2 for a filled one in the second
  colour. If some numbers are hidden, a second part says for every row and then every column: 1 shown, 0 hidden.

  While we reason, a square is a sum of what it can still be: 1 = empty, 2 = the first colour, 4 = the second colour.
  So 7 is anything, and 1, 2 and 4 are sure.
*/

const EMPTY = 1, sureOf = colour => 1 << colour;          // 0 -> 1, 1 -> 2 and 2 -> 4
const isSure = square => (square & (square - 1)) === 0;

// "5x5:01100..." -> everything about the board that never changes
function readBoard(id) {
  const [, width, height, picture, shown = ''] = id.match(/^(\d+)x(\d+):([012]+)(?::([01]+))?$/) ?? [];
  const board = { width: Number(width), height: Number(height), picture: [...(picture ?? '')].map(Number) };
  if (!picture || board.picture.length !== board.width * board.height) throw Error('This is no board: ' + id);
  board.lines = linesOf(board);
  board.clues = board.lines.map((line, number) => (shown[number] === '0' ? null : clueOf(line.map(cell => board.picture[cell]))));
  board.colours = Math.max(1, ...board.picture);
  return board;
}

// All rows and then all columns, each as a list of the numbers of its squares
const linesOf = ({ width, height }) => [
  ...Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => y * width + x)),
  ...Array.from({ length: width }, (_, x) => Array.from({ length: height }, (_, y) => y * width + x))
];

// The groups in a line: [0, 1, 1, 0, 2] -> [{ colour: 1, length: 2 }, { colour: 2, length: 1 }]
function clueOf(squares) {
  const groups = [];
  squares.forEach((colour, place) => {
    if (colour && squares[place - 1] === colour) groups.at(-1).length++;
    else if (colour) groups.push({ colour, length: 1 });
  });
  return groups;
}

/* ---------- Reasoning ---------- */

// What can every square of a line be, if you try all ways to put the groups down? `squares` holds what we know.
// Gives null if there is no way at all. Hidden numbers (a clue of null) tell us nothing.
function reasonLine(clue, squares) {
  if (!clue) return squares;
  const size = squares.length, groups = clue.length;
  // Groups of one colour need an empty square between them, groups of different colours do not
  const gapBefore = group => (group > 0 && clue[group - 1].colour === clue[group].colour ? 1 : 0);
  const canHold = (group, start) => {
    const { colour, length } = clue[group];
    if (start < 0 || start + length > size) return false;
    for (let place = start; place < start + length; place++) if (!(squares[place] & sureOf(colour))) return false;
    return true;
  };

  // before[g][p]: can the first g groups fit in the first p squares? And after[g][p]: the other groups from square p on?
  const before = Array.from({ length: groups + 1 }, () => Array(size + 1).fill(false));
  const after = Array.from({ length: groups + 1 }, () => Array(size + 1).fill(false));
  for (let group = 0; group <= groups; group++) for (let place = 0; place <= size; place++) {
    if (group === 0 && place === 0) { before[0][0] = true; continue; }
    if (place > 0 && before[group][place - 1] && squares[place - 1] & EMPTY) before[group][place] = true;
    if (group > 0 && !before[group][place] && canHold(group - 1, place - clue[group - 1].length)) {
      const start = place - clue[group - 1].length, gap = gapBefore(group - 1);
      if (start >= gap && before[group - 1][start - gap] && (!gap || squares[start - 1] & EMPTY)) before[group][place] = true;
    }
  }
  for (let group = groups; group >= 0; group--) for (let place = size; place >= 0; place--) {
    if (group === groups && place === size) { after[group][size] = true; continue; }
    if (place < size && after[group][place + 1] && squares[place] & EMPTY) after[group][place] = true;
    if (group < groups && !after[group][place] && canHold(group, place)) {
      const end = place + clue[group].length, gap = group + 1 < groups ? gapBefore(group + 1) : 0;
      if (end + gap <= size && after[group + 1][end + gap] && (!gap || squares[end] & EMPTY)) after[group][place] = true;
    }
  }
  if (!before[groups][size]) return null;

  // Now go over every place for every group, and over every empty square, and note what fits with the rest
  const found = Array(size).fill(0);
  for (let place = 0; place < size; place++) {
    if (!(squares[place] & EMPTY)) continue;
    for (let group = 0; group <= groups; group++) if (before[group][place] && after[group][place + 1]) { found[place] |= EMPTY; break; }
  }
  for (let group = 0; group < groups; group++) {
    const { colour, length } = clue[group], gap = gapBefore(group), nextGap = group + 1 < groups ? gapBefore(group + 1) : 0;
    for (let start = gap; start + length <= size; start++) {
      const end = start + length;
      if (!canHold(group, start) || !before[group][start - gap] || (gap && !(squares[start - 1] & EMPTY))) continue;
      if (end + nextGap > size || !after[group + 1][end + nextGap] || (nextGap && !(squares[end] & EMPTY))) continue;
      for (let place = start; place < end; place++) found[place] |= sureOf(colour);
    }
  }
  return found;
}

const nothingKnown = ({ picture, colours }) => Array(picture.length).fill(2 ** (colours + 1) - 1);

// Goes on with one line at a time until nothing new comes out. Gives { squares, rounds }: what we know at the end, and
// how often we had to go over the whole board, which says how hard the puzzle is. Gives null for an impossible board.
// `known` is what we know already. With a function `stop`, it ends after the first round where stop(squares) is true.
function solveByLines(board, known = nothingKnown(board), stop = () => false) {
  const { lines, clues } = board;
  let squares = known, rounds = 0;
  for (let changed = true; changed;) {
    changed = false;
    rounds++;
    const next = [...squares];
    for (const [number, line] of lines.entries()) {
      const found = reasonLine(clues[number], line.map(cell => squares[cell]));
      if (!found) return null;
      line.forEach((cell, place) => {
        const now = next[cell] & found[place];
        if (now !== next[cell]) { next[cell] = now; changed = true; }
      });
    }
    squares = next;
    if (stop(squares)) break;
  }
  return { squares, rounds };
}

const isSolvable = board => Boolean(solveByLines(board)?.squares.every(isSure));

/* ---------- Making a puzzle ---------- */

// A random picture with soft shapes: noise, where every square then looks at its neighbours. Many of them are the same
// left and right, because that looks more like something. `full` is which part of the squares is filled, in percent.
function randomPicture(width, height, colours, full, random) {
  const mirrored = random(2) === 0;
  const noise = Array.from({ length: width * height }, () => random(1000));
  const smooth = noise.map((own, cell) => {
    const x = cell % width, y = Math.floor(cell / width);
    let sum = own * 2, count = 2;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height) continue;
      sum += noise[cell + dy * width + dx];
      count++;
    }
    return sum / count;
  });
  const limit = [...smooth].sort((one, two) => one - two)[Math.floor(width * height * full / 100)];
  // The second colour takes one side of a slanting line through the board
  const [slantX, slantY] = [random(200) - 100, random(200) - 100];
  const colourOf = (x, y) => (colours === 1 || (x - width / 2) * slantX + (y - height / 2) * slantY + random(300) - 150 > 0 ? 1 : 2);
  return smooth.map((_, cell) => {
    const y = Math.floor(cell / width), column = cell % width, x = mirrored ? Math.min(column, width - 1 - column) : column;
    return smooth[y * width + x] < limit ? colourOf(column, y) : 0;
  });
}

// Makes a puzzle that you can solve by looking at one line at a time, so without guessing.
//   full:   which part of the squares is filled, in percent
//   rounds: how hard it must be, see solveByLines()
//   hide:   true hides the numbers of a third of the lines, as long as the puzzle can still be solved
// The same dice always give the same puzzle, so a change here also changes the Daily puzzles from that moment on.
function makePuzzle({ width, height, colours = 1, full = 58, rounds = [1, 99], hide = false }, random) {
  const most = size => Math.floor(size / 4) + 1 + colours;    // more groups in a line would take too much room on a phone
  for (let tries = 0; ; tries++) {
    const picture = randomPicture(width, height, colours, full, random);
    let id = `${width}x${height}:${picture.join('')}`;
    const board = readBoard(id), solution = solveByLines(board);
    if (!solution?.squares.every(isSure) || board.colours !== colours) continue;
    if (board.clues.some((clue, number) => clue.length > most(board.lines[number].length))) continue;
    if (tries < 60 && (solution.rounds < rounds[0] || solution.rounds > rounds[1])) continue;
    if (!hide) return id;
    const shown = Array(width + height).fill(1);
    for (let left = Math.ceil((width + height) / 3), turns = 0; left > 0 && turns < 60; turns++) {
      const line = random(shown.length);
      if (!shown[line]) continue;
      shown[line] = 0;
      if (isSolvable(readBoard(`${id}:${shown.join('')}`))) left--;
      else shown[line] = 1;
    }
    return `${id}:${shown.join('')}`;
  }
}
