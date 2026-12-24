/*
  1560 Games Rebound, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the field, and lets the bats follow your fingers.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  hit:   { tone: [430, 500], time: .07, volume: .06 },
  edge:  { tone: [230, 210], time: .05, volume: .045 },
  point: { tone: [523, 1046], time: .3, volume: .06 },
  lost:  { tone: [250, 90], time: .35, volume: .08 }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => FIELD;
const isFriend = () => MODES[game.mode].friend;
const isWall = () => game.world.rule === 'wall';
const startText = () => (game.seconds ? 'tapToGoOn' : 'tapToStart');

function statusTexts() {
  const { score, lives } = game.world, best = Math.max(isWall() ? bestScore(game.mode, game.level) : 0, score[0]);
  return isWall() ? [t('ballsLeft', { n: lives }), score[0], t('best', { n: best })]
    : [t(game.level), '', t('firstTo', { n: GOAL })];
}

function describeSaved({ mode, level, world: { score } }) {
  return `${t(level)}, ${mode === 'wall' ? t('points', { n: score[0] }) : `${score[0]}\u2013${score[1]}`}`;
}

function endTexts() {
  const { score, over, longest } = game.world;
  if (isWall()) return { title: t('wellPlayed'), big: t('points', { n: score[0] }) };
  const title = isFriend() ? t(over === 0 ? 'bottomWins' : 'topWins') : t(over === 0 ? 'youWin' : 'computerWins');
  return { title, big: `${score[0]}\u2013${score[1]}`, text: t('longestRally', { n: longest }) };
}

/* ---------- Fingers ----------
   A bat goes to the finger. With two players, a finger on the upper half of the screen is for the bat at the top.
   So both can hold a finger down at the same time. */

const fingers = new Map();         // the number of the finger -> the player it belongs to
const keys = new Set();
const KEYS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], a: [1, -1], d: [1, 1] };
const KEY_SPEED = 150;             // for playing with the keyboard

function placeOf(event) {
  const place = canvas.getBoundingClientRect();
  return { x: (event.clientX - place.left) / place.width * FIELD.width, y: (event.clientY - place.top) / place.height * FIELD.height };
}

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('button') || !canPlay()) return;
  const { x, y } = placeOf(event), player = isFriend() && y < FIELD.height / 2 ? 1 : 0;
  fingers.set(event.pointerId, player);
  game.world.bats[player].wanted = x;
  goOn();
});
window.addEventListener('pointermove', event => {
  if (fingers.has(event.pointerId) && canPlay()) game.world.bats[fingers.get(event.pointerId)].wanted = placeOf(event).x;
});
for (const name of ['pointerup', 'pointercancel']) window.addEventListener(name, event => fingers.delete(event.pointerId));

window.addEventListener('keydown', event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (!Object.hasOwn(KEYS, key) || event.ctrlKey || event.metaKey || !canPlay()) return;
  keys.add(key);
  goOn();
});
window.addEventListener('keyup', event => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
window.addEventListener('blur', () => keys.clear());

const onSwipe = () => {};          // fingers and keys are handled above
const onTap = () => {};

function playStep(seconds) {
  for (const key of keys) {
    const [player, way] = KEYS[key], bat = game.world.bats[isFriend() ? player : 0], half = bat.width / 2;
    if (player === 1 && !isFriend()) continue;
    bat.wanted = Math.max(half, Math.min(FIELD.width - half, bat.x + way * KEY_SPEED * seconds));
  }
  return playRebound(game.world, seconds);
}

/* ---------- Small effects ---------- */

let flashes = [], trails = new Map();     // rings where the ball bounced, and where each ball has just been

function onShow() {
  flashes = [];
  trails = new Map();
  fingers.clear();
  keys.clear();
}

function onEvent({ type, x, y, player }) {
  if (type === 'hit' || type === 'edge') flashes.push({ x, y, age: 0, size: type === 'hit' ? 9 : 5 });
  if (type === 'point' || type === 'lost') flashes.push({ x, y: player === 0 ? FIELD.height : 0, age: 0, size: 34 });
}

/* ---------- Drawing ---------- */

// The bottom player and the ball at the bottom are mint, the other player is pink
const batColours = () => (colours.isDark ? ['#7ff0c4', '#f59bc0'] : ['#0f9a69', '#d6437f']);

function bar(pen, x, y, width) {
  pen.beginPath();
  pen.roundRect(x - width / 2, y - BAT.height / 2, width, BAT.height, BAT.height / 2);
  pen.fill();
}

function drawBoard(pen, time) {
  const { world } = game, { width, height } = FIELD, players = batColours();
  pen.fillStyle = colours.paper;
  pen.fillRect(0, 0, width, height);
  if (isWall()) {
    pen.fillStyle = colours.own;
    pen.fillRect(0, 0, width, 1.6);
  } else {
    pen.fillStyle = colours.peer;
    pen.fillRect(0, 0, width, 2);                    // the goals
    pen.fillRect(0, height - 2, width, 2);
    pen.strokeStyle = colours.peer;
    pen.lineWidth = 1.4;
    pen.setLineDash([4, 4]);
    pen.beginPath();
    pen.moveTo(2, height / 2);
    pen.lineTo(width, height / 2);
    pen.stroke();
    pen.setLineDash([]);
    drawScore(pen, world.score[0], height * .64, false);
    drawScore(pen, world.score[1], height * .36, isFriend());
  }

  pen.fillStyle = colours.own;
  for (const { x, y, width } of world.blocks) bar(pen, x, y, width);
  for (const [player, bat] of world.bats.entries()) {
    pen.fillStyle = players[player];
    bar(pen, bat.x, batY(player), bat.width);
  }
  for (const flash of flashes) {
    flash.age += time;
    pen.globalAlpha = Math.max(0, .5 - flash.age * 1.6);
    pen.strokeStyle = colours.own;
    pen.lineWidth = .9;
    pen.beginPath();
    pen.arc(flash.x, flash.y, BALL + flash.size * Math.min(1, flash.age * 3), 0, 2 * Math.PI);
    pen.stroke();
  }
  flashes = flashes.filter(({ age }) => age < .32);
  for (const ball of world.balls) drawBall(pen, ball, time);
  for (const ball of trails.keys()) if (!world.balls.includes(ball)) trails.delete(ball);
  pen.globalAlpha = 1;
}

// The score lies large in the field, behind the ball. For two players the upper one is upside down,
// because that player looks from the other side.
function drawScore(pen, score, y, isTurned) {
  pen.save();
  pen.translate(FIELD.width / 2, y);
  if (isTurned) pen.rotate(Math.PI);
  pen.font = `800 30px ${colours.font}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.globalAlpha = .28;
  pen.fillStyle = colours['ink-soft'];
  pen.fillText(score, 0, 0);
  pen.restore();
}

function drawBall(pen, ball, time) {
  const dot = (x, y, radius) => { pen.beginPath(); pen.arc(x, y, radius, 0, 2 * Math.PI); pen.fill(); };
  const trail = trails.get(ball) ?? [];
  trails.set(ball, trail);
  pen.fillStyle = colours.ink;
  if (time) { trail.push([ball.x, ball.y]); if (trail.length > 9) trail.shift(); }
  if (!isCalm.matches && ball.wait <= 0) {
    trail.forEach(([x, y], i) => { pen.globalAlpha = .035 * (i + 1); dot(x, y, BALL * (.4 + i / 18)); });
  }
  pen.globalAlpha = 1;
  if (ball.wait <= 0) return dot(ball.x, ball.y, BALL);

  // A served ball first grows, with an arrow that shows where it goes
  dot(ball.x, ball.y, BALL * Math.max(0, Math.min(1, 1.2 - ball.wait)));
  const speed = Math.hypot(ball.right, ball.down), right = ball.right / speed, down = ball.down / speed;
  pen.save();
  pen.translate(ball.x + right * 7, ball.y + down * 7);
  pen.rotate(Math.atan2(down, right));
  pen.strokeStyle = colours.ink;
  pen.lineWidth = .9;
  pen.lineCap = pen.lineJoin = 'round';
  pen.beginPath();
  pen.moveTo(-1.2, -2);
  pen.lineTo(1.2, 0);
  pen.lineTo(-1.2, 2);
  pen.stroke();
  pen.restore();
}

startArcade();
