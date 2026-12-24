/*
  Rummy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of the game and of all variants. It knows nothing about the screen.
  Cards are letters, see cards.js. With two decks, every card still has a letter of its own.

  The table is an object with everything that happens in one round:
    variant, players
    hands     the cards of each player
    stock     the draw pile, the last letter is on top
    pile      the discarded cards, the last letter is on top
    melds     the groups on the table: { cards, start, owner }, see makeMeld()
    turn      whose turn it is, from 0
    drew      true when that player has drawn a card in this turn
    fresh     the card that was drawn, or ''. taken is the same card if it came from the discard pile
    laid      the points of the melds laid down in this turn, as far as they count for the first 40
    first     how many melds there were at the start of this turn
    opened    for every player: did they lay down anything in an earlier turn?
    known     for every player: the cards they took from the discard pile and still hold. Everybody saw that.
    refills   how often the discard pile became the draw pile
    last      the last move, for the screen: { player, move }
    notes     what every player did last, for the screen: [name of a text, card or number]
    result    only in Gin: { knocker, dead, gin }, the end of the round
    over      null, or { winner, points }

  A turn is drawing, then laying down as much as you like, and then discarding. A move is a short text:
    '+'       draw from the draw pile
    '<'       take the open card of the discard pile
    'mABC'    lay down A, B and C as a new meld
    'lA2'     lay off A on meld 2 (from 0)
    'sA2'     put A in the place of the joker in meld 2, and take the joker
    'b'       take back the melds of this turn
    'dA'      discard A, the end of your turn
    'kA'      only in Gin: discard A and knock
*/
const rules = (() => {

  /* ---------- What the variants have in common, and where they differ ----------
     deal:     how many cards each player gets, with two players and with more
     decks, jokers: how many of them
     highAce:  an ace may also go after the king
     ace, joker: how many points one costs in your hand
     open:     your first melds must be worth this much together
     atOnce:   you may only lay down when you empty your hand with it
     bonus:    going out at once, with nothing on the table before, counts double
     knock:    no melds on the table. You end the round with at most this many points in loose cards. */
  const VARIANTS = {
    classic:   { deal: [10, 7], ace: 1, bonus: true },
    gin:       { deal: [10, 10], ace: 1, knock: 10 },
    jokers:    { deal: [13, 13], ace: 11, joker: 30, decks: 2, jokers: 6, highAce: true, open: 40 },
    highAces:  { deal: [10, 7], ace: 15, highAce: true, bonus: true },
    allAtOnce: { deal: [10, 7], ace: 1, atOnce: true }
  };
  const GIN_BONUS = 20, UNDERCUT_BONUS = 10, MOST_REFILLS = 2;

  const choiceOf = table => VARIANTS[table.variant];

  function cardPoints(choice, card) {
    if (isJoker(card)) return choice.joker;
    return rankOf(card) === ACE ? choice.ace : Math.min(rankOf(card), 10);
  }
  const handPoints = (choice, hand) => [...hand].reduce((sum, card) => sum + cardPoints(choice, card), 0);
  const without = (hand, cards) => [...cards].reduce((rest, card) => rest.replace(card, ''), hand);

  /* ---------- Melds ----------
     A set is three or four cards of one rank in different suits: { cards, start: 0 }
     A run is three or more cards of one suit in a row: { cards, start }, where start is the rank of the first
     card. So card i has the rank start + i, and that also tells what a joker stands for. An ace after the king is 14. */

  // Makes a meld from cards in any order. Returns null if they do not belong together.
  function makeMeld(choice, cards) {
    const jokers = [...cards].filter(isJoker), plain = [...cards].filter(card => !isJoker(card));
    if (cards.length < 3 || plain.length < 2) return null;
    if (plain.every(card => rankOf(card) === rankOf(plain[0]))) {
      const suits = new Set(plain.map(suitOf));
      if (suits.size < plain.length || cards.length > 4) return null;
      return { cards: sortCards(plain.join('')) + jokers.join(''), start: 0 };
    }
    if (plain.some(card => suitOf(card) !== suitOf(plain[0]))) return null;
    const highest = choice.highAce ? 14 : 13;
    for (const aceRank of choice.highAce ? [1, 14] : [1]) {
      const rank = card => (rankOf(card) === ACE ? aceRank : rankOf(card));
      const sorted = [...plain].sort((a, b) => rank(a) - rank(b)), first = rank(sorted[0]), last = rank(sorted.at(-1));
      const loose = cards.length - (last - first + 1);     // jokers that are left after filling the holes
      if (loose < 0 || cards.length > highest || new Set(sorted.map(rank)).size < sorted.length) continue;
      const start = Math.min(first, highest - (last + loose) + first);       // they go after the last card, if there is room
      if (start < 1) continue;
      const free = [...jokers];
      return { cards: Array.from({ length: cards.length }, (_, i) => sorted.find(card => rank(card) === start + i) ?? free.pop()).join(''), start };
    }
    return null;
  }

  // The points of a meld for the first 40. A joker counts as the card that it stands for.
  function meldPoints(choice, { cards, start }) {
    if (start) return [...cards].reduce((sum, _, i) => sum + (start + i === 14 ? 11 : Math.min(start + i, 10)), 0);
    const plain = [...cards].find(card => !isJoker(card));
    return cards.length * (rankOf(plain) === ACE ? 11 : cardPoints(choice, plain));
  }

  // The meld with this card added at the start or the end, or null if it does not fit
  function addTo(choice, meld, card) {
    const { cards, start } = meld, end = start + cards.length;
    if (!start) {
      if (cards.length > 3) return null;
      const plain = [...cards].filter(other => !isJoker(other));
      if (!isJoker(card) && (rankOf(card) !== rankOf(plain[0]) || plain.some(other => suitOf(other) === suitOf(card)))) return null;
      return { ...meld, cards: cards + card };
    }
    const suit = suitOf([...cards].find(other => !isJoker(other))), highest = choice.highAce ? 14 : 13;
    const isRank = rank => isJoker(card) || (suitOf(card) === suit && rankOf(card) === (rank === 14 ? ACE : rank));
    if (end <= highest && isRank(end)) return { ...meld, cards: cards + card };
    if (start > 1 && isRank(start - 1)) return { ...meld, cards: card + cards, start: start - 1 };
    return null;
  }

  // The meld with this card in the place of a joker, and that joker. Or null.
  function swapJoker(meld, card) {
    if (isJoker(card)) return null;
    const { cards, start } = meld, plain = [...cards].filter(other => !isJoker(other));
    const place = [...cards].findIndex((other, i) => isJoker(other) && (start
      ? suitOf(card) === suitOf(plain[0]) && rankOf(card) === (start + i === 14 ? ACE : start + i)
      : rankOf(card) === rankOf(plain[0]) && plain.every(one => suitOf(one) !== suitOf(card))));
    if (place === -1) return null;
    return { meld: { ...meld, cards: cards.slice(0, place) + card + cards.slice(place + 1) }, joker: cards[place] };
  }

  /* ---------- The best way to arrange a hand ----------
     Finds the melds that leave the fewest points in loose cards. It tries for every card: is it loose, or in one of
     the melds that are possible with it? What is known about a group of cards is remembered, so nothing is tried twice. */

  // All melds in a hand, each as a number with one bit per card. At most one joker in each.
  function findMelds(choice, hand) {
    const cards = [...hand], jokers = cards.map((card, i) => (isJoker(card) ? i : -1)).filter(i => i >= 0), melds = new Set();
    const bit = i => 1 << i;
    const bySuit = Array.from({ length: SUITS }, () => Array(15).fill(-1)), second = Array.from({ length: SUITS }, () => Array(15).fill(-1));
    cards.forEach((card, i) => {
      if (isJoker(card)) return;
      const suit = suitOf(card), ranks = rankOf(card) === ACE && choice.highAce ? [1, 14] : [rankOf(card)];
      for (const rank of ranks) if (bySuit[suit][rank] === -1) bySuit[suit][rank] = i; else second[suit][rank] = i;
    });
    // Runs
    for (let suit = 0; suit < SUITS; suit++) {
      for (let start = 1; start <= 12; start++) {
        // `ways` are the runs up to here: [cards, number of plain cards, used the joker]
        let ways = [[0, 0, false]];
        for (let rank = start; rank <= 14 && ways.length; rank++) {
          const next = [];
          for (const [mask, plain, joker] of ways) {
            for (const i of [bySuit[suit][rank], second[suit][rank]]) if (i >= 0 && !(mask & bit(i))) next.push([mask | bit(i), plain + 1, joker]);
            if (jokers.length && !joker && (choice.highAce || rank <= 13)) next.push([mask | bit(jokers[0]), plain, true]);
          }
          ways = next;
          if (rank - start >= 2) for (const [mask, plain] of ways) if (plain >= 2) melds.add(mask);
        }
      }
    }
    // Sets
    for (let rank = 1; rank <= 13; rank++) {
      let ways = [[0, 0]];
      for (let suit = 0; suit < SUITS; suit++) {
        const more = [];
        for (const [mask, amount] of ways) for (const i of [bySuit[suit][rank], second[suit][rank]]) if (i >= 0) more.push([mask | bit(i), amount + 1]);
        ways = [...ways, ...more];
      }
      for (const [mask, amount] of ways) {
        if (amount >= 3) melds.add(mask);
        if (jokers.length && (amount === 2 || amount === 3)) melds.add(mask | bit(jokers[0]));
      }
    }
    // A second joker is as good as the first
    for (const other of jokers.slice(1)) for (const mask of [...melds]) if (mask & bit(jokers[0])) melds.add(mask & ~bit(jokers[0]) | bit(other));
    return [...melds];
  }

  // Returns { melds, loose, points }: texts with cards, the cards that are left, and what those cost
  function arrange(choice, hand) {
    const cards = [...hand], costs = cards.map(card => cardPoints(choice, card)), found = findMelds(choice, hand);
    const withCard = cards.map((_, i) => found.filter(mask => mask & (1 << i))), known = new Map();
    const best = left => {
      if (!left) return { cost: 0 };
      const before = known.get(left);
      if (before) return before;
      const i = 31 - Math.clz32(left);                     // the last card that has no place yet
      let answer = { cost: best(left & ~(1 << i)).cost + costs[i], next: left & ~(1 << i) };
      for (const mask of withCard[i]) {
        if ((mask & left) !== mask) continue;
        const { cost } = best(left & ~mask);
        if (cost < answer.cost) answer = { cost, next: left & ~mask, mask };
      }
      known.set(left, answer);
      return answer;
    };
    const melds = [];
    let left = (1 << cards.length) - 1, loose = '';
    const points = best(left).cost;
    while (left) {
      const { next, mask } = best(left), taken = cards.filter((_, i) => (left & ~next) & (1 << i)).join('');
      if (mask) melds.push(makeMeld(choice, taken).cards);
      else loose = taken + loose;
      left = next;
    }
    return { melds, loose, points };
  }

  /* ---------- A new round ---------- */

  function newRound({ variant, players, starter }, random) {
    const choice = VARIANTS[variant], amount = choice.deal[players === 2 ? 0 : 1];
    let pack = makeDeck();
    if (choice.decks === 2) pack += secondDeck(pack);
    // The six jokers: four in the first deck, two in the second
    for (let i = 0; i < (choice.jokers ?? 0); i++) pack += i < SUITS ? cardOf(i, JOKER) : secondDeck(cardOf(i - SUITS, JOKER));
    let stock = shuffled(pack, random);
    const hands = Array.from({ length: players }, (_, i) => stock.slice(i * amount, (i + 1) * amount));
    stock = stock.slice(players * amount);
    return {
      variant, players, hands, stock: stock.slice(0, -1), pile: stock.at(-1), melds: [],
      turn: starter, drew: false, fresh: '', taken: '', laid: 0, first: 0, refills: 0,
      opened: Array(players).fill(false), known: Array(players).fill(''),
      last: null, notes: Array(players).fill(null), result: null, over: null
    };
  }

  /* ---------- What is allowed ---------- */

  // May this player lay off cards on the table? In Jokers only after your own first melds.
  const canLayOff = table => !choiceOf(table).atOnce && (!choiceOf(table).open || table.opened[table.turn] || table.laid >= choiceOf(table).open);

  // Are the melds of this turn enough, if this hand is what remains?
  function isSettled(table, rest) {
    const { open, atOnce } = choiceOf(table);
    if (table.melds.length === table.first) return true;
    return atOnce ? !rest : !open || canLayOff(table);
  }

  function isAllowed(table, move) {
    if (table.over || !move) return false;
    const choice = choiceOf(table), hand = table.hands[table.turn], card = move[1], meld = table.melds[move.slice(2)];
    if (move === '+') return !table.drew && (table.stock.length > 0 || table.pile.length > 1);
    if (move === '<') return !table.drew && table.pile.length > 0;
    if (!table.drew) return false;
    if (move === 'b') return Boolean(choice.open || choice.atOnce) && !isSettled(table, hand);
    switch (move[0]) {
      case 'm': {
        const cards = move.slice(1), made = !choice.knock && [...cards].every(one => hand.includes(one)) && makeMeld(choice, cards);
        if (!made || new Set(cards).size < cards.length) return false;
        // An empty hand ends the round, so then it must be enough
        return cards.length < hand.length || !choice.open || table.opened[table.turn] || table.laid + meldPoints(choice, made) >= choice.open;
      }
      case 'l': return !choice.knock && canLayOff(table) && hand.includes(card) && Boolean(meld && addTo(choice, meld, card));
      case 's': return !choice.knock && canLayOff(table) && hand.includes(card) && Boolean(meld && swapJoker(meld, card));
      // You may not put back the open card that you just took, unless it is all you have
      case 'd': return hand.includes(card) && (card !== table.taken || hand.length === 1) && isSettled(table, without(hand, card));
      case 'k': return Boolean(choice.knock) && hand.includes(card) && card !== table.taken && arrange(choice, without(hand, card)).points <= choice.knock;
    }
    return false;
  }

  /* ---------- Playing ---------- */

  function play(table, move, random) {
    const player = table.turn, choice = choiceOf(table), card = move[1];
    table.last = { player, move };
    const take = cards => {
      table.hands[player] = without(table.hands[player], cards);
      table.known[player] = without(table.known[player], cards);
    };
    switch (move[0]) {
      case '+':
        if (!table.stock) {
          // Too often: nobody gets anywhere. The lowest hand wins.
          if (++table.refills > MOST_REFILLS) return block(table);
          table.stock = shuffled(table.pile.slice(0, -1), random);
          table.pile = table.pile.at(-1);
        }
        table.fresh = table.stock.at(-1);
        table.stock = table.stock.slice(0, -1);
        table.hands[player] += table.fresh;
        table.drew = true;
        table.notes[player] = ['noteDrew'];
        return;
      case '<':
        table.fresh = table.taken = table.pile.at(-1);
        table.pile = table.pile.slice(0, -1);
        table.hands[player] += table.taken;
        table.known[player] += table.taken;
        table.drew = true;
        table.notes[player] = ['noteTook', table.taken];
        return;
      case 'm': {
        const made = makeMeld(choice, move.slice(1));
        take(made.cards);
        table.melds.push({ ...made, owner: player });
        table.laid += meldPoints(choice, made);
        table.notes[player] = ['noteLaid'];
        break;
      }
      case 'l':
        take(card);
        table.melds[move.slice(2)] = addTo(choice, table.melds[move.slice(2)], card);
        table.notes[player] = ['noteLaid'];
        break;
      case 's': {
        const { meld, joker } = swapJoker(table.melds[move.slice(2)], card);
        take(card);
        table.melds[move.slice(2)] = meld;
        table.hands[player] += joker;
        table.known[player] += joker;
        table.fresh = joker;
        table.notes[player] = ['noteSwapped'];
        return;
      }
      case 'b':
        table.hands[player] += table.melds.slice(table.first).map(({ cards }) => cards).join('');
        table.melds = table.melds.slice(0, table.first);
        table.laid = 0;
        table.notes[player] = null;
        return;
      case 'd': case 'k':
        take(card);
        table.pile += card;
        if (move[0] === 'k') return knock(table);
    }
    if (!table.hands[player]) return end(table, player, choice.bonus && !table.opened[player] ? 2 : 1);
    if (move[0] === 'd') endTurn(table);
  }

  function endTurn(table) {
    const player = table.turn;
    if (table.melds.length > table.first || table.notes[player]?.[0] === 'noteLaid') table.opened[player] = true;
    // In Gin the last two cards stay where they are: then nobody wins
    if (choiceOf(table).knock && table.stock.length <= 2) { table.over = { winner: -1, points: table.hands.map(() => 0) }; return; }
    Object.assign(table, { turn: (player + 1) % table.players, drew: false, fresh: '', taken: '', laid: 0, first: table.melds.length });
  }

  // The winner gets the points of all cards that the others still hold
  function end(table, winner, times = 1) {
    const costs = table.hands.map(hand => handPoints(choiceOf(table), hand)), own = winner === -1 ? 0 : costs[winner];
    const points = costs.reduce((sum, cost) => sum + cost - own, 0) * times;
    table.over = { winner, points: costs.map((_, player) => (player === winner ? points : 0)), ...(times > 1 && { times }) };
  }

  function block(table) {
    const costs = table.hands.map(hand => handPoints(choiceOf(table), hand)), best = Math.min(...costs);
    end(table, costs.filter(cost => cost === best).length === 1 ? costs.indexOf(best) : -1);
    table.over.blocked = true;
  }

  // Gin: both show their melds. The other one lays off what fits, unless the knocker has no loose cards at all.
  function knock(table) {
    const choice = choiceOf(table), knocker = table.turn, other = 1 - knocker;
    const mine = arrange(choice, table.hands[knocker]), gin = mine.points === 0;
    let melds = mine.melds.map(cards => ({ ...makeMeld(choice, cards), owner: knocker })), theirs;
    if (gin) theirs = arrange(choice, table.hands[other]);
    else ({ melds, theirs } = layOffBest(choice, melds, table.hands[other]));
    table.melds = [...melds, ...theirs.melds.map(cards => ({ ...makeMeld(choice, cards), owner: other }))];
    table.hands[knocker] = mine.loose;
    table.hands[other] = theirs.loose;
    table.notes[knocker] = [gin ? 'noteGin' : 'noteKnocked'];
    const dead = knocker ? [theirs.points, mine.points] : [mine.points, theirs.points];
    table.result = { knocker, dead, gin };
    const winner = gin || mine.points < theirs.points ? knocker : other;
    const points = Math.abs(mine.points - theirs.points) + (gin ? GIN_BONUS : winner === other ? UNDERCUT_BONUS : 0);
    table.over = { winner, points: winner ? [0, points] : [points, 0] };
  }

  // Tries every way to lay off cards on the melds of the knocker, and keeps the one that leaves the fewest points
  function layOffBest(choice, melds, hand) {
    let best = { melds, theirs: arrange(choice, hand) };
    melds.forEach((meld, i) => {
      for (const card of hand) {
        const more = addTo(choice, meld, card);
        if (!more) continue;
        const answer = layOffBest(choice, melds.map((one, j) => (j === i ? more : one)), without(hand, card));
        if (answer.theirs.points < best.theirs.points) best = answer;
      }
    });
    return best;
  }

  return { VARIANTS, newRound, isAllowed, play, makeMeld, meldPoints, addTo, swapJoker, arrange, cardPoints, handPoints, canLayOff, isSettled, without };
})();
