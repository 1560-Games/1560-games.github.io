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
  color: ['violet', 'blue', 'green', 'coffee', 'graphite'],
  theme: ['phone', 'light', 'dark'],               // phone = follow the phone's dark mode
  font: ['standard', 'round', 'book', 'clear']
};
const LOOK_KEY = 'playfield.look';                 // never rename it, or everyone loses their choice

// The saved choice, for example { color: 'green', theme: 'phone', font: 'standard' }
function readLook() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LOOK_KEY)); } catch { /* use the standard look */ }
  const look = {};
  for (const [part, names] of Object.entries(LOOK_CHOICES)) look[part] = names.includes(saved?.[part]) ? saved[part] : names[0];
  return look;
}

function applyLook() {
  const root = document.documentElement;
  if ('ownLook' in root.dataset) return;
  for (const [part, name] of Object.entries(readLook())) {
    if (name === LOOK_CHOICES[part][0]) delete root.dataset[part];
    else root.dataset[part] = name;
  }
}

function saveLook(look) {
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
