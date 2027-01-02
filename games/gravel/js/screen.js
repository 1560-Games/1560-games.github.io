/*
  1560 Games Space Gravel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the board, and lets your finger steer the rocket.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here. The sky, the rocket and flying bits are in space.js.
*/

const SOUNDS = {
  shoot:  { tone: [820, 340], time: .07, volume: .018 },
  hit:    { hiss: 700, time: .22, volume: .22 },
  appear: { tone: [300, 420], time: .5, volume: .03, shape: 'sawtooth' },
  spark:  { tone: [500, 200], time: .12, volume: .03, shape: 'sawtooth' },
  drone:  { tone: [660, 1560], time: .35, volume: .06 },
  gift:   { tone: [523, 1046], time: .25, volume: .06 },
  shield: { tone: [880, 220], time: .3, volume: .06, shape: 'triangle' },
  lost:   { hiss: 300, time: .6, volume: .35 },
  wave:   { tone: [392, 784], time: .4, volume: .06 }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => FIELD;
const isTogether = () => game.world.ships.length > 1;
const startText = () => (game.seconds ? 'tapToGoOn' : 'tapToStart');
const statusTexts = () => [t('wave', { n: game.world.wave }), game.world.score, t('best', { n: Math.max(bestScore(game.mode, game.level), game.world.score) })];
const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + t('points', { n: world.score });
const endTexts = () => ({ title: t('over_' + game.world.over), big: t('points', { n: game.world.score }) });

/* ---------- Fingers ----------
   Where a finger comes down is the middle of an invisible joystick. The way you push it is where the rocket
   points, and how far you push is how hard the engine works. If you push on, the middle comes along,
   so you can always turn back quickly. With two players, the half where the finger comes down decides. */

const TURN_FROM = 7, PUSH_FROM = 20, PUSH_FULL = 58;     // pixels
const sticks = new Map();           // the number of the finger -> { player, x, y }

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('button') || !canPlay()) return;
  const place = canvas.getBoundingClientRect(), isUpper = event.clientY < place.top + place.height / 2;
  sticks.set(event.pointerId, { player: isTogether() && isUpper ? 1 : 0, x: event.clientX, y: event.clientY });
  goOn();
});

window.addEventListener('pointermove', event => {
  const stick = sticks.get(event.pointerId);
  if (!stick || !canPlay()) return;
  const right = event.clientX - stick.x, down = event.clientY - stick.y, far = Math.hypot(right, down);
  if (far < TURN_FROM) return;
  const ship = game.world.ships[stick.player];
  ship.aim = Math.atan2(right, -down);
  ship.push = Math.max(0, Math.min(1, (far - PUSH_FROM) / (PUSH_FULL - PUSH_FROM)));
  if (far > PUSH_FULL) {
    stick.x = event.clientX - right / far * PUSH_FULL;
    stick.y = event.clientY - down / far * PUSH_FULL;
  }
});

for (const name of ['pointerup', 'pointercancel']) {
  window.addEventListener(name, event => {
    const stick = sticks.get(event.pointerId);
    sticks.delete(event.pointerId);
    if (stick && game) letGo(game.world.ships[stick.player]);
  });
}
function letGo(ship) {
  if (ship) Object.assign(ship, { aim: null, push: 0 });
}

/* ---------- Keys and buttons ----------
   Both stay in `held` for as long as they are down. */

const held = new Set();
const KEYS = { ArrowLeft: [0, 'left'], ArrowRight: [0, 'right'], ArrowUp: [0, 'up'], a: [1, 'left'], d: [1, 'right'], w: [1, 'up'] };
const nameOf = event => (event.key.length === 1 ? event.key.toLowerCase() : event.key);

function hold(key) {
  held.add(key);
  goOn();
  steerByKeys();
}
function release(key) {
  if (held.delete(key)) steerByKeys();
}

function steerByKeys() {
  if (!game) return;
  for (const [player, ship] of game.world.ships.entries()) {
    const isHeld = way => Object.keys(KEYS).some(key => held.has(key) && KEYS[key][1] === way && (!isTogether() || KEYS[key][0] === player));
    ship.turn = isHeld('right') - isHeld('left');
    if (ship.aim === null) ship.push = Number(isHeld('up'));
  }
}

window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay()) return;
  if (Object.hasOwn(KEYS, nameOf(event))) hold(nameOf(event));
});
window.addEventListener('keyup', event => release(nameOf(event)));

function letAllGo() {
  sticks.clear();
  held.clear();
  if (game) for (const ship of game.world.ships) Object.assign(ship, { aim: null, push: 0, turn: 0 });
}
window.addEventListener('blur', letAllGo);

const BUTTON_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp' };
for (const button of document.querySelectorAll('#arrows button')) {
  const key = BUTTON_KEYS[button.dataset.way];
  button.addEventListener('pointerdown', () => { if (canPlay()) hold(key); });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) button.addEventListener(name, () => release(key));
  button.addEventListener('contextmenu', event => event.preventDefault());       // a long press is no right click
}

const onSwipe = () => {};          // everything is handled above
const onTap = () => {};
const playStep = seconds => playGravel(game.world, seconds);

/* ---------- Small effects ---------- */

let clock = 0;

function onShow() {
  clearBits();
  letAllGo();
}

function onEvent({ type, x, y, size, points }) {
  if (type === 'hit') burst(x, y, ROCKS[1], 5 + size * 3, 14 + size * 6);
  if (type === 'drone') burst(x, y, DRONE_COLOUR, 14, 34);
  if (type === 'gift') burst(x, y, GOLD, 12, 24);
  if (type === 'shield') burst(x, y, WHITE, 16, 34);
  if (type === 'lost') burst(x, y, FIRE, 22, 44);
  if (points) label(x, y, points);
}

/* ---------- Drawing ---------- */

const ROCKS = ['#5d5480', '#a99fd0'], DRONE_COLOUR = '#ff7d8f', SPARK_COLOUR = '#ffb3bd';
const EDGE = '#8d7fc4';

// Draws something again on the other side while it goes through the edge
function drawAcross(thing, size, drawIt) {
  const across = (place, most) => (game.world.rule === 'walls' ? [0] : place < size ? [0, most] : place > most - size ? [0, -most] : [0]);
  for (const right of across(thing.x, FIELD.width)) for (const down of across(thing.y, FIELD.height)) drawIt(thing.x + right, thing.y + down);
}

function drawBoard(pen, time) {
  const { world } = game;
  clock += time;
  drawOnce(pen, 'sky', 0, drawSky);
  if (world.rule === 'star') drawStar(pen);
  if (world.gift) drawGift(pen, world.gift);
  for (const rock of world.rocks) drawAcross(rock, ROCK[rock.size] * 1.2, (x, y) => drawRock(pen, rock, x, y));
  if (world.drone) drawAcross(world.drone, DRONE + 2, (x, y) => drawDrone(pen, x, y));

  pen.fillStyle = SPARK_COLOUR;
  for (const { x, y } of world.sparks) disc(pen, x, y, 1);
  for (const { x, y, player } of world.shots) {
    pen.fillStyle = PLAYERS[player];
    disc(pen, x, y, .8);
  }
  for (const [player, ship] of world.ships.entries()) {
    if (world.over) continue;
    drawAcross(ship, 6, (x, y) => {
      drawRocket(pen, { x, y, angle: ship.angle, colour: PLAYERS[player], size: .85, flame: ship.push * (.8 + .3 * Math.sin(clock * 40)) });
      if (ship.shield) drawShield(pen, x, y, GOLD);
      if (ship.safe) drawShield(pen, x, y, PLAYERS[player], Math.min(1, ship.safe));
    });
  }
  if (world.rule === 'walls') {
    pen.strokeStyle = EDGE;
    pen.lineWidth = 1.2;
    pen.strokeRect(.6, .6, FIELD.width - 1.2, FIELD.height - 1.2);
  }
  drawLives(pen, world.lives);
  drawBits(pen, time);
  if (world.rest > 0 && !isWaiting) writeInSpace(pen, t('wave', { n: world.wave }), FIELD.width / 2, 45, 9);
}

// A rock has nine corners, each a bit further out or in. Its seed decides, so it keeps its shape.
function drawRock(pen, rock, x, y) {
  const radius = ROCK[rock.size], turned = isCalm.matches ? rock.seed : rock.seed + clock * rock.spin;
  pen.save();
  pen.translate(x, y);
  pen.rotate(turned % (2 * Math.PI));
  pen.fillStyle = ROCKS[0];
  pen.strokeStyle = ROCKS[1];
  pen.lineWidth = .8;
  pen.lineJoin = 'round';
  pen.beginPath();
  for (let i = 0; i < 9; i++) {
    const angle = i / 9 * 2 * Math.PI, far = radius * (.84 + seededRandom(rock.seed, 20 + i) * .32);
    pen.lineTo(Math.cos(angle) * far, Math.sin(angle) * far);
  }
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.fillStyle = ROCKS[1];                                   // two craters
  pen.globalAlpha = .45;
  disc(pen, radius * .3, -radius * .25, radius * .22);
  disc(pen, -radius * .35, radius * .3, radius * .14);
  pen.globalAlpha = 1;
  pen.restore();
}

function drawDrone(pen, x, y) {
  const blink = Math.sin(clock * 9) > 0;
  pen.strokeStyle = pen.fillStyle = DRONE_COLOUR;
  pen.lineWidth = .8;
  pen.beginPath();
  pen.moveTo(x - 4.6, y - 2.4); pen.lineTo(x + 4.6, y + 2.4);
  pen.moveTo(x + 4.6, y - 2.4); pen.lineTo(x - 4.6, y + 2.4);
  pen.stroke();
  for (const [right, down] of [[-4.6, -2.4], [4.6, 2.4], [4.6, -2.4], [-4.6, 2.4]]) disc(pen, x + right, y + down, 1.3);
  disc(pen, x, y, 2.6);
  pen.fillStyle = blink ? WHITE : SKY;
  disc(pen, x, y, 1.1);
}

function drawGift(pen, { x, y, left }) {
  if (left < 3 && !isCalm.matches && Math.sin(clock * 16) > .3) return;         // nearly gone
  pen.strokeStyle = GOLD;
  pen.lineWidth = 1.1;
  pen.beginPath();
  pen.arc(x, y, GIFT, 0, 2 * Math.PI);
  pen.stroke();
  pen.fillStyle = GOLD;                                       // a small shield
  pen.beginPath();
  pen.moveTo(x - 1.5, y - 1.6);
  pen.lineTo(x + 1.5, y - 1.6);
  pen.quadraticCurveTo(x + 1.6, y + .9, x, y + 1.9);
  pen.quadraticCurveTo(x - 1.6, y + .9, x - 1.5, y - 1.6);
  pen.fill();
}

function drawStar(pen) {
  pen.fillStyle = GOLD;
  for (const [size, alpha] of [[14, .07], [9.5, .13], [6.8, .25], [STAR_SIZE, 1]]) {
    pen.globalAlpha = alpha;
    disc(pen, MIDDLE.x, MIDDLE.y, size + (alpha < 1 && !isCalm.matches ? Math.sin(clock * 2) * .5 : 0));
  }
  pen.globalAlpha = 1;
}

startArcade();
