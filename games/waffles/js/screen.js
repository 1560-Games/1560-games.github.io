/*
  1560 Games Waffle Watch, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: turns taps and keys into building, and fills the bar with buttons below the board.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here. The drawing is in draw-screen.js.
*/

const SOUNDS = {
  water:    { tone: [900, 500], time: .05, volume: .012, shape: 'triangle' },
  drum:     { tone: [150, 60], time: .16, volume: .12, shape: 'triangle' },
  catapult: { tone: [180, 420], time: .14, volume: .03 },
  sling:    { tone: [520, 1400], time: .09, volume: .025 },
  splash:   { hiss: 500, time: .14, volume: .16 },
  scared:   { tone: [520, 1040], time: .09, volume: .03 },
  stolen:   { tone: [330, 110], time: .4, volume: .08 },
  build:    { tone: [220, 330], time: .1, volume: .06 },
  upgrade:  { tone: [330, 880], time: .25, volume: .06 },
  sell:     { tone: [440, 220], time: .15, volume: .05 },
  wave:     { tone: [294, 392], time: .35, volume: .06 },
  cleared:  { tone: [523, 784], time: .3, volume: .06 },
  won:      { tone: [523, 1568], time: .8, volume: .07 }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => ({ width: WIDE, height: HIGH });
const startText = () => (game.world.wave || game.world.towers.length ? 'pausedBuild' : 'buildFirst');
const waveText = ({ wave, waves }) => (waves ? t('waveOf', { n: wave, all: waves }) : t('wave', { n: wave }));
const statusTexts = () => [waveText(game.world), game.world.stock ? '' : game.world.coins, game.world.waffles];
const describeSaved = ({ mode, level, number, world }) => (MODES[mode].daily ? '' : (number ? t('marketsName', { n: number }) : t(level)) + ', ') + waveText(world);
function endTexts() {
  const { world, mode } = game, title = t('over_' + world.over);
  if (!hasEnd(mode)) return { title, big: t('points', { n: world.score }) };
  return world.over === 'won' ? { title, big: '★'.repeat(starsOf(world)).padEnd(3, '☆'), text: t('keptWaffles', { n: world.waffles }) }
    : { title, big: t('wavesHeld', { n: world.paid, all: world.waves }), text: t('tryAgain') };
}

/* ---------- What you have chosen ---------- */

const picked = { chosen: null, inHand: null };     // see drawMarket() in draw-screen.js
let effects = [];
let message = null, messageUntil = 0;              // a text that takes the place of the help for a moment

const chosenTower = () => picked.chosen && towerAt(game.world, picked.chosen.x, picked.chosen.y);

function tell(text, seconds = 2.5) {
  message = text;
  messageUntil = performance.now() + seconds * 1000;
}

// After a tap. While the game is paused nothing draws by itself, so we do it here.
function refresh() {
  drawAround();
  drawBar();
  drawBoard(pen, 0);
}

function onShow() {
  Object.assign(picked, { chosen: null, inHand: null });
  effects = [];
  message = null;
  buildShop();
}

const WHY = { full: 'noteNoBuild', busy: 'noteBusy', closed: 'noteClosed' };

function tapTile(x, y) {
  const { world } = game;
  // In the quiet before a wave nothing can go wrong, so the game does not have to stay paused
  if (isWaiting && isQuiet(world)) goOn();
  message = null;
  if (picked.inHand && !towerAt(world, x, y)) place(picked.inHand, x, y);
  else if (picked.chosen?.x === x && picked.chosen.y === y) picked.chosen = null;       // a second tap closes it
  else if (letterAt(world, x, y) === '.') Object.assign(picked, { chosen: { x, y }, inHand: null });
  else picked.chosen = null;
  refresh();

  function place(kind) {
    const why = whyNotHere(world, x, y);
    if (why) tell(t(WHY[why]));
    else if (build(kind, x, y) && !canPay(world, kind, 1)) picked.inHand = null;
  }
}

function build(kind, x, y) {
  const { world } = game;
  if (!canPay(world, kind, 1)) { tell(t(world.stock ? 'noteNoStock' : 'noteNoMoney')); return false; }
  const why = whyNotHere(world, x, y);
  if (why) { tell(t(WHY[why])); return false; }
  buildTower(world, kind, x, y);
  playSound('build');
  effects.push({ type: 'bits', x, y, age: 0, lasts: .35, size: .7, colour: '#ffffff' });
  changed();
  return true;
}

// A game counts as started once you have built something. saveGame() is in arcade-game.js.
function changed() {
  if (!game.seconds) game.seconds = .01;
  saveGame();
}

function tapShop(kind) {
  const { chosen, inHand } = picked;
  message = null;
  if (chosen) build(kind, chosen.x, chosen.y);
  else picked.inHand = inHand === kind ? null : kind;
  if (picked.inHand && !canPay(game.world, kind, 1)) {
    tell(t(game.world.stock ? 'noteNoStock' : 'noteNoMoney') + ' ' + t(`tower_${kind}_about`), 5);
    picked.inHand = null;
  }
  refresh();
}

function tapUpgrade() {
  const tower = chosenTower();
  if (!tower) return;
  message = null;
  if (upgradeTower(game.world, tower)) {
    playSound('upgrade');
    effects.push({ type: 'bits', x: tower.x, y: tower.y, age: 0, lasts: .5, size: 1, colour: '#ffd24a' });
    changed();
  } else if (tower.level < HIGHEST) tell(t(game.world.stock ? 'noteNoStock' : 'noteNoMoney'));
  refresh();
}

function tapSell() {
  const tower = chosenTower();
  if (!tower) return;
  removeTower(game.world, tower);
  playSound('sell');
  changed();
  refresh();
}

function tapAim() {
  const tower = chosenTower();
  if (!tower || TOWERS[tower.kind].around) return;
  tower.aim = AIMS[(AIMS.indexOf(tower.aim) + 1) % AIMS.length];
  changed();
  refresh();
}

function tapWave() {
  if (game.finished || isEnding) return;
  message = null;
  // While paused in the middle of a wave this is the button to go on
  if (isWaiting && !isQuiet(game.world)) goOn();
  else {
    goOn();
    for (const event of callWave(game.world)) react(event);
    changed();
  }
  refresh();
}

function tapSpeed() {
  changeSetting('speed', (settings.speed ?? 1) % 3 + 1);
  refresh();
}

canvas.addEventListener('click', event => {
  if (!canPlay()) return;
  const place = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - place.left) / place.width * COLUMNS_WIDE), y = Math.floor((event.clientY - place.top) / place.height * ROWS_HIGH);
  if (x >= 0 && y >= 0 && x < COLUMNS_WIDE && y < ROWS_HIGH) tapTile(x, y);
});
find('shop').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button && canPlay()) tapShop(button.dataset.kind);
});
find('upgrade-button').addEventListener('click', tapUpgrade);
find('sell-button').addEventListener('click', tapSell);
find('aim-button').addEventListener('click', tapAim);
find('wave-button').addEventListener('click', tapWave);
find('speed-button').addEventListener('click', tapSpeed);
find('pause-button').addEventListener('click', () => drawBar());

const KEYS = { u: tapUpgrade, s: tapSell, a: tapAim, n: tapWave, f: tapSpeed };
document.addEventListener('keydown', event => {
  if (view === 'home' || !canPlay() || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (Object.hasOwn(ARROW_KEYS, event.key)) {
    const [right, down] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[ARROW_KEYS[event.key]];
    const { x, y } = picked.chosen ?? { x: 4 - right, y: 5 - down };
    picked.chosen = { x: (x + right + COLUMNS_WIDE) % COLUMNS_WIDE, y: (y + down + ROWS_HIGH) % ROWS_HIGH };
    picked.inHand = null;
    refresh();
  } else if (game.world.choice[Number(key) - 1]) tapShop(game.world.choice[Number(key) - 1]);
  else if (Object.hasOwn(KEYS, key) && !event.repeat) KEYS[key]();
  else if (key === 'escape') { Object.assign(picked, { chosen: null, inHand: null }); refresh(); }
});

const onSwipe = () => {};          // everything here goes with taps
const onTap = () => {};

/* ---------- The bar below the board ---------- */

function buildShop() {
  find('shop').innerHTML = game.world.choice.map(kind => `<button data-kind="${kind}"><canvas></canvas><b>${t('tower_' + kind)}</b><small></small></button>`).join('');
  for (const button of find('shop').children) copyTo(button.querySelector('canvas'), towerSprite(button.dataset.kind, 1));
}

function copyTo(target, sprite) {
  target.width = sprite.width;
  target.height = sprite.height;
  target.getContext('2d').drawImage(sprite, 0, 0);
}

function setPart(id, selector, text) {
  const part = find(id).querySelector(selector);
  if (part.textContent !== String(text)) part.textContent = text;
}

function drawBar() {
  if (view === 'home') return;
  const { world } = game, tower = chosenTower();
  if (hasEnd(game.mode)) setText('mode-title', game.number ? t('marketsName', { n: game.number }) : t(game.level));
  find('shop').hidden = Boolean(tower);
  find('tower-bar').hidden = !tower;
  for (const button of find('shop').children) {
    const { kind } = button.dataset, small = button.querySelector('small'), text = String(world.stock ? '×' + world.stock[kind] : priceOf(kind, 1));
    if (small.textContent !== text) small.textContent = text;
    button.classList.toggle('poor', !canPay(world, kind, 1));
    button.setAttribute('aria-pressed', picked.inHand === kind);
  }
  if (tower) {
    const isHighest = tower.level >= HIGHEST;
    setPart('upgrade-button', 'b', t(isHighest ? 'highest' : 'upgrade'));
    setPart('upgrade-button', 'small', isHighest ? '' : world.stock ? `×${world.stock[tower.kind]}` : priceOf(tower.kind, tower.level + 1));
    find('upgrade-button').disabled = isHighest || !canPay(world, tower.kind, tower.level + 1);
    find('aim-button').disabled = Boolean(TOWERS[tower.kind].around);
    setPart('aim-button', 'small', TOWERS[tower.kind].around ? '-' : t('aim_' + tower.aim));
    setPart('sell-button', 'b', t(world.stock ? 'takeBack' : 'sell'));
    setPart('sell-button', 'small', world.stock ? '' : '+' + refundOf(tower));
  }
  const mustGoOn = isWaiting && !isQuiet(world), isLast = world.waves && world.wave >= world.waves;
  setPart('wave-button', 'b', mustGoOn ? t('goOn') : isLast ? t('allWaves') : t('callWaveButton', { n: world.wave + 1 }));
  find('wave-button').disabled = !mustGoOn && !canCallWave(world);
  find('next-wave').hidden = mustGoOn || Boolean(isLast);
  drawNextWave(world);
  setText('speed-button', (settings.speed ?? 1) + '×');
  find('speed-button').setAttribute('aria-label', t('speed', { n: settings.speed ?? 1 }));
  setText('note', noteText(tower));
}

// The animals of the next wave with how many there are, on the button
let shownWave = '';
function drawNextWave(world) {
  const name = `${world.seed} ${world.rows.join('')} ${world.wave}`;
  if (name === shownWave) return;
  shownWave = name;
  find('next-wave').replaceChildren(...waveOf(world, world.wave + 1).flatMap(({ kind, count }) => {
    const holder = document.createElement('canvas');
    copyTo(holder, animalSprite(kind, 0, true));
    return [holder, '×' + count];
  }));
}

const number = value => (Math.round(value * 10) / 10).toLocaleString(document.documentElement.lang);

// What is most useful to know now
function noteText(tower) {
  const { world } = game;
  if (message && performance.now() < messageUntil) return message;
  if (picked.inHand) return t(`tower_${picked.inHand}_about`);
  if (tower) {
    const isSyrup = tower.kind === 'syrup', power = isSyrup ? Math.round((1 - valueAt(tower, 'slow')) * 100) : number(valueAt(tower, 'scare'));
    return t(isSyrup ? 'syrupNumbers' : 'towerNumbers', { name: t('tower_' + tower.kind), level: tower.level, power, range: number(valueAt(tower, 'range')) });
  }
  if (picked.chosen) return t(letterAt(world, picked.chosen.x, picked.chosen.y) === '.' ? 'notePick' : 'noteNoBuild');
  if (!world.wave && !world.towers.length) return t('noteStart');
  const isLast = world.waves && world.wave >= world.waves;
  if (isLast) return '';
  // An animal that was not in any wave so far
  const known = new Set(Array.from({ length: world.wave }, (_, i) => waveOf(world, i + 1)).flat().map(({ kind }) => kind));
  const fresh = waveOf(world, world.wave + 1).find(({ kind }) => !known.has(kind));
  if (fresh) return `${t('newAnimal', { name: t('animal_' + fresh.kind) })} ${t(`animal_${fresh.kind}_about`)}`;
  if (canCallWave(world) && !isQuiet(world) && !world.stock && world.rule !== 'purse') return t('noteEarly', { n: earlyBonus(world) });
  return isQuiet(world) ? t('noteQuiet') : '';
}

/* ---------- The game itself ---------- */

function playStep(seconds) {
  const events = [];
  for (let i = 0; i < (settings.speed ?? 1) && !game.world.over; i++) events.push(...playWaffles(game.world, seconds));
  return events;
}

function onEvent({ type, x, y, coins, takes, kind, range, size, right, gift }) {
  const add = effect => effects.push({ x, y, age: 0, ...effect });
  if (type === 'scared') {
    add({ type: 'flee', kind, right, lasts: .7 });
    if (!game.world.stock && game.world.rule !== 'purse') add({ type: 'text', text: '+' + coins, colour: '#ffd24a', lasts: .7 });
  }
  if (type === 'stolen') add({ type: 'text', text: '-' + takes, colour: '#ff6a78', lasts: 1.2 });
  if (type === 'drum') add({ type: 'ring', size: range, colour: '#ffffff', lasts: .3 });
  if (type === 'syrup') add({ type: 'puddle', size: range, colour: INKS.a, lasts: .5, isLow: true });
  if (type === 'splash') { add({ type: 'bits', size, colour: INKS.V, lasts: .3 }); add({ type: 'bits', size: size * .6, colour: INKS.W, lasts: .25 }); }
  if (type === 'hit') add({ type: 'bits', size: .3, colour: kind === 'water' ? '#bfe8ff' : '#ffd9a0', lasts: .2 });
  if (type === 'cleared') tell(gift ? t('noteGift', { name: t('tower_' + gift) }) : coins ? t('noteCleared', { n: coins }) : t('noteQuiet'), 3);
  if (type === 'over') {
    find('end-score').classList.toggle('stars', hasEnd(game.mode) && game.world.over === 'won');
    find('next-button').hidden = !hasEnd(game.mode) || game.world.over !== 'won' || (game.number ? game.number === MODES[game.mode].numbered : !nextMarket());
    Object.assign(picked, { chosen: null, inHand: null });
  }
}

const nextMarket = () => Object.keys(MARKETS)[Object.keys(MARKETS).indexOf(game.level) + 1];
find('next-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (game.number) newGame(game.mode, game.level, game.number + 1); else newGame('journey', nextMarket());
});

let sinceBar = 0;
function drawBoard(pen, time) {
  for (const effect of effects) effect.age += time;
  effects = effects.filter(({ age, lasts }) => age < lasts);
  drawMarket(pen, game.world, picked, effects);
  // The bar changes less often than the board
  sinceBar += time;
  if (time && sinceBar < .1) return;
  sinceBar = 0;
  drawBar();
}

/* ---------- The start screen and the rules ---------- */

// The picture on the start screen: a market in the middle of a wave, the same every time
function drawPicture() {
  const world = makeWaffleWorld({ ...MARKETS.bread, rows: ['.T.#.....', '...#..T..', '...####..', 'T.....#..', '.S#####E.', '..T....T.', ...Array(6).fill('.........')], coins: 9999, towers: Object.keys(TOWERS), look: 'village' });
  for (const [kind, x, y, level] of [['water', 2, 1, 1], ['catapult', 4, 1, 2], ['syrup', 5, 3, 1], ['sling', 7, 2, 3], ['drum', 3, 3, 1]]) Object.assign(buildTower(world, kind, x, y), { level });
  const place = (kind, x, y, more) => world.animals.push({ id: 5, kind, x, y, courage: 1, most: 1, speed: 1, slow: 0, right: true, ...more });
  place('goose', 1.7, 4);
  place('goat', 3, 4);
  place('mouse', 4.4, 4);
  place('hen', 5.6, 4, { slow: 1, slowed: 1 });
  place('gull', 5.4, 1.1, { flies: true });
  const target = find('picture').getContext('2d');
  drawMarket({ drawImage: () => target.drawImage(sheet, 0, -4) }, world, picked, []);
}

// Who is who, in the rules
function fillLists() {
  const line = (sprite, name, about) => {
    const item = document.createElement('li'), holder = document.createElement('canvas'), text = document.createElement('span'), title = document.createElement('b');
    copyTo(holder, sprite);
    holder.style.width = sprite.width * 2 + 'px';
    title.textContent = name + ' ';
    text.append(title, about);
    item.append(holder, text);
    return item;
  };
  find('tower-list').replaceChildren(...game.world.choice.map(kind => line(towerSprite(kind, 1), t('tower_' + kind), t(`tower_${kind}_about`))));
  find('animal-list').replaceChildren(...game.world.kinds.map(kind => line(animalSprite(kind, 0, true), t('animal_' + kind), t(`animal_${kind}_about`))));
}
find('menu-button').addEventListener('click', fillLists);

drawPicture();
startArcade();
