/*
  1560 Games Hearts, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the rules of thumb for Hearts: which cards to pass, and which card to play.
  How the computer thinks ahead with these is in tricks-computer.js.
*/

/* ---------- Passing ---------- */

// All cards in your hand, the ones you would like to lose first
function byDanger({ variant, hands, turn }) {
  const hand = hands[turn], counts = [0, 0, 0, 0];
  for (const card of hand) counts[suitOf(card)]++;
  const lowSpades = [...hand].filter(card => suitOf(card) === 0 && highRank(card) < QUEEN).length;
  const danger = card => {
    const suit = suitOf(card), rank = highRank(card), points = pointsOfCard(variant, card);
    if (points < 0) return -20;                                   // the jack of diamonds: keep it
    // High spades are fine with enough low ones to hide behind, otherwise they are the worst cards
    if (suit === 0) return rank >= QUEEN ? (lowSpades >= 4 ? 3 : 22 + (rank === QUEEN ? 4 : 0)) : -6;
    return rank + (suit === HEARTS ? 2 : 0) + Math.max(0, 4 - counts[suit]) * 1.5 - (rank < 6 ? 6 : 0);
  };
  return [...hand].map(card => [card, danger(card)]).sort((a, b) => b[1] - a[1]).map(([card]) => card);
}

/* ---------- Playing ---------- */

const highestOf = cards => cards.reduce((best, card) => (highRank(card) > highRank(best) ? card : best));
const lowestOf = cards => cards.reduce((best, card) => (highRank(card) < highRank(best) ? card : best));

function quickAction(table) {
  if (table.phase === 'pass') return 'p' + byDanger(table).slice(0, PASS_COUNT).join('');
  const cards = legalCards(table);
  if (cards.length === 1) return cards[0];
  if (!table.trick) return chooseLead(table, cards);
  return suitOf(cards[0]) === suitOf(table.trick[0]) ? chooseFollow(table, cards) : chooseDiscard(table, cards);
}

// Starting a trick: with the card that will most likely be beaten
function chooseLead(table, cards) {
  const { variant, hands, turn, played } = table, hand = hands[turn];
  // For every suit: which cards can the others still have?
  const out = ['', '', '', ''];
  for (const card of DECKS[variant]) if (!played.includes(card) && !hand.includes(card)) out[suitOf(card)] += card;
  const queenIsOut = out[0].includes(QUEEN_OF_SPADES);
  let best = cards[0], least = Infinity;
  for (const card of cards) {
    const suit = suitOf(card), rank = highRank(card), others = out[suit];
    let lower = 0;
    for (const other of others) if (highRank(other) < rank) lower++;
    // Few cards of this suit left means that somebody will throw points on it
    let risk = others ? lower / others.length * (1 + 3 / others.length) : 3;
    if (suit === HEARTS) risk *= 1.5;
    if (suit === 0 && queenIsOut) risk = rank > QUEEN ? 5 : risk - .4;     // low spades drive the queen out
    if (pointsOfCard(variant, card) > 1 && suit === 0) risk += 4;
    if (pointsOfCard(variant, card) < 0) risk += 3;
    if (risk < least || (risk === least && rank > highRank(best))) { best = card; least = risk; }
  }
  return best;
}

function chooseFollow(table, cards) {
  const { variant, trick, taken, turn } = table;
  const winning = trick[winningPlace(table)], points = pointsOfCards(variant, trick), isLast = trick.length === table.hands.length - 1;
  const under = cards.filter(card => highRank(card) < highRank(winning)), over = cards.filter(card => highRank(card) > highRank(winning));
  const cheap = list => { const free = list.filter(card => pointsOfCard(variant, card) <= 0); return free.length ? free : list; };

  // A trick worth having: the jack of diamonds is in it, or we can win with it
  if (over.length && points < 0) return highestOf(over);
  if (isLast) {
    const jack = over.find(card => pointsOfCard(variant, card) < 0);
    if (jack && points < 10) return jack;
  }
  // Somebody is taking everything. A few points are better than that.
  if (over.length && points > 0 && points <= 4 && VARIANTS[variant].moon) {
    const taker = seatOf(table, winningPlace(table)), theirs = pointsOfCards(variant, taken[taker]);
    if (taker !== turn && theirs >= 12 && taken.every((cards, seat) => seat === taker || pointsOfCards(variant, cards) <= 0)) return highestOf(over);
  }
  // Stay below the winning card if we can, with a card that costs others points or else the highest
  if (under.length) {
    const costly = under.filter(card => suitOf(card) === 0 && pointsOfCard(variant, card) > 1);
    if (costly.length) return highestOf(costly);
    const giveable = under.filter(card => pointsOfCard(variant, card) >= 0);       // not the jack of diamonds
    if (!(isLast && !points && over.length)) return highestOf(giveable.length ? giveable : under);
  }
  // The last player takes a trick without points with the highest card, to be rid of it
  if (isLast) return highestOf(cheap(over.length ? over : cards));
  // Points can still fall. Early on that is not likely, so then a high card is a good one to lose.
  if (!points && table.played.length < 2 * table.hands.length && suitOf(trick[0]) !== 0) return highestOf(cheap(cards));
  return lowestOf(cheap(cards));
}

// Not able to follow: the moment to give away points and dangerous cards
function chooseDiscard({ variant, hands, turn, played }, cards) {
  const hand = hands[turn], counts = [0, 0, 0, 0], queenIsOut = !played.includes(QUEEN_OF_SPADES) && !hand.includes(QUEEN_OF_SPADES);
  for (const card of hand) counts[suitOf(card)]++;
  let best = cards[0], most = -Infinity;
  for (const card of cards) {
    const suit = suitOf(card), rank = highRank(card), points = pointsOfCard(variant, card);
    let value = rank + 8 / counts[suit];
    if (points < 0) value = -20;
    else if (suit === 0) value += points > 1 ? 40 + points : queenIsOut && rank > QUEEN ? 30 : 0;
    else if (suit === HEARTS) value += rank > 6 ? 8 : 2;
    if (value > most) { best = card; most = value; }
  }
  return best;
}
