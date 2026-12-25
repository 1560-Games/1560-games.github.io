/*
  1560 Games Tilting maze, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  steering.js: how you tilt the board. There are three ways, and they all end up in readTilt():
  1. Tilting the phone. The browser tells us how the phone is held, with "deviceorientation" events.
  2. Dragging a finger (or the mouse). Where the finger comes down is the middle, and the further you drag, the
     more the board leans. A finger goes before the phone, so this always works, also without a sensor.
  3. The arrow keys, or the arrow buttons on the screen.
*/

const FULL_TILT = .34;             // the phone leans this much for a full tilt: the sine of 20 degrees
const FULL_DRAG = 80;              // pixels
const KEY_TILT = .5;

/* ---------- 1. Tilting the phone ---------- */

let gravity = null;                // which way is down, seen from the phone: [right, up, out of the screen]
let level = null;                  // the same, at the moment you began: that counts as flat

window.addEventListener('deviceorientation', ({ beta, gamma }) => {
  if (beta === null || gamma === null) return;                    // a computer without a sensor
  const isFirst = !gravity, front = beta * Math.PI / 180, side = gamma * Math.PI / 180;
  gravity = [Math.cos(front) * Math.sin(side), -Math.sin(front), -Math.cos(front) * Math.cos(side)];
  if (isFirst && view !== 'home') drawAround();                   // "Tap to start" instead of "Drag to tilt"
});

const canTilt = () => settings.tilt && gravity !== null;

// An iPhone only lets a page feel how it is held after a question to the player, and that question may only
// come right after a tap. Other browsers do not have requestPermission(), or answer at once.
let hasAsked = false;
function askForSensor() {
  const ask = window.DeviceOrientationEvent?.requestPermission;
  if (hasAsked || !settings.tilt || typeof ask !== 'function') return;
  hasAsked = true;
  // If the answer is no, dragging still works
  ask.call(DeviceOrientationEvent).catch(() => { hasAsked = false; });
}
document.addEventListener('click', event => {
  if (event.target.closest('[data-play], [data-new], [data-level], #stage, #use-tilt')) askForSensor();
});

// How the phone is held now counts as flat, so you can play in a chair or on a couch
function setLevel() { level = gravity; }

const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// How far the phone leans compared to how you held it when you began
function tiltOfPhone() {
  level ??= gravity;
  // Two directions on an imaginary flat table: `side` is to the right of the phone, `away` is away from you
  const along = dot3([1, 0, 0], level), raw = [1 - along * level[0], -along * level[1], -along * level[2]];
  const length = Math.hypot(...raw) || 1, side = raw.map(part => part / length), away = cross3(side, level);
  const right = dot3(gravity, side), up = dot3(gravity, away);
  // If the screen has turned along with the phone, right is another side of the phone
  const turn = (screen.orientation?.angle ?? 0) * Math.PI / 180;
  return { right: right * Math.cos(turn) - up * Math.sin(turn), down: -(right * Math.sin(turn) + up * Math.cos(turn)) };
}

/* ---------- 2. Dragging ---------- */

let drag = null;                   // { pointer, x, y, right, down }

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button') || !canPlay()) return;
  drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, right: 0, down: 0 };
  if (isWaiting) setLevel();
  goOn();
});
window.addEventListener('pointermove', event => {
  if (drag?.pointer !== event.pointerId) return;
  drag.right = event.clientX - drag.x;
  drag.down = event.clientY - drag.y;
  // If you drag further than needed the middle comes along, so you can always turn back quickly
  const far = Math.hypot(drag.right, drag.down);
  if (far <= FULL_DRAG) return;
  drag.right *= FULL_DRAG / far;
  drag.down *= FULL_DRAG / far;
  drag.x = event.clientX - drag.right;
  drag.y = event.clientY - drag.down;
});
for (const name of ['pointerup', 'pointercancel']) {
  window.addEventListener(name, event => { if (drag?.pointer === event.pointerId) drag = null; });
}

/* ---------- 3. Keys and buttons ---------- */

const held = new Set();            // 'up', 'right', 'down', 'left'
function hold(way) {
  held.add(way);
  if (isWaiting) setLevel();
  goOn();
}
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || !canPlay() || !Object.hasOwn(ARROW_KEYS, event.key)) return;
  hold(ARROW_KEYS[event.key]);
});
window.addEventListener('keyup', event => held.delete(ARROW_KEYS[event.key]));
for (const button of document.querySelectorAll('#arrows button')) {
  button.addEventListener('pointerdown', () => { if (canPlay()) hold(button.dataset.way); });
  for (const name of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(name, () => held.delete(button.dataset.way));
  button.addEventListener('contextmenu', event => event.preventDefault());       // a long press is no right click
}

/* ---------- Together ---------- */

function letGo() {
  drag = null;
  held.clear();
}
window.addEventListener('blur', letGo);

// How far the board leans, as { right, down } from -1 to 1
function readTilt() {
  let tilt = { right: 0, down: 0 };
  if (held.size) tilt = { right: (held.has('right') - held.has('left')) * KEY_TILT, down: (held.has('down') - held.has('up')) * KEY_TILT };
  else if (drag && (!canTilt() || Math.hypot(drag.right, drag.down) > 12)) tilt = { right: drag.right / FULL_DRAG, down: drag.down / FULL_DRAG };
  else if (canTilt()) { const { right, down } = tiltOfPhone(); tilt = { right: right / FULL_TILT, down: down / FULL_TILT }; }
  const far = Math.hypot(tilt.right, tilt.down);
  if (far < .025) return { right: 0, down: 0 };                   // a hand is never completely still
  return far > 1 ? { right: tilt.right / far, down: tilt.down / far } : tilt;
}

// When the screen turns along with the phone, everything is suddenly somewhere else. So the game waits.
screen.orientation?.addEventListener?.('change', () => { if (canTilt() && view !== 'home') pause(); });

/* ---------- Keeping the screen on ----------
   Without touches a phone thinks that nobody is there, and turns its screen off. */

let wakeLock = null, isLocking = false;
async function keepAwake(isPlaying) {
  if (isPlaying === Boolean(wakeLock) || isLocking || !navigator.wakeLock) return;
  isLocking = true;
  try {
    if (isPlaying) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else await wakeLock.release();
  } catch { /* not allowed, for example with an empty battery */ }
  isLocking = false;
}
setInterval(() => keepAwake(view !== 'home' && !isWaiting && !game.finished && canTilt() && isOpen()), 1000);
