/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  basics.js: small functions that the games have in common: saving, the date and the clock.
  This file is the same in every game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.
  A change here changes every game, so run the tests of all games afterwards.
*/

/* ---------- Saving ---------- */

// localStorage is a small store inside the browser. It only holds text, so we turn
// our objects into text (JSON) and back. "try" is there because a browser can
// refuse storage, for example in private mode. The game then works without saving.
function save(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* play on without saving */ }
}

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

/* ---------- The Daily puzzle ---------- */

// Today as a number, for example 20261223. It is also the seed of the dice: same date, same puzzle.
// Never change this: players would lose today's saved game, and get another puzzle than their friends.
function today() {
  const now = new Date();
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

// Easy from Monday to Wednesday, medium from Thursday to Sunday, never harder: a daily puzzle is a quick one.
// getDay() gives 0 for Sunday, 1 for Monday...
const DAILY_LEVELS = ['medium', 'easy', 'easy', 'easy', 'medium', 'medium', 'medium'];
const dailyLevel = () => DAILY_LEVELS[new Date().getDay()];

/* ---------- The clock ---------- */

// 75 seconds -> "1:15"
function formatTime(seconds) {
  const two = number => String(number).padStart(2, '0');
  const hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds / 60) % 60;
  return hours ? `${hours}:${two(minutes)}:${two(seconds % 60)}` : `${minutes}:${two(seconds % 60)}`;
}
