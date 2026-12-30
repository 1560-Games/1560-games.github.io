/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  help.js: hold a choice for a moment, and a pop-up tells what it does. The race waits while a pop-up is open.
  Whatever can be held has data-help="name" in the HTML. The title is then t(name), and the words are helpName in texts.js.
  With a mouse the right button works too, and on a keyboard the menu key.
*/

// Some choices also have a sentence with a number for this track and this car. `element` is what was held.
const FACTS = {
  tyreSoft: tyreFact, tyreMedium: tyreFact, tyreHard: tyreFact, tyreRain: tyreFact,
  engine: partFact, aero: partFact, grip: partFact,
  toPit: element => t('stopCosts', { n: Math.round(trackOf(game.world.race.track).pitTime + crewTime(carOf(element).parts.crew)) })
};

const carOf = element => game.world.race.cars[element.dataset.car];

// How many laps until a new tyre is worn, at a normal pace on the track as it is now
function tyreFact(element) {
  const { race } = game.world, tyre = element.dataset.tyre;
  return t('tyreLasts', { n: Math.max(1, Math.round(WORN / (wearOf(tyre, race.wet[race.lap]) * trackOf(race.track).stress * tyreCare(carOf(element))))) });
}

// What one improvement gives on the coming track: the same sum as in pureTime()
function partFact(element) {
  const { world } = game, part = element.dataset.help;
  if (isWinter(world)) return '';
  const track = trackOf(trackNow(world)), time = level => pureTime(track, { parts: { ...myTeam(world).parts, [part]: level }, driver: myTeam(world).drivers[0], wing: world.wing });
  return t('partGain', { n: number(time(50) - time(50 + STEP_UP), 2) });
}

function showHelp(element) {
  const name = element.dataset.help;
  setText('help-title', element.dataset.title ?? t(name));
  setText('help-text', t('help' + name[0].toUpperCase() + name.slice(1)));
  setText('help-fact', FACTS[name]?.(element) ?? '');
  find('help-dialog').showModal();
  if (!settings.knowsHold) changeSetting('knowsHold', true);      // the hint may go
}

/* ---------- Holding ---------- */

const HOLD = 450, SHAKE = 10;       // milliseconds, and how many pixels a finger may move meanwhile
let hold = null;                    // { x, y, timer } while a finger is down on something with help
let skipsClick = false;             // letting go after holding is not a tap

const stopHold = () => { clearTimeout(hold?.timer); hold = null; };

window.addEventListener('pointerdown', event => {
  stopHold();
  skipsClick = false;
  const element = event.target.closest('#game [data-help]');
  if (!element || !event.isPrimary || event.button !== 0) return;
  hold = { x: event.clientX, y: event.clientY, timer: setTimeout(() => { hold = null; skipsClick = true; showHelp(element); }, HOLD) };
}, true);
window.addEventListener('pointermove', event => {
  if (hold && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > SHAKE) stopHold();
}, true);
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, stopHold, true);
window.addEventListener('keydown', () => { skipsClick = false; }, true);
window.addEventListener('click', event => {
  if (!skipsClick) return;
  skipsClick = false;
  event.preventDefault();
  event.stopPropagation();
}, true);

// The right mouse button and the menu key. A phone sends this too when you hold, and then our own timer is enough
find('game').addEventListener('contextmenu', event => {
  const element = event.target.closest('[data-help]');
  if (!element) return;
  event.preventDefault();
  if (!hold && !document.querySelector('dialog[open]')) showHelp(element);
});

// A tap next to the pop-up closes it
find('help-dialog').addEventListener('click', event => { if (event.target === event.currentTarget) event.target.close(); });
find('help-dialog').addEventListener('close', () => { if (view !== 'home') draw(); });
