/*
  Rummy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the table of Rummy. The start screen, the pop-ups and the turns are in card-match-screen.js,
  and the cards that slide in card-table.js. Both are the same in all games that use them.
*/

let picked = '';         // the cards you tapped, to lay down or discard
let remark = '';         // why a tap did nothing. It stays until the next tap or move.
let stockPlace, pilePlace;   // where the two piles lie now, see drawTable()

const SORTS = { groups: 'sortGroups', suit: 'sortSuit', rank: 'sortRank' };
const sorting = () => (Object.hasOwn(SORTS, settings.sort) ? settings.sort : 'groups');
const choiceNow = () => rules.VARIANTS[game.table.variant];
const isMyTurn = () => isPersonsTurn() && !covered && game.table.turn === shownPlayer();
const allowed = move => isMyTurn() && rules.isAllowed(game.table, move);

/* ---------- The table ---------- */

// Your cards in order, and where a new group begins
function sortHand(hand) {
  if (sorting() !== 'groups') return { cards: sortCards(hand, sorting() === 'suit'), breaks: [] };
  const { melds, loose } = rules.arrange(choiceNow(), hand), breaks = [];
  let cards = '';
  for (const meld of melds) { cards += meld; breaks.push(cards.length); }
  return { cards: cards + sortCards(loose), breaks: breaks.filter(place => place < hand.length) };
}

// Works out where the melds on the table go, as large as fits. Returns a place for every card of every meld.
function placeMelds(melds, area) {
  for (let w = Math.max(50, Math.min(84, area.width * .13)); ; w -= 2) {
    const strip = Math.max(w * .5, 14), places = [];
    let x = 0, y = 0, fits = true;
    for (const { cards } of melds) {
      const width = w + strip * (cards.length - 1);
      if (x && x + width > area.width) { x = 0; y += w * 1.4 + 7; }
      if (width > area.width) fits = false;
      places.push([...cards].map((_, i) => ({ x: area.x + x + i * strip, y: area.y + y, w })));
      x += width + 9;
    }
    if ((fits && y + w * 1.4 <= area.height) || w <= 22) return places;
  }
}

function drawTable() {
  const { table } = game, me = shownPlayer(), layer = find('table'), mine = isMyTurn();
  const width = layer.clientWidth, height = layer.clientHeight, { last, melds } = table;
  if (!width || !height) return;

  drawSeats(find('seats'), opponents().map(player => ({
    name: nameOf(player), cards: table.hands[player].length,
    score: game.goal ? totals()[player] : undefined,
    text: noteOf(player), turn: !table.over && table.turn === player
  })));
  const top = find('seats').offsetHeight + 8;

  // Your hand at the bottom, with a row of buttons above it
  const { cards, breaks } = sortHand(table.hands[me]);
  const hand = handPlaces({ count: cards.length, width, max: Math.min(96, height * .165), breaks: covered ? [] : breaks });
  const handTop = height - hand.height, line = 50, room = handTop - top - line;
  find('actions').style.top = handTop - line + 4 + 'px';

  // The two piles in the middle. As soon as there are melds they move to the left, one above the other.
  if (melds.length) {
    const beside = room < 110, w = Math.max(26, Math.min(80, beside ? room / 1.4 : (room - 6) / 2.8, width * .15));
    stockPlace = { x: 0, y: top, w };
    pilePlace = beside ? { x: w + 5, y: top, w } : { x: 0, y: top + w * 1.4 + 6, w };
  } else {
    const w = Math.max(36, Math.min(120, room / 1.4 - 4, width * .26)), y = top + Math.max(0, (room - w * 1.4) / 2);
    stockPlace = { x: width / 2 - w - 8, y, w };
    pilePlace = { x: width / 2 + 8, y, w };
  }

  const places = [], drewNow = mine && !table.drew;
  if (table.stock || table.pile.length > 1) {
    places.push({ key: 'stock', card: faceDown('A'), ...stockPlace, badge: table.stock.length, tap: allowed('+'),
      state: hint === '+' ? 'marked' : '', label: t('stockName', { n: table.stock.length }) });
  }
  const seatOf = (player, w) => (player === me ? undefined : seatPlace(layer, find('seats').children[opponents().indexOf(player)], w));
  // The card below the last one stays, so that the last one can slide over it
  [...table.pile.slice(-2)].forEach((card, i, { length }) => {
    const isTop = i === length - 1;
    places.push({ key: card, card, ...pilePlace, tap: isTop && (drewNow || (mine && picked.length === 1)), label: t('pileName', { card: cardName(card) }),
      state: isTop && hint === '<' ? 'marked' : '', from: isTop && last && 'dk'.includes(last.move[0]) ? seatOf(last.player, pilePlace.w) : undefined });
  });

  const side = melds.length ? pilePlace.x + pilePlace.w + 12 : 0;
  const meldPlaces = placeMelds(melds, { x: side, y: top, width: width - side, height: room });
  melds.forEach((meld, i) => {
    const target = picked.length === 1 && (allowed('l' + picked + i) || allowed('s' + picked + i));
    const isHint = hint && 'ls'.includes(hint[0]) && Number(hint.slice(2)) === i;
    [...meld.cards].forEach((card, j) => {
      places.push({ key: card, card, ...meldPlaces[i][j], tap: target, state: target || isHint ? 'marked' : '',
        label: t('inMeld', { card: cardName(card) }), from: last && seatOf(last.player, meldPlaces[i][j].w) });
    });
  });

  const hinted = hint?.[0] === 'm' ? hint.slice(1) : hint && 'lsdk'.includes(hint[0]) ? hint[1] : '';
  [...cards].forEach((card, i) => {
    const { x, y } = hand.places[i];
    places.push({
      key: covered ? 'covered' + i : card, card: covered ? faceDown(card) : card, x, y: handTop + y, w: hand.w, tap: mine,
      state: hinted.includes(card) ? 'hinted' : picked.includes(card) ? 'picked' : mine && card === table.fresh ? 'fits' : '',
      from: dealing || (last?.player === me && last.move === '+') ? stockPlace : undefined, delay: dealing ? i * 50 : 0
    });
  });
  layCards(layer, places);

  drawActions();
  find('sort-text').textContent = t(SORTS[sorting()]);
}

// The buttons above your hand. A button that cannot be used now says why when you tap it.
function drawActions() {
  const { table } = game, choice = choiceNow(), buttons = [];
  if (isMyTurn() && table.drew) {
    if (choice.knock) buttons.push(['knock', 'knock', Boolean(knockMove())]);
    else buttons.push(['meld', 'layDown', Boolean(meldMove())]);
    if (allowed('b')) buttons.push(['back', 'takeBack', true]);
    buttons.push(['discard', 'discard', picked.length === 1 && allowed('d' + picked)]);
  }
  const html = buttons.map(([action, text, ready]) => `<button data-action="${action}" aria-disabled="${!ready}">${t(text)}</button>`).join('');
  if (find('actions').shownHtml !== html) find('actions').innerHTML = find('actions').shownHtml = html;
}

// The move of the button Lay down: the cards you picked, or else the first group in your hand
function meldMove() {
  const { melds } = picked ? { melds: [picked] } : rules.arrange(choiceNow(), game.table.hands[game.table.turn]);
  const cards = melds.find(cards => allowed('m' + cards));
  return cards ? 'm' + cards : null;
}

// The move of the button Knock: with the card you picked, or else with the one that leaves the fewest points
function knockMove() {
  const { table } = game, hand = table.hands[table.turn];
  const left = card => rules.arrange(choiceNow(), rules.without(hand, card)).points;
  const cards = [...(picked.length === 1 ? picked : hand)].filter(card => allowed('k' + card)).sort((a, b) => left(a) - left(b));
  return cards.length ? 'k' + cards[0] : null;
}

// For the seat of a player there is only room for a short name of a card, such as 7 with a heart
const shortName = card => (isJoker(card) ? t('joker') : `<span class="short card-colour-${suitOf(card)}" role="img" aria-label="${cardName(card)}">${RANK_SIGNS[rankOf(card)]}${shape('suit-' + suitOf(card))}</span>`);

function noteOf(player) {
  const note = game.table.notes[player];
  return note ? t(note[0], { card: note[1] ? shortName(note[1]) : '' }) : '';
}

// A card that an opponent takes flies to their seat. Your own cards slide there in drawTable().
function showMove(player) {
  const { move } = game.table.last, { taken } = game.table;
  if (player === shownPlayer() || !'+<'.includes(move)) return;
  const seat = seatPlace(find('table'), find('seats').children[opponents().indexOf(player)], stockPlace.w * .5);
  flyCards(find('table'), move === '+' ? faceDown('A') : taken, move === '+' ? stockPlace : pilePlace, seat);
}

/* ---------- Words ---------- */

function messageNow() {
  const { table } = game, { open, atOnce, knock } = choiceNow();
  if (covered || table.over) return '';
  if (!isMyTurn()) return t('hisTurn', { name: nameOf(table.turn) });
  if (remark) return remark;
  if (!table.drew) return t('drawFirst');
  if (allowed('b')) return atOnce ? t('notEmpty') : t('notEnough', { n: table.laid, open });
  if (picked.length === 1 && table.melds.some((_, i) => allowed('l' + picked + i) || allowed('s' + picked + i))) return t('tapMeld');
  if (knock ? knockMove() : meldMove()) return t(knock ? 'canKnock' : 'canLayDown');
  return t('nowDiscard');
}

function describeHint(move) {
  if (move === '+' || move === '<') return t(move === '+' ? 'hintDraw' : 'hintTake');
  if (move === 'b' || move[0] === 'm') return t(move === 'b' ? 'hintBack' : 'hintMeld');
  const { table } = game, holds = move[0] === 'd' && !choiceNow().knock && holdsBack(table, choiceNow(), table.hands[table.turn], 'hard') &&
    rules.arrange(choiceNow(), table.hands[table.turn]).melds.length > 0;
  return t(holds ? 'hintHold' : { l: 'hintLayOff', s: 'hintSwap', d: 'hintDiscard', k: 'hintKnock' }[move[0]], { card: cardName(move[1]) });
}

function describeEnd() {
  const { over: { winner, points, times, blocked }, result } = game.table;
  if (result) {
    const mine = result.dead[result.knocker], theirs = result.dead[1 - result.knocker];
    if (result.gin) return t('endGin', { n: theirs });
    return t(winner === result.knocker ? 'endKnock' : 'endUndercut', { mine, theirs, n: Math.abs(mine - theirs) });
  }
  if (choiceNow().knock) return t('endEmpty');
  return [blocked ? t('endBlocked') : '', winner >= 0 ? t('endPoints', { n: points[winner] }) : '', times ? t('endDouble') : ''].filter(Boolean).join(' ');
}

// The rules of the variant you are playing, made from the list in rules.js
function rulesText() {
  const { knock, open, atOnce, bonus, highAce, ace, joker } = choiceNow();
  if (knock) return [t('rulesGroups'), t('rulesAceLow'), t('rulesGinTurn'), t('rulesGinKnock', { n: knock }), t('rulesGinPoints'), t('rulesHint')];
  return [
    t('rulesGoal'), t('rulesGroups'), t(highAce ? 'rulesAceHigh' : 'rulesAceLow'), t('rulesTurn'), t('rulesTap'),
    ...(atOnce ? [t('rulesAtOnce')] : [t('rulesLayOff')]),
    ...(open ? [t('rulesOpen', { open }), t('rulesJoker')] : []),
    t('rulesPoints', { ace }),
    ...(joker ? [t('rulesJokerPoints', { n: joker })] : []),
    ...(bonus ? [t('rulesBonus')] : []),
    t('rulesHint')
  ];
}

/* ---------- Taps ---------- */

function forgetTaps() {
  picked = remark = '';
}

function tapCard(key) {
  if (!isMyTurn()) return;
  const { table } = game;
  if (key === 'stock') return act('+');
  if (key === table.pile.at(-1)) return table.drew ? discard() : act('<');
  const meld = table.melds.findIndex(({ cards }) => cards.includes(key));
  // A joker that you can free is worth more than a longer group
  if (meld >= 0) return act('s' + picked + meld) || act('l' + picked + meld);
  picked = picked.includes(key) ? picked.replace(key, '') : picked + key;
  remark = '';
  hint = null;
  draw();
}

function say(text) {
  remark = text;
  hint = null;
  draw();
}

function discard() {
  if (picked.length !== 1) return say(t(picked ? 'pickOne' : 'pickFirst'));
  if (act('d' + picked)) return;
  if (allowed('b')) return say('');                        // messageNow() tells what is missing
  say(t('notBack'));
}

function layDown() {
  const move = meldMove(), { open } = choiceNow();
  if (move) return act(move);
  say(open && picked && rules.makeMeld(choiceNow(), picked) ? t('tooFew', { open }) : t('noMeld'));
}

function knock() {
  const move = knockMove(), { table } = game, hand = table.hands[table.turn];
  if (move) return act(move);
  const left = Math.min(...[...(picked.length === 1 ? picked : hand)].map(card => rules.arrange(choiceNow(), rules.without(hand, card)).points));
  say(t(left <= choiceNow().knock ? 'notBack' : 'tooMuch', { n: left, most: choiceNow().knock }));
}

connectCards(find('table'), tapCard);
connectList('actions', 'action', action => ({ meld: layDown, discard, knock, back: () => act('b') })[action]());
find('sort-button').addEventListener('click', () => {
  const names = Object.keys(SORTS);
  changeSetting('sort', names[(names.indexOf(sorting()) + 1) % names.length]);
  draw();
});

startScreen();
