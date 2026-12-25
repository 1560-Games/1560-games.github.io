/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  logic-own-board.js: the board of a logic puzzle that we wrote ourselves, in JavaScript.
  The puzzles of Simon Tatham use logic-board.js instead. Both files offer the same functions, so logic-game.js and
  logic-screen.js work with either of them. This file is the same in every own puzzle. Change it only in
  games/shared/, and then run "node shared/check-texts.js --copy" to copy it to all games.

  A `state` is everything on the board at one moment. It never changes: a move gives a new state. So undo is only
  a step back in a list. We save the id of the puzzle and the moves, and play them again when the game is opened.

  What a game needs, in its js/rules.js:
  RULES.start(id)          gives the first state, or throws an error if the id is wrong
  RULES.apply(state, move) gives the state after a move, or null if that move is not possible. A move can be anything
                           that JSON can hold
  RULES.isSolved(state)    true at the end
  RULES.hint(state)        { move, place: [x, y, width, height], mistake }, or null if it finds nothing. A mistake is a
                           hint that takes something back
  RULES.isStuck(state)     true without moves left (may be left out). When a hint finds nothing, we then look for the
                           last state where it does. The start of a puzzle must always have a hint
  RULES.count(state)       the number above the board, see LOOK.count (may be left out)

  And in its js/painter.js, with every place counted in squares, not in pixels:
  PAINTER.size(state)      [width, height] of the whole picture
  PAINTER.draw(context, square, state, motion)
                           draws everything. `square` is how many pixels a square is. During a hint or undo, motion is
                           { from: the state before, part: 0 to 1 }, and otherwise null
  PAINTER.touch(kind, x, y, state)
                           kind is 'down', 'drag' or 'up', or the same with 'second' in front for a long press, or
                           'cancel'. Gives a move, or nothing when there is none yet. The board is drawn again after it
  PAINTER.motionTime       how long a hint or undo moves, in seconds (may be left out: then nothing moves)
  PAINTER.showTaps         true if a move by hand moves in the same way
  PAINTER.key(key, state)  for a puzzle where you pick a square and then type: a key of the keyboard or a button below the
                           board. key is '0' to '9', 'Backspace', 'Enter' (small notes on or off), ' ' or 'ArrowUp' and so
                           on. Gives a move, or nothing (may be left out)
  PAINTER.tool(number)     another tool was chosen, see INPUT.tools (may be left out)
*/

let engine = null;             // the functions that logic-screen.js calls. Null until startEngine().

// What we draw on. logic-screen.js fills this in. Without a screen, as in the tests, nothing is drawn.
const paper = {
  context: null,               // the drawing functions of the <canvas>
  colours: [],                 // the colours of LOOK.colours, by number, in a form that a canvas knows
  font: 'sans-serif',
  scrolled: () => [0, 0],      // how far an enlarged board has moved, in pixels of the picture
  setTimer: () => {}           // called with true when something is moving, and with false when it stops
};

const board = {
  id: '',
  states: [],                  // every state from the start of the puzzle, also the ones that were undone
  moves: [],                   // moves[0] made states[1] out of states[0], and so on
  at: 0,                       // the state on the screen
  square: 40,                  // pixels
  motion: null                 // { from, part }
};
const boardNow = () => board.states[board.at];

const RESTART = 'restart';     // a move too, so that undo can bring everything back
const applyMove = (state, move) => (move === RESTART ? board.states[0] : RULES.apply(state, move));

function doMove(move, moving) {
  const state = applyMove(boardNow(), move);
  if (!state) return false;
  board.states.length = board.moves.length = board.at + 1;      // forgets moves that were undone
  board.moves[board.at] = move;
  board.states.push(state);
  goTo(board.at + 1, moving);
  return true;
}

// Shows another state, at once or with a movement
function goTo(place, moving) {
  const from = boardNow();
  board.at = place;
  board.motion = moving && PAINTER.motionTime && paper.context ? { from, part: 0 } : null;
  paper.setTimer(Boolean(board.motion));
  engine.drawPuzzle();
}

/* ---------- Hints ---------- */

let foundHint = null;          // { move, place, mistake, back }

// Gives 0 (nothing), 1 (a step), 2 (a mistake) or 3 (go back first), just like the puzzles of Simon Tatham
function findHint() {
  foundHint = RULES.isSolved(boardNow()) ? null : RULES.hint(boardNow());
  if (foundHint) return foundHint.mistake ? 2 : 1;
  if (!RULES.isStuck || RULES.isSolved(boardNow())) return 0;
  // No way to the end from here. Which state was the last one that had one? Every state before that has one too, so we
  // can halve the search each time. The start of a puzzle always has a way to the end.
  let good = 0, bad = board.at;
  while (bad - good > 1) {
    const middle = Math.floor((good + bad) / 2);
    if (RULES.hint(board.states[middle])) good = middle; else bad = middle;
  }
  if (board.at > 0) {
    foundHint = { back: board.at - good, place: [0, 0, 0, 0] };
    return 3;
  }
  return 0;
}

/* ---------- What logic-screen.js and logic-game.js use ---------- */

const TOUCHES = { 0x200: 'down', 0x203: 'drag', 0x206: 'up', 0x202: 'second down', 0x205: 'second drag', 0x208: 'second up' };
const UNDO = 0x213, REDO = 0x214, NOWHERE = -5000;
const KEY_NAMES = { 8: 'Backspace', 0x209: 'ArrowUp', 0x20A: 'ArrowDown', 0x20B: 'ArrowLeft', 0x20C: 'ArrowRight', 0x20D: 'Enter', 0x20E: ' ' };
const keyName = button => KEY_NAMES[button & 0xFFF] ?? (button >= 48 && button <= 57 ? String(button - 48) : null);     // 48 is the key 0

const ownEngine = {
  moveNumber: () => board.at + 1,
  canUndo: () => board.at > 0,
  isSolved: () => RULES.isSolved(boardNow()),
  isStuck: () => Boolean(RULES.isStuck?.(boardNow())) && !RULES.isSolved(boardNow()),
  countNow: () => RULES.count?.(boardNow()) ?? 0,
  squareSize: () => board.square,

  // Makes the squares as large as possible, and gives the size of the picture as one number
  fitPuzzle(width, height) {
    const [columns, rows] = PAINTER.size(boardNow());
    board.square = Math.max(4, Math.floor(Math.min(width / columns, height / rows)));
    return (Math.ceil(columns * board.square) << 16) + Math.ceil(rows * board.square);
  },

  drawPuzzle() {
    if (!paper.context) return;
    const [columns, rows] = PAINTER.size(boardNow());
    paper.context.save();
    paper.context.clearRect(0, 0, columns * board.square + 1, rows * board.square + 1);
    PAINTER.draw(paper.context, board.square, boardNow(), board.motion);
    paper.context.restore();
  },

  passTime(seconds) {
    if (!board.motion) return paper.setTimer(false);
    board.motion.part += seconds / PAINTER.motionTime;
    if (board.motion.part >= 1) {
      board.motion = null;
      paper.setTimer(false);
    }
    engine.drawPuzzle();
  },

  // Returns true if the touch did something
  press(x, y, button) {
    if (button === UNDO) return board.at > 0 && (goTo(board.at - 1, true), true);
    if (button === REDO) return board.at < board.states.length - 1 && (goTo(board.at + 1, true), true);
    const key = PAINTER.key && keyName(button);
    if (!key && !TOUCHES[button]) return false;
    const kind = x < NOWHERE ? 'cancel' : TOUCHES[button];
    const move = key ? PAINTER.key(key, boardNow()) : PAINTER.touch(kind, x / board.square, y / board.square, boardNow());
    if (move !== undefined && move !== null && doMove(move, PAINTER.showTaps)) return true;
    engine.drawPuzzle();
    return false;
  },

  chooseTool: number => PAINTER.tool?.(number),
  restartPuzzle: () => doMove(RESTART, true),
  findHint,
  doHint() {
    findHint();
    if (foundHint?.back) goTo(board.at - foundHint.back, true);
    else if (foundHint) doMove(foundHint.move, true);
  },
  movesBack: () => foundHint?.back ?? 0,

  // logic-game.js reads the place of a hint out of a memory, because C code cannot give it in another way
  memory: { buffer: new ArrayBuffer(16) },
  hintPlace() {
    new Int32Array(ownEngine.memory.buffer).set((foundHint?.place ?? [0, 0, 0, 0]).map(part => Math.round(part * board.square)));
    return 0;
  }
};

async function startEngine() { engine = ownEngine; }

// Dice that always throw the same numbers for the same seed. random(6) gives 0 to 5. (This method is called mulberry32.)
function seededRandom(seed) {
  let state = seed % 2 ** 32;
  return count => {
    state = (state + 0x6D2B79F5) | 0;
    let number = Math.imul(state ^ (state >>> 15), state | 1);
    number ^= number + Math.imul(number ^ (number >>> 7), number | 61);
    return ((number ^ (number >>> 14)) >>> 0) % count;
  };
}

// In js/levels.js every level is a function that gets these dice, and gives the id of a puzzle.
const puzzleId = (level, seed) => level(seededRandom(seed));

function makeBoard(id) {
  Object.assign(board, { id, states: [RULES.start(id)], moves: [], at: 0, motion: null });
  PAINTER.touch?.('cancel', 0, 0, boardNow());
}

const saveBoard = () => JSON.stringify({ id: board.id, moves: board.moves.slice(0, board.at) });

// Plays a saved game again. Gives false if the text is damaged.
function openBoard(saved) {
  try {
    const { id, moves } = JSON.parse(saved);
    makeBoard(id);
    for (const move of moves) {
      const state = applyMove(boardNow(), move);
      if (!state) return false;
      board.states.push(state);
      board.moves.push(move);
      board.at++;
    }
    return true;
  } catch { return false; }
}
