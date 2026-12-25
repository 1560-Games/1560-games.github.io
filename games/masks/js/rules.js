/*
  Masks and Gables, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the houses, the masks and the rules, and those of all variants.

  A round has two parts. First everybody secretly picks a mask, in turns ("pick"). Then the masks are called from 1 to 8,
  and whoever wears that mask has a turn ("act"). A turn is made of small moves, and ends with "end".
  A move is a short text:
    take.5, drop.5       pick mask 5, or put it away (only with two players)
    coins, cards         the start of a turn: take coins, or draw cards. After that  keep.12  keeps house 12
    build.12, income     build house 12, collect the coins for the houses of your mask's colour
    arrest.5, rob.5, swap.2, fresh, spy.2, beg, raze.2.12      what the masks can do. 2 is a player, 5 a mask, 12 a house
    end                  the end of the turn

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // houses: how many houses finish a street. faces, friendly and wonders are explained where they are used
  const VARIANTS = {
    classic:  { houses: 7 },
    short:    { houses: 5 },
    faces:    { houses: 7, faces: true },
    friendly: { houses: 7, friendly: true },
    wonders:  { houses: 7, wonders: true },
    partners: { houses: 6, partners: true }
  };

  // The houses. count: how many cards there are. The colours are council, faith, trade, guard, and wonder for the special ones.
  // Never change the order: saved games remember a house by its number in this list.
  const HOUSES = [
    ['clerk', 'council', 2, 3], ['court', 'council', 3, 4], ['mansion', 'council', 4, 2], ['townHall', 'council', 5, 3],
    ['chapel', 'faith', 1, 3], ['beguinage', 'faith', 2, 3], ['abbey', 'faith', 3, 3], ['cathedral', 'faith', 5, 2],
    ['bakery', 'trade', 1, 4], ['inn', 'trade', 2, 4], ['brewery', 'trade', 2, 3], ['clothHall', 'trade', 3, 3], ['crane', 'trade', 4, 3], ['exchange', 'trade', 5, 2],
    ['guardHouse', 'guard', 1, 3], ['armoury', 'guard', 2, 3], ['cityGate', 'guard', 3, 3], ['fortress', 'guard', 5, 2],
    ['belfry', 'wonder', 5, 1], ['printer', 'wonder', 5, 1], ['mint', 'wonder', 6, 1], ['studio', 'wonder', 5, 1], ['masons', 'wonder', 5, 1],
    ['garden', 'wonder', 3, 1], ['treasury', 'wonder', 4, 1], ['archive', 'wonder', 4, 1], ['cityWall', 'wonder', 4, 1], ['almshouse', 'wonder', 3, 1]
  ].map(([name, colour, cost, count]) => ({ name, colour, cost, count }));
  const numberOf = Object.fromEntries(HOUSES.map(({ name }, house) => [name, house]));

  // The masks, by the number with which they are called
  const MASKS = [null, 'bailiff', 'cutpurse', 'conjurer', 'burgomaster', 'abbess', 'merchant', 'builder', 'captain'];
  const OTHER_FACES = { 1: 'spy', 2: 'beggar', 6: 'painter' };
  const COLOUR_OF = { burgomaster: 'council', abbess: 'faith', merchant: 'trade', captain: 'guard' };
  const maskName = (mode, mask) => (VARIANTS[mode].faces && OTHER_FACES[mask]) || MASKS[mask];

  const START_COINS = 2, START_CARDS = 4;
  const POINTS = { colours: 4, first: 3, finished: 1 };    // extra points at the end
  const COMFORT = 2;                                       // coins for who was arrested

  /* ---------- A round ----------
     A "round" of board-match.js is a whole game here. In the table:
     phase:   'pick' or 'act'
     crown:   the player who picks first
     steps:   who has to pick a mask, and who has to put one away: { player, drop }
     picks:   what was done with those steps: { player, drop, mask, seen }. seen is what the player could choose from
     free:    the masks that can still be picked. out: those that lie open and do not play. away: the one that nobody saw
     masks:   the masks of every player
     called:  called[mask] is the player who answered, or -1 when nobody did. now: the mask that has its turn
     arrested, robbed: a mask, or 0. thief: the player who robs
     coins, hands, streets: of every player. A house is a number in HOUSES
     act:     the turn that is going on: { taken, income, power, built, limit, drawn }
     told:    what every player did this round, for the screen: lists of { what, ... }
     first:   the player who finished a street first, or -1 */

  function newRound({ mode, players, starter }, random) {
    const { wonders } = VARIANTS[mode], pile = HOUSES.flatMap(({ count }, house) => Array(count).fill(house));
    shuffle(pile, random);
    const table = {
      mode, players, turn: starter, phase: 'pick', round: 0, crown: starter, steps: [], picks: [], free: [], out: [], away: 0, masks: [], called: [], now: 0,
      arrested: 0, robbed: 0, thief: -1, coins: Array(players).fill(START_COINS), hands: Array.from({ length: players }, () => pile.splice(-START_CARDS)),
      streets: Array.from({ length: players }, () => []), pile, act: null, told: [], last: null, first: -1, score: Array(players).fill(0), over: null
    };
    // Everybody begins with a wonder in hand
    if (wonders) {
      for (const hand of table.hands) {
        const [ordinary] = hand.filter(house => HOUSES[house].colour !== 'wonder'), at = pile.findIndex(house => HOUSES[house].colour === 'wonder');
        if (ordinary !== undefined && at >= 0 && !hand.some(house => HOUSES[house].colour === 'wonder')) [hand[hand.indexOf(ordinary)], pile[at]] = [pile[at], ordinary];
      }
    }
    startPicking(table, random);
    return table;
  }

  function shuffle(list, random) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
  }

  // With four players everybody has one mask, and two masks lie open. With two or three, everybody has two.
  // With two players there are masks too many, so they put some away in between.
  function startPicking(table, random) {
    const { players, crown } = table, masks = [1, 2, 3, 4, 5, 6, 7, 8], next = i => (crown + i) % players;
    shuffle(masks, random);
    table.round++;
    table.away = masks.pop();
    table.out = [];
    // The burgomaster never lies open, because that mask decides who picks first
    while (players === 4 && table.out.length < 2) table.out.push(...masks.splice(masks.findIndex(mask => mask !== 4), 1));
    table.free = masks.sort((a, b) => a - b);
    table.steps = players === 4 ? [0, 1, 2, 3].map(i => ({ player: next(i), drop: false })) : players === 3 ? [0, 1, 2, 0, 1, 2].map(i => ({ player: next(i), drop: false })) :
      [[0], [1], [1, true], [0], [0, true], [1]].map(([i, drop = false]) => ({ player: next(i), drop }));
    Object.assign(table, { phase: 'pick', picks: [], masks: Array.from({ length: players }, () => []), called: Array(9).fill(null), now: 0, arrested: 0, robbed: 0, thief: -1, act: null, turn: crown });
    if (table.round > 1) table.before = table.told;        // what happened last round stays readable while you pick
    table.told = Array.from({ length: players }, () => []);
  }

  /* ---------- Small questions ---------- */

  const has = (table, player, name) => table.streets[player].includes(numberOf[name]);
  const isFull = (table, player) => table.streets[player].length >= VARIANTS[table.mode].houses;
  const areTogether = ({ mode }, one, other) => one === other || (Boolean(VARIANTS[mode].partners) && one % 2 === other % 2);
  const costFor = (table, player, house) => Math.max(1, HOUSES[house].cost - (has(table, player, 'masons') ? 1 : 0));
  // A full street has no room for more
  const canBuild = (table, player, house) => !isFull(table, player) && table.coins[player] >= costFor(table, player, house) && !table.streets[player].includes(house);

  // Coins for the houses of a mask. The painter gets one for every different colour, and the painter's studio has every colour
  function incomeOf(table, player, mask) {
    const name = maskName(table.mode, mask), street = table.streets[player], studio = has(table, player, 'studio') ? 1 : 0;
    if (name === 'painter') return new Set(street.map(house => HOUSES[house].colour)).size;
    return COLOUR_OF[name] ? street.filter(house => HOUSES[house].colour === COLOUR_OF[name]).length + studio : 0;
  }

  const razeCost = (table, victim, house) => HOUSES[house].cost - 1 + (has(table, victim, 'cityWall') ? 2 : 0);
  // Nobody can break down houses of a full street, or of the abbess, or the belfry
  const isSafe = (table, victim, house) => isFull(table, victim) || (table.called[5] === victim && table.arrested !== 5) || house === numberOf.belfry;

  /* ---------- Moves ---------- */

  function allowedMoves(table) {
    const { phase, free, steps, turn, now, act, coins, hands, streets, mode, players, pile, out } = table;
    if (phase === 'pick') return free.map(mask => `${steps[0].drop ? 'drop' : 'take'}.${mask}`);
    if (act.drawn) return [...new Set(act.drawn)].map(house => `keep.${house}`);
    const moves = [], others = Array.from({ length: players }, (_, player) => player).filter(player => !areTogether(table, player, turn)), { friendly } = VARIANTS[mode];
    if (!act.taken) moves.push('coins', ...(pile.length ? ['cards'] : []));
    else if (act.built < act.limit) for (const house of new Set(hands[turn])) if (canBuild(table, turn, house)) moves.push(`build.${house}`);
    if (act.taken && !act.income && incomeOf(table, turn, now)) moves.push('income');
    if (!act.power) {
      const name = maskName(mode, now), masks = [1, 2, 3, 4, 5, 6, 7, 8].filter(mask => mask > now && !out.includes(mask) && !table.masks[turn].includes(mask) && mask !== table.arrested);
      if (name === 'bailiff' && !friendly) moves.push(...masks.map(mask => `arrest.${mask}`));
      if (name === 'cutpurse' && !friendly) moves.push(...masks.map(mask => `rob.${mask}`));
      if (name === 'conjurer') moves.push(...others.map(player => `swap.${player}`), 'fresh');
      if (name === 'spy') moves.push(...others.filter(player => hands[player].length).map(player => `spy.${player}`));
      if (name === 'beggar') { if (others.some(player => coins[player] > coins[turn])) moves.push('beg'); }
      if (name === 'captain' && act.taken && !friendly) {
        for (const player of others) for (const house of streets[player]) if (!isSafe(table, player, house) && coins[turn] >= razeCost(table, player, house)) moves.push(`raze.${player}.${house}`);
      }
    }
    if (act.taken) moves.push('end');
    return moves;
  }

  const parse = move => { const [what, one, two] = move.split('.'); return { what, one: Number(one), two: Number(two) }; };

  // `last` tells the screen what just happened: { what, player, ... }
  function play(table, move, random) {
    const { what, one, two } = parse(move), { turn, act, coins, hands, streets, pile, told } = table;
    table.last = { what, player: turn };
    const tell = more => { Object.assign(table.last, more); told[turn].push({ ...table.last }); };

    if (what === 'take' || what === 'drop') {
      const { player, drop } = table.steps.shift();
      table.picks.push({ player, drop, mask: one, seen: [...table.free] });
      table.free.splice(table.free.indexOf(one), 1);
      if (!drop) table.masks[player].push(one);
      if (table.steps.length) table.turn = table.steps[0].player;
      else { table.phase = 'act'; callNext(table, random); }
      return;
    }
    if (what === 'coins') { const n = has(table, turn, 'mint') ? 3 : 2; coins[turn] += n; act.taken = true; tell({ n }); afterTaking(table); }
    if (what === 'cards') {
      act.drawn = pile.splice(-(has(table, turn, 'printer') ? 3 : 2));
      if (act.drawn.length === 1) return keep(table, act.drawn[0]);
    }
    if (what === 'keep') return keep(table, one);
    if (what === 'build') {
      coins[turn] -= costFor(table, turn, one);
      hands[turn].splice(hands[turn].indexOf(one), 1);
      streets[turn].push(one);
      act.built++;
      if (isFull(table, turn) && table.first < 0) table.first = turn;
      count(table);
      tell({ house: one });
    }
    if (what === 'income') { const n = incomeOf(table, turn, table.now); coins[turn] += n; act.income = true; tell({ n }); }
    if (what === 'arrest') { table.arrested = one; act.power = true; tell({ mask: one }); }
    if (what === 'rob') { table.robbed = one; table.thief = turn; act.power = true; tell({ mask: one }); }
    if (what === 'swap') { [hands[turn], hands[one]] = [hands[one], hands[turn]]; act.power = true; tell({ victim: one }); }
    if (what === 'fresh') {
      const old = hands[turn];
      hands[turn] = pile.splice(-(old.length + 1));
      pile.unshift(...old);
      act.power = true;
      tell({ n: hands[turn].length });
    }
    if (what === 'spy') { const [card] = hands[one].splice(Math.floor(random() * hands[one].length), 1); hands[turn].push(card); act.power = true; tell({ victim: one }); }
    if (what === 'beg') {
      let n = 0;
      for (let player = 0; player < table.players; player++) if (!areTogether(table, player, turn) && coins[player] > coins[turn]) { coins[player]--; n++; }
      coins[turn] += n;
      act.power = true;
      tell({ n });
    }
    if (what === 'raze') {
      coins[turn] -= razeCost(table, one, two);
      streets[one].splice(streets[one].indexOf(two), 1);
      pile.unshift(two);
      act.power = true;
      count(table);
      tell({ victim: one, house: two });
    }
    if (what === 'end') {
      // Income that you forgot still comes
      const n = act.income ? 0 : incomeOf(table, turn, table.now);
      if (n) { coins[turn] += n; told[turn].push({ what: 'income', player: turn, n }); Object.assign(table.last, { n }); }
      if (has(table, turn, 'almshouse') && !coins[turn]) coins[turn] = 1;
      callNext(table, random);
    }
  }

  function keep(table, house) {
    const { turn, act, hands, pile } = table;
    act.drawn.splice(act.drawn.indexOf(house), 1);
    pile.unshift(...act.drawn);
    hands[turn].push(house);
    act.drawn = null;
    act.taken = true;
    table.last = { what: 'keep', player: turn, n: 1 };
    table.told[turn].push({ ...table.last });
    afterTaking(table);
  }

  // Some masks bring something extra by themselves, right after the coins or cards
  function afterTaking(table) {
    const { turn, now, mode, coins, hands, pile, told, last } = table, name = maskName(mode, now), { friendly } = VARIANTS[mode];
    const extraCoins = name === 'merchant' ? 1 : friendly && name === 'cutpurse' ? 2 : 0, extraCards = name === 'builder' ? 2 : friendly && name === 'bailiff' ? 1 : 0;
    if (extraCoins) { coins[turn] += extraCoins; told[turn].push({ what: 'bonus', player: turn, n: extraCoins }); last.bonus = extraCoins; }
    if (extraCards) {
      const cards = pile.splice(-extraCards);
      hands[turn].push(...cards);
      if (cards.length) { told[turn].push({ what: 'bonusCards', player: turn, n: cards.length }); last.bonusCards = cards.length; }
    }
  }

  // Calls the masks one by one, until somebody has a turn or the round is over
  function callNext(table, random) {
    const { masks, coins, mode } = table;
    while (++table.now <= 8) {
      const player = masks.findIndex(list => list.includes(table.now));
      // Nobody says that they were arrested, so the others only notice that nobody answers
      if (player < 0 || table.now === table.arrested) { table.called[table.now] = -1; continue; }
      table.called[table.now] = player;
      table.turn = player;
      table.act = { taken: false, income: false, power: false, built: 0, limit: 1, drawn: null };
      const name = maskName(mode, table.now);
      if (name === 'builder') table.act.limit = 3;
      if (name === 'captain' && VARIANTS[mode].friendly) table.act.limit = 2;
      table.last.next = table.now;
      if (table.now === table.robbed) {
        const n = Math.ceil(coins[player] / 2);
        coins[player] -= n;
        coins[table.thief] += n;
        table.last.robbed = { player, thief: table.thief, n };
        table.told[table.thief].push({ what: 'loot', player: table.thief, victim: player, n });
      }
      return;
    }
    // The end of the round. Whoever was arrested takes off the mask, and gets some coins for the trouble
    const caught = masks.findIndex(list => list.includes(table.arrested));
    if (caught >= 0) {
      coins[caught] += COMFORT;
      table.told[caught].push({ what: 'caught', player: caught, mask: table.arrested, n: COMFORT });
      table.last.caught = { player: caught, mask: table.arrested, n: COMFORT };
    }
    const mayor = masks.findIndex(list => list.includes(4));
    if (mayor >= 0) table.crown = mayor;
    // After very many rounds the pile and the coins are not what stops us, but a game must always end
    if (table.first >= 0 || table.round >= 40) return finish(table);
    startPicking(table, random);
  }

  /* ---------- Points ---------- */

  // The points of a player: { houses, colours, finished, wonders }
  function pointsOf(table, player) {
    const street = table.streets[player], colours = new Set(street.map(house => HOUSES[house].colour)), sum = street.reduce((total, house) => total + HOUSES[house].cost, 0);
    const owns = name => has(table, player, name), isOver = Boolean(table.over);
    // The studio can stand for one colour that is missing. It is a wonder itself
    const kinds = Math.min(5, colours.size + (owns('studio') ? 1 : 0));
    return {
      houses: sum, colours: kinds === 5 ? POINTS.colours : 0,
      finished: isFull(table, player) ? (table.first === player ? POINTS.first : POINTS.finished) : 0,
      wonders: (owns('belfry') ? 2 : 0) + (owns('garden') ? colours.size : 0) + (owns('treasury') ? Math.min(5, Math.floor(table.coins[player] / 2)) : 0) +
        (owns('archive') ? Math.min(5, table.hands[player].length) : 0),
      isOver
    };
  }
  const totalOf = (table, player) => { const { houses, colours, finished, wonders } = pointsOf(table, player); return houses + colours + finished + wonders; };

  // During the game everybody sees the value of the houses. The extras come at the end
  function count(table) { table.score = table.streets.map(street => street.reduce((sum, house) => sum + HOUSES[house].cost, 0)); }

  function finish(table) {
    const { partners } = VARIANTS[table.mode], { players } = table;
    table.score = Array.from({ length: players }, (_, player) => totalOf(table, player));
    const sides = table.score.map((points, player) => (partners ? points + table.score[(player + 2) % 4] : points)), best = Math.max(...sides);
    let winners = sides.flatMap((points, player) => (points === best ? [player] : []));
    // A tie goes to whoever has the most coins left
    if (winners.some(player => !areTogether(table, player, winners[0]))) {
      const coins = winners.map(player => table.coins[player] + (partners ? table.coins[(player + 2) % 4] : 0)), most = Math.max(...coins);
      winners = winners.filter((_, i) => coins[i] === most);
    }
    table.over = { winner: winners.some(player => !areTogether(table, player, winners[0])) ? -1 : winners[0] };
    table.act = null;
  }

  return {
    VARIANTS, HOUSES, POINTS, COMFORT, COLOUR_OF, numberOf, maskName, newRound, allowedMoves, play, parse, areTogether, has, isFull, isSafe, costFor, canBuild, razeCost,
    incomeOf, pointsOf, totalOf, shuffle
  };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
