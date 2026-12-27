/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the start screen, the thumb, the buttons and the clock that keeps the fight going.
  frame() runs before every new picture on the screen. It plays as many steps of the fight as there was
  time for, and then draws the street once. So the fight is equally fast on a slow and on a fast phone.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home', 'maker' for the map maker, or the name of a mode, see MODES in game.js

/* ---------- The start screen ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = !isMode(view);
  find('maker').hidden = view !== 'maker';
  find('game').classList.toggle('left-handed', settings.leftHanded);
  if (view === 'home') return drawHome();
  if (view === 'maker') return showMaker();    // in maker-screen.js
  find('wire-button').hidden = world.noWire;
  find('time-text').hidden = isEndless();
  find('gear-button').innerHTML = world.hero.weapons.map(({ id }) =>
    `<span class="slot" data-weapon="${id}"><i></i><svg role="img" aria-label="${t(id)}"><use href="#${id}"/></svg><b></b></span>`).join('') +
    '<span class="slot free"></span>'.repeat(PLACES - world.hero.weapons.length);
  shown = {};
  drawNumbers();
}

// A name that somebody typed can hold signs that mean something in HTML
const safe = text => text.replace(/[&<>"]/g, sign => `&#${sign.charCodeAt(0)};`);

function drawHome() {
  const rows = modes => modes.map(mode => {
    const { about, levels, isOwn } = MODES[mode], name = isOwn ? safe(readOwnMap().name ?? t(mode)) : t(mode);
    const saved = readSavedGame(mode), goesOn = canContinue(saved);
    const times = Object.keys(levels).filter(level => bestTimeOf(mode, level) !== undefined).map(level =>
      (Object.keys(levels).length > 1 ? t(level) + ' ' : '') + formatTime(bestTimeOf(mode, level)));
    const text = !goesOn ? t(about) : MODES[mode].isEndless ? t('progressCity', { level: t(saved.level), night: saved.night, strength: short(saved.strongest) })
      : t('progress', { level: t(saved.level), time: formatTime(Math.floor(saved.seconds)) });
    return `<li class="mode">
      <div>
        <h2>${name}</h2>
        <p>${text}</p>
        ${times.length ? `<p class="best">${t('bestTimes', { times: times.join(', ') })}</p>` : ''}
      </div>
      ${goesOn ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');
  const variants = Object.keys(MODES).filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(Object.keys(MODES).filter(mode => !MODES[mode].variant && !MODES[mode].isTry && canPlay(mode)));
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
}

/* ---------- The numbers around the street ----------
   Changing the page costs more time than drawing on the canvas, so set() only
   touches it when something is really different from the last time. */

// A street of your own map can have a name of its own, and in a district that the game made it has a title from district.js
const streetName = street => street?.label ?? t(street?.title ?? street?.name ?? 'safeHouse');

let shown = {};
function set(name, value, change) {
  if (shown[name] === value) return;
  shown[name] = value;
  change(value);
}

function drawNumbers() {
  const { hero, wire } = world, most = Math.round(maxHealth(hero)), health = Math.min(most, Math.ceil(hero.health));
  set('health', `${health}/${most}`, () => {
    find('health-bar').style.transform = `scaleX(${health / most})`;
    find('health-text').textContent = `${short(health)}/${short(most)}`;
    find('health').setAttribute('aria-label', t('healthOf', { now: health, all: most }));
  });
  set('recovery', recoveryOf(hero).toFixed(1), () => {
    const recovery = recoveryOf(hero);
    find('recovery-text').textContent = '+' + (recovery < 10 ? recovery.toLocaleString(language, { maximumFractionDigits: 1 }) : short(recovery));
  });
  for (const [page, value] of Object.entries({ damage: damageOf(hero), speed: speedOf(hero) })) {
    set(page, Math.round(value * 100), percentage => { find(page + '-text').textContent = short(percentage) + '%'; });
  }
  const street = streetOf(world, hero), strength = Math.round(strengthOf(hero)), { streets } = world.map;
  set('place', street, () => { find('place-text').textContent = streetName(streets[street]); });
  set('night', world.night, night => { find('night-text').textContent = isEndless() ? t('night', { night }) : t(view); });
  set('strength', strength, () => { find('strength-text').textContent = short(strength); });
  set('goal', isBossBeaten(world), isBeaten => {
    find('boss-goal').hidden = isBeaten;
    find('needs-text').textContent = short(needsOf(world, streets.length - 1));
    find('open-text').textContent = isBeaten ? t('nightOpen', { night: world.night + 1 }) : '';
  });
  // Auto-fight is there in every street that you have beaten and in the safe house, and the next night in the safe house
  set('auto', world.auto || (isEndless() && !isOnIsland(world, hero) && canAuto(street)), can => { find('auto-button').hidden = !can; });
  set('isAuto', world.auto, isOn => {
    find('auto-button').setAttribute('aria-pressed', isOn);
    keepAwake(isOn);
  });
  // The metro, at a station and from the safe house back
  const way = world.auto ? null : rideFrom(world);
  set('ride', way === 'back' ? `back ${world.station}` : way, () => {
    find('ride-button').hidden = !way;
    if (!way) return;
    find('ride-text').textContent = t(way === 'home' ? 'metroHome' : 'metroBack');
    find('ride-button').setAttribute('aria-label', way === 'home' ? t('metroHomeLabel') : t('metroBackLabel', { street: streetName(streets[world.map.stations[world.station].street]) }));
  });
  set('isNight', isNightOpen(), can => {
    find('night-button').hidden = !can;
    find('night-button-text').textContent = t('night', { night: world.night + 1 });
  });
  set('time', formatTime(Math.floor(game.seconds)), text => { find('time-text').textContent = text; });

  for (const carried of hero.weapons) {
    const weapon = WEAPONS[carried.id], slot = document.querySelector(`[data-weapon="${carried.id}"]`);
    // The slot fills up while the weapon reloads
    const ready = carried.reloading > 0 ? 1 - carried.reloading / weapon.reload : 1;
    set(carried.id, Math.round(ready * 20), part => {
      slot.firstChild.style.transform = `scaleY(${part / 20})`;
      slot.classList.toggle('busy', part < 20);
    });
    if (weapon.magazine) set(carried.id + 'Left', carried.reloading > 0 ? '..' : carried.left, left => { slot.lastChild.textContent = left; });
  }
  const isReady = wire.state === 'ready' && !wire.wait;
  set('wire', isReady ? 0 : wire.state === 'ready' ? Math.ceil(wire.wait * 10) : 30, left => {
    find('wire-button').classList.toggle('busy', left > 0);
    find('wire-fill').style.transform = `scaleY(${1 - left / 30})`;
  });
}

const canAuto = street => { const streets = autoStreets(world); return street === -1 ? streets.length > 0 : streets.includes(street); };
// Can the next night begin? After the boss, in the safe house.
const isNightOpen = () => isEndless() && isBossBeaten(world) && isSafe(world, world.hero);

let messageTimer;
// Shows a short message for a few seconds.
function say(text, seconds = 5) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  if (text) messageTimer = setTimeout(() => { find('message').textContent = ''; }, seconds * 1000);
}

/* ---------- The clock of the fight ---------- */

let lastFrame = 0, saved = 0;      // milliseconds
let left = 0;                      // time that did not fill a whole step yet, in seconds
let isNew = true;                  // the camera must jump instead of slide
let endTimer = 0;                  // seconds until the fight goes on, or the pop-up comes, after losing or winning
let tips = {};                     // which tips were shown already

/* ---------- Auto-fight ----------
   The hero only fights while the game is on the screen, so the phone must not go to sleep. To save the battery
   the street gets dark after a while. A thumb on the street ends it all. */

const DARK_AFTER = 15;             // seconds
let wakeLock = null, autoTime = 0;

async function keepAwake(isOn) {
  if (!isOn) autoTime = 0;
  canvas.classList.toggle('dark', false);
  if (!isOn) { wakeLock?.release(); wakeLock = null; return; }
  // Not every browser can do this. Then the screen turns off after the usual time.
  try {
    const lock = await navigator.wakeLock?.request('screen');
    if (!world?.auto) lock?.release();
    else wakeLock = lock;
  } catch { /* the fight just stops when the screen does */ }
}

function toggleAuto() {
  world.auto = !world.auto;
  world.plan = null;                           // see stepAuto() in rules.js
  if (world.auto) say(t('autoOn'));
}

const isPaused = () => !isMode(view) || document.hidden || Boolean(document.querySelector('dialog[open]'));

function frame(now) {
  requestAnimationFrame(frame);
  const time = Math.min(.1, (now - lastFrame) / 1000);     // after a hiccup the fight does not rush to catch up
  lastFrame = now;
  if (isPaused()) return;
  left += time;
  while (left >= STEP_TIME) {
    left -= STEP_TIME;
    const wire = wireWanted, ride = rideWanted;
    wireWanted = rideWanted = false;
    for (const event of playStep({ ...walkingWay(), wire, ride })) react(event);
    if (endTimer > 0 && (endTimer -= STEP_TIME) <= 0) afterTheEnd();
    if (isPaused()) break;
  }
  if (world.auto && autoTime < DARK_AFTER && (autoTime += time) >= DARK_AFTER) canvas.classList.add('dark');
  drawStreet(time, { aim: aiming?.way, stick, isNew });
  isNew = false;
  drawNumbers();
  offerNight();
  showStreet(time);
  giveTips();
  if (now - saved > 5000) { saved = now; saveGame(); }     // the time played
}

function react(event) {
  showEvent(event);
  playSound(event.type);
  if (event.type === 'noTarget') say(t('noTarget'), 2);
  if (event.type === 'down') {
    endTimer = 1.4;
    if (!MODES[game.mode].oneLife) say(t('downText'));
  }
  if (event.type === 'ride') isNew = true;                     // the camera jumps along
  if (event.type === 'tooHeavy') say(t('tooHeavy'), 3);
  if (event.type === 'streetBeaten' && isEndless()) say(t('streetBeaten', { street: streetName(world.map.streets[event.street]) }), 7);
  if (event.type === 'won') {
    if (isEndless()) say(t('bossBeaten', { night: world.night + 1 }), 9);
    else endTimer = 1.4;
  }
  if (event.type === 'reward') {
    if (event.isNew) openGear(event.id);       // in gear-screen.js
    else { draw(); say(t('improved', { name: t(event.id), level: game.gear.levels[event.id] }), 5); }
  }
}

function afterTheEnd() {
  if (game.finished) return showEnd();
  const { auto } = world;
  returnToSafeHouse(world);
  world.auto = auto;                           // walks back and goes on
  isNew = true;
}

// The name of the street in large letters, as soon as you have been in it for a moment
let lastStreet = null, inStreet = 0;
function showStreet(time) {
  const { hero } = world, street = streetOf(world, hero);
  inStreet = street === lastStreet || world.auto ? 0 : inStreet + time;
  if (inStreet < .3) return;
  lastStreet = street;
  const needs = street < 0 ? 0 : needsOf(world, street), strength = Math.round(strengthOf(hero));
  const banner = find('banner');
  find('banner-name').textContent = streetName(world.map.streets[street]);
  find('banner-text').textContent = street < 0 ? t(game.district ? 'nightDistrict' : 'night', { night: world.night, number: game.district?.number }) : t('streetNeeds', { needs: short(needs), strength: short(strength) });
  banner.classList.toggle('weak', strength < needs * .75);
  banner.classList.remove('shown');
  void banner.offsetWidth;                     // the browser only starts the same animation again after a look at the page
  banner.classList.add('shown');
}

function giveTips() {
  const tip = (name, isTime) => {
    // One message at a time. Only the boss is too urgent to wait.
    if (tips[name] || !isTime || (find('message').textContent && name !== 'tipBoss')) return;
    tips[name] = true;
    say(t(name), 6);
  };
  const { hero } = world, target = world.noWire ? null : wireTarget(world), boss = world.enemies.find(isBoss);
  tip('tipBoss', boss?.alert);
  if (world.auto || boss?.alert) return;
  tip('tipBalcony', target?.isHigh);
  tip('tipWire', target);
  tip('tipPost', !target && !world.noWire && !world.noChests && !isOnIsland(world, hero) && wirePost(world));
  tip('tipMetro', rideFrom(world) === 'home');
  tip('tipSafe', hero.health < maxHealth(hero) * .4 && hero.health > 0);
}

/* ---------- The thumb ----------
   Put a thumb down anywhere on the street: that place becomes the middle of the stick.
   A short tap throws the wire at whoever is there, or else at the nearest enemy. So one thumb can do everything, and
   while it walks, a second finger can tap too. */

const TAP_TIME = 260, TAP_MOVE = 14;   // milliseconds and pixels: longer or further is walking
const touches = new Map();             // every finger on the street: { x, y, time, isTap }

const STICK = 46;                  // pixels from the middle to full speed
let stick = null;                  // { pointer, x, y, way }
const keys = new Set();

const wayOf = (x, y, full) => {
  const length = Math.hypot(x, y);
  return length < full * .15 ? { x: 0, y: 0 } : { x: x / Math.max(length, full), y: y / Math.max(length, full) };
};

function walkingWay() {
  if (stick) return stick.way;
  const x = keys.has('right') - keys.has('left'), y = keys.has('down') - keys.has('up'), length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  wakeSound();
  canvas.setPointerCapture(event.pointerId);
  // The first touch during auto-fight only takes over
  touches.set(event.pointerId, { x: event.clientX, y: event.clientY, time: performance.now(), isTap: !world.auto });
  if (stick) return;
  const place = canvas.getBoundingClientRect();
  if (world.auto) say('');
  world.auto = false;
  stick = { pointer: event.pointerId, x: event.clientX - place.left, y: event.clientY - place.top, startX: event.clientX, startY: event.clientY, way: { x: 0, y: 0 } };
});
canvas.addEventListener('pointermove', event => {
  const touch = touches.get(event.pointerId);
  if (touch && Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > TAP_MOVE) touch.isTap = false;
  if (stick?.pointer === event.pointerId) stick.way = wayOf(event.clientX - stick.startX, event.clientY - stick.startY, STICK);
});
canvas.addEventListener('pointerup', event => {
  const touch = touches.get(event.pointerId);
  if (!touch?.isTap || performance.now() - touch.time > TAP_TIME) return;
  const place = canvas.getBoundingClientRect();
  wireWanted = { at: placeAt(event.clientX - place.left, event.clientY - place.top) };      // in draw-screen.js
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(name, event => {
    touches.delete(event.pointerId);
    if (stick?.pointer === event.pointerId) stick = null;
  });
}

/* ---------- The wire button ----------
   A tap pulls the nearest enemy. Dragging from the button aims, and letting go throws.
   Dragging back to the button first means: never mind. */

const AIM = 16;                    // pixels before a tap becomes aiming
let aiming = null;                 // { pointer, x, y, way, hasAimed }
let wireWanted = false, rideWanted = false;      // passed on to the fight at the next step

const wireButton = find('wire-button');
wireButton.addEventListener('pointerdown', event => {
  if (aiming || event.button !== 0) return;
  wakeSound();
  world.auto = false;
  wireButton.setPointerCapture(event.pointerId);
  aiming = { pointer: event.pointerId, x: event.clientX, y: event.clientY, way: null, hasAimed: false };
});
wireButton.addEventListener('pointermove', event => {
  if (aiming?.pointer !== event.pointerId) return;
  const x = event.clientX - aiming.x, y = event.clientY - aiming.y, length = Math.hypot(x, y);
  aiming.way = length < AIM ? null : { x: x / length, y: y / length };
  aiming.hasAimed ||= length >= AIM;
});
wireButton.addEventListener('pointerup', event => {
  if (aiming?.pointer !== event.pointerId) return;
  if (aiming.way) wireWanted = aiming.way;
  else if (!aiming.hasAimed) wireWanted = true;
  aiming = null;
});
wireButton.addEventListener('pointercancel', () => { aiming = null; });
// Enter on the button, or a screen reader. A finger also gives a click, but then detail is 1.
wireButton.addEventListener('click', event => { if (event.detail === 0) wireWanted = true; });

function letGo() {
  stick = aiming = null;
  touches.clear();
  wireWanted = rideWanted = false;
  keys.clear();
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#city. That makes
   the Back button of the phone go to the start screen instead of closing the game. */

let openedFromHome = false;        // is there a start screen behind us in the browser's history?

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
  letGo();
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    const cameFromHome = view === 'home';
    if (!isMode(name)) { saveGame(); keepAwake(false); }
    view = name;
    scrollTo(0, 0);
    if (location.hash !== hash) {
      if (name === 'home' && openedFromHome) history.back();
      else if (name === 'home') location.replace('#');
      else location.hash = hash;
      openedFromHome = name !== 'home' && cameFromHome;
    }
  }
  draw();
}

function enter(mode) {
  isNew = true;
  endTimer = left = 0;
  tips = {};
  lastStreet = null;
  wasOffered = false;
  show(mode);
  say(t('tipWalk'), 6);
}

function newGame(mode, level) {
  startGame(mode, level);
  enter(mode);
}

// Opens the saved game of a mode.
function continueGame(mode) {
  const old = readSavedGame(mode);
  if (!canContinue(old)) return show('home');
  continueSaved(old);
  enter(mode);
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (name === 'maker') openMaker();
  else if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Taps ---------- */

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'maker-button') return openMaker();
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  wakeSound();
  const mode = button.dataset.play || button.dataset.new;
  if (button.dataset.play && canContinue(readSavedGame(mode))) continueGame(mode);
  else openNewDialog(mode);
}
find('home').addEventListener('click', tapHome);
find('variant-list').addEventListener('click', tapHome);

let dialogMode;                    // the mode the New game pop-up is open for

function openNewDialog(mode) {
  const levels = Object.keys(MODES[mode].levels), willReplace = canContinue(readSavedGame(mode));
  if (levels.length === 1 && !willReplace) return newGame(mode, levels[0]);          // nothing to ask
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: (MODES[mode].isOwn && readOwnMap().name) || t(mode) });
  find('new-pick').hidden = levels.length === 1;
  find('level-list').innerHTML = levels.map(id =>
    `<button data-level="${id}"><b>${levels.length === 1 ? t('newGame') : t(id)}</b><small>${t(levels.length === 1 ? MODES[mode].about : LEVELS[id].about)}</small></button>`).join('');
  find('new-warning').hidden = !willReplace;
  find('new-dialog').showModal();
}

find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  newGame(dialogMode, button.dataset.level);
});

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

find('auto-button').addEventListener('click', () => { wakeSound(); toggleAuto(); });
find('ride-button').addEventListener('click', () => { wakeSound(); rideWanted = true; });

// The pop-up for the next night comes by itself as soon as you are home after beating the boss. After "Not now" the button
// opens it again, and so does going out and coming back. Auto-fight only drops in to rest, so then it stays away.
let wasOffered = false;
function offerNight() {
  const isOpen = isNightOpen();
  if (isOpen && !wasOffered && !world.auto && !endTimer && !document.querySelector('dialog[open]')) openNight();
  else if (!isOpen) wasOffered = false;
}
function openNight() {
  wasOffered = true;
  letGo();
  const night = t('nextNight', { night: world.night + 1 });
  find('night-title').textContent = t('night', { night: world.night + 1 });
  find('night-start').textContent = night;
  find('night-dialog').showModal();
}
find('night-button').addEventListener('click', openNight);
find('night-start').addEventListener('click', () => {
  find('night-dialog').close();
  startNextNight();
  isNew = true;
  lastStreet = null;
  draw();
});

// From trying your own map you go back to the map maker
find('home-button').addEventListener('click', () => (view === 'tryMap' ? history.back() : show('home')));
find('menu-button').addEventListener('click', () => {
  letGo();
  find('restart-button').textContent = t('startAgain');
  find('own-streets-option').hidden = !MODES[game.mode].isMade || !canPlay('own');
  find('menu-dialog').showModal();
});

// This button throws your game away, so it asks for a second tap. The first tap only changes the text.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('startOverSure');
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  newGame(game.mode, game.level);
});

for (const [id, name] of [['left-handed', 'leftHanded'], ['sound', 'sound'], ['own-streets', 'ownStreets']]) {
  find(id).checked = settings[name];
  find(id).addEventListener('change', () => {
    settings[name] = find(id).checked;
    save(SETTINGS_KEY, settings);
    wakeSound();
    draw();
  });
}

/* ---------- The pop-up at the end ---------- */

function showEnd() {
  const { won, seconds, beaten, pulls } = game;
  letGo();
  find('end-title').textContent = t(won ? 'bossDown' : 'gameOver');
  find('end-text').textContent = !won ? '' : game.isBest ? t('yourBestTime') : t('yourBest', { time: formatTime(bestTimeOf(game.mode, game.level)) });
  find('end-text').hidden = !won;
  find('end-facts').innerHTML = [
    [t('endTime'), formatTime(Math.floor(seconds))],
    [t('endBeaten'), Object.values(beaten).reduce((sum, count) => sum + count, 0)],
    [t('statPulls'), pulls]
  ].map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('');
  find('end-dialog').showModal();
}

find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  newGame(game.mode, game.level);
});
// However the pop-up closes, also with the phone's Back button, the fight is over
find('end-dialog').addEventListener('close', () => { if (game.finished && view !== 'home') show('home'); });

/* ---------- Keyboard, for playing on a computer ---------- */

const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
document.addEventListener('keydown', event => {
  if (isPaused() || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code === 'Space') { event.preventDefault(); wakeSound(); if (!event.repeat) wireWanted = true; }
  if (!Object.hasOwn(KEYS, event.code)) return;
  world.auto = false;
  event.preventDefault();                      // stops the page from scrolling
  keys.add(KEYS[event.code]);
});
document.addEventListener('keyup', event => { keys.delete(KEYS[event.code]); });
window.addEventListener('blur', () => keys.clear());

/* ---------- Start ---------- */

// The app can be put away at any moment
document.addEventListener('visibilitychange', () => {
  letGo();
  if (isMode(view)) saveGame();
  if (isMode(view) && !document.hidden && world.auto) keepAwake(true);     // the browser lets go of it when the app is put away
});

// Called at the end of maker-screen.js, when every file is there
function start() {
  fillSymbols(find('symbols'));
  drawPicture(find('picture'));
  useLanguage(draw);                 // see language.js; every text is ready after this
  const wanted = location.hash.slice(1);
  if (wanted === 'maker') openMaker();
  else if (isMode(wanted)) continueGame(wanted);
  else draw();
  requestAnimationFrame(frame);
}
