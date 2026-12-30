/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  logic-board.js: starts the puzzle in puzzle.js and gives it a picture to draw on.
  This file is the same in every logic puzzle. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  puzzle.js is C code from Simon Tatham, translated for the browser (WebAssembly). It has its own memory, and
  only numbers can go in and out. A text is therefore a place in that memory: readText() and giveText() copy it.
  The C side of all this is in games/logic-engine/engine.c.
*/

let engine = null;             // the functions of the puzzle, such as engine.newPuzzle(). Null until it is loaded.

// What the puzzle draws on. screen.js fills this in, see connectBoard() in logic-screen.js. Without a screen,
// as in the tests, the puzzle works just as well but draws nothing.
const paper = {
  context: null,               // the drawing functions of the <canvas>
  colours: [],                 // the colours of the puzzle, by number
  font: 'sans-serif',
  textScale: 1,                // makes the texts larger or smaller than the puzzle asks
  line: 1,                     // how wide a thin line is, see LOOK.line in logic-screen.js
  outline: 1,                  // how wide the edge around a shape is, see LOOK.outline in logic-screen.js
  paintRect: null,             // the game's own way to draw rectangles, see LOOK.rect in logic-screen.js
  paintCircle: null,           // the same for circles, see LOOK.circle
  paintText: null,             // the same for texts, see LOOK.text
  setTimer: () => {}           // called with true when something is moving, and with false when it stops
};

/* ---------- Texts in the memory of the puzzle ---------- */

const memory = () => new Uint8Array(engine.memory.buffer);     // ask again every time: it moves when it grows

function readText(place) {
  if (!place) return '';
  const bytes = memory();
  return new TextDecoder().decode(bytes.subarray(place, bytes.indexOf(0, place)));
}

// Gives a text to a function of the puzzle, and clears it away afterwards.
function giveText(text, use) {
  const bytes = new TextEncoder().encode(text), place = engine.newText(bytes.length + 1);
  memory().set(bytes, place);
  memory()[place + bytes.length] = 0;                          // a text in C ends with a zero
  const result = use(place);
  engine.freeText(place);
  return result;
}

/* ---------- Drawing ---------- */

// Every function here is called by the puzzle. A colour is a number in paper.colours, and -1 is no colour.
const draw2d = work => (...values) => { if (paper.context) work(paper.context, ...values); };

function fillAndOutline(context, fill, outline) {
  if (fill >= 0) { context.fillStyle = paper.colours[fill]; context.fill(); }
  if (outline < 0) return;
  context.lineWidth = paper.outline;
  context.lineJoin = 'round';
  context.strokeStyle = paper.colours[outline];
  context.stroke();
}

// A line through a number at the edge that is ready, see edge_clues() in engine.h. Tracks has the same line.
function crossOut(context, x, y, size, colour) {
  context.beginPath();
  context.moveTo(x - size * .62, y + size * .42);
  context.lineTo(x + size * .62, y - size * .42);
  context.lineCap = 'round';
  context.lineWidth = Math.max(1.5, size * .11);
  context.strokeStyle = colour;
  context.stroke();
}

const kept = [null];           // pieces of the picture that the puzzle wants to put back later
// Those are copied in real pixels, which do not know that a part at the left or top may be hidden (LOOK.hideLeft, LOOK.crop)
const shift = () => { const { e = 0, f = 0 } = paper.context?.getTransform?.() ?? {}; return [e, f]; };

const drawing = {
  js_rect: draw2d((context, x, y, width, height, colour) => {
    if (paper.paintRect?.(context, x, y, width, height, colour)) return;
    context.fillStyle = paper.colours[colour];
    context.fillRect(x, y, width, height);
  }),
  js_line: draw2d((context, width, x1, y1, x2, y2, colour) => {
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.lineWidth = width === 1 ? paper.line : width;
    context.lineCap = 'round';
    context.strokeStyle = paper.colours[colour];
    context.stroke();
  }),
  js_polygon: draw2d((context, place, count, fill, outline) => {
    const points = new Int32Array(engine.memory.buffer, place, count * 2);
    context.beginPath();
    for (let i = 0; i < count; i++) context.lineTo(points[2 * i] + .5, points[2 * i + 1] + .5);
    context.closePath();
    fillAndOutline(context, fill, outline);
  }),
  js_circle: draw2d((context, x, y, radius, fill, outline) => {
    if (paper.paintCircle?.(context, x + .5, y + .5, radius, fill, outline)) return;
    context.beginPath();
    context.arc(x + .5, y + .5, radius, 0, 2 * Math.PI);
    fillAndOutline(context, fill, outline);
  }),
  // align: 1 is centred and 2 is right, and 0x100 more means that y is the middle instead of the foot of the letters
  js_text: draw2d((context, x, y, size, fixed, align, colour, place) => {
    const text = readText(place), side = ['left', 'center', 'right'][align & 3], isDone = Boolean(engine.isClueDone?.(x, y));
    context.font = `600 ${size * paper.textScale}px ${fixed ? 'monospace' : paper.font}`;
    // The middle of a digit, not of the line: otherwise numbers stand a little too high or too low
    const { actualBoundingBoxAscent: height } = context.measureText('0'), { width } = context.measureText(text);
    context.globalAlpha = isDone ? .65 : 1;
    if (!paper.paintText?.(context, x, y, size, text, colour, side)) {
      context.fillStyle = paper.colours[colour];
      context.textAlign = side;
      context.textBaseline = 'alphabetic';
      context.fillText(text, x, align & 0x100 ? y + height / 2 : y);
    }
    context.globalAlpha = 1;
    if (isDone) crossOut(context, x + [width / 2, 0, -width / 2][align & 3], align & 0x100 ? y : y - height / 2, size, paper.colours[colour]);
  }),
  js_clip: draw2d((context, x, y, width, height) => {
    context.save();
    context.beginPath();
    context.rect(x, y, width, height);
    context.clip();
  }),
  js_unclip: draw2d(context => context.restore()),
  js_keep: (number, x, y, width, height) => {
    const place = number || kept.length;
    const [left, top] = shift();
    kept[place] = paper.context?.getImageData(x + left, y + top, width, height);
    return place;
  },
  js_put_back: draw2d((context, number, x, y) => {
    const [left, top] = shift();
    if (kept[number]) context.putImageData(kept[number], x + left, y + top);
  }),
  js_status: () => {},         // a line of English text; our own page has its own
  js_timer: on => paper.setTimer(Boolean(on)),
  js_stopped: place => { throw Error(`The puzzle stopped: ${readText(place)}`); }
};

/* ---------- Levels ---------- */

// A mode with sizes and difficulties gets a level for every pair of them, see logic-game.js.
// 'small-easy' is then the id of the size with that of the difficulty behind it: '9x11n14' and 'de' give '9x11n14de'.
for (const mode of Object.values(MODES)) {
  if (!mode.sizes) continue;
  mode.levels = Object.fromEntries(Object.entries(mode.sizes).flatMap(([size, start]) =>
    Object.entries(mode.difficulties).map(([difficulty, end]) => [`${size}-${difficulty}`, start + end])));
}

/* ---------- Starting ---------- */

// Loads the puzzle. This takes a moment, so wait for it: await startEngine()
async function startEngine() {
  if (engine) return;
  const code = Uint8Array.from(atob(PUZZLE), letter => letter.charCodeAt(0));
  const { instance } = await WebAssembly.instantiate(code, {
    env: { ...drawing, emscripten_notify_memory_growth: () => {} },
    // Things a normal program asks from the computer. A puzzle has nothing to ask: no settings and no files.
    wasi_snapshot_preview1: {
      environ_sizes_get: (count, size) => { new DataView(instance.exports.memory.buffer).setInt32(count, 0, true); new DataView(instance.exports.memory.buffer).setInt32(size, 0, true); return 0; },
      environ_get: () => 0,
      proc_exit: () => { throw Error('The puzzle stopped'); }
    }
  });
  engine = instance.exports;
  engine._initialize?.();
}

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

// The id of the puzzle for a level of js/levels.js. There are three kinds of levels:
//   '7x7'                 Simon Tatham's code makes a puzzle of this kind, with the seed
//   '7x7cross:OOPPP...'   always this puzzle: what comes after the : is the whole board
//   random => ...         our own code in levels.js makes the board, and gives an id of the second kind
function puzzleId(level, seed) {
  if (typeof level === 'function') return level(seededRandom(seed));
  return level.includes(':') ? level : `${level}#${seed}`;
}

// Makes a new puzzle. The same id always gives the same puzzle, see newPuzzle() in engine.c.
function makeBoard(id) {
  const error = giveText(id, place => readText(engine.newPuzzle(place)));
  if (error) throw Error(`${id}: ${error}`);
}

// Everything about the puzzle as one text, with all moves for undo. Opening gives false if the text is damaged.
function saveBoard() {
  const place = engine.savePuzzle(), text = readText(place);
  engine.freeText(place);
  return text;
}
const openBoard = saved => giveText(saved, place => !engine.openPuzzle(place));
