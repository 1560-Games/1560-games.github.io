/*
  1560 Games Button Box, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the board, and turns fingers and keys into swaps.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  swap:   { tone: [340, 420], time: .08, volume: .05, shape: 'triangle' },
  no:     { tone: [220, 160], time: .14, volume: .07, shape: 'triangle' },
  // The more buttons go one after the other, the higher the sound
  clear1: { tone: [523, 659], time: .14, volume: .08, shape: 'sine' },
  clear2: { tone: [587, 784], time: .15, volume: .08, shape: 'sine' },
  clear3: { tone: [659, 880], time: .16, volume: .09, shape: 'sine' },
  clear4: { tone: [784, 1047], time: .17, volume: .09, shape: 'sine' },
  clear5: { tone: [880, 1319], time: .2, volume: .09, shape: 'sine' },
  blast:  { hiss: 900, time: .28, volume: .12 },
  made:   { tone: [660, 1320], time: .2, volume: .06, shape: 'triangle' },
  stage:  { tone: [523, 1047], time: .6, volume: .08, shape: 'triangle' },
  mix:    { hiss: 1800, time: .4, volume: .08 },
  over:   { tone: [440, 220], time: .5, volume: .07, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const HEAD = 1.25;                 // room above the board for what you have to collect, in squares
const headOf = ({ orders }) => (orders ? HEAD : 0);
const boardSize = () => ({ width: SIZE, height: SIZE + headOf(game.world) });
const isTimed = () => MODES[game.mode].rule === 'rush';
const startText = () => (game.seconds ? 'tapToGoOn' : 'tapToStart');

function statusTexts() {
  const { world } = game, { scores, swapsLeft, stage } = world;
  if (scores) {
    const isOn = player => world.player === player && !world.over;
    return [0, null, 1].map(player => (player === null ? t('swapsEach', { n: Math.ceil(swapsLeft / 2) }) : `${isOn(player) ? '▸ ' : ''}${shortName(player)}: ${scores[player]}`));
  }
  const left = 'timeLeft' in world ? formatTime(Math.ceil(world.timeLeft)) : swapsLeft === undefined ? t('swapsDone', { n: world.swaps }) : t('swapsLeft', { n: swapsLeft });
  return [left, world.score, stage ? t('stage', { n: stage }) : t('best', { n: Math.max(bestScore(game.mode, game.level), world.score) })];
}

const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + (world.scores ? world.scores.join('\u2013') : t('points', { n: world.score }));

function endTexts() {
  const { scores, over, score, stage } = game.world;
  if (scores) {
    const title = scores[0] === scores[1] ? t('nobodyWins') : t('playerWins', { n: scores[0] > scores[1] ? 1 : 2 });
    return { title, big: scores.join('\u2013'), text: t('over_swaps') };
  }
  const text = describeResult();
  return { title: t('over_' + over), big: t('points', { n: score }), text: stage ? `${t('reached', { n: stage })} ${text}` : text };
}

// Only the game against the clock waits for a tap. In the others nothing happens until you do something.
function onShow() {
  find('status-middle').classList.toggle('words', Boolean(game.world.scores));
  picked = hinted = finger = null;
  labels = [];
  bits = [];
  flashes = [];
  cursor = -1;
  isWaiting = isTimed();
  find('pause-button').hidden = !isTimed();
  find('hint-button').hidden = Boolean(game.world.scores);
}
const goOnByItself = () => { if (view !== 'home' && game && !isTimed()) goOn(); };
for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('close', goOnByItself);
document.addEventListener('visibilitychange', goOnByItself);

const playStep = seconds => playButtons(game.world, seconds);
const onSwipe = () => {};          // fingers and keys are handled below
const onTap = () => {};

/* ---------- Fingers ----------
   Slide a button to its neighbour. Or tap a button, and then the one next to it. */

let picked = null;                 // the button you tapped first
let finger = null;                 // { pointer, cell, x, y } while a finger is down and did not swap yet
let hinted = null;                 // { cells, age }: the two buttons that a hint shows

const canSwapNow = () => canPlay() && game.world.phase === 'still';

function cellAt(event) {
  const place = canvas.getBoundingClientRect(), unit = place.width / SIZE;
  const x = Math.floor((event.clientX - place.left) / unit), y = Math.floor((event.clientY - place.top) / unit - headOf(game.world));
  return isInside(x, y) ? y * SIZE + x : null;
}

function trySwap(a, b) {
  picked = hinted = null;
  if (game.place && canSwap(game.world.board, a, b)) return arcadeOnline.say(`${a}-${b}`);
  swapButtons(game.world, a, b).forEach(react);
  drawBoard(pen, 0);
}

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || !canPlay()) return;
  goOn();
  const cell = cellAt(event);
  if (cell === null || !canSwapNow()) return;
  finger = { pointer: event.pointerId, cell, x: event.clientX, y: event.clientY };
  if (picked !== null && areNeighbours(picked, cell)) { finger = null; return trySwap(picked, cell); }
  picked = picked === cell || game.world.board[cell].colour === KNOT ? null : cell;
  cursor = -1;
  drawBoard(pen, 0);
});
window.addEventListener('pointermove', event => {
  if (finger?.pointer !== event.pointerId || !canSwapNow()) return;
  const right = event.clientX - finger.x, down = event.clientY - finger.y;
  if (Math.hypot(right, down) < canvas.clientWidth / SIZE * .4) return;
  const isAcross = Math.abs(right) > Math.abs(down), { cell } = finger;
  const x = columnOf(cell) + (isAcross ? Math.sign(right) : 0), y = rowOf(cell) + (isAcross ? 0 : Math.sign(down));
  finger = null;
  picked = null;
  if (isInside(x, y)) trySwap(cell, y * SIZE + x);
});
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => { finger = null; });

// The keyboard: arrows to go around, Enter to pick a button up, and then an arrow to swap it
let cursor = -1;
window.addEventListener('keydown', event => {
  if (view === 'home' || !canPlay() || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('button')) return;
  const way = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key];
  if (!way && event.key !== 'Enter') return;
  goOn();
  if (cursor < 0) { cursor = 27; picked = null; }
  else if (!way) picked = picked === null && game.world.board[cursor].colour !== KNOT ? cursor : null;
  else {
    const x = columnOf(cursor) + way[0], y = rowOf(cursor) + way[1];
    if (!isInside(x, y)) return;
    const from = picked;
    if (from !== null && !canSwapNow()) return;
    cursor = y * SIZE + x;
    if (from !== null) return trySwap(from, cursor);
  }
  drawBoard(pen, 0);
});

find('hint-button').addEventListener('click', () => {
  if (!canPlay()) return;
  goOn();
  if (game.world.phase !== 'still') return;
  const cells = bestSwap(game.world);
  if (cells) hinted = { cells, age: 0 };
  picked = null;
});

/* ---------- Small effects ---------- */

let labels = [], bits = [], flashes = [];      // points, thread that flies around, and lines of a special button

function onEvent(event) {
  const { world } = game;
  if (event.type === 'stage') labels.push({ x: SIZE / 2, y: SIZE / 2, text: t('stage', { n: world.stage }), size: 1.1, age: -.2 });
  if (event.type === 'mix') labels.push({ x: SIZE / 2, y: SIZE / 2, text: t('mixed'), size: .8, age: -.4 });
  if (event.type === 'blast') flashes.push(...event.blasts.map(blast => ({ ...blast, age: 0 })));
  if (!event.type.startsWith('clear')) return;
  const { near, points, chain } = event, size = Math.min(1, .55 + chain * .08);
  labels.push({ x: Math.max(1, Math.min(SIZE - 1, columnOf(near) + .5)), y: Math.max(.6, rowOf(near) + .3), text: points, size, age: 0 });
  if (isCalm.matches) return;
  for (const cell of event.cells.slice(0, 24)) {
    const { colour } = world.board[cell];
    for (let i = 0; i < 4; i++) {
      bits.push({ x: columnOf(cell) + .5, y: rowOf(cell) + .5, right: (Math.random() - .5) * 6, down: -Math.random() * 5, turn: Math.random() * 6, colour: COLOURS[colour] ?? '#cbb48f', age: 0 });
    }
  }
}

/* ---------- Drawing ----------
   Everything is counted in squares. */

const COLOURS = ['#e5486d', '#2f8fe0', '#f0b323', '#2fa866', '#9458d6', '#ee7a2b', '#7d889c'];

let isStill = false;               // is the picture on the screen the same as the next one would be?

function drawBoard(pen, time) {
  const { world } = game, { board, phase, cloth } = world, head = headOf(world);
  const busy = phase !== 'still' || labels.length || bits.length || flashes.length || hinted;
  if (time && !busy && isStill) return;              // saves the battery while you think
  isStill = !busy;

  pen.clearRect(0, 0, SIZE, SIZE + head);
  if (head) drawOrders(pen, world);
  pen.save();
  pen.translate(0, head);
  pen.beginPath();
  pen.roundRect(0, 0, SIZE, SIZE, .22);
  pen.clip();                                        // new buttons come from behind the edge
  pen.fillStyle = colours.paper;
  pen.fillRect(0, 0, SIZE, SIZE);
  for (const cell of board.keys()) {
    if ((columnOf(cell) + rowOf(cell)) % 2 === 0) { pen.fillStyle = colours.peer; pen.fillRect(columnOf(cell), rowOf(cell), 1, 1); }
    if (cloth?.[cell]) drawCloth(pen, columnOf(cell), rowOf(cell), cloth[cell]);
  }

  if (hinted) { hinted.age += time; if (hinted.age > 2.4) hinted = null; }
  const going = new Set(world.phase === 'clear' ? world.clearing : []);
  for (const [cell, button] of board.entries()) {
    let [x, y] = placeNow(world, cell, button), size = 1;
    if (going.has(cell)) size = Math.max(0, 1 - world.clock / CLEAR_TIME);
    if (hinted?.cells.includes(cell)) size = 1 + Math.sin(hinted.age * 9) * .1;
    if (cell === picked && phase === 'still') { drawFrame(pen, x, y, colours.own); size = 1.08; }
    if (size) drawButton(pen, x + .5, y + .5, button, size);
  }
  // A special button grows while the others of its group go away
  if (phase === 'clear') for (const { cell, kind, colour } of world.made) drawButton(pen, columnOf(cell) + .5, rowOf(cell) + .5, { kind, colour }, Math.min(1, world.clock / CLEAR_TIME));
  if (cursor >= 0) drawFrame(pen, columnOf(cursor), rowOf(cursor), colours.ink);

  drawEffects(pen, time);
  pen.restore();
}

// Where is this button now?
function placeNow({ phase, clock }, cell, { x, y }) {
  const toX = columnOf(cell), toY = rowOf(cell);
  if (x === undefined) return [toX, toY];
  if (phase === 'fall') return [toX, Math.min(toY, y + GRAVITY * clock * clock / 2)];
  // Going there, and for a swap that does not work also back again
  const way = phase === 'back' ? 1 - Math.abs(1 - clock / SWAP_TIME) : clock / SWAP_TIME, part = Math.max(0, Math.min(1, way)), smooth = part * part * (3 - 2 * part);
  return [x + (toX - x) * smooth, y + (toY - y) * smooth];
}

function drawFrame(pen, x, y, colour) {
  pen.strokeStyle = colour;
  pen.lineWidth = .07;
  pen.beginPath();
  pen.roundRect(x + .05, y + .05, .9, .9, .16);
  pen.stroke();
}

// A piece of cloth, with stitches around it. A double one is darker.
function drawCloth(pen, x, y, layers) {
  pen.fillStyle = colours.isDark ? (layers > 1 ? '#8a4a63' : '#5e3a50') : (layers > 1 ? '#f08fae' : '#fbd0dd');
  pen.fillRect(x + .02, y + .02, .96, .96);
  pen.strokeStyle = colours.isDark ? '#e9a5bb' : '#b8486d';
  pen.lineWidth = .035;
  pen.setLineDash([.1, .08]);
  pen.strokeRect(x + .08, y + .08, .84, .84);
  pen.setLineDash([]);
}

// What you still have to collect, above the board
function drawOrders(pen, { orders }) {
  const wide = 1.9, start = (SIZE - wide * orders.length) / 2;
  for (const [i, { colour, left }] of orders.entries()) {
    const x = start + i * wide;
    drawButton(pen, x + .5, HEAD / 2 - .05, { colour, kind: '' }, .85);
    pen.fillStyle = left ? colours['on-ground'] : colours.accent;
    pen.font = `800 .56px ${colours.font}`;
    pen.textAlign = 'left';
    pen.textBaseline = 'middle';
    pen.fillText(left || '✓', x + 1.02, HEAD / 2 - .02);
  }
}

function drawEffects(pen, time) {
  for (const flash of flashes) {
    flash.age += time;
    const x = columnOf(flash.cell) + .5, y = rowOf(flash.cell) + .5, part = Math.min(1, flash.age / .3);
    pen.globalAlpha = 1 - part;
    pen.fillStyle = pen.strokeStyle = colours.accent;
    const wide = .5 * (1 - part);
    if (flash.kind === 'row') pen.fillRect(0, y - wide / 2, SIZE, wide);
    if (flash.kind === 'column') pen.fillRect(x - wide / 2, 0, wide, SIZE);
    if (flash.kind === 'ring' || flash.kind === 'patch') {
      pen.lineWidth = .25;
      pen.beginPath();
      pen.arc(x, y, .4 + part * (flash.kind === 'ring' ? 1.4 : 6), 0, 2 * Math.PI);
      pen.stroke();
    }
  }
  for (const bit of bits) {                          // little pieces of thread
    bit.age += time;
    bit.down += 18 * time;
    bit.x += bit.right * time;
    bit.y += bit.down * time;
    pen.globalAlpha = Math.max(0, 1 - bit.age / .6);
    pen.strokeStyle = bit.colour;
    pen.lineWidth = .06;
    pen.lineCap = 'round';
    pen.beginPath();
    pen.moveTo(bit.x, bit.y);
    pen.lineTo(bit.x + Math.cos(bit.turn) * .18, bit.y + Math.sin(bit.turn) * .18);
    pen.stroke();
  }
  for (const label of labels) {
    label.age += time;
    pen.globalAlpha = Math.min(1, Math.max(0, 2 - label.age * 2));
    write(pen, label.text, label.x, label.y - Math.max(0, label.age) * .6, label.size);
  }
  pen.globalAlpha = 1;
  flashes = flashes.filter(({ age }) => age < .3);
  bits = bits.filter(({ age }) => age < .6);
  labels = labels.filter(({ age }) => age < 1);
}

function write(pen, text, x, y, size) {
  pen.font = `800 ${size}px ${colours.font}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.lineJoin = 'round';
  pen.lineWidth = size * .25;
  pen.strokeStyle = colours.paper;
  pen.strokeText(text, x, y);
  pen.fillStyle = colours.ink;
  pen.fillText(text, x, y);
}

/* ---------- The buttons ----------
   Every colour has its own shape, so you can also play without seeing the colours well. Drawing all those shapes 60 times
   per second would be a lot of work. So each one is drawn once, on a sheet of its own, and then only copied. */

const sheets = new Map();
let sheetSize = 0;                 // how many pixels a square is on those sheets

function drawButton(pen, x, y, { colour, kind }, size) {
  const pixels = Math.ceil(canvas.width / SIZE * 1.1);
  if (pixels !== sheetSize) { sheets.clear(); sheetSize = pixels; }
  const name = colour + kind;
  if (!sheets.has(name)) {
    const sheet = document.createElement('canvas'), sheetPen = sheet.getContext('2d');
    sheet.width = sheet.height = pixels;
    sheetPen.scale(pixels, pixels);
    sheetPen.translate(.5, .5);
    paintButton(sheetPen, colour, kind);
    sheets.set(name, sheet);
  }
  pen.drawImage(sheets.get(name), x - size / 2, y - size / 2, size, size);
}

// The outline of each shape, around the middle, a bit less than 1 wide
function outline(pen, colour) {
  pen.beginPath();
  const corners = (count, far, turn) => Array.from({ length: count }, (_, i) => [Math.sin(turn + i / count * 2 * Math.PI) * far, -Math.cos(turn + i / count * 2 * Math.PI) * far]);
  const rounded = (points, radius) => {
    const [[ax, ay], [bx, by]] = [points.at(-1), points[0]];
    pen.moveTo((ax + bx) / 2, (ay + by) / 2);
    points.forEach(([x, y], i) => pen.arcTo(x, y, ...points[(i + 1) % points.length], radius));
  };
  if (colour === 0) pen.arc(0, 0, .4, 0, 2 * Math.PI);                                             // round
  else if (colour === 1) pen.roundRect(-.36, -.36, .72, .72, .13);                                 // square
  else if (colour === 2) {                                                                         // a flower
    for (const [x, y] of corners(6, .24, 0)) { pen.moveTo(x + .17, y); pen.arc(x, y, .17, 0, 2 * Math.PI); }
    pen.moveTo(.26, 0);
    pen.arc(0, 0, .26, 0, 2 * Math.PI);
  } else if (colour === 3) rounded(corners(3, .56, 0).map(([x, y]) => [x, y + .09]), .12);         // a triangle
  else if (colour === 4) {                                                                         // a heart
    pen.moveTo(0, .4);
    pen.bezierCurveTo(-.72, -.06, -.34, -.58, 0, -.2);
    pen.bezierCurveTo(.34, -.58, .72, -.06, 0, .4);
  } else if (colour === 5) rounded(corners(4, .52, 0), .1);                                        // a diamond
  else rounded(corners(5, .46, 0).flatMap(([x, y], i) => [[x, y], corners(5, .27, Math.PI / 5)[i]]), .05);        // a star
  pen.closePath();
}

const HOLES = [[-.09, -.09], [.09, -.09], [-.09, .09], [.09, .09]];

function paintButton(pen, colour, kind) {
  if (colour === KNOT) return paintKnot(pen);
  if (kind === 'patch') return paintPatchwork(pen);
  // A dark copy just below it makes it look thick
  pen.save();
  pen.translate(0, .035);
  outline(pen, colour);
  pen.fillStyle = COLOURS[colour];
  pen.fill();
  pen.fillStyle = 'rgb(12 6 32 / .4)';
  pen.fill();
  pen.restore();
  outline(pen, colour);
  pen.fillStyle = COLOURS[colour];
  pen.fill();
  pen.save();                                        // light from above, only inside the shape
  pen.clip();
  const light = pen.createLinearGradient(0, -.4, 0, .4);
  light.addColorStop(0, 'rgb(255 255 255 / .38)');
  light.addColorStop(.5, 'rgb(255 255 255 / 0)');
  pen.fillStyle = light;
  pen.fillRect(-.5, -.5, 1, 1);
  pen.restore();
  if (kind === 'row' || kind === 'column') return paintThread(pen, kind);
  // The sunken middle with its holes
  pen.fillStyle = 'rgb(12 6 32 / .16)';
  pen.beginPath();
  pen.arc(0, 0, .2, 0, 2 * Math.PI);
  pen.fill();
  pen.fillStyle = 'rgb(12 6 32 / .75)';
  for (const [x, y] of colour % 2 ? [[-.09, 0], [.09, 0]] : HOLES) {
    pen.beginPath();
    pen.arc(x, y, .042, 0, 2 * Math.PI);
    pen.fill();
  }
  if (kind !== 'ring') return;
  for (const [stroke, wide] of [['rgb(12 6 32 / .55)', .13], ['#ffffff', .08]]) {
    pen.strokeStyle = stroke;
    pen.lineWidth = wide;
    pen.beginPath();
    pen.arc(0, 0, .27, 0, 2 * Math.PI);
    pen.stroke();
  }
}

// A white thread with an arrow at both ends shows which line it clears
function paintThread(pen, kind) {
  if (kind === 'column') pen.rotate(Math.PI / 2);
  pen.lineCap = pen.lineJoin = 'round';
  for (const [stroke, wide] of [['rgb(12 6 32 / .55)', .17], ['#ffffff', .1]]) {
    pen.strokeStyle = stroke;
    pen.lineWidth = wide;
    pen.beginPath();
    pen.moveTo(-.36, 0);
    pen.lineTo(.36, 0);
    for (const way of [-1, 1]) { pen.moveTo(way * .24, -.13); pen.lineTo(way * .37, 0); pen.lineTo(way * .24, .13); }
    pen.stroke();
  }
}

// All colours in one button
function paintPatchwork(pen) {
  pen.fillStyle = 'rgb(12 6 32 / .8)';
  pen.beginPath();
  pen.arc(0, .035, .45, 0, 2 * Math.PI);
  pen.fill();
  for (let i = 0; i < 6; i++) {
    pen.fillStyle = COLOURS[i];
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.arc(0, 0, .45, i / 6 * 2 * Math.PI, (i + 1) / 6 * 2 * Math.PI);
    pen.fill();
  }
  pen.strokeStyle = '#ffffff';
  pen.lineWidth = .045;
  pen.setLineDash([.08, .06]);
  pen.beginPath();
  pen.arc(0, 0, .37, 0, 2 * Math.PI);
  pen.stroke();
  pen.setLineDash([]);
  pen.fillStyle = '#ffffff';
  pen.beginPath();
  pen.arc(0, 0, .19, 0, 2 * Math.PI);
  pen.fill();
  pen.fillStyle = '#231744';
  for (const [x, y] of HOLES) {
    pen.beginPath();
    pen.arc(x * .85, y * .85, .04, 0, 2 * Math.PI);
    pen.fill();
  }
}

// A ball of string that got tangled
function paintKnot(pen) {
  pen.fillStyle = '#6b5a42';
  pen.beginPath();
  pen.arc(0, .03, .41, 0, 2 * Math.PI);
  pen.fill();
  pen.fillStyle = '#cbb48f';
  pen.beginPath();
  pen.arc(0, 0, .4, 0, 2 * Math.PI);
  pen.fill();
  pen.clip();
  pen.strokeStyle = '#8c7654';
  pen.lineWidth = .045;
  for (const turn of [0, 1.05, 2.1]) {
    pen.save();
    pen.rotate(turn);
    for (const far of [-.22, -.08, .06]) { pen.beginPath(); pen.ellipse(0, far, .42, .16, 0, 0, Math.PI); pen.stroke(); }
    pen.restore();
  }
}

startArcade();
