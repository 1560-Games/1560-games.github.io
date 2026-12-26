/*
  Dunes and Dikes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It gives the whole island a number: its points, what its farms will probably bring, the best free corner it can reach,
  and how close its goods are to something it can build. It tries every move, and does the one with the best number.
  The best level also plays its best ideas on to the end of the turn, and a few turns further with other dice.
  It never looks at the order of the luck cards or at the dice to come.
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   mistake: how far its judgement can be off. asleep: how often it just ends its turn, or does anything at all
  //   offers:  does it offer the others something? ideas: how many of its best ideas it plays on
  const LEVELS = {
    easy:   { mistake: 26, asleep: .45, offers: false, ideas: 0 },
    medium: { mistake: 7, asleep: .08, offers: true, ideas: 0 },
    hard:   { mistake: 0, asleep: 0, offers: true, ideas: 0 },
    expert: { mistake: 0, asleep: 0, offers: true, ideas: 6 }
  };
  const SECONDS = 1.2;                                     // the longest time to play ideas on
  const { VARIANTS, COSTS, DUNE, MOST, chanceOf, ownerOf, isTown, sum } = rules;

  const POINT = 20;                                        // what a point is worth
  const WORTH = [1, 1.05, .9, 1.1, 1.05];                  // what a good is worth: wood, clay, wool, grain, salt

  /* ---------- Judging ---------- */

  // What a corner brings per turn, for every good
  function incomeAt(table, corner, list, times = 1) {
    for (const field of rules.islandOf(table).corners[corner].fields) {
      if (table.hidden[field]) { for (let good = 0; good < 5; good++) list[good] += times * 3 / 36 / 5; continue; }
      if (table.land[field] === DUNE) continue;
      list[table.land[field]] += times * chanceOf(table.numbers[field]) / 36 * (field === table.storm ? .65 : 1);
    }
    return list;
  }

  // The second of the same good is worth less than the first of another one
  const worthOfIncome = (list, price) => list.reduce((all, n, good) => all + WORTH[good] * (Math.sqrt(n + .02) * 26 + n * 26) + (price[good] < 4 ? n * (4 - price[good]) * 7 : 0), 0);

  function incomeOf(table, player) {
    const list = [0, 0, 0, 0, 0];
    table.corners.forEach((value, corner) => { if (value >= 0 && ownerOf(value) === player) incomeAt(table, corner, list, isTown(value) ? 2 : 1); });
    return list;
  }

  // The best free corner in the neighbourhood: how good, and how many dikes away
  function bestPlace(table, player, income, price) {
    const { corners } = rules.islandOf(table), away = new Map(), now = worthOfIncome(income, price), line = [];
    corners.forEach(({ sides }, corner) => { if (sides.some(side => table.sides[side] === player)) { away.set(corner, 0); line.push(corner); } });
    let best = 0, second = 0, isNear = false;
    for (let i = 0; i < line.length; i++) {
      const corner = line[i], far = away.get(corner);
      if (rules.isFree(table, corner)) {
        const value = (worthOfIncome(incomeAt(table, corner, [...income]), price) - now + 4) * [1, .74, .5, .33][far];
        if (value > best) { second = best; best = value; } else second = Math.max(second, value);
        if (!far) isNear = true;
      }
      if (far === 3 || (ownerOf(table.corners[corner]) >= 0 && ownerOf(table.corners[corner]) !== player)) continue;
      corners[corner].next.forEach((next, side) => {
        if (away.has(next) || table.sides[corners[corner].sides[side]] >= 0) return;
        away.set(next, far + 1);
        line.push(next);
      });
    }
    return { best, second, isNear };
  }

  // How close is a hand to paying this? 1 is enough
  function closeness(goods, cost, income, price) {
    let turns = 0, spare = 0;
    goods.forEach((n, good) => { spare += Math.max(0, n - cost[good]) / price[good]; });
    goods.forEach((n, good) => {
      let missing = Math.max(0, cost[good] - n);
      const traded = Math.min(missing, Math.floor(spare));
      spare -= traded;
      turns += traded * .25;
      missing -= traded;
      if (missing) turns += missing * Math.min(3.5, .35 / (income[good] + .04));
    });
    return .84 ** turns;
  }

  // Everything together, for one player
  function valueOf(table, player) {
    const goods = table.goods[player], price = rules.rates(table, player), income = incomeOf(table, player), { points } = VARIANTS[table.mode];
    const farms = rules.countOf(table, player, 'farm'), towns = rules.countOf(table, player, 'town'), score = table.score[player];
    const { best, second, isNear } = bestPlace(table, player, income, price);
    // Near the end points count more, and income less
    const late = Math.min(1, score / points), pointWorth = POINT * (.8 + late * 1.4), incomeWorth = 1.15 - late * .75;
    let value = score * pointWorth + worthOfIncome(income, price) * incomeWorth + (best * .5 + second * .15) * (farms < MOST.farm ? 1 : .1);
    const plans = [
      farms < MOST.farm ? closeness(goods, COSTS.farm, income, price) * (isNear ? 20 : 11) : 0,
      farms && towns < MOST.town ? closeness(goods, COSTS.town, income, price) * 21 : 0,
      closeness(goods, COSTS.dike, income, price) * (isNear ? 3 : 7),
      closeness(goods, COSTS.luck, income, price) * 6
    ].sort((a, b) => b - a);
    value += plans[0] + plans[1] * .4 + plans[2] * .15;
    const inHand = sum(goods);
    value += Math.min(inHand, 9) * .8;
    if (!VARIANTS[table.mode].calm) value -= Math.max(0, inHand - rules.FULL_BARN) * 1.1;
    // The two titles: how far away are they?
    const others = Math.max(0, ...table.longest.filter((_, i) => i !== player)), wardens = Math.max(0, ...table.wardens.filter((_, i) => i !== player));
    if (table.long !== player) value += Math.max(0, 6 - 2 * (Math.max(rules.LONG_DIKE, others + 1) - table.longest[player]));
    else value += Math.min(4, table.longest[player] - others);
    if (table.brave !== player) value += Math.max(0, 7 - 2.3 * (Math.max(rules.MANY_WARDENS, wardens + 1) - table.wardens[player]));
    else value += Math.min(4, table.wardens[player] - wardens);
    if (table.over?.winner === player) value += 1000;
    return value;
  }

  // The best of the others counts against you, above all when they are close to winning
  function judge(table, player) {
    const { points } = VARIANTS[table.mode];
    let worst = -Infinity, all = 0;
    for (let other = 0; other < table.players; other++) {
      if (other === player) continue;
      const value = valueOf(table, other) * (table.score[other] >= points - 2 ? 1.1 : 1);
      worst = Math.max(worst, value);
      all += value;
    }
    return valueOf(table, player) - worst * .22 - all / (table.players - 1) * .12;
  }

  /* ---------- Choosing ---------- */

  const copy = table => ({ ...table, land: table.land, corners: [...table.corners], sides: [...table.sides], goods: table.goods.map(list => [...list]), hidden: [...table.hidden],
    order: [...table.order], losing: [...table.losing], wardens: [...table.wardens], feasts: [...table.feasts], longest: [...table.longest], score: [...table.score],
    cards: [...table.cards], throws: table.throws && [...table.throws], offer: table.offer && { ...table.offer, ask: [...table.offer.ask] }, last: null });

  // What a corner is worth at the start: what it brings, together with your first farm
  function startValue(table, corner, player) {
    const income = incomeOf(table, player), price = [4, 4, 4, 4, 4], { sides } = rules.islandOf(table);
    for (const { side, good } of table.harbours) if (sides[side].ends.includes(corner)) { if (good < 0) price.fill(3); else price[good] = 2; }
    const list = incomeAt(table, corner, income);
    // The first dikes and farms need wood and clay
    return worthOfIncome(list, price) + (list[0] && list[1] ? 5 : 0) + (list[3] ? 2 : 0) + (list[4] ? 2 : 0);
  }

  // A number for every move of the player whose turn it is. The luck cards and what you take are only a guess
  function judgeMoves(table, moves, { offers, random }) {
    const player = table.turn, now = moves.length > 1 ? judge(table, player) : 0, list = [];
    for (const move of moves) {
      const [what, ...rest] = move.split('.'), [one, two, three, four] = rest.map(Number);
      let value;
      if (table.phase === 'farm') value = startValue(table, one, player);
      else if (what === 'end') value = now;
      else if (what === 'no') value = now + .8;
      else if (what === 'luck') {
        const next = copy(table);
        COSTS.luck.forEach((n, good) => { next.goods[player][good] -= n; });
        value = judge(next, player) + 13 + (table.brave === player ? 0 : 2);
      } else if (what === 'storm') {
        // Hit whoever is ahead, on the field that brings them the most
        const chance = chanceOf(table.numbers[one]);
        value = now;
        for (const corner of rules.islandOf(table).fields[one].corners) {
          const owner = ownerOf(table.corners[corner]);
          if (owner >= 0) value += (owner === player ? -2.4 : .5 + table.score[owner] / VARIANTS[table.mode].points) * chance * (isTown(table.corners[corner]) ? 1.8 : 1);
        }
        if (two >= 0) value += 4 + table.score[two] * .5;
      } else if (what === 'offer') {
        if (!offers || table.offers < 3 || !isFair(table, one, two, three, four)) continue;   // one question per turn is enough
        const next = copy(table);
        next.goods[player][one] -= two; next.goods[player][three] += four;
        value = judge(next, player) - 1.2;
        // The others only say yes when it helps them. Asking for nothing is a waste of time
        if (value < now + 2 || !table.goods.some((goods, other) => other !== player && goods[three] >= four && likes(next, table, other, one, two, three, four))) continue;
      } else {
        const next = copy(table);
        rules.play(next, move, random);
        if (what === 'yes') {
          // Never help somebody who is about to win
          value = judge(next, player) - (table.score[table.active] >= VARIANTS[table.mode].points - 2 ? 40 : 0) - Math.max(0, valueOf(next, table.active) - valueOf(table, table.active)) * .3;
        } else value = judge(next, player);
      }
      list.push({ move, value });
    }
    return list.sort((a, b) => b.value - a.value);
  }

  // One for one, or two for one when you have many
  const isFair = (table, give, n, get, m) => m === 1 && (n === 1 || table.goods[table.turn][give] >= 4);
  // Would this player say yes?
  function likes(next, table, other, give, n, get, m) {
    const after = copy(next);
    after.goods[other][give] += n; after.goods[other][get] -= m;
    return valueOf(after, other) > valueOf(table, other) + 1;
  }

  // Plays the rest of this turn and a few turns more in the simplest way
  function playOn(table, player, turns, random) {
    let left = turns * table.players, steps = 0;
    while (!table.over && steps++ < 160) {
      if (table.phase === 'throw' && left-- <= 0) break;
      const moves = rules.allowedMoves(table).filter(move => !move.startsWith('offer'));
      const [best] = moves.length === 1 ? [{ move: moves[0] }] : judgeMoves(table, moves, { offers: false, random });
      rules.play(table, best.move, random);
    }
    return judge(table, player);
  }

  function choose(table, level, random) {
    const { mistake, asleep, offers, ideas } = LEVELS[level], player = table.turn, all = rules.allowedMoves(table);
    if (all.length === 1) return all[0];
    if (asleep && random() < asleep) {
      if (all.includes('end')) return 'end';
      if (all.includes('no')) return 'no';
      return all[Math.floor(random() * all.length)];
    }
    const list = judgeMoves(table, all, { offers, random });
    if (mistake) {
      for (const one of list) one.value += (random() + random() - 1) * mistake;
      list.sort((a, b) => b.value - a.value);
    }
    if (!ideas || list.length < 2 || table.phase === 'lose' || table.phase === 'answer') return list[0].move;
    const best = list.filter(({ value }) => value > list[0].value - 9).slice(0, ideas).map(one => ({ ...one, sum: 0 }));
    if (best.length < 2) return best[0].move;
    const stopAt = Date.now() + SECONDS * 1000;
    let rounds = 0;
    while (rounds < 24 && (rounds < 2 || Date.now() < stopAt)) {
      // The same cards for every idea, in an order that nobody knows
      const cards = [...table.cards];
      for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
      for (const one of best) {
        const next = copy(table);
        next.cards = [...cards];
        next.throws = table.throws && [...table.throws].sort(() => random() - .5);
        rules.play(next, one.move, random);
        // An offer that nobody answers yet is worth what we thought
        one.sum += next.phase === 'answer' ? one.value : playOn(next, player, 1, random);
      }
      rounds++;
    }
    best.sort((a, b) => b.sum / rounds + b.value * .6 - (a.sum / rounds + a.value * .6));
    return best[0].move;
  }

  return { choose, judge, valueOf };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
