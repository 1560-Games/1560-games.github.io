/*
  1560 Games Belfries and Bastions, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: turns fingers and keys into roads, and fills the words around the board.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here. The drawing is in draw-screen.js.
*/

const SOUNDS = {
  road:  { tone: [220, 330], time: .09, volume: .05, shape: 'triangle' },
  cut:   { hiss: 1800, time: .09, volume: .12 },
  no:    { tone: [160, 120], time: .12, volume: .05 },
  mine:  { tone: [392, 784], time: .25, volume: .06, shape: 'triangle' },
  gone:  { tone: [330, 130], time: .3, volume: .06 },
  storm: { hiss: 300, time: 1.2, volume: .12 },
  arrow: { hiss: 3200, time: .05, volume: .05 },
  won:   { tone: [523, 1568], time: .8, volume: .07, shape: 'triangle' },
  lost:  { tone: [300, 80], time: .8, volume: .07 }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => ({ width: WIDE, height: HIGH + SKY });
const isTogether = () => game.mode === 'together';
const startText = () => (game.seconds ? 'tapToGoOn' : isTogether() ? 'tipTogether' : 'dragToStart');
const ownTowers = world => world.towers.filter(({ owner }) => owner === 0).length;
const towersText = world => `${ownTowers(world)}/${world.towers.length}`;
function statusTexts() {
  const best = game.mode === 'journey' ? parOf(numberOf(game.level)) : bestScore(game.mode, game.level);
  const right = !best ? '' : game.mode === 'journey' ? '★★★ ' + formatTime(best) : t('best', { n: formatTime(best) });
  return [formatTime(Math.floor(game.seconds)), isTogether() ? '' : towersText(game.world), right];
}
const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + t('towersOwned', { n: ownTowers(world), all: world.towers.length });
function endTexts() {
  const { world, mode, seconds } = game, time = formatTime(Math.round(seconds));
  if (mode === 'together') return { title: t(world.over === 0 ? 'blueWon' : 'redWon'), big: time, text: '' };
  if (world.over !== 0) return { title: t('youLost'), big: time, text: t('tryAgain') };
  if (mode !== 'journey') return { title: t('youWon'), big: time };
  const stars = starsOf(game), par = parOf(numberOf(game.level));
  return {
    title: t('youWon'), big: '★'.repeat(stars).padEnd(3, '☆'),
    text: t('wonIn', { time }) + (stars < 3 ? ' ' + t('moreStars', { time: formatTime(stars === 2 ? par : par * 2) }) : '')
  };
}

/* ---------- Fingers ----------
   From a tower of yours to another tower: a road. Anywhere else: a cut through your own roads.
   A tap on a tower chooses it, and a tap on another one then makes or cuts the road. Two people on one phone
   play at the same time, so there a finger belongs to whoever owns the tower where it starts, and taps do nothing. */

const picked = { drags: [], chosen: null, cursor: null };        // see drawPicked() in draw-screen.js
const TOUCH = 10;                  // how close to a tower you have to be
let message = null, messageUntil = 0;                            // a text that takes the place of the help for a moment

const isPerson = player => game.world.players[player]?.brain === null;
const isOwn = i => isPerson(game.world.towers[i].owner);

function placeOf(event) {
  const place = canvas.getBoundingClientRect();
  return { x: (event.clientX - place.left) / place.width * WIDE, y: (event.clientY - place.top) / place.height * (HIGH + SKY) - SKY };
}

function towerNear(point) {
  let found = null, closest = TOUCH;
  game.world.towers.forEach((tower, i) => {
    const far = between(tower, point);
    if (far < closest) { closest = far; found = i; }
  });
  return found;
}

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !canPlay()) return;
  goOn();
  const point = placeOf(event), near = towerNear(point), from = near !== null && isOwn(near) ? near : null;
  picked.drags.push({ pointer: event.pointerId, start: point, from, over: null, ...point, trail: [point], isTap: true });
  picked.cursor = null;
});

window.addEventListener('pointermove', event => {
  const drag = picked.drags.find(({ pointer }) => pointer === event.pointerId);
  if (!drag || !canPlay()) return;
  const point = placeOf(event), last = drag.trail.at(-1);
  if (between(point, drag.start) > 4) drag.isTap = false;
  Object.assign(drag, point);
  if (drag.from !== null) {
    if (!isOwn(drag.from)) return drop(drag);                    // lost it in the meantime
    const over = towerNear(point);
    drag.over = over === drag.from ? null : over;
  } else {
    if (between(point, last) < 1) return;
    cutAcross(last, point, drag.start);
    drag.trail = [...drag.trail.slice(-12), point];
  }
});

window.addEventListener('pointerup', event => {
  const drag = picked.drags.find(({ pointer }) => pointer === event.pointerId);
  if (!drag) return;
  drop(drag);
  if (!canPlay()) return;
  if (drag.isTap) { if (!isTogether()) tapTower(towerNear(drag.start)); }
  else if (drag.from !== null && drag.over !== null && isOwn(drag.from)) { picked.chosen = null; connect(drag.from, drag.over); }
});
window.addEventListener('pointercancel', event => { picked.drags = picked.drags.filter(({ pointer }) => pointer !== event.pointerId); });

const drop = drag => { picked.drags = picked.drags.filter(each => each !== drag); };

function connect(from, to) {
  const why = whyNoRoad(game.world, from, to);
  if (why === 'same') return;
  if (why) { tell(t('no_' + why)); return playSound('no'); }
  makeRoad(game.world, from, to);
  playSound('road');
}

function cut(from, to) {
  cutRoad(game.world, from, to);
  playSound('cut');
}

// Two people: you only cut roads of the colour whose half you started in
function cutAcross(a, b, start) {
  const { world } = game, player = isTogether() && start.y < HIGH / 2 ? 1 : 0;
  for (const { from, to } of [...world.roads]) {
    if (world.towers[from].owner === player && crosses(a, b, world.towers[from], world.towers[to])) cut(from, to);
  }
}

function tapTower(i) {
  const { chosen } = picked;
  if (chosen !== null && !isOwn(chosen)) picked.chosen = null;
  if (i === null || i === picked.chosen) picked.chosen = null;
  else if (picked.chosen !== null) {
    if (findRoad(game.world, chosen, i)) cut(chosen, i); else connect(chosen, i);
    picked.chosen = null;
  } else if (isOwn(i)) picked.chosen = i;
  else tell(t('kind_' + game.world.towers[i].kind));
}

/* ---------- Keys: arrows go from tower to tower, Enter is a tap ---------- */

document.addEventListener('keydown', event => {
  if (view === 'home' || !canPlay() || isTogether() || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target.closest('button') && event.key === 'Enter') return;
  if (Object.hasOwn(ARROW_KEYS, event.key)) {
    const [right, down] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[ARROW_KEYS[event.key]];
    const { towers } = game.world, here = towers[picked.cursor ?? towers.findIndex(({ owner }) => owner === 0)];
    let best = towers.indexOf(here), least = Infinity;
    if (picked.cursor !== null) {
      towers.forEach((tower, i) => {
        const forward = (tower.x - here.x) * right + (tower.y - here.y) * down, aside = Math.abs((tower.x - here.x) * down) + Math.abs((tower.y - here.y) * right);
        if (forward > 1 && forward + aside * 2 < least) { least = forward + aside * 2; best = i; }
      });
    }
    picked.cursor = best;
    goOn();
  } else if (event.key === 'Enter' && picked.cursor !== null) tapTower(picked.cursor);
  else if (event.key === 'Escape') Object.assign(picked, { chosen: null, cursor: null });
});

const onSwipe = () => {};          // fingers and keys are handled above
const onTap = () => {};

/* ---------- The game itself ---------- */

let clock = 0, flashes = [];

function onShow() {
  Object.assign(picked, { drags: [], chosen: null, cursor: null });
  flashes = [];
  message = null;
}

const playStep = seconds => playBelfries(game.world, seconds);

function onEvent({ type, x, y, owner, before }) {
  if (type === 'taken') {
    flashes.push({ x, y, owner, age: 0 });
    playSound(isPerson(owner) ? 'mine' : isPerson(before) ? 'gone' : '');
  }
  if (type !== 'over') return;
  onShow();
  const isBattle = game.mode === 'journey';
  find('end-score').classList.toggle('stars', isBattle && game.world.over === 0);
  find('next-button').hidden = !isBattle || game.world.over !== 0 || numberOf(game.level) === BATTLES;
}

find('next-button').addEventListener('click', () => {
  find('end-dialog').close();
  newGame('journey', 'battle' + (numberOf(game.level) + 1));
});

function drawBoard(pen, time) {
  clock += time;
  if (picked.chosen !== null && !isOwn(picked.chosen)) picked.chosen = null;
  drawMap(pen, game.world, picked, clock);
  for (const flash of flashes) {                                 // a ring around a tower that changes colour
    flash.age += time;
    pen.globalAlpha = Math.max(0, 1 - flash.age / .6);
    pen.strokeStyle = teamOf(flash.owner).dark;
    pen.lineWidth = 1.2;
    pen.beginPath();
    pen.arc(flash.x, flash.y + SKY, 7 + (isCalm.matches ? 0 : flash.age * 14), 0, Math.PI * 2);
    pen.stroke();
  }
  pen.globalAlpha = 1;
  flashes = flashes.filter(({ age }) => age < .6);
  drawAroundMore();
}

/* ---------- Below the board: who has how many soldiers, and a line of help ---------- */

function tell(text, seconds = 3) {
  message = text;
  messageUntil = performance.now() + seconds * 1000;
}

function drawAroundMore() {
  const { world } = game;
  if (game.mode === 'journey') setText('mode-title', t(game.level));
  const share = find('share');
  share.hidden = world.rule === 'hidden';
  while (share.children.length < world.players.length) share.append(document.createElement('i'));
  while (share.children.length > world.players.length) share.lastChild.remove();
  world.players.forEach((_, i) => {
    const soldiers = world.towers.reduce((sum, { owner, count }) => sum + (owner === i ? count + 1 : 0), 0), part = share.children[i];
    if (part.style.flexGrow !== String(soldiers)) Object.assign(part.style, { flexGrow: soldiers, background: TEAMS[i].main });
  });
  setText('note', noteText());
}

function noteText() {
  const { world, mode, level } = game;
  if (message && performance.now() < messageUntil) return message;
  if (picked.chosen !== null) return t('noteChosen');
  if (stormOf(world) > 1) return t('noteStorm', { n: stormOf(world) });
  if (mode === 'journey') {
    const n = numberOf(level), tips = { 1: 'tipRoad', 2: 'tipCut', 3: 'tipPond', 4: 'kind_mill', 5: 'tipGrow', 6: 'tipHelp', 7: 'kind_smithy', 11: 'kind_bowmen' };
    if (tips[n]) return t(tips[n]);
  }
  if (world.rule !== 'plain') return t('about' + { apart: 'Apart', single: 'Single', hidden: 'Hidden' }[world.rule]);
  return t(isTogether() ? 'tipTogether' : 'tipRoad');
}

/* ---------- The start screen and the list of battles ---------- */

// The picture on the start screen: a battle that is going on, the same every time
function drawPicture() {
  const target = find('picture').getContext('2d'), world = makeBelfryWorld({
    towers: [{ x: 14, y: 40, owner: 0, count: 32 }, { x: 40, y: 66, owner: 0, count: 14, kind: 'mill' }, { x: 50, y: 30, owner: 0, count: 11, kind: 'smithy' },
      { x: 72, y: 58, count: 8, kind: 'bowmen' }, { x: 87, y: 32, owner: 1, count: 24 }],
    ponds: [{ x: 34, y: 48, size: 5 }], brains: [null, 'easy'], seed: 8
  });
  for (const [from, to] of [[0, 2], [0, 1], [1, 3], [2, 4], [4, 2], [4, 3]]) {
    const length = between(world.towers[from], world.towers[to]);
    world.roads.push({ from, to, clock: 0, age: 9 });
    for (let way = 9; way < length * (to === 4 || from === 4 && to === 2 ? .48 : .85); way += 6) world.walkers.push({ from, to, owner: world.towers[from].owner, power: from === 2 ? 2 : 1, way });
  }
  target.setTransform(4, 0, 0, 4, 0, -20 * 4);
  colours.font = 'system-ui, sans-serif';
  const saved = game;
  game = { mode: 'classic', world };                             // drawTower() asks which way to play it is
  drawMap(target, world, picked, .3);
  game = saved;
  drawOwl(target);
}

// The owl of the logo looks out over the battle, with its mirror
async function drawOwl(target) {
  const picture = new Image();
  picture.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="288" height="288" viewBox="12 4 256 256" color="#43307a">${owl()}</svg>`);
  await picture.decode();
  target.drawImage(picture, 79, 49, 20, 20);
}

// The sixty battles are small squares with a number and stars. This changes the list that askLevel() in
// arcade-screen.js makes, and scrolls to the first battle you have not won.
new MutationObserver(() => {
  const list = find('level-list'), buttons = [...list.querySelectorAll('[data-level^="battle"]')];
  list.classList.toggle('battles', buttons.length > 0);
  for (const button of buttons) {
    button.setAttribute('aria-label', button.textContent);
    button.querySelector('b').textContent = numberOf(button.dataset.level);
  }
  requestAnimationFrame(() => buttons.find(({ dataset }) => !bestStars(dataset.level))?.scrollIntoView({ block: 'center' }));
}).observe(find('level-list'), { childList: true });

// The rules show what each kind of tower looks like
function fillKinds() {
  find('kind-list').replaceChildren(...Object.keys(KINDS).map(kind => {
    const item = document.createElement('li'), holder = document.createElement('canvas'), text = document.createElement('span');
    holder.width = 132; holder.height = 168;
    const pen = holder.getContext('2d');
    pen.setTransform(6, 0, 0, 6, 0, 0);
    drawTower(pen, null, { x: 11, y: 20, kind, owner: 0, count: 8 }, 0, .3);
    text.textContent = t('kind_' + kind);
    item.append(holder, text);
    return item;
  }));
}
find('menu-button').addEventListener('click', fillKinds);

drawPicture();
startArcade();
