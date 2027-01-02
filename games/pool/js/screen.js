/*
  1560 Games Pool, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the table, and lets you aim and shoot.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  hit:     { tone: [420, 210], time: .07, volume: .1, shape: 'triangle' },
  click:   { tone: [1250, 900], time: .035, volume: .07, shape: 'triangle' },
  cushion: { tone: [170, 110], time: .07, volume: .08, shape: 'triangle' },
  pot:     { tone: [260, 120], time: .22, volume: .13, shape: 'triangle' },
  scratch: { tone: [220, 80], time: .4, volume: .12, shape: 'triangle' },
  foul:    { tone: [260, 190], time: .3, volume: .07, shape: 'triangle' },
  owns:    { tone: [523, 784], time: .25, volume: .06, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const RAIL = .95;                  // the wooden edge around the cloth
const boardSize = () => ({ width: WIDE + 2 * RAIL, height: HIGH + 2 * RAIL });
const startText = () => (game.seconds ? 'tapToGoOn' : 'dragToAim');

const nameOf = player => (game.place ? shortName(player) : game.world.computer ? t(player ? 'computerName' : 'you') : t('player', { n: player + 1 }));

// In eight-ball: what this player still has to pot, for example "full 5"
function taskOf(player) {
  const { world } = game;
  if (world.rules !== 'eight' || !world.owns[player]) return '';
  const left = leftFor(world, player);
  return left ? ` ${t(world.owns[player])} ${left}` : ' 8';
}

function statusTexts() {
  const { world } = game, left = world.balls.filter(({ number }) => number).length;
  if (!isAlone(world)) return [nameOf(0) + taskOf(0), world.player ? '▶' : '◀', nameOf(1) + taskOf(1)];
  return [t('ballsLeft', { n: left }), world.clocked ? formatTime(timeOf(game)) : world.shots, bestText()];
}
function bestText() {
  const best = bestScore(game.mode, game.level);
  return best ? t('best', { n: scoreText(game.mode, best) }) : '';
}

function describeSaved({ mode, level, world }) {
  const left = t('ballsLeft', { n: world.balls.filter(({ number }) => number).length });
  return MODES[mode].daily ? left : `${t(level)}, ${left}`;
}

function endTexts() {
  const { world } = game, { over, computer, shots, fouls } = world;
  if (isAlone(world)) {
    return { title: t('tableEmpty'), big: world.clocked ? formatTime(timeOf(game)) : t('shots', { n: shots }), text: `${fouls ? t('withFouls', { n: fouls }) + ' ' : ''}${describeResult()}` };
  }
  const isEight = world.rules === 'eight', tooEarly = isEight && leftFor(world, 1 - over) > 0;
  return {
    title: computer ? t(over ? 'computerWins' : 'youWin') : t('playerWins', { n: over + 1 }), big: isEight ? '8' : '9',
    text: isEight && world.player !== over ? t(tooEarly ? 'eightTooEarly' : 'eightFoul') : t(isEight ? 'eightIn' : 'nineIn')
  };
}

const onSwipe = () => {};          // fingers and keys are handled below
const onTap = () => {};

/* ---------- Aiming ----------
   A tap on the table aims at that place. Dragging turns the line around the cue ball, at half the speed of the
   finger, so you can aim precisely. The bar below the table sets how hard: letting go is the shot. */

let angle = -Math.PI / 2;          // where you aim
let power = 0;                     // 0 is not shooting
let spin = 0;                      // see shoot() in rules.js
let touch = null;                  // the finger on the table: { pointer, turn, from, hasMoved, movesBall }
let pulling = null;                // the finger on the bar

const isYourTurn = () => canPlay() && canShoot(game.world) && !isComputerTurn(game.world);

// From a place on the screen to a place on the table
function placeOf(event) {
  const box = canvas.getBoundingClientRect(), { width, height } = boardSize();
  return { x: (event.clientX - box.left) / box.width * width - RAIL, y: (event.clientY - box.top) / box.height * height - RAIL };
}
const turnOf = place => angleTo(cueBall(game.world), place);

find('stage').addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || !canPlay()) return;
  const wasWaiting = isWaiting;
  goOn();
  if (!isYourTurn()) return;
  const place = placeOf(event), cue = cueBall(game.world);
  const movesBall = game.world.inHand && Math.hypot(place.x - cue.x, place.y - cue.y) < 1.3;
  touch = { pointer: event.pointerId, turn: turnOf(place), fromX: event.clientX, fromY: event.clientY, hasMoved: false, movesBall, isStart: wasWaiting };
});
window.addEventListener('pointermove', event => {
  if (touch?.pointer !== event.pointerId || !isYourTurn()) return;
  if (Math.hypot(event.clientX - touch.fromX, event.clientY - touch.fromY) > 5) touch.hasMoved = true;
  if (!touch.hasMoved) return;
  const place = placeOf(event);
  if (touch.movesBall) { placeCue(game.world, place.x, place.y); return; }
  const turn = turnOf(place), change = turn - touch.turn;
  angle += Math.atan2(Math.sin(change), Math.cos(change)) * .5;      // the short way around
  touch.turn = turn;
});
window.addEventListener('pointerup', event => {
  if (touch?.pointer !== event.pointerId) return;
  if (!touch.hasMoved && !touch.movesBall && !touch.isStart && isYourTurn()) angle = turnOf(placeOf(event));
  touch = null;
});

const bar = find('power');
function readBar(event) {
  const box = bar.getBoundingClientRect();
  power = Math.max(0, Math.min(1, (event.clientX - box.left - 24) / (box.width - 48)));
}
bar.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  goOn();
  if (!isYourTurn()) return;
  pulling = event.pointerId;
  readBar(event);
});
window.addEventListener('pointermove', event => { if (pulling === event.pointerId) readBar(event); });
window.addEventListener('pointerup', event => {
  if (pulling !== event.pointerId) return;
  pulling = null;
  if (power > .03 && isYourTurn() && !isWaiting) doShot();
  power = 0;
});
function letGo() { touch = pulling = null; power = 0; }
window.addEventListener('pointercancel', letGo);
window.addEventListener('blur', letGo);

function doShot() {
  if (game.place) arcadeOnline.say(shotLine(game.world, angle, power, spin));
  else shoot(game.world, angle, power, spin).forEach(react);
}

function pickSpin(wanted) {
  spin = wanted;
  for (const button of find('spins').children) button.setAttribute('aria-pressed', Number(button.dataset.spin) === spin);
}
find('spins').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) pickSpin(Number(button.dataset.spin));
});

// With the keyboard: left and right turn (slowly with Shift), up and down change the power, Enter shoots
const keys = new Set();
let isSlow = false;
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay()) return;
  isSlow = event.shiftKey;
  if (event.key === 'Enter' && !event.target.closest('button') && !isWaiting && isYourTurn()) {
    power ||= .4;
    doShot();
    power = 0;
  }
  if (!Object.hasOwn(ARROW_KEYS, event.key)) return;
  goOn();
  keys.add(event.key);
});
window.addEventListener('keyup', event => { keys.delete(event.key); isSlow = event.shiftKey; });
window.addEventListener('blur', () => keys.clear());

/* ---------- Playing ---------- */

let thought = null;                // what the computer is thinking, see computer.js
let showing = null;                // the shot it has picked: { angle, power, spin, wait }
let ticks = 0;

function playStep(seconds) {
  const { world } = game;
  if (isComputerTurn(world) && canShoot(world)) return playComputer(world, seconds);
  if (isYourTurn()) {
    angle += (keys.has('ArrowRight') - keys.has('ArrowLeft')) * seconds * (isSlow ? .06 : .7);
    const change = keys.has('ArrowUp') - keys.has('ArrowDown');
    if (change) power = Math.max(.04, Math.min(1, (power || .3) + change * seconds * .6));
  }
  return playPool(world, seconds);
}

// First it thinks, then you see it aim for a moment
function playComputer(world, seconds) {
  if (!showing) {
    thought ??= {};
    const found = ++ticks % 3 === 0 && thinkStep(world, thought);
    if (found) showing = { ...found, wait: .9 };
    return [];
  }
  showing.wait -= seconds;
  if (showing.wait > 0) return [];
  const events = shoot(world, showing.angle, showing.power, showing.spin);
  thought = showing = null;
  return events;
}

let sinking = [];                  // balls that disappear into a pocket

function onShow() {
  sinking = [];
  thought = showing = null;
  angle = -Math.PI / 2;
  keys.clear();
  letGo();
  hideBanner();
  pickSpin(0);
  if (!game.seconds && !isAlone(game.world)) showBanner(nameOf(game.world.player));
}

function onEvent({ type, number, x, y, fromX, fromY, reason, kind, player }) {
  const { world } = game, isFriend = !isAlone(world) && !world.computer;
  if (type === 'pot' || type === 'scratch') sinking.push({ number, x, y, fromX, fromY, age: 0 });
  if (type === 'foul') {
    const cost = isAlone(world) ? t(world.clocked ? 'foulSeconds' : 'foulShot', { n: FOUL_SECONDS }) : isComputerTurn(world) ? nameOf(1) : t('ballInHand', { name: nameOf(world.player) });
    showBanner(t(reason), cost);
  }
  if (type === 'owns') showBanner(t(kind === 'full' ? 'playsFull' : 'playsHalf', { name: nameOf(player) }));
  if (type === 'turn' && isFriend && !banner) showBanner(nameOf(world.player));
  if (type === 'foul' || type === 'turn' || type === 'again') saveGame();
}

/* ---------- Drawing ---------- */

const LOOKS = {
  light: { cloth: '#1f8f6b', shade: '#187558', wood: '#8a4b2a', edge: '#5f2f18', cushion: '#26a57c', dot: '#f3e3c3' },
  dark:  { cloth: '#14614a', shade: '#0f4d3b', wood: '#5b3220', edge: '#3a1d11', cushion: '#1a7559', dot: '#bfae90' }
};
const BALL_LOOKS = [null, '#f2b90f', '#2458c6', '#d7263d', '#6b3fa0', '#ef7a1a', '#148a4c', '#8b2332', '#1c1a22'];
const DARK = '#1a1428', WHITE = '#fffdf6';

function drawBoard(pen, time) {
  const { world } = game, { width, height } = boardSize(), look = LOOKS[colours.isDark ? 'dark' : 'light'];
  drawOnce(pen, 'table', `${world.table} ${world.pocket}`, sheet => { sheet.translate(RAIL, RAIL); drawTable(sheet, world, look); });
  pen.save();
  pen.translate(RAIL, RAIL);
  const cue = cueBall(world), isReady = canShoot(world) && cue && !isWaiting, isShown = isReady && (game.place ? arcadeOnline.canAct() : !isComputerTurn(world) || showing);
  const aim = showing?.angle ?? angle;
  if (isReady) markTargets(pen, world);
  if (isShown) drawAim(pen, world, aim);
  for (const ball of world.balls) drawBall(pen, ball.number, ball.x, ball.y, BALL);
  for (const ball of sinking) {
    ball.age += time * 4;
    const part = Math.min(1, ball.age);
    pen.globalAlpha = 1 - part * .7;
    drawBall(pen, ball.number, ball.fromX + (ball.x - ball.fromX) * part, ball.fromY + (ball.y - ball.fromY) * part, BALL * (1 - part * .4));
    pen.globalAlpha = 1;
  }
  sinking = sinking.filter(({ age }) => age < 1);
  if (isShown) drawStick(pen, cue, aim, showing ? showing.power * Math.min(1, (.9 - showing.wait) * 2) : power);
  pen.restore();
  drawBanner(pen, time, width, height, .4);
  drawControls(isYourTurn());
}

function drawTable(pen, world, look) {
  const { cushions, pockets, corners } = partsOf(world);
  const outline = room => {
    pen.beginPath();
    corners.forEach(([x, y]) => {
      const right = x - WIDE / 2, down = y - HIGH / 2, far = Math.hypot(right, down);
      const more = world.table === 'normal' ? [Math.sign(Math.round(right)) * room, Math.sign(Math.round(down)) * room] : [right / far * room, down / far * room];
      pen.lineTo(x + more[0], y + more[1]);
    });
    pen.closePath();
  };
  pen.lineJoin = 'round';
  // The wood, with round corners because of the thick line around it
  outline(.6);
  pen.fillStyle = pen.strokeStyle = look.edge; pen.lineWidth = .7; pen.fill(); pen.stroke();
  outline(.55);
  pen.fillStyle = pen.strokeStyle = look.wood; pen.lineWidth = .6; pen.fill(); pen.stroke();
  outline(.42);
  pen.fillStyle = look.cushion; pen.fill();
  outline(0);
  pen.fillStyle = look.cloth; pen.fill();
  // The cushions throw a thin shadow on the cloth
  pen.strokeStyle = look.shade; pen.lineWidth = .16;
  pen.beginPath();
  for (const { x1, y1, x2, y2, isJaw } of cushions) if (!isJaw) { pen.moveTo(x1, y1); pen.lineTo(x2, y2); }
  pen.stroke();
  if (world.table === 'normal') {
    pen.beginPath(); pen.moveTo(0, START.y); pen.lineTo(WIDE, START.y);
    pen.lineWidth = .05; pen.strokeStyle = 'rgb(255 255 255 / .22)'; pen.stroke();
    for (const part of [.25, .5, .75]) for (const [x, y] of [[WIDE * part, -.68], [WIDE * part, HIGH + .68]]) disc(pen, look.dot, x, y, .07);
    for (const part of [.125, .25, .375, .625, .75, .875]) for (const x of [-.68, WIDE + .68]) disc(pen, look.dot, x, HIGH * part, .07);
  }
  disc(pen, 'rgb(255 255 255 / .25)', FOOT.x, FOOT.y, .08);
  for (const { x, y, radius } of pockets) { disc(pen, look.edge, x, y, radius + .1); disc(pen, '#0c0913', x, y, radius); }
}

// A soft ring around every ball you may hit first
function markTargets(pen, world) {
  if (world.rules === 'any' || (world.rules === 'eight' && !world.owns[world.player])) return;
  pen.strokeStyle = 'rgb(255 255 255 / .55)';
  pen.lineWidth = .07;
  for (const { number, x, y } of world.balls) if (number && isTarget(world, number)) {
    pen.beginPath();
    pen.arc(x, y, BALL + .1, 0, 2 * Math.PI);
    pen.stroke();
  }
}

function drawBall(pen, number, x, y, radius) {
  disc(pen, 'rgb(5 20 15 / .35)', x + .05, y + .09, radius);
  const isStriped = number > 8, look = number ? BALL_LOOKS[isStriped ? number - 8 : number] : WHITE;
  disc(pen, isStriped ? WHITE : look, x, y, radius);
  if (isStriped) {
    pen.save();
    pen.beginPath(); pen.arc(x, y, radius, 0, 2 * Math.PI); pen.clip();
    pen.fillStyle = look; pen.fillRect(x - radius, y - radius * .62, radius * 2, radius * 1.24);
    pen.restore();
  }
  if (number) {
    disc(pen, WHITE, x, y, radius * .58);
    pen.fillStyle = DARK; pen.textAlign = 'center'; pen.textBaseline = 'middle';
    pen.font = `800 ${radius * (number > 9 ? .74 : .92)}px ${colours.font}`;
    pen.fillText(number, x, y + radius * .05);
  }
  pen.strokeStyle = 'rgb(20 14 34 / .55)'; pen.lineWidth = .03;
  pen.beginPath(); pen.arc(x, y, radius, 0, 2 * Math.PI); pen.stroke();
  disc(pen, 'rgb(255 255 255 / .55)', x - radius * .42, y - radius * .5, radius * .16);
}

function drawAim(pen, world, aim) {
  const cue = cueBall(world), look = lookAhead(world, aim), isWrong = look.number !== null && !isTarget(world, look.number);
  if (world.inHand && !isComputerTurn(world)) {
    pen.strokeStyle = '#ffd866'; pen.lineWidth = .08; pen.setLineDash([.25, .2]);
    pen.beginPath(); pen.arc(cue.x, cue.y, .8, 0, 2 * Math.PI); pen.stroke(); pen.setLineDash([]);
  }
  const line = (x1, y1, x2, y2, alpha) => {
    pen.strokeStyle = `rgb(255 255 255 / ${alpha})`; pen.lineWidth = .07; pen.lineCap = 'round';
    pen.beginPath(); pen.moveTo(x1, y1); pen.lineTo(x2, y2); pen.stroke();
  };
  line(cue.x, cue.y, look.x, look.y, .85);
  // Where the cue ball will be when it touches. A cross says that this ball may not be hit first.
  pen.beginPath(); pen.arc(look.x, look.y, BALL, 0, 2 * Math.PI);
  pen.lineWidth = .06; pen.strokeStyle = isWrong ? '#ff9db0' : WHITE; pen.stroke();
  if (isWrong) {
    pen.beginPath(); pen.lineWidth = .1;
    pen.moveTo(look.x - .15, look.y - .15); pen.lineTo(look.x + .15, look.y + .15);
    pen.moveTo(look.x + .15, look.y - .15); pen.lineTo(look.x - .15, look.y + .15); pen.stroke();
    return;
  }
  if (look.ball) { line(look.ball.x, look.ball.y, look.ball.toX, look.ball.toY, .85); line(look.x, look.y, look.cue.toX, look.cue.toY, .4); }
}

function drawStick(pen, { x, y }, aim, pulled) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(aim + Math.PI);
  const start = BALL + .14 + pulled * 2;
  const piece = (from, to, look, wide) => { pen.strokeStyle = look; pen.lineWidth = wide; pen.beginPath(); pen.moveTo(from, 0); pen.lineTo(to, 0); pen.stroke(); };
  pen.lineCap = 'butt';
  piece(start, start + 7, DARK, .27);
  piece(start, start + .12, '#5aa9e6', .2);
  piece(start + .12, start + .4, WHITE, .2);
  piece(start + .4, start + 4.4, '#e8b878', .2);
  piece(start + 4.4, start + 6.95, '#7b2d3f', .22);
  pen.restore();
}

// The bar for the power. Only touches the page when something changed.
let shownBar = '';
function drawControls(isOn) {
  const now = `${isOn} ${Math.round(power * 100)}`;
  if (now === shownBar) return;
  shownBar = now;
  bar.classList.toggle('off', !isOn);
  bar.style.setProperty('--power', power);
  find('power-text').textContent = power ? '' : t('pullPower');      // the cue shows how hard
}

startArcade();
