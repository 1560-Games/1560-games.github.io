/*
  1560 Games Soap Bubbles, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the board, and lets you aim and shoot.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  shoot: { tone: [260, 420], time: .08, volume: .05, shape: 'sine' },
  stick: { tone: [240, 180], time: .06, volume: .07, shape: 'triangle' },
  swap:  { tone: [420, 520], time: .06, volume: .05, shape: 'triangle' },
  pop:   { tone: [520, 1240], time: .13, volume: .1, shape: 'sine' },
  row:   { tone: [200, 130], time: .25, volume: .09, shape: 'triangle' },
  stage: { tone: [523, 1046], time: .6, volume: .08, shape: 'triangle' },
  lose:  { tone: [300, 90], time: .5, volume: .1, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => FIELD;
const startText = () => (game.seconds ? 'tapToGoOn' : 'tapToStart');

function statusTexts() {
  const { world } = game, { rule, scores, player } = world;
  if (scores) return [`${shortName(0)}: ${scores[0]}`, '', `${shortName(1)}: ${scores[1]}`];
  const left = rule === 'rush' ? formatTime(Math.ceil(world.timeLeft)) : rule === 'few' ? t('shotsLeft', { n: world.shotsLeft })
    : hasStages(rule) ? t('stage', { n: world.stage }) : t(game.level);
  return [left, world.score, t('best', { n: Math.max(bestScore(game.mode, game.level), world.score) })];
}

const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + (world.scores ? world.scores.join('\u2013') : t('points', { n: world.score }));

function endTexts() {
  const { scores, over, score } = game.world;
  if (!scores) return { title: t('over_' + over), big: t('points', { n: score }) };
  const title = scores[0] === scores[1] ? t('nobodyWins') : t('playerWins', { n: scores[0] > scores[1] ? 1 : 2 });
  return { title, big: scores.join('\u2013'), text: t('over_' + over) };
}

/* ---------- Aiming ----------
   The angle goes from the big bubble to your finger. Straight up is 0. Below the big bubble there is no angle,
   and then letting go does nothing. A tap down there swaps the two bubbles. */

let aim = null;                    // the angle, or null
let finger = null;                 // { pointer, isStart, hasAimed }
let keyAim = 0;
const keys = new Set();
const KEY_SPEED = 1.1;             // radians per second

function angleTo(event) {
  const place = canvas.getBoundingClientRect(), unit = place.width / FIELD.width;
  const right = (event.clientX - place.left) / unit - SHOOTER.x, up = SHOOTER.y - (event.clientY - place.top) / unit;
  return up < .7 ? null : allowAngle(Math.atan2(right, up));
}

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button') || !canPlay()) return;
  // The touch that starts the game does not shoot, unless you go on to aim with it
  finger = { pointer: event.pointerId, isStart: isWaiting, hasAimed: false };
  aim = angleTo(event);
  finger.hasAimed = aim !== null;
  finger.x = event.clientX;
  finger.y = event.clientY;
  goOn();
  drawBoard(pen, 0);
});
window.addEventListener('pointermove', event => {
  if (finger?.pointer !== event.pointerId || !canPlay()) return;
  if (Math.hypot(event.clientX - finger.x, event.clientY - finger.y) > 12) finger.isStart = false;
  aim = angleTo(event);
  if (aim !== null) finger.hasAimed = true;
});
window.addEventListener('pointerup', event => {
  if (finger?.pointer !== event.pointerId) return;
  const { isStart, hasAimed } = finger, angle = aim;
  finger = aim = null;
  if (isStart || !canPlay() || isWaiting) return;
  if (angle !== null) shoot(angle);
  else if (!hasAimed) swap();
});
window.addEventListener('pointercancel', () => { finger = aim = null; });

// Shooting and swapping happen between two steps, so their sounds are played here
const doNow = events => events.forEach(react);

function shoot(angle) {
  if (!game.place) return doNow(shootBubble(game.world, angle));
  aim = null;
  arcadeOnline.say(shotLine(game.world, angle));
}

function swap() {
  if (!game.place) doNow(swapBubbles(game.world));
  else if (game.world.now !== game.world.next) arcadeOnline.say('swap');
}

window.addEventListener('keydown', event => {
  if (!Object.hasOwn(ARROW_KEYS, event.key) || event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay()) return;
  if (isWaiting) { goOn(); aim = keyAim; return; }
  aim = keyAim;
  if (event.key === 'ArrowUp' && !event.repeat) shoot(keyAim);
  else if (event.key === 'ArrowDown' && !event.repeat) swap();
  else keys.add(event.key);
});
window.addEventListener('keyup', event => keys.delete(event.key));
window.addEventListener('blur', () => keys.clear());

const onSwipe = () => {};          // fingers and keys are handled above
const onTap = () => {};

function playStep(seconds) {
  const way = keys.has('ArrowRight') - keys.has('ArrowLeft');
  if (way) aim = keyAim = allowAngle(keyAim + way * KEY_SPEED * seconds);
  return playBubbles(game.world, seconds);
}

/* ---------- Small effects ---------- */

let popping = [], falling = [], labels = [];     // bubbles that are on their way out, and points
let slide = 0;                                   // how many rows the board still has to slide down

function onShow() {
  popping = [];
  falling = [];
  labels = [];
  slide = keyAim = 0;
  finger = aim = null;
  keys.clear();
}

function onEvent(event) {
  if (event.type === 'row' && !isCalm.matches) slide++;
  if (event.type === 'stage' && !isCalm.matches && !game.world.over) slide = game.world.rows.length;
  if (event.type !== 'pop') return;
  // One after the other, starting where your bubble landed
  popping.push(...event.popped.map((bubble, i) => ({ ...bubble, age: isCalm.matches ? 0 : -i * .025 })));
  falling.push(...event.fallen.map(bubble => ({ ...bubble, right: (Math.random() - .5) * 3, down: -1 - Math.random() * 2, age: 0 })));
  const { x, y } = event.popped[0];
  labels.push({ x: Math.max(1.2, Math.min(WIDE - 1.2, x)), y, text: event.points, age: 0 });
}

/* ---------- Drawing ----------
   A bubble is 1 wide. */

// Every colour has its own sign, so you can also play without seeing the colours well
const BUBBLES = ['#e5486d', '#2f8fe0', '#e0a512', '#2fa866', '#9458d6', '#e8782f'];

function drawBoard(pen, time) {
  const { world } = game, { width, height } = FIELD;
  slide = Math.max(0, slide - time * Math.max(4, slide * 5));
  pen.fillStyle = colours.paper;
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = colours.peer;
  pen.fillRect(0, LINE_Y, width, height - LINE_Y);
  pen.strokeStyle = colours['ink-soft'];
  pen.lineWidth = .05;
  pen.setLineDash([.25, .2]);
  pen.beginPath();
  pen.moveTo(0, LINE_Y);
  pen.lineTo(width, LINE_Y);
  pen.stroke();
  pen.setLineDash([]);

  // Hanging bubbles stay the same most of the time
  if (slide) drawHanging(pen);
  else drawOnce(pen, 'hanging', world.rows.map((places, row) => placeOf(world, row, 0).x + places.join()).join('/'), drawHanging);
  if (aim !== null && !world.ball && !world.over && !isWaiting) drawAim(pen);

  for (const bubble of falling) {
    bubble.age += time;
    bubble.down += 30 * time;
    bubble.x += bubble.right * time;
    bubble.y += bubble.down * time;
    pen.globalAlpha = Math.max(0, 1 - bubble.age);
    drawBubble(pen, bubble.x, bubble.y, bubble.colour);
  }
  for (const bubble of popping) {
    bubble.age += time;
    const part = Math.max(0, bubble.age / .2);
    pen.globalAlpha = Math.max(0, 1 - part);
    drawBubble(pen, bubble.x, bubble.y, bubble.colour, .5 + part * .25);
  }
  pen.globalAlpha = 1;
  falling = falling.filter(({ age }) => age < 1);
  popping = popping.filter(({ age }) => age < .2);

  if (world.ball) drawBubble(pen, world.ball.x, world.ball.y, world.ball.colour);
  drawShooter(pen);
  for (const text of labels) {
    text.age += time;
    pen.globalAlpha = Math.min(1, Math.max(0, 2 - text.age * 2));
    write(pen, text.text, text.x, text.y - text.age, .75);
  }
  pen.globalAlpha = 1;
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

function drawHanging(pen) {
  const { world } = game;
  for (const [row, places] of world.rows.entries()) for (const [column, colour] of places.entries()) {
    if (colour === null) continue;
    const { x, y } = placeOf(world, row, column);
    if (y - slide * ROW > -.5) drawBubble(pen, x, y - slide * ROW, colour);
  }
}

// The dots show the way. On Easy you also see the place where the bubble will hang.
function drawAim(pen) {
  const { world } = game, { sight } = world.level, { points, place } = lookAhead(world, aim);
  const shown = Math.floor(sight / .6);
  pen.fillStyle = BUBBLES[world.now];
  points.slice(1, shown).forEach(({ x, y }, i) => {
    pen.globalAlpha = Math.max(.2, .9 - i / shown * .7);
    circle(pen, x, y, .11);
  });
  if (place && points.length < shown) {
    const { x, y } = placeOf(world, ...place);
    pen.globalAlpha = .4;
    drawBubble(pen, x, y, world.now);
  }
  pen.globalAlpha = 1;
}

function drawShooter(pen) {
  const { world } = game, { x, y } = SHOOTER;
  if (world.over) return;
  if (world.scores) write(pen, shortName(world.player), 9.1, y, .62);
  if (world.shotsLeft !== 1 || world.ball) drawBubble(pen, x - 1.5, y + .35, world.next, .33);
  if (!world.ball && world.shotsLeft !== 0) drawBubble(pen, x, y, world.now, .56);
  if (world.rule === 'few') return;
  // One dot per shot (without popping) that you still have before a new row comes
  const patience = patienceOf(world);
  for (let i = 0; i < patience; i++) {
    const isLeft = i < patience - world.misses;
    pen.fillStyle = pen.strokeStyle = colours.own;
    pen.lineWidth = .05;
    pen.globalAlpha = isLeft ? 1 : .4;
    pen.beginPath();
    pen.arc(.5 + i * .42, y + .4, .13, 0, 2 * Math.PI);
    if (isLeft) pen.fill(); else pen.stroke();
  }
  pen.globalAlpha = 1;
}

function circle(pen, x, y, radius) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
}

function drawBubble(pen, x, y, colour, radius = .5) {
  if (colour === STONE) return drawStone(pen, x, y, radius);
  pen.save();
  pen.translate(x, y);
  pen.scale(radius * 2, radius * 2);
  pen.fillStyle = BUBBLES[colour];
  circle(pen, 0, 0, .47);
  pen.strokeStyle = 'rgb(255 255 255 / .55)';                 // light on the edge, as on a real soap bubble
  pen.lineWidth = .045;
  pen.lineCap = 'round';
  pen.beginPath();
  pen.arc(0, 0, .385, Math.PI * 1.05, Math.PI * 1.5);
  pen.stroke();
  pen.fillStyle = pen.strokeStyle = 'rgb(255 255 255 / .92)';
  pen.lineWidth = .09;
  pen.lineJoin = 'round';
  drawSign(pen, colour);
  pen.restore();
}

function drawSign(pen, colour) {
  pen.beginPath();
  if (colour === 0) {                                         // a heart
    pen.moveTo(0, .2);
    pen.bezierCurveTo(-.36, -.04, -.16, -.27, 0, -.09);
    pen.bezierCurveTo(.16, -.27, .36, -.04, 0, .2);
  } else if (colour === 1) {                                  // a drop
    pen.moveTo(0, -.24);
    pen.bezierCurveTo(.1, -.06, .17, 0, .17, .08);
    pen.arc(0, .06, .17, 0, Math.PI);
    pen.bezierCurveTo(-.17, 0, -.1, -.06, 0, -.24);
  } else if (colour === 2) {                                  // a star
    for (let i = 0; i < 10; i++) {
      const angle = i / 10 * 2 * Math.PI, far = i % 2 ? .11 : .25;
      pen.lineTo(Math.sin(angle) * far, -Math.cos(angle) * far);
    }
  } else if (colour === 3) pen.roundRect(-.16, -.16, .32, .32, .03);              // a square
  else if (colour === 4) {                                    // a ring
    pen.arc(0, 0, .15, 0, 2 * Math.PI);
    return pen.stroke();
  } else {                                                    // a triangle
    pen.moveTo(0, -.22);
    pen.lineTo(.21, .14);
    pen.lineTo(-.21, .14);
  }
  pen.closePath();
  pen.fill();
}

function drawStone(pen, x, y, radius) {
  pen.fillStyle = '#6d677d';
  circle(pen, x, y, radius * .95);
  pen.fillStyle = '#9a94aa';
  circle(pen, x - radius * .2, y - radius * .25, radius * .5);
}

startArcade();
