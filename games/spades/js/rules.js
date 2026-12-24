/*
  1560 Games Spades, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: what is special about Spades: the variants, bidding, and the points.
  Following suit and winning tricks is in tricks-rules.js, where you also find what a table looks like.
*/

/* ---------- The variants ----------
   Each one is a line with choices, and the computer plays it right away. Its name is in texts.js.
     players     3 or 4
     partners    true when you play together with the player across the table
     leaveOut    cards that are not used, so that everybody gets as many
     bids        which bids are allowed:
                   'free'      any number
                   'suicide'   one of the partners bids nil, the other at least 4
                   'whiz'      the number of spades in your hand, or nil
                   'mirror'    the number of spades in your hand
     targets     the game is over when somebody has this many points, in a short and in a long game */
const PARTNERS = { players: 4, partners: true, leaveOut: '', bids: 'free', targets: { short: 250, long: 500 } };
const VARIANTS = {
  classic: PARTNERS,
  solo:    { ...PARTNERS, partners: false, targets: { short: 150, long: 300 } },
  three:   { ...PARTNERS, partners: false, players: 3, leaveOut: cardOf(2, 2), targets: { short: 150, long: 300 } },
  suicide: { ...PARTNERS, bids: 'suicide' },
  whiz:    { ...PARTNERS, bids: 'whiz' },
  mirror:  { ...PARTNERS, bids: 'mirror' }
};
const SPADES = 0, NIL_POINTS = 100, BAG_LIMIT = 10, SUICIDE_BID = 4;
const LOWEST = -200;                                       // with this score you have lost, so that no game goes on forever

const deckOf = variant => [...makeDeck()].filter(card => !VARIANTS[variant].leaveOut.includes(card)).join('');
const DECKS = Object.fromEntries(Object.keys(VARIANTS).map(variant => [variant, deckOf(variant)]));

const countSpades = hand => [...hand].filter(card => suitOf(card) === SPADES).length;
const range = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/* ---------- The rules ----------
   Extra parts of the table: variant, bids (per seat, null before the bid), broken (true once a spade was played),
   and bags (per side, how many too many tricks it had before this deal). A bid is an action such as 'b4'; 'b0' is nil. */
const RULES = {
  deck: ({ variant }) => DECKS[variant],

  deal({ variant, dealer, carry }, random) {
    const { players } = VARIANTS[variant], cards = shuffled(DECKS[variant], random), size = cards.length / players;
    const hands = Array.from({ length: players }, (_, seat) => cards.slice(seat * size, (seat + 1) * size));
    const first = (dealer + 1) % players;
    return newTable(hands, { variant, phase: 'bid', turn: first, leader: first, bids: hands.map(() => null), broken: false,
      bags: carry ?? Array(GAME.sides(variant)).fill(0) });
  },
  // What the next deal needs to know: the bags that are left
  carry: table => GAME.sideList(table).map(side => (table.bags[side] + RULES.result(table, side).bags) % BAG_LIMIT),

  trump: () => SPADES,

  actions({ variant, hands, turn, bids }) {
    const hand = hands[turn], spades = countSpades(hand), rule = VARIANTS[variant].bids;
    let allowed = range(0, hand.length);
    if (rule === 'mirror') allowed = [spades];
    if (rule === 'whiz') allowed = spades ? [0, spades] : [0];
    if (rule === 'suicide') {
      const partner = bids[(turn + 2) % 4], high = range(SUICIDE_BID, hand.length);
      allowed = partner === null ? [0, ...high] : partner === 0 ? high : [0];
    }
    return allowed.map(bid => 'b' + bid);
  },
  act(table, action) {
    table.bids[table.turn] = Number(action.slice(1));
    table.turn = nextSeat(table, table.turn);
    if (table.bids.every(bid => bid !== null)) table.phase = 'play';     // the first bidder also starts
  },

  // Spades must be broken before you may start a trick with one
  mayLead: ({ broken }, card) => broken || suitOf(card) !== SPADES,
  afterCard(table, card) { if (suitOf(card) === SPADES) table.broken = true; },

  /* How the deal went for one side:
       bid, won     the tricks that were bid, and those that count for it
       nils         per nil that was bid: true if it worked
       bags         tricks too many
       penalty      true when the bags reach the limit
     The tricks of a failed nil do not count for the partner's bid, but they are bags. */
  result({ variant, bids, tricks, bags }, side) {
    const seats = bids.map((_, seat) => seat).filter(seat => GAME.sideOf(variant, seat) === side);
    const sum = (list, numbers) => list.reduce((total, seat) => total + numbers[seat], 0);
    const bidders = seats.filter(seat => bids[seat] > 0), nils = seats.filter(seat => bids[seat] === 0);
    const bid = sum(bidders, bids), won = sum(bidders, tricks), made = won >= bid;
    const extra = (made ? won - bid : 0) + sum(nils, tricks);
    return { bid, won, made, nils: nils.map(seat => tricks[seat] === 0), bags: extra, penalty: bags[side] + extra >= BAG_LIMIT };
  },
  pointsOf(table) {
    return GAME.sideList(table).map(side => {
      const { bid, made, nils, bags, penalty } = this.result(table, side);
      return (made ? 10 : -10) * bid + bags + nils.reduce((sum, worked) => sum + (worked ? NIL_POINTS : -NIL_POINTS), 0) - (penalty ? 100 : 0);
    });
  },

  // For the statistics: did you bid nil, and did it work?
  tally: ({ bids, tricks }) => ({ nils: bids[0] === 0 ? 1 : 0, nilsMade: bids[0] === 0 && tricks[0] === 0 ? 1 : 0 }),

  // For the computer. A bag is a point now, but ten of them cost 100, so we count it as a loss.
  worth(table, seat) {
    const mine = GAME.sideOf(table.variant, seat);
    const values = GAME.sideList(table).map(side => {
      const { bid, made, nils, bags } = this.result(table, side);
      return (made ? 10 : -10) * bid - 6 * bags + nils.reduce((sum, worked) => sum + (worked ? NIL_POINTS : -NIL_POINTS), 0);
    });
    return values[mine] - values.reduce((sum, value, side) => sum + (side === mine ? 0 : value), 0) / (values.length - 1);
  },
  // Do these imagined hands fit with the bids? Somebody who bids 5 has more high cards than somebody who bids nil.
  doubt({ variant, bids, hands, gone }, me) {
    const exact = ['whiz', 'mirror'].includes(VARIANTS[variant].bids);
    return bids.reduce((sum, bid, seat) => {
      if (bid === null || seat === me) return sum;
      const hand = hands[seat] + gone[seat];
      if (bid === 0) return sum + Math.max(0, nilRisk({ hands: [hand], turn: 0 }) - 1);
      if (exact) return sum + Math.abs(countSpades(hand) - bid);
      return sum + Math.max(0, Math.abs(estimateTricks({ hands: [hand], turn: 0 }) - bid) - .7);
    }, 0);
  },
  // Bids worth thinking about: nil, and the ones close to the estimate
  choices(table) {
    if (table.phase !== 'bid') return null;
    const guess = estimateTricks(table), actions = this.actions(table);
    const near = actions.filter(action => action === 'b0' ? mayTryNil(table) : Math.abs(Number(action.slice(1)) - guess) <= 1.2);
    return near.length ? near : [quickBid(table)];
  }
};

/* ---------- The whole game ---------- */

const GAME = {
  seats: variant => VARIANTS[variant].players,
  sides: variant => (VARIANTS[variant].partners ? 2 : VARIANTS[variant].players),
  sideOf: (variant, seat) => (VARIANTS[variant].partners ? seat % 2 : seat),
  sideList: ({ variant }) => range(0, GAME.sides(variant) - 1),
  target: (variant, length) => VARIANTS[variant].targets[length],
  low: false,                                              // the highest score wins
  // After a deal: is it over? Somebody reached the target, or dropped too low. At a tie for the highest score you play on.
  isOver(variant, length, scores) {
    const highest = Math.max(...scores);
    return (highest >= this.target(variant, length) || Math.min(...scores) <= LOWEST) && scores.filter(score => score === highest).length === 1;
  }
};
