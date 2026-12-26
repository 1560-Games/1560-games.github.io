/*
  1560 Games Eel Pond, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: turns your thumb or the keys into swimming, and shows what happens.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here. The drawing is in draw-screen.js.
*/

const SOUNDS = {
  eat:    { tone: [520, 880], time: .06, volume: .025, shape: 'triangle' },
  catch:  { tone: [330, 990], time: .35, volume: .06 },
  caught: { tone: [440, 90], time: .6, volume: .08 },
  gong:   { tone: [392, 380], time: 1, volume: .12, shape: 'sine' },
  win:    { tone: [523, 1046], time: .7, volume: .07 }
};

/* ---------- What arcade-screen.js asks ---------- */

// The board has the shape of the room there is for it, and always shows the same amount of water
function boardSize() {
  const { clientWidth, clientHeight } = find('stage'), shape = Math.max(.3, clientWidth / Math.max(1, clientHeight));
  return { width: Math.sqrt(VIEW * shape), height: Math.sqrt(VIEW / shape) };
}
const startText = () => (game.seconds ? 'swipeToGoOn' : 'swipeToStart');
const isLast = () => game.world.rule === 'last';
const place = (world, n = placeOf(world)) => t('place', { n, all: world.eels.length });
function statusTexts() {
  const { world, mode, level } = game, [you] = world.eels, now = centimetres(isIn(you) ? you.mass : START_MASS);
  const left = isLast() ? t('swimming', { n: world.eels.filter(isIn).length }) : isIn(you) ? place(world) : t('comesBack');
  if (world.seconds) return [left, t('long', { n: now }), formatTime(Math.max(0, Math.ceil(world.seconds - world.time)))];
  return [left, t('long', { n: now }), isLast() ? '' : t('best', { n: Math.max(bestScore(mode, level), sizeOf(world)) })];
}
const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + t('long', { n: centimetres(isIn(world.eels[0]) ? world.eels[0].mass : START_MASS) });
function endTexts() {
  const { world } = game, title = t('over_' + world.over);
  if (!isLast()) return { title, big: t('long', { n: sizeOf(world) }) };
  return { title, big: place(world, world.place), text: t('caughtSome', { n: world.caught }) };
}

/* ---------- Steering ----------
   Put your thumb down anywhere and slide: the eel swims the way you slide. The place where your thumb came
   down follows at a short distance, so a small turn of the thumb is always enough. You sprint with the
   button, with a second finger, or with the space bar. */

const NEAR = 8, LEASH = 34;        // pixels: before that nothing happens, and how far the middle stays behind
const KEY_WAYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
let thumb = null;                  // { pointer, x, y }
let aim = null, sprinter = null;   // sprinter: the finger that sprints
const keys = new Set();            // the keys that are down

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('button') || !canPlay()) return;
  if (thumb) sprinter = event.pointerId;
  else thumb = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
});
window.addEventListener('pointermove', event => {
  if (thumb?.pointer !== event.pointerId || !canPlay()) return;
  const right = event.clientX - thumb.x, down = event.clientY - thumb.y, far = Math.hypot(right, down);
  if (far < NEAR) return;
  goOn();
  aim = Math.atan2(down, right);
  if (far > LEASH) { thumb.x = event.clientX - right / far * LEASH; thumb.y = event.clientY - down / far * LEASH; }
});
function letGo(event) {
  if (thumb?.pointer === event.pointerId) thumb = null;
  if (sprinter === event.pointerId) sprinter = null;
}
window.addEventListener('pointerup', letGo);
window.addEventListener('pointercancel', letGo);
find('sprint-button').addEventListener('pointerdown', event => {
  if (!canPlay()) return;
  wakeSound();
  goOn();
  sprinter = event.pointerId;
});

const nameOf = event => (event.key.length === 1 ? event.key.toLowerCase() : event.key);
// Listens before arcade-screen.js does, because there the space bar means pause
window.addEventListener('keydown', event => {
  const key = nameOf(event);
  if (view === 'home' || event.ctrlKey || event.metaKey || event.altKey || !canPlay() || (key !== ' ' && !Object.hasOwn(KEY_WAYS, key))) return;
  if (key === ' ' && event.target.closest?.('button')) return;
  event.preventDefault();
  event.stopPropagation();
  wakeSound();
  goOn();
  keys.add(key);
}, { capture: true });
window.addEventListener('keyup', event => keys.delete(nameOf(event)));

function forgetFingers() {
  thumb = aim = sprinter = null;
  keys.clear();
}
window.addEventListener('blur', forgetFingers);
document.addEventListener('visibilitychange', forgetFingers);

// The arrow buttons come in here. Swipes do too, but those are handled above, more precisely.
function onSwipe(way) {
  if (thumb) return;
  goOn();
  aim = Math.atan2(...KEY_WAYS['Arrow' + way[0].toUpperCase() + way.slice(1)].toReversed());
}
const onTap = goOn;

function playStep(seconds) {
  const ways = [...keys].map(key => KEY_WAYS[key] ?? [0, 0]), right = ways.reduce((sum, [x]) => sum + x, 0), down = ways.reduce((sum, [, y]) => sum + y, 0);
  if (right || down) aim = Math.atan2(down, right);
  return playPond(game.world, seconds, { aim, fast: sprinter !== null || keys.has(' ') });
}

/* ---------- What you see happen ---------- */

let effects = [], camera = null;

function onShow() {
  effects = [];
  camera = null;
  forgetFingers();
}

function onEvent({ type, x, y, eel }) {
  if (type === 'eat') effects.push({ x, y, age: 0, lasts: .25, size: .9, colour: SHRIMP_LIGHT });
  if (eel) effects.push({ x, y, age: 0, lasts: .9, size: 4, colour: type === 'catch' ? '#ffe08a' : '#ffffff' });
  if (type === 'caught') aim = null;               // after you come back you choose a new way
  if (type === 'win') effects.push({ x, y, age: 0, lasts: 1.1, size: 7, colour: '#ffd24a' });
}

function drawBoard(pen, time) {
  const { width, height } = boardSize(), { world } = game, [you] = world.eels;
  // Larger eels see more of the pond
  const zoom = 1 / Math.min(1.9, .82 + thickOf(you) * .5);
  if (!camera) camera = { x: you.x, y: you.y, zoom };
  if (isIn(you)) {
    // After coming back somewhere else the picture glides there
    const far = Math.hypot(you.x - camera.x, you.y - camera.y), part = far > 2.5 ? Math.min(1, time * 5) : 1;
    camera.x += (you.x - camera.x) * part;
    camera.y += (you.y - camera.y) * part;
    camera.zoom += (zoom - camera.zoom) * Math.min(1, time * 2);
  }
  for (const effect of effects) effect.age += time;
  effects = effects.filter(({ age, lasts }) => age < lasts);
  drawPond(pen, world, width, height, camera, effects);
  find('sprint-button').classList.toggle('is-down', sprinter !== null || keys.has(' '));
  find('sprint-button').classList.toggle('is-empty', you.mass <= FAST_LEAST);
}

startArcade();
