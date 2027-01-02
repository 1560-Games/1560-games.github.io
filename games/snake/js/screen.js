/*
  1560 Games Snake, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the board, and turns swipes into moves.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  eat:     { tone: [440, 880], time: .1, volume: .06 },
  berry:   { tone: [660, 1560], time: .25, volume: .06 },
  blocked: { tone: [160, 120], time: .07, volume: .05 },
  crash:   { tone: [220, 55], time: .5, volume: .1 },
  full:    { tone: [523, 1046], time: .7, volume: .07 }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => game.world;
const isCalmMode = () => game.world.rule === 'calm';
const playStep = seconds => (isCalmMode() ? playCalmly : playSnake)(game.world, seconds);
const startText = () => (game.seconds ? 'swipeToGoOn' : 'swipeToStart');
const statusTexts = () => [t(game.level), game.world.score, t('best', { n: Math.max(bestScore(game.mode, game.level), game.world.score) })];
const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + t('points', { n: world.score });
const endTexts = () => ({ title: t('over_' + game.world.over), big: t('points', { n: game.world.score }) });

function onSwipe(way, goesOn) {
  if (goesOn && !isCalmMode()) return;
  goOn();
  turnSnake(game.world, way);
}
const onTap = goOn;

/* ---------- Small effects ----------
   Bits that fly away from an eaten apple, and the crash. They are not part of the rules. */

let bits = [], crashTime = null;   // seconds since the crash

function onShow() {
  bits = [];
  crashTime = null;
}

function onEvent({ type, cell }) {
  if (type === 'crash') crashTime = 0;
  if ((type !== 'eat' && type !== 'berry') || isCalm.matches) return;
  for (let i = 0; i < 10; i++) {
    const angle = i / 10 * 2 * Math.PI;
    bits.push({ x: xOf(game.world, cell) + .5, y: yOf(game.world, cell) + .5, right: Math.cos(angle) * 3.5, down: Math.sin(angle) * 3.5, age: 0, isGold: type === 'berry' });
  }
}

/* ---------- Drawing ----------
   One square is 1 by 1. */

const APPLE = '#e0436b', LEAF = '#3fae6a', GOLD = '#f2b52b';
const snakeColours = () => (colours.isDark ? ['#4fd39c', '#a5f7d6'] : ['#16a06f', '#7ff0c4']);

function drawBoard(pen, time) {
  const { world } = game, { width, height } = world;
  drawOnce(pen, 'floor', `${width} ${height} ${world.rule}`, sheet => {
    sheet.fillStyle = colours.paper;
    sheet.fillRect(0, 0, width, height);
    sheet.fillStyle = colours.peer;
    for (let y = 0; y < height; y++) for (let x = y % 2; x < width; x += 2) sheet.fillRect(x, y, 1, 1);
    if (world.rule !== 'open') {                    // a wall all around
      sheet.strokeStyle = colours.own;
      sheet.lineWidth = .16;
      sheet.strokeRect(.08, .08, width - .16, height - .16);
    }
  });
  for (const cell of world.stones) drawStone(pen, xOf(world, cell), yOf(world, cell));
  if (world.food !== null) drawApple(pen, xOf(world, world.food) + .5, yOf(world, world.food) + .5);
  if (world.berry) drawBerry(pen, xOf(world, world.berry.cell) + .5, yOf(world, world.berry.cell) + .5, world.berry.left / (width + height));
  drawSnake(pen);

  for (const bit of bits) {
    bit.age += time;
    pen.globalAlpha = Math.max(0, 1 - bit.age * 2.5);
    pen.fillStyle = bit.isGold ? GOLD : APPLE;
    circle(pen, bit.x + bit.right * bit.age, bit.y + bit.down * bit.age, .12);
  }
  pen.globalAlpha = 1;
  bits = bits.filter(({ age }) => age < .4);
  if (crashTime !== null) crashTime += time;
}

function circle(pen, x, y, radius) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
}

function drawApple(pen, x, y) {
  pen.fillStyle = APPLE;
  circle(pen, x - .12, y + .06, .28);
  circle(pen, x + .12, y + .06, .28);
  pen.fillStyle = 'rgb(255 255 255 / .55)';
  circle(pen, x - .19, y - .03, .07);
  pen.strokeStyle = LEAF;
  pen.lineWidth = .1;
  pen.lineCap = 'round';
  pen.beginPath();
  pen.moveTo(x, y - .16);
  pen.quadraticCurveTo(x + .02, y - .36, x + .2, y - .38);
  pen.stroke();
}

// The ring around the berry gets shorter, so you see how long it stays
function drawBerry(pen, x, y, part) {
  pen.strokeStyle = pen.fillStyle = GOLD;
  circle(pen, x, y, .25);
  pen.lineWidth = .09;
  pen.beginPath();
  pen.arc(x, y, .4, -Math.PI / 2, -Math.PI / 2 + part * 2 * Math.PI);
  pen.stroke();
  pen.fillStyle = 'rgb(255 255 255 / .7)';
  circle(pen, x - .08, y - .08, .07);
}

function drawStone(pen, x, y) {
  pen.fillStyle = '#6d677d';
  pen.beginPath();
  pen.roundRect(x + .06, y + .1, .88, .84, .28);
  pen.fill();
  pen.fillStyle = '#9a94aa';
  pen.beginPath();
  pen.roundRect(x + .14, y + .12, .62, .46, .2);
  pen.fill();
}

// The snake is one thick line through the middle of its squares. The first and the last piece are
// only partly there, so the snake slides instead of jumping from square to square.
function drawSnake(pen) {
  const { world } = game, { snake, oldTail, progress } = world;
  const middle = cell => [xOf(world, cell) + .5, yOf(world, cell) + .5];
  // From one square to the next. If the snake went through the edge, that is one step outside the board.
  const step = (from, to) => {
    const [x, y] = middle(from), [toX, toY] = middle(to), near = way => (Math.abs(way) > 1 ? -Math.sign(way) : way);
    return [near(toX - x), near(toY - y)];
  };
  const pieces = [];                                 // [x, y, x, y], from tail to head
  const add = (from, to, start, stop) => {
    const [x, y] = middle(from), [right, down] = step(from, to);
    pieces.push([x + right * start, y + down * start, x + right * stop, y + down * stop]);
  };
  if (oldTail !== null) add(oldTail, snake.at(-1), progress, 1);
  for (let i = snake.length - 1; i > 0; i--) add(snake[i], snake[i - 1], 0, i === 1 ? progress : 1);

  const [colour, light] = snakeColours();
  pen.save();
  pen.lineCap = pen.lineJoin = 'round';
  if (crashTime !== null && crashTime < .5 && !isCalm.matches) pen.translate(Math.sin(crashTime * 60) * .12 * (1 - crashTime * 2), 0);
  for (const [stroke, size] of [[colour, .74], [light, .2]]) {
    pen.strokeStyle = stroke;
    pen.lineWidth = size;
    pen.beginPath();
    for (const [x, y, toX, toY] of pieces) {
      pen.moveTo(x, y);
      pen.lineTo(toX, toY);
      // Through the edge: the same piece once more, coming in on the other side
      const right = toX < 0 ? world.width : toX > world.width ? -world.width : 0;
      const down = toY < 0 ? world.height : toY > world.height ? -world.height : 0;
      if (right || down) { pen.moveTo(x + right, y + down); pen.lineTo(toX + right, toY + down); }
    }
    pen.stroke();
  }
  const [, , x, y] = pieces.at(-1), [right, down] = STEPS[world.way];
  drawHead(pen, (x + world.width) % world.width, (y + world.height) % world.height, right, down, colour);
  pen.restore();
}

function drawHead(pen, x, y, right, down, colour) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(Math.atan2(down, right));               // from here on, the snake looks to the right
  if (crashTime === null) {                          // the tongue
    pen.strokeStyle = APPLE;
    pen.lineWidth = .07;
    pen.beginPath();
    pen.moveTo(.4, 0);
    pen.lineTo(.6, 0);
    pen.lineTo(.7, -.09);
    pen.moveTo(.6, 0);
    pen.lineTo(.7, .09);
    pen.stroke();
  }
  pen.fillStyle = colour;
  pen.beginPath();
  pen.ellipse(.04, 0, .48, .43, 0, 0, 2 * Math.PI);
  pen.fill();
  for (const side of [-.2, .2]) {
    pen.fillStyle = '#fff';
    circle(pen, .14, side, .14);
    pen.fillStyle = '#231744';
    if (crashTime === null) circle(pen, .19, side, .075);
    else {                                           // eyes shut
      pen.strokeStyle = '#231744';
      pen.lineWidth = .06;
      pen.beginPath();
      pen.moveTo(.14, side - .1);
      pen.lineTo(.14, side + .1);
      pen.stroke();
    }
  }
  pen.restore();
}

startArcade();
