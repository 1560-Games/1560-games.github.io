/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  maker-screen.js: the map maker. own-map.js knows what a map is, this file lets you draw one.
  The street is drawn with the same functions as in the game, so what you see is what you get.
  With the hand you move the map, and choose, move and stretch things. With any other tool a tap puts something
  down, and a wall or water can also be drawn with a drag. Two fingers always move and zoom.
*/

const sheet = find('maker-map');
const TOOLS = ['hand', 'wall', 'border', 'runner', 'gunman', 'turret', 'collector', 'stash', 'barrel', 'chest', 'crate', 'car', 'tree', 'pillar', 'water', 'post'];
const GRID = .5;                               // metres. Everything snaps to this.
const MOST_UNDO = 60;
const FINGER = 10;                             // pixels that a tap may move

let making = null;                             // the map file, see own-map.js
let tool = 'hand', chosen = null;              // chosen is one of making.things
let undoList = [], problems = [], built = null;
const sight = { x: 0, y: 0, scale: 1 };        // the middle of the screen in metres, and screen pixels per pixel of the picture
const fingers = new Map();                     // { x, y } of every finger on the map
let drag = null;                               // what one finger is doing, see the pointer events below

const toScreen = metres => metres * METRE * sight.scale;
const placeOn = ({ x, y }) => ({ x: sight.x + (x - sheet.clientWidth / 2) / (METRE * sight.scale), y: sight.y + (y - sheet.clientHeight / 2) / (METRE * sight.scale) });
const snap = value => Math.round(value / GRID) * GRID;
const sizeOf = thing => ({ w: thing.w ?? THINGS[thing.kind].w ?? 0, h: thing.h ?? THINGS[thing.kind].h ?? 0 });

/* ---------- Opening, and every change ---------- */

function openMaker() {
  if (!making) {
    making = readOwnMap() ?? emptyMap();
    undoList = [];
  }
  chosen = drag = null;
  fingers.clear();
  show('maker');
}

// draw() in screen.js calls this, also after another language was chosen
function showMaker() {
  if (!sight.isSet) lookAtWhole();
  drawTools();
  rebuild();
}

function lookAtWhole() {
  sight.isSet = true;
  sight.scale = between(.5, sheet.clientWidth / ((making.width + 2) * METRE), 2);
  sight.x = making.width / 2;
  sight.y = making.height - sheet.clientHeight / 2 / (METRE * sight.scale) + 2;
}

// Call this before a change
function remember() {
  undoList.push(writeMap(making));
  if (undoList.length > MOST_UNDO) undoList.shift();
}

// Call this after a change
function changed() {
  saveOwnMap(making);
  rebuild();
}

function rebuild() {
  built = buildMap(making);
  problems = checkMap(making);
  drawMakerParts();
  drawMaker();
}

function undo() {
  if (!undoList.length) return;
  making = readMap(undoList.pop());
  chosen = null;
  changed();
}

function removeChosen() {
  if (!chosen) return;
  remember();
  making.things = making.things.filter(thing => thing !== chosen);
  chosen = null;
  changed();
}

/* ---------- Drawing the map ---------- */

let isWaiting = false;
// Many changes in one frame need only one picture
function drawMaker() {
  if (isWaiting) return;
  isWaiting = true;
  requestAnimationFrame(() => { isWaiting = false; if (view === 'maker' && built) paintMaker(); });
}

function paintMaker() {
  const sharp = devicePixelRatio || 1, wide = Math.round(sheet.clientWidth * sharp), high = Math.round(sheet.clientHeight * sharp);
  if (sheet.width !== wide || sheet.height !== high) Object.assign(sheet, { width: wide, height: high });
  const gamePen = pen, gameCamera = { ...camera }, scale = sight.scale * sharp;
  pen = sheet.getContext('2d', { alpha: false });
  Object.assign(camera, { left: 0, top: 0 });
  pen.setTransform(1, 0, 0, 1, 0, 0);
  block(pen, COLOURS.night, 0, 0, wide, high);
  pen.imageSmoothingEnabled = scale < 1;
  pen.setTransform(scale, 0, 0, scale, Math.round(wide / 2 - sight.x * METRE * scale), Math.round(high / 2 - sight.y * METRE * scale));

  // While something moves, the street stays as it was, because drawing it again takes too long for that
  if (!drag?.isMoving) makeGround(addCrates(built));
  pen.drawImage(ground, -SIDE * METRE, -SIDE * METRE);
  const people = built.groups.flatMap(({ enemies, strength }) => enemies.map(enemy => ({ ...enemy, strength, look: Math.PI / 2, walking: 0, health: 1, maxHealth: 1 })));
  for (const chest of built.chests) people.push({ ...chest, isChest: true });
  people.push({ ...built.start, kind: 'hero', look: -Math.PI / 2, walking: 0 });
  people.sort((a, b) => a.y - b.y);
  for (const person of people) if (person.isChest) drawChest(person, false); else drawPerson(person, person.kind);
  for (const person of people) if (person.strength !== undefined) drawAbove(person, true);

  // The lines on top have the same width at every zoom
  const line = 2 / sight.scale;
  pen.lineWidth = line;
  if (making.things.length) for (const { thing } of problems) if (thing) {
    pen.strokeStyle = COLOURS.aim;
    pen.strokeRect((thing.x - .8) * METRE, (thing.y - 1.4) * METRE, 1.6 * METRE, 2.2 * METRE);
  }
  pen.font = `${11 / sight.scale}px "Press Start 2P", monospace`;
  for (const [number, street] of built.streets.entries()) {
    const bottom = number ? built.streets[number - 1].top : built.safeFrom;
    const words = streetName(street), left = METRE * .4, top = bottom * METRE - 14 / sight.scale;
    pen.fillStyle = COLOURS.night;
    pen.fillText(words, left + line, top + line);
    pen.fillStyle = '#fff6e0';
    pen.fillText(words, left, top);
  }
  const box = drag?.box ?? (chosen && boxOf(chosen));
  if (box) {
    for (const [colour, more] of [[COLOURS.night, 2], [COLOURS.safeLine, 0]]) {
      pen.strokeStyle = colour;
      pen.lineWidth = line + more / sight.scale;
      pen.strokeRect(box.x * METRE, box.y * METRE, box.w * METRE, box.h * METRE);
    }
    if (chosen && THINGS[chosen.kind].grows && !drag?.box) {
      const size = 14 / sight.scale;
      pen.fillStyle = COLOURS.safeLine;
      pen.fillRect((box.x + box.w) * METRE - size / 2, (box.y + box.h) * METRE - size / 2, size, size);
    }
  }
  pen = gamePen;
  Object.assign(camera, gameCamera);
}

// Where you see a thing, in metres
function boxOf(thing) {
  const { w, h } = sizeOf(thing);
  if (thing.kind === 'border') return { x: 0, y: thing.y - .5, w: making.width, h: 1 };
  return w ? { x: thing.x, y: thing.y, w, h } : { x: thing.x - .7, y: thing.y - 1.1, w: 1.4, h: 1.7 };
}

/* ---------- The buttons around the map ---------- */

// Every tool has the picture of what it puts down
function drawTools() {
  const names = { hand: 'toolHand' };
  find('maker-tools').innerHTML = TOOLS.map(name => `<button data-tool="${name}" aria-pressed="${name === tool}"><canvas width="32" height="32" aria-hidden="true"></canvas><span>${t(names[name] ?? name + 'Tool')}</span></button>`).join('');
  const gamePen = pen, gameCamera = { ...camera };
  for (const button of find('maker-tools').children) {
    const name = button.dataset.tool, { w = 0, h = 0 } = THINGS[name] ?? {};
    pen = button.firstChild.getContext('2d');
    Object.assign(camera, { left: 0, top: 0 });
    const at = { x: w ? 1 - Math.min(w, 1.6) / 2 : 1, y: w ? 1.2 - Math.min(h, 1.4) / 2 : 1.4, look: Math.PI / 2, walking: 0 };
    if (name === 'hand') pen.drawImage(pictureSprite('palm', '#fff6e0'), 5, 5, 22, 22);
    else if (name === 'border') { block(pen, '#c9bfae', 1, 10, 30, 12); block(pen, '#d9962e', 4, 15, 9, 3); block(pen, '#d9962e', 19, 15, 9, 3); }
    else if (name === 'wall') drawRoof(pen, LOOKS.marketStreet, 1, 3, 30, 26, true);
    else if (name === 'water') { block(pen, '#26356e', 2, 5, 28, 22); for (const [x, y] of [[5, 10], [16, 14], [7, 20]]) block(pen, '#7f92d6', x, y, 8, 1); }
    else if (name === 'post') { block(pen, COLOURS.wood, 13, 6, 6, 21); block(pen, COLOURS.woodLight, 13, 6, 2, 21); block(pen, COLOURS.wire, 13, 11, 6, 3); }
    else if (name === 'car') { pen.save(); pen.scale(.46, .46); drawThing(pen, { kind: 'car', x: 1.2, y: .1, w, h, colour: 0 }); pen.restore(); }
    else if (name === 'chest') drawChest({ ...at, w, h }, false);
    else if (w) drawThing(pen, { kind: name, ...at, y: name === 'pillar' ? .95 : name === 'tree' ? .65 : at.y, w, h });
    else drawPerson(at, name);
  }
  pen = gamePen;
  Object.assign(camera, gameCamera);
}

function drawMakerParts() {
  find('maker-title').textContent = making.name ?? t('own');
  find('undo-button').disabled = !undoList.length;
  for (const button of find('maker-tools').children) button.setAttribute('aria-pressed', button.dataset.tool === tool);
  const [first] = problems;
  find('maker-check').textContent = first ? t(first.problem) : t('mapReady');
  find('maker-check').classList.toggle('good', !first);
  find('try-button').disabled = Boolean(first);
  drawChosen();
}

const nameOf = kind => t(kind + 'Tool');
const choice = (name, label, options, value) => `<label><span>${t(label)}</span><select data-change="${name}">${options.map(([key, text]) =>
  `<option value="${key}"${key === (value ?? '') ? ' selected' : ''}>${text}</option>`).join('')}</select></label>`;

// What you can change about the chosen thing
function drawChosen() {
  const holder = find('maker-chosen');
  holder.hidden = !chosen;
  if (!chosen) return;
  const { kind } = chosen, { page, grows } = THINGS[kind], parts = [];
  if (grows) for (const [side, label] of [['w', 'mapWidth'], ['h', 'mapHeight']]) {
    parts.push(`<div class="stepper"><span>${t(label)}</span><button data-step="${side}" data-by="-0.5" aria-label="${t('smaller')}">−</button><b>${chosen[side].toLocaleString(language)} m</b><button data-step="${side}" data-by="0.5" aria-label="${t('larger')}">+</button></div>`);
  }
  if (page) {
    parts.push(choice('page', 'teaches', Object.keys(PAGES).map(name => [name, t(name === 'recovery' ? 'recoveryShort' : name)]), chosen.page ?? page));
    parts.push(choice('from', 'thereFrom', [['', t('always')], ...Object.keys(LEVELS).slice(1).map(level => [level, t(level)])], chosen.from));
  }
  if (kind === 'gunman') parts.push(`<label class="tick"><input type="checkbox" data-change="crate"${chosen.crate === false ? '' : ' checked'}><span>${t('behindCrate')}</span></label>`);
  if (kind === 'car') parts.push(`<button class="small-button" data-colour>${t('otherColour')}</button>`);
  if (kind === 'border') {
    parts.push(choice('look', 'streetLook', STREET_LOOKS.map(name => [name, t(name + 'Look')]), chosen.look));
    parts.push(`<label><span>${t('streetNameLabel')}</span><input data-change="name" maxlength="24" value="${safe(chosen.name ?? '')}" placeholder="${t(chosen.look)}"></label>`);
  }
  holder.innerHTML = `<header><b>${nameOf(kind)}</b><button class="small-button" data-copy>${t('copyThing')}</button><button class="small-button" data-remove>${t('removeThing')}</button></header>${parts.join('')}`;
}

find('maker-chosen').addEventListener('change', event => {
  const { change } = event.target.dataset;
  if (!change || !chosen) return;
  remember();
  if (change === 'crate') chosen.crate = event.target.checked ? undefined : false;
  else chosen[change] = event.target.value.trim() || undefined;
  changed();
});
find('maker-chosen').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || !chosen) return;
  if ('remove' in button.dataset) return removeChosen();
  if ('copy' in button.dataset) {
    if (!canAdd(making, chosen.kind)) return tell(t('oneOnly'));
    return add({ ...chosen, x: (chosen.x ?? 0) + (sizeOf(chosen).w || 1) + .5, y: chosen.y - (chosen.kind === 'border' ? 6 : 0) });
  }
  remember();
  if ('colour' in button.dataset) chosen.colour = ((chosen.colour ?? 0) + 1) % CARS_IN_COLOUR;
  const { step: side, by } = button.dataset;
  if (side) chosen[side] += Number(by);
  fitThing(making, chosen);
  changed();
});

function add(thing) {
  remember();
  chosen = fitThing(making, thing);
  making.things.push(chosen);
  changed();
}

let tellTimer;
function tell(text) {
  find('maker-message').textContent = text;
  clearTimeout(tellTimer);
  tellTimer = setTimeout(() => { find('maker-message').textContent = ''; }, 3500);
}

find('maker-tools').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  tool = button.dataset.tool;
  chosen = null;
  tell(t(tool === 'hand' ? 'helpHand' : THINGS[tool].grows ? 'helpDraw' : tool === 'border' ? 'helpBorder' : tool === 'post' ? 'helpPost' : 'helpPut'));
  drawMakerParts();
  drawMaker();
});

/* ---------- Fingers and the mouse ---------- */

// The thing under a finger: first the small ones, which stand in front
function thingAt(place) {
  const order = thing => (isEnemy(thing) || thing.kind === 'post' ? 0 : THINGS[thing.kind].grows ? 3 : thing.kind === 'border' ? 2 : 1);
  const spare = Math.min(.8, 8 / (METRE * sight.scale));     // when you see a lot of the map, a finger covers more of it
  return making.things.filter(thing => isInside(place, boxOf(thing), order(thing) === 3 ? 0 : spare)).sort((a, b) => order(a) - order(b))[0] ?? null;
}

// Two fingers: where their middle is, and how far apart they are
function pinch() {
  const [a, b] = [...fingers.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, far: Math.hypot(a.x - b.x, a.y - b.y) };
}

// Zooms, and keeps the same place of the street under the point
function zoomAt(point, factor) {
  const before = placeOn(point);
  sight.scale = between(.25, sight.scale * factor, 4);
  const after = placeOn(point);
  lookFurther(before.x - after.x, before.y - after.y);
}
function lookFurther(x, y) {
  sight.x = between(0, sight.x + x, making.width);
  sight.y = between(0, sight.y + y, making.height);
  drawMaker();
}

const pointOf = event => { const place = sheet.getBoundingClientRect(); return { x: event.clientX - place.left, y: event.clientY - place.top }; };

sheet.addEventListener('pointerdown', event => {
  if (event.button !== 0 || fingers.size === 2) return;
  sheet.setPointerCapture(event.pointerId);
  document.activeElement?.blur();              // finishes a name that is being typed
  fingers.set(event.pointerId, pointOf(event));
  if (fingers.size === 2) {
    // The first finger was not going to do anything after all
    if (drag?.isMoving) { Object.assign(chosen, drag.before); rebuild(); undoList.pop(); drawMakerParts(); }
    drag = { twoFingers: pinch() };
    return drawMaker();
  }
  const point = pointOf(event), place = placeOn(point);
  drag = { point, place, last: point };
  if (tool !== 'hand' || !chosen) return;
  const box = boxOf(chosen), corner = { x: box.x + box.w, y: box.y + box.h }, reach = 22 / (METRE * sight.scale);
  if (THINGS[chosen.kind].grows && distance(place, corner) < reach) drag.grows = true;
  else if (thingAt(place) === chosen || isInside(place, box)) drag.moves = true;
});

sheet.addEventListener('pointermove', event => {
  if (!fingers.has(event.pointerId)) return;
  const point = pointOf(event);
  fingers.set(event.pointerId, point);
  if (drag?.twoFingers && fingers.size === 2) {
    const now = pinch(), { x, y, far } = drag.twoFingers;
    zoomAt(now, now.far / Math.max(1, far));
    lookFurther((x - now.x) / (METRE * sight.scale), (y - now.y) / (METRE * sight.scale));
    drag.twoFingers = now;
    return;
  }
  if (!drag || drag.twoFingers) return;
  drag.hasMoved ||= Math.hypot(point.x - drag.point.x, point.y - drag.point.y) > FINGER;
  if (!drag.hasMoved) return;
  const place = placeOn(point);
  if (drag.moves || drag.grows) {
    if (!drag.isMoving) { remember(); Object.assign(drag, { isMoving: true, before: { ...chosen } }); }
    const x = snap(place.x - drag.place.x), y = snap(place.y - drag.place.y), { before } = drag;
    if (drag.grows) Object.assign(chosen, { w: before.w + x, h: before.h + y });
    else Object.assign(chosen, { x: (before.x ?? 0) + x, y: before.y + y });
    fitThing(making, chosen);
    built = buildMap(making);
    return drawMaker();
  }
  if (THINGS[tool]?.grows) {
    const from = { x: snap(drag.place.x), y: snap(drag.place.y) }, to = { x: snap(place.x), y: snap(place.y) };
    drag.box = { x: Math.min(from.x, to.x), y: Math.min(from.y, to.y), w: Math.abs(from.x - to.x), h: Math.abs(from.y - to.y) };
    return drawMaker();
  }
  lookFurther((drag.last.x - point.x) / (METRE * sight.scale), (drag.last.y - point.y) / (METRE * sight.scale));
  drag.last = point;
});

sheet.addEventListener('pointerup', event => {
  if (!fingers.delete(event.pointerId)) return;
  const ended = drag;
  if (ended?.twoFingers) { if (!fingers.size) drag = null; return; }
  drag = null;
  if (!ended) return;
  if (ended.isMoving) return changed();
  if (ended.box) {
    if (ended.box.w >= 1 && ended.box.h >= 1) put(ended.box);
    return drawMaker();
  }
  if (ended.hasMoved) return;
  // A tap: choose something, or put it down
  if (tool === 'hand') {
    chosen = thingAt(ended.place);
    drawMakerParts();
    return drawMaker();
  }
  const { w = 0, h = 0 } = THINGS[tool];
  put({ x: snap(ended.place.x - w / 2), y: snap(ended.place.y - h / 2), ...(THINGS[tool].grows && { w, h }) });
});
sheet.addEventListener('pointercancel', event => {
  fingers.delete(event.pointerId);
  if (drag?.isMoving) undo();
  drag = null;
});

function put(place) {
  // There is only one boss, so a tap moves him
  const old = tool === 'collector' && making.things.find(({ kind }) => kind === tool);
  if (old) {
    remember();
    chosen = fitThing(making, Object.assign(old, place));
    return changed();
  }
  if (!canAdd(making, tool)) return tell(t(tool === 'border' ? 'enoughStreets' : 'mapFull'));
  const borders = making.things.filter(({ kind }) => kind === 'border');
  if (tool === 'border' && borders.some(({ y }) => Math.abs(y - place.y) < 4)) return tell(t('borderTooClose'));
  add({ kind: tool, ...place, ...(tool === 'border' && { look: STREET_LOOKS[Math.min(3, borders.length + 1)] }), ...(tool === 'car' && { colour: making.things.length % CARS_IN_COLOUR }) });
}

sheet.addEventListener('wheel', event => {
  event.preventDefault();
  zoomAt(pointOf(event), Math.exp(-event.deltaY / 400));
}, { passive: false });
for (const [id, factor] of [['zoom-in', 1.4], ['zoom-out', 1 / 1.4]]) {
  find(id).addEventListener('click', () => zoomAt({ x: sheet.clientWidth / 2, y: sheet.clientHeight / 2 }, factor));
}
window.addEventListener('resize', () => { if (view === 'maker') drawMaker(); });

document.addEventListener('keydown', event => {
  if (view !== 'maker' || document.querySelector('dialog[open]') || event.target.matches('input, select, textarea')) return;
  if ((event.ctrlKey || event.metaKey) && event.key === 'z') { event.preventDefault(); return undo(); }
  if (!chosen) return;
  if (event.key === 'Delete' || event.key === 'Backspace') return removeChosen();
  const way = { ArrowLeft: [-GRID, 0], ArrowRight: [GRID, 0], ArrowUp: [0, -GRID], ArrowDown: [0, GRID] }[event.key];
  if (!way) return;
  event.preventDefault();
  remember();
  Object.assign(chosen, { x: (chosen.x ?? 0) + way[0], y: chosen.y + way[1] });
  fitThing(making, chosen);
  changed();
});

/* ---------- The buttons at the top ---------- */

find('maker-home').addEventListener('click', () => show('home'));
find('undo-button').addEventListener('click', undo);
find('try-button').addEventListener('click', () => { wakeSound(); newGame('tryMap', 'medium'); });
// Shows where the first problem is
find('maker-check').addEventListener('click', () => {
  const thing = problems[0]?.thing;
  if (!thing) return;
  chosen = thing;
  tool = 'hand';
  Object.assign(sight, { x: thing.x, y: thing.y });
  drawMakerParts();
  drawMaker();
});

/* ---------- The pop-up about the whole map ---------- */

find('map-button').addEventListener('click', () => {
  drawMapDialog();
  find('map-dialog').showModal();
});

function drawMapDialog() {
  find('map-name').value = making.name ?? '';
  find('map-width').value = making.width;
  find('map-height').value = making.height;
  find('map-street').value = making.streetName ?? '';
  find('map-street').placeholder = t(making.look);
  find('map-look').innerHTML = STREET_LOOKS.map(name => `<option value="${name}"${name === making.look ? ' selected' : ''}>${t(name + 'Look')}</option>`).join('');
  for (const id of ['map-empty', 'map-copy']) find(id).textContent = t(id === 'map-empty' ? 'newEmpty' : 'copyOldTown');
}

for (const [id, name] of [['map-name', 'name'], ['map-street', 'streetName'], ['map-look', 'look']]) {
  find(id).addEventListener('change', () => {
    remember();
    making[name] = find(id).value.trim() || undefined;
    changed();
    drawMapDialog();
  });
}
for (const [id, name] of [['map-width', 'width'], ['map-height', 'height']]) {
  find(id).addEventListener('change', () => {
    const value = Number(find(id).value), before = making[name];
    if (Number.isFinite(value) && value > 0) {
      remember();
      const { width, height } = readMap({ ...making, game: MAP_GAME, [name]: value });
      // The safe house is at the bottom, so more height is added at the top
      for (const thing of making.things) thing.y += height - making.height;
      making.things = making.things.filter(({ y }) => y > -1);
      Object.assign(making, { width, height });
      for (const thing of making.things) fitThing(making, thing);
      if (making[name] !== before) lookAtWhole();
      chosen = null;
      changed();
    }
    drawMapDialog();
  });
}

// Another map takes the place of this one, so these buttons ask for a second tap. Undo brings the old one back too.
function replaceMap(button, make) {
  if (button.textContent !== t('replacesMap')) { button.textContent = t('replacesMap'); return; }
  useMap(make());
  find('map-dialog').close();
}
function useMap(file) {
  remember();
  making = file;
  chosen = null;
  tool = 'hand';
  lookAtWhole();
  changed();
}
find('map-empty').addEventListener('click', () => replaceMap(find('map-empty'), emptyMap));
find('map-copy').addEventListener('click', () => replaceMap(find('map-copy'), () => fileOfMap(OLD_TOWN)));

/* ---------- Sharing and opening ----------
   A map is a small text. You can save it as a file, or copy it and send it in any message. */

find('map-share').addEventListener('click', () => {
  find('map-dialog').close();
  find('map-text').value = writeMap(making);
  find('share-message').textContent = '';
  find('share-dialog').showModal();
});
find('share-save').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([writeMap(making)], { type: 'application/json' }));
  link.download = (making.name ?? 'loose-ends-map').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase() + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
});
find('share-copy').addEventListener('click', async () => {
  const text = find('map-text');
  try { await navigator.clipboard.writeText(text.value); } catch { text.select(); document.execCommand('copy'); }    // the old way, for browsers that refuse the new one
  find('share-message').textContent = t('copied');
});
find('share-file').addEventListener('change', async () => {
  const [file] = find('share-file').files;
  if (!file) return;
  find('map-text').value = await file.text();
  find('share-file').value = '';               // so that the same file can be opened again
  openText();
});
find('share-open').addEventListener('click', openText);

function openText() {
  const file = readMap(find('map-text').value);
  if (!file) { find('share-message').textContent = t('notAMap'); return; }
  useMap(file);
  find('share-dialog').close();
  tell(t('mapOpened'));
}

// The first start is here, because screen.js needs everything above for it
start();
