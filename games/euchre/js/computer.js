/*
  1560 Games Euchre, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the rules of thumb for Euchre: when to choose trumps, what to put away, and which card to play.
  How the computer thinks ahead with these is in tricks-computer.js.
*/

/* ---------- Choosing trumps ---------- */

// How many tricks would this hand win with these trumps, more or less?
function strength(hand, trumps, variant) {
  const table = { trumps }, count = [0, 0, 0, 0], { lowest } = VARIANTS[variant];
  let tricks = 0, trumpCount = 0;
  for (const card of hand) {
    const suit = suitIn(table, card), power = powerIn(table, card);
    if (suit === trumps) {
      trumpCount++;
      tricks += power >= RIGHT ? 1 : power === LEFT ? .85 : power === 14 ? .7 : power >= QUEEN ? .5 : .35;
    } else {
      count[suit]++;
      if (power === 14) tricks += lowest < 9 ? .6 : .5;
    }
  }
  // A missing suit is a chance to win with a small trump
  const missing = [0, 1, 2, 3].filter(suit => suit !== trumps && !count[suit]).length;
  if (trumpCount > 1) tricks += Math.min(trumpCount - 1, missing) * .25;
  return tricks + Math.max(0, trumpCount - 2) * .3;
}

const NEEDED = 2.05, ALONE = 4;                              // the partner is good for about one trick more

function chooseTrumps({ variant, hands, phase, turn, dealer, up }) {
  const hand = hands[turn], pairs = VARIANTS[variant].players === 4, needed = NEEDED + (pairs ? 0 : .35);
  if (phase === 'blind') return pick(RULES.actions({ variant, phase, hands, turn, dealer, up }));
  if (phase === 'order') {
    const suit = suitOf(up), mine = turn === dealer, partner = pairs && turn === (dealer + 2) % 4;
    // The dealer gets the turned-up card, and can put away the worst one
    const value = strength(mine ? hand + up : hand, suit, variant) + (mine ? 0 : partner ? .4 : -.35);
    if (pairs && value >= ALONE) return 'alone';
    if (partner && VARIANTS[variant].partnerAlone) return value >= 3.3 ? 'alone' : 'pass';
    return value >= needed ? 'take' : 'pass';
  }
  const values = [0, 1, 2, 3].map(suit => (suit === suitOf(up) ? -1 : strength(hand, suit, variant))), best = Math.max(...values), suit = values.indexOf(best);
  if (pairs && best >= ALONE) return 'a' + suit;
  const must = VARIANTS[variant].stick && turn === dealer;
  return must || best >= needed ? 's' + suit : 'pass';
}

// The dealer puts away the lowest card, best of all the only one of its suit
function chooseDiscard(table) {
  const hand = [...table.hands[table.turn]], trumps = table.trumps;
  const value = card => {
    const suit = suitIn(table, card), power = powerIn(table, card);
    if (suit === trumps) return 40 + power;
    return power + (power === 14 ? 20 : 0) - (hand.filter(other => suitIn(table, other) === suit).length === 1 ? 4 : 0);
  };
  return 'd' + hand.reduce((worst, card) => (value(card) < value(worst) ? card : worst));
}

/* ---------- Playing ---------- */

function quickAction(table) {
  if (table.phase === 'discard') return chooseDiscard(table);
  if (table.phase !== 'play') return chooseTrumps(table);
  const cards = legalCards(table);
  if (cards.length === 1) return cards[0];
  const { variant, turn, maker, trumps, out } = table, mySide = GAME.sideOf(variant, turn), makers = GAME.sideOf(variant, maker);
  // With three players, the two against the maker help each other
  const isPartner = seat => (GAME.sides(variant) === 2 ? GAME.sideOf(variant, seat) === mySide : turn !== maker && seat !== maker);
  if (table.trick) return followToWin(table, isPartner);

  const mine = cards.filter(card => suitIn(table, card) === trumps), side = cards.filter(card => suitIn(table, card) !== trumps);
  if (mySide === makers && mine.length) {
    // The makers draw the trumps of the others, as long as they have high ones
    const top = dearest(table, mine);
    if (isBoss(table, top) && (mine.length > 1 || !side.length)) return top;
    if (turn === maker && mine.length > 2) return top;
    if (turn !== maker && table.tricks.every(count => !count) && out === -1 && mine.length > 1) return top;
  }
  const sure = side.filter(card => isBoss(table, card));
  if (sure.length) return sure[0];
  return side.length ? cheapest(table, side) : dearest(table, cards);
}
