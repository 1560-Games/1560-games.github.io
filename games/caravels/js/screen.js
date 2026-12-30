/*
  Caravels and Cannons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the two seas: drawing them, placing the ships, aiming and firing, and the secret folder.
  Everything around the seas is in board-match-screen.js. The top of that file says what these functions are for.
*/

/* ---------- The two seas ----------
   'other' is the sea you fire at, 'own' the one with your ships. One of them is large, see drawTable(). */

const SEAS = ['other', 'own'];
const seaOf = Object.fromEntries(SEAS.map(name => [name, find(name + '-sea')]));
const cells = { other: [], own: [] };    // one element per square

let isSwapped = false;                   // true while your own sea is the large one
const squareName = cell => rules.nameOf(game.table.size, cell).toUpperCase();

function buildSeas() {
  const { size } = game.table;
  if (cells.own.length === size ** 2) return;
  for (const name of SEAS) {
    const sea = seaOf[name], numbers = Array.from({ length: size }, (_, i) => i);
    sea.style.setProperty('--size', size);
    sea.querySelector('.columns').innerHTML = numbers.map(i => `<b>${'ABCDEFGHIJ'[i]}</b>`).join('');
    sea.querySelector('.rows').innerHTML = numbers.map(i => `<b>${i + 1}</b>`).join('');
    cells[name] = Array.from({ length: size ** 2 }, () => document.createElement(name === 'other' ? 'button' : 'i'));
    sea.querySelector('.squares').replaceChildren(...cells[name]);
  }
}

// A ship from above, with the bow on the right: 20 units per square
function shipPicture(length) {
  const wide = length * 20;
  if (length === 1) {
    return `<svg viewBox="0 0 20 20" aria-hidden="true"><path class="oar" d="M8 1V19M12 1V19"/><path class="hull" d="M3 10Q4 5 9 5.500Q15 6 18 10Q15 14 9 14.500Q4 15 3 10Z"/><path class="deck" d="M6 10Q7 7.500 10 8Q13 8.500 14.500 10Q13 11.500 10 12Q7 12.500 6 10Z"/></svg>`;
  }
  const masts = length - 1;
  const sails = Array.from({ length: masts }, (_, i) => {
    const x = 7 + (i + .5) * (wide - 20) / masts, half = i === Math.floor(masts / 2) ? 9 : 7.500;
    return `<path class="sail" d="M${x} ${10 - half}Q${x + 16} 10 ${x} ${10 + half}Q${x + 1} 10 ${x} ${10 - half}Z"/>`;
  }).join('');
  return `<svg viewBox="0 0 ${wide} 20" aria-hidden="true">
    <path class="hull" d="M2 6Q2 4 4 4H${wide - 13}Q${wide - 5} 5 ${wide - 1} 10Q${wide - 5} 15 ${wide - 13} 16H4Q2 16 2 14Z"/>
    <path class="deck" d="M8 6.500H${wide - 13}Q${wide - 8} 7 ${wide - 5} 10Q${wide - 8} 13 ${wide - 13} 13.500H8Z"/>${sails}</svg>`;
}

// Puts the ships in a sea. The elements stay the same as long as the ships are the same, so that you can drag them.
function drawShips(name, ships, classOf, tag) {
  const { size } = game.table, layer = seaOf[name].querySelector('.ships'), key = tag + ships.map(({ length }) => length);
  if (layer.dataset.shown !== key) {
    layer.dataset.shown = key;
    layer.innerHTML = ships.map(({ length }) => `<${tag} class="ship">${shipPicture(length)}</${tag}>`).join('');
  }
  ships.forEach((ship, i) => {
    const element = layer.children[i];
    element.className = `ship ${ship.down ? 'down' : ''} ${classOf(ship, i)}`;
    element.style.setProperty('--x', ship.at % size);
    element.style.setProperty('--y', Math.floor(ship.at / size));
    element.style.setProperty('--length', ship.length);
    if (tag === 'button') element.setAttribute('aria-label', [t('ship' + ship.length), squareName(ship.at), t(ship.down ? 'downward' : 'across')].join(', '));
  });
}

/* ---------- What is not final yet ----------
   Ships that you are still moving, and squares that you aim at. Nothing of it is saved until you press the button. */

let draft = { key: '' };

const isPlacingNow = () => !game.table.over && viewer === game.table.turn && rules.isPlacing(game.table);

function draftNow() {
  const { table, seed, place } = game, key = [game.mode, place ? place.table + place.round : seed, viewer, isPlacingNow(), table.shots[Math.max(viewer, 0)].length].join();
  if (draft.key !== key) draft = { key, ships: isPlacingNow() ? rules.randomFleet(table, Math.random) : [], aims: [] };
  // A hint may have fired one shot of a broadside already
  draft.aims = draft.aims.filter(cell => !table.aimed.includes(cell));
  return draft;
}

// Which ships of the draft lie where they may not?
const misplaced = ({ ships }) => ships.map(ship => !rules.fits(game.table, ship, ships.filter(other => other !== ship)));

// Several moves of the same person at once: only after the last one the screen follows
function actAll(moves) {
  if (!canAct()) return;
  if (game.place) return act(moves.join(' '));             // online they are one line
  for (const move of moves.slice(0, -1)) playMove(move);
  act(moves.at(-1));
}

function pressMain() {
  if (!canAct()) return;
  const now = draftNow();
  if (!isPlacingNow()) return now.aims.length === rules.shotsLeft(game.table) && actAll(now.aims.map(cell => rules.nameOf(game.table.size, cell)));
  if (misplaced(now).includes(true)) return;
  if (game.place) act(placeFleet(now.ships));
  else actAll(now.ships.map(ship => rules.shipToText(game.table, ship)));
}

function aimAt(cell) {
  if (!canAct() || isPlacingNow() || !allowedMoves().includes(rules.nameOf(game.table.size, cell))) return;
  const { aims } = draftNow(), left = rules.shotsLeft(game.table), { broadside } = game.table;
  hint = null;
  if (aims.includes(cell)) {
    if (!broadside) return pressMain();                    // the second tap on the same square
    aims.splice(aims.indexOf(cell), 1);
  } else {
    if (aims.length >= left) aims.shift();                 // too many: the oldest one goes
    aims.push(cell);
    if (settings.oneTap && !broadside) return pressMain();
  }
  draw();
}

/* ---------- Moving ships before the battle ---------- */

let drag = null;         // { ship, grabbed, x, y, moved }. grabbed: which square of the ship you hold

// Puts a ship on this column and row, or as near as it can be without sticking out
function moveShip(ship, x, y) {
  const { size } = game.table, most = size - ship.length;
  const at = Math.max(0, Math.min(ship.down ? size - 1 : most, x)) + Math.max(0, Math.min(ship.down ? most : size - 1, y)) * size;
  if (at === ship.at) return;
  ship.at = at;
  draw();
}

function turnShip(ship, grabbed) {
  const { size } = game.table, x = ship.at % size, y = Math.floor(ship.at / size), from = ship.at;
  if (ship.length === 1) return;
  ship.down = !ship.down;                                  // around the square that you tapped
  ship.at = -1;
  if (ship.down) moveShip(ship, x + grabbed, y - grabbed);
  else moveShip(ship, x - grabbed, y + grabbed);
  if (ship.at < 0) ship.at = from;
}

const shipUnder = event => {
  const element = event.target.closest('button.ship');
  return element && canAct() && isPlacingNow() ? draftNow().ships[[...element.parentElement.children].indexOf(element)] : null;
};

// The column and row under your finger
function squareUnder({ clientX, clientY }) {
  const { left, top, width } = seaOf.own.querySelector('.squares').getBoundingClientRect(), one = width / game.table.size;
  return [Math.floor((clientX - left) / one), Math.floor((clientY - top) / one)];
}

function connectShips() {
  const layer = seaOf.own.querySelector('.ships');
  layer.addEventListener('pointerdown', event => {
    const ship = shipUnder(event);
    if (!ship || drag) return;
    const [x, y] = squareUnder(event), { size } = game.table;
    const grabbed = Math.max(0, Math.min(ship.length - 1, ship.down ? y - Math.floor(ship.at / size) : x - ship.at % size));
    drag = { ship, grabbed, x: event.clientX, y: event.clientY, moved: false };
    event.target.closest('button').setPointerCapture(event.pointerId);
  });
  layer.addEventListener('pointermove', event => {
    if (!drag || !isPlacingNow()) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
    drag.moved = true;
    const [x, y] = squareUnder(event), { ship, grabbed } = drag;
    moveShip(ship, x - (ship.down ? 0 : grabbed), y - (ship.down ? grabbed : 0));
  });
  // The click comes after pointerup, and it has to know whether you dragged
  layer.addEventListener('click', event => {
    const ship = shipUnder(event), last = drag;
    drag = null;
    if (ship && !last?.moved) turnShip(ship, last?.grabbed ?? 0);
  });
  layer.addEventListener('pointerup', () => setTimeout(() => { drag = null; }));
  layer.addEventListener('pointercancel', () => { drag = null; });
  layer.addEventListener('keydown', event => {
    const ship = ARROWS[event.key] && shipUnder(event);
    if (!ship) return;
    event.preventDefault();
    event.stopPropagation();                               // otherwise the arrow goes to the next ship
    const { size } = game.table, [right, down] = ARROWS[event.key];
    moveShip(ship, ship.at % size + right, Math.floor(ship.at / size) + down);
  });
}

/* ---------- Drawing ---------- */

function drawTable() {
  buildSeas();
  const { table } = game, { size, over, islands, last, fog, aimed, shots, turn } = table, isHidden = covered || viewer < 0;
  const me = Math.max(viewer, 0), other = 1 - me, isPlacing = isPlacingNow() && !isHidden, now = draftNow();
  if (isHidden) dressFolder();

  const large = isPlacing || isSwapped ? 'own' : 'other';
  find('seas').className = `seas ${isPlacing ? 'placing' : ''} ${isHidden ? 'secret' : ''}`;
  for (const name of SEAS) {
    seaOf[name].classList.toggle('large', name === large);
    seaOf[name].querySelector('.swap').setAttribute('aria-label', t('enlarge', { name: t(name === 'own' ? 'yourSea' : 'otherSea') }));
    seaOf[name].querySelector('.swap').hidden = name === large;
  }

  // The squares. In your own sea the shots of the other player, in the other sea yours.
  const shownHint = hint === null || isPlacing ? -1 : rules.cellOf(size, hint);
  const isWaiting = Boolean(table.asked) && turn === other;                // online: your shot waits for an answer
  const aims = isHidden || isPlacing ? [] : isWaiting ? table.asked : [...aimed, ...(turn === me ? now.aims : [])];
  const free = canAct() && !isPlacing ? new Set(allowedMoves()) : new Set();
  for (const name of SEAS) {
    const target = name === 'own' ? me : other, shooter = 1 - target, fired = new Set(isHidden ? [] : shots[shooter]);
    const showsSunk = !fog || name === 'own' || over;
    const sunk = new Set(showsSunk && !isHidden ? table.ships[target].filter(ship => rules.isSunk(table, target, ship)).flatMap(ship => rules.cellsOf(size, ship)) : []);
    cells[name].forEach((element, cell) => {
      const isHit = fired.has(cell) && rules.isHit(table, target, cell), isAimed = (isWaiting ? name === 'other' : turn === shooter) && aims.includes(cell);
      const states = {
        land: islands.includes(cell), hit: isHit, miss: fired.has(cell) && !isHit, sunk: sunk.has(cell), aim: isAimed,
        last: !isHidden && last?.player === shooter && last.cells.includes(cell), hinted: name === 'other' && cell === shownHint
      };
      element.className = Object.keys(states).filter(state => states[state]).join(' ');
      if (name === 'own') return;
      element.disabled = !free.has(rules.nameOf(size, cell));
      const what = states.land ? 'isLand' : states.sunk ? 'isSunk' : isHit ? 'isHit' : states.miss ? 'isMiss' : isAimed ? 'isAimed' : 'notFired';
      element.setAttribute('aria-label', `${squareName(cell)}, ${t(what)}`);
    });
  }

  // The ships. Those of the other player only when they sank, or when the round is over.
  const wrong = isPlacing ? misplaced(now) : [];
  const isGone = player => ship => (rules.isSunk(table, player, ship) ? 'gone' : '');
  drawShips('own', isHidden ? [] : isPlacing ? now.ships : table.ships[me], isPlacing ? (_, i) => (wrong[i] ? 'wrong' : '') : isGone(me), isPlacing ? 'button' : 'span');
  const seen = table.ships[other].filter(ship => over || (!fog && rules.isSunk(table, other, ship)));
  drawShips('other', isHidden ? [] : seen, isGone(other), 'span');

  drawFleet(other, isHidden);
  drawButtons(isPlacing, now, wrong);
}

// The ships of the other player as a list, with a line through those that sank
function drawFleet(other, isHidden) {
  const { table } = game, gone = isHidden || table.fog ? [] : table.ships[other].filter(ship => rules.isSunk(table, other, ship)).map(({ length }) => length);
  const html = `<h2>${t(table.fog ? 'theirFleet' : 'toSink')}</h2><ul>${table.fleet.map(length => {
    const i = gone.indexOf(length);
    if (i >= 0) gone.splice(i, 1);
    return `<li class="${i >= 0 ? 'gone' : ''}" style="--length: ${length}" aria-label="${t('ship' + length)}${i >= 0 ? ', ' + t('isSunk') : ''}">${shipPicture(length)}</li>`;
  }).join('')}</ul>`;
  if (find('fleet').dataset.shown !== html) find('fleet').innerHTML = find('fleet').dataset.shown = html;
}

function drawButtons(isPlacing, now, wrong) {
  const isOn = canAct();
  find('tools').classList.toggle('placing', isPlacing);
  find('shuffle-button').hidden = !isPlacing;
  find('main-button').hidden = Boolean(game.table.over);
  find('main-button').textContent = t(isPlacing ? 'ready' : 'fire');
  find('main-button').disabled = !isOn || (isPlacing ? wrong.includes(true) : now.aims.length !== rules.shotsLeft(game.table));
}

/* ---------- Seeing the shots land ---------- */

async function showMove(move, before, isGone) {
  const { table } = game, { last } = table, count = shots => shots[0].length + shots[1].length;
  if (count(table.shots) === count(before.shots)) return;  // placing a ship, or aiming one shot of a broadside
  const mine = last.player === viewer, name = mine ? 'other' : 'own';
  if (mine) isSwapped = false;
  drawPlayers();
  drawTable();
  if (!prefersStill()) {
    // A cannonball comes down, and then you see what it hit
    await Promise.all(last.cells.map((cell, i) => {
      const element = cells[name][cell], ball = document.createElement('span'), isHit = last.hits.includes(cell);
      ball.className = 'ball';
      element.append(ball);
      element.classList.add('waiting');
      return ball.animate([{ scale: 3.5, opacity: 0, translate: '0 -160%' }, { scale: 1, opacity: 1, translate: '0 0' }], { duration: 420, delay: i * 170, easing: 'ease-in', fill: 'both' }).finished.then(() => {
        ball.remove();
        element.classList.remove('waiting');
        element.animate(isHit ? [{ scale: 1.9 }, { scale: .9 }, { scale: 1 }] : [{ scale: .4 }, { scale: 1.2 }, { scale: 1 }], { duration: 320, easing: 'ease-out' });
      });
    }));
  }
  if (isGone()) return;
  say(shotText(last));
  // Time to look, before the phone goes to the other player or the computer goes on
  await wait(game.people > 1 && table.turn !== viewer ? 1100 : settings.fast ? 200 : 450);
}

const pauseBefore = () => {
  const { table } = game;
  return rules.isPlacing(table) || table.aimed.length ? 0 : pause() * .7;
};

/* ---------- The secret folder ----------
   With two people on one phone this folder lies over the screen while the phone goes to the other player.
   It is the pop-up #pass-dialog from board-match-screen.js, with stamps on it. */

const STAMPS = ['stampEyes', 'stampStaff', 'stampBurn', 'stampPeek', 'stampAdmiral', 'stampGulls'];
let lastStamp = '';

function makeFolder() {
  const dialog = find('pass-dialog');
  dialog.insertAdjacentHTML('afterbegin', `<p class="folder-tab" data-text="battlePlans"></p>
    <p class="stamp top" data-text="topSecret"></p><p id="stamp" class="stamp"></p>`);
  dialog.insertAdjacentHTML('beforeend', '<svg class="seal" viewBox="0 0 100 100" aria-hidden="true"><path class="wax" d="M50 3Q62 1 70 9Q84 9 88 22Q98 31 95 45Q101 58 92 68Q90 83 76 87Q66 98 52 95Q38 100 28 90Q13 87 11 73Q0 63 5 49Q0 34 12 25Q16 10 31 10Q39 1 50 3Z"/><circle class="ring" cx="50" cy="49" r="35"/><g transform="translate(31 13.500) scale(.23)">' + owl(false) + '</g></svg>');
  // The Back button or Escape must not open the folder, so that goes to the start screen
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    show('home');
  });
}

// Every time another stamp
function dressFolder() {
  if (find('pass-dialog').open) return;
  const others = STAMPS.filter(stamp => stamp !== lastStamp);
  lastStamp = others[Math.floor(Math.random() * others.length)];
  find('stamp').textContent = t(lastStamp, { name: nameOf(game.table.turn) });
  find('stamp').style.setProperty('--lean', `${Math.round(Math.random() * 14 - 5)}deg`);
  isSwapped = false;
}

/* ---------- Words ---------- */

function playerText(player) {
  const { table } = game, { fleet, fog, over } = table;
  if (!(table.sealed ? table.sealed[0] && table.sealed[1] : table.ships[player].length === fleet.length) || (fog && !over && player !== viewer)) return {};
  const n = rules.afloat(table, player);
  return { text: `${n} ⛵`, label: t('shipsLeft', { n }) };
}

// What the last shots did, for example "B4, hit! Sunk: galleon!"
function shotText({ player, cells: fired, hits, sunk }) {
  const { fog, fleet } = game.table, misses = fired.length - hits.length;
  const parts = fired.length === 1 ? [t(hits.length ? 'hitAt' : 'missAt', { square: squareName(fired[0]) })] :
    [[hits.length && t('hitCount', { n: hits.length }), misses && t('missCount', { n: misses })].filter(Boolean).join(', ') + '.'];
  if (!fog || player !== viewer) parts.push(...sunk.map(i => t('shipSunk', { ship: t('ship' + fleet[i]) })));
  return player === viewer ? parts.join(' ') : t('someoneFired', { name: nameOf(player), what: parts.join(' ') });
}

function messageNow() {
  const { table } = game, { last } = table, now = draftNow();
  if (viewer !== table.turn) return last ? shotText(last) : '';
  if (isPlacingNow()) return t(misplaced(now).includes(true) ? 'cannotLie' : 'placeShips');
  const left = rules.shotsLeft(table) - now.aims.length;
  if (!left) return t('readyToFire', { squares: now.aims.map(squareName).join(', ') });
  const todo = table.broadside ? t('aimMore', { n: left }) : t(settings.oneTap ? 'aimOneTap' : 'aim');
  return last && !now.aims.length && !table.aimed.length ? `${shotText(last)}\n${todo}` : todo;
}

// Online: the line while your friend has to play
function messageWaiting() {
  const { table } = game, { last } = table, name = friendName(game);
  if (table.ending) return `${shotText(last)}\n${t('lastCheck', { name })}`;
  if (table.asked) return t('waitForAnswer', { name, squares: table.asked.map(squareName).join(', ') });
  if (rules.isPlacing(table)) return t('friendPlaces', { name });
  return `${last ? shotText(last) + '\n' : ''}${t('hisTurn', { name })}`;
}

const describeHint = move => t('hintFire', { square: move.toUpperCase() });

const percentHit = (hits, shots) => (shots ? Math.round(hits / shots * 100) : 0) + '%';
const hitsOf = player => game.table.shots[player].filter(cell => rules.isHit(game.table, 1 - player, cell)).length;

function describeEnd() {
  const { shots, over } = game.table, n = shots[over.winner].length;
  if (over.isCaught) return t(over.winner === me() ? 'friendCheated' : 'youCheated', { name: friendName(game) });
  return t('endSunk', { n, percent: percentHit(hitsOf(over.winner), n) });
}

function rulesText() {
  const { fleet, broadside, fog, apart, fireOn, islands } = game.table;
  const ships = [...new Set(fleet)].map(length => {
    const amount = fleet.filter(other => other === length).length;
    return `${amount > 1 ? amount + ' × ' : ''}${t('ship' + length)} (${length})`;
  }).join(', ');
  return [
    t('rulePlace'), t('ruleFleet', { ships }), t(apart ? 'ruleApart' : 'ruleTouch'),
    ...(islands.length ? [t('ruleIslands')] : []),
    t(broadside ? 'ruleBroadside' : 'ruleFire'), ...(fireOn ? [t('ruleFireOn')] : []),
    t(fog ? 'ruleFog' : 'ruleSink'), t('ruleTip'), t(game.place ? 'ruleOnline' : 'ruleFriend')
  ];
}

/* ---------- Statistics ---------- */

function extraDetails() {
  const { table } = game;
  return { shots: table.shots[me()].length, hits: hitsOf(me()), sunk: table.fleet.length - rules.afloat(table, 1 - me()) };
}

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends'), wins = wonOf(alone).filter(({ mode }) => mode === 'classic').map(({ shots }) => shots);
  return [
    [t('statAccuracy'), percentHit(sumOf(alone, 'hits'), sumOf(alone, 'shots'))],
    [t('statSunk'), sumOf(alone, 'sunk')],
    [t('statFewest'), wins.length ? Math.min(...wins) : '-']
  ];
}

/* ---------- Start ---------- */

seaOf.other.querySelector('.squares').addEventListener('click', event => {
  const cell = cells.other.indexOf(event.target.closest('button'));
  if (cell >= 0) aimAt(cell);
});
for (const name of SEAS) {
  seaOf[name].querySelector('.swap').addEventListener('click', () => {
    isSwapped = name === 'own';
    draw();
  });
}
connectShips();
find('main-button').addEventListener('click', pressMain);
find('shuffle-button').addEventListener('click', () => {
  if (!canAct() || !isPlacingNow()) return;
  draftNow().ships = rules.randomFleet(game.table, Math.random);
  draw();
});

// makeDialogs() runs in startScreen(), but the folder has to be there before useLanguage() fills in its words
const makePlainDialogs = makeDialogs;
makeDialogs = () => { makePlainDialogs(); makeFolder(); };
startScreen();
