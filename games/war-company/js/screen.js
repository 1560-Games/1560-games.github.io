/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch around the map: planning, watching and the report.
  The pattern is always the same: a tap changes something, and then draw() brings the whole screen up to date.
  The drawing on the map itself is in draw-map.js.
*/

const find = id => document.getElementById(id);
const SOUNDS = {
  gun:    { hiss: 2600, time: .04, volume: .03 },
  cannon: { hiss: 500, time: .16, volume: .12 },
  rocket: { hiss: 1300, time: .22, volume: .07 },
  shell:  { hiss: 260, time: .3, volume: .16 },
  lost:   { tone: [220, 70], time: .3, volume: .06, shape: 'triangle' },
  beaten: { hiss: 380, time: .35, volume: .14 },
  done:   { tone: [523, 1046], time: .35, volume: .07, shape: 'triangle' },
  failed: { tone: [300, 120], time: .5, volume: .06, shape: 'triangle' }
};

// 'home', 'contract' (a single one), 'campaign' (the headquarters, see hq-screen.js) or 'mission' (a contract in a campaign)
let view = 'home';
const isOnMap = () => view === 'contract' || view === 'mission';
let chosen = 0;          // the squad you are planning, from 0 to 3
let battle = null;       // the battle you are watching, or null while you plan
let watch = null;        // { isPaused, speed, wait, effects, message, moment }

const canvas = find('map'), pen = canvas.getContext('2d');

/* ---------- The whole screen ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('hq').hidden = view !== 'campaign';
  find('game').hidden = !isOnMap();
  // The pop-ups of a campaign look like the headquarters
  document.body.classList.toggle('hq-look', view === 'campaign' || view === 'mission');
  if (view === 'home') return drawHome();
  if (view === 'campaign') return drawHq();
  find('mode-title').textContent = t('contractNumber', { number: game.number });
  find('plan-tools').hidden = Boolean(battle);
  find('watch-tools').hidden = !battle;
  if (battle) drawWatchTools();
  else drawPlanTools();
  fitMap();
  drawMap();
}

function drawHome() {
  find('mode-list').innerHTML = Object.keys(MODES).map(mode => {
    const saved = readSavedGame(mode), name = t(mode);
    const text = !saved ? t(MODES[mode].about) : saved.company ? t('describeCampaign', { week: saved.company.week, cash: whole(saved.company.cash), taken: saved.company.taken.length }) : t('describeSaved', { level: t(saved.level), number: saved.number });
    return `<li class="mode">
      <div><h2>${name}</h2><p>${text}</p></div>
      ${saved ? `<button class="new" data-new="${mode}" aria-label="${t(saved.company ? 'newCampaign' : 'newContract')}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(saved ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');
}

// The canvas fills the stage. It has its own number of pixels, more than the page on a sharp screen.
const sharpness = () => Math.min(3, devicePixelRatio || 1);
const viewNow = () => viewOf(canvas.clientWidth, canvas.clientHeight);          // see camera.js
function fitMap() {
  const wide = Math.round(canvas.clientWidth * sharpness()), high = Math.round(canvas.clientHeight * sharpness());
  if (canvas.width !== wide || canvas.height !== high) Object.assign(canvas, { width: wide, height: high });
}
new ResizeObserver(() => { if (isOnMap()) { fitMap(); drawMap(); } }).observe(find('stage'));

const CLOSE_UP = 80;    // pixels per square of the picture of the ground once you zoom in: sharp enough, and not too big for a phone

function drawMap() {
  if (!canvas.width || !canvas.height) return;
  const map = currentMap(), { scale: size, left, top } = viewNow(), scale = size * sharpness(), whole = scale / camera.zoom;
  setSquareSize(size);
  find('zoom-button').setAttribute('aria-pressed', camera.zoom > 1);
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, canvas.width, canvas.height);
  pen.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
  pen.save();
  box(pen, 0, 0, WIDE, HIGH, 10 / size);
  pen.clip();
  pen.drawImage(groundOf(map, camera.zoom > 1 ? Math.max(whole, CLOSE_UP) : whole), 0, 0, WIDE, HIGH);
  if (battle) {
    const { moment, effects, wait } = watch;
    drawBattle(pen, battle, { part: battle.over ? 1 : wait / STEP, effects, showAll: Boolean(moment) || battle.over, ring: moment });
  } else drawPlan(pen, map, { paths: game.plan.map(pathOf), chosen, plan: game.plan, known: knownGroups(), cursor });
  pen.restore();
}

/* ---------- Planning ---------- */

const knownGroups = () => new Set([...currentMap().groups.flatMap(({ isKnown }, i) => (isKnown ? [i] : [])), ...game.found]);

// The way a squad really takes. Finding it costs some time, so the last one per squad is kept.
const keptPaths = [];
function pathOf(squad, i) {
  if (!followsRoute(squad) || !squad.route.length || !squad.machines.length) return null;
  const map = currentMap(), body = pathBody(squad.machines), key = [game.level, game.number, body, JSON.stringify(squad.route)].join();
  if (keptPaths[i]?.key !== key) keptPaths[i] = { key, path: makePath(map, body, startOf(i), squad.route) };
  return keptPaths[i].path;
}

const orderName = ({ order, leader }) => t(order, { n: (leader ?? 0) + 1 });

function drawPlanTools() {
  const squad = game.plan[chosen];
  find('top-text').textContent = t('moneyLeft', { left: moneyLeft() });
  drawTargets(currentMap().targets.map(target => ({ ...target, state: 'open', progress: 0 })));
  find('squads').innerHTML = game.plan.map((each, i) => `<button data-squad="${i}" aria-pressed="${i === chosen}">${t('squad', { n: i + 1 })}<small>${each.machines.length ? orderName(each) : '–'}</small></button>`).join('');
  const army = find('army-button');
  if (squad.machines.length) army.replaceChildren(...squad.machines.map(id => makeIcon(id)));
  else army.textContent = t('noMachines');
  army.setAttribute('aria-label', t('chooseMachines') + ': ' + squad.machines.map(nameOf).join(', '));
  find('order-text').textContent = orderName(squad);
  find('undo-button').disabled = !game.past.length;
  find('start-button').disabled = !canStart();
  find('note').textContent = planNote(squad);
}

// The owl gives one line of advice: what is still missing, or what the scouts know
function planNote(squad) {
  const n = chosen + 1, map = currentMap(), main = map.targets[0];
  if (moneyLeft() < 0) return t('overBudget', { over: -moneyLeft() });
  if (!squad.machines.length) return t('noteMachines', { n });
  if (squad.order === 'reserve') return t('noteReserve', { n });
  if (squad.order === 'escort') return t('noteEscort', { n, other: squad.leader + 1 });
  if (!squad.route.length) return t('noteRoute', { n });
  const hasRobots = game.plan.some(({ machines }) => machines.some(id => kindOf(id).body === 'robot'));
  if (main.how === 'take' && !hasRobots) return t('noteRobots', { target: t(main.kind) });
  // Siege guns shoot much further than they see
  const seesFar = game.plan.some(({ machines }) => machines.some(id => kindOf(id).sight >= 6));
  const gun = squad.machines.map(kindOf).find(({ digs }) => digs);
  if (gun && !seesFar) return t('noteSiege', { sight: number(gun.sight), range: number(gun.range), dug: number(gun.digs) });
  return t('noteScouted', { n: knownGroups().size, all: map.groups.length });
}

function drawTargets(targets) {
  find('targets').innerHTML = targets.map(({ kind, how, main, state, progress }) =>
    `<li class="${state}" style="--part: ${state === 'open' ? Math.round(progress * 100) : 0}%"><i></i><b>${main ? '★ ' : ''}${t(kind)}</b><small>${t(state === 'open' ? how : 'state_' + state)}</small></li>`).join('');
}

/* ---------- Fingers on the map ----------
   One finger: a tap adds a point to the route of the chosen squad, or takes away the point you tap. A drag from a squad
   draws a new route, from the arrow it makes the route longer, and from a point it moves that point. Anywhere else a
   drag moves the map, so that it never spoils a route. Two fingers always zoom. */

const fingers = new Map();               // where each finger is on the canvas, in pixels
let drag = null, pinch = null, cursor = null;
const MANY_POINTS = 40, NEAR = 26, EDGE = 34;      // NEAR: this many pixels beside a point still counts as on it

const pointOf = event => { const place = canvas.getBoundingClientRect(); return { x: event.clientX - place.left, y: event.clientY - place.top }; };
const placeAt = point => { const limit = (value, most) => Math.min(most - .1, Math.max(.1, value)), { x, y } = placeIn(viewNow(), point); return { x: limit(x, WIDE), y: limit(y, HIGH) }; };
const rounded = ({ x, y }) => ({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
// Close to a target you mean the target itself
const snapped = place => { const target = currentMap().targets.find(each => distance(each, place) < 1.2); return rounded(target ?? place); };
const canRoute = squad => Boolean(squad.machines.length) && followsRoute(squad);

// Where a squad really drives to: a point in a building or a rock moves to the nearest free square
const onPath = (stop, squad) => middleOf(nearestSquare(currentMap(), pathBody(squad.machines), stop));

function addStop(place) {
  const { route } = game.plan[chosen];
  if (route.length < MANY_POINTS) route.push(rounded(place));
}
function moveCamera(place, point, zoom) { putUnder(place, point, canvas.clientWidth, canvas.clientHeight, zoom); drawMap(); }

// What a finger at this place takes hold of
function whatIsAt(place) {
  if (battle) return { what: 'map' };
  const near = NEAR / viewNow().scale, squad = game.plan[chosen], path = pathOf(squad, chosen);
  if (path && distance(pointAt(path, path.length), place) < near) return { what: 'arrow' };
  const at = canRoute(squad) ? squad.route.slice(0, -1).map(stop => distance(onPath(stop, squad), place)) : [], nearest = Math.min(...at);
  if (nearest < near) return { what: 'stop', stop: at.indexOf(nearest) };
  const start = game.plan.findIndex((_, i) => Math.abs(place.x - startOf(i).x) < 2.5 && place.y > START_ROW - .3);
  return start >= 0 ? { what: 'squad', squad: start } : { what: 'map' };
}

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  const point = pointOf(event), place = placeAt(point);
  fingers.set(event.pointerId, point);
  try { canvas.setPointerCapture(event.pointerId); } catch { /* the finger is already gone */ }
  if (fingers.size > 1) {
    if (drag && !battle) game.plan[chosen].route = drag.before;  // the first finger did not mean to draw
    drag = null;
    return startPinch();
  }
  const held = whatIsAt(place);
  if (held.what === 'squad') chosen = held.squad;
  cursor = null;
  drag = { ...held, point, place, last: place, isTap: true, before: battle ? null : [...game.plan[chosen].route] };
  if (!battle) draw();
});

function startPinch() {
  const [a, b] = fingers.values(), middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  pinch = { long: Math.max(20, distance(a, b)), zoom: camera.zoom, place: placeIn(viewNow(), middle) };
  draw();
}

canvas.addEventListener('pointermove', event => {
  if (!fingers.has(event.pointerId)) return;
  const point = pointOf(event);
  fingers.set(event.pointerId, point);
  if (pinch && fingers.size > 1) {
    const [a, b] = fingers.values();
    return moveCamera(pinch.place, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, pinch.zoom * distance(a, b) / pinch.long);
  }
  if (drag) dragTo(point);
});

function dragTo(point) {
  const squad = battle ? null : game.plan[chosen];
  if (drag.isTap) {
    if (distance(point, drag.point) < 9) return;
    drag.isTap = false;
    if (drag.what === 'squad' && canRoute(squad)) squad.route = [];
  }
  drag.now = point;
  if (drag.what === 'map') return moveCamera(drag.place, point);
  if (!canRoute(squad)) return;
  const place = placeAt(point);
  if (drag.what === 'stop') squad.route[drag.stop] = rounded(place);
  // While drawing, skip what this squad cannot drive through: it finds its own way around that
  else if (distance(place, drag.last) >= Math.max(1, 1.8 / camera.zoom) && distance(onPath(place, squad), place) < .71) { addStop(place); drag.last = place; }
  draw();
}

// Zoomed in, and drawing close to the edge: the map moves along
function followFinger(seconds) {
  if (!drag?.now || drag.what === 'map' || camera.zoom === 1) return;
  const { now } = drag, { clientWidth, clientHeight } = canvas, push = (at, all) => (at < EDGE ? -1 : at > all - EDGE ? 1 : 0);
  const dx = push(now.x, clientWidth), dy = push(now.y, clientHeight), { x, y } = camera;
  if (!dx && !dy) return;
  const step = seconds * 260 / viewNow().scale;
  moveCamera({ x: x + dx * step, y: y + dy * step }, { x: clientWidth / 2, y: clientHeight / 2 });
  if (camera.x !== x || camera.y !== y) dragTo(now);
}

function endTouch(event) {
  if (!fingers.delete(event.pointerId)) return;
  if (pinch) { if (!fingers.size) pinch = null; return; }        // the last finger of two does not draw or move
  if (!drag) return;
  const { isTap, what, stop, now, last, before } = drag, squad = battle ? null : game.plan[chosen];
  drag = null;
  if (battle) return;
  if (event.type === 'pointercancel') squad.route = before;
  else if (canRoute(squad)) {
    if (isTap && what === 'map') addStop(snapped(placeAt(pointOf(event))));
    else if (isTap && what === 'stop') squad.route.splice(stop, 1);
    else if (!isTap && what === 'stop') squad.route[stop] = snapped(squad.route[stop]);
    else if (!isTap && now && what !== 'map') {
      // The route ends exactly where the finger went up
      const end = placeAt(now);
      if (distance(end, last) < 1 && squad.route.length > 1) squad.route.pop();
      addStop(snapped(end));
    }
    rememberRoute(chosen, before);
  }
  saveGame();
  draw();
}
canvas.addEventListener('pointerup', endTouch);
canvas.addEventListener('pointercancel', endTouch);

canvas.addEventListener('wheel', event => {
  event.preventDefault();
  if (drag) return;
  const point = pointOf(event);
  moveCamera(placeIn(viewNow(), point), point, camera.zoom * Math.exp(-event.deltaY * (event.deltaMode ? .05 : .002)));
}, { passive: false });

// The button: closer to where you are working, or back to the whole map
function toggleZoom() {
  if (camera.zoom > 1) showWholeMap();
  else if (battle) {
    const own = battle.units.filter(unit => !unit.side && isAlive(unit)), busy = own.find(({ target }) => target) ?? own[0];
    lookAt(busy ?? WHOLE_MAP, 2.5);
  } else lookAt(game.plan[chosen].route.at(-1) ?? startOf(chosen), 2.5);
  drawMap();
}
const showWholeMap = () => Object.assign(camera, WHOLE_MAP);
const lookAt = (place, zoom) => putUnder(place, { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 }, canvas.clientWidth, canvas.clientHeight, zoom);
find('zoom-button').addEventListener('click', toggleZoom);

canvas.addEventListener('keydown', event => {
  const steps = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, squad = game.plan[chosen];
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if ('+=-'.includes(event.key)) {
    event.preventDefault();
    lookAt(cursor ?? camera, camera.zoom * (event.key === '-' ? 1 / 1.4 : 1.4));
    return drawMap();
  }
  if (battle) return;
  const before = [...squad.route];
  if (steps[event.key]) {
    const [dx, dy] = steps[event.key], { x, y } = cursor ?? squad.route.at(-1) ?? startOf(chosen);
    if (isInside(x + dx, y + dy)) { cursor = { x: x + dx, y: y + dy }; if (camera.zoom > 1) lookAt(cursor, camera.zoom); }
  } else if (event.key === 'Enter' && cursor && canRoute(squad)) addStop(snapped(cursor));
  else if (event.key === 'Backspace') squad.route.pop();
  else if (event.key >= '1' && event.key <= String(SQUADS)) { chosen = event.key - 1; cursor = null; }
  else return;
  event.preventDefault();
  if (squad === game.plan[chosen]) rememberRoute(chosen, before);
  saveGame();
  draw();
});

find('squads').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  chosen = Number(button.dataset.squad);
  cursor = null;
  draw();
  find('squads').children[chosen].focus();
});
find('undo-button').addEventListener('click', () => { chosen = undoRoute() ?? chosen; cursor = null; draw(); });

/* ---------- Choosing machines and an order ---------- */

function machineRow(id, extra = '') {
  const item = document.createElement('li');
  item.dataset.machine = id;
  item.append(makeIcon(id));
  item.insertAdjacentHTML('beforeend', `<div><b>${safe(nameOf(id))} · ${kindOf(id).price}</b><small>${t('about_' + (kindOf(id).frame ?? id))}</small></div>${extra}<dl>${machineFacts(id)}</dl>`);
  return item;
}

const number = value => value.toLocaleString(language, { maximumFractionDigits: 1 });
const perSecond = ({ damage, reload }) => damage / reload;
// The best of the machines you can send now
function bestNumbers() {
  const kinds = Object.values(army), most = numberOf => Math.max(1, ...kinds.map(numberOf));
  return { health: most(kind => kind.health), speed: most(kind => kind.speed), sight: most(kind => kind.sight), range: most(reachOf), damage: most(kind => (kind.weapon ? perSecond(kind) : 0)) };
}

// The six numbers of a machine. The bar compares it with the best machine.
function machineFacts(id) {
  const kind = kindOf(id), best = bestNumbers(), fact = (name, value, text, part = Math.min(1, value / best[name])) => `<div style="--part: ${Math.round(part * 100)}%"><dt>${t('fact_' + name)}</dt><dd>${text}</dd></div>`;
  return [
    fact('health', kind.health, number(Math.round(kind.health))),
    kind.repairs ? fact('repairs', kind.repairs, t('perSecond', { amount: number(kind.repairs) }), Math.min(1, kind.repairs / best.damage)) : fact('damage', perSecond(kind), t('perSecond', { amount: number(perSecond(kind)) })),
    fact('armour', 0, t('armour_' + kind.armour), { heavy: 1, robot: .4, light: .4, air: .4 }[kind.armour]),
    fact('speed', kind.speed, number(kind.speed)),
    fact('range', reachOf(kind), kind.digs ? `${number(kind.range)} → ${number(kind.digs)}` : number(kind.range)),
    fact('sight', kind.sight, number(kind.sight))
  ].join('');
}

// How much of its damage each weapon does to each kind of armour
function weaponTable() {
  const armours = ['robot', 'light', 'heavy', 'air', 'building'];
  return `<thead><tr><th></th>${armours.map(name => `<th scope="col">${t('armour_' + name)}</th>`).join('')}</tr></thead><tbody>${Object.entries(HURTS).map(([weapon, hurts]) =>
    `<tr><th scope="row">${t('weapon_' + weapon)}</th>${armours.map(name => `<td class="${hurts[name] > 1 ? 'strong' : hurts[name] < .5 ? 'weak' : ''}">${Math.round(hurts[name] * 100)}%</td>`).join('')}</tr>`).join('')}</tbody>`;
}

function openArmy() {
  find('facts-note').textContent = t('factsNote', { wide: WIDE });
  find('army-title').textContent = t('squad', { n: chosen + 1 });
  find('machine-list').replaceChildren(...Object.keys(army).map(id => machineRow(id,
    `<button data-change="-1" aria-label="${t('removeMachine', { name: safe(nameOf(id)) })}">−</button><output></output><button data-change="1" aria-label="${t('addMachine', { name: safe(nameOf(id)) })}">+</button>`)));
  updateArmy();
  find('army-dialog').showModal();
}
function updateArmy() {
  const { machines } = game.plan[chosen], left = moneyLeft();
  find('army-money').textContent = t('armyMoney', { n: machines.length, left });
  for (const item of find('machine-list').children) {
    const id = item.dataset.machine, count = machines.filter(each => each === id).length, [less, more] = item.querySelectorAll('button');
    item.querySelector('output').textContent = count;
    less.disabled = !count;
    more.disabled = machines.length >= PER_SQUAD || left < kindOf(id).price;
  }
}
find('army-button').addEventListener('click', openArmy);
find('machine-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.machine;
  if (button.dataset.change === '1') addMachine(chosen, id);
  else removeMachine(chosen, id);
  updateArmy();
  draw();
});

find('order-button').addEventListener('click', () => {
  const now = game.plan[chosen];
  const choices = ORDERS.flatMap(order => (order === 'escort' ? canEscort(chosen).map(leader => [order, leader]) : [[order, null]]));
  find('order-title').textContent = t('orderFor', { n: chosen + 1 });
  find('order-list').innerHTML = choices.map(([order, leader]) =>
    `<button data-order="${order}" data-leader="${leader ?? ''}" aria-pressed="${now.order === order && now.leader === leader}"><b>${orderName({ order, leader })}</b><small>${t('about_' + order, { n: (leader ?? 0) + 1 })}</small></button>`).join('');
  find('order-dialog').showModal();
});
find('order-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { order, leader } = button.dataset;
  giveOrder(chosen, order, leader === '' ? null : Number(leader));
  find('order-dialog').close();
  draw();
});

/* ---------- Watching ---------- */

function newWatch(moment = null) {
  battle = makeBattle(currentMap(), game.plan);
  watch = { isPaused: false, speed: moment ? 1 : settings.speed, wait: 0, effects: [], message: t('see_start'), heard: 0, moment };
  rememberPlaces();
  showWholeMap();
}
function startBattle() {
  if (battle || !canStart() || game.company?.isFought) return;
  if (game.company) fightMission();
  newWatch();
  draw();
}
const rememberPlaces = () => { for (const unit of battle.units) { unit.oldX = unit.x; unit.oldY = unit.y; } };

// Shows a moment from the report again: play up to a little before it without drawing, and then on.
function watchMoment() {
  const { moment } = game.report;
  find('report-dialog').close();
  newWatch(moment);
  while (!battle.over && battle.time < moment.time - 2) playStep(battle);
  Object.assign(watch, { heard: battle.events.length, message: t('decidingMoment') });
  lookAt(moment, 2);
  rememberPlaces();
  draw();
}

function drawWatchTools() {
  find('top-text').textContent = formatTime(Math.floor(battle.time));
  drawTargets(battle.targets);
  find('note').textContent = watch.message;
  find('pause-icon').setAttribute('d', watch.isPaused ? 'M8 5l11 7-11 7z' : 'M9 6v12M15 6v12');
  find('pause-text').textContent = t(watch.isPaused ? 'goOn' : 'pause');
  find('skip-text').textContent = t(watch.moment ? 'toReport' : 'toEnd');
  for (const button of find('watch-tools').querySelectorAll('[data-speed]')) button.setAttribute('aria-pressed', Number(button.dataset.speed) === watch.speed);
}

// One step of the battle, with what you see and hear of it
function watchStep() {
  rememberPlaces();
  playStep(battle);
  const isShown = unit => !unit.side || unit.isSeen || !unit.squad || watch.moment;
  for (const { from, to, weapon, side, unit } of battle.shots) {
    if (!isShown(unit) && !battle.units.some(each => !each.side && isAlive(each) && distance(each, to) < 1.5)) continue;
    watch.effects.push({ type: weapon, age: 0, from, to, side });
    if (weapon !== 'gun') watch.effects.push({ type: 'burst', age: -LIVES[weapon], x: to.x, y: to.y, size: weapon === 'shell' ? 2 : 1 });
    playSound(weapon);
  }
  for (; watch.heard < battle.events.length; watch.heard++) tellEvent(battle.events[watch.heard]);
}

function tellEvent({ type, unit, squad, other, kind, x, y }) {
  if (type === 'lost') {
    const isOwn = !unit.side;
    watch.effects.push({ type: 'wreck', age: 0, x, y, size: unit.squad ? 1 : 2.2 });
    playSound(isOwn ? 'lost' : 'beaten');
    if (unit.squad && (isOwn || unit.isSeen)) watch.message = t(isOwn ? 'see_lost' : 'see_beaten', { n: unit.squad.number + 1, machine: nameOf(unit.id) });
  } else if (type === 'done' || type === 'failed') { watch.message = t('see_' + type, { target: t(kind) }); playSound(type); }
  else if (type !== 'over') watch.message = t('see_' + type, { n: squad + 1, other: other + 1 });
}

let lastTime = 0;
function onFrame(time) {
  const passed = Math.min(.1, (time - lastTime) / 1000);         // after a pause of the phone: go on where we were
  lastTime = time;
  requestAnimationFrame(onFrame);
  moveCity(time);
  followFinger(passed);
  if (view === 'home' || !battle || watch.isPaused || document.hidden || document.querySelector('dialog[open]')) return;
  const seconds = passed * watch.speed;
  watch.wait += seconds;
  while (watch.wait >= STEP && !battle.over) { watch.wait -= STEP; watchStep(); }
  for (const effect of watch.effects) effect.age += seconds;
  watch.effects = watch.effects.filter(({ type, age }) => age < LIVES[type]);
  drawWatchTools();
  drawMap();
  if (watch.moment) { if (battle.over || battle.time > watch.moment.time + WINDOW + 1) backToReport(); }
  else if (battle.over) finishWatching();
}

let endTimer;
function finishWatching() {
  watch.isPaused = true;
  const report = endBattle(battle), over = battle;
  playSound(report.won ? 'done' : 'failed');
  // Leave the last picture for a moment before the report covers it
  clearTimeout(endTimer);
  endTimer = setTimeout(() => { if (battle === over && isOnMap()) backToReport(); }, 900);
}

function skipToEnd() {
  if (watch.moment || battle.over) { clearTimeout(endTimer); return backToReport(); }
  while (!battle.over) playStep(battle);
  watch.effects = [];
  endBattle(battle);
  backToReport();
}

function backToReport() {
  battle = watch = null;
  showWholeMap();
  draw();
  showReport();
}

find('start-button').addEventListener('click', startBattle);
find('skip-button').addEventListener('click', skipToEnd);
find('pause-button').addEventListener('click', () => { if (!battle.over) { watch.isPaused = !watch.isPaused; draw(); } });
find('watch-tools').addEventListener('click', event => {
  const button = event.target.closest('[data-speed]');
  if (!button) return;
  watch.speed = Number(button.dataset.speed);
  if (!watch.moment) { settings.speed = watch.speed; save(SETTINGS_KEY, settings); }
  draw();
});

/* ---------- The report ---------- */

const signed = amount => (amount > 0 ? '+' : amount < 0 ? '−' : '') + Math.abs(amount);

function showReport() {
  const { won, profit, targets, moment, lines, sent, lost, beaten, star } = game.report;
  find('report-title').textContent = t(won ? 'won' : 'lostBattle');
  find('report-profit').textContent = t(profit < 0 ? 'loss' : 'profit', { n: Math.abs(profit) });
  find('report-targets').innerHTML = targets.map(({ kind, state }, i) =>
    `<li class="${state}"><b aria-hidden="true">${state === 'done' ? '✓' : '✗'}</b><span>${i ? '' : '★\u00a0'}${t(kind)}</span><small>${t('state_' + state)}</small></li>`).join('');
  find('report-moment').textContent = t(moment.why, { n: moment.squad === null ? '' : moment.squad + 1, place: t('at_' + moment.place), by: moment.by ? nameOf(moment.by) : '' });
  find('report-money').innerHTML = Object.entries(lines).map(([name, amount]) => `<tr><td>${t('money_' + name)}</td><td>${signed(amount)}</td></tr>`).join('');
  find('report-losses').textContent = [t('losses', { sent, lost, beaten }), star ? t('star', { machine: nameOf(star) }) : '', game.best === null ? '' : t('bestHere', { n: game.best })].filter(Boolean).join(' ');
  // In a campaign you cannot try again, so there is only the way back to headquarters
  find('again-button').hidden = Boolean(game.company);
  find('next-button').textContent = t(game.company ? 'toHeadquarters' : 'nextContract');
  find('next-button').className = game.company ? 'main-button' : 'plain-button';
  find('report-dialog').showModal();
  find('report-dialog').scrollTop = 0;
}
// Closed with the button or with the Back key of the phone, and not to watch the moment again
find('report-dialog').addEventListener('close', () => { if (view === 'mission' && !battle && game.company.isFought) backToHq(); });
find('moment-button').addEventListener('click', watchMoment);
find('again-button').addEventListener('click', () => { find('report-dialog').close(); draw(); });
find('next-button').addEventListener('click', () => {
  find('report-dialog').close();
  if (!game.company) openContract(game.level);
});

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#contract.
   That makes the Back button of the phone go to the start screen instead of closing the game. */

const PARENTS = { campaign: 'home', contract: 'home', mission: 'campaign' };
const behind = [];       // the screens of this game that are behind us in the browser's history, the last one on top

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    battle = watch = cursor = drag = pinch = null;               // a battle that was not over does not count
    fingers.clear();
    clearTimeout(endTimer);
    if (name === 'home') saveGame();
    const old = view;
    view = name;
    scrollTo(0, 0);
    if (location.hash !== hash) {
      if (behind.at(-1) === name) { behind.pop(); history.back(); }
      else if (PARENTS[old] === name) location.replace(hash || '#');
      else { behind.push(old); location.hash = hash; }
    } else if (behind.at(-1) === name) behind.pop();             // the browser went back by itself
  }
  draw();
}

function openContract(level) {
  startGame(level, nextNumber(level));
  chosen = 0;
  showWholeMap();
  show(game.mode);
}
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  game = saved;
  callUpArmy();
  chosen = 0;
  showWholeMap();
  if (!game.company?.isFought) { show(mode); return game.company?.isOver ? showBroke() : undefined; }
  // The game was closed before you had read the report
  show('mission');
  showReport();
}

// The browser calls this after Back or Forward
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return;       // we did this ourselves
  if (name === 'campaign' && view === 'mission') backToHq();
  else if (name === 'mission') continueGame('campaign');         // forward: to headquarters, where you choose a contract
  else if (isMode(name)) continueGame(name);
  else show('home');
});

find('home').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  const mode = button.dataset.play ?? button.dataset.new;
  if (!mode) return;
  if (button.dataset.play && readSavedGame(mode)) continueGame(mode);
  else askLevel(mode);
});

// For a new game: which level?
function askLevel(mode) {
  const isCampaign = mode === 'campaign';
  find('new-title').textContent = t(isCampaign ? 'newCampaign' : 'newContract');
  find('new-warning').textContent = t(isCampaign ? 'replacesCampaign' : 'replacesGame');
  find('new-warning').hidden = !readSavedGame(mode) || Boolean(readSavedGame(mode).company?.isOver);
  find('level-list').dataset.mode = mode;
  find('level-list').innerHTML = Object.entries(MODES[mode].levels).map(([level, { about, fee, budget, cash }]) =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(about, isCampaign ? { cash } : { number: nextNumber(level), fee, budget })}</small></button>`).join('');
  find('new-dialog').showModal();
}
find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  if (find('level-list').dataset.mode === 'contract') return openContract(button.dataset.level);
  startCampaign(button.dataset.level);
  show('campaign');
});

find('home-button').addEventListener('click', () => (view === 'mission' ? backToHq() : show('home')));
find('menu-button').addEventListener('click', () => {
  find('machine-rules').replaceChildren(...Object.keys(army).map(id => machineRow(id)));
  find('weapon-table').innerHTML = weaponTable();
  find('menu-dialog').showModal();
  find('menu-dialog').scrollTop = 0;
});
for (const button of document.querySelectorAll('[data-close]')) button.addEventListener('click', () => button.closest('dialog').close());

find('sound').checked = settings.sound;
find('sound').addEventListener('change', () => { settings.sound = find('sound').checked; save(SETTINGS_KEY, settings); });
document.addEventListener('pointerdown', wakeSound);
document.addEventListener('keydown', wakeSound);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
