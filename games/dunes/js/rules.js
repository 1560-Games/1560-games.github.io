/*
  Dunes and Dikes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the island, the goods and the rules, and those of all variants.

  The island is made of hexagons, the "fields". A corner where fields meet is a "corner", a side between two corners is a
  "side". Farms and towns stand on corners, dikes lie on sides. All of them have a number, see makeIsland().

  A move is a short text. The numbers are fields, corners, sides, goods or players:
    farm.12, dike.30, town.12       build something, also at the start of the game
    throw                           throw the dice, at the start of a turn
    lose.2                          give up one of good 2, when the storm hits a full barn
    storm.7.1                       send the storm to field 7 and take a good from player 1, or from nobody: storm.7.-1
    luck                            buy a luck card, which works at once
    gain.3                          pick one of good 3, as a present
    fair.3                          everybody gives you one of good 3
    bank.0.3                        trade good 0 for one of good 3 in a harbour or on the market
    offer.0.1.3.1                   offer the others one of good 0 for one of good 3
    yes, no                         the answer to an offer
    end                             the end of the turn

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // The goods, by number. Never change the order: saved games remember the numbers.
  const GOODS = ['wood', 'clay', 'wool', 'grain', 'salt'];
  const DUNE = 5;                                          // a field that brings nothing

  const COSTS = {
    dike: [1, 1, 0, 0, 0],
    farm: [1, 1, 1, 1, 0],
    town: [0, 1, 0, 2, 2],
    luck: [0, 0, 1, 1, 1]
  };
  const MOST = { dike: 15, farm: 5, town: 4 };             // how many of each a player has
  const FULL_BARN = 8;                                     // with more goods than this you lose half in a storm
  const OFFERS = 3;                                        // how often you may ask the others per turn
  const LONG_DIKE = 5, MANY_WARDENS = 3;                   // from how many on you get the two titles
  const TITLE = 2;                                         // points for a title
  const MOST_ROUNDS = 120;                                 // a game that never ends stops here

  // rows: how many fields every row has. empty: fields that are water after all. points: what wins
  const VARIANTS = {
    classic: { rows: [3, 4, 3, 4, 3, 2], points: 10 },
    short:   { rows: [3, 4, 3, 4, 3, 2], points: 7 },
    calm:    { rows: [3, 4, 3, 4, 3, 2], points: 10, calm: true },
    steady:  { rows: [3, 4, 3, 4, 3, 2], points: 10, steady: true },
    mist:    { rows: [3, 4, 3, 4, 3, 2], points: 10, mist: true },
    lagoon:  { rows: [3, 4, 5, 4, 5, 4], empty: [9, 13, 14], points: 11 },
    large:   { rows: [4, 5, 4, 5, 4, 5, 4], points: 13 }
  };

  // How many of 36 throws give this number
  const chanceOf = number => (number ? 6 - Math.abs(7 - number) : 0);

  // The luck cards, with how many there are of each
  const LUCK = { warden: 13, feast: 4, dikes: 3, harvest: 3, fair: 2 };

  /* ---------- The shape of the island ---------- */

  const islands = {};

  // fields:  { x, y, corners }          x and y are the middle. A side is 1 long
  // corners: { x, y, fields, sides, next }   next: the corners at the other end of those sides
  // sides:   { x, y, ends, fields, turn }    turn: how the side lies, in degrees
  // coast:   the sides at the outer edge, in the order in which you walk round the island
  function makeIsland(mode) {
    const { rows, empty = [] } = VARIANTS[mode], key = rows.join() + '/' + empty.join();
    if (islands[key]) return islands[key];
    const fields = [], corners = [], sides = [], cornerAt = new Map(), sideAt = new Map(), wide = Math.sqrt(3), all = [];
    rows.forEach((n, row) => { for (let i = 0; i < n; i++) all.push([(i - (n - 1) / 2) * wide, row * 1.5]); });
    // Rows with the same number would not fit between each other: every row is half a field off the one above
    all.forEach(([x, y], number) => {
      if (empty.includes(number)) return;
      const field = fields.length, around = [];
      for (let i = 0; i < 6; i++) {
        const angle = Math.PI / 3 * i - Math.PI / 2, cx = x + Math.cos(angle), cy = y + Math.sin(angle), name = `${Math.round(cx * 100)},${Math.round(cy * 100)}`;
        if (!cornerAt.has(name)) { cornerAt.set(name, corners.length); corners.push({ x: cx, y: cy, fields: [], sides: [], next: [] }); }
        const corner = cornerAt.get(name);
        corners[corner].fields.push(field);
        around.push(corner);
      }
      around.forEach((one, i) => {
        const other = around[(i + 1) % 6], name = `${Math.min(one, other)}-${Math.max(one, other)}`;
        if (!sideAt.has(name)) {
          const from = corners[one], to = corners[other];
          sideAt.set(name, sides.length);
          from.sides.push(sides.length); to.sides.push(sides.length);
          from.next.push(other); to.next.push(one);
          sides.push({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2, ends: [one, other], fields: [], turn: Math.round(Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI) });
        }
        sides[sideAt.get(name)].fields.push(field);
      });
      fields.push({ x, y, corners: around });
    });
    // Walk round the outside, from the highest corner. In a lagoon there is a second edge, which has no harbours
    const edge = sides.map((_, side) => side).filter(side => sides[side].fields.length === 1);
    // Two sides can be equally high. Phones calculate the last digits differently, and online both must find the same one
    const first = edge.reduce((best, side) => (sides[side].y < sides[best].y - .001 ? side : best)), coast = [first], used = new Set(coast);
    for (let corner = sides[first].ends[1]; ;) {
      const side = corners[corner].sides.find(one => !used.has(one) && sides[one].fields.length === 1);
      if (side === undefined) break;
      used.add(side);
      coast.push(side);
      corner = sides[side].ends.find(end => end !== corner);
    }
    const neighbours = fields.map((field, i) => [...new Set(field.corners.flatMap(corner => corners[corner].fields))].filter(other => other !== i));
    return (islands[key] = { fields, corners, sides, coast, neighbours });
  }

  const islandOf = table => makeIsland(table.mode);

  function shuffle(list, random) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  /* ---------- A round ----------
     A "round" of board-match.js is a whole game here. In the table:
     active:   whose turn it is really. turn can be somebody else for a moment, who has to answer or give up goods
     phase:    'farm' and 'dike' at the start of the game, then 'throw', 'lose', 'storm', 'main', 'free' (free dikes),
               'gain' (pick a present), 'fair' and 'answer'
     order:    at the start of the game: the players who still have to build
     land:     the good of every field. hidden: which of them still lie in the mist
     numbers:  the number of every field, 0 for a dune
     harbours: { side, good }, where good is -1 for a harbour that takes everything
     corners:  what stands on every corner: -1, or the player, plus 4 for a town
     sides:    whose dike lies on every side, or -1
     goods:    five numbers for every player
     free, gain:  how many free dikes or presents are left
     losing:   how many goods every player still has to give up
     offer:    { give, n, get, m, ask }: n of one good for m of another. ask: the players who still have to answer
     offers:   how often the active player may still offer something
     long, brave: who has the title for the longest dike and for the most wardens, or -1
     longest:  the length of everybody's longest dike
     last:     what just happened, for the screen. Not needed for the rules */

  function newRound({ mode, players, starter }, random) {
    const { mist, steady } = VARIANTS[mode], { fields, corners, sides, coast, neighbours } = makeIsland(mode), count = fields.length;
    // Every good about as often. Wood, wool and grain once more than clay and salt, as you need less of those
    const land = Array.from({ length: Math.max(1, Math.round(count / 20)) }, () => DUNE);
    for (let i = 0; land.length < count; i++) land.push([3, 0, 2, 4, 1][i % 5]);
    shuffle(land, random);
    const NUMBERS = [6, 8, 5, 9, 4, 10, 3, 11, 5, 9, 4, 10, 6, 8, 3, 11, 2, 12];
    const numbers = Array(count).fill(0), places = land.map((good, i) => i).filter(i => land[i] !== DUNE);
    // Two fields with a 6 or an 8 never lie next to each other
    for (let tries = 0; tries < 400; tries++) {
      const bag = shuffle(places.map((_, i) => NUMBERS[i % NUMBERS.length]), random);
      places.forEach((field, i) => { numbers[field] = bag[i]; });
      if (places.every(field => chanceOf(numbers[field]) < 5 || neighbours[field].every(next => chanceOf(numbers[next]) < 5))) break;
    }
    // Harbours at equal distances round the coast: one for every good, and the others take everything
    const amount = Math.floor(coast.length / 3.7), kinds = shuffle([0, 1, 2, 3, 4, ...Array(amount - 5).fill(-1)], random), shift = Math.floor(random() * coast.length);
    const harbours = kinds.map((good, i) => ({ side: coast[(shift + Math.floor(i * coast.length / amount)) % coast.length], good }));
    const line = Array.from({ length: players }, (_, i) => (starter + i) % players), dune = land.indexOf(DUNE);
    // In the mist you only see the fields at the coast
    const inland = fields.map((_, i) => neighbours[i].length === 6);
    const hidden = fields.map((_, i) => Boolean(mist) && (inland[i] || i % 5 === 2) && i !== dune);
    const cards = shuffle(Object.entries(LUCK).flatMap(([kind, n]) => Array(n).fill(kind)), random);
    return {
      mode, players, turn: starter, active: starter, starter, round: 0, phase: 'farm', order: [...line, ...[...line].reverse()],
      land, numbers, hidden, harbours, storm: dune, corners: Array(corners.length).fill(-1), sides: Array(sides.length).fill(-1),
      goods: line.map(() => [0, 0, 0, 0, 0]), dice: null, throws: steady ? [] : null, cards, free: 0, gain: 0, losing: line.map(() => 0),
      offer: null, offers: 0, wardens: line.map(() => 0), feasts: line.map(() => 0), longest: line.map(() => 0), long: -1, brave: -1,
      score: line.map(() => 0), last: null, over: null
    };
  }

  /* ---------- Looking at the island ---------- */

  const ownerOf = value => (value < 0 ? -1 : value % 4), isTown = value => value >= 4;
  const sum = list => list.reduce((a, b) => a + b, 0);
  const canPay = (goods, cost) => cost.every((n, good) => goods[good] >= n);
  const countOf = (table, player, what) => (what === 'dike' ? table.sides.filter(owner => owner === player).length : table.corners.filter(value => value === player + (what === 'town' ? 4 : 0)).length);

  // No farm may stand right next to another one
  const isFree = (table, corner) => table.corners[corner] < 0 && islandOf(table).corners[corner].next.every(next => table.corners[next] < 0);

  function farmPlaces(table, player, isStart = false) {
    const { corners } = islandOf(table), list = [];
    corners.forEach(({ sides, fields }, corner) => {
      if (!isFree(table, corner)) return;
      // At the start only where you can see what you get
      if (isStart ? fields.some(field => !table.hidden[field]) : sides.some(side => table.sides[side] === player)) list.push(corner);
    });
    return list;
  }

  // A dike goes on from your own dikes, farms and towns, but not past somebody else's
  const goesOn = (table, player, corner) => {
    const owner = ownerOf(table.corners[corner]);
    return owner === player || (owner < 0 && islandOf(table).corners[corner].sides.some(side => table.sides[side] === player));
  };
  function dikePlaces(table, player) {
    const list = [];
    islandOf(table).sides.forEach(({ ends }, side) => { if (table.sides[side] < 0 && ends.some(end => goesOn(table, player, end))) list.push(side); });
    return list;
  }

  // How many of a good you pay for one other good
  function rates(table, player) {
    const list = [4, 4, 4, 4, 4], { sides } = islandOf(table);
    for (const { side, good } of table.harbours) {
      if (!sides[side].ends.some(end => ownerOf(table.corners[end]) === player)) continue;
      if (good < 0) list.forEach((n, i) => { list[i] = Math.min(n, 3); });
      else list[good] = 2;
    }
    return list;
  }

  // The longest dike without using a side twice. A farm of somebody else breaks it
  function longestDike(table, player) {
    const { corners, sides } = islandOf(table), used = new Set();
    const walk = corner => {
      const owner = ownerOf(table.corners[corner]);
      if (used.size && owner >= 0 && owner !== player) return 0;
      let best = 0;
      corners[corner].sides.forEach((side, i) => {
        if (table.sides[side] !== player || used.has(side)) return;
        used.add(side);
        best = Math.max(best, 1 + walk(corners[corner].next[i]));
        used.delete(side);
      });
      return best;
    };
    const ends = new Set();
    table.sides.forEach((owner, side) => { if (owner === player) sides[side].ends.forEach(end => ends.add(end)); });
    return Math.max(0, ...[...ends].map(walk));
  }

  // Players from whom you can take something when the storm lies on this field
  const victimsAt = (table, field, player) => [...new Set(islandOf(table).fields[field].corners.map(corner => ownerOf(table.corners[corner])))]
    .filter(owner => owner >= 0 && owner !== player && sum(table.goods[owner]) > 0);

  /* ---------- What you can do ---------- */

  function allowedMoves(table) {
    const { phase, turn: player, goods } = table, own = goods[player], moves = [];
    const having = own.map((n, good) => (n ? good : -1)).filter(good => good >= 0);
    if (phase === 'farm') return farmPlaces(table, player, true).map(corner => 'farm.' + corner);
    if (phase === 'dike') {
      const { corners } = islandOf(table);
      return corners[table.placed].sides.filter(side => table.sides[side] < 0).map(side => 'dike.' + side);
    }
    if (phase === 'throw') return ['throw'];
    if (phase === 'lose') return having.map(good => 'lose.' + good);
    if (phase === 'answer') return canPay(own, amountOf(table.offer.get, table.offer.m)) ? ['yes', 'no'] : ['no'];
    if (phase === 'gain') return GOODS.map((_, good) => 'gain.' + good);
    if (phase === 'fair') return GOODS.map((_, good) => 'fair.' + good);
    if (phase === 'storm') {
      table.land.forEach((_, field) => {
        if (field === table.storm || table.hidden[field]) return;
        const victims = victimsAt(table, field, player);
        for (const victim of victims.length ? victims : [-1]) moves.push(`storm.${field}.${victim}`);
      });
      return moves;
    }
    const dikes = countOf(table, player, 'dike') < MOST.dike ? dikePlaces(table, player).map(side => 'dike.' + side) : [];
    if (phase === 'free') return dikes;
    if (canPay(own, COSTS.dike)) moves.push(...dikes);
    if (canPay(own, COSTS.farm) && countOf(table, player, 'farm') < MOST.farm) moves.push(...farmPlaces(table, player).map(corner => 'farm.' + corner));
    if (canPay(own, COSTS.town) && countOf(table, player, 'town') < MOST.town) table.corners.forEach((value, corner) => { if (value === player) moves.push('town.' + corner); });
    if (canPay(own, COSTS.luck) && table.cards.length) moves.push('luck');
    const price = rates(table, player);
    for (const give of having) for (let get = 0; get < 5; get++) if (get !== give && own[give] >= price[give]) moves.push(`bank.${give}.${get}`);
    if (table.offers > 0) {
      for (const give of having) for (let get = 0; get < 5; get++) {
        if (get === give || !goods.some((other, i) => i !== player && other[get] > 0)) continue;
        for (const [n, m] of [[1, 1], [2, 1], [1, 2]]) if (own[give] >= n) moves.push(`offer.${give}.${n}.${get}.${m}`);
      }
    }
    return [...moves, 'end'];
  }

  const amountOf = (good, n) => GOODS.map((_, i) => (i === good ? n : 0));

  /* ---------- Doing it ---------- */

  function pay(table, player, cost) { cost.forEach((n, good) => { table.goods[player][good] -= n; }); }
  function gain(table, player, good, n = 1) { table.goods[player][good] += n; }

  // Building next to the mist shows what is there, and whoever finds a field gets one of its goods
  function discover(table, corners, player) {
    if (!VARIANTS[table.mode].mist) return;
    for (const corner of corners) for (const field of islandOf(table).corners[corner].fields) {
      if (!table.hidden[field]) continue;
      table.hidden[field] = false;
      if (table.land[field] !== DUNE && table.phase !== 'farm' && table.phase !== 'dike') { gain(table, player, table.land[field]); table.last.found = table.land[field]; }
    }
  }

  function countPoints(table) {
    const { players, score, longest, wardens } = table;
    // A title stays with whoever has it until somebody else has more
    const winnerOf = (counts, least, now) => {
      const most = Math.max(...counts);
      if (most < least) return -1;
      if (now >= 0 && counts[now] === most) return now;
      const best = counts.map((n, i) => (n === most ? i : -1)).filter(i => i >= 0);
      return best.length === 1 ? best[0] : -1;
    };
    table.long = winnerOf(longest, LONG_DIKE, table.long);
    table.brave = winnerOf(wardens, MANY_WARDENS, table.brave);
    for (let player = 0; player < players; player++) {
      score[player] = countOf(table, player, 'farm') + 2 * countOf(table, player, 'town') + table.feasts[player] + (table.long === player ? TITLE : 0) + (table.brave === player ? TITLE : 0);
    }
  }

  function finish(table) {
    const best = Math.max(...table.score), winners = table.score.map((n, i) => (n === best ? i : -1)).filter(i => i >= 0);
    const isReached = table.score[table.active] >= VARIANTS[table.mode].points;
    table.over = { winner: isReached ? table.active : winners.length === 1 ? winners[0] : -1, reason: isReached ? 'points' : 'time' };
    table.turn = table.active;
  }

  function throwDice(table, random) {
    if (!table.throws) return [1 + Math.floor(random() * 6), 1 + Math.floor(random() * 6)];
    // Steady dice: all 36 throws lie in a bag, and come out one by one. The last six stay in, so you never know for sure
    if (table.throws.length <= 6) table.throws = shuffle(Array.from({ length: 36 }, (_, i) => i), random);
    const one = table.throws.pop();
    return [1 + one % 6, 1 + Math.floor(one / 6)];
  }

  // Every field with this number gives a good to the farms around it, and two to the towns
  function harvest(table, number) {
    const got = table.goods.map(() => [0, 0, 0, 0, 0]);
    islandOf(table).fields.forEach(({ corners }, field) => {
      if (table.numbers[field] !== number || table.hidden[field] || field === table.storm || table.land[field] === DUNE) return;
      for (const corner of corners) {
        const value = table.corners[corner];
        if (value >= 0) got[ownerOf(value)][table.land[field]] += isTown(value) ? 2 : 1;
      }
    });
    got.forEach((list, player) => list.forEach((n, good) => gain(table, player, good, n)));
    return got;
  }

  // The next player who has to give up goods, or else the storm itself
  function nextLoser(table) {
    for (let i = 0; i < table.players; i++) {
      const player = (table.active + i) % table.players;
      if (table.losing[player]) { Object.assign(table, { phase: 'lose', turn: player }); return; }
    }
    Object.assign(table, { phase: 'storm', turn: table.active });
  }

  function askNext(table) {
    const { offer } = table;
    if (offer.ask.length) { Object.assign(table, { phase: 'answer', turn: offer.ask[0] }); return; }
    Object.assign(table, { phase: 'main', turn: table.active, offer: null });
  }

  function play(table, move, random) {
    const [what, ...rest] = move.split('.'), [one, two, three, four] = rest.map(Number), player = table.turn, { phase } = table;
    table.last = { what, player, ...(rest.length > 0 && { one }), ...(rest.length > 1 && { two }) };   // no empty names: those cannot be saved
    if (what === 'farm') {
      table.corners[one] = player;
      if (phase === 'farm') {
        discover(table, [one], player);
        // The second farm brings one of every good around it
        if (countOf(table, player, 'farm') === 2) {
          const got = [0, 0, 0, 0, 0];
          for (const field of islandOf(table).corners[one].fields) if (table.land[field] !== DUNE) { got[table.land[field]]++; gain(table, player, table.land[field]); }
          table.last.got = table.goods.map((_, i) => (i === player ? got : [0, 0, 0, 0, 0]));
        }
        Object.assign(table, { phase: 'dike', placed: one });
      } else pay(table, player, COSTS.farm);
      // This farm can break somebody's dike
      table.longest = table.longest.map((_, i) => longestDike(table, i));
    } else if (what === 'dike') {
      table.sides[one] = player;
      if (phase === 'main') pay(table, player, COSTS.dike);
      if (phase === 'free') table.free--;
      discover(table, islandOf(table).sides[one].ends, player);
      table.longest[player] = longestDike(table, player);
      if (phase === 'dike') {
        table.order.shift();
        delete table.placed;
        if (table.order.length) Object.assign(table, { phase: 'farm', turn: table.order[0], active: table.order[0] });
        else Object.assign(table, { phase: 'throw', turn: table.starter, active: table.starter, round: 1 });
      } else if (phase === 'free' && (!table.free || !allowedMoves(table).length)) Object.assign(table, { free: 0, phase: 'main' });
    } else if (what === 'town') {
      table.corners[one] = player + 4;
      pay(table, player, COSTS.town);
    } else if (what === 'throw') {
      table.dice = throwDice(table, random);
      table.offers = OFFERS;
      const number = table.dice[0] + table.dice[1];
      table.last.number = number;
      if (number !== 7) { table.last.got = harvest(table, number); table.phase = 'main'; }
      else if (VARIANTS[table.mode].calm) Object.assign(table, { phase: 'gain', gain: 1 });
      else {
        table.losing = table.goods.map(goods => (sum(goods) > FULL_BARN ? Math.floor(sum(goods) / 2) : 0));
        nextLoser(table);
      }
    } else if (what === 'lose') {
      gain(table, player, one, -1);
      table.losing[player]--;
      nextLoser(table);
    } else if (what === 'storm') {
      table.storm = one;
      if (two >= 0) {
        // One of the goods of that player, by chance
        let left = Math.floor(random() * sum(table.goods[two])), good = 0;
        while (left >= table.goods[two][good]) left -= table.goods[two][good++];
        gain(table, two, good, -1);
        gain(table, player, good);
        table.last.good = good;
      }
      table.phase = 'main';
    } else if (what === 'luck') {
      pay(table, player, COSTS.luck);
      const card = table.cards.pop();
      table.last.card = card;
      if (card === 'warden') {
        table.wardens[player]++;
        if (VARIANTS[table.mode].calm) Object.assign(table, { phase: 'gain', gain: 1 });
        else table.phase = 'storm';
      }
      if (card === 'feast') table.feasts[player]++;
      if (card === 'harvest') Object.assign(table, { phase: 'gain', gain: 2 });
      if (card === 'fair') table.phase = 'fair';
      if (card === 'dikes') {
        Object.assign(table, { phase: 'free', free: 2 });
        if (!allowedMoves(table).length) Object.assign(table, { phase: 'main', free: 0 });
      }
    } else if (what === 'gain') {
      gain(table, player, one);
      if (--table.gain === 0) table.phase = 'main';
    } else if (what === 'fair') {
      let n = 0;
      table.goods.forEach((goods, other) => { if (other !== player && goods[one]) { goods[one]--; n++; } });
      gain(table, player, one, n);
      Object.assign(table.last, { n });
      table.phase = 'main';
    } else if (what === 'bank') {
      const n = rates(table, player)[one];
      gain(table, player, one, -n);
      gain(table, player, two);
      table.last.n = n;
    } else if (what === 'offer') {
      table.offers--;
      // Only who has that good is asked
      const ask = Array.from({ length: table.players - 1 }, (_, i) => (player + 1 + i) % table.players).filter(other => table.goods[other][three] >= four);
      table.offer = { give: one, n: two, get: three, m: four, ask };
      table.last = { what, player, give: one, n: two, get: three, m: four, none: !ask.length };
      askNext(table);
    } else if (what === 'yes') {
      const { give, n, get, m } = table.offer, { active } = table;
      gain(table, active, give, -n); gain(table, player, give, n);
      gain(table, player, get, -m); gain(table, active, get, m);
      Object.assign(table.last, { give, n, get, m });
      table.offer.ask = [];
      askNext(table);
    } else if (what === 'no') {
      table.offer.ask.shift();
      askNext(table);
    } else if (what === 'end') {
      table.active = table.turn = (player + 1) % table.players;
      if (table.active === table.starter) table.round++;
      table.phase = 'throw';
      if (table.round > MOST_ROUNDS) finish(table);
    }
    countPoints(table);
    // You can only win in your own turn
    if (!table.over && table.round && phase !== 'answer' && table.score[table.active] >= VARIANTS[table.mode].points) finish(table);
  }

  return {
    newRound, allowedMoves, play, islandOf, farmPlaces, dikePlaces, rates, longestDike, victimsAt, countOf, canPay, chanceOf, ownerOf, isTown, isFree, sum,
    GOODS, DUNE, COSTS, MOST, VARIANTS, FULL_BARN, LONG_DIKE, MANY_WARDENS, TITLE
  };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
