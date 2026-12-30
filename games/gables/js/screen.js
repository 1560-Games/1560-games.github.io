/*
  1560 Games Gable Cat, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: turns fingers and keys into running and jumping, and shows what happens.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here. The drawing is in draw-screen.js.
*/

const SOUNDS = {
  jump:   { tone: [280, 620], time: .13, volume: .035 },
  land:   { hiss: 260, time: .06, volume: .1 },
  fish:   { tone: [880, 1320], time: .09, volume: .04 },
  life:   { tone: [523, 1568], time: .4, volume: .06 },
  pounce: { tone: [420, 180], time: .14, volume: .05 },
  awning: { tone: [200, 900], time: .25, volume: .05, shape: 'triangle' },
  bark:   { tone: [340, 170], time: .1, volume: .07, shape: 'square' },
  crack:  { hiss: 900, time: .12, volume: .12 },
  hurt:   { tone: [520, 140], time: .35, volume: .06 },
  splash: { hiss: 480, time: .45, volume: .28 },
  bell:   { tone: [660, 640], time: 1.1, volume: .14, shape: 'sine' }
};

/* ---------- What arcade-screen.js asks ---------- */

const isRun = () => game.world.rule === 'run';

// As much of the street as fits: a wide screen shows more of it
function boardSize() {
  const { clientWidth, clientHeight } = find('stage');
  return { width: Math.round(Math.max(NARROWEST, Math.min(WIDEST, HIGH * clientWidth / Math.max(1, clientHeight))) / 2) * 2, height: HIGH };
}
const startText = () => tip ?? (isRun() ? (game.seconds ? 'tapToGoOn' : 'tapToRun') : game.seconds ? 'touchToGoOn' : settings.showArrows ? 'useButtons' : 'slideToWalk');
function statusTexts() {
  const { world } = game;
  return [world.lives, hasBell(game.mode) ? `${world.fish}/${world.allFish}` : world.score, hasBell(game.mode) ? formatTime(Math.floor(game.seconds)) : t('metres', { n: world.far })];
}
const describeSaved = ({ mode, level, number, world }) =>
  (MODES[mode].daily ? '' : (number ? t('streetsName', { n: number }) : t(level)) + ', ') + (hasBell(mode) ? t('fishOf', { n: world.fish, all: world.allFish }) : t('points', { n: world.score }));
function endTexts() {
  const { world, mode } = game;
  if (!hasBell(mode)) return { title: t('over_lost'), big: t('points', { n: world.score }) };
  if (world.over !== 'won') return { title: t('over_lost'), big: '☆☆☆', text: t('tryAgain') };
  return { title: t('over_won'), big: '★'.repeat(starsOf(world)).padEnd(3, '☆'),
    text: `${t('fishOf', { n: world.fish, all: world.allFish })}. ${world.lost ? t('livesLost', { n: world.lost }) : t('noLivesLost')}` };
}

/* ---------- The first dog ----------
   The first time that a dog barks at you, the game stands still and tells how to get past it. */

const TIP_TIME = 700;              // milliseconds that a touch does not count yet, or who was just jumping never reads it
let tip = null, tipSince = 0;      // the key of the text that shows now, and when it came

const isTipNew = () => tip && performance.now() - tipSince < TIP_TIME;

function meetFirstDog() {
  changeSetting('knowsDog', true);
  tip = 'firstDog';
  tipSince = performance.now();
  forgetFingers();
  pause();
}

/* ---------- One thumb ----------
   Below the board is a place for your thumb, with a left and a right side. The side where the thumb comes down only
   says how the cat starts. From then on the movement counts: slide back a little and the cat turns around, wherever
   the thumb is by then. So you never have to go back to the middle. Let go and the cat stops.
   Swipe up to jump. You may let go while swiping: the cat then finishes its jump in the same direction.
   A tap on the board jumps too, also with a second finger. In On the run every tap jumps. */

const CENTRE = 12;                 // pixels around the middle: a thumb that comes down there does not walk yet
const START = 8;                   // from there, a slide this long makes the cat walk
const TURN = 14;                   // while it walks, a slide back this long turns it around
const DRIFT = 12;                  // a resting thumb may shift this many pixels per second without turning the cat
const FLICK = { up: 14, time: 150 };            // so many pixels up within so many milliseconds is a jump

const input = { way: 0, jump: false, holds: false };
// The finger that walks: { pointer, way, mark, trail, isUp, top, isGone }. mark: how far it came in the direction of the
// cat, sliding back is measured from there. trail: where it was just now. isUp: it swiped up, top: how high it came.
// isGone: it let go while swiping, and the cat is still in the air.
let thumb = null;
let jumper = null;                 // the finger that jumps
const keys = new Set(), pads = new Map();       // the keys that are down, and the buttons with the finger on them

const press = () => { input.jump = input.holds = true; };

// How far to the right of the middle of the thumb's place
function besideMiddle(event) {
  const { left, right } = find('walker').getBoundingClientRect(), { left: from, width } = find('walk-middle').getBoundingClientRect();
  return right > left ? event.clientX - from - width / 2 : 0;
}

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('button') || !canPlay() || isTipNew()) return;
  const isFirst = isWaiting, isOnBoard = event.target.closest('#board, #wait-text');
  goOn();
  if (isRun() || isOnBoard || settings.showArrows || (thumb && !thumb.isGone)) {
    jumper = event.pointerId;
    if (!isFirst) press();
    return;
  }
  const beside = besideMiddle(event);
  thumb = { pointer: event.pointerId, way: Math.abs(beside) < CENTRE ? 0 : Math.sign(beside), mark: event.clientX, trail: [], isUp: false, isGone: false };
  follow(event);
});

// Remembers where the thumb was a moment ago, and says if it just swiped up
function follow({ clientX: x, clientY: y, timeStamp: time }) {
  thumb.trail = [...thumb.trail.filter(spot => time - spot.time < FLICK.time), { x, y, time }];
  // More up than to the side, because a thumb that turns around moves in a curve
  return thumb.trail.some(spot => spot.y - y > FLICK.up && spot.y - y > Math.abs(x - spot.x));
}

// Turns the cat when the thumb slides back. `before` is where the thumb was at the previous event.
function steer(x, time, before) {
  const [from] = thumb.trail, { y } = thumb.trail.at(-1), high = Math.abs(y - from.y);
  // Up or down for a jump: a thumb never goes straight up, so what it moves to the side meanwhile does not count
  if (high > 5 && high > Math.abs(x - from.x)) { thumb.mark += x - before.x; return; }
  if (thumb.way) {
    const back = (thumb.mark - x) * thumb.way;
    // Further on, the mark comes along at once. Back it follows slowly, so only a real slide turns the cat.
    thumb.mark = back <= 0 ? x : thumb.mark - thumb.way * Math.min(back, DRIFT * (time - before.time) / 1000);
  }
  const slid = x - thumb.mark;
  if (Math.sign(slid) !== thumb.way && Math.abs(slid) >= (thumb.way ? TURN : START)) Object.assign(thumb, { way: Math.sign(slid), mark: x });
}

window.addEventListener('pointermove', event => {
  if (!thumb || thumb.isGone || thumb.pointer !== event.pointerId) return;
  const { clientX: x, clientY: y, timeStamp: time } = event, before = thumb.trail.at(-1), isFlick = follow(event);
  steer(x, time, before);
  if (!thumb.isUp) {
    if (isFlick) { thumb.isUp = true; thumb.top = y; press(); }
    return;
  }
  thumb.top = Math.min(thumb.top, y);
  if (y > thumb.top + 7) { thumb.isUp = false; thumb.trail = thumb.trail.slice(-1); input.holds = jumper !== null; }      // down again: the jump gets short
});

function letGo(event) {
  if (thumb && !thumb.isGone && thumb.pointer === event.pointerId) {
    if (thumb.isUp) thumb.isGone = true;                     // the jump goes on, see playStep()
    else thumb = null;
  }
  if (jumper === event.pointerId) { jumper = null; input.holds = false; }
  const way = pads.get(event.pointerId);
  if (pads.delete(event.pointerId) && way === 'up') input.holds = false;
}
window.addEventListener('pointerup', letGo);
window.addEventListener('pointercancel', letGo);

// The three buttons, for who likes those better. You can slide from left to right without letting go.
for (const kind of ['pointerdown', 'pointermove']) {
  find('pad').addEventListener(kind, event => {
    if (!canPlay() || isTipNew() || (kind === 'pointermove' && !pads.has(event.pointerId))) return;
    const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('#pad button');
    if (!button) return;
    if (kind === 'pointerdown') {
      event.target.releasePointerCapture?.(event.pointerId);
      goOn();
    }
    const { way } = button.dataset, before = pads.get(event.pointerId);
    if (before === way || (before && (before === 'up' || way === 'up'))) return;
    pads.set(event.pointerId, way);
    if (way === 'up') press();
  });
}

const JUMP_KEYS = ['ArrowUp', 'w', 'z', ' '];
const WAY_KEYS = { ArrowLeft: -1, a: -1, q: -1, ArrowRight: 1, d: 1 };
const nameOf = event => (event.key.length === 1 ? event.key.toLowerCase() : event.key);
// Listens before arcade-screen.js does, because there the space bar means pause
window.addEventListener('keydown', event => {
  if (view === 'home' || event.ctrlKey || event.metaKey || event.altKey || !canPlay() || event.target.closest?.('button') && event.key === ' ') return;
  const key = nameOf(event);
  if (!JUMP_KEYS.includes(key) && !Object.hasOwn(WAY_KEYS, key)) return;
  event.preventDefault();
  event.stopPropagation();
  wakeSound();
  if (event.repeat || isTipNew()) return;
  const isFirst = isWaiting;
  goOn();
  keys.add(key);
  if (JUMP_KEYS.includes(key) && !(isFirst && isRun())) press();
}, { capture: true });
window.addEventListener('keyup', event => {
  const key = nameOf(event);
  if (keys.delete(key) && JUMP_KEYS.includes(key)) input.holds = false;
});

function forgetFingers() {
  thumb = jumper = null;
  keys.clear();
  pads.clear();
  Object.assign(input, { way: 0, jump: false, holds: false });
  find('walker').dataset.way = 0;
}
window.addEventListener('blur', forgetFingers);
document.addEventListener('visibilitychange', forgetFingers);

const onSwipe = () => {};          // fingers and keys are handled above
const onTap = () => {};

function playStep(seconds) {
  if (isWaiting) return [];        // the first dog just stopped the game
  tip = null;
  // Back on the roof after a swipe: a thumb that is still there can swipe again, and one that let go stops the cat
  if (thumb?.isUp && !input.jump && game.world.cat.onGround) {
    if (thumb.isGone) { thumb = null; input.holds = jumper !== null; }
    else Object.assign(thumb, { isUp: false, trail: thumb.trail.slice(-1) });
  }
  const pressed = [...pads.values()], held = [...keys].map(key => WAY_KEYS[key] ?? 0);
  input.way = Math.sign((thumb?.way ?? 0) + held.reduce((a, b) => a + b, 0) + (pressed.includes('right') ? 1 : 0) - (pressed.includes('left') ? 1 : 0));
  if (find('walker').dataset.way !== String(input.way)) find('walker').dataset.way = input.way;
  const events = playCat(game.world, seconds, input);
  input.jump = false;
  if (!settings.knowsDog && events.some(({ type }) => type === 'bark')) meetFirstDog();
  return events;
}

/* ---------- What you see happen ---------- */

let effects = [], camera = null;

function showControls() {
  find('pad').hidden = !settings.showArrows;
  find('walker').hidden = settings.showArrows || isRun();
}
function onShow() {
  effects = [];
  camera = tip = null;
  forgetFingers();
  showControls();
  for (const way of ['left', 'right']) find('pad').querySelector(`[data-way=${way}]`).hidden = isRun();
}
find('show-arrows').addEventListener('change', showControls);

function onEvent({ type, x, y, kind }) {
  const add = effect => effects.push({ x, y, age: 0, ...effect });
  if (type === 'jump' || type === 'land' || type === 'awning') add({ type: 'dust', lasts: .22 });
  if (type === 'fish') add({ type: 'bits', size: .7, colour: INKS.L, lasts: .3 });
  if (type === 'life') add({ type: 'text', text: '+1', colour: '#ff9ab0', lasts: 1 });
  if (type === 'pounce') { add({ type: 'flee', kind, right: game.world.cat.face > 0, lasts: 1 }); add({ type: 'text', text: '+10', colour: '#ffd24a', lasts: .8 }); }
  if (type === 'hurt') add({ type: 'bits', size: 1.3, colour: INKS.O, lasts: .5 });
  if (type === 'splash') { add({ type: 'bits', size: 1.8, colour: '#d4eaf6', lasts: .6 }); add({ type: 'bits', size: 1.1, colour: '#8ccbe0', lasts: .5 }); }
  if (type === 'bell') add({ type: 'bits', size: 3, colour: INKS.A, lasts: .9 });
  if (type === 'hurt' || type === 'splash') { thumb = null; Object.assign(input, { jump: false, holds: false }); }
  if (type === 'over') {
    find('end-score').classList.toggle('stars', hasBell(game.mode));
    find('next-button').hidden = game.world.over !== 'won' || (game.number ? game.number === MODES[game.mode].numbered : !nextStreet());
  }
}

const nextStreet = () => (game.mode === 'journey' ? Object.keys(STREETS)[Object.keys(STREETS).indexOf(game.level) + 1] : null);
find('next-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (game.number) newGame(game.mode, game.level, game.number + 1); else newGame('journey', nextStreet());
});

function drawBoard(pen, time) {
  const { width } = boardSize(), { world } = game, wanted = cameraFor(world, width);
  // The camera follows a little late, that looks calmer. After a fall it goes back quickly, but not at once.
  camera = camera === null || !time ? camera ?? wanted : camera + (wanted - camera) * Math.min(1, time * (Math.abs(wanted - camera) > 90 ? 9 : 6));
  for (const effect of effects) effect.age += time;
  effects = effects.filter(({ age, lasts }) => age < lasts);
  if (hasBell(game.mode)) setText('mode-title', game.number ? t('streetsName', { n: game.number }) : t(game.level));
  drawTown(pen, world, width, Math.max(0, camera), effects, MODES[game.mode].isDark);
}

/* ---------- The start screen and the rules ---------- */

// The picture on the start screen: an evening in the town, always the same but for the cat
function drawPicture() {
  const world = makeCatWorld({ breed: chosenBreed(), pieces: ['pigeon', 'twin'], look: 'evening', lives: 9, seed: 1 });
  Object.assign(world.cat, { x: 18.2, y: 6.4, onGround: false, down: -3, right: 5 });
  world.foes[0].x = 21;
  const target = find('picture').getContext('2d');
  drawTown({ drawImage: () => target.drawImage(sheet, 0, -78) }, world, 176, 14 * TILE, [], false);
  drawOwl(target);
}

// The owl of the logo sits on the roof with its mirror, in pixels like the rest of the town
async function drawOwl(target) {
  const size = 48, left = 4, top = 23;
  const inPixels = async colour => {
    const picture = new Image(), small = Object.assign(document.createElement('canvas'), { width: size, height: size }), pen = small.getContext('2d');
    picture.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="12 4 256 256" color="${colour}">${owl()}</svg>`);
    await picture.decode();
    pen.drawImage(picture, 0, 0);
    const dots = pen.getImageData(0, 0, size, size);
    for (let i = 3; i < dots.data.length; i += 4) dots.data[i] = dots.data[i] > 120 ? 255 : 0;      // no half pixels
    pen.putImageData(dots, 0, 0);
    return small;
  };
  const [line, body] = await Promise.all([inPixels(INKS.K), inPixels(INKS.W)]);
  // The dark one, moved one pixel to each side, becomes the line around the light one
  for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) target.drawImage(line, left + x, top + y);
  target.drawImage(body, left, top);
}

// A small picture on the page, twice or more as large
function pictureOf(sprite, size = 2) {
  const holder = document.createElement('canvas');
  holder.width = sprite.width;
  holder.height = sprite.height;
  holder.getContext('2d').drawImage(sprite, 0, 0);
  holder.style.width = sprite.width * size + 'px';
  return holder;
}

function fillLists() {
  const line = (sprite, text) => {
    const item = document.createElement('li'), words = document.createElement('span');
    words.textContent = text;
    item.append(pictureOf(sprite), words);
    return item;
  };
  find('who-list').replaceChildren(...['fish', 'pigeon', 'gull', 'dog'].map(name => line(spriteOf(name), t('about_' + name))));
}
find('menu-button').addEventListener('click', fillLists);

/* ---------- Choosing a cat ---------- */

function showBreed() {
  const breed = chosenBreed();
  find('breed-picture').replaceChildren(pictureOf(catSprite('sit', 0, true, breed)));
  // data-text too, so that language.js can translate them when you change the language
  for (const [id, key] of [['breed-name', breed], ['breed-about', 'about_' + breed]]) { find(id).dataset.text = key; find(id).textContent = t(key); }
}
find('breed-button').addEventListener('click', event => {
  event.stopPropagation();         // or arcade-screen.js takes it for a play button
  find('breed-list').replaceChildren(...Object.keys(BREEDS).map(breed => {
    const button = document.createElement('button'), words = document.createElement('span'), name = document.createElement('b'), about = document.createElement('small');
    button.dataset.breed = breed;
    button.setAttribute('aria-pressed', breed === chosenBreed());
    name.textContent = t(breed);
    about.textContent = t('about_' + breed);
    words.append(name, about);
    button.append(pictureOf(catSprite('sit', 0, true, breed), 3), words);
    return button;
  }));
  find('breed-dialog').showModal();
});
find('breed-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  changeSetting('breed', button.dataset.breed);
  find('breed-dialog').close();
  showBreed();
  drawPicture();
});

drawPicture();
startArcade();
showBreed();
