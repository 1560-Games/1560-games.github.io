/*
  1560 Games Guppies and Galaxies, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: turns your thumb or the keys into swimming, shows what happens, and the pop-up to improve your fish.
  The start screen, the other pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here. The drawing is in draw-screen.js and draw-fish.js.
*/

const SOUNDS = {
  eat:   { tone: [420, 760], time: .06, volume: .022, shape: 'triangle' },
  feast: { tone: [260, 720], time: .14, volume: .05, shape: 'triangle' },
  bite:  { tone: [300, 70], time: .4, volume: .07 },
  water: { tone: [392, 1176], time: .8, volume: .07, shape: 'sine' },
  last:  { tone: [196, 1568], time: 1.4, volume: .08, shape: 'sine' },
  buy:   { tone: [660, 1320], time: .16, volume: .05, shape: 'sine' },
  over:  { tone: [220, 55], time: 1, volume: .09, shape: 'sine' }
};

/* ---------- What arcade-screen.js asks ---------- */

// The board has the shape of the room there is for it, and always shows the same amount of water
function boardSize() {
  const { clientWidth, clientHeight } = find('stage'), shape = Math.max(.3, clientWidth / Math.max(1, clientHeight));
  return { width: Math.sqrt(VIEW * shape), height: Math.sqrt(VIEW / shape) };
}
const startText = () => (game.seconds ? 'swipeToGoOn' : 'swipeToStart');
const waterName = world => t(WATERS[waterOf(world)].id);

function statusTexts() {
  const { world } = game;
  drawShopButton();
  return [waterName(world), lengthText(world.grown),
    formatTime(world.rule === 'clock' ? Math.max(0, Math.ceil(world.seconds - world.time)) : Math.floor(game.seconds))];
}
function describeSaved({ mode, level, world }) {
  const where = { level: t(level), water: waterName(world), size: lengthText(world.grown) };
  return Object.keys(MODES[mode].levels).length > 1 ? t('savedAt', where) : `${where.water}, ${where.size}`;
}
function endTexts() {
  const { world, mode, seconds } = game, title = t('over_' + world.over);
  return isJourney(mode) ? { title, big: formatTime(seconds), text: t('biggerFish') } : { title, big: lengthText(sizeScore(world) / 1000) };
}

/* ---------- Steering ----------
   Put your thumb down anywhere and slide: the fish swims the way you slide. The place where your thumb came
   down follows at a short distance, so a small turn of the thumb is always enough. */

const NEAR = 8, LEASH = 34;        // pixels: before that nothing happens, and how far the middle stays behind
const KEY_WAYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
let thumb = null;                  // { pointer, x, y }
let aim = null;                    // the way you swim, null is lying still
const keys = new Set();            // the keys that are down

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('button') || thumb || !canPlay()) return;
  thumb = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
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
  if (thumb?.pointer === event.pointerId) thumb = aim = null;
}
window.addEventListener('pointerup', letGo);
window.addEventListener('pointercancel', letGo);

const nameOf = event => (event.key.length === 1 ? event.key.toLowerCase() : event.key);
// Listens before arcade-screen.js does, because holding two keys must work too
window.addEventListener('keydown', event => {
  const key = nameOf(event);
  if (view === 'home' || event.ctrlKey || event.metaKey || event.altKey || !canPlay() || !Object.hasOwn(KEY_WAYS, key)) return;
  event.preventDefault();
  event.stopPropagation();
  wakeSound();
  goOn();
  keys.add(key);
}, { capture: true });
window.addEventListener('keyup', event => {
  if (keys.delete(nameOf(event)) && !keys.size) aim = null;
});

function forgetFingers() {
  thumb = aim = null;
  keys.clear();
}
window.addEventListener('blur', forgetFingers);
document.addEventListener('visibilitychange', forgetFingers);

// The arrow buttons come in here, and you swim on until the next one. Swipes do too, but those are handled above, more precisely.
function onSwipe(way) {
  if (thumb) return;
  goOn();
  const [right, down] = KEY_WAYS['Arrow' + way[0].toUpperCase() + way.slice(1)];
  aim = Math.atan2(down, right);
}
const onTap = goOn;

function playStep(seconds) {
  if (keys.size) {
    const ways = [...keys].map(key => KEY_WAYS[key]), right = ways.reduce((sum, [x]) => sum + x, 0), down = ways.reduce((sum, [, y]) => sum + y, 0);
    aim = right || down ? Math.atan2(down, right) : null;
  }
  return playFish(game.world, seconds, { aim });
}

/* ---------- What you see happen ---------- */

let effects = [], scene = null, chewing = 0, ending = 0;

function onShow() {
  effects = [];
  scene = null;
  chewing = ending = 0;
  hideBanner();
  forgetFingers();
}

function onEvent({ type, x, y, pearls }) {
  const { world } = game;
  if (type === 'eat' || type === 'feast') {
    chewing = .22;
    effects.push({ x, y, age: 0, lasts: .3, size: type === 'eat' ? .8 : 1.8, colour: '#fff6cf' });
    if (type === 'feast') effects.push({ x, y, age: 0, lasts: .9, size: .75, colour: '#fff6cf', words: '+' + numberText(pearls) });
  }
  if (type === 'bite') effects.push({ x, y, age: 0, lasts: .7, size: 3.5, colour: '#ff5a5a' });
  if (type === 'water') {
    const { id } = WATERS[world.water];
    showBanner(t(id), t('into' + id[0].toUpperCase() + id.slice(1)));
  }
  if (type === 'last') showBanner(t('universe'), t('lastBite'));
  if (type === 'over' && world.over === 'won' && isJourney(game.mode)) addGoldenScale();
}

// The colours change slowly when you come into other water
function moveScene(world, time) {
  const water = waterOf(world);
  if (!scene) scene = { from: water, to: water, part: 1, x: 0, y: 0 };
  if (water !== scene.to) Object.assign(scene, { from: scene.to, to: water, part: 0 });
  scene.part = Math.min(1, scene.part + time / 1.6);
  if (isWaiting || isEnding) return;
  scene.x += world.right * time;
  scene.y += world.down * time;
}

// Your mouth opens when there is food in front of it
function mouthIsOpen(world) {
  const you = radiusOf(world);
  return chewing > .1 || Boolean(world.goal) || world.others.some(other => {
    const ahead = (other.x - world.x) * world.faces;
    return ahead > 0 && ahead < you * 2.6 && Math.abs(other.y - world.y) < you * 1.4 && canEat(world, other);
  });
}

function drawBoard(pen, time) {
  const { width, height } = boardSize(), { world } = game;
  moveScene(world, time);
  chewing = Math.max(0, chewing - time);
  for (const effect of effects) effect.age += time;
  effects = effects.filter(({ age, lasts }) => age < lasts);
  drawWorld(pen, world, width, height, { scene, open: mouthIsOpen(world) ? .9 : 0, marks: LEVELS[game.level]?.marks, effects });
  drawProgress(pen, partOf(world), width);
  drawBanner(pen, time, width, height, .25);
  if (world.over === 'won') {                      // the even bigger fish
    ending += time;
    drawJaws(pen, game.finished && !isEnding ? 1 : Math.min(1, (ending / .9) ** 2), width, height);
  }
}

/* ---------- Improving your fish ---------- */

const shopIds = Object.keys(IMPROVEMENTS);
const capital = word => word[0].toUpperCase() + word.slice(1);
const pearlText = n => t('pearlsNow', { n: n === 1 ? 1 : numberText(n) });

// The button below the board. It lights up when you can buy something.
function drawShopButton() {
  const { world } = game;
  setText('shop-pearls', pearlText(world.pearls));
  find('shop-button').classList.toggle('is-ready', shopIds.some(id => canBuy(world, id)));
  find('shop-button').disabled = isEnding || game.finished;
}

function drawShop() {
  const { world } = game, { scales } = world;
  find('shop-have').textContent = pearlText(world.pearls);
  find('shop-list').innerHTML = shopIds.map(id => {
    const name = t(id), price = numberText(priceOf(world, id)), done = isFull(world, id), n = world.bought[id], all = IMPROVEMENTS[id].steps;
    return `<li>
      <div><b>${name}</b><small>${t('about' + capital(id))}</small><meter min="0" max="${all}" value="${n}" aria-label="${t('stepOf', { n, all })}"></meter></div>
      <button data-buy="${id}" ${canBuy(world, id) ? '' : 'disabled'} ${done ? '' : `aria-label="${t('buyFor', { name, n: price })}"`}>${done ? t('full') : `<i class="pearl"></i>${price}`}</button>
    </li>`;
  }).join('');
  find('shop-scales').hidden = !scales;
  find('shop-scales').textContent = t('scalesNow', { n: scales, more: scales * 25 });
}

find('shop-button').addEventListener('click', () => {
  pause();
  drawShop();
  find('shop-dialog').showModal();
});
find('shop-list').addEventListener('click', event => {
  const id = event.target.closest('button')?.dataset.buy;
  if (!id || !buy(game.world, id)) return;
  playSound('buy');
  saveGame();
  drawShop();
  drawAround();
  // The list is new, so give the keyboard its place back
  const again = find('shop-list').querySelector(`[data-buy="${id}"]`);
  (again.disabled ? find('shop-dialog').querySelector('[data-close]') : again).focus();
});

startArcade();
