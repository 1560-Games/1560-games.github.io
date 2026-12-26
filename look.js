/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  look.js: the colours and the font the player chose, for the home screen and all games.
  collect.sh adds this file and look.css to every game, so the games stay unchanged.

  A game that wants its own styling writes <html lang="en" data-own-look>. Then nothing
  here applies to it.

  The choice becomes attributes on <html>, for example <html data-color="green" data-font="round">.
  look.css has the rules that go with them.
*/

// The first of each list is what you get without choosing. The names are in look.css too.
const LOOK_CHOICES = {
  color: ['violet', 'blue', 'green', 'coffee', 'graphite', 'own'],   // own = see OWN_PARTS
  theme: ['phone', 'light', 'dark'],               // phone = follow the phone's dark mode
  font: ['standard', 'round', 'book', 'clear']
};
// The parts with a colour of your own, and the variable in the CSS for each: the background, the boards and
// cards on it, the buttons, and whatever you fill in yourself.
const OWN_PARTS = { ground: '--ground', paper: '--paper', accent: '--accent', own: '--own' };
const FIRST_OWN = { ground: '#000000', paper: '#1d1d1f', accent: '#7ff0c4', own: '#8fbcff' };
const LOOK_KEY = 'playfield.look';                 // never rename it, or everyone loses their choice

// The saved choice, for example { color: 'green', theme: 'phone', font: 'standard' }
function readLook() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LOOK_KEY)); } catch { /* use the standard look */ }
  const look = {};
  for (const [part, names] of Object.entries(LOOK_CHOICES)) look[part] = names.includes(saved?.[part]) ? saved[part] : names[0];
  look.own = {};
  for (const part in OWN_PARTS) look.own[part] = /^#[0-9a-f]{6}$/i.test(saved?.own?.[part]) ? saved.own[part] : FIRST_OWN[part];
  look.hasOwn = Boolean(saved?.own);
  return look;
}

/* ---------- Your own colours ----------
   You choose four colours. The rest follows from them here and in look.css, so that you can always read the text. */

// How light a colour is, from 0 (black) to 1 (white), and how well two colours differ, from 1 to 21.
// Both are from the guidelines for readable websites (WCAG).
function lightness(color) {
  const [red, green, blue] = [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16) / 255)
    .map(part => (part <= .04045 ? part / 12.92 : ((part + .055) / 1.055) ** 2.4));
  return .2126 * red + .7152 * green + .0722 * blue;
}
function contrast(one, other) {
  const [low, high] = [lightness(one), lightness(other)].sort((a, b) => a - b);
  return (high + .05) / (low + .05);
}
const textOn = color => (contrast(color, '#ffffff') >= contrast(color, '#14121c') ? '#ffffff' : '#14121c');

// `color` a little closer to `to`: part 0 is the colour itself, part 1 is `to`
const blend = (color, to, part) => '#' + [1, 3, 5].map(at => {
  const [from, until] = [color, to].map(text => parseInt(text.slice(at, at + 2), 16));
  return Math.round(from + (until - from) * part).toString(16).padStart(2, '0');
}).join('');

// The variables for the four colours, for example { '--ground': '#000000', '--on-ground': '#ffffff' }
function ownVariables({ ground, paper, accent, own }) {
  const ink = textOn(paper);
  let readable = own;                              // what you fill in must stand out on the board
  for (let part = .1; contrast(readable, paper) < 3 && part <= 1; part += .1) readable = blend(own, ink, part);
  return {
    '--ground': ground, '--on-ground': textOn(ground), '--ground-deep': blend(ground, textOn(ground), .16),
    '--paper': paper, '--ink': ink,
    '--accent': accent, '--on-accent': textOn(accent), '--own': readable
  };
}

function applyLook() {
  const root = document.documentElement;
  if ('ownLook' in root.dataset) return;
  const look = readLook(), variables = ownVariables(look.own), isOwn = look.color === 'own';
  // Every game has more colours of its own, for light and for dark. A light board gets the light ones.
  if (isOwn) look.theme = variables['--ink'] === '#ffffff' ? 'dark' : 'light';
  for (const part in LOOK_CHOICES) {
    if (look[part] === LOOK_CHOICES[part][0]) delete root.dataset[part];
    else root.dataset[part] = look[part];
  }
  for (const [name, color] of Object.entries(variables)) {
    if (isOwn) root.style.setProperty(name, color);
    else root.style.removeProperty(name);
  }
}

function saveLook({ hasOwn, own, ...look }) {
  if (hasOwn) look.own = own;                      // only when you have chosen them
  try { localStorage.setItem(LOOK_KEY, JSON.stringify(look)); } catch { /* then it lasts until you leave */ }
  applyLook();
  tellPhone();
}

// The Android app colours the strips behind the clock and the phone's buttons like the page.
// window.phone only exists inside the app, see MainActivity.java.
function tellPhone() {
  if (!window.phone || !document.body) return;
  // A canvas turns any kind of colour into plain red, green and blue
  const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
  canvas.fillStyle = getComputedStyle(document.body).backgroundColor;
  canvas.fillRect(0, 0, 1, 1);
  const [red, green, blue] = canvas.getImageData(0, 0, 1, 1).data;
  window.phone.setGround(red, green, blue);
}

applyLook();                                       // at once, before anything is drawn
window.addEventListener('load', tellPhone);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', tellPhone);
window.addEventListener('pageshow', event => { if (event.persisted) { applyLook(); tellPhone(); } });

// The test mode, for whoever comments on the games: see test-mode.js. This file is on every page, so it
// starts there. Players without test mode do not load anything extra.
{
  let isTester = false;
  try { isTester = localStorage.getItem('playfield.testMode') !== null; } catch { /* no storage, no test mode */ }
  const address = new URL('test-mode.js', document.currentScript.src);
  if (isTester) document.addEventListener('DOMContentLoaded', () => {
    document.body.append(Object.assign(document.createElement('script'), { src: address }));
  });
}
