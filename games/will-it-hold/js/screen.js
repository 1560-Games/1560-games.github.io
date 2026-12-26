/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the place and the bridge, and lets you build.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  build:  { tone: [520, 700], time: .06, volume: .06, shape: 'triangle' },
  erase:  { tone: [420, 260], time: .07, volume: .05, shape: 'triangle' },
  no:     { tone: [200, 160], time: .12, volume: .06, shape: 'triangle' },
  start:  { tone: [90, 150], time: .5, volume: .12, shape: 'triangle' },
  crack:  { hiss: 1800, time: .25, volume: .5 },
  splash: { hiss: 700, time: .6, volume: .45 },
  held:   { tone: [523, 1046], time: .45, volume: .08, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

// Everything is drawn in dots of 2 metres. There is always room for the vehicle above and for some water below.
const ABOVE = 2.6, BELOW = 1.35;
const sideOf = site => besideOf(site) + .75;
function boardSize() {
  const site = siteOf(game.world);
  return { width: site.span + 2 * sideOf(site), height: Math.max(site.up + .7, ABOVE) + site.down + BELOW };
}
const roadHeight = site => Math.max(site.up + .7, ABOVE);        // how far the road lies below the top of the board

const startText = () => (game.seconds ? 'tapToGoOn' : 'dragToBuild');
const isCounting = kind => game.world.counts === kind;
const metresText = metres => t('metres', { n: metres.toLocaleString(language, { maximumFractionDigits: 1 }) });
const percentText = use => Math.round(use * 100) + '%';
const placeText = world => t('placeOf', { n: world.number + 1, all: sitesIn(world) });

function statusTexts() {
  const { world } = game, { budget, vehicle } = siteOf(world);
  const middle = isCounting('bars') ? t('bars', { n: world.bars.length }) : euros(costNow(world));
  const right = isCounting('bars') ? t('goal', { n: goalOf(world) }) : budget || world.counts ? t('budget', { n: euros(budget ?? goalOf(world)) }) : '';
  return [sitesIn(world) > 1 ? placeText(world) : `${t(vehicle)} ${VEHICLES[vehicle].tonnes.toLocaleString(language)} t`, middle, right];
}

const describeSaved = ({ mode, level, world }) => (MODES[mode].daily ? t('bars', { n: world.bars.length }) : t(level) + (sitesIn(world) > 1 ? ', ' + placeText(world) : ''));

function endTexts() {
  const { done, goals, counts, helped } = game.world, score = detailsOf(game).score ?? totalOf(done), result = helped ? t('lookedEnd') : describeResult();
  if (!counts) return { title: t('bridgeDone'), big: '✓', text: '' };
  if (counts === 'tonnes') return { title: t('bridgeDone'), big: t('tonnes', { n: score }), text: result };
  return { title: t(done.length > 1 ? 'allDone' : 'bridgeDone'), big: (counts === 'part' && helped ? euros(score) : scoreText(game.mode, score)) + (counts === 'bars' ? ' ' + t('barsWord') : ''), text: `${t('goalsReached', { n: goals, all: done.length })} ${result}` };
}

const onSwipe = () => {};          // fingers and keys are handled below
const onTap = () => {};

/* ---------- The buttons ---------- */

let tool = 'timber';               // a name from MATERIALS, or 'erase'
let showsExample = false;

const isBuilding = () => canPlay() && game.world.phase === 'build';
const doNow = events => events.forEach(react);

function pickTool(name) {
  tool = name;
  start = null;
  drawTools();
}

function drawTools() {
  const { world } = game, isOn = world.phase === 'build';
  for (const button of find('materials').children) {
    const name = button.dataset.tool;
    button.setAttribute('aria-pressed', name === tool);
    button.disabled = !isOn || Boolean(name !== 'erase' && !allowedAt(siteOf(world), world.only).includes(name));
  }
  find('undo-button').disabled = !isOn || !world.history.length;
  find('example-button').disabled = !isOn;
  find('example-button').setAttribute('aria-pressed', showsExample);
  find('test-button').disabled = !isOn;
  for (const price of document.querySelectorAll('[data-price]')) price.textContent = t('perMetre', { n: euros(MATERIALS[price.dataset.price].price) });
}

function press(action) {
  if (!canPlay()) return;
  goOn();
  action();
  drawTools();
}
find('materials').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) press(() => pickTool(button.dataset.tool));
});
find('undo-button').addEventListener('click', () => press(() => doNow(undo(game.world))));

// The solution: behind your own bridge, or built for you. The second tap hides it again.
const solutionBox = find('solution-dialog');
find('example-button').addEventListener('click', () => press(() => {
  if (showsExample) { showsExample = false; return; }
  find('solution-warning').hidden = !game.world.counts || Boolean(game.world.looked);
  solutionBox.showModal();
}));
function openSolution(action) {
  const { world } = game, { bars, cost, tonnes } = exampleOf(world);
  solutionBox.close();
  action(world);
  if (MODES[game.mode].daily) save(LOOKED_KEY, game.date);
  showBanner(t('exampleShown'), [isCounting('bars') ? t('bars', { n: bars.length }) : euros(cost), ...(tonnes ? [t('tonnes', { n: tonnes })] : [])].join('  \u00B7  '));
  saveGame();
  goOn();
  drawTools();
}
find('solution-show').addEventListener('click', () => openSolution(world => { lookAtExample(world); showsExample = true; }));
find('solution-build').addEventListener('click', () => openSolution(world => { showsExample = false; doNow(buildExample(world)); }));
find('test-button').addEventListener('click', () => press(testNow));

function testNow() {
  start = null;
  if (isTooDear(game.world)) { showBanner(t('tooDear'), t('budget', { n: euros(siteOf(game.world).budget) })); return; }
  hideBanner();
  doNow(startRide(game.world));
}

/* ---------- Building with a finger ----------
   Drag from one dot to another. Or tap one dot and then the other. With the eraser: tap a bar, or drag over several. */

let start = null;                  // where the new bar begins: { x, y }
let end = null;                    // where it would end now
let finger = null;                 // { pointer, hasMoved, isSecond }
let cursor = null;                 // for the keyboard

function placeOf(event) {
  const box = canvas.getBoundingClientRect(), { width, height } = boardSize(), site = siteOf(game.world);
  return { x: (event.clientX - box.left) / box.width * width - sideOf(site), y: (event.clientY - box.top) / box.height * height - roadHeight(site) };
}

// The closest dot where you may build
function dotNear({ x, y }) {
  const site = siteOf(game.world);
  let best = null, closest = 1.1;
  for (let i = Math.floor(x) - 1; i <= x + 2; i++) for (let j = Math.floor(y) - 1; j <= y + 2; j++) {
    const far = Math.hypot(i - x, j - y);
    if (far < closest && isBuildable(site, i, j)) { closest = far; best = { x: i, y: j }; }
  }
  return best;
}
function barNear({ x, y }) {
  let best = -1, closest = .45;
  game.world.bars.forEach((piece, i) => {
    const part = Math.max(0, Math.min(1, ((x - piece.x1) * (piece.x2 - piece.x1) + (y - piece.y1) * (piece.y2 - piece.y1)) / ((piece.x2 - piece.x1) ** 2 + (piece.y2 - piece.y1) ** 2)));
    const far = Math.hypot(piece.x1 + part * (piece.x2 - piece.x1) - x, piece.y1 + part * (piece.y2 - piece.y1) - y);
    if (far < closest) { closest = far; best = i; }
  });
  return best;
}

function eraseAt(place) {
  const found = barNear(place);
  if (found >= 0) { doNow(removeBar(game.world, found)); drawTools(); }
}

const isDot = (one, two) => one && two && one.x === two.x && one.y === two.y;
const newBar = () => ({ x1: start.x, y1: start.y, x2: end.x, y2: end.y, kind: tool });

find('stage').addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || !canPlay()) return;
  const wasWaiting = isWaiting;
  goOn();
  if (!isBuilding()) return;
  cursor = null;
  const place = placeOf(event), dot = dotNear(place);
  finger = { pointer: event.pointerId, isSecond: Boolean(start), place };
  if (tool === 'erase') { if (!wasWaiting) eraseAt(place); return; }
  if (!start) start = dot;
  end = dot;
});
window.addEventListener('pointermove', event => {
  if (finger?.pointer !== event.pointerId || !isBuilding()) return;
  const place = finger.place = placeOf(event);
  if (tool === 'erase') return eraseAt(place);
  if (start) end = dotNear(place) ?? end;
});
window.addEventListener('pointerup', event => {
  if (finger?.pointer !== event.pointerId) return;
  const { isSecond } = finger;
  finger = null;
  if (!isBuilding() || tool === 'erase' || !start) return;
  if (isDot(start, end) || !end) { if (isSecond) start = null; }       // the first tap: wait for the second one
  else finishBar();
  end = null;
});
function letGo() { finger = start = end = null; }
window.addEventListener('pointercancel', letGo);
window.addEventListener('blur', letGo);

function finishBar() {
  doNow(addBar(game.world, newBar()));
  start = null;
  drawTools();
}

// With the keyboard: arrows move a ring from dot to dot, Enter begins and ends a bar, 1 to 4 pick, Backspace is Undo, T is Test
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay()) return;
  const site = siteOf(game.world), choice = ['timber', 'steel', 'cable', 'erase'][event.key - 1];
  if (choice && !find('materials').querySelector(`[data-tool="${choice}"]`).disabled) press(() => pickTool(choice));
  if (event.key === 'Backspace') press(() => doNow(undo(game.world)));
  if (event.key === 't') press(testNow);
  if (Object.hasOwn(ARROW_KEYS, event.key) && game.world.phase === 'build') {
    goOn();
    const [right, down] = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key];
    if (!cursor) cursor = { x: 0, y: 0 };
    // Over places where you cannot build, to the next one where you can
    for (let i = 1; i <= site.span + 4; i++) {
      const next = { x: cursor.x + right * i, y: cursor.y + down * i };
      if (isBuildable(site, next.x, next.y)) { cursor = next; break; }
    }
    if (start) end = cursor;
  }
  if (event.key === 'Enter' && cursor && isBuilding() && !event.target.closest('button')) {
    if (tool === 'erase') eraseAt(cursor);
    else if (!start) { start = cursor; end = null; }
    else if (isDot(start, cursor)) start = null;
    else { end = cursor; finishBar(); end = null; }
  }
});

/* ---------- Playing ---------- */

const playStep = seconds => playBridge(game.world, seconds);

let drops = [];                    // water that splashes up

function onShow() {
  drops = [];
  letGo();
  cursor = null;
  showsExample = false;
  hideBanner();
  dropMisfits(game.world);
  if (game.world.phase !== 'build') backToBuilding(game.world);
  arrive();
}

// At a new place: pick a material that is for sale here, and say what will drive over the bridge
function arrive() {
  const { world } = game, site = siteOf(world);
  tool = ['timber', 'steel', 'cable'].find(name => allowedAt(site, world.only).includes(name));
  showBanner(vehicleText(world), site.without ? t('noMaterial', { name: t(site.without) }) : sitesIn(world) > 1 ? placeText(world) : '');
  banner.age = .2;                 // the game still waits, so it would stay pale
  drawTools();
}

function onEvent({ type, reason, x, y }) {
  const { world } = game;
  if (type === 'no' && reason !== 'noLength') showBanner(t(reason));
  if (type === 'splash' && !isCalm.matches) for (let i = 0; i < 40; i++) drops.push({ x: x + Math.random() * 1.6 - .8, y, right: Math.random() * 3 - 1.5, down: -1.5 - Math.random() * 3, age: 0 });
  if (type === 'held' || type === 'fell') { drawBoard(pen, 0); showResult(); }
  if (type === 'next') { showsExample = false; arrive(); fitBoard(); saveGame(); }
  if (type === 'build' || type === 'erase') saveGame();
}
const vehicleText = world => { const { vehicle } = siteOf(world); return t('vehicleOf', { name: t(vehicle), n: VEHICLES[vehicle].tonnes.toLocaleString(language) }); };

/* ---------- The pop-up after a ride ---------- */

const resultBox = find('result-dialog');

function showResult() {
  if (resultBox.open) return;
  const { world } = game, { result } = world, { held, loose, kind, isPushed, use, sag, tonnes } = result, goal = goalOf(world);
  find('result-title').textContent = t(held ? 'itHolds' : 'itBroke');
  find('result-big').textContent = !held ? '' : isCounting('tonnes') ? t('tonnes', { n: tonnes }) : isCounting('bars') ? t('bars', { n: world.bars.length }) : euros(costNow(world));
  const lines = [];
  if (held) {
    if (isCounting('bars')) lines.push(t(scoreNow(world) < goal ? 'underGoal' : scoreNow(world) === goal ? 'onGoal' : 'overGoal', { n: goal }));
    else if (isCounting('tonnes')) lines.push(t('ourTonnes', { n: exampleOf(world).tonnes }));
    else if (world.counts) lines.push(t(scoreNow(world) <= goal && !world.looked ? 'inBudget' : 'overBudget', { n: euros(goal) }), ...(!world.looked && scoreNow(world) < exampleOf(world).cost ? [t('cheaperThanOurs', { n: euros(exampleOf(world).cost) })] : []));
    if (world.counts && world.looked) lines.push(t('lookedText'));
    if (kind) lines.push(t(isCounting('tonnes') ? 'weakest' : 'busiest', { name: t(kind), percent: percentText(use), way: t(isPushed ? 'pushed' : 'pulled') }));
    lines.push(t('sagText', { n: Math.round(sag * 1000) }));
  } else if (loose) lines.push(t('whyLoose'));
  else lines.push(t(kind === 'road' ? 'whyRoad' : isPushed ? 'whyPushed' : 'whyPulled', { name: t(kind) }), t('whyTip'));
  find('result-text').textContent = lines.join(' ');
  find('next-button').hidden = !held;
  find('next-button').textContent = t(world.number + 1 < sitesIn(world) ? 'nextPlace' : 'finish');
  find('improve-button').textContent = t(held ? 'improve' : 'buildOn');
  find('improve-button').className = held ? 'plain-button' : 'main-button';
  resultBox.showModal();
}
find('next-button').addEventListener('click', () => {
  const events = acceptBridge(game.world);
  resultBox.close();
  doNow(events);
  drawTools();
});
find('improve-button').addEventListener('click', () => resultBox.close());
// Also after the Back button of the phone
resultBox.addEventListener('close', () => {
  if (view === 'home' || game.world.over) return;
  if (game.world.phase !== 'build') backToBuilding(game.world);
  drawTools();
  goOn();
});

/* ---------- Drawing ---------- */

const LOOKS = {
  light: { sky: ['#a9dcf5', '#eef9ff'], rock: '#8d7a6b', edge: '#6d5c50', grass: '#69b15c', water: '#3f97cf', wave: '#8fcdee', dot: 'rgb(36 26 54 / .45)', keep: 'rgb(214 48 86 / .16)', text: '#241a36' },
  dark:  { sky: ['#171a3c', '#343a70'], rock: '#4a4050', edge: '#332b3a', grass: '#2f6b40', water: '#1f567f', wave: '#4c8db8', dot: 'rgb(255 255 255 / .5)', keep: 'rgb(255 120 150 / .2)', text: '#ffffff' }
};
// The land around a new place, see SCENE_NAMES in sites.js. In the dark all of it gets darker.
const SCENES = {
  meadow:  { sky: ['#a9dcf5', '#eef9ff'], rock: '#8d7a6b', edge: '#6d5c50', grass: '#69b15c', water: '#3f97cf' },
  canyon:  { sky: ['#ffdcae', '#fff4e0'], rock: '#b5643c', edge: '#8a4526', grass: '#d9a066', water: '#3fa79c' },
  winter:  { sky: ['#c4d9ea', '#f3f8fc'], rock: '#8793a3', edge: '#66717f', grass: '#f4f8fc', water: '#6ba3c4' },
  city:    { sky: ['#b7d3ea', '#f4f7fa'], rock: '#9aa0a8', edge: '#757b84', grass: '#c2c7cf', water: '#4c86ad' },
  evening: { sky: ['#8f74bd', '#ffc6a0'], rock: '#7a6278', edge: '#5b475a', grass: '#5a9a66', water: '#5570a8' }
};
const DARK = '#241a36';
const BARS = { timber: ['#c98a45', .2], steel: ['#7f8db0', .17], cable: ['#2d2740', .075] };
const PULLED = '#2f7fe8', PUSHED = '#e8472f';
const LARGER = 12;                 // the road goes down a few centimetres. We draw that twelve times as much, or you would not see it.

const line = (pen, look, width, ...places) => {
  pen.strokeStyle = look;
  pen.lineWidth = width;
  pen.beginPath();
  places.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.stroke();
};

function drawBoard(pen, time) {
  const { world } = game, site = siteOf(world), { width, height } = boardSize(), look = { ...LOOKS[colours.isDark ? 'dark' : 'light'], ...SCENES[site.scene] };
  drawWorld(pen, time, world, site, look, width, height);
  if (world.phase === 'ride' || world.phase === 'fall') drawKey(pen, width);
  if (world.phase === 'build') {
    const glass = drawGlass(pen, world, site, look, width, height);
    drawPrice(pen, world, width, glass);
  }
  drawBanner(pen, time, width, height, .22);
}

/* A finger hides the dots under it, and in a wide place they are close together. So while you build, a round window
   in the top corner shows that spot larger. Gives where it is, so the price can go beside it, or null. */
const GLASS = 54, GLASS_DOTS = 46;           // pixels: the radius, and how far apart the dots are in it
function drawGlass(pen, world, site, look, width, height) {
  const unit = canvas.clientWidth / width;
  if (!finger?.place || !unit || unit > GLASS_DOTS * .75) return null;
  const radius = GLASS / unit, scale = GLASS_DOTS / unit, fingerX = finger.place.x + sideOf(site), fingerY = finger.place.y + roadHeight(site);
  const isRight = fingerX < width / 2, x = isRight ? width - radius - .15 : radius + .15, y = radius + .15;
  pen.save();
  pen.beginPath(); pen.arc(x, y, radius, 0, 2 * Math.PI); pen.clip();
  pen.translate(x, y); pen.scale(scale, scale); pen.translate(-fingerX, -fingerY);
  drawWorld(pen, 0, world, site, look, width, height);
  pen.restore();
  pen.strokeStyle = '#ffffff'; pen.lineWidth = 3 / unit; pen.beginPath(); pen.arc(x, y, radius, 0, 2 * Math.PI); pen.stroke();
  return { isRight, wide: radius * 2 + .3 };
}

function drawWorld(pen, time, world, site, look, width, height) {
  const side = sideOf(site), top = roadHeight(site);
  pen.save();
  pen.translate(side, top);
  pen.lineCap = pen.lineJoin = 'round';
  drawPlace(pen, site, look, side, top, height - top);
  if (world.phase === 'build') drawDots(pen, world, site, look);
  if (showsExample && world.phase === 'build') drawExample(pen, world);
  if (world.phase === 'fall') drawFall(pen, world, site);
  else drawBridge(pen, world, site);
  drawSupports(pen, site);
  if (world.phase === 'build') drawNewBar(pen, world);
  for (const drop of drops) {
    drop.age += time; drop.down += 6 * time; drop.x += drop.right * time; drop.y += drop.down * time;
    disc(pen, `rgb(225 245 255 / ${Math.max(0, .9 - drop.age)})`, drop.x, drop.y, .07);
  }
  drops = drops.filter(({ age }) => age < .9);
  pen.restore();
}

function drawPlace(pen, site, look, side, top, bottom) {
  const { span, down, piers = [], keep, rocks } = site, sky = pen.createLinearGradient(0, -top, 0, down);
  sky.addColorStop(0, look.sky[0]); sky.addColorStop(1, look.sky[1]);
  pen.fillStyle = sky; pen.fillRect(-side, -top, span + side * 2, top + bottom);
  const water = down + .35;
  drawBackdrop(pen, site, -side, span + side, water);
  for (const [x, y] of piers) {
    pen.fillStyle = look.edge; pen.beginPath(); pen.moveTo(x - .32, y + .12); pen.lineTo(x + .32, y + .12); pen.lineTo(x + .5, bottom); pen.lineTo(x - .5, bottom); pen.fill();
    pen.fillStyle = look.rock; pen.fillRect(x - .45, y + .08, .9, .24);
  }
  pen.fillStyle = look.water; pen.globalAlpha = .88; pen.fillRect(-side, water, span + side * 2, bottom - water); pen.globalAlpha = 1;
  pen.strokeStyle = look.wave; pen.lineWidth = .06;
  pen.beginPath();
  for (let x = .5; x < span; x += 1.5) { pen.moveTo(x, water + .35); pen.quadraticCurveTo(x + .25, water + .22, x + .5, water + .35); }
  pen.stroke();
  // The two banks. The road goes on over them.
  for (const [from, to, wall] of [[-side, 0, 0], [span, span + side, span]]) {
    const way = wall ? 1 : -1;
    pen.fillStyle = look.rock; pen.fillRect(from, .1, to - from, bottom);
    pen.fillStyle = look.edge;
    for (let i = 0; i < 9; i++) disc(pen, look.edge, wall + way * (.3 + seededRandom(3, i + span) * (side - .5)), .7 + seededRandom(4, i) * (bottom - 1), .05 + seededRandom(5, i) * .08);
    line(pen, look.edge, .08, [wall, .1], [wall, bottom]);
    line(pen, look.grass, .16, [from, .14], [to - (wall ? 0 : .1), .14]);
    line(pen, '#4a4658', .2, [from - .2, 0], [to + (wall ? .2 : 0), 0]);
  }
  // Ledges below the fixed points inside the gap, and towers below the high ones
  for (const [x1, y1, x2] of ledgesOf(site)) {
    const isLeft = x2 < span / 2, from = isLeft ? -.1 : x1 - .3, to = isLeft ? x2 + .3 : span + .1;
    pen.fillStyle = look.rock; pen.fillRect(from, y1 + .1, to - from, bottom - y1);
    line(pen, look.edge, .08, [isLeft ? to : from, y1 + .1], [isLeft ? to : from, bottom]);
    line(pen, look.grass, .12, [from + .1, y1 + .14], [to - .05, y1 + .14]);
  }
  for (const [x, y] of rocks) if (y < 0) {
    pen.fillStyle = look.edge; pen.beginPath(); pen.moveTo(x - .2, y + .1); pen.lineTo(x + .2, y + .1); pen.lineTo(x + .34, .12); pen.lineTo(x - .34, .12); pen.fill();
    pen.strokeStyle = look.rock; pen.lineWidth = .07; pen.beginPath();
    for (let i = y + .8; i < -.2; i += .7) { pen.moveTo(x - .2, i); pen.lineTo(x + .2, i); }
    pen.stroke();
  }
  if (site.up === 0) drawWires(pen, side, span);
  if (keep) drawKeep(pen, keep, look, water);
  if (colours.isDark && site.scene) { pen.fillStyle = 'rgb(16 14 48 / .5)'; pen.fillRect(-side, -top, span + side * 2, top + bottom); }
}

// Power lines right above the road: the reason that you cannot build there
function drawWires(pen, side, span) {
  for (const x of [-side + .35, span + side - .35]) { line(pen, '#5b4a3a', .14, [x, .05], [x, -2.45]); line(pen, '#5b4a3a', .1, [x - .3, -2.3], [x + .3, -2.3]); }
  pen.strokeStyle = 'rgb(36 26 54 / .75)'; pen.lineWidth = .04; pen.beginPath();
  for (const aside of [-.25, .25]) { pen.moveTo(-side + .35 + aside, -2.33); pen.quadraticCurveTo(span / 2, -1.95, span + side - .35 + aside, -2.33); }
  pen.stroke();
}

// What lies far behind the bridge
function drawBackdrop(pen, { scene, span }, left, right, water) {
  const dice = i => seededRandom(span * 31, i), bottom = water + .1;
  if (scene === 'evening') disc(pen, '#ffe9a8', span * .7, water - 1.6, .9);
  if (scene === 'meadow' || scene === 'evening') for (let i = 0, x = left; x < right + 2; i++, x += 2.4) { pen.fillStyle = scene === 'meadow' ? '#b9dfb0' : '#8a6a9c'; pen.beginPath(); pen.ellipse(x, bottom, 2.2, 1 + dice(i) * 1.6, 0, Math.PI, 2 * Math.PI); pen.fill(); }
  if (scene === 'canyon') for (let i = 0, x = left; x < right; i++, x += 2.8) { const high = 1.4 + dice(i) * 2.6; pen.fillStyle = i % 2 ? '#e6a878' : '#dc9566'; pen.beginPath(); pen.moveTo(x - .5, bottom); pen.lineTo(x, bottom - high); pen.lineTo(x + 1.6, bottom - high); pen.lineTo(x + 2.2, bottom); pen.fill(); }
  if (scene === 'winter') for (let i = 0, x = left; x < right; i++, x += 1.1) { const high = 1 + dice(i) * 1.3; pen.fillStyle = '#9db8c4'; pen.beginPath(); pen.moveTo(x, bottom); pen.lineTo(x + .5, bottom - high); pen.lineTo(x + 1, bottom); pen.fill(); }
  if (scene === 'city') for (let i = 0, x = left; x < right; i++, x += 1.3) {
    const high = 1 + dice(i) * 3;
    pen.fillStyle = i % 2 ? '#aebccb' : '#9fafc1'; pen.fillRect(x, bottom - high, 1.2, high);
    pen.fillStyle = '#e9f0f6'; for (let y = bottom - high + .25; y < bottom - .3; y += .5) for (const aside of [.22, .7]) pen.fillRect(x + aside, y, .22, .22);
  }
}

// The part that stays free for boats, with a small sailing boat
function drawKeep(pen, [x1, y1, x2], look, water) {
  pen.fillStyle = look.keep; pen.fillRect(x1 - .3, y1 - .3, x2 - x1 + .6, water - y1 + .3);
  pen.save(); pen.setLineDash([.18, .18]); line(pen, '#d63056', .05, [x1 - .3, water], [x1 - .3, y1 - .3], [x2 + .3, y1 - .3], [x2 + .3, water]); pen.restore();
  const x = (x1 + x2) / 2, size = Math.min(1, (water - y1) * .7);
  pen.save(); pen.translate(x, water + .08); pen.scale(size, size);
  pen.fillStyle = '#ffffff'; pen.beginPath(); pen.moveTo(.06, -.28); pen.lineTo(.06, -1.25); pen.lineTo(.62, -.28); pen.fill();
  pen.fillStyle = '#ffd866'; pen.beginPath(); pen.moveTo(-.06, -.28); pen.lineTo(-.06, -1.05); pen.lineTo(-.45, -.28); pen.fill();
  pen.fillStyle = '#8f2442'; pen.beginPath(); pen.moveTo(-.75, -.2); pen.lineTo(.8, -.2); pen.lineTo(.5, .12); pen.lineTo(-.5, .12); pen.fill();
  pen.restore();
}

function drawDots(pen, world, site, look) {
  const beside = besideOf(site);
  for (let x = -beside; x <= site.span + beside; x++) for (let y = -site.up; y <= site.down; y++) if (y && isBuildable(site, x, y)) disc(pen, look.dot, x, y, .065);
}

function drawExample(pen, world) {
  pen.save();
  pen.setLineDash([.16, .2]);
  for (const piece of exampleOf(world).bars) line(pen, BARS[piece.kind][0], .13, [piece.x1, piece.y1], [piece.x2, piece.y2]);
  pen.restore();
}

function drawBar(pen, kind, from, to, alpha = 1) {
  const [look, wide] = BARS[kind];
  pen.globalAlpha = alpha;
  if (kind !== 'cable') line(pen, DARK, wide + .07, from, to);
  line(pen, look, wide, from, to);
  if (kind === 'steel') line(pen, 'rgb(255 255 255 / .45)', wide * .3, from, to);
  pen.globalAlpha = 1;
}

// The road, the bars and the vehicle, as the calculation says. During the ride everything moves a little.
function drawBridge(pen, world, site) {
  const structure = structureOf(world), result = calculateNow(world), isRiding = world.phase === 'ride' && !result.loose;
  const placeOfJoint = new Map(structure.joints.map(({ key, x, y }, i) => {
    const move = result.moves && world.phase !== 'build' ? result.moves[i] : { right: 0, down: 0 };
    return [key, [x + move.right / CELL * LARGER, y + move.down / CELL * LARGER]];
  }));
  const at = (x, y) => placeOfJoint.get(keyOf(x, y));
  const road = site.span / 2, tags = [];
  world.bars.forEach((piece, i) => {
    const from = at(piece.x1, piece.y1), to = at(piece.x2, piece.y2);
    drawBar(pen, piece.kind, from, to);
    const use = isRiding ? result.uses[i + road] : piece.use ?? 0, force = isRiding ? result.forces[i + road] : piece.force ?? 0;
    if (use > .02 && settings.showForces) {
      pen.globalAlpha = Math.min(1, .25 + use * .8);
      line(pen, force > 0 ? PULLED : PUSHED, .11, from, to);
      pen.globalAlpha = 1;
      tags.push({ x: (from[0] + to[0]) / 2, y: (from[1] + to[1]) / 2, use, force });
    }
  });
  const places = Array.from({ length: road + 1 }, (_, i) => at(i * 2, 0));
  line(pen, DARK, .34, ...places); line(pen, '#4a4658', .24, ...places);
  pen.save(); pen.setLineDash([.25, .25]); line(pen, '#ffffff', .04, ...places); pen.restore();
  for (const [x, y] of placeOfJoint.values()) { disc(pen, DARK, x, y, .15); disc(pen, '#ffffff', x, y, .085); }
  // The joints that could move freely in the last ride
  for (const key of world.phase === 'build' ? world.result?.loose ?? [] : []) if (placeOfJoint.has(key)) {
    const [x, y] = placeOfJoint.get(key);
    pen.strokeStyle = '#ffd23e'; pen.lineWidth = .1; pen.beginPath(); pen.arc(x, y, .34, 0, 2 * Math.PI); pen.stroke();
  }
  if (world.phase !== 'build') drawVehicle(pen, world, axle => {
    const x = axle / CELL, i = Math.max(0, Math.min(road - 1, Math.floor(x / 2)));
    return x <= 0 || x >= site.span ? 0 : places[i][1] + (places[i + 1][1] - places[i][1]) * (x / 2 - i);
  });
  for (const tag of tags) drawTag(pen, tag);
}

// How busy a bar is, as a percentage of what it can take
function drawTag(pen, { x, y, use, force }) {
  const { width } = boardSize(), size = Math.min(.42, Math.max(.3, width / 34)), text = Math.round(use * 100);
  pen.font = `800 ${size}px ${colours.font}`;
  pen.textAlign = 'center'; pen.textBaseline = 'middle';
  const wide = pen.measureText(text).width + size * .5;
  pen.fillStyle = use > .9 ? '#ffd23e' : '#ffffff';
  pen.beginPath(); pen.roundRect(x - wide / 2, y - size * .62, wide, size * 1.24, size * .3); pen.fill();
  pen.fillStyle = force > 0 ? '#1c55a8' : '#a82814';
  pen.fillText(text, x, y + size * .05);
}

// The signs that engineers use: a triangle is a fixed hinge, a triangle on wheels can also slide
function drawSupports(pen, site) {
  for (const [key, kind] of Object.entries(supportsOf(site))) {
    const [x, y] = key.split(',').map(Number);
    pen.fillStyle = '#ffd866'; pen.strokeStyle = DARK; pen.lineWidth = .06;
    pen.beginPath(); pen.moveTo(x, y + .08); pen.lineTo(x + .3, y + .5); pen.lineTo(x - .3, y + .5); pen.closePath(); pen.fill(); pen.stroke();
    if (kind === 'roller') for (const aside of [-.17, .17]) { disc(pen, DARK, x + aside, y + .62, .11); disc(pen, '#ffd866', x + aside, y + .62, .06); }
    disc(pen, DARK, x, y, .17); disc(pen, '#ffffff', x, y, .1);
  }
}

function drawNewBar(pen, world) {
  const ring = ({ x, y }, look, radius = .3) => { pen.strokeStyle = look; pen.lineWidth = .09; pen.beginPath(); pen.arc(x, y, radius, 0, 2 * Math.PI); pen.stroke(); };
  if (cursor) ring(cursor, colours.isDark ? '#ffffff' : DARK, .42);
  if (!start) return;
  ring(start, '#17a673');
  if (!end || isDot(start, end) || !MATERIALS[tool]) return;
  const piece = newBar(), isGood = !whyNot(world, piece), from = [start.x, start.y], to = [end.x, end.y];
  if (isGood) drawBar(pen, tool, from, to, .75); else line(pen, '#d63056', .12, from, to);
  ring(end, isGood ? '#17a673' : '#d63056', .42);
}

// The length and the price at the top, where no finger is in the way
function drawPrice(pen, world, width, glass) {
  if (!start || !end || isDot(start, end) || !MATERIALS[tool]) return;
  const piece = newBar(), isGood = !whyNot(world, piece), text = isGood ? `${metresText(lengthOf(piece))}  \u00B7  ${euros(priceOf(piece))}` : t(whyNot(world, piece)), size = width / 24;
  pen.font = `700 ${size}px ${colours.font}`; pen.textAlign = 'center'; pen.textBaseline = 'middle';
  const wide = pen.measureText(text).width + size * 1.4, x = glass ? (width - glass.wide) / 2 + (glass.isRight ? 0 : glass.wide) : width / 2, y = size * 1.2;
  pen.fillStyle = 'rgb(36 26 54 / .88)'; pen.beginPath(); pen.roundRect(x - wide / 2, y - size * .85, wide, size * 1.7, size * .5); pen.fill();
  pen.fillStyle = '#ffffff'; pen.fillText(text, x, y + size * .05);
}

// Blue is pulled, red is pushed
function drawKey(pen, width) {
  if (!settings.showForces) return;
  const size = width / 30;
  pen.font = `700 ${size}px ${colours.font}`; pen.textBaseline = 'middle'; pen.textAlign = 'left';
  const words = [[PULLED, t('pulled')], [PUSHED, t('pushed')]], wide = words.map(([, text]) => pen.measureText(text).width + size * 1.6), all = wide[0] + wide[1] + size * 1.2;
  pen.fillStyle = 'rgb(255 255 255 / .85)'; pen.beginPath(); pen.roundRect(size * .4, size * .4, all, size * 1.7, size * .5); pen.fill();
  let x = size * 1;
  words.forEach(([look, text], i) => { disc(pen, look, x + size * .35, size * 1.25, size * .35); pen.fillStyle = DARK; pen.fillText(text, x + size, size * 1.3); x += wide[i]; });
}

/* ---------- The vehicles ----------
   heightAt gives how far the road is down under an axle. The axles are at their true places. */

const PAINT = { bus: ['#f2c230', '#8f6400'], crane: ['#f08a24', '#8a4a08'], van: ['#e5486d', '#8f2442'], truck: ['#2f8fe0', '#17508a'], lorry: ['#f0a323', '#8f6400'], train: ['#2fa866', '#176038'] };

function drawVehicle(pen, world, heightAt) {
  const vehicle = vehicleOf(world), { axles, nose } = vehicle, front = world.front, tail = tailOf(vehicle);
  const wheels = axles.map(([behind]) => ({ x: (front - behind) / CELL, y: heightAt(front - behind) }));
  paintVehicle(pen, world, wheels, nose / CELL, vehicle.tail / CELL, tail / CELL);
}

function paintVehicle(pen, world, wheels, nose, back, base) {
  const name = siteOf(world).vehicle, [look, edge] = PAINT[name], first = wheels[0], last = wheels.at(-1), radius = name === 'van' ? .17 : .23, up = -.17;
  const angle = Math.atan2(last.y - first.y, last.x - first.x) + Math.PI, right = base + nose, long = base + nose + back;
  // 0,0 is the last axle, and to the right is forwards
  pen.save();
  pen.translate(last.x, last.y + up - radius);
  pen.rotate(angle > Math.PI ? angle - 2 * Math.PI : angle);
  const box = (x, y, wide, high, fill, round = .08) => { pen.fillStyle = DARK; pen.beginPath(); pen.roundRect(x - .04, y - .04, wide + .08, high + .08, round); pen.fill(); pen.fillStyle = fill; pen.beginPath(); pen.roundRect(x, y, wide, high, round); pen.fill(); };
  const window = (x, y, wide, high) => { pen.fillStyle = '#d6f1ff'; pen.beginPath(); pen.roundRect(x, y, wide, high, .05); pen.fill(); };
  if (name === 'van') { box(-back, -.95, long, .85, look, .16); window(right - .62, -.82, .48, .34); } else if (name === 'bus') {
    box(-back, -1.45, long, 1.3, look, .14);
    for (let x = -back + .15; x < right - .9; x += .62) window(x, -1.25, .5, .45);
    window(right - .55, -1.25, .43, .62);
  } else if (name === 'crane') {
    box(-back, -.5, long, .42, look, .06);
    box(right - .7, -1, .7, .9, look, .12); window(right - .45, -.88, .34, .32);
    box(-back + .3, -1.15, .95, .7, '#ffd866', .08);
    pen.save(); pen.translate(-back + .7, -1.2); pen.rotate(-.05); pen.fillStyle = DARK; pen.fillRect(-.3, -.2, long + .15, .3); pen.fillStyle = look; pen.fillRect(-.25, -.15, long + .05, .2); pen.restore();
  } else if (name === 'train') {
    box(-back, -1.35, long, 1.2, look, .14);
    pen.fillStyle = '#ffd866'; pen.fillRect(-back, -.55, long, .14);
    window(right - .62, -1.18, .45, .42); window(-back + .17, -1.18, .45, .42);
    for (let x = .6; x < base - .4; x += .75) window(x, -1.13, .4, .32);
  } else {
    box(-back, -.2, long, .16, '#4a4658', .04);
    const cab = name === 'lorry' ? 1.15 : .95;
    box(-back, -1.5, long - cab - .12, 1.28, look);
    for (let x = -back + .35; x < long - back - cab - .3; x += .5) line(pen, edge, .03, [x, -1.4], [x, -.35]);
    box(right - cab, -1.22, cab, 1.05, name === 'lorry' ? '#c9486a' : '#ffd866', .14); window(right - .52, -1.08, .4, .38);
  }
  // How heavy it is, on the side
  if (world.counts === 'tonnes' && world.phase !== 'build') { pen.fillStyle = '#ffffff'; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.font = `800 .55px ${colours.font}`; pen.fillText(`${Math.floor(tonnesOf(world) + .01)} t`, (long - back * 2 - 1) / 2, -.85); }
  pen.restore();
  for (const { x, y } of wheels) { disc(pen, DARK, x, y + up - radius, radius); disc(pen, '#b9b4c8', x, y + up - radius, radius * .45); }
}

function drawFall(pen, world, site) {
  const { points, links, pieces, wheels } = world.crash;
  for (const { one, two, kind, isBroken } of links) if (kind !== 'road' && !isBroken) drawBar(pen, kind, [points[one].x, points[one].y], [points[two].x, points[two].y]);
  for (const { kind, x, y, angle, length } of pieces) {
    const right = Math.cos(angle) * length / 2, down = Math.sin(angle) * length / 2;
    if (kind === 'road') line(pen, '#4a4658', .28, [x - right, y - down], [x + right, y + down]);
    else drawBar(pen, kind, [x - right, y - down], [x + right, y + down]);
  }
  for (const { one, two, kind, isBroken } of links) if (kind === 'road' && !isBroken) { const places = [[points[one].x, points[one].y], [points[two].x, points[two].y]]; line(pen, DARK, .34, ...places); line(pen, '#4a4658', .24, ...places); }
  for (const { x, y } of points) { disc(pen, DARK, x, y, .15); disc(pen, '#ffffff', x, y, .085); }
  const vehicle = vehicleOf(world);
  if (wheels.length) paintVehicle(pen, world, wheels, vehicle.nose / CELL, vehicle.tail / CELL, tailOf(vehicle) / CELL);
  // What is in the water looks darker
  const { width, height } = boardSize(), water = site.down + .35;
  pen.fillStyle = colours.isDark ? 'rgb(31 86 127 / .6)' : 'rgb(63 151 207 / .55)'; pen.fillRect(0, water, site.span, height - roadHeight(site) - water);
}

/* ---------- Options ---------- */

find('show-forces').checked = settings.showForces ??= true;
find('show-forces').addEventListener('change', event => { changeSetting('showForces', event.target.checked); draw(); });

startArcade();
