/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tricks-rules.js: what all trick-taking games have in common: following suit, winning a trick, and passing
  the turn. What is special about one game (passing cards, bidding, trumps, points) is in its own js/rules.js.
  This file is the same in every trick-taking game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". It needs cards.js.

  Words we use
  - seat:   a place at the table. 0 is you, 1 is on your left, and so on around the table (clockwise).
  - side:   who shares a score. With partners, seats 0 and 2 are side 0, and 1 and 3 are side 1.
  - trick:  one card from everybody. The highest card wins it.
  - deal:   one round of the game: all cards are dealt once and played.

  The table
  One deal is a plain object, so it is easy to copy. The computer does that a lot, to try things out.
    hands     a text per seat with its cards, see cards.js
    phase     what the player on turn must do: 'play', 'done', or one of the game's own, such as 'bid'
    turn      the seat that must do it
    leader    who played the first card of this trick
    trick     the cards of this trick so far, starting with that of the leader
    tricks    how many tricks each seat has won
    taken     the cards each seat has won
    gone      the cards each seat has played
    played    all cards that were played in this deal
    lacks     the suits each seat has shown not to have, one bit per suit. Everybody at the table can know this.
    known     cards that somebody knows about: { cards, seat, by }. `seat` has them (-1: they are out of play),
              and only `by` knows it (-1: everybody saw it).
    last      the trick before this one: { cards, leader, winner }, or null
    out       the seat that does not play along (Euchre, when the partner plays alone), or -1

  What a game must have in its RULES (in js/rules.js)
    deal(options, random)       a new table. options: { variant, dealer, number }
    actions(table)              what the player on turn may do, as a list of texts. For a card it is that card.
    act(table, action)          does such a thing, but not for phase 'play': playCard() below does that
    pointsOf(table)             the points per side once the phase is 'done'
    trump(table)                the trump suit, or -1
  and only if the game needs it:
    suit(table, card)           the suit a card counts for (in Euchre one jack changes suit)
    power(table, card)          how high a card is within its suit
    mayLead(table, card)        false for a card that may not start a trick yet
    mayPlay(table, card)        false for a card that may not be played on this trick
    afterCard(table, card)      something changes because of a card, such as "hearts are broken"
*/

const playersOf = table => table.hands.length;
const nextSeat = (table, seat) => {
  do seat = (seat + 1) % table.hands.length; while (seat === table.out);
  return seat;
};
// How many cards belong in a trick
const trickSize = table => table.hands.length - (table.out >= 0 ? 1 : 0);

// A table with the parts that every game needs. The game adds its own.
function newTable(hands, extra) {
  const none = value => hands.map(() => value);
  return {
    hands, phase: 'play', turn: 0, leader: 0, trick: '', tricks: none(0), taken: none(''), gone: none(''), played: '',
    lacks: none(0), known: [], last: null, out: -1, ...extra
  };
}

// Copies a table. A list gets a new list, everything else never changes on the inside.
function copyTable(table) {
  const copy = { ...table };
  for (const name in copy) if (Array.isArray(copy[name])) copy[name] = copy[name].slice();
  return copy;
}

/* ---------- Cards ---------- */

const suitIn = (table, card) => (RULES.suit ? RULES.suit(table, card) : suitOf(card));
// The ace is the highest card: 14
const highRank = card => rankOf(card) === ACE ? 14 : rankOf(card);
const powerIn = (table, card) => (RULES.power ? RULES.power(table, card) : highRank(card));
const hasSuit = (table, hand, suit) => {
  for (const card of hand) if (suitIn(table, card) === suit) return true;
  return false;
};
const without = (cards, card) => cards.replace(card, '');

// Sorts a hand for the screen: per suit, black and red in turn, the high cards first. Trumps come first.
const SUIT_ORDER = [0, 1, 2, 3];
function sortHand(table, hand) {
  const trump = RULES.trump(table);
  // With a red trump in front, the other red suit goes in between the black ones
  const order = trump === -1 ? SUIT_ORDER : SUIT_ORDER.map(suit => (suit + trump) % SUITS);
  return [...hand].sort((a, b) => order.indexOf(suitIn(table, a)) - order.indexOf(suitIn(table, b)) || powerIn(table, b) - powerIn(table, a)).join('');
}

// Which place in the trick is winning now? 0 is the card of the leader.
function winningPlace(table, trick = table.trick) {
  const trump = RULES.trump(table);
  let best = 0, suit = suitIn(table, trick[0]), power = powerIn(table, trick[0]);
  for (let i = 1; i < trick.length; i++) {
    const mySuit = suitIn(table, trick[i]), myPower = powerIn(table, trick[i]);
    if (mySuit === suit ? myPower > power : mySuit === trump) { best = i; suit = mySuit; power = myPower; }
  }
  return best;
}

// The seat that played card number `place` of a trick
function seatOf(table, place, leader = table.leader) {
  let seat = leader;
  while (place--) seat = nextSeat(table, seat);
  return seat;
}

/* ---------- Playing a card ---------- */

// The cards that the player on turn may play. You must follow suit if you can.
function legalCards(table) {
  const hand = table.hands[table.turn];
  let cards = [...hand];
  if (table.trick) {
    const suit = suitIn(table, table.trick[0]), same = cards.filter(card => suitIn(table, card) === suit);
    if (same.length) cards = same;
  }
  // The game can forbid some of these, but never all of them
  const rule = table.trick ? RULES.mayPlay : RULES.mayLead;
  if (rule) {
    const allowed = cards.filter(card => rule(table, card));
    if (allowed.length) return allowed;
  }
  return cards;
}

function playCard(table, card) {
  const seat = table.turn;
  if (table.trick) {
    const suit = suitIn(table, table.trick[0]);
    if (suitIn(table, card) !== suit) table.lacks[seat] |= 1 << suit;
  } else table.leader = seat;
  table.hands[seat] = without(table.hands[seat], card);
  table.gone[seat] += card;
  table.trick += card;
  table.played += card;
  RULES.afterCard?.(table, card);
  if (table.trick.length < trickSize(table)) { table.turn = nextSeat(table, seat); return; }

  const winner = seatOf(table, winningPlace(table));
  table.tricks[winner]++;
  table.taken[winner] += table.trick;
  table.last = { cards: table.trick, leader: table.leader, winner };
  table.trick = '';
  table.turn = table.leader = winner;
  if (!table.hands[winner]) table.phase = 'done';
}

const legalActions = table => (table.phase === 'play' ? legalCards(table) : RULES.actions(table));

// Does one thing for the player on turn. The action must be one of legalActions().
function doAction(table, action) {
  if (table.phase === 'play') playCard(table, action);
  else RULES.act(table, action);
}

// Is this action allowed? Hearts has too many ways to pass three cards to list them all.
const isLegal = (table, action) => (table.phase !== 'play' && RULES.allows ? RULES.allows(table, action) : legalActions(table).includes(action));
