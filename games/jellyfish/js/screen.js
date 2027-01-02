/*
  1560 Games Space Jellyfish, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the board, and lets the rockets follow your fingers.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here. The sky, the rocket and flying bits are in space.js.
*/

const SOUNDS = {
  shoot:  { tone: [900, 380], time: .08, volume: .025 },
  hit:    { tone: [300, 620], time: .12, volume: .06, shape: 'triangle' },
  dive:   { tone: [700, 260], time: .5, volume: .03, shape: 'sine' },
  appear: { tone: [500, 760], time: .5, volume: .03, shape: 'sine' },
  comet:  { tone: [660, 1560], time: .35, volume: .06 },
  lost:   { hiss: 420, time: .5, volume: .3 },
  wave:   { tone: [392, 784], time: .4, volume: .06 }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => fieldOf(game.world);
const isSharp = () => game.world.rule === 'sharp';
const startText = () => (game.seconds ? 'tapToGoOn' : 'tapToStart');
const statusTexts = () => [t('swarm', { n: game.world.wave }), game.world.score, t('best', { n: Math.max(bestScore(game.mode, game.level), game.world.score) })];
const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + t('points', { n: world.score });
const endTexts = () => ({ title: t('over_' + game.world.over), big: t('points', { n: game.world.score }) });

/* ---------- Fingers and keys ----------
   A rocket goes to where the finger is. With two players, a finger that comes down on the top half is for the
   top rocket. After that it may go anywhere. */

const fingers = new Map();         // the number of the finger -> the player it belongs to
const keys = new Set();
const KEYS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], a: [1, -1], d: [1, 1] };     // the player, and which way
const KEY_SPEED = 85;

function placeOf(event) {
  const place = canvas.getBoundingClientRect();
  return { x: (event.clientX - place.left) / place.width * FIELD.width, isTop: event.clientY < place.top + place.height / 2 };
}

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('button') || !canPlay()) return;
  const { x, isTop } = placeOf(event), player = isDuo(game.world) && isTop ? 1 : 0;
  // The touch that starts the game does not shoot in Sharp aim
  fingers.set(event.pointerId, { player, isStart: isWaiting });
  game.world.ships[player].wanted = x;
  goOn();
});
window.addEventListener('pointermove', event => {
  const finger = fingers.get(event.pointerId);
  if (finger && canPlay()) game.world.ships[finger.player].wanted = placeOf(event).x;
});
window.addEventListener('pointerup', event => {
  const finger = fingers.get(event.pointerId);
  if (finger && !finger.isStart && isSharp() && canPlay() && !isWaiting) game.world.ships[finger.player].trigger = true;
  fingers.delete(event.pointerId);
});
window.addEventListener('pointercancel', event => fingers.delete(event.pointerId));

const nameOf = event => (event.key.length === 1 ? event.key.toLowerCase() : event.key);
window.addEventListener('keydown', event => {
  const key = nameOf(event);
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay()) return;
  if (key === 'ArrowUp' && isSharp() && !isWaiting && !event.repeat) game.world.ships[0].trigger = true;
  if (!Object.hasOwn(KEYS, key)) return;
  keys.add(key);
  goOn();
});
window.addEventListener('keyup', event => keys.delete(nameOf(event)));
window.addEventListener('blur', () => keys.clear());

const onSwipe = () => {};          // fingers and keys are handled above
const onTap = () => {};

function playStep(seconds) {
  for (const key of keys) {
    const [player, way] = KEYS[key], ship = game.world.ships[isDuo(game.world) ? player : 0];
    ship.wanted = Math.max(4, Math.min(FIELD.width - 4, ship.x + way * KEY_SPEED * seconds));
  }
  return playJelly(game.world, seconds);
}

/* ---------- Small effects ---------- */

let clock = 0;                     // makes the jellyfish swim

function onShow() {
  clearBits();
  fingers.clear();
  keys.clear();
}

function onEvent({ type, x, y, kind, points }) {
  if (type === 'hit') {
    burst(x, y, JELLIES[kind], 9);
    if (isSharp() || points >= 40) label(x, y, points);
  }
  if (type === 'comet') { burst(x, y, GOLD, 16, 36); label(x, y + 3, points); }
  if (type === 'lost') burst(x, y, FIRE, 22, 44);
}

/* ---------- Drawing ----------
   The board is 100 wide and 140 high, or 176 for two. Then everything on the side of the top player is upside down. */

const JELLIES = ['#ff9ecb', '#8fb8ff', '#b7f27c'];           // one colour per kind, and each kind has its own shape
const CLOUD = '#8d7fc4', STING = '#ffe08a';

// Draws something at the bottom, and for two also at the top, for the player who sits there. space.js knows only the
// board of 140 high, so for two the drawing first moves down.
function drawForAll(pen, world, drawIt) {
  const { width, height } = fieldOf(world);
  for (const { up } of world.ships) {
    pen.save();
    if (up) { pen.translate(width, height); pen.rotate(Math.PI); }
    pen.translate(0, height - FIELD.height);
    drawIt();
    pen.restore();
  }
}

// The words for the player at the top, upside down. Both texts stand between the clouds and the swarm.
function placeWaitTexts(world) {
  const turned = find('turned-text'), shows = isDuo(world) && isWaiting && !game.finished;
  turned.hidden = !shows;
  setText('turned-text', shows ? t(startText()) : '');
  const margin = shows ? canvas.offsetTop + 44 * canvas.clientHeight / DUO.height + 'px' : '';
  find('wait-text').style.marginBottom = turned.style.marginTop = margin;
}

function drawBoard(pen, time) {
  const { world } = game, { height } = fieldOf(world);
  clock += time;
  placeWaitTexts(world);
  drawOnce(pen, 'sky', height, sheet => { sheet.scale(1, height / FIELD.height); drawSky(sheet); });

  pen.fillStyle = CLOUD;
  for (const { x, y } of world.clouds) disc(pen, x, y, 1.75);
  for (const jelly of world.swarm) {
    const { x, y } = middleOf(world, jelly);
    if (y > -6) drawJelly(pen, x, y, jelly.kind, wayOf(jelly), jelly.column);
  }
  for (const jelly of world.loose) drawJelly(pen, jelly.x, jelly.y, jelly.kind, jelly.isYoung ? .6 : wayOf(jelly), jelly.x / 30);
  if (world.comet) drawComet(pen, world.comet.x, cometY(world), Math.sign(world.comet.right));

  for (const { x, y, player } of world.shots) {
    pen.fillStyle = PLAYERS[player];
    pen.fillRect(x - .45, y - 2, .9, 4);
  }
  pen.strokeStyle = STING;
  pen.lineWidth = .9;
  pen.lineJoin = 'round';
  pen.beginPath();
  for (const { x, y, up } of world.stings) {                  // a small zigzag
    const way = wayOf({ up });
    pen.moveTo(x - .8, y - 3 * way);
    pen.lineTo(x + .8, y - 1.5 * way);
    pen.lineTo(x - .8, y);
    pen.lineTo(x, y + 1.6 * way);
  }
  pen.stroke();

  for (const [player, ship] of world.ships.entries()) {
    if (world.over === 'lives' && ship.safe) continue;
    const y = shipY(world, ship.up);
    drawRocket(pen, { x: ship.x, y, angle: ship.up ? Math.PI : 0, colour: PLAYERS[player], flame: isWaiting ? .3 : .45 + .15 * Math.sin(clock * 30) });
    if (ship.safe) drawShield(pen, ship.x, y, PLAYERS[player], Math.min(1, ship.safe));
    if (ship.triple) {                                        // how long you still shoot three at a time
      pen.fillStyle = GOLD;
      pen.fillRect(ship.x - 4 * ship.triple / TRIPLE, y + wayOf(ship) * 5.45 - .45, 8 * ship.triple / TRIPLE, .9);
    }
  }
  drawForAll(pen, world, () => drawLives(pen, world.lives));
  if (world.combo > 1) writeInSpace(pen, '×' + world.combo, FIELD.width - 9, FIELD.height - 5, 6);
  drawBits(pen, time);
  if (world.rest > 0 && !isWaiting) drawForAll(pen, world, () => writeInSpace(pen, t('swarm', { n: world.wave }), FIELD.width / 2, 84, 9));
}

// A bell with arms. A size below 0 turns it upside down. Kind 0 is high and pointed, kind 1 is round, kind 2 is flat and wide.
function drawJelly(pen, x, y, kind, size, start) {
  const swim = isCalm.matches ? 0 : Math.sin(clock * 5 + start * 1.3);
  pen.save();
  pen.translate(x, y);
  pen.scale(size * (1 + swim * .06), size * (1 - swim * .06));
  pen.strokeStyle = pen.fillStyle = JELLIES[kind];
  pen.lineWidth = .8;
  pen.lineCap = 'round';
  pen.beginPath();
  for (const arm of kind === 0 ? [-1.6, 0, 1.6] : kind === 1 ? [-2.2, -.75, .75, 2.2] : [-3, -1.5, 0, 1.5, 3]) {
    pen.moveTo(arm, .4);
    pen.quadraticCurveTo(arm + swim * 1.3, 2.2, arm - swim * .8, kind === 0 ? 4.4 : 3.6);
  }
  pen.stroke();
  pen.beginPath();
  if (kind === 0) {
    pen.moveTo(-2.8, .9);
    pen.bezierCurveTo(-2.8, -2.4, -1, -3, 0, -4.4);
    pen.bezierCurveTo(1, -3, 2.8, -2.4, 2.8, .9);
  } else {
    const wide = kind === 1 ? 3.3 : 4.1, high = kind === 1 ? 4.7 : 3.4;
    pen.moveTo(-wide, .9);
    pen.bezierCurveTo(-wide, -high, wide, -high, wide, .9);
  }
  pen.closePath();
  pen.fill();
  pen.fillStyle = SKY;                                        // the eyes
  disc(pen, -1.1, -.6, .55);
  disc(pen, 1.1, -.6, .55);
  pen.restore();
}

function drawComet(pen, x, y, way) {
  pen.fillStyle = GOLD;
  for (let i = 5; i >= 0; i--) {
    pen.globalAlpha = 1 - i * .17;
    disc(pen, x - way * i * 2, y - (i % 2) * .5, 2.6 - i * .36);
  }
  pen.globalAlpha = 1;
}

renewTogether();                                             // see game.js
startArcade();
