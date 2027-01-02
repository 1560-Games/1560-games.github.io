/*
  1560 Games Pinball, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: turns fingers and keys into flippers, and shows what happens. draw-screen.js draws the table itself.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  flip:   { tone: [190, 120], time: .05, volume: .07, shape: 'triangle' },
  launch: { hiss: 700, time: .3, volume: .3 },
  bumper: { tone: [330, 660], time: .09, volume: .06 },
  sling:  { tone: [260, 420], time: .06, volume: .05 },
  knock:  { tone: [210, 170], time: .03, volume: .035, shape: 'triangle' },
  target: { tone: [620, 820], time: .09, volume: .05 },
  bank:   { tone: [523, 1046], time: .28, volume: .06 },
  lane:   { tone: [784, 988], time: .1, volume: .05, shape: 'triangle' },
  lanes:  { tone: [660, 1320], time: .3, volume: .06, shape: 'triangle' },
  turn:   { tone: [900, 1000], time: .03, volume: .035 },
  rail:   { tone: [300, 1200], time: .5, volume: .06, shape: 'sine' },
  nest:   { tone: [500, 320], time: .45, volume: .1, shape: 'sine' },        // a soft "hoo"
  throw:  { tone: [200, 500], time: .1, volume: .07, shape: 'triangle' },
  light:  { tone: [700, 1400], time: .25, volume: .07, shape: 'triangle' },
  skill:  { tone: [880, 1760], time: .3, volume: .07, shape: 'triangle' },
  feast:  { tone: [392, 1568], time: .9, volume: .1, shape: 'triangle' },
  saved:  { tone: [440, 880], time: .25, volume: .07, shape: 'triangle' },
  nudge:  { hiss: 200, time: .12, volume: .4 },
  tilt:   { tone: [220, 60], time: .9, volume: .09, shape: 'sawtooth' },
  drain:  { tone: [330, 110], time: .5, volume: .08, shape: 'triangle' },
  over:   { tone: [262, 131], time: .7, volume: .07, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => TABLE;
const isWithFriends = () => game.world.players.length > 1;
const nameOf = player => (game.place ? shortName(player) : t('player', { n: player + 1 }));
const waitsInLane = world => world.balls.length === 1 && world.balls[0].inLane && !world.balls[0].isAuto;
const startText = () => (waitsInLane(game.world) ? 'holdToLaunch' : 'tapToGoOn');
const ballText = world => (playerOf(world).ball > world.allBalls ? '' : t('ballOf', { n: playerOf(world).ball, all: world.allBalls }));

function statusTexts() {
  const { world, mode, level, number } = game, { score } = playerOf(world);
  const left = world.seconds !== null ? formatTime(Math.ceil(world.seconds)) : ballText(world);
  if (isWithFriends()) return [nameOf(world.turn), writePoints(score), left];
  // On a numbered table: the stars you have, and what the next one takes
  if (number) {
    const next = goalsOf(number)[starsFor(number, score)];
    return [left, writePoints(score), next ? `★ ${writePoints(next)}` : '★★★'];
  }
  return [left, writePoints(score), t('best', { n: writePoints(Math.max(score, bestScore(mode, level))) })];
}

const describeSaved = ({ mode, level, number, world }) =>
  [MODES[mode].daily ? '' : number ? t('tablesName', { n: number }) : t(level),
    world.players.length > 1 ? t('player', { n: world.turn + 1 }) : t('points', { n: writePoints(world.players[0].score) })].filter(Boolean).join(', ');

function endTexts() {
  const { world: { players }, number } = game, scores = players.map(({ score }) => score), top = Math.max(...scores);
  if (isWithFriends()) {
    const winners = scores.flatMap((score, i) => (score === top ? [i + 1] : []));
    return {
      title: winners.length === 1 ? t('playerWins', { n: winners[0] }) : t('shared', { names: winners.join(' + ') }),
      big: writePoints(top), text: scores.map((score, i) => `${t('player', { n: i + 1 })}: ${writePoints(score)}`).join('\n')
    };
  }
  if (!number) return { title: t('gameOver'), big: t('points', { n: writePoints(top) }) };
  const stars = starsFor(number, top), next = goalsOf(number)[stars];
  return {
    title: t('tablesName', { n: number }), big: writePoints(top),
    text: '★'.repeat(stars).padEnd(3, '☆') + (next ? '\n' + t('nextStar', { n: writePoints(next) }) : '')
  };
}

// What is on a numbered table, for the pop-up where you choose one
function describeNumber(mode, number) {
  const names = makePlan(number).parts.map(({ type }) => type).filter(type => Object.hasOwn(NEEDED, type) && !['lanes', 'bumpers'].includes(type));
  return `${t(levelOfNumber(number))}: ${names.map(type => t('part-' + type)).join(', ')}`;
}

/* ---------- Fingers and keys ----------
   A finger on the left half is the left flipper, on the right half the right one, anywhere on the screen. Both can be
   down at the same time. With a ball in the launch lane any finger also pulls the plunger. */

const fingers = new Map();         // the number of the finger -> 0 for left, 1 for right
const keys = new Set();
const FLIPPER_KEYS = [['ArrowLeft', 'KeyA', 'ShiftLeft'], ['ArrowRight', 'KeyD', 'ShiftRight']], PULL_KEYS = ['ArrowDown', 'Enter'];
const isPlayKey = code => FLIPPER_KEYS.flat().includes(code) || PULL_KEYS.includes(code) || code === 'ArrowUp';

const letGo = () => { fingers.clear(); keys.clear(); };

// The first touch already pulls the plunger
function begin() {
  if (isWaiting && waitsInLane(game.world)) game.world.isReady = true;
  goOn();
}

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('button') || !canPlay()) return;
  const place = canvas.getBoundingClientRect();
  fingers.set(event.pointerId, event.clientX < place.left + place.width / 2 ? 0 : 1);
  begin();
});
for (const name of ['pointerup', 'pointercancel']) window.addEventListener(name, event => fingers.delete(event.pointerId));

window.addEventListener('keydown', event => {
  if (!isPlayKey(event.code) || event.ctrlKey || event.metaKey || event.altKey || !canPlay()) return;
  if (event.code === 'Enter' && event.target.closest('button')) return;      // that is a tap on the button
  if (event.repeat) return;
  if (event.code === 'ArrowUp') return giveNudge();
  begin();
  keys.add(event.code);
});
window.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', letGo);

const onSwipe = () => {};          // fingers and keys are handled above
const onTap = () => {};

// pointerdown, because that is faster than a click. A click without a finger (detail 0) comes from the keyboard.
for (const kind of ['pointerdown', 'click']) {
  find('nudge-button').addEventListener(kind, event => { if (kind === 'pointerdown' || event.detail === 0) giveNudge(); });
}
function giveNudge() {
  if (canPlay() && !isWaiting) (game.place ? recorder.nudge(game.world) : nudge(game.world)).forEach(react);
}

function playStep(seconds) {
  const { world } = game; let held = [0, 1].map(side => [...fingers.values()].includes(side) || FLIPPER_KEYS[side].some(code => keys.has(code)));
  if (MODES[game.mode].isMirrored) held = held.reverse();
  const pulls = PULL_KEYS.some(code => keys.has(code));
  if (game.place) return playOnline(world, heldNow({ pressed: held, pulls }), seconds);
  Object.assign(world, { pressed: held, pulls });
  return playPinball(world, seconds);
}

// Against a friend on another phone. Nothing moves while a ball waits in the lane and you do nothing. When you were away in the
// middle of a ball, it waits for your finger.
let lastTouched = 0, isOnHold = false;

function playOnline(world, held, seconds) {
  if (!arcadeOnline.canAct()) return onlineMoves.step(world, seconds);
  const now = performance.now(), isInLane = waitsInLane(world) && isAtRest(world.balls[0]);
  isOnHold = !held && !isInLane && (isOnHold || now - lastTouched > 500);
  lastTouched = now;
  if (isOnHold) return [];
  if (isInLane && !held && world.isReady && !world.pullTime) { recorder.send(); return []; }
  return recorder.step(world, held, seconds);
}

const turnText = () => t(isOnHold ? 'tapToGoOn' : waitsInLane(game.world) ? 'holdToLaunch' : 'onlineYourMove');

/* ---------- Small effects ---------- */

let floating = [], glows = new Map(), shake = 0, lastBonus = 0;       // points that float up, what still shines after a hit

function onShow() {
  floating = [];
  glows = new Map();
  shake = 0;
  letGo();
  hideBanner();
  recorder.clear();
  lastTouched = 0;
}

const BIG_POINTS = ['bank', 'lanes', 'rail', 'nest', 'light', 'skill', 'feast'];
function onEvent(event) {
  const { type, x, y, points, part, spot } = event, { world } = game;
  if (type === 'bumper') glows.set(`${part}-${spot}`, 1);
  if (points && type !== 'sling' && type !== 'turn') {
    const isBig = BIG_POINTS.includes(type);
    // Lights and banks often come together with other points, so their numbers stand a little higher
    floating.push({ text: '+' + writePoints(points), x: Math.max(10, Math.min(82, x)), y: y - (type === 'light' ? 12 : isBig ? 6 : 3), age: 0, isBig });
  }
  if (type === 'skill') floating.push({ text: t('skillShot'), x: MIDDLE, y: 38, age: 0, isBig: true });
  if (type === 'nudge') { shake = 1; if (event.isWarning) showBanner(t('careful')); }
  if (type === 'tilt') { shake = 2; showBanner(t('tilt'), t('tiltText')); }
  if (type === 'feast') showBanner(t('feast'), t(event.getsExtra ? 'feastExtra' : 'feastText'));
  if (type === 'saved') showBanner(t('ballSaved'));
  if (type === 'drain') lastBonus = event.bonus;
  const bonus = lastBonus ? t('bonus', { n: writePoints(lastBonus) }) : '';
  if (type === 'drain' && world.seconds !== null && bonus) showBanner(bonus);
  if (type === 'again') showBanner(t('extraBall'), bonus);
  if (type === 'next') {
    showBanner(event.isOther ? nameOf(world.turn) : playerOf(world).ball === world.allBalls ? t('lastBall') : t('ballOf', { n: playerOf(world).ball, all: world.allBalls }), bonus);
  }
}

/* ---------- Drawing ---------- */

function drawBoard(pen, time) {
  const { world } = game, { isMirrored, isDark } = MODES[game.mode];
  if (game.number) setText('mode-title', t('tablesName', { n: game.number }));
  pen.save();
  if (isMirrored) { pen.translate(TABLE.width, 0); pen.scale(-1, 1); }
  shake = Math.max(0, shake - time * 4);
  if (shake && !isCalm.matches) pen.translate(Math.sin(shake * 22) * shake * .8, -shake * .8);
  drawOnce(pen, 'table', JSON.stringify(world.plan), sheet => drawTable(sheet, world));
  for (const [name, glow] of glows) { if (glow - time * 5 > 0) glows.set(name, glow - time * 5); else glows.delete(name); }
  drawLights(pen, world);
  drawParts(pen, world, (part, spot) => glows.get(`${part}-${spot}`) ?? 0);
  drawPlunger(pen, world);
  for (const ball of world.balls) if (!ball.rail) drawBall(pen, ball);
  drawRails(pen, world);
  for (const ball of world.balls) if (ball.rail) drawBall(pen, ball);
  if (isDark) drawNight(pen, world);
  drawFlippers(pen, world);
  for (const one of floating) {
    one.age += time;
    pen.globalAlpha = Math.max(0, Math.min(1, (one.isBig ? 1.3 : .8) - one.age));
    writeOnTable(pen, one.text, one.x, one.y - one.age * 7, one.isBig ? 6 : 4, one.isBig ? '#ffd866' : '#ffffff');
  }
  floating = floating.filter(({ age, isBig }) => age < (isBig ? 1.3 : .8));
  pen.restore();
  drawBanner(pen, time, TABLE.width, TABLE.height, .42);
}

startArcade();
