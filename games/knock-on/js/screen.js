/*
  1560 Games Knock-On, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the tray, building with a finger, and what you see when the machine runs.
  The parts are drawn in draw-screen.js. The start screen, the pop-ups and the clock are in arcade-screen.js.
  The top of that file explains which functions it expects here.
*/

const SOUNDS = {
  place:  { tone: [420, 560], time: .06, volume: .06, shape: 'triangle' },
  remove: { tone: [420, 260], time: .07, volume: .05, shape: 'triangle' },
  hint:   { tone: [520, 880], time: .2, volume: .06, shape: 'triangle' },
  no:     { tone: [200, 160], time: .12, volume: .06, shape: 'triangle' },
  start:  { tone: [300, 600], time: .15, volume: .07, shape: 'triangle' },
  stopped: { tone: [300, 180], time: .25, volume: .06, shape: 'triangle' },
  knock:  { tone: [260, 140], time: .07, volume: .12, shape: 'triangle' },
  boing:  { tone: [160, 420], time: .22, volume: .08, shape: 'triangle' },
  click:  { hiss: 2600, time: .06, volume: .5 },
  ring:   { tone: [1760, 1720], time: .9, volume: .09, shape: 'sine' },
  solved: { tone: [523, 1046], time: .45, volume: .08, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const EDGE = .3;                           // the wooden frame around the board
const boardSize = () => ({ width: BOARD.width + 2 * EDGE, height: BOARD.height + 2 * EDGE });
const startText = () => (game.world.own.length || game.seconds ? 'tapToGoOn' : 'dragToBuild');
const numberText = world => (machinesIn(world) ? t('machineOf', { n: world.number + 1, all: machinesIn(world) }) : t('machine', { n: world.number + 1 }));

function statusTexts() {
  const { world, mode } = game, { isTime } = MODES[mode], isRunning = world.phase !== 'build', goals = partsOf(world).filter(isGoal).length;
  const left = machinesIn(world) === 1 ? t('tries', { n: world.tries }) : numberText(world);
  const middle = isTime ? formatTime(timeOf(game)) : world.lives !== null ? '♥ ' + world.lives : world.counts ? t('joined', { n: usedParts(world) }) : '';
  const right = isRunning && goals > 1 ? t('goalsLeft', { n: goalsLeft(world) }) : machinesIn(world) === 1 ? (MODES[mode].picksRules ? t(game.level) : '') : t('tries', { n: world.tries });
  return [left, middle, right];
}

const describeSaved = ({ mode, level, world }) => (MODES[mode].daily || MODES[mode].noScore ? t('tries', { n: world.tries }) : t(level) + (machinesIn(world) === 1 ? '' : ', ' + numberText(world)));

function endTexts() {
  const { score, machines } = detailsOf(game), { isTime, noScore, counts } = MODES[game.mode];
  if (noScore) return { title: t('itWorks'), big: '🔔', text: '' };
  if (counts) return { title: t('itWorks'), big: t('joined', { n: score }) };
  return isTime ? { title: t(machines > 1 ? 'allWork' : 'itWorks'), big: formatTime(score) } : { title: t('outOfTries'), big: t('machinesDone', { n: machines }) };
}

const onSwipe = () => {};                  // fingers and keys are handled below
const onTap = () => {};

/* ---------- The tray and the buttons ---------- */

let chosen = -1;                           // the part of yours that is selected: its place in world.own
let held = null;                           // what a finger holds: { pointer, thing, index, right, down, startX, startY, hasMoved, isFine }

const isBuilding = () => canPlay() && game.world.phase === 'build';
const doNow = events => events.forEach(react);

// A small picture of a part, for the button in the tray
function drawIcon(sheet, kind) {
  const sharp = Math.min(devicePixelRatio || 1, 3), size = 38, { wide, high } = PARTS[kind], room = kind === 'seesaw' ? 1.6 : 0;
  sheet.width = sheet.height = size * sharp;
  const small = sheet.getContext('2d'), scale = size * sharp / (Math.max(wide, high + room) + .35);
  small.setTransform(scale, 0, 0, scale, size * sharp / 2, size * sharp / 2 - (kind === 'seesaw' ? .3 * scale : 0));
  drawThing(small, { kind, x: 0, y: 0, turn: 0 }, {});
}

// Builds the buttons again only when there is another tray, or another look
let trayKey = '';
function drawTools() {
  if (view === 'home') return;
  const { world } = game, { machine, phase } = world, kinds = Object.keys(machine.tray), isOn = phase === 'build';
  const key = [kinds.join(), language, colours.isDark, devicePixelRatio].join();
  if (key !== trayKey) {
    trayKey = key;
    find('tray').innerHTML = kinds.map(kind => `<button data-kind="${kind}"><canvas aria-hidden="true"></canvas><b></b></button>`).join('');
    for (const button of find('tray').children) drawIcon(button.firstChild, button.dataset.kind);
  }
  for (const button of find('tray').children) {
    const { kind } = button.dataset, n = leftInTray(world, kind) - (held?.index === -1 && held.thing.kind === kind ? 1 : 0);
    button.lastChild.textContent = n;
    button.setAttribute('aria-label', t('partLeft', { name: t(kind), n }));
    button.disabled = !isOn || (n < 1 && held?.thing.kind !== kind);
  }
  const mine = isOn ? world.own[chosen] : null, canTurn = Boolean(mine && PARTS[mine.kind].turns);
  find('left-button').disabled = find('right-button').disabled = !canTurn;
  find('take-button').disabled = !mine;
  find('hint-button').hidden = !machine.solution;
  find('hint-button').disabled = !isOn;
  find('start-button').textContent = t(isOn ? 'start' : 'stop');
  find('start-button').disabled = phase === 'done';
}

function press(action) {
  if (!canPlay()) return;
  goOn();
  hideBanner();
  action();
  drawTools();
}

const turnChosen = steps => press(() => {
  if (!isBuilding() || !game.world.own[chosen]) return;
  const next = turnedPart(game.world, chosen, steps);
  if (next) doNow(changePart(game.world, chosen, next));
});
const takeChosen = () => press(() => {
  if (!isBuilding() || !game.world.own[chosen]) return;
  doNow(removePart(game.world, chosen));
  chosen = -1;
});
const hintNow = () => press(() => {
  if (!isBuilding()) return;
  const events = giveHint(game.world);
  if (!events.length) return;
  chosen = -1;
  doNow(events);
  if (MODES[game.mode].isTime) showBanner(t('hint'), t('hintCosts'));
});
const startOrStop = () => press(() => {
  if (game.world.phase === 'run') return doNow(stopRun(game.world));
  if (!isBuilding()) return;
  if (!partsOf(game.world).some(isGoal)) return showBanner(t('noGoal'));
  chosen = -1;
  held = null;
  trail = [];
  doNow(startRun(game.world));
});
find('left-button').addEventListener('click', () => turnChosen(-1));
find('right-button').addEventListener('click', () => turnChosen(1));
find('take-button').addEventListener('click', takeChosen);
find('hint-button').addEventListener('click', hintNow);
find('start-button').addEventListener('click', startOrStop);

/* ---------- Building with a finger ----------
   Drag from the tray, or tap in the tray and the part goes to a free place. On the board you can drag your
   own parts. A part that you drag off the board goes back into the tray. */

function placeOf(event) {
  const box = canvas.getBoundingClientRect(), { width, height } = boardSize();
  return { x: (event.clientX - box.left) / box.width * width - EDGE, y: (event.clientY - box.top) / box.height * height - EDGE };
}
const isOnBoard = ({ x, y }) => x > -1 && x < BOARD.width + 1 && y > -1 && y < BOARD.height + .6;

// Which of your parts is here? The last one lies on top.
function partNear({ x, y }) {
  let best = -1, closest = .75;
  game.world.own.forEach((thing, i) => {
    const { wide, high } = sizeOf(thing), angle = angleOf(thing), cos = Math.cos(angle), sin = Math.sin(angle), foot = thing.kind === 'seesaw' ? .4 : 0;
    const along = Math.abs((x - thing.x) * cos + (y - thing.y) * sin), aside = Math.abs((y - thing.y - foot) * cos - (x - thing.x) * sin);
    const far = Math.hypot(Math.max(0, along - wide / 2), Math.max(0, aside - high / 2 - foot));
    if (far <= closest) { closest = far; best = i; }
  });
  return best;
}

find('tray').addEventListener('pointerdown', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled || event.button !== 0 || !event.isPrimary || !canPlay()) return;
  goOn();
  if (!isBuilding()) return;
  hideBanner();
  // With a finger the part hangs a bit above it, so that you can see it
  const lift = event.pointerType === 'touch' ? 1.6 : 0;
  if (button.hasPointerCapture?.(event.pointerId)) button.releasePointerCapture(event.pointerId);
  held = { pointer: event.pointerId, thing: { kind: button.dataset.kind, x: -9, y: -9, turn: 0 }, index: -1, right: 0, down: -lift, startX: event.clientX, startY: event.clientY, hasMoved: false, isFine: false };
  chosen = -1;
});
// A click without a finger (detail 0) comes from the keyboard or a screen reader
find('tray').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button && event.detail === 0) press(() => { if (isBuilding()) placeSomewhere(button.dataset.kind); });
});

find('stage').addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || !canPlay()) return;
  const wasWaiting = isWaiting;
  goOn();
  if (!isBuilding()) return;
  hideBanner();
  const place = placeOf(event), index = partNear(place);
  if (index < 0) { if (!wasWaiting) chosen = -1; return drawTools(); }
  const thing = game.world.own[index];
  held = { pointer: event.pointerId, thing: { ...thing }, index, right: thing.x - place.x, down: thing.y - place.y, startX: event.clientX, startY: event.clientY, hasMoved: false, isFine: true };
  chosen = index;
  drawTools();
});

window.addEventListener('pointermove', event => {
  if (held?.pointer !== event.pointerId || !isBuilding()) return;
  if (!held.hasMoved && Math.hypot(event.clientX - held.startX, event.clientY - held.startY) < 7) return;
  held.hasMoved = true;
  const place = placeOf(event);
  held.isOff = !isOnBoard({ x: place.x, y: place.y + Math.min(0, held.down) * (held.index < 0 ? 1 : 0) });
  if (held.isOff) { if (held.index < 0) held.thing = { ...held.thing, x: place.x, y: place.y + held.down }; return; }
  held.thing = onGrid(held.thing, place.x + held.right, place.y + held.down);
  held.isFine = fits(game.world, held.thing, held.index);
});

window.addEventListener('pointerup', event => {
  if (held?.pointer !== event.pointerId) return;
  const { thing, index, hasMoved, isOff, isFine } = held, { world } = game;
  held = null;
  if (!isBuilding()) return drawTools();
  if (index < 0 && !hasMoved) placeSomewhere(thing.kind);
  else if (isOff) { if (index >= 0) { doNow(removePart(world, index)); chosen = -1; } }
  else if (hasMoved) {
    if (!isFine) { playSound('no'); showBanner(t('noRoom')); }
    else if (index < 0) { doNow(addPart(world, settled(world, thing))); chosen = world.own.length - 1; }
    else doNow(changePart(world, index, settled(world, thing, index)));
  }
  drawTools();
});
function letGo() { held = null; }
window.addEventListener('pointercancel', () => { letGo(); drawTools(); });
window.addEventListener('blur', letGo);

// The free place that is closest to the middle
function placeSomewhere(kind) {
  const { world } = game, places = [];
  for (let x = 1; x < BOARD.width; x += .5) for (let y = 1; y < BOARD.height; y += .5) places.push([x, y]);
  places.sort(([x1, y1], [x2, y2]) => Math.hypot(x1 - 6, y1 - 7) - Math.hypot(x2 - 6, y2 - 7));
  const isClear = thing => partsOf(world).every(other => Math.hypot(other.x - thing.x, other.y - thing.y) > .7);
  for (const [x, y] of places) {
    const thing = onGrid({ kind, x, y, turn: 0 }, x, y);
    if (!isClear(thing) || !fits(world, thing)) continue;
    doNow(addPart(world, settled(world, thing)));
    chosen = world.own.length - 1;
    return;
  }
  playSound('no');
}

// With the keyboard: Enter on a part in the tray places it, arrows move it, R and L turn, Delete takes it away, N picks the next one, S starts
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay()) return;
  const { world } = game, mine = world.own[chosen], key = event.key.toLowerCase();
  if (key === 's') startOrStop();
  if (key === 'r') turnChosen(1);
  if (key === 'l') turnChosen(-1);
  if (key === 'delete' || key === 'backspace') takeChosen();
  if (key === 'n' && world.own.length) press(() => { chosen = (chosen + 1) % world.own.length; });
  if (Object.hasOwn(ARROW_KEYS, event.key) && mine && isBuilding()) {
    goOn();
    const [right, down] = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key];
    // Jumps over places where it does not fit
    for (let i = 1; i < 60; i++) {
      const next = onGrid(mine, mine.x + right * i * GRID, mine.y + down * i * GRID);
      if (fits(world, next, chosen)) { doNow(changePart(world, chosen, next)); break; }
    }
  }
});

/* ---------- Playing ---------- */

let trail = [], sinceDot = 0;              // the way of the last run, as dots
let afterwards = null;                     // seconds since the machine worked. It goes on for a moment, because that is nice to see.

function playStep(seconds) {
  const { world } = game;
  if (world.phase === 'done' && afterwards !== null) {
    afterwards += seconds;
    stepMachine(world, seconds);
    if (afterwards > 1.3) { afterwards = null; showResult(); }
    return [];
  }
  const events = playKnock(world, seconds);
  sinceDot += seconds;
  if (world.phase === 'run' && sinceDot > .07) {
    sinceDot = 0;
    for (const { round, isActive, right, down, x, y } of world.bodies) if (round && isActive && Math.hypot(right, down) > .5 && trail.length < 700) trail.push([x, y]);
  }
  return events;
}

function onShow() {
  const { world } = game;
  chosen = -1;
  letGo();
  trail = [];
  bits = [];
  afterwards = null;
  hideBanner();
  if (world.phase !== 'build' && !world.over) backToBuilding(world);
  trayKey = '';
  setTimeout(drawTools);                   // after the colours of the page are known
}

function onEvent({ type, x, y, kind, part }) {
  if (type === 'ring' || type === 'knock') splash(x, y, type === 'ring');
  if (type === 'boing') squeezed[part] = .25;
  if (type === 'solved') afterwards = 0;
  if (type === 'stopped') showBanner(t('notYet'), t('dotsHelp'));
  if (type === 'next') { trail = []; chosen = -1; showBanner(numberText(game.world)); }
  if (['place', 'remove', 'hint', 'next', 'stopped'].includes(type)) saveGame();
  if (type !== 'knock' && type !== 'boing') drawTools();
}

/* ---------- The pop-up when a machine works ---------- */

const resultBox = find('result-dialog');

function showResult() {
  if (resultBox.open) return;
  const { world } = game, used = usedParts(world), isLast = machinesIn(world) && world.number + 1 >= machinesIn(world);
  find('result-title').textContent = t('itWorks');
  find('result-big').textContent = world.counts ? t('joined', { n: used }) : '';
  find('result-text').textContent = world.counts ? '' : t('worksText', { n: `${used}/${world.own.length}` });
  find('next-button').textContent = t(isLast ? 'finish' : 'nextMachine');
  find('improve-button').hidden = !(world.counts || MODES[game.mode].noScore);
  resultBox.showModal();
}
find('next-button').addEventListener('click', () => {
  const events = acceptMachine(game.world);
  resultBox.close();
  doNow(events);
});
find('improve-button').addEventListener('click', () => resultBox.close());
// Also after the Back button of the phone
resultBox.addEventListener('close', () => {
  if (view === 'home') return;
  const { world } = game;
  if (world.phase === 'done' && !world.over) {
    if (world.counts || MODES[game.mode].noScore) backToBuilding(world);
    else doNow(acceptMachine(world));
  }
  drawTools();
  goOn();
});

startArcade();
