/*
  Crazy Eights, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the table of Crazy Eights. The start screen, the pop-ups and the turns are in card-match-screen.js,
  and the cards that slide in card-table.js. Both are the same in all games that use them.
*/

let asking = null;       // the wild card you tapped, while you choose a suit
let remark = '';         // why a tap did nothing. It stays until the next tap or move.
let stockPlace, handOf;  // where the draw pile and your cards lie now, see drawTable()

const isMyTurn = () => isPersonsTurn() && !covered && game.table.turn === shownPlayer();
const rankName = rank => { const name = t('rank' + rank); return name[0].toUpperCase() + name.slice(1); };

/* ---------- The table ---------- */

function drawTable() {
  const { table } = game, me = shownPlayer(), layer = find('table'), moves = isMyTurn() ? rules.legalMoves(table) : [];
  const width = layer.clientWidth, height = layer.clientHeight;
  if (!width || !height) return;

  drawSeats(find('seats'), opponents().map(player => ({
    name: nameOf(player), cards: table.hands[player].length,
    score: game.goal ? totals()[player] : undefined,
    text: noteOf(player), turn: !table.over && table.turn === player
  })));
  const top = find('seats').offsetHeight + 8;

  // Your hand at the bottom. Rows of cards may take about half of the table.
  const cards = sortCards(table.hands[me]);
  const hand = handOf = handPlaces({ count: cards.length, width, max: Math.min(96, height * .17), rows: cards.length > 24 ? 3 : 2 });
  const handTop = height - hand.height;

  // The two piles in the middle, with a line of text or a button below them
  const line = 46, room = handTop - top - line;
  const w = Math.max(40, Math.min(120, room / 1.4 - 2, width * .26)), y = top + Math.max(0, (room - w * 1.4) / 2);
  stockPlace = { x: width / 2 - w - 8, y, w };
  const pilePlace = { x: width / 2 + 8, y, w };
  find('below-piles').style.transform = `translate(0, ${(y + w * 1.4 + 4).toFixed(1)}px)`;
  find('suit-choice').style.top = (top + handTop) / 2 + 'px';

  const { last } = table, places = [];
  if (table.stock) {
    places.push({ key: 'stock', card: faceDown('A'), ...stockPlace, badge: table.stock.length, tap: isMyTurn(),
      state: hint === '+' || (table.due && isMyTurn()) ? 'hinted' : '', label: t('stockName', { n: table.stock.length }) });
  } else if (moves.includes('+')) {
    places.push({ key: 'stock', card: faceDown('A'), ...stockPlace, tap: true, label: t('stockName', { n: table.pile.length - 1 }) });
  }
  // The card below the last one stays, so that the last one can slide over it
  for (const card of table.pile.slice(-2)) {
    places.push({ key: card, card, ...pilePlace, label: t('pileName', { card: cardName(card) }),
      from: last?.move[0] === card && last.player !== me ? placeOf(last.player, w) : undefined });
  }
  const isNewHand = dealing || (last?.player === me && last.drew);
  [...cards].forEach((card, i) => {
    const { x, y: down } = hand.places[i], fit = moves.some(move => move[0] === card);
    places.push({
      key: covered ? 'covered' + i : card, card: covered ? faceDown(card) : card, x, y: handTop + down, w: hand.w, tap: isMyTurn(),
      state: hint?.[0] === card ? 'hinted' : asking === card ? 'picked' : settings.showFits && isMyTurn() && !fit ? 'dimmed' : '',
      from: isNewHand ? stockPlace : undefined, delay: dealing ? i * 60 : 0
    });
  });
  layCards(layer, places);

  drawBelow(moves);
  find('suit-choice').hidden = asking === null;
}

// The middle of a player's seat, for a card of this width
const placeOf = (player, w) => seatPlace(find('table'), find('seats').children[opponents().indexOf(player)], w);

// Below the piles: the suit that was asked, the direction, your own wild rank, and the button to pass
function drawBelow(moves) {
  const { table } = game, choice = rules.VARIANTS[table.variant], parts = [];
  if (table.suit >= 0) parts.push(`<span class="chip asked card-colour-${table.suit}">${shape('suit-' + table.suit)}${t('asked', { suit: t('suit' + table.suit) })}</span>`);
  if (choice.reverse && game.players > 2) {
    const text = t(table.way === 1 ? 'toRight' : 'toLeft');
    parts.push(`<span class="chip" role="img" aria-label="${text}" title="${text}"><svg class="way" viewBox="0 0 24 24"><path d="${table.way === 1 ? 'M4 12h15M13 6l6 6-6 6' : 'M20 12H5M11 6l-6 6 6 6'}"/></svg></span>`);
  }
  if (choice.countdown && !table.over) parts.push(`<span class="chip">${t('wildNow', { rank: rankName(rules.wildRank(table, shownPlayer())) })}</span>`);
  if (moves.includes('-')) parts.push(`<button class="pass${hint === '-' ? ' hinted-button' : ''}" data-pass>${t('pass')}</button>`);
  const html = parts.join('');
  if (find('below-piles').shownHtml !== html) find('below-piles').innerHTML = find('below-piles').shownHtml = html;
}

// What a player did last. Holding one card is the most important news.
function noteOf(player) {
  const { hands, notes, numbers, over } = game.table;
  const number = numbers?.[player] ? t('wildNow', { rank: RANK_SIGNS[numbers[player]] }) : '';
  if (hands[player].length === 1 && !over && !numbers) return `<strong>${t('lastCard')}</strong>`;
  if (!notes[player] || notes[player][0] === 'notePlayed') return number;
  return t(notes[player][0], { n: notes[player][1] });
}

// Cards that an opponent draws fly from the pile to their seat. Your own cards slide there in drawTable().
function showMove(player) {
  const { last } = game.table;
  if (last.drew && player !== shownPlayer()) flyCards(find('table'), faceDown('A').repeat(Math.min(last.drew, 6)), stockPlace, placeOf(player, stockPlace.w * .5));
}

/* ---------- Words ---------- */

function messageNow() {
  const { table } = game;
  if (covered || table.over) return '';
  if (!isMyTurn()) return t('hisTurn', { name: nameOf(table.turn) });
  if (asking) return t('pickSuit');
  if (remark) return remark;
  const moves = rules.legalMoves(table), canPlay = moves.length > 1;
  if (table.due) return t(canPlay ? 'mustDrawOr' : 'mustDraw', { n: table.due });
  if (table.again) return t('playAgain');
  if (table.drew) return t('playOrPass');
  return t(canPlay ? 'yourTurn' : moves[0] === '-' ? 'nothingLeft' : 'nothingFits');
}

function describeHint(move) {
  if (move === '+') return t('hintDraw');
  if (move === '-') return t('hintPass');
  const card = cardName(move[0]);
  return move.length > 1 ? t('hintAsk', { card, suit: t('suit' + move[1]) }) : t('hintPlay', { card });
}

function describeEnd() {
  const { table } = game, { winner, points } = table.over;
  if (table.numbers && winner >= 0) return '';
  const blocked = winner === -1 || table.hands[winner].length > 0;
  return [blocked ? t('endBlocked') : '', winner >= 0 ? t('endPoints', { n: points[winner] }) : ''].filter(Boolean).join(' ');
}

// The rules of the variant you are playing, made from the list in rules.js
function rulesText() {
  const choice = rules.VARIANTS[game.table.variant], names = ranks => [ranks].flat().map(rankName).join(', ');
  return [
    t('rulesGoal'), t('rulesFit'),
    t(choice.drawOn ? 'rulesDrawOn' : 'rulesDraw'),
    choice.countdown ? t('rulesCountdown') : t('rulesWild', { rank: names(choice.wild) }),
    ...(choice.wildOnWild === false ? [t('rulesNoWildOnWild')] : []),
    ...Object.entries(choice.draw ?? {}).map(([rank, n]) => t('rulesDrawCard', { rank: Number(rank) === JOKER ? rankOfJoker() : names(Number(rank)), n })),
    ...(choice.jokers ? [t('rulesJoker')] : []),
    ...(choice.skip ? [t('rulesSkip', { rank: names(choice.skip) })] : []),
    ...(choice.reverse ? [t('rulesReverse', { rank: names(choice.reverse) })] : []),
    ...(choice.again ? [t('rulesAgain', { rank: names(choice.again) })] : []),
    ...(choice.countdown ? [] : [t('rulesPoints')]),
    t('rulesHint')
  ];
}
const rankOfJoker = () => { const name = t('joker'); return name[0].toUpperCase() + name.slice(1); };

/* ---------- Taps ---------- */

function forgetTaps() {
  asking = null;
  remark = '';
}

function tapCard(key) {
  if (!isMyTurn()) return;
  const { table } = game, moves = rules.legalMoves(table);
  if (key === 'stock') {
    if (!act('+')) say(t('alreadyDrew'));
    return;
  }
  if (asking === key) { forgetTaps(); return draw(); }     // a second tap puts the wild card back
  const possible = moves.filter(move => move[0] === key);
  if (!possible.length) {
    shakeCard(find('table'), key);
    const name = cardName(key);
    return say(t('doesNotFit', { card: name[0].toUpperCase() + name.slice(1) }));
  }
  // The suit does not matter any more with your very last card
  if (possible.length === 1 || (table.hands[table.turn].length === 1 && !table.numbers)) return act(possible[0]);
  forgetTaps();
  hint = null;
  asking = key;
  draw();
  find('suit-choice').querySelector('button').focus({ preventScroll: true });
}

function say(text) {
  forgetTaps();
  hint = null;
  remark = text;
  draw();
}

connectCards(find('table'), tapCard);
connectList('suit-choice', 'suit', suit => act(asking + suit));
connectList('below-piles', 'pass', () => act('-'));

find('suit-choice').innerHTML = [0, 1, 2, 3].map(suit => `<button data-suit="${suit}" data-label="suit${suit}" class="card-colour-${suit}">${shape('suit-' + suit)}</button>`).join('');
startScreen();
