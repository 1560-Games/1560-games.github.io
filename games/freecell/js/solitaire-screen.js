/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  solitaire-screen.js: everything you see and touch in a solitaire game.
  The pattern is always the same: a tap or a drag calls a function in solitaire-game.js,
  then draw() brings the whole screen up to date. So there is one place that decides how the screen looks.
  This file is the same in every solitaire game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  Every card is one element that stays the same during the whole game. draw() gives each card its
  new place, and the browser lets it slide there (the transition in solitaire.css). So dealing,
  undo and hints need no animations of their own.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in games.js
let held = null;         // the cards you picked up with a tap or the keyboard: { from, count }
let focused = 0;         // the pile for the keyboard
let depth = 1;           // how many cards the keyboard takes from that pile
let hint = null;         // the hint on the screen, see findHint() in solitaire-game.js
let thinking = 0;        // not 0 while the computer looks for a hint
let thought = 0;         // goes up with every search, so an outdated one can be ignored
let finishing = false;   // true while the last cards go up by themselves

/* ---------- The table: where everything lies ----------
   All places are first counted in cards: x = 2 is where the third column begins. */

const GAP = 1.07;        // from one column to the next, in card widths
let size = { w: 40, places: [], strip: 18 };

// Gives every pile its place: { x, y, fan }. y = 0 is the first row above the columns, y = 1 the second.
// fan is how far the cards of a pile at the top lie apart, sideways.
function placePiles(rules) {
  const { columns, cells, goals, stock, waste, turns, amount } = rules.table;
  const places = Array(amount), wide = columns.length;
  const goalsFirst = cells.length + 3 > wide;              // too many cells: they get a row of their own
  const right = wide - (stock >= 0 ? 1 : 0) - (waste >= 0 ? (rules.stock.draw > 1 ? 1.7 : 1.1) : 0);

  // The goals: next to each other if there is room, otherwise they overlap
  const free = goalsFirst ? wide : cells.length ? wide - cells.length : right;
  const apart = rules.goal === 'runs' ? .5 : Math.min(1, (free - 1.1) / (goals.length - 1));
  const from = cells.length ? wide - 1 - apart * (goals.length - 1) : 0;     // on the right if there are cells
  goals.forEach((goal, i) => { places[goal] = { x: from + i * apart, y: 0, fan: 0 }; });
  cells.forEach((cell, i) => { places[cell] = { x: i, y: goalsFirst ? 1 : 0, fan: 0 }; });
  if (stock >= 0) places[stock] = { x: wide - 1, y: 0, fan: 0 };
  if (waste >= 0) places[waste] = { x: wide - 2.1, y: 0, fan: rules.stock.draw > 1 ? -.42 : 0 };
  if (turns >= 0) places[turns] = null;                    // holds no cards, so it is not on the table
  const rows = goalsFirst ? 2 : 1;
  columns.forEach((column, i) => { places[column] = { x: i, y: rows, fan: 0 }; });
  if (settings.mirror) {
    for (const place of places) if (place) place.x = wide - 1 - place.x;
    // The newest card stays on the right, so that you can read the corners of the other two
    if (waste >= 0) places[waste].x -= 2 * places[waste].fan;
  }
  return { places, rows };
}

// Works out how large the cards can be. Runs when a game opens and when the screen changes.
function measure() {
  const rules = rulesOf(game), stage = find('stage');
  const width = stage.clientWidth, height = stage.clientHeight;
  const { places, rows } = placePiles(rules), wide = rules.table.columns.length;
  // The columns need room for about two and a half cards below the top row
  const w = Math.floor(Math.min((width - 2) / ((wide - 1) * GAP + 1), height / (rows * 1.52 + 3.1), 110) * 2) / 2;
  const left = (width - w * ((wide - 1) * GAP + 1)) / 2;
  size = {
    w, height,
    // How far cards in a column lie apart: enough to read the rank and the suit
    strip: Math.max(w * .68, 18),
    places: places.map(place => place && { x: left + place.x * GAP * w, y: place.y * (w * 1.4 + 10) + 2, fan: place.fan * w })
  };
  find('table').style.setProperty('--w', w + 'px');
}

// The place of every card in one pile, as [x, y] in pixels
function cardPlaces(rules, pile, cards) {
  const { x, y, fan } = size.places[pile];
  if (!isColumn(rules, pile)) {
    // A face-up pile next to the draw pile shows its last three cards
    return [...cards].map((_, i) => [x + fan * Math.min(2, cards.length - 1 - i), y]);
  }
  const downs = [...cards].filter(isDown).length, ups = Math.max(0, cards.length - downs - 1);
  const room = size.height - y - size.w * 1.4 - 4;
  // Too long for the screen: first the face-down cards move closer together, then the others
  let down = size.strip * .45, up = size.strip;
  if (downs * down + ups * up > room) down = Math.min(down, 4);
  if (ups) up = Math.min(up, (room - downs * down) / ups);
  return [...cards].map((_, i) => [x, y + Math.min(i, downs) * down + Math.max(0, i - downs) * up]);
}

/* ---------- The elements for the cards ---------- */

let elements = [];       // one per card: { element, card, pile, index }
let slots = [];          // one button per pile. It lies below the cards, for empty places, the keyboard and screen readers

// Makes the elements for a new table
function buildTable(rules) {
  const table = find('table'), wanted = `${rules.decks}-${rules.table.amount}-${game.mode}-${game.level}`;
  if (table.dataset.built === wanted) return;
  table.dataset.built = wanted;
  slots = Array.from({ length: rules.table.amount }, (_, pile) => {
    const slot = document.createElement('button');
    slot.className = 'slot';
    slot.dataset.pile = pile;
    slot.hidden = pile === rules.table.turns;
    return slot;
  });
  elements = Array.from({ length: rules.decks * 52 }, () => {
    const element = document.createElement('div');
    element.setAttribute('aria-hidden', 'true');           // the slot tells what is in the pile
    return { element, card: '', pile: -1, index: -1 };
  });
  table.replaceChildren(...slots, ...elements.map(({ element }) => element));
}

// Gives every card on the table an element. A card that did not move keeps its own, and the elements
// that are left go to the cards that did move. So you see the right card slide to its new place.
function matchCards(rules) {
  const wanted = [];
  game.piles.forEach((cards, pile) => {
    if (pile !== rules.table.turns) [...cards].forEach((card, index) => wanted.push({ card, pile, index }));
  });
  const nameOfPlace = ({ pile, index }) => pile + '/' + index, free = new Map();
  const before = new Map(elements.map((item, i) => [item.card ? nameOfPlace(item) : 'new' + i, item]));
  const missing = wanted.filter(place => {
    const item = before.get(nameOfPlace(place));
    if (!item?.card || faceUp(item.card) !== faceUp(place.card)) return true;
    before.delete(nameOfPlace(place));
    item.card = place.card;
    item.moved = false;
    return false;
  });
  for (const item of before.values()) {        // these are not in their right place any more
    const name = item.card && faceUp(item.card);
    if (!free.has(name)) free.set(name, []);
    free.get(name).push(item);
  }
  for (const place of missing) {
    const item = free.get(faceUp(place.card))?.shift() ?? free.get('')?.shift() ?? [...free.values()].find(list => list.length).shift();
    Object.assign(item, place, { moved: true });
  }
}

/* ---------- Drawing ---------- */

const isVariant = () => Boolean(MODES[game.mode].variant);

let raised;              // the timer that puts moving cards back in the normal order

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();
  const rules = rulesOf(game), { daily } = MODES[view];

  find('mode-title').textContent = t(isVariant() ? game.level : view);
  find('level-text').textContent = t(isVariant() ? 'variants' : game.level);
  find('moves-text').textContent = t('moves', { n: game.history.length });
  find('new-button').hidden = Boolean(daily);
  find('undo-button').disabled = game.finished || finishing || !game.history.length;
  find('hint-button').disabled = game.finished || finishing || thinking > 0;
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint?.move || hint?.back ? 'doIt' : 'hint');
  find('finish-button').hidden = finishing || !finishMoves();
  drawTime();

  buildTable(rules);
  measure();
  find('table').classList.toggle('four-colours', settings.fourColours);
  matchCards(rules);
  drawCards(rules);
  drawSlots(rules);
}

function drawCards(rules) {
  const places = game.piles.map((cards, pile) => size.places[pile] && cardPlaces(rules, pile, cards));
  // The cards of a hint, or the ones you picked up
  const marked = held ?? (hint?.move?.count ? hint.move : null);
  for (const item of elements) {
    const { element, card, pile, index } = item, [x, y] = places[pile][index];
    // Only touch what changed: that keeps it fast on a phone
    if (element.dataset.card !== card) {
      element.dataset.card = card;
      element.innerHTML = cardFace(card);
    }
    const count = game.piles[pile].length - index;
    const name = cardClass(card) + (count > 1 ? ' covered' : '') + (marked && marked.from === pile && count <= marked.count ? held ? ' held' : ' hinted' : '');
    if (element.className !== name) element.className = name;
    const transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    if (element.style.transform !== transform) element.style.transform = transform;
    const layer = String(index + 1 + (item.moved ? 200 : 0));     // a moving card slides over the others
    if (element.style.zIndex !== layer) element.style.zIndex = layer;
  }
  clearTimeout(raised);
  raised = setTimeout(() => {
    for (const item of elements) { item.moved = false; item.element.style.zIndex = item.index + 1; }
  }, 240);
}

function drawSlots(rules) {
  const { stock, waste, goals, cells } = rules.table, target = hint?.move && (hint.move.to ?? stock);
  slots.forEach((slot, pile) => {
    const place = size.places[pile];
    if (!place) return;
    const cards = game.piles[pile], last = cards && isColumn(rules, pile) ? cardPlaces(rules, pile, cards).at(-1)[1] - place.y : 0;
    slot.style.transform = `translate(${place.x.toFixed(1)}px, ${place.y.toFixed(1)}px)`;
    slot.style.height = size.w * 1.4 + last + 'px';
    slot.classList.toggle('target', pile === target);
    slot.classList.toggle('full', cards !== '');
    slot.classList.toggle('tight', goals.includes(pile) && pile !== goals.at(-1) && Math.abs(size.places[pile + 1].x - place.x) < size.w * .9);
    const sign = cards ? '' : pile === stock ? stockSign(rules) : goals.includes(pile) && rules.goal === 'up' ? 'A'
      : isColumn(rules, pile) && rules.empty === 'king' ? 'K' : '';
    if (slot.dataset.sign !== sign) {
      slot.dataset.sign = sign;
      slot.innerHTML = `<span>${sign.replace('turn', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5"/></svg>')}</span>`;
    }
    slot.tabIndex = pile === focused ? 0 : -1;
    const name = pile === stock ? 'pileStock' : pile === waste ? 'pileWaste' : goals.includes(pile) ? 'pileGoal' : cells.includes(pile) ? 'pileCell' : 'pileColumn';
    const number = pile - (goals.includes(pile) ? goals[0] : cells.includes(pile) ? cells[0] : 0) + 1;
    slot.setAttribute('aria-label', t(name, { n: number }) + ': ' + describePile(rules, pile));
  });
  // How many cards are left in the draw pile, or how many rows
  const left = stock >= 0 ? game.piles[stock].length : 0;
  find('stock-count').hidden = !left;
  if (left) {
    const { x, y } = size.places[stock];
    find('stock-count').textContent = rules.stock.rows ? Math.ceil(left / rules.table.columns.length) + '×' : left;
    find('stock-count').style.transform = `translate(${x + size.w / 2}px, ${y + size.w * .7}px) translate(-50%, -50%)`;
  }
}

// What an empty draw pile shows: an arrow when you may turn it over, with the number of times that are left
function stockSign(rules) {
  if (rules.stock.rows) return '';
  const { turns = Infinity } = rules.stock, left = turns - game.piles[rules.table.turns].length;
  return left > 0 ? 'turn' + (turns === Infinity ? '' : left) : '×';
}

// For screen readers, from the top card down: "7 of hearts, 8 of clubs, 3 face down"
function describePile(rules, pile) {
  const cards = game.piles[pile], { stock } = rules.table;
  if (!cards) return t('empty');
  if (pile === stock) return t('cardsLeft', { n: cards.length });
  if (!isColumn(rules, pile)) return cardName(cards.at(-1));
  const open = [...cards].filter(card => !isDown(card)).reverse(), downs = cards.length - open.length;
  return open.map(cardName).join(', ') + (downs ? ', ' + t('facedown', { n: downs }) : '');
}

function drawTime() {
  find('time-text').textContent = formatTime(game.seconds);
  find('time-text').setAttribute('aria-label', t('timePlayed', { time: formatTime(game.seconds) }));
}

// The start screen: one row per mode, with a play button that continues or starts.
// "New" is only there when a saved game would be replaced.
// The variants get the same rows in a pop-up, so that the start screen stays short.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const { about, daily, levels } = MODES[mode];
    const name = t(mode);
    const saved = readSavedGame(mode), goesOn = Boolean(saved) && !saved.finished;
    const text = daily ? describeDaily(saved) : goesOn ? describeSaved(saved) : t(about, { n: Object.values(levels)[0].cells });
    return `<li class="mode">
      <div><h2>${name}</h2><p>${text}</p></div>
      ${goesOn && !daily ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');

  const variants = Object.keys(MODES).filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(Object.keys(MODES).filter(mode => !MODES[mode].variant));
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
}

// Where you were, for example "Medium, 3:12". A variant has only one level, so there it is "12 moves, 3:12".
const describeSaved = saved => `${MODES[saved.mode].variant ? t('moves', { n: saved.history.length }) : t(saved.level)}, ${formatTime(saved.seconds)}`;

// The level of today. A game without the level expert has a hard one on Sunday as well.
const levelToday = mode => Object.hasOwn(MODES[mode].levels, dailyLevel()) ? dailyLevel() : 'hard';

// For example "Wednesday, Draw 3" or "Won in 6:40, next one tomorrow"
function describeDaily(saved) {
  if (saved?.finished) return t('wonNextTomorrow', { time: formatTime(saved.seconds) });
  return `${weekdayName()}, ${saved ? describeSaved(saved) : t(levelToday('daily'))}`;
}

let messageTimer;
// Shows a short message below the table. It goes away after a few seconds, unless `stay` is true.
function say(text, stay = false) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  if (!stay) messageTimer = setTimeout(() => { find('message').textContent = ''; }, 5000);
}

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && Boolean(game) && !game.finished && !finishing;

// Takes the hint off the screen, and stops looking for one
function dropHint() {
  thought++;
  if (!hint && !thinking) return;
  hint = null;
  thinking = 0;
  say('');
}

// Does a move and shows the result. Returns false if it is not allowed.
function move(what) {
  if (!canPlay() || !doMove(what)) return false;
  dropHint();
  say('');
  held = null;
  depth = 1;
  draw();
  if (game.finished) showResultSoon();
  else if (isStuck()) say(t('stuck'), true);
  return true;
}

// The cards slide up first, then the pop-up comes
function showResultSoon() {
  const { mode, number } = game;
  setTimeout(() => {
    if (view === mode && game.number === number && game.finished && !document.querySelector('dialog[open]')) showResult();
  }, 700);
}

function tapStock() {
  held = null;
  if (move({ from: rulesOf(game).table.stock })) return;
  const why = { empty: 'stockEmpty', noTurns: 'noTurns', emptyColumn: 'fillColumns' }[stockState(rulesOf(game), game.piles)];
  draw();
  if (why && canPlay()) say(t(why));
}

// A tap on a pile. count is how many cards lie on top of and including the one you tapped, or 0 for an empty place.
function tapPile(pile, count) {
  if (!canPlay()) return;
  const rules = rulesOf(game);
  if (pile === rules.table.stock) return tapStock();
  if (held) {
    const { from, count: amount } = held;
    held = null;
    if (from !== pile && move({ from, count: amount, to: pile })) return;
    if (from === pile || !count) return draw();
  }
  if (!count) return draw();
  if (!canLift(rules, game.piles, pile, count)) {
    if (isColumn(rules, pile)) { shake(pile, count); say(t(isDown(game.piles[pile].at(-count)) ? 'isDown' : 'notTogether')); }
    return draw();
  }
  if (isGoal(rules, pile) || !settings.oneTap) { held = { from: pile, count }; return draw(); }
  const [to] = placesFor(pile, count);
  if (to !== undefined) return move({ from: pile, count, to });
  shake(pile, count);
  // Would it fit if there were more free cells?
  const fits = rules.limited && rules.table.columns.some(column => canDrop({ ...rules, limited: false }, game.piles, { from: pile, count, to: column }));
  if (fits) say(t('tooMany', { n: Math.max(...rules.table.columns.map(column => roomFor(rules, game.piles, column))) }));
}

// "No" in the language of cards
function shake(pile, count) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const { element, pile: at, index } of elements) {
    if (at !== pile || index < game.piles[pile].length - count) continue;
    element.animate([0, -4, 4, -3, 0].map(x => ({ translate: x + 'px' })), 220);
  }
}

// The first tap shows the next move, the second tap does it.
async function askHint() {
  if (!canPlay() || thinking) return;
  if (hint?.back) return undoMoves(hint.back);
  if (hint?.move) return move(hint.move);
  held = null;
  const mine = ++thought;
  thinking = mine;
  // Only tell that it takes a while if it does
  const slow = setTimeout(() => { if (mine === thought) say(t('thinking'), true); }, 300);
  draw();
  const found = await findHint(() => mine !== thought);
  clearTimeout(slow);
  if (mine !== thought || !found) return;       // the player did something else in the meantime
  thinking = 0;
  hint = found;
  game.hints++;
  saveGame();
  say(hint.text, true);
  draw();
  if (hint.move?.count) showWay(hint.move);
}

// The cards of a hint slide to their new place and back, once.
function showWay({ from, count, to }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rules = rulesOf(game), after = game.piles[to] + game.piles[from].slice(-count);
  const start = cardPlaces(rules, from, game.piles[from]).at(-count), end = cardPlaces(rules, to, after).at(-count);
  const there = `${end[0] - start[0]}px ${end[1] - start[1]}px`;
  for (const { element, pile, index } of elements) {
    if (pile !== from || index < game.piles[from].length - count) continue;
    element.style.zIndex = 200 + index;
    element.animate([{ translate: '0 0' }, { translate: there, offset: .4 }, { translate: there, offset: .65 }, { translate: '0 0' }], { duration: 1300, easing: 'ease-in-out' });
  }
  clearTimeout(raised);
  raised = setTimeout(() => { for (const item of elements) item.element.style.zIndex = item.index + 1; }, 1300);
}

function undoMoves(times = 1) {
  if (!canPlay()) return;
  dropHint();
  say('');
  held = null;
  depth = 1;
  undo(times);
  draw();
}

// Plays the last cards by itself, one after the other. Leaving the game stops it.
async function finish() {
  const moves = finishMoves();
  if (!moves || !canPlay()) return;
  dropHint();
  held = null;
  finishing = true;
  const { mode, number } = game;
  for (const next of moves) {
    if (view !== mode || game.number !== number || game.finished) break;
    doMove(next);          // some cards may be up already, sent by the move before. Then this does nothing.
    draw();
    await new Promise(resolve => setTimeout(resolve, 70));
  }
  finishing = false;
  if (view !== mode) return;
  draw();
  if (game.finished) showResultSoon();
}

// Deals the cards: they all start at one place and slide to the table.
function dealAndShow(mode, level, number, date) {
  dropHint();
  finishing = false;
  held = null;
  depth = 1;
  focused = 0;
  startGame(mode, level, number ?? pickDeal(level, date), date);
  say('');
  show(mode);
  slideIn();
}

function slideIn() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rules = rulesOf(game), { x, y } = size.places[rules.table.stock >= 0 ? rules.table.stock : rules.table.goals.at(-1)];
  const order = elements.filter(({ pile }) => isColumn(rules, pile)).sort((a, b) => a.index - b.index || a.pile - b.pile);
  order.forEach(({ element }, i) => {
    element.animate([{ transform: `translate(${x}px, ${y}px)`, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: element.style.transform }],
      { duration: 260, delay: i * 9, easing: 'ease-out', fill: 'backwards' });
  });
}

/* ---------- Pop-ups ---------- */

let dialogMode;  // the mode the New game pop-up is open for

function openNewDialog(mode) {
  dialogMode = mode;
  const { levels, byNumber } = MODES[mode];
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('level-list').innerHTML = Object.entries(levels).map(([id, level]) =>
    `<button data-level="${id}"><b>${t(id)}</b><small>${t(level.about, { n: level.cells })}</small></button>`).join('');
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !old || old.finished || !old.history.length;
  if (find('number-form')) find('number-form').hidden = !byNumber;
  find('new-dialog').showModal();
}

function openMenu() {
  const rules = rulesOf(game);
  find('restart-button').textContent = t('restartDeal');
  find('restart-button').disabled = game.finished || !game.history.length;
  find('rules-title').textContent = `${t('howToPlay')}: ${t(isVariant() ? game.level : 'gameName')}`;
  find('rules-list').innerHTML = rules.help.map(key => `<p>${t(key)}</p>`).join('');
  find('auto-up-option').hidden = rules.goal !== 'up';
  find('deal-number').textContent = t('dealNumber', { n: game.number });
  find('menu-dialog').showModal();
}

function showResult() {
  const best = updateBest(), { daily } = MODES[game.mode];
  let text = t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) }) +
    `, ${t('moves', { n: game.history.length })}` + (game.hints ? `, ${t('hints', { n: game.hints })}.` : '.') + (daily ? ' ' + t('newDealTomorrow') : '');
  if (best === game.seconds && !game.hints) text += ' ' + t('yourBestTime');
  else if (best !== undefined) text += ' ' + t('yourBest', { time: formatTime(best) });
  find('win-text').textContent = text;
  find('again-button').textContent = t(daily ? 'backToStart' : 'playAnother');
  find('win-dialog').showModal();
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#classic.
   That makes the Back button of the phone go to the start screen instead of
   closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    dropHint();
    held = null;
    if (name === 'home') saveGame();
    const cameFromHome = view === 'home';
    view = name;
    scrollTo(0, 0);
    if (location.hash !== hash) {
      if (name === 'home' && openedFromHome) history.back();
      else if (name === 'home') location.replace('#');
      else location.hash = hash;
      openedFromHome = name !== 'home' && cameFromHome;
    }
  }
  drawStill();
}

// Draws without sliding, for when another table comes on the screen or the screen changes
function drawStill() {
  find('table').classList.add('still');
  draw();
  find('table').offsetWidth;             // makes the browser put everything in place now
  find('table').classList.remove('still');
}

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  dropHint();
  finishing = false;
  game = saved;
  held = null;
  depth = 1;
  focused = 0;
  say('');
  show(mode);
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Taps and dragging ----------
   Pointer events are the same for a finger, a mouse and a pen. A pointer that hardly moves is a tap. */

let drag = null;         // what the finger is on: { id, pile, count, x, y, moving, cards }

// Which pile and card are at this element?
function placeOf(target) {
  const item = elements.find(({ element }) => element.contains(target));
  if (item) return { pile: item.pile, count: game.piles[item.pile].length - item.index };
  const slot = target.closest?.('.slot');
  return slot ? { pile: Number(slot.dataset.pile), count: 0 } : null;
}

find('table').addEventListener('pointerdown', event => {
  if (drag || !canPlay() || event.button) return;
  const place = placeOf(event.target);
  if (!place) return;
  drag = { ...place, id: event.pointerId, x: event.clientX, y: event.clientY, moving: false, cards: [] };
  find('table').setPointerCapture(event.pointerId);
});

find('table').addEventListener('pointermove', event => {
  if (event.pointerId !== drag?.id) return;
  const x = event.clientX - drag.x, y = event.clientY - drag.y;
  if (!drag.moving) {
    if (Math.hypot(x, y) < 7) return;
    if (!drag.count || !canLift(rulesOf(game), game.piles, drag.pile, drag.count)) return;
    drag.moving = true;
    held = null;
    dropHint();
    draw();
    clearTimeout(raised);
    const first = game.piles[drag.pile].length - drag.count;
    drag.cards = elements.filter(({ pile, index }) => pile === drag.pile && index >= first);
    for (const { element, index } of drag.cards) { element.classList.add('dragged'); element.style.zIndex = 300 + index; }
  }
  for (const { element } of drag.cards) element.style.translate = `${x}px ${y}px`;
  const to = dropPlace(x, y);
  slots.forEach((slot, pile) => slot.classList.toggle('target', pile === to));
});

// The pile that the dragged cards cover most, of the piles where they may go
function dropPlace(moveX, moveY) {
  const rules = rulesOf(game), { pile: from, count } = drag, { w } = size;
  const [startX, startY] = cardPlaces(rules, from, game.piles[from]).at(-count);
  let best, most = 0;
  slots.forEach((_, to) => {
    if (!size.places[to] || !canDrop(rules, game.piles, { from, count, to })) return;
    const { x, y } = size.places[to];
    const wide = w - Math.abs(startX + moveX - x);
    // A column goes on to the bottom of the screen, so you may let go anywhere below
    const bottom = isColumn(rules, to) ? size.height + w : y + w * 1.4;
    const high = Math.min(startY + moveY + w * 1.4, bottom) - Math.max(startY + moveY, y);
    if (wide > 0 && high > 0 && wide * high > most) { most = wide * high; best = to; }
  });
  return best;
}

function endDrag(event, cancelled) {
  if (event.pointerId !== drag?.id) return;
  const { pile, count, moving, cards } = drag;
  const to = moving && !cancelled ? dropPlace(event.clientX - drag.x, event.clientY - drag.y) : undefined;
  const isTap = !moving && !cancelled && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 12;
  drag = null;
  for (const slot of slots) slot.classList.remove('target');
  for (const { element } of cards) {
    // From here the card slides on: to its new place, or back
    element.classList.remove('dragged');
    element.style.translate = '';
  }
  if (isTap) return tapPile(pile, count);
  if (!moving) return;
  if (to === undefined || !move({ from: pile, count, to })) draw();
}
find('table').addEventListener('pointerup', event => endDrag(event, false));
find('table').addEventListener('pointercancel', event => endDrag(event, true));

// Screen readers and the Enter key give a click without a pointer
find('table').addEventListener('click', event => {
  if (event.detail || !event.target.closest('.slot')) return;
  const pile = Number(event.target.closest('.slot').dataset.pile);
  if (pile !== focused) { focused = pile; depth = 1; }
  tapPile(pile, game.piles[pile] ? depth : 0);
});

/* ---------- Buttons ---------- */

find('undo-button').addEventListener('click', () => undoMoves());
find('hint-button').addEventListener('click', askHint);
find('finish-button').addEventListener('click', finish);
find('new-button').addEventListener('click', () => openNewDialog(game.mode));
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', openMenu);

find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  dealAndShow(dialogMode, button.dataset.level);
});

// Only FreeCell has this: play the deal with the number you type
find('number-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const number = find('number-field').valueAsNumber;
  find('new-dialog').close();
  dealAndShow(dialogMode, MODES[dialogMode].byNumber, number);
});

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

find('again-button').addEventListener('click', () => {
  find('win-dialog').close();
  if (MODES[game.mode].daily) show('home');
  else if (isVariant()) dealAndShow(game.mode, game.level);
  else openNewDialog(game.mode);
});

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  const mode = button.dataset.play || button.dataset.new;
  if (!mode) return;
  const saved = readSavedGame(mode);
  if (button.dataset.play && saved && (MODES[mode].daily || !saved.finished)) continueGame(mode);
  else if (MODES[mode].daily) dealAndShow(mode, levelToday(mode), undefined, today());
  // A variant has no levels to choose from, so it can start at once if nothing gets lost
  else if (MODES[mode].variant && button.dataset.play) dealAndShow(mode, mode);
  else openNewDialog(mode);
}
find('home').addEventListener('click', tapHome);
find('variant-list').addEventListener('click', tapHome);

// This throws work away, so it asks for a second tap. The clock goes on, so it is no trick for a best time.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('restartSure');
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  undoMoves(game.history.length);
});

// Connects a checkbox to a setting.
function connectOption(id, name) {
  find(id).checked = settings[name];
  find(id).addEventListener('change', () => {
    settings[name] = find(id).checked;
    save(SETTINGS_KEY, settings);
    held = null;
    drawStill();
  });
}
connectOption('one-tap', 'oneTap');
connectOption('auto-up', 'autoUp');
connectOption('four-colours', 'fourColours');
connectOption('mirror', 'mirror');

/* ---------- Keyboard, for playing on a computer ----------
   Left and right choose a pile, up and down choose how many cards. Enter moves them to the best place.
   The space bar picks them up, and puts them down on the pile you go to. */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay()) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === 'z') { event.preventDefault(); undoMoves(); }
    return;
  }
  const onTable = document.activeElement?.closest('.slot');
  const pile = game.piles[focused];
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    // In the order in which you see them: the top row first, then the columns
    const order = slots.map((_, i) => i).filter(i => size.places[i]).sort((a, b) => size.places[a].y - size.places[b].y || size.places[a].x - size.places[b].x);
    focused = order[(order.indexOf(focused) + (event.key === 'ArrowLeft' ? -1 : 1) + order.length) % order.length];
    depth = 1;
    drawSlots(rulesOf(game));
    slots[focused].focus();
  } else if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && onTable && isColumn(rulesOf(game), focused)) {
    event.preventDefault();
    const next = depth + (event.key === 'ArrowUp' ? 1 : -1);
    if (!canLift(rulesOf(game), game.piles, focused, next)) return;
    depth = next;
    held = { from: focused, count: depth };
    draw();
  } else if (event.key === ' ' && onTable) {
    event.preventDefault();
    if (held && held.from !== focused) return tapPile(focused, pile.length);
    held = held || !canLift(rulesOf(game), game.piles, focused, depth) ? null : { from: focused, count: depth };
    draw();
  } else if (event.key === 'Enter' && onTable) {
    event.preventDefault();
    if (held?.from === focused) held = null;
    tapPile(focused, pile ? Math.min(depth, pile.length) : 0);
  } else if (event.key === 'Escape' && held) {
    held = null;
    draw();
  }
});

/* ---------- The clock ---------- */

// Counts only while you can really play: no pop-up open and the page visible.
setInterval(() => {
  if (!canPlay() || document.hidden || document.querySelector('dialog[open]')) return;
  tick();
  drawTime();
}, 1000);

// Save when the player switches to another app. Android may close us after that.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && view !== 'home') saveGame();
  if (!document.hidden && view === 'home') draw();   // there may be a new Daily game
});

/* ---------- Start ---------- */

document.body.insertAdjacentHTML('afterbegin', CARD_SHAPES);
// Another size, for example after turning the phone
new ResizeObserver(() => { if (view !== 'home' && !drag) drawStill(); }).observe(find('stage'));

// Normally the start screen, or straight into a game when the address says so
useLanguage(draw);       // see language.js; every text is ready after this
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
