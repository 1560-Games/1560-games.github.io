/*
  Masks and Gables, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It never looks at the masks and cards of the others, although they are in the table it gets. It reasons like you can:
  "that mask was gone when I picked, so somebody before me has it, or it was put away".
  play by feel:  easy and medium give every choice points with a few rules of thumb, see byFeel().
  think ahead:   hard and expert make up what the others may have, play on by feel from there, many times, and pick what
                 turned out best on average.
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   mistake: how far its feeling can be off. A coin is worth about 1
  //   games:   how many times it plays on for each choice, at most, and seconds: the longest time for that
  //   rounds:  how many rounds further it plays
  const LEVELS = {
    easy:   { mistake: 4.5, games: 0 },
    medium: { mistake: 1.2, games: 0 },
    hard:   { mistake: .6, games: 10, seconds: .5, rounds: 1 },
    expert: { mistake: .6, games: 260, seconds: 1.3, rounds: 3 }
  };
  const { HOUSES, VARIANTS, COLOUR_OF, maskName, isFull, areTogether, numberOf } = rules;
  const PERK = { belfry: 2, printer: 1.5, mint: 2, studio: 2.5, masons: 2, garden: 2.5, treasury: 1.5, archive: 1.5, cityWall: 1, almshouse: 1.5 };

  const everyone = table => table.coins.map((_, player) => player);
  const othersOf = (table, me) => everyone(table).filter(player => !areTogether(table, me, player));
  const left = (table, player) => VARIANTS[table.mode].houses - table.streets[player].length;

  /* ---------- What is a house worth to a player? ---------- */

  function houseWorth(table, player, house) {
    const { name, colour, cost } = HOUSES[house], street = table.streets[player];
    if (street.includes(house)) return -1;
    let worth = cost;
    if (!street.some(other => HOUSES[other].colour === colour)) worth += 1.3;
    if (colour === 'wonder') worth += PERK[name];
    // Near the end there is only time for what you can pay
    const nearest = Math.min(...everyone(table).map(other => left(table, other)));
    if (cost > table.coins[player] + 2) worth -= (cost - table.coins[player] - 2) * (nearest <= 2 ? 1.6 : .7);
    return worth;
  }

  /* ---------- What is a mask worth to a player? ---------- */

  // How strong does a player stand? The first one is the one to stop
  const standing = (table, player) => table.streets[player].reduce((sum, house) => sum + HOUSES[house].cost, 0) + table.coins[player] * .5 + table.hands[player].length * .4 + (left(table, player) <= 1 ? 6 : left(table, player) <= 2 ? 3 : 0);

  function maskWorth(table, player, mask) {
    const { coins, hands, mode } = table, name = maskName(mode, mask), others = othersOf(table, player), { friendly } = VARIANTS[mode], hand = hands[player];
    const income = rules.incomeOf(table, player, mask), most = Math.max(...others.map(other => standing(table, other))), isBehind = most > standing(table, player);
    if (name === 'bailiff') return friendly ? 1.6 : 1.3 + (isBehind ? 1 : 0) + (others.some(other => left(table, other) <= 1) ? 3 : 0);
    if (name === 'cutpurse') return friendly ? 2 : others.reduce((sum, other) => sum + coins[other], 0) / others.length * .5 + .4;
    if (name === 'spy') return 1.8;
    if (name === 'beggar') return others.filter(other => coins[other] > coins[player]).length * 1.1 + .3;
    if (name === 'conjurer') return Math.max(.6, (Math.max(...others.map(other => hands[other].length)) - hand.length) * 1.1);
    if (name === 'burgomaster') return income + 1.2;
    if (name === 'abbess') return income + .3 + (friendly ? 0 : Math.min(1.5, table.streets[player].length * .3));
    if (name === 'merchant') return income + 1.2;
    if (name === 'painter') return income + .2;
    if (name === 'builder') {
      const payable = hand.map(house => rules.costFor(table, player, house)).sort((a, b) => a - b);
      let money = coins[player] + 2, extra = 0;
      for (const cost of payable) if (cost <= money) { money -= cost; extra++; }
      return 1.6 + Math.max(0, Math.min(3, extra) - 1) * 1.8 + (left(table, player) <= 3 && extra >= left(table, player) ? 5 : 0);
    }
    return income + (friendly ? 1 : .6 + (others.some(other => left(table, other) <= 2 && left(table, other) > 0) ? 1.5 : 0));
  }

  /* ---------- Who can have which mask? ----------
     When I picked, I saw what was left. A mask that I saw cannot be with somebody who picked before me, and
     whoever picked after me took something that I saw. Masks that were called are known. */

  function canHave(table, me, step) {
    const { picks, called, now, arrested, phase } = table, at = picks.indexOf(step), mine = picks.map((pick, i) => ({ ...pick, i })).filter(({ player }) => player === me);
    const before = mine.filter(({ i }) => i < at).at(-1), after = mine.find(({ i }) => i > at), own = mine.map(({ mask }) => mask);
    return mask => {
      if (own.includes(mask) || table.out.includes(mask)) return false;
      if (phase === 'act' && mask <= now && !step.drop) {
        if (called[mask] === step.player) return true;
        if (called[mask] >= 0 || mask !== arrested) return false;     // it was somebody else, or nobody answered
      }
      if (phase === 'act' && mask <= now && step.drop && called[mask] >= 0) return false;
      if (before && !before.seen.includes(mask)) return false;
      return !(after && after.seen.includes(mask));
    };
  }

  // The chance that a mask is with each of the others, by a rough count
  function guess(table, me) {
    const chances = Array.from({ length: 9 }, () => []);
    for (const step of table.picks) {
      if (step.player === me || step.drop) continue;
      const fits = canHave(table, me, step), masks = [1, 2, 3, 4, 5, 6, 7, 8].filter(fits), worth = masks.map(mask => .6 + Math.max(0, maskWorth(table, step.player, mask))), sum = worth.reduce((a, b) => a + b, 0);
      masks.forEach((mask, i) => chances[mask].push({ player: step.player, chance: worth[i] / sum }));
    }
    return chances;
  }

  /* ---------- Playing by feel ---------- */

  function byFeel(table, moves, random, mistake) {
    if (moves.length === 1) return moves[0];
    let best = moves[0], top = -Infinity;
    const feel = table.phase === 'pick' ? feelPick(table) : feelAct(table);
    for (const move of moves) {
      const value = feel(rules.parse(move)) + (mistake ? (random() + random() - 1) * mistake : 0);
      if (value > top) { top = value; best = move; }
    }
    return best;
  }

  function feelPick(table) {
    const { player, drop } = table.steps[0], rival = othersOf(table, player)[0];
    // Putting away: what the other one would like most
    return ({ one }) => (drop ? maskWorth(table, rival, one) - maskWorth(table, player, one) * .5 : maskWorth(table, player, one));
  }

  function feelAct(table) {
    const { turn: me, act, coins, hands, now, streets, pile } = table, hand = hands[me], name = maskName(table.mode, now), others = othersOf(table, me);
    if (act.drawn) return ({ one }) => houseWorth(table, me, one) - (hand.includes(one) ? 3 : 0);
    const buildable = act.built < act.limit ? hand.filter(house => rules.canBuild(table, me, house)) : [], chances = name === 'bailiff' || name === 'cutpurse' ? guess(table, me) : null;
    const wanted = [...new Set(hand)].filter(house => !streets[me].includes(house)), colour = COLOUR_OF[name];
    return ({ what, one, two }) => {
      if (what === 'arrest') return 30 + chances[one].reduce((sum, { player, chance }) => sum + chance * (standing(table, player) * .25 + maskWorth(table, player, one)) * (areTogether(table, me, player) ? -1 : 1), 0);
      if (what === 'rob') return 30 + chances[one].reduce((sum, { player, chance }) => sum + chance * coins[player] * (areTogether(table, me, player) ? -.5 : 1), 0) * .5;
      if (what === 'spy' || what === 'beg') return 30 + (what === 'spy' ? hands[one].length * .3 + standing(table, one) * .05 : 0);
      if (what === 'coins') {
        // Money for the best house in the hand
        const cheapest = Math.min(9, ...wanted.map(house => rules.costFor(table, me, house))), soon = coins[me] + (name === 'merchant' ? 1 : 0);
        return 20 + (wanted.length ? 1.5 : -2) + (cheapest > soon ? 2 : 0) - (coins[me] >= 6 ? 2.5 : 0);
      }
      if (what === 'cards') return 20 + (wanted.length <= 1 ? 2.2 : wanted.length === 2 ? 1 : 0) - (name === 'builder' ? 1.5 : 0) + (coins[me] >= 5 ? 1.2 : 0);
      if (what === 'income') {
        // First build when that gives one more coin
        const isLater = colour && buildable.some(house => HOUSES[house].colour === colour);
        return isLater ? 9 : 25;
      }
      if (what === 'build') return 12 + houseWorth(table, me, one) * .8 + (HOUSES[one].colour === colour && !act.income ? 1 : 0);
      if (what === 'swap') return 4 + (hands[one].length - wanted.length) * 1.6;
      if (what === 'fresh') return 4 + (hand.length ? .6 - wanted.length * .4 : -1) + (pile.length < hand.length ? -9 : 0);
      if (what === 'raze') {
        const cost = rules.razeCost(table, one, two), isLeader = standing(table, one) >= Math.max(...others.map(other => standing(table, other)));
        return 4.5 + HOUSES[two].cost * .5 + (isLeader ? 1 : -1.5) + (left(table, one) <= 2 ? 3 : 0) - cost * 1.15 + (HOUSES[two].colour === 'wonder' ? .5 : 0);
      }
      return 4;                                            // the end of the turn
    };
  }

  /* ---------- Thinking ahead ---------- */

  const copyOf = table => ({
    ...table, steps: table.steps.map(step => ({ ...step })), picks: [...table.picks], free: [...table.free], out: [...table.out], masks: table.masks.map(list => [...list]), called: [...table.called],
    coins: [...table.coins], hands: table.hands.map(list => [...list]), streets: table.streets.map(list => [...list]), pile: [...table.pile],
    act: table.act && { ...table.act, drawn: table.act.drawn && [...table.act.drawn] }, told: table.told.map(() => []), before: null, score: [...table.score], last: null
  });

  // Gives every slot a mask that fits, or null when that cannot be done
  function deal([fits, ...slots], masks) {
    if (!fits) return [];
    for (const mask of masks) {
      const others = fits(mask) && deal(slots, masks.filter(other => other !== mask));
      if (others) return [mask, ...others];
    }
    return null;
  }

  // Fills in by chance what this player cannot know: the cards of the others, the pile, and the masks
  function imagine(table, me, random) {
    const next = copyOf(table), unseen = [...next.pile];
    next.hands.forEach((hand, player) => { if (player !== me) unseen.push(...hand); });
    rules.shuffle(unseen, random);
    next.hands = next.hands.map((hand, player) => (player === me ? hand : unseen.splice(-hand.length, hand.length)));
    next.pile = unseen;

    // Deal the masks again: to everybody who picked, the mask that nobody saw, and those that were left at the end
    const unknown = table.picks.filter(({ player, mask, drop }) => player !== me && (drop || table.called[mask] !== player));
    const mine = table.picks.filter(({ player }) => player === me), isPicking = table.phase === 'pick', rest = isPicking ? [] : table.free;
    const slots = [
      ...unknown.map(step => canHave(table, me, step)),
      mask => !(mine[0]?.seen ?? table.free).includes(mask),
      ...rest.map(() => mask => mine.at(-1)?.seen.includes(mask) ?? true)
    ];
    const loose = [...unknown.map(({ mask }) => mask), table.away, ...rest];
    rules.shuffle(loose, random);
    const dealt = deal(slots, loose);
    if (!dealt) return next;
    next.masks = next.masks.map((list, player) => (player === me ? list : list.filter(mask => table.called[mask] === player)));
    unknown.forEach(({ player, drop }, i) => { if (!drop) next.masks[player].push(dealt[i]); });
    next.picks = table.picks.map(step => (unknown.includes(step) ? { ...step, mask: dealt[unknown.indexOf(step)] } : step));
    next.away = dealt[unknown.length];
    if (!isPicking) next.free = dealt.slice(unknown.length + 1);
    return next;
  }

  // From 0 to 1: how good does the table look for a player?
  function valueFor(table, me) {
    const value = player => {
      if (table.over) return table.score[player];
      return rules.totalOf(table, player) + table.coins[player] * .45 + Math.min(5, table.hands[player].length) * .5 + (table.crown === player ? .7 : 0) - left(table, player) * .5;
    };
    const { partners } = VARIANTS[table.mode], side = player => (partners ? value(player) + value((player + 2) % 4) : value(player));
    const margin = side(me) - Math.max(...othersOf(table, me).map(side)), smooth = 1 / (1 + Math.exp(-margin / (table.over ? 3 : 6)));
    if (!table.over) return smooth;
    const { winner } = table.over;
    return (winner >= 0 && areTogether(table, winner, me) ? .75 : 0) + smooth * .25;
  }

  function choose(table, level, random) {
    const { mistake, games, seconds, rounds } = LEVELS[level], me = table.turn, moves = rules.allowedMoves(table);
    if (moves.length === 1) return moves[0];
    if (!games) return byFeel(table, moves, random, mistake);
    const list = moves.map(move => ({ move, sum: 0, times: 0 })), stopAt = Date.now() + seconds * 1000, last = table.round + rounds;
    let going = list;
    for (let i = 0; i < games && (i < 6 || Date.now() < stopAt); i++) {
      const world = imagine(table, me, random);
      for (const option of going) {
        const next = copyOf(world);
        rules.play(next, option.move, random);
        for (let steps = 0; !next.over && next.round <= last && steps < 900; steps++) rules.play(next, byFeel(next, rules.allowedMoves(next), random, mistake), random);
        option.sum += valueFor(next, me);
        option.times++;
      }
      // Now and then the worst half drops out, so that there is more time for the good ones
      if ((i + 1) % 16 === 0 && going.length > 2) going = [...going].sort((a, b) => b.sum / b.times - a.sum / a.times).slice(0, Math.ceil(going.length / 2));
    }
    return going.reduce((a, b) => (b.sum / b.times > a.sum / a.times ? b : a)).move;
  }

  return { choose, canHave, guess, imagine };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
