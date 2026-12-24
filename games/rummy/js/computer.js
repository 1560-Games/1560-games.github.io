/*
  Rummy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer players. They play fair: they use only their own cards and what everybody can see.
    easy    lays down what it has, and throws away any loose card
    medium  takes useful open cards, keeps cards that nearly belong together, and gets rid of high cards
    hard    also counts which cards can still come, and does not throw away what the next player seems to collect.
            It works out how good its hand can become with every card that is left.
*/

function chooseMove(table, level, random) {
  const choice = rules.VARIANTS[table.variant], hand = table.hands[table.turn];
  if (!table.drew) return chooseDraw(table, choice, hand, level, random);
  return laying(table, choice, hand, level) ?? chooseDiscard(table, choice, hand, level, random);
}

/* ---------- Drawing ---------- */

function chooseDraw(table, choice, hand, level, random) {
  const draw = rules.isAllowed(table, '+') ? '+' : '<', open = table.pile.at(-1);
  if (!open) return '+';
  if (isJoker(open)) return '<';
  if (level === 'easy' && random() < .4) return draw;      // it did not look
  if (level === 'hard' && choice.knock) {
    // Also take it if that leaves clearly less in loose cards than an average card from the draw pile would,
    // for example a 2 in exchange for a king
    const after = rules.arrange(choice, hand + open);
    const highest = Math.max(0, ...[...after.loose].filter(card => card !== open).map(card => rules.cardPoints(choice, card)));
    return after.points - highest < expectedPoints(choice, hand, unseenCards(table)) - 3 ? '<' : draw;
  }
  // Take the open card only if it makes a meld, and leaves fewer points in loose cards
  const now = rules.arrange(choice, hand), after = rules.arrange(choice, hand + open);
  if (after.loose.includes(open)) return draw;
  // The card that has to go again
  const highest = Math.max(0, ...[...after.loose].map(card => rules.cardPoints(choice, card)));
  return after.points - highest < now.points ? '<' : draw;
}

/* ---------- Laying down ---------- */

// Against one opponent it pays to keep your melds in your hand for a while: then there is nothing on the table for
// the other to lay off on. The level hard does that as long as the opponent has three cards or more.
function holdsBack(table, choice, hand, level) {
  return level === 'hard' && choice.bonus && table.players === 2 && table.hands[1 - table.turn].length > 2 &&
    rules.arrange(choice, hand).loose.length > 1;
}

// The next move to lay something down, or null if there is nothing to do
function laying(table, choice, hand, level) {
  if (choice.knock) return null;                           // Gin: see chooseDiscard()
  if (holdsBack(table, choice, hand, level)) return null;
  const allowed = move => rules.isAllowed(table, move), { melds, loose } = rules.arrange(choice, hand);
  const player = table.turn, opened = !choice.open || rules.canLayOff(table);

  // A joker on the table that I can replace
  if (choice.jokers && opened) {
    for (const card of hand) for (let i = 0; i < table.melds.length; i++) if (allowed('s' + card + i)) return 's' + card + i;
  }
  if (melds.length) {
    const move = 'm' + melds[0];
    if (choice.atOnce) {
      if (loose.length <= 1 && allowed(move)) return move;
    } else if (opened) {
      if (allowed(move)) return move;
    } else {
      const total = table.laid + melds.reduce((sum, cards) => sum + rules.meldPoints(choice, rules.makeMeld(choice, cards)), 0);
      if (total >= choice.open && allowed(move)) return move;
    }
  }
  if (!rules.isSettled(table, loose.length === 1 ? '' : hand)) return 'b';      // it was not enough after all

  // Single cards on what is there already. Keep a joker, unless it is the last thing to get rid of.
  for (const card of loose) {
    if (isJoker(card) && loose.length > 2) continue;
    for (let i = 0; i < table.melds.length; i++) if (allowed('l' + card + i)) return 'l' + card + i;
  }
  return null;
}

/* ---------- Discarding ---------- */

function chooseDiscard(table, choice, hand, level, random) {
  const { loose } = rules.arrange(choice, hand);
  const possible = [...new Set(hand)].filter(card => rules.isAllowed(table, 'd' + card));
  const wise = possible.filter(card => loose.includes(card)), cards = wise.length ? wise : possible;
  let best = cards[0];
  if (level === 'easy') best = cards[Math.floor(random() * cards.length)];
  else if (cards.length > 1) {
    const worth = new Map(cards.map(card => [card, keepWorth(table, choice, hand, card, level)]));
    cards.sort((a, b) => worth.get(a) - worth.get(b));
    best = cards[0];
  }
  if (choice.knock) {
    // Which card leaves the fewest points? Knock as soon as it is allowed.
    const costs = cards.map(card => [rules.arrange(choice, rules.without(hand, card)).points, card]).sort((a, b) => a[0] - b[0]);
    const lowest = costs.find(([, card]) => rules.isAllowed(table, 'k' + card));
    if (lowest && (level !== 'easy' || lowest[0] < 6)) return 'k' + lowest[1];
  }
  return 'd' + best;
}

// All cards that the player whose turn it is cannot see. Every player can work out which ones those are. They are
// sorted, because nobody may know who has them or in what order they come.
const unseenCards = table => sortCards(table.stock + table.hands.filter((_, player) => player !== table.turn).join(''));

// The loose points I can expect to have after my next turn, if this is my hand now: the average over all cards
// that can still come. Of the cards I hold then, the most expensive loose one goes.
function expectedPoints(choice, rest, unseen) {
  let sum = 0;
  for (const card of unseen) {
    const { loose, points } = rules.arrange(choice, rest + card);
    sum += points - Math.max(0, ...[...loose].map(one => rules.cardPoints(choice, one)));
  }
  return sum / unseen.length;
}

// How much this card is worth keeping: the higher, the better to hold on to it
function keepWorth(table, choice, hand, card, level) {
  if (isJoker(card)) return 1000;
  const rest = rules.without(hand, card), { points } = rules.arrange(choice, rest);
  // What it costs if I still have it at the end. But before your first melds in Jokers, high cards help to reach 40.
  const collects = level === 'hard' && choice.open && !table.opened[table.turn];
  let worth = rules.cardPoints(choice, card) * (collects ? 1 : choice.open && level === 'hard' ? -.3 : -1) + (points - rules.arrange(choice, hand).points + rules.cardPoints(choice, card)) * 3;
  // How many cards would make a meld with this one and another of my cards?
  const seen = hand + table.pile + table.melds.map(({ cards }) => cards).join('');
  const copies = choice.decks ?? 1, highest = choice.highAce ? 14 : 13;
  const left = (suit, rank) => {
    if (rank < 1 || rank > highest) return 0;
    if (level !== 'hard') return copies;
    const wanted = rank === 14 ? ACE : rank;
    return copies - [...seen].filter(one => suitOf(one) === suit && rankOf(one) === wanted).length;
  };
  const suit = suitOf(card), rank = rankOf(card), others = [...rest];
  let chances = 0;
  for (const ranks of [[-2, -1, 1], [-1, 1, 2], [1, 2, 3], [-3, -2, -1]].slice(0, 2)) {
    for (const step of ranks) {
      const other = others.some(one => suitOf(one) === suit && !isJoker(one) && rankOf(one) === rank + step);
      if (!other) continue;
      // Two next to each other wait for a card on both sides, two with a hole for the one between
      if (Math.abs(step) === 1) chances += (left(suit, rank + 2 * step) + left(suit, rank - step)) / 2;
      else chances += left(suit, rank + step / 2);
    }
  }
  const same = new Set(others.filter(one => !isJoker(one) && rankOf(one) === rank && suitOf(one) !== suit).map(suitOf));
  if (same.size) for (let other = 0; other < SUITS; other++) if (other !== suit && !same.has(other)) chances += left(other, rank);
  worth += chances * (level !== 'hard' ? 3.5 : choice.knock ? 4 : choice.open ? 7 : 10);
  if (level === 'hard') {
    if (choice.knock) {
      worth += expectedPoints(choice, rest, unseenCards(table)) * 7;
    }
    // A card that fits on the table as soon as one other card is there
    for (const meld of table.melds) {
      if (!meld.start) continue;
      const suitOfRun = suitOf([...meld.cards].find(one => !isJoker(one))), end = meld.start + meld.cards.length;
      if (suit !== suitOfRun) continue;
      if (rank === end + 1) worth += left(suit, end) * 7;
      if (rank === meld.start - 2) worth += left(suit, meld.start - 1) * 7;
    }
    // The next player took cards from the discard pile. Do not give them what goes with those.
    const next = (table.turn + 1) % table.players;
    for (const one of table.known[next]) {
      if (isJoker(one)) continue;
      if (rankOf(one) === rank || (suitOf(one) === suit && Math.abs(rankOf(one) - rank) <= 2)) worth += 4;
    }
    // A card that anybody can lay off right away helps the others
    if (table.melds.some(meld => rules.addTo(choice, meld, card))) worth += 3;
  }
  return worth;
}
