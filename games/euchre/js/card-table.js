/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  card-table.js: the table of a card game with opponents: your hand, the other players, and cards that move.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  It only draws what it is given. It remembers nothing about the game and saves nothing.
  Load it after cards.js, with card-table.css (after cards.css) and card-table-texts.js (after texts.js).

  Everything lies in one element, the "layer": <div class="card-layer"></div>. All places are in pixels, counted
  from its top left corner. A place is { x, y, w }: the top left of a card, and how wide the card is.

    layCards(layer, places)          shows exactly these cards. Cards that were there already slide to their new place
    handPlaces({ count, width })     where the cards of a hand lie, in one or two rows
    connectCards(layer, tap)         calls tap(key) for a tap on a card, and lets the arrow keys walk over the hand
    flyCards(layer, cards, from, to) lets cards fly that do not stay, such as a card for an opponent
    shakeCard(layer, key)            "no" in the language of cards
    drawSeats(element, seats)        the other players: name, number of cards, points, whose turn it is
    sidesFor(opponents)              where they sit: ['left', 'top', 'right'] and so on
    seatPlace(layer, seat, w)        the place of a player, for a card that flies from or to them
    frontPlace(side, w, area)        the place in front of a player, for games with tricks
    sortCards(cards, bySuit)         a hand in order
    playerName(seat, people)         "You", "Nora", or "Player 2" when you play with friends
    passPhone(name)                  asks to hand over the phone, and waits until that is done
    scoreTable(names, rounds)        the points per round as HTML
*/

const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Cards on the table ---------- */

const SLIDE = 280;       // how long a card slides, in milliseconds. Also in card-table.css

// Shows these cards and no others. A place is { key, card, x, y, w } and can also have:
//   tap:    true for a card that you can tap. The others are skipped by the keyboard
//   state:  one or more of 'dimmed', 'picked', 'hinted' and 'fits', with spaces between them
//   label:  what a screen reader says, if that is not the name of the card
//   badge:  a small text on the card, such as the number of cards in a pile
//   from:   { x, y, w } where a new card comes from. Without it, the card is just there
//   delay:  how long a new card waits before it comes, for dealing one by one
// The key is a name that stays the same while the card moves. With one deck the card itself will do.
// The order of the list is the order of the arrow keys, and later cards lie on top of earlier ones.
function layCards(layer, places) {
  layer.shownCards ??= new Map();
  const shown = layer.shownCards, gone = new Set(shown.keys()), moved = [];
  const focused = layer.contains(document.activeElement) ? document.activeElement.dataset.key : null;

  places.forEach(({ key, card, x, y, w, tap = false, state = '', label, badge = '', from, delay = 0 }, index) => {
    let element = shown.get(key);
    const isNew = !element;
    if (isNew) {
      element = document.createElement('button');
      element.type = 'button';
      element.dataset.key = key;
      layer.append(element);
      shown.set(key, element);
    }
    gone.delete(key);

    // Only touch what changed: that keeps it fast on a phone
    if (element.dataset.card !== card || element.dataset.badge !== String(badge)) {
      element.dataset.card = card;
      element.dataset.badge = badge;
      element.innerHTML = cardFace(card) + (badge === '' ? '' : `<em>${badge}</em>`);
    }
    const name = `${cardClass(card)}${tap ? ' tap' : ''} ${state}`.trim();
    if (element.className !== name) element.className = name;
    element.style.setProperty('--w', w + 'px');
    element.setAttribute('aria-label', label ?? cardName(card));
    const place = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    if (element.style.transform !== place) {
      element.style.transform = place;
      moved.push([element, index]);
    }
    if (isNew && from && !prefersStill()) {
      element.animate([
        { transform: `translate(${from.x}px, ${from.y}px) scale(${(from.w ?? w) / w})` },
        { transform: place }
      ], { duration: SLIDE, delay, easing: 'ease-out', fill: 'backwards' });
    }
    element.style.zIndex = index + 1;
  });

  for (const key of gone) {
    shown.get(key).remove();
    shown.delete(key);
  }

  // A card that moves goes over the others, and gets its own layer back when it has arrived
  for (const [element, index] of moved) element.style.zIndex = index + 301;
  clearTimeout(layer.lowerTimer);
  layer.lowerTimer = setTimeout(() => {
    places.forEach(({ key }, index) => { const element = shown.get(key); if (element) element.style.zIndex = index + 1; });
  }, SLIDE + 40);

  // The Tab key stops once at the cards, and the arrow keys walk over them
  layer.tapKeys = places.filter(({ tap }) => tap).map(({ key }) => key);
  const stop = layer.tapKeys.includes(layer.tabKey) ? layer.tabKey : layer.tapKeys[0];
  for (const [key, element] of shown) element.tabIndex = key === stop ? 0 : -1;
  layer.tabKey = stop;
  // Your card is gone after you played it: go on with the first one, so that the keyboard does not get lost
  if (focused && gone.has(focused)) shown.get(stop)?.focus({ preventScroll: true });
}

function connectCards(layer, tap) {
  layer.addEventListener('click', event => {
    const card = event.target.closest('.card.tap');
    if (!card) return;
    layer.tabKey = card.dataset.key;
    tap(card.dataset.key);
  });
  layer.addEventListener('keydown', event => {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key], keys = layer.tapKeys ?? [];
    const now = keys.indexOf(document.activeElement?.dataset?.key);
    if (!step || now === -1) return;
    event.preventDefault();                                // stops the page from scrolling
    const element = layer.shownCards.get(layer.tabKey);
    layer.tabKey = keys[(now + step + keys.length) % keys.length];
    element.tabIndex = -1;
    layer.shownCards.get(layer.tabKey).tabIndex = 0;
    layer.shownCards.get(layer.tabKey).focus({ preventScroll: true });
  });
}

// Lets cards fly from one place to another, and takes them away again. Waits until they have arrived.
// cards is a pile, for example faceDown('A') for one card of which you only see the back.
async function flyCards(layer, cards, from, to, { gap = 90, duration = SLIDE + 60 } = {}) {
  if (prefersStill()) return;
  await Promise.all([...cards].map(async (card, i) => {
    const element = document.createElement('div');
    element.className = cardClass(card) + ' flying';
    element.innerHTML = cardFace(card);
    element.setAttribute('aria-hidden', 'true');
    element.style.setProperty('--w', from.w + 'px');
    layer.append(element);
    const flight = element.animate([
      { transform: `translate(${from.x}px, ${from.y}px)` },
      { transform: `translate(${to.x}px, ${to.y}px) scale(${to.w / from.w})` }
    ], { duration, delay: i * gap, easing: 'ease-in-out', fill: 'both' });
    await flight.finished.catch(() => {});
    element.remove();
  }));
}

function shakeCard(layer, key) {
  const element = layer.shownCards?.get(key);
  if (element && !prefersStill()) element.animate([0, -4, 4, -3, 0].map(x => ({ translate: x + 'px' })), 220);
}

/* ---------- Your hand ---------- */

// Works out where the cards of a hand lie, as large as possible. Returns { w, height, places },
// where places has an { x, y, w } for every card, counted from the top left of the hand.
//   width:  the room there is
//   max:    the largest width of one card
//   rows:   at most this many rows
//   breaks: numbers of cards that get some extra room before them, for a hand in groups
// At least 27 pixels of each card stay in sight, unless there are really too many.
function handPlaces({ count, width, max = 72, rows = 2, breaks = [] }) {
  const stripOf = w => Math.max(27, w * .5);
  const room = w => Math.max(1, Math.floor((width - w - breaks.length * w * .1) / stripOf(w)) + 1);     // cards in one row
  let w = max;
  while (w > 44 && room(w) * rows < count) w -= 2;
  const perRow = Math.max(room(w), Math.ceil(count / rows)), used = Math.max(1, Math.ceil(count / perRow));

  // Where each row begins. Groups stay together if they can.
  const starts = [0];
  for (let row = 1; row < used; row++) {
    const left = count - starts[row - 1], ideal = starts[row - 1] + Math.ceil(left / (used - row + 1));
    const fits = place => place - starts[row - 1] <= perRow && count - place <= perRow * (used - row);
    const best = breaks.filter(place => place > starts[row - 1] && fits(place)).sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal))[0];
    starts.push(best ?? ideal);
  }

  const places = [], rise = w * .22, step = w * .95;       // rise: room for a card that is picked up
  starts.forEach((start, row) => {
    const amount = (starts[row + 1] ?? count) - start;
    const gaps = breaks.filter(place => place > start && place < start + amount), gap = w * .22;
    const strip = amount > 1 ? Math.min(w * 1.06, (width - w - gaps.length * gap) / (amount - 1)) : 0;
    let x = (width - w - strip * (amount - 1) - gaps.length * gap) / 2;
    for (let i = start; i < start + amount; i++) {
      if (gaps.includes(i)) x += gap;
      places.push({ x, y: rise + row * step, w });
      x += strip;
    }
  });
  return { w, height: count ? rise + (used - 1) * step + w * 1.4 : 0, places };
}

// A hand in order. By suit: spades, hearts, clubs, diamonds, so red and black take turns. Otherwise by rank.
// `value` can give a rank another place, for example ace high: card => (rankOf(card) === ACE ? 14 : rankOf(card))
function sortCards(cards, bySuit = true, value = rankOf) {
  const order = bySuit ? card => suitOf(card) * 20 + value(card) : card => value(card) * 4 + suitOf(card);
  return [...cards].sort((a, b) => order(a) - order(b)).join('');
}

/* ---------- The other players ---------- */

// The names of the computer players. The same in every language.
const PLAYER_NAMES = ['Nora', 'Emil', 'Lina'];

// Seat 0 is you. people is how many persons share this phone, the others are computers.
function playerName(seat, people = 1) {
  if (people > 1) return t('playerNumber', { n: seat + 1 });
  return seat === 0 ? t('you') : PLAYER_NAMES[seat - 1];
}

const sidesFor = opponents => ({ 1: ['top'], 2: ['left', 'right'], 3: ['left', 'top', 'right'] })[opponents];

// Shows the players around the table. element is <div class="seats in-row"></div> for a row at the top of the
// layer, or class "seats around" for left, top and right. A seat is { name } and can also have:
//   cards: how many cards they hold    score: their points    text: a line of text, such as a bid or what they did
//   turn: true if it is their turn     dealer: true for a small mark     side: 'left', 'top' or 'right'
function drawSeats(element, seats) {
  while (element.children.length > seats.length) element.lastChild.remove();
  seats.forEach(({ name, cards, score, text = '', turn = false, dealer = false, side = 'top' }, index) => {
    const seat = element.children[index] ?? element.appendChild(document.createElement('div'));
    seat.className = turn ? 'seat on-turn' : 'seat';
    seat.dataset.side = side;
    const html = `<b>${name}${dealer ? `<i class="dealer" role="img" aria-label="${t('dealer')}" title="${t('dealer')}"></i>` : ''}</b>
      <span class="seat-numbers">${cards === undefined ? '' : `<span class="seat-cards" aria-label="${t('cardCount', { n: cards })}"><i></i>${cards}</span>`}
      ${score === undefined ? '' : `<span class="seat-score">${t('points', { n: score })}</span>`}</span>
      <span class="seat-text">${text}</span>`;
    if (seat.shownHtml !== html) seat.innerHTML = seat.shownHtml = html;
  });
}

// The place of a seat: a card of this width, in the middle of it. seat is one of the elements in the element for drawSeats().
function seatPlace(layer, seat, w) {
  const from = layer.getBoundingClientRect(), { left, top, width, height } = seat.getBoundingClientRect();
  return { x: left - from.left + (width - w) / 2, y: top - from.top + height / 2 - w * .7, w };
}

// The place in front of a player where a card for a trick lies. area = { x, y, width, height }
// is the middle of the table. side is 'left', 'top', 'right' or 'bottom' (you).
function frontPlace(side, w, { x, y, width, height }) {
  const h = w * 1.4, middle = { x: x + (width - w) / 2, y: y + (height - h) / 2 };
  // How far from the middle. The cards may overlap a little when there is not much room.
  const away = Math.min(w * 1.06, (width - w) / 2), up = Math.min(h * .56, (height - h) / 2);
  return {
    left: { x: middle.x - away, y: middle.y, w }, right: { x: middle.x + away, y: middle.y, w },
    top: { x: middle.x, y: middle.y - up, w }, bottom: { x: middle.x, y: middle.y + up, w }
  }[side];
}

/* ---------- Pop-ups ---------- */

// For playing with friends on one phone. Hide the cards first, because the pop-up only covers a part of the screen.
// The answer comes when the next player is ready, also when they close the pop-up with the Back button.
function passPhone(name) {
  let dialog = document.getElementById('pass-dialog');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'pass-dialog';
    dialog.setAttribute('aria-labelledby', 'pass-title');
    dialog.innerHTML = '<h2 id="pass-title"></h2><p></p><button class="main-button"></button>';
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    document.body.append(dialog);
  }
  dialog.querySelector('h2').textContent = t('passPhone', { name });
  dialog.querySelector('p').textContent = t('passPhoneInfo');
  dialog.querySelector('button').textContent = t('passReady', { name });
  dialog.showModal();
  return new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
}

// The points per round. rounds is a list with the points of every player: [[0, 12], [31, 0]]
function scoreTable(names, rounds) {
  const totals = names.map((_, player) => rounds.reduce((sum, points) => sum + points[player], 0));
  const row = (title, points) => `<tr><th scope="row">${title}</th>${points.map(value => `<td>${value}</td>`).join('')}</tr>`;
  return `<div class="score-scroll"><table class="results scores">
    <thead><tr><td></td>${names.map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead>
    <tbody>${rounds.map((points, i) => row(t('roundNumber', { n: i + 1 }), points)).join('')}</tbody>
    <tfoot>${row(t('total'), totals)}</tfoot></table></div>`;
}
