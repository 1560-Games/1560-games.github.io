/*
  1560 Games Stacking tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the tower, and lets you drop blocks.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  drop:  { tone: [420, 260], time: .08, volume: .04, shape: 'triangle' },
  land:  { tone: [190, 110], time: .1, volume: .14, shape: 'triangle' },
  exact: { tone: [660, 990], time: .18, volume: .08, shape: 'triangle' },
  gift:  { tone: [523, 1046], time: .4, volume: .07, shape: 'triangle' },
  lost:  { tone: [240, 60], time: .4, volume: .11, shape: 'triangle' },
  turn:  { tone: [380, 460], time: .05, volume: .04, shape: 'triangle' },
  fresh: { tone: [392, 523], time: .2, volume: .05, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const VIEW = { width: 10, height: 14.5 };
const boardSize = () => VIEW;
const isBuilding = () => game.world.rule === 'build';
const startText = () => (isBuilding() ? 'dragAndDrop' : game.seconds ? 'tapToGoOn' : 'tapToDrop');
const nameOf = player => (game.place ? shortName(player) : t('player', { n: player + 1 }));
const heightText = height => t('height', { n: centimetres(height) });

function statusTexts() {
  const { lives, score, height, players, player } = game.world, best = bestScore(game.mode, game.level);
  if (players) return [`${nameOf(0)}: ${players[0]}`, player ? '▶' : '◀', `${nameOf(1)}: ${players[1]}`];
  return ['♥ ' + lives, isBuilding() ? heightText(height) : score, t('best', { n: Math.max(best, isBuilding() ? centimetres(height) : score) })];
}

const describeSaved = ({ mode, level, world }) => (MODES[mode].daily ? '' : t(level) + ', ') +
  (world.players ? world.players.join('\u2013') : world.rule === 'build' ? heightText(world.height) : t('blocks', { n: world.score }));

function endTexts() {
  const { players, score, height } = game.world;
  if (players) return { title: t('playerWins', { n: players[0] > players[1] ? 1 : 2 }), big: players.join('\u2013'), text: t('threeRounds') };
  return isBuilding()
    ? { title: t('towerDone'), big: heightText(height), text: `${t('blocks', { n: score })}. ${describeResult()}` }
    : { title: t('towerDone'), big: t('blocks', { n: score }), text: `${heightText(height)}. ${describeResult()}` };
}

const onSwipe = () => {};          // fingers and keys are handled below
const onTap = () => {};

/* ---------- Dropping and placing ----------
   With the crane every touch drops the block at once, when the finger comes down: timing is everything.
   When you build yourself: a tap turns the block, dragging moves it, and letting go drops it. */

let drag = null;                   // { pointer, from, x, hasMoved, isStart }
const doNow = events => events.forEach(react);

function drop() {
  if (game.place) arcadeOnline.say(`drop ${game.world.time.toFixed(3)}`);
  else doNow(dropBlock(game.world));
}

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button') || !canPlay()) return;
  const isStart = isWaiting;
  goOn();
  if (!isBuilding()) { if (!isStart) drop(); return; }
  drag = { pointer: event.pointerId, from: event.clientX, x: game.world.held?.x ?? 0, hasMoved: false, isStart };
});
window.addEventListener('pointermove', event => {
  if (drag?.pointer !== event.pointerId || !canPlay()) return;
  const far = event.clientX - drag.from;
  if (Math.abs(far) > 6) drag.hasMoved = true;
  if (drag.hasMoved) placeHeld(game.world, drag.x + far * VIEW.width / canvas.clientWidth * 1.15);
});
window.addEventListener('pointerup', event => {
  if (drag?.pointer !== event.pointerId) return;
  const { hasMoved, isStart } = drag;
  drag = null;
  if (!canPlay() || isWaiting) return;
  if (hasMoved) drop();
  else if (!isStart) doNow(turnHeld(game.world));
});
window.addEventListener('pointercancel', () => { drag = null; });

// With the keyboard: down drops. When you build yourself, left and right move the block, and up turns it.
const keys = new Set();
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay() || !Object.hasOwn(ARROW_KEYS, event.key)) return;
  if (isWaiting) { goOn(); return; }
  if (event.key === 'ArrowDown' && !event.repeat) drop();
  else if (event.key === 'ArrowUp' && !event.repeat) doNow(turnHeld(game.world));
  else keys.add(event.key);
});
window.addEventListener('keyup', event => keys.delete(event.key));
window.addEventListener('blur', () => keys.clear());

function playStep(seconds) {
  const way = keys.has('ArrowRight') - keys.has('ArrowLeft');
  if (way && game.world.held) placeHeld(game.world, game.world.held.x + way * seconds * 3);
  return (game.place ? onlineMoves.step : playTower)(game.world, seconds);
}

/* ---------- Small effects ---------- */

let bits = [], labels = [];        // dust and sparks, and words that float up
let camera = null;                 // which height is at the top of the board. It follows the tower smoothly.

function onShow() {
  bits = [];
  labels = [];
  camera = drag = null;
  keys.clear();
}

function onEvent({ type, x, y, inRow, winner }) {
  if (type === 'exact') labels.push({ x, y: y - 1.2, text: inRow > 1 ? `${t('exact')} ×${inRow}` : t('exact'), age: 0 });
  if (type === 'gift') labels.push({ x: 0, y: camera + 4.2, text: '♥ +1', age: -.25 });
  if (type === 'round') labels.push({ x: 0, y: camera + 5, text: game.place ? `${nameOf(winner)} +1` : t('point', { n: winner + 1 }), age: -.8 });
  if (type === 'fresh') camera = null;
  if (isCalm.matches || !['land', 'exact', 'lost'].includes(type)) return;
  const look = type === 'exact' ? '#ffe27a' : 'rgb(255 255 255 / .8)';
  for (let i = 0; i < 10; i++) {
    const way = i % 2 ? 1 : -1;
    bits.push({ x: x + way * (.9 + Math.random() * .3), y: y + (type === 'land' ? .4 : 0), right: way * (.6 + Math.random() * 1.4), down: -Math.random() * 1.2, age: 0, look });
  }
}

/* ---------- Drawing ---------- */

// Toy blocks: the front, the lighter edge and the darker line around it
const BLOCKS = [['#e5486d', '#ff8aa5', '#8f1f3d'], ['#2f8fe0', '#7cc1f7', '#17508a'], ['#f0b323', '#ffdc7d', '#8f6400'],
  ['#2fa866', '#7fdca6', '#176038'], ['#9458d6', '#c49cf2', '#532a85'], ['#ef7d34', '#ffb585', '#8f410d']];
const WOOD = ['#a5683c', '#d09a68', '#5d3417'];
// The sky from the ground up: every colour belongs to a height in blocks
const SKIES = {
  light: [[0, '#bfe6fb'], [18, '#7fc0ee'], [40, '#4a7fcb'], [65, '#2c3f86'], [90, '#17163f']],
  dark:  [[0, '#2a3566'], [18, '#212a58'], [40, '#191d47'], [65, '#121336'], [90, '#0b0a26']]
};
const MOON_SKY = [[0, '#1a1838'], [90, '#0b0a26']];

function mixColours(one, two, part) {
  const read = text => [1, 3, 5].map(i => parseInt(text.slice(i, i + 2), 16)), [a, b] = [read(one), read(two)];
  return `rgb(${a.map((value, i) => Math.round(value + (b[i] - value) * part)).join(' ')})`;
}
function skyAt(sky, height) {
  const next = sky.findIndex(([from]) => from > height);
  if (next === -1) return sky.at(-1)[1];
  if (next === 0) return sky[0][1];
  const [from, look] = sky[next - 1], [to, look2] = sky[next];
  return mixColours(look, look2, (height - from) / (to - from));
}

function drawBoard(pen, time) {
  const { world } = game, { width, height } = VIEW;
  const goal = Math.min(FLOOR + 1.6 - height, towerTop(world) - ABOVE - 2.1);
  camera = camera === null || isCalm.matches ? goal : camera + (goal - camera) * Math.min(1, time * 3.5);
  drawSky(pen, world, width, height);
  pen.save();
  pen.translate(width / 2, -camera);
  drawGround(pen, world);
  drawBestLine(pen, world);
  for (const body of world.bodies) if (body.id > 0) drawBody(pen, body);
  drawHeld(pen, world);
  drawEffects(pen, time);
  pen.restore();
}

function drawSky(pen, world, width, height) {
  const isMoon = world.pull < 10, sky = isMoon ? MOON_SKY : SKIES[colours.isDark ? 'dark' : 'light'];
  const paint = pen.createLinearGradient(0, 0, 0, height);
  paint.addColorStop(0, skyAt(sky, -camera));
  paint.addColorStop(1, skyAt(sky, -camera - height));
  pen.fillStyle = paint;
  pen.fillRect(0, 0, width, height);
  // Stars come out high up. They move slower than the tower, because they are far away.
  const night = isMoon || colours.isDark ? 1 : Math.max(0, Math.min(1, (-camera - 45) / 25));
  if (night) {
    pen.fillStyle = '#ffffff';
    for (let i = 0; i < 45; i++) {
      pen.globalAlpha = night * (.3 + seededRandom(3, i) * .6);
      const y = (seededRandom(5, i) * height - camera * .12) % height;
      pen.fillRect(seededRandom(4, i) * width, y, .05, .05);
    }
    pen.globalAlpha = 1;
  }
  if (isMoon) return;
  // Clouds. With wind they drift, so you see which way it blows.
  const drift = (world.clock ?? 0) * .05;
  pen.fillStyle = colours.isDark ? 'rgb(255 255 255 / .07)' : 'rgb(255 255 255 / .6)';
  for (let i = 0; i < 14; i++) {
    // Halfway as fast as the tower, so they seem further away
    const y = 2 - i * 3.4 - (camera + 11.6) * .5, x = (seededRandom(8, i) * 14 + drift * (1 + i % 3)) % 14 - 2, size = .5 + seededRandom(9, i) * .4;
    if (y < -2 || y > height + 2) continue;
    for (const [right, up, part] of [[-1, 0, .8], [0, .35, 1.1], [1.1, 0, .85]]) {
      pen.beginPath();
      pen.arc(x + right * size, y - up * size, size * part, 0, 2 * Math.PI);
      pen.fill();
    }
  }
}

function drawGround(pen, { pull, base }) {
  const isMoon = pull < 10;
  if (!isMoon) {                                   // hills far away
    pen.fillStyle = colours.isDark ? '#22365a' : '#8fcfa4';
    pen.beginPath();
    pen.ellipse(-3.5, FLOOR + .6, 5, 2.6, 0, Math.PI, 0);
    pen.ellipse(4.2, FLOOR + .6, 4.4, 1.9, 0, Math.PI, 0);
    pen.fill();
  }
  pen.fillStyle = isMoon ? '#8d8aa3' : colours.isDark ? '#1c4430' : '#4f9d62';
  pen.fillRect(-6, FLOOR, 12, 8);
  if (isMoon) for (const [x, y, size] of [[-3.8, .7, .6], [3.4, .9, .8], [-1, 1.3, .35]]) {
    pen.fillStyle = '#747089';
    pen.beginPath();
    pen.ellipse(x, FLOOR + y, size, size * .35, 0, 0, 2 * Math.PI);
    pen.fill();
  }
  if (base === 'solid') { pen.fillStyle = 'rgb(20 10 40 / .2)'; pen.fillRect(-BASE / 2 - .2, FLOOR, BASE + .4, .12); }
}

// Where your best tower ended. Only when all blocks are equally high, or it would not be true.
function drawBestLine(pen, { shapes, base, players }) {
  const best = players ? 0 : bestScore(game.mode, game.level);
  if (shapes || base !== 'solid' || best < 3) return;
  const y = -best * HIGH;
  pen.strokeStyle = pen.fillStyle = 'rgb(255 255 255 / .8)';
  pen.lineWidth = .05;
  pen.setLineDash([.25, .2]);
  pen.beginPath();
  pen.moveTo(-5, y);
  pen.lineTo(5, y);
  pen.stroke();
  pen.setLineDash([]);
  pen.font = `700 .42px ${colours.font}`;
  pen.textAlign = 'left';
  pen.textBaseline = 'bottom';
  pen.fillText(t('best', { n: best }), -4.8, y - .06);
}

function drawShape(pen, shape, [front, edge, line]) {
  const trace = part => {
    pen.beginPath();
    for (const [x, y] of shape) pen.lineTo(x * part, y * part);
    pen.closePath();
  };
  pen.lineJoin = 'round';
  trace(.97);
  pen.fillStyle = front;
  pen.fill();
  pen.lineWidth = .07;
  pen.strokeStyle = line;
  pen.stroke();
  // The light comes from above: sides that look up are lighter
  pen.save();
  trace(.93);
  pen.clip();
  pen.lineWidth = .2;
  pen.strokeStyle = edge;
  pen.beginPath();
  shape.forEach(([x1, y1], i) => {
    const [x2, y2] = shape[(i + 1) % shape.length];
    if (x2 - x1 > .1) { pen.moveTo(x1 * .95, y1 * .95); pen.lineTo(x2 * .95, y2 * .95); }
  });
  pen.stroke();
  pen.restore();
}

function drawBody(pen, body) {
  pen.save();
  pen.globalAlpha = body.lost > 1 ? Math.max(0, 1 - (body.lost - 1) / .6) : 1;
  pen.translate(body.x, body.y);
  pen.rotate(body.angle);
  drawShape(pen, body.shape, body.id === 1 ? WOOD : BLOCKS[body.look]);
  pen.restore();
}

// The crane with the next block. When you build yourself, a hand's width of rope is enough.
function drawHeld(pen, world) {
  const y = towerTop(world) - ABOVE, rail = camera + .45;
  pen.fillStyle = '#f0b323';
  if (world.rule === 'crane') {
    pen.fillRect(-5, rail - .12, 10, .24);
    pen.fillStyle = 'rgb(36 26 54 / .35)';
    for (let x = -4.8; x < 5; x += .6) pen.fillRect(x, rail - .12, .22, .24);
  }
  if (!world.held) return;
  const { x, shape, look, angle } = world.held, lowest = Math.max(...cornersOf({ shape, x, y, angle }).map(([, down]) => down));
  if (MODES[game.mode].levels[game.level].hasLine || world.rule === 'build') {
    pen.strokeStyle = 'rgb(255 255 255 / .55)';
    pen.lineWidth = .05;
    pen.setLineDash([.16, .2]);
    pen.beginPath();
    pen.moveTo(x, lowest + .15);
    pen.lineTo(x, Math.max(towerTop(world), lowest + .3));
    pen.stroke();
    pen.setLineDash([]);
  }
  pen.strokeStyle = world.pull < 10 || colours.isDark ? '#bdb2da' : '#241a36';
  pen.lineWidth = .06;
  pen.beginPath();
  pen.moveTo(x, rail);
  pen.lineTo(x, y);
  pen.stroke();
  pen.fillStyle = '#241a36';
  pen.beginPath();
  pen.roundRect(x - .35, rail - .22, .7, .44, .12);
  pen.fill();
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  drawShape(pen, shape, BLOCKS[look]);
  pen.restore();
}

function drawEffects(pen, time) {
  for (const bit of bits) {
    bit.age += time;
    pen.globalAlpha = Math.max(0, 1 - bit.age * 2);
    pen.fillStyle = bit.look;
    pen.beginPath();
    pen.arc(bit.x + bit.right * bit.age, bit.y + bit.down * bit.age, .1, 0, 2 * Math.PI);
    pen.fill();
  }
  bits = bits.filter(({ age }) => age < .5);
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.lineJoin = 'round';
  for (const label of labels) {
    label.age += time;
    pen.globalAlpha = Math.max(0, Math.min(1, 1.6 - Math.max(0, label.age) * 1.6));
    pen.font = `800 .75px ${colours.font}`;
    const half = pen.measureText(label.text).width / 2 + .2, x = Math.max(half - 5, Math.min(5 - half, label.x)), y = label.y - Math.max(0, label.age) * .8;
    pen.lineWidth = .18;
    pen.strokeStyle = '#241a36';
    pen.strokeText(label.text, x, y);
    pen.fillStyle = '#ffffff';
    pen.fillText(label.text, x, y);
  }
  labels = labels.filter(({ age }) => age < 1);
  pen.globalAlpha = 1;
}

startArcade();
