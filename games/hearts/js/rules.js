/*
  1560 Games Hearts, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: what is special about Hearts: the variants, passing cards, the points, and when you may play hearts.
  Following suit and winning tricks is in tricks-rules.js, where you also find what a table looks like.
*/

/* ---------- The variants ----------
   Each one is a line with choices, and the computer plays it right away. Its name is in texts.js.
     players     3 or 4
     leaveOut    cards that are not used, so that everybody gets as many
     points      what the special cards count, by card. `hearts` tells what a heart counts: 1, or its rank
     passes      to whom you pass cards, one round after the other: 1 is the player on your left, 2 the one
                 after that, and so on. 0 means that you keep your cards
     strict      the usual limits: the two of clubs starts, no points in the first trick, and hearts must be
                 "broken" before you may start a trick with one
     moon        whoever takes all points gets none, and the others get them
     targets     the game is over when somebody has this many points, in a short and in a long game */
const HEARTS = 1, QUEEN_OF_SPADES = cardOf(0, QUEEN), JACK_OF_DIAMONDS = cardOf(3, JACK), TWO_OF_CLUBS = cardOf(2, 2);
const FOUR = { players: 4, leaveOut: '', points: { [QUEEN_OF_SPADES]: 13 }, hearts: 'one', passes: [1, 3, 2, 0], strict: true, moon: true, targets: { short: 50, long: 100 } };
const VARIANTS = {
  classic: FOUR,
  jack:    { ...FOUR, points: { [QUEEN_OF_SPADES]: 13, [JACK_OF_DIAMONDS]: -10 } },
  spot:    { ...FOUR, points: { [QUEEN_OF_SPADES]: 25 }, hearts: 'rank', targets: { short: 250, long: 500 } },
  three:   { ...FOUR, players: 3, leaveOut: cardOf(3, 2), passes: [1, 2, 0] },
  maria:   { ...FOUR, players: 3, leaveOut: TWO_OF_CLUBS, passes: [2], strict: false, moon: false,
    points: { [QUEEN_OF_SPADES]: 13, [cardOf(0, KING)]: 10, [cardOf(0, ACE)]: 7 } }
};
const PASS_COUNT = 3;

const deckOf = variant => [...makeDeck()].filter(card => !VARIANTS[variant].leaveOut.includes(card)).join('');
const DECKS = Object.fromEntries(Object.keys(VARIANTS).map(variant => [variant, deckOf(variant)]));

// What a card costs whoever takes it
function pointsOfCard(variant, card) {
  const { points, hearts } = VARIANTS[variant];
  return points[card] ?? (suitOf(card) !== HEARTS ? 0 : hearts === 'rank' ? highRank(card) : 1);
}
const pointsOfCards = (variant, cards) => {
  let sum = 0;
  for (const card of cards) sum += pointsOfCard(variant, card);
  return sum;
};
// Everything that costs points together. The jack of diamonds is not needed for the moon.
const ALL_POINTS = Object.fromEntries(Object.keys(VARIANTS).map(variant =>
  [variant, [...DECKS[variant]].reduce((sum, card) => sum + Math.max(0, pointsOfCard(variant, card)), 0)]));

/* ---------- The rules ----------
   Extra parts of the table: variant, pass (how many seats further you pass, or 0), given (the cards each seat
   passes), and broken (true once a heart was played). A pass is an action such as 'pXYZ': p and three cards. */
const RULES = {
  deck: ({ variant }) => DECKS[variant],

  deal({ variant, dealer, number }, random) {
    const { players, passes, strict } = VARIANTS[variant], cards = shuffled(DECKS[variant], random), size = cards.length / players;
    const hands = Array.from({ length: players }, (_, seat) => cards.slice(seat * size, (seat + 1) * size));
    const table = newTable(hands, { variant, first: strict ? -1 : (dealer + 1) % players, pass: passes[number % passes.length], given: hands.map(() => ''), broken: !strict });
    if (table.pass) table.phase = 'pass';
    else this.start(table);
    return table;
  },

  // Whoever has the two of clubs begins, or without that rule the player after the dealer
  start(table) {
    table.phase = 'play';
    table.turn = table.leader = table.first >= 0 ? table.first : table.hands.findIndex(hand => hand.includes(TWO_OF_CLUBS));
  },

  trump: () => -1,

  // All ways to pass three cards
  actions({ hands, turn }) {
    const cards = hands[turn], list = [];
    for (let a = 0; a < cards.length; a++) for (let b = a + 1; b < cards.length; b++) for (let c = b + 1; c < cards.length; c++) list.push('p' + cards[a] + cards[b] + cards[c]);
    return list;
  },
  allows: ({ hands, turn }, action) => action[0] === 'p' && new Set(action.slice(1)).size === PASS_COUNT && action.length === PASS_COUNT + 1 &&
    [...action.slice(1)].every(card => hands[turn].includes(card)),

  // Nobody sees the cards before everybody has chosen
  act(table, action) {
    table.given[table.turn] = action.slice(1);
    const waiting = table.given.findIndex(cards => !cards);
    if (waiting !== -1) { table.turn = waiting; return; }
    const players = table.hands.length;
    table.hands = table.hands.map((hand, seat) =>
      [...hand].filter(card => !table.given[seat].includes(card)).join('') + table.given[(seat - table.pass + players) % players]);
    table.known = table.given.map((cards, seat) => ({ cards, seat: (seat + table.pass) % players, by: seat }));
    this.start(table);
  },
  // For the computer: what the others are going to pass is still a secret
  forget(table, seat) {
    if (table.phase === 'pass') table.given = table.given.map((cards, i) => (i === seat ? cards : ''));
  },

  mayLead({ variant, played, broken }, card) {
    if (!VARIANTS[variant].strict) return true;
    return played ? broken || suitOf(card) !== HEARTS : card === TWO_OF_CLUBS;
  },
  // No points in the first trick
  mayPlay: ({ variant, hands, played }, card) => !VARIANTS[variant].strict || played.length >= hands.length || pointsOfCard(variant, card) <= 0,
  afterCard(table, card) { if (suitOf(card) === HEARTS) table.broken = true; },

  // Did this seat take everything that costs points?
  shotMoon: ({ variant, taken }, seat) => VARIANTS[variant].moon &&
    [...taken[seat]].reduce((sum, card) => sum + Math.max(0, pointsOfCard(variant, card)), 0) === ALL_POINTS[variant],

  pointsOf(table) {
    const { variant, taken } = table, points = taken.map(cards => pointsOfCards(variant, cards));
    const shooter = taken.findIndex((_, seat) => this.shotMoon(table, seat));
    if (shooter === -1) return points;
    return points.map((sum, seat) => (seat === shooter ? sum - ALL_POINTS[variant] : sum + ALL_POINTS[variant]));
  },

  // For the statistics
  tally(table) { return { moons: this.shotMoon(table, 0) ? 1 : 0 }; },

  // For the computer: few points for me, many for the others
  worth(table, seat) {
    const points = this.pointsOf(table);
    return points.reduce((sum, value) => sum + value, 0) / (points.length - 1) - points[seat] * points.length / (points.length - 1);
  },
  // Trying all 286 ways to pass would take too long, so only the ones with the six most dangerous cards
  choices(table) {
    if (table.phase !== 'pass') return null;
    const cards = byDanger(table).slice(0, 6), list = [];
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) list.push('p' + cards[a] + cards[b] + cards[c]);
    return list;
  }
};

/* ---------- The whole game ---------- */

const GAME = {
  sides: variant => VARIANTS[variant].players,             // everybody plays alone
  sideOf: (variant, seat) => seat,
  seats: variant => VARIANTS[variant].players,
  target: (variant, length) => VARIANTS[variant].targets[length],
  low: true,                                               // the lowest score wins
  // After a deal: is it over? At a tie for the lowest score you play on.
  isOver(variant, length, scores) {
    const lowest = Math.min(...scores);
    return Math.max(...scores) >= this.target(variant, length) && scores.filter(score => score === lowest).length === 1;
  }
};
