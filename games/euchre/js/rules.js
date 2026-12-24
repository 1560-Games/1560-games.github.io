/*
  1560 Games Euchre, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: what is special about Euchre: the variants, choosing trumps, the two high jacks, and the points.
  Following suit and winning tricks is in tricks-rules.js, where you also find what a table looks like.
*/

/* ---------- The variants ----------
   Each one is a line with choices, and the computer plays it right away. Its name is in texts.js.
     players     3 or 4. With four you have a partner; with three, whoever chooses trumps plays against the other two
     lowest      the lowest rank in the deck: 9 for 24 cards, 7 for 32
     benny       true when the two of spades joins as the highest trump of all
     stick       true when the dealer must choose trumps if everybody passed twice
     partnerAlone  true when the dealer's partner may only take the turned-up suit by playing alone
     targets     the points to win, in a short and in a long game */
const PARTNERS = { players: 4, lowest: 9, benny: false, stick: false, partnerAlone: false, targets: { short: 5, long: 10 } };
const VARIANTS = {
  classic: PARTNERS,
  stick:   { ...PARTNERS, stick: true },
  british: { ...PARTNERS, benny: true, partnerAlone: true, targets: { short: 6, long: 11 } },
  big:     { ...PARTNERS, lowest: 7 },
  three:   { ...PARTNERS, players: 3 }
};
const HAND = 5, BENNY = cardOf(0, 2);

const deckOf = ({ lowest, benny }) => [...makeDeck()].filter(card => highRank(card) >= lowest).join('') + (benny ? BENNY : '');
const DECKS = Object.fromEntries(Object.entries(VARIANTS).map(([variant, choices]) => [variant, deckOf(choices)]));

const RIGHT = 16, LEFT = 15, TOP = 17;                     // how high the special trumps are. An ace is 14
const sameColour = suit => (suit + 2) % 4;                 // spades and clubs, hearts and diamonds

/* ---------- The rules ----------
   Extra parts of the table:
     variant, dealer
     up          the card that was turned up
     trumps      the trump suit, or -1 as long as there is none
     maker       the seat that chose it, or -1. `alone` is true when they play without their partner
   The phases:
     'order'     do you want the turned-up suit as trumps?     actions 'pass', 'take', 'alone'
     'name'      or another suit?                              actions 'pass', 's0' to 's3', and 'a0' to 'a3' for alone
     'blind'     the Benny was turned up: the dealer chooses trumps without looking         actions 's0' to 's3'
     'discard'   the dealer took the turned-up card and puts one away                       the action is 'd' and that card
     'play', and 'done' */
const RULES = {
  deck: ({ variant }) => DECKS[variant],

  deal({ variant, dealer }, random) {
    const { players } = VARIANTS[variant], cards = shuffled(DECKS[variant], random);
    const hands = Array.from({ length: players }, (_, seat) => cards.slice(seat * HAND, (seat + 1) * HAND)), up = cards[players * HAND];
    const table = newTable(hands, { variant, dealer, up, trumps: -1, maker: -1, alone: false, phase: 'order', turn: (dealer + 1) % players });
    table.known = [{ cards: up, seat: -1, by: -1 }];
    if (up === BENNY) { table.phase = 'blind'; table.turn = dealer; }
    return table;
  },

  trump: ({ trumps }) => trumps,
  // The jack of the other suit in the same colour counts as a trump, and so does the Benny
  suit: ({ trumps }, card) => trumps !== -1 && (card === BENNY || (rankOf(card) === JACK && suitOf(card) === sameColour(trumps))) ? trumps : suitOf(card),
  power({ trumps }, card) {
    if (trumps !== -1) {
      if (card === BENNY) return TOP;
      if (rankOf(card) === JACK && suitOf(card) === trumps) return RIGHT;
      if (rankOf(card) === JACK && suitOf(card) === sameColour(trumps)) return LEFT;
    }
    return highRank(card);
  },

  actions({ variant, hands, phase, turn, dealer, up }) {
    const { players, stick, partnerAlone } = VARIANTS[variant], pairs = players === 4;
    if (phase === 'blind') return ['s0', 's1', 's2', 's3'];
    if (phase === 'discard') return [...hands[turn]].map(card => 'd' + card);
    if (phase === 'order') {
      if (partnerAlone && turn === (dealer + 2) % 4) return ['pass', 'alone'];
      return pairs ? ['pass', 'take', 'alone'] : ['pass', 'take'];
    }
    const suits = [0, 1, 2, 3].filter(suit => suit !== suitOf(up));
    return [...(stick && turn === dealer ? [] : ['pass']), ...suits.map(suit => 's' + suit), ...(pairs ? suits.map(suit => 'a' + suit) : [])];
  },

  act(table, action) {
    const { phase, turn, dealer, up } = table;
    if (phase === 'discard') {
      const card = action.slice(1);
      table.hands[turn] = without(table.hands[turn], card);
      // Everybody saw the dealer take the card. Only the dealer knows what was put away
      table.known = [{ cards: card, seat: -1, by: dealer }, { cards: up, seat: dealer, by: -1 }];
      return this.start(table);
    }
    if (action === 'pass') {
      if (turn !== dealer) table.turn = nextSeat(table, turn);
      else if (phase === 'order') { table.phase = 'name'; table.turn = nextSeat(table, dealer); }
      else table.phase = 'done';                             // nobody wants to: the cards are dealt again
      return;
    }
    const isUp = phase === 'order' || phase === 'blind';
    table.maker = turn;
    table.alone = action[0] === 'a';
    table.trumps = phase === 'order' ? suitOf(up) : Number(action[1]);
    if (table.alone) table.out = (turn + 2) % 4;
    if (!isUp || table.out === dealer) return this.start(table);
    table.phase = 'discard';
    table.turn = dealer;
    table.hands[dealer] += up;
    table.known = [{ cards: up, seat: dealer, by: -1 }];
  },
  // The player after the dealer starts
  start(table) {
    table.phase = 'play';
    table.turn = table.leader = nextSeat(table, table.dealer);
  },

  /* How the deal went: who chose trumps, how many tricks they won, and the points for them or for the others */
  result({ variant, maker, alone, tricks }) {
    if (maker === -1) return null;
    const pairs = VARIANTS[variant].players === 4, side = GAME.sideOf(variant, maker);
    const won = tricks.reduce((sum, count, seat) => sum + (GAME.sideOf(variant, seat) === side ? count : 0), 0);
    const points = won < 3 ? 2 : won < HAND ? 1 : pairs ? (alone ? 4 : 2) : 3;
    return { side, won, made: won >= 3, points };
  },
  pointsOf(table) {
    const { variant } = table, result = this.result(table);
    return Array.from({ length: GAME.sides(variant) }, (_, side) => (result && (side === result.side) === result.made ? result.points : 0));
  },

  isVoid: ({ maker }) => maker === -1,
  // For the statistics: how often did you choose trumps, and did it work?
  tally(table) { return { called: table.maker === 0 ? 1 : 0, made: table.maker === 0 && this.result(table).made ? 1 : 0 }; },

  // For the computer: nothing to think about when the dealer chooses blind. That would be looking at the cards.
  choices: ({ phase }) => (phase === 'blind' ? [] : null),
  // My points, minus those of the others
  worth(table, seat) {
    const points = this.pointsOf(table), mine = GAME.sideOf(table.variant, seat);
    return points[mine] - points.reduce((sum, value, side) => sum + (side === mine ? 0 : value), 0) / (points.length - 1);
  }
};

/* ---------- The whole game ---------- */

const GAME = {
  seats: variant => VARIANTS[variant].players,
  sides: variant => (VARIANTS[variant].players === 4 ? 2 : 3),
  sideOf: (variant, seat) => (VARIANTS[variant].players === 4 ? seat % 2 : seat),
  target: (variant, length) => VARIANTS[variant].targets[length],
  low: false,                                              // the highest score wins
  isOver(variant, length, scores) {
    const highest = Math.max(...scores);
    return highest >= this.target(variant, length) && scores.filter(score => score === highest).length === 1;
  }
};
