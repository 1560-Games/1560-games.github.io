/*
  1560 Games Spades, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the rules of thumb for Spades: how much to bid, and which card to play.
  How the computer thinks ahead with these is in tricks-computer.js.
*/

/* ---------- Bidding ---------- */

const suitsOfHand = hand => {
  const suits = ['', '', '', ''];
  for (const card of hand) suits[suitOf(card)] += card;
  return suits;
};

// How many tricks will this hand win, more or less?
function estimateTricks({ hands, turn }) {
  const suits = suitsOfHand(hands[turn]), spades = suits[SPADES].length;
  const has = (suit, rank) => suits[suit].includes(cardOf(suit, rank));
  let tricks = 0;
  for (const suit of [1, 2, 3]) {
    const long = suits[suit].length;
    if (has(suit, ACE)) tricks += long > 6 ? .6 : .95;
    if (has(suit, KING)) tricks += long === 1 ? .2 : long > 5 ? .4 : has(suit, ACE) ? .8 : .65;
    if (has(suit, QUEEN) && long > 2) tricks += long > 4 ? .1 : has(suit, ACE) || has(suit, KING) ? .4 : .2;
    // A short suit is a chance to win with a small spade
    if (long < 2 && spades > 1) tricks += Math.min(spades - 1, 2 - long) * .45;
  }
  if (has(SPADES, ACE)) tricks += 1;
  if (has(SPADES, KING)) tricks += spades > 1 ? .95 : .5;
  if (has(SPADES, QUEEN)) tricks += spades > 2 ? .75 : .25;
  return tricks + Math.max(0, spades - 3) * .75;
}

// How dangerous is this hand for nil? Below 1 it is worth a try.
function nilRisk({ hands, turn }) {
  const suits = suitsOfHand(hands[turn]);
  let risk = 0;
  suits.forEach((cards, suit) => {
    // The lowest cards protect the high ones: your second lowest card should not be higher than a 6, and so on
    const ranks = [...cards].map(highRank).sort((a, b) => a - b);
    ranks.slice(0, 4).forEach((rank, i) => { risk += Math.max(0, rank - (suit === SPADES ? 5 : 6.5) - i * 2) * (suit === SPADES ? .16 : .07); });
    if (suit === SPADES) risk += cards.includes(cardOf(SPADES, ACE)) ? 9 : cards.includes(cardOf(SPADES, KING)) ? 1.2 : 0;
    if (suit === SPADES && ranks.length > 3) risk += (ranks.length - 3) * .7;
  });
  return risk;
}
const mayTryNil = table => nilRisk(table) < 1.6;

function quickBid(table) {
  const allowed = RULES.actions(table).map(action => Number(action.slice(1)));
  const wanted = Math.max(1, Math.round(estimateTricks(table) - .15)), partner = VARIANTS[table.variant].partners ? table.bids[(table.turn + 2) % 4] : null;
  const canNil = allowed.includes(0) && (allowed.length === 1 || nilRisk(table) < (partner === 0 ? .4 : .75) ||
    (VARIANTS[table.variant].bids === 'suicide' && nilRisk(table) < 2 && wanted < SUICIDE_BID));
  if (canNil) return 'b0';
  const numbers = allowed.filter(bid => bid > 0);
  return 'b' + numbers.reduce((best, bid) => (Math.abs(bid - wanted) < Math.abs(best - wanted) ? bid : best));
}

/* ---------- Playing ---------- */

// Does this player want the trick? 'win', 'lose', or 'cover': high cards to protect the nil of the partner.
function wishOf(table) {
  const { variant, bids, tricks, turn, hands } = table, { partners } = VARIANTS[variant], partner = (turn + 2) % 4;
  if (bids[turn] === 0 && tricks[turn] === 0) return 'lose';
  if (partners && bids[partner] === 0 && tricks[partner] === 0 && hands[partner]) return 'cover';
  const need = side => {
    let count = 0;
    bids.forEach((bid, seat) => { if (GAME.sideOf(variant, seat) === side && bid) count += bid - tricks[seat]; });
    return count;
  };
  const mine = GAME.sideOf(variant, turn), left = hands[turn].length;
  if (need(mine) > 0) return 'win';
  // Our bid is made. More tricks are only good if they stop somebody else from making theirs.
  const others = GAME.sideList(table).filter(side => side !== mine).map(need);
  return others.some(count => count > 0 && left - count <= 2) ? 'win' : 'lose';
}

function quickAction(table) {
  if (table.phase === 'bid') return quickBid(table);
  const cards = legalCards(table), wish = wishOf(table);
  if (cards.length === 1) return cards[0];
  const { partners } = VARIANTS[table.variant], isPartner = seat => partners && seat % 2 === table.turn % 2;
  if (!table.trick) return wish === 'lose' ? leadToLose(table, cards) : leadToWin(table, cards, wish);
  if (wish === 'lose') return followToLose(table);
  if (wish === 'cover') {
    // Take the trick from the partner, or play high so that they can stay below it
    const partner = (table.turn + 2) % 4, winners = cards.filter(card => wouldWin(table, card));
    const partnerWins = seatOf(table, winningPlace(table)) === partner, partnerPlayed = table.trick.length >= 2;
    if (partnerWins && winners.length) return cheapest(table, winners);
    if (!partnerPlayed && winners.length) return dearest(table, winners);
    if (partnerPlayed && !partnerWins) return followToWin(table, () => false);
  }
  return followToWin(table, isPartner);
}

// Start low, in a suit where others have higher cards
const leadToLose = (table, cards) => cheapest(table, cards);

function leadToWin(table, cards, wish) {
  const side = cards.filter(card => suitOf(card) !== SPADES), hand = table.hands[table.turn];
  if (wish === 'cover' && side.length) return dearest(table, side);
  // Aces, and kings when the ace is gone, before somebody can trump them
  const sure = side.filter(card => highRank(card) >= QUEEN && isBoss(table, card));
  if (sure.length) return sure.reduce((best, card) => (suitsOfHand(hand)[suitOf(card)].length < suitsOfHand(hand)[suitOf(best)].length ? card : best));
  const trumps = cards.filter(card => suitOf(card) === SPADES);
  if (trumps.length) {
    const top = dearest(table, trumps);
    if (isBoss(table, top) && (trumps.length > 3 || trumps.length === cards.length)) return top;
  }
  if (!side.length) return cheapest(table, cards);
  // Otherwise a low card. Not from a suit in which our king or queen still needs protection
  const suits = suitsOfHand(side);
  return side.reduce((best, card) => {
    const cost = highRank(card) + ([...suits[suitOf(card)]].some(other => highRank(other) === KING || highRank(other) === QUEEN) ? 3 : 0);
    return cost < best.cost ? { card, cost } : best;
  }, { card: side[0], cost: Infinity }).card;
}
