/*
  1560 Games Clover and Clay, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: working on the field with a finger, the buttons, the barn and the shop.
  The farm is drawn in draw-screen.js. The start screen, the pop-ups and the clock are in arcade-screen.js.
  The top of that file explains which functions it expects here.
*/

const SOUNDS = {
  plant:   { tone: [300, 380], time: .07, volume: .07, shape: 'triangle' },
  water:   { hiss: 1500, time: .16, volume: .28 },
  harvest: { tone: [520, 780], time: .11, volume: .07, shape: 'triangle' },
  manure:  { tone: [180, 140], time: .1, volume: .1, shape: 'triangle' },
  sprinkler: { hiss: 2400, time: .25, volume: .25 },
  lift:    { tone: [420, 300], time: .08, volume: .06, shape: 'triangle' },
  bush:    { hiss: 900, time: .18, volume: .4 },
  stone:   { tone: [200, 110], time: .14, volume: .14, shape: 'triangle' },
  care:    { tone: [440, 660], time: .18, volume: .07, shape: 'sine' },
  sell:    { tone: [900, 1300], time: .12, volume: .06, shape: 'triangle' },
  buy:     { tone: [700, 500], time: .12, volume: .06, shape: 'triangle' },
  order:   { tone: [660, 1320], time: .3, volume: .07, shape: 'triangle' },
  night:   { tone: [330, 165], time: .5, volume: .06, shape: 'sine' },
  no:      { tone: [200, 160], time: .12, volume: .06, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => ({ width: game.world.rule.wide + SIDE * 2, height: TOP + game.world.rule.high + SIDE });
const startText = () => 'tapToGoOn';       // not shown: this game never has to wait
const seasonText = (world, day = world.day) => t('dayOf', { season: t(seasonOf(world, day)), n: dayInSeason(world, day) + 1, all: world.rule.days });
const statusTexts = () => [seasonText(game.world), euros(game.world.money), `⚡ ${game.world.energy}/${mostEnergy(game.world)}`];
const describeSaved = ({ mode, level, world }) => (MODES[mode].daily ? '' : t(level) + ', ') + (world.length === null ? t('yearNumber', { n: yearOf(world) }) + ', ' : '') + seasonText(world);
const yearOf = ({ day, rule }) => Math.floor(day / (rule.days * 4)) + 1;
const endTexts = () => ({ title: t(MODES[game.mode].daily ? 'daysDone' : 'yearDone'), big: euros(game.world.money) });

const onSwipe = way => moveCursor(way);
const onTap = () => {};
const playStep = () => [];                 // nothing happens by itself on this farm

/* ---------- Undo ----------
   Only within one day: after a night you would know the weather already. */

let past = [];
const remember = () => { past.push(JSON.stringify(game.world)); if (past.length > 60) past.shift(); };
function undo() {
  if (!past.length) return;
  game.world = JSON.parse(past.pop());
  say(handNote());
  saveGame();
}

/* ---------- Doing things ---------- */

let hand = null;                           // what you plant or place: a crop, 'manure' or 'sprinkler'
let cursor = null;                         // for the keyboard: a tile
let sweep = null;                        // a finger on the field: { pointer, job, last }

const say = text => setText('note', text);

// Everything you do goes through here: it wakes the clock for the small animations, and brings the page up to date
function act(action) {
  if (!canPlay()) return;
  goOn();
  action();
  drawTools();
  drawAround();
}

function doNow(events) {
  events.forEach(react);
  if (events.some(({ type }) => type !== 'no')) saveGame();
}

// The middle of a tile on the board
const middleOf = place => [SIDE + place % game.world.rule.wide + .5, TOP + Math.floor(place / game.world.rule.wide) + .5];

function onEvent({ type, place, crop, amount, reason, product, earned, season, withered, isNewYear }) {
  const { world } = game, [x, y] = place === undefined ? [0, 0] : middleOf(place);
  if (type === 'no') say(t(reason));
  if (type === 'plant' || type === 'manure') burst(x, y + .2, ['#75502f', '#a3764c']);
  if (type === 'water' || type === 'sprinkler') burst(x, y, ['#4aa3e0', '#a9dcf5'], 9);
  if (type === 'bush') burst(x, y, ['#58b04a', '#3b8a3f'], 12);
  if (type === 'stone') burst(x, y, ['#a9a6b8', '#c3c0d0'], 12);
  if (type === 'harvest') { rise(crop, x - .1, y - .2, '+' + amount); say(t('harvested', { n: amount, name: t(crop) })); }
  if (type === 'goods') { rise(product, .8 + bits.filter(({ name }) => name).length % 6 * .9, TOP - .9); }
  if (type === 'care') say(t('animalsDone'));
  if (type === 'sell' || type === 'order') playSound('sell');
  if (type === 'night') night = .75;
  if (type === 'season') {
    showBanner(t(season), withered ? t('withered', { n: withered }) : isNewYear ? t('newYear') : '');
    if (isNewYear && world.length === null) {
      const before = world.before?.earned ?? 0;
      showBanner(t('yearNumber', { n: yearOf(world) }), t('yearEarned', { n: euros(world.earned - before) }));
      countYear();
    }
  }
  if (type === 'morning') say(morningNote(world));
}

function morningNote(world) {
  const { rule, day } = world, left = rule.days - dayInSeason(world, day);
  if (daysLeft(world) === 0) return t('lastDay');
  const news = t('morningNote', { weather: t(weatherOf(world, day)) });
  return left <= 2 && daysLeft(world) >= left ? `${news} ${t('seasonSoon', { n: left, season: t(seasonOf(world, day + left)) })}` : news;
}

// What you have in your hand
function handNote() {
  if (hand === 'manure') return t('manureNote');
  if (hand === 'sprinkler') return t('sprinklerNote');
  if (!hand) return t('startNote');
  const { days, again, feeds, yield: many } = CROPS[hand], { world } = game;
  if (!isInTime(world, hand)) return `${t(hand)}: ${t('tooLate')}`;
  return [t('cropNote', { name: t(hand), days, n: many, price: euros(priceNow(world, hand)) }), again && t('cropAgain', { n: again }), feeds && t('cropFeeds')].filter(Boolean).join(', ');
}

/* ---------- The field ----------
   A tap does what makes sense for that tile. If you swipe on, the same work goes on over the other tiles. */

function placeAt(event) {
  const box = canvas.getBoundingClientRect(), { width, height } = boardSize(), { wide, high } = game.world.rule;
  const x = (event.clientX - box.left) / box.width * width - SIDE, y = (event.clientY - box.top) / box.height * height - TOP;
  if (x < 0 || x >= wide || y >= high || event.clientX < box.left || event.clientX > box.right) return null;
  if (y < 0) return y > -1.2 ? 'meadow' : null;
  return Math.floor(y) * wide + Math.floor(x);
}

function workOn(place) {
  const tile = game.world.tiles[place], job = jobFor(game.world, place, hand);
  if (job) { remember(); const events = doJob(game.world, place, hand); if (events[0]?.type === 'no') past.pop(); doNow(events); }
  else if (tile.crop) say(t('growsOn', { name: t(tile.crop), n: CROPS[tile.crop].days - tile.age }));
  else say(handNote());
  return job;
}

find('stage').addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || !canPlay()) return;
  const place = placeAt(event);
  cursor = null;
  if (place === null) return;
  act(() => {
    if (place === 'meadow') return careNow();
    sweep = { pointer: event.pointerId, last: place, job: workOn(place) };
  });
});
window.addEventListener('pointermove', event => {
  if (sweep?.pointer !== event.pointerId) return;
  const place = placeAt(event);
  if (typeof place !== 'number' || place === sweep.last) return;
  sweep.last = place;
  if (sweep.job && jobFor(game.world, place, hand) === sweep.job) act(() => workOn(place));
});
const letGo = () => { sweep = null; };
for (const type of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(type, letGo);

/* ---------- The buttons ---------- */

function careNow() {
  const { world } = game;
  if (!world.animals.length) return say(t('noAnimals'));
  if (!careLeft(world)) return say(t('animalsDone'));
  remember();
  doNow(careForAll(world));
}

function sleep() {
  past = [];
  letGo();
  const before = seasonOf(game.world, game.world.day);
  doNow(endDay(game.world));
  if (seasonOf(game.world, game.world.day) !== before) pickHand();
}

// At the start of a season: the first crop of that season
function pickHand() {
  hand = Object.keys(CROPS).find(crop => isInSeason(game.world, crop) && isInTime(game.world, crop)) ?? null;
}

function drawIcon(sheet, name, size) {
  const sharp = Math.min(devicePixelRatio || 1, 3);
  sheet.width = sheet.height = size * sharp;
  const small = sheet.getContext('2d');
  picture(small, name, size * sharp / 2, size * sharp / 2, size * sharp * .95);
}
const drawIcons = (box, size) => { for (const sheet of box.querySelectorAll('canvas[data-icon]')) drawIcon(sheet, sheet.dataset.icon, size); };

let seedsKey = '';
function drawTools() {
  if (view === 'home') return;
  const { world } = game, crops = Object.keys(CROPS).filter(crop => isInSeason(world, crop)), things = [...crops, 'manure', 'sprinkler'];
  if (hand && !things.includes(hand)) pickHand();
  const key = JSON.stringify([things, language, hand, world.stock, crops.map(crop => isInTime(world, crop)), things.map(name => CROPS[name] && world.money >= CROPS[name].seed)]);
  if (key !== seedsKey) {
    seedsKey = key;
    find('seeds').innerHTML = things.map(name => {
      const isLate = CROPS[name] && !isInTime(world, name), price = CROPS[name] ? euros(CROPS[name].seed) : '× ' + world.stock[name];
      return `<button data-hand="${name}" aria-pressed="${name === hand}" aria-label="${t(name)}, ${price}${isLate ? ', ' + t('tooLate') : ''}" class="${isLate || (CROPS[name] ? world.money < CROPS[name].seed : !world.stock[name]) ? 'poor' : ''}">
        <canvas data-icon="${name}" aria-hidden="true"></canvas><small>${price}</small>${isLate ? '<svg class="late" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' : ''}</button>`;
    }).join('');
    drawIcons(find('seeds'), 32);
  }
  const full = Object.values(world.barn).reduce((sum, amount) => sum + amount, 0), hasOrder = world.orders.some(order => canFill(world, order));
  find('undo-button').disabled = !past.length;
  find('care-button').classList.toggle('todo', careLeft(world) > 0);
  find('barn-button').classList.toggle('todo', hasOrder);
  setText('barn-count', full || '');
  setText('care-count', world.animals.filter(needsCare).length || '');
}

find('seeds').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) act(() => { hand = button.dataset.hand; say(handNote()); });
});
find('undo-button').addEventListener('click', () => act(undo));
find('care-button').addEventListener('click', () => act(careNow));
find('sleep-button').addEventListener('click', () => act(sleep));
find('barn-button').addEventListener('click', () => { if (canPlay()) { fillBarn(); find('barn-dialog').showModal(); } });
find('shop-button').addEventListener('click', () => { if (canPlay()) { fillShop(); find('shop-dialog').showModal(); } });
for (const id of ['barn-dialog', 'shop-dialog', 'menu-dialog']) find(id).addEventListener('close', () => { if (view !== 'home') act(() => {}); });

/* ---------- The barn: orders and the market ---------- */

const MOODS = { 1: '<b class="up">▲</b>', 0: '', [-1]: '<b class="down">▼</b>' };

function fillBarn() {
  const { world } = game, products = PRODUCTS.filter(product => world.barn[product]);
  find('barn-money').textContent = euros(world.money);
  find('order-list').innerHTML = world.orders.map((order, i) => (!order ? `<li><p>${t('newOrder')}</p></li>` : `<li>
    <div class="wants">${Object.entries(order.wants).map(([product, amount]) => {
      const has = Math.min(amount, world.barn[product] ?? 0);
      return `<span class="${has === amount ? 'has' : ''}"><canvas data-icon="${product}" aria-hidden="true"></canvas>${t(product)} ${has}/${amount}</span>`;
    }).join('')}</div>
    <button data-order="${i}" ${canFill(world, order) ? '' : 'disabled'}>${t('give', { n: euros(order.pays) })}</button></li>`)).join('');
  find('market-list').innerHTML = products.map(product => `<li>
    <canvas data-icon="${product}" aria-hidden="true"></canvas>
    <div><b>${world.barn[product]} ${t(product)}</b><small>${t('each', { n: euros(priceNow(world, product)) })} ${MOODS[mood(world, product)]}</small></div>
    <button data-sell="${product}" data-amount="1" aria-label="${t('sellOne', { name: t(product) })}">1</button>
    <button class="all" data-sell="${product}" data-amount="999">${t('sellAll', { n: euros(worthOf(world, product)) })}</button></li>`).join('') || `<li><p>${t('emptyBarn')}</p></li>`;
  drawIcons(find('barn-dialog'), 30);
}
find('barn-dialog').addEventListener('click', event => {
  const button = event.target.closest('button[data-order], button[data-sell]');
  if (!button) return;
  const { sell: product, amount, order } = button.dataset;
  remember();
  const events = product ? sell(game.world, product, Number(amount)) : fillOrder(game.world, Number(order));
  events.forEach(({ type }) => playSound(type));
  saveGame();
  fillBarn();
  // The list is new, so the focus of the keyboard has to find its way back
  (product && find('market-list').querySelector(`[data-sell="${product}"][data-amount="${amount}"]`) || find('barn-dialog').querySelector('[data-close]')).focus({ preventScroll: true });
});

/* ---------- The shop ---------- */

const GOODS_FOR_SALE = ['hen', 'bees', 'sheep', 'cow', 'sprinkler', 'barrow'];

function fillShop() {
  const { world } = game;
  find('shop-money').textContent = euros(world.money);
  find('shop-list').innerHTML = GOODS_FOR_SALE.map(thing => {
    const count = thing === 'barrow' ? world.barrows : thing === 'sprinkler' ? world.stock.sprinkler + world.tiles.filter(tile => tile.sprinkler).length : world.animals.filter(({ kind }) => kind === thing).length;
    const isFull = isSoldOut(world, thing), cost = euros(costOf(world, thing));
    return `<li><canvas data-icon="${thing}" aria-hidden="true"></canvas>
      <div><b>${t(thing)}${count ? ' × ' + count : ''}</b><small>${t('about' + thing[0].toUpperCase() + thing.slice(1))}</small></div>
      <button data-buy="${thing}" ${isFull || world.money < costOf(world, thing) ? 'disabled' : ''} aria-label="${t('buyFor', { name: t(thing), n: cost })}">${isFull ? t('noMore') : cost}</button></li>`;
  }).join('');
  drawIcons(find('shop-dialog'), 38);
}
find('shop-list').addEventListener('click', event => {
  const button = event.target.closest('button[data-buy]');
  if (!button) return;
  const { buy: thing } = button.dataset;
  remember();
  buy(game.world, thing).forEach(({ type }) => playSound(type));
  if (thing === 'sprinkler') { hand = 'sprinkler'; say(t('sprinklerNote')); }
  saveGame();
  fillShop();
  const same = find('shop-list').querySelector(`[data-buy="${thing}"]`);
  (same.disabled ? find('shop-dialog').querySelector('[data-close]') : same).focus({ preventScroll: true });
});

/* ---------- The keyboard ----------
   Arrows go over the field, Enter works, 1 to 8 pick, A looks after the animals, Z is Undo and N ends the day. */

function moveCursor(way) {
  if (sweep) return;                     // this is a finger on the field
  if (isFinger) return;
  const { wide, high } = game.world.rule, [right, down] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[way];
  act(() => {
    if (cursor === null) { cursor = Math.floor(high / 2) * wide + Math.floor(wide / 2); return; }
    const x = Math.max(0, Math.min(wide - 1, cursor % wide + right)), y = Math.max(0, Math.min(high - 1, Math.floor(cursor / wide) + down));
    cursor = y * wide + x;
  });
}
let isFinger = false;
window.addEventListener('pointerdown', () => { isFinger = true; }, true);
window.addEventListener('keydown', event => {
  isFinger = false;
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay()) return;
  const key = event.key.toLowerCase(), pick = find('seeds').children[key - 1];
  // After an arrow, Enter is for the field and no longer for the button that was tapped before
  if (key.startsWith('arrow')) document.activeElement?.blur();
  if (pick) act(() => { hand = pick.dataset.hand; say(handNote()); });
  if (key === 'enter' && cursor !== null && !event.target.closest('button')) act(() => workOn(cursor));
  if (key === 'a') act(careNow);
  if (key === 'z') act(undo);
  if (key === 'n') act(sleep);
}, true);

function onShow() {
  bits = [];
  past = [];
  night = 0;
  cursor = null;
  seedsKey = '';
  colours.clock = 0;
  hideBanner();
  letGo();
  pickHand();
  // After the page is shown: no waiting for a first touch
  setTimeout(() => act(() => {
    say(game.world.day || game.seconds > 2 ? morningNote(game.world) : t('startNote'));
    if (!game.world.day) showBanner(t(seasonOf(game.world, 0)));
  }));
}

startArcade();
