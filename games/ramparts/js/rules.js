/*
  Roads and Ramparts, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the tiles and the rules, and those of all variants.

  Places on the map are x and y, from the first tile at 0, 0. x grows to the right and y grows down.
  The sides of a tile are numbers: 0 is up, 1 right, 2 down, 3 left. A tile can be turned 0 to 3 quarters clockwise.
  A move is a short text such as "0.3.-1.2.1": tile 0 of the ones you can choose from, on place 3, -1, turned 2 quarters,
  with a flag on part 1 of the tile. The last one is "-" without a flag.

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // tiles:  how many tiles are used, without the first one. Leave it out for all of them
  // flags:  how many flags every player has
  // size:   the land is only this many places wide and high, and the coast closes everything
  // hand:   how many tiles you can choose from
  // goal:   the first with this many points wins at once
  const VARIANTS = {
    classic:  { flags: 6 },
    short:    { flags: 5, tiles: 31 },
    meadows:  { flags: 6, meadows: true },
    canals:   { flags: 6, canals: true },
    island:   { flags: 6, size: 7 },
    three:    { flags: 6, hand: 3 },
    race:     { flags: 6, goal: 50 },
    partners: { flags: 5, partners: true }
  };

  /* ---------- The tiles ----------
     Every line is a kind of tile: how many there are, the towns, the roads, and the rest.
     Letters are sides: N up, E right, S down, W left.
       Towns:  'NE' is one town on two sides, 'N,E' are two different towns. A * is a belfry.
       Roads:  'EW' goes from side to side. 'S^' ends at a town gate, 'S+' at the village in the middle, 'S.' at the mill.
       Water:  'NS' is a canal from side to side, 'S.' ends in a pond, 'S^' in the harbour of a town. */
  const TILES = [
    // the first kind is also the tile that lies there at the start
    { count: 4, towns: 'N', roads: 'EW' },
    { count: 3, towns: 'N' },
    { count: 2, towns: 'N', roads: 'SW' },
    { count: 2, towns: 'N', roads: 'ES' },
    { count: 3, towns: 'N', roads: 'E+,S+,W+' },
    { count: 3, towns: 'N', roads: 'S^' },
    { count: 1, towns: 'N', roads: 'E^' },
    { count: 1, towns: 'N', roads: 'W^' },
    { count: 1, towns: 'N', mill: true },
    { count: 1, towns: 'N,S' },
    { count: 1, towns: 'N,S', roads: 'EW' },
    { count: 2, towns: 'N,E' },
    { count: 1, towns: 'N,E', roads: 'SW' },
    { count: 2, towns: 'NE' },
    { count: 1, towns: 'NE*' },
    { count: 2, towns: 'NE', roads: 'SW' },
    { count: 1, towns: 'NE*', roads: 'SW' },
    { count: 2, towns: 'NE', roads: 'S^' },
    { count: 1, towns: 'NS' },
    { count: 1, towns: 'NS*' },
    { count: 1, towns: 'NS', roads: 'E^' },
    { count: 1, towns: 'NS', roads: 'E^,W^' },
    { count: 1, towns: 'NEW' },
    { count: 1, towns: 'NEW*' },
    { count: 1, towns: 'NEW', roads: 'S^' },
    { count: 1, towns: 'NEW*', roads: 'S^' },
    { count: 1, towns: 'NESW*' },
    { count: 4, mill: true },
    { count: 2, mill: true, roads: 'S.' },
    { count: 5, roads: 'NS' },
    { count: 6, roads: 'SW' },
    { count: 4, roads: 'E+,S+,W+' },
    { count: 1, roads: 'N+,E+,S+,W+' },
    // Only for the variant with canals. The first of these is then the start.
    { count: 2, water: 'NS', roads: 'EW' },
    { count: 3, water: 'NS' },
    { count: 3, water: 'SW' },
    { count: 1, water: 'SW', roads: 'NE' },
    { count: 1, water: 'NS', towns: 'E' },
    { count: 1, water: 'NS', towns: 'E,W' },
    { count: 1, water: 'SW', towns: 'N' },
    { count: 2, water: 'S^', towns: 'N' },
    { count: 3, water: 'S.' }
  ].map(prepare);
  const FIRST_CANAL = TILES.findIndex(({ water }) => water);

  // Works out the parts of a tile:
  //   parts:  what a flag can stand on. { kind: 'town', 'road', 'canal', 'mill' or 'field', sides, ... }
  //           town: belfry. road: gates, the number of ends at a town gate. field: halves and towns
  //   sides:  what is on each side: 'town', 'road', 'canal' or 'field'
  //   partAt: partAt[side] is the number of the part there, or -1 for a field
  // The halves of the sides are for the meadows: 0 and 1 are the left and right half of the top, 2 and 3 are the upper
  // and lower half of the right side, and so on, all the way round.
  function prepare({ count, towns = '', roads = '', water = '', mill = false }) {
    const numbers = text => [...text].map(letter => 'NESW'.indexOf(letter)), split = text => text.split(',').filter(Boolean);
    const parts = split(towns).map(text => ({ kind: 'town', sides: numbers(text.replace('*', '')), belfry: text.includes('*') }));
    // A wall is anything that a meadow cannot cross, as a list of sides. A town and the roads to its gates are one wall together
    const walls = parts.map(({ sides }) => [...sides]), village = [];
    for (const [kind, list] of [['road', split(roads)], ['canal', split(water)]]) {
      for (const text of list) {
        const sides = numbers(text.replace(/\W/, '')), end = text.replace(/\w+/, '');
        parts.push({ kind, sides, end, gates: kind === 'road' && end === '^' ? 1 : 0 });
        if (end === '^') walls[0].push(...sides);
        else if (end === '+') village.push(...sides);
        else if (!end) walls.push(sides);
      }
    }
    if (village.length) walls.push(village);
    if (mill) parts.push({ kind: 'mill', sides: [] });
    const sides = ['field', 'field', 'field', 'field'], partAt = [-1, -1, -1, -1];
    parts.forEach((part, number) => { for (const side of part.sides) { sides[side] = part.kind; partAt[side] = number; } });

    // Two halves are the same meadow when no wall runs between them. In steps of half a side, the middle of side s is
    // at 2s + .5. A wall cuts the way round into pieces, and both halves must be in the same piece.
    const pieceOf = (wall, half) => { const cuts = wall.filter(side => 2 * side + .5 < half).length; return cuts % wall.length; };
    const fields = [], halves = [0, 1, 2, 3, 4, 5, 6, 7].filter(half => sides[half >> 1] !== 'town');
    for (const half of halves) {
      const same = fields.find(({ halves: [other] }) => walls.every(wall => pieceOf(wall, half) === pieceOf(wall, other)));
      if (same) same.halves.push(half);
      else fields.push({ kind: 'field', sides: [], halves: [half], towns: [] });
    }
    // Which towns lie against a meadow? No other wall may run in between. Then go round both ways to the nearest side
    // of the town's own wall: that must be the town itself, and not a road to its gate
    for (const field of fields) {
      const [half] = field.halves, after = Math.ceil(half / 2);
      parts.forEach((part, number) => {
        if (part.kind !== 'town') return;
        const isApart = walls.some((wall, i) => i !== number && pieceOf(wall, half) !== pieceOf(wall, 2 * part.sides[0] + .5));
        const nearest = [[0, 1, 2, 3], [-1, -2, -3, -4]].map(steps => steps.map(step => (after + step + 4) % 4).find(side => walls[number].includes(side)));
        if (!isApart && nearest.some(side => part.sides.includes(side))) field.towns.push(number);
      });
    }
    return { count, parts, sides, partAt, fields, mill, water: Boolean(water), village: village.length > 0, turns: turnsOf(sides, parts) };
  }

  // A tile that looks the same after a turn only needs half of the turns, or one
  function turnsOf(sides, parts) {
    const looks = turn => JSON.stringify(parts.map(({ kind, sides: list, end, belfry }) => [kind, list.map(side => (side + turn) % 4).sort(), end, belfry]).sort());
    return [0, 1, 2, 3].filter(turn => ![0, 1, 2, 3].some(other => other < turn && looks(other) === looks(turn)));
  }

  // The parts of a tile that a flag can stand on in this variant. The meadows come last
  const PARTS = TILES.map(tile => ({ without: tile.parts, with: [...tile.parts, ...tile.fields] }));
  const partsOf = (mode, kind) => (VARIANTS[mode].meadows ? PARTS[kind].with : PARTS[kind].without);
  // What a tile, turned like this, has on a side of the map
  const sideOf = (kind, turn, side) => TILES[kind].sides[(side - turn + 4) % 4];

  const STEPS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const AROUND = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

  /* ---------- A round ----------
     map:     the tiles in the order they were laid: { x, y, kind, turn, player, flag }. flag is a part of the tile, or -1.
              The first tile belongs to nobody: player -1
     pile:    the kinds of the tiles that are left, the next one last
     hand:    the tiles that can be chosen from, normally one. hands is there when everybody has some
     flags:   how many flags each player has left
     score:   the points of each player. Partners both have the points of the two together
     by:      the same points, by kind: by[player] = { town, road, mill, canal, field }
     most:    the most tiles in a finished town of each player
     gains:   what the last move brought in, for the screen: { kind, points, players, tiles, x, y } */

  function newRound({ mode, players, starter }, random) {
    const { flags, tiles, canals, hand = 1 } = VARIANTS[mode], start = canals ? FIRST_CANAL : 0;
    const pile = TILES.flatMap(({ count, water }, kind) => (water && !canals ? [] : Array(count - (kind === start ? 1 : 0)).fill(kind)));
    shuffle(pile, random);
    if (tiles) pile.length = tiles;
    const list = make => Array.from({ length: players }, make);
    const table = {
      mode, players, turn: starter, map: [{ x: 0, y: 0, kind: start, turn: 0, player: -1, flag: -1 }], pile, hand: [], thrown: 0,
      flags: list(() => flags), score: list(() => 0), by: list(() => ({ town: 0, road: 0, mill: 0, canal: 0, field: 0 })), most: list(() => 0),
      gains: [], over: null
    };
    if (hand > 1) table.hands = list(() => pile.splice(-hand));
    fillHand(table);
    return table;
  }

  function shuffle(list, random) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
  }

  // Gives the player whose turn it is something to lay. Tiles that fit nowhere go away.
  function fillHand(table) {
    const { pile, hands, turn } = table, spots = spotsOf(table), fits = kind => spots.some(spot => turnsAt(spot, kind).length);
    table.thrown = 0;
    if (!hands) {
      let kind = pile.pop();
      while (kind !== undefined && !fits(kind)) { table.thrown++; kind = pile.pop(); }
      table.hand = kind === undefined ? [] : [kind];
      return;
    }
    // With a choice, only a hand without any tile that fits is replaced
    while (hands[turn].length && !hands[turn].some(fits)) {
      table.thrown += hands[turn].length;
      hands[turn] = pile.splice(-hands[turn].length);
    }
    table.hand = hands[turn];
  }

  /* ---------- The map ----------
     The towns, roads and so on that run over more than one tile are called things here. We find them again after every move
     by joining the parts of the tiles. That is quick enough, and nothing can get out of step.
       things:  { kind, tiles: Set of numbers in the map, open, belfries, gates, flags, x, y, towns }
                open:  how many sides still have no neighbour. A mill counts the empty places around it
                flags: how many flags each player has on it
       thingAt(tile, part)  gives the thing */

  const known = new WeakMap();                             // the last analysis of a table
  const placeKey = (x, y) => (x + 500) * 1000 + y + 500;

  function look(table) {
    const old = known.get(table);
    if (old && old.size === table.map.length && old.version === (table.version ?? 0)) return old;
    const { mode, map, players } = table, { size } = VARIANTS[mode], half = size ? (size - 1) / 2 : Infinity;
    const isLand = (x, y) => Math.abs(x) <= half && Math.abs(y) <= half;
    const at = new Map(map.map((tile, number) => [placeKey(tile.x, tile.y), number]));
    const first = [], up = [];                             // up[] points from a part to another one of the same thing
    for (const { kind } of map) { first.push(up.length); for (const _ of partsOf(mode, kind)) up.push(up.length); }
    const root = part => { while (up[part] !== part) part = up[part] = up[up[part]]; return part; };
    const openSides = new Uint8Array(up.length);
    map.forEach(({ x, y, kind, turn }, number) => {
      const { partAt, parts, fields } = TILES[kind];
      for (let side = 0; side < 4; side++) {
        const own = (side - turn + 4) % 4, [dx, dy] = STEPS[side], other = at.get(placeKey(x + dx, y + dy)), part = partAt[own];
        if (other === undefined) { if (part >= 0 && isLand(x + dx, y + dy)) openSides[first[number] + part]++; continue; }
        if (side === 0 || side === 3) continue;            // the other tile does this pair
        const next = map[other], facing = (side + 2 - next.turn + 4) % 4, nextTile = TILES[next.kind];
        if (part >= 0) up[root(first[number] + part)] = root(first[other] + nextTile.partAt[facing]);
        if (!VARIANTS[mode].meadows) continue;
        for (const step of [0, 1]) {                       // the two halves of the side. The other tile has them the other way round
          const mine = fields.findIndex(({ halves }) => halves.includes(own * 2 + step));
          const theirs = nextTile.fields.findIndex(({ halves }) => halves.includes(facing * 2 + 1 - step));
          if (mine >= 0 && theirs >= 0) up[root(first[number] + parts.length + mine)] = root(first[other] + nextTile.parts.length + theirs);
        }
      }
    });
    const things = new Map();
    map.forEach(({ x, y, kind, player, flag }, number) => {
      partsOf(mode, kind).forEach((part, p) => {
        const id = root(first[number] + p);
        let thing = things.get(id);
        if (!thing) things.set(id, thing = { kind: part.kind, tiles: new Set(), open: 0, belfries: 0, gates: 0, flags: Array(players).fill(0), towns: new Set(), x, y });
        thing.tiles.add(number);
        thing.open += openSides[first[number] + p];
        if (part.belfry) thing.belfries++;
        if (part.gates) thing.gates++;
        if (flag === p) thing.flags[player]++;
        if (part.kind === 'mill') thing.open = AROUND.filter(([dx, dy]) => isLand(x + dx, y + dy) && !at.has(placeKey(x + dx, y + dy))).length;
        for (const town of part.towns ?? []) thing.towns.add(root(first[number] + town));
      });
    });
    const result = { size: map.length, version: table.version ?? 0, at, isLand, things, thingAt: (tile, part) => things.get(root(first[tile] + part)), thingOf: id => things.get(id) };
    known.set(table, result);
    return result;
  }

  // The empty places next to the tiles: { x, y, needs }, with what each side must be, or null where it is still open
  function spotsOf(table) {
    const { at, isLand } = look(table), spots = [], seen = new Set();
    for (const { x, y } of table.map) {
      for (const [dx, dy] of STEPS) {
        const spot = { x: x + dx, y: y + dy }, key = placeKey(spot.x, spot.y);
        if (at.has(key) || seen.has(key) || !isLand(spot.x, spot.y)) continue;
        seen.add(key);
        spot.needs = needsOf(table, spot.x, spot.y);
        spots.push(spot);
      }
    }
    return spots;
  }

  function needsOf(table, x, y) {
    const { at } = look(table);
    return STEPS.map(([dx, dy], side) => {
      const number = at.get(placeKey(x + dx, y + dy));
      return number === undefined ? null : sideOf(table.map[number].kind, table.map[number].turn, (side + 2) % 4);
    });
  }

  const turnsAt = ({ needs }, kind) => TILES[kind].turns.filter(turn => needs.every((need, side) => !need || need === sideOf(kind, turn, side)));

  // What the parts of a new tile would belong to: for each part a thing as in look(), as if the tile was already there.
  // `joins` holds the things that were there before
  function preview(table, kind, x, y, turn) {
    const { at, isLand, thingAt } = look(table), { mode, map, players } = table, tile = TILES[kind], parts = partsOf(mode, kind);
    const result = parts.map(part => ({ kind: part.kind, open: 0, belfries: part.belfry ? 1 : 0, gates: part.gates ?? 0, joins: new Set(), closes: 0, towns: part.towns ?? [] }));
    for (let side = 0; side < 4; side++) {
      const own = (side - turn + 4) % 4, [dx, dy] = STEPS[side], part = tile.partAt[own], number = at.get(placeKey(x + dx, y + dy));
      if (number === undefined) { if (part >= 0 && isLand(x + dx, y + dy)) result[part].open++; continue; }
      const next = map[number], facing = (side + 2 - next.turn + 4) % 4, nextTile = TILES[next.kind];
      if (part >= 0) { result[part].joins.add(thingAt(number, nextTile.partAt[facing])); result[part].closes++; }
      if (!VARIANTS[mode].meadows) continue;
      for (const step of [0, 1]) {
        const mine = tile.fields.findIndex(({ halves }) => halves.includes(own * 2 + step)), theirs = nextTile.fields.findIndex(({ halves }) => halves.includes(facing * 2 + 1 - step));
        if (mine >= 0 && theirs >= 0) result[tile.parts.length + mine].joins.add(thingAt(number, nextTile.parts.length + theirs));
      }
    }
    // Two parts of the tile may meet each other somewhere else on the map. Then they are one thing
    for (let a = 0; a < result.length; a++) {
      for (let b = a + 1; b < result.length; b++) {
        if (result[a] === result[b] || ![...result[b].joins].some(thing => result[a].joins.has(thing))) continue;
        const [one, two] = [result[a], result[b]];
        for (const name of ['open', 'belfries', 'gates', 'closes']) one[name] += two[name];
        for (const thing of two.joins) one.joins.add(thing);
        one.towns = [...one.towns, ...two.towns];
        result.forEach((thing, i) => { if (thing === two) result[i] = one; });
      }
    }
    for (const thing of new Set(result)) {
      const flags = Array(players).fill(0);
      let tiles = 1;
      for (const old of thing.joins) {
        old.flags.forEach((n, player) => { flags[player] += n; });
        thing.open += old.open;
        thing.belfries += old.belfries;
        thing.gates += old.gates;
      }
      // Usually one old thing. With more, a tile that is in two of them counts once
      if (thing.joins.size === 1) tiles += [...thing.joins][0].tiles.size;
      else if (thing.joins.size) tiles += new Set([...thing.joins].flatMap(old => [...old.tiles])).size;
      thing.open -= thing.closes;
      Object.assign(thing, { flags, count: tiles });
      if (thing.kind === 'mill') thing.open = AROUND.filter(([dx, dy]) => isLand(x + dx, y + dy) && !at.has(placeKey(x + dx, y + dy))).length;
    }
    return result;
  }

  /* ---------- Moves ---------- */

  const parse = move => {
    const [slot, x, y, turn, flag] = move.split('.');
    return { slot: Number(slot), x: Number(x), y: Number(y), turn: Number(turn), flag: flag === '-' ? -1 : Number(flag) };
  };
  const asText = ({ slot, x, y, turn, flag }) => [slot, x, y, turn, flag < 0 ? '-' : flag].join('.');

  // Calls found(place, parts) for every way to lay a tile: place is { slot, kind, x, y, turn } and parts comes from preview()
  function eachPlace(table, found) {
    const spots = spotsOf(table);
    table.hand.forEach((kind, slot) => {
      if (table.hand.indexOf(kind) !== slot) return;       // the same tile twice in your hand
      for (const spot of spots) for (const turn of turnsAt(spot, kind)) found({ slot, kind, x: spot.x, y: spot.y, turn }, preview(table, kind, spot.x, spot.y, turn));
    });
  }

  // The parts where a flag may go: nobody has one there yet
  const freeParts = (table, parts) => (table.flags[table.turn] ? parts.map((thing, p) => (thing.flags.some(Boolean) ? -1 : p)).filter(p => p >= 0) : []);

  function allowedMoves(table) {
    const moves = [];
    eachPlace(table, (place, parts) => {
      for (const flag of [-1, ...freeParts(table, parts)]) moves.push(asText({ ...place, flag }));
    });
    return moves;
  }

  /* ---------- Points ---------- */

  const sideOfPlayer = (table, player) => (VARIANTS[table.mode].partners ? player % 2 : player);
  const areTogether = (table, one, other) => sideOfPlayer(table, one) === sideOfPlayer(table, other);

  // Who gets the points: whoever has the most flags there, or everybody with that many. Partners count together
  function ownersOf(table, flags) {
    const isPartners = VARIANTS[table.mode].partners, strength = flags.map((n, player) => (isPartners ? n + flags[(player + 2) % 4] : n)), most = Math.max(...strength);
    return most ? strength.flatMap((n, player) => (n === most ? [player] : [])) : [];
  }

  // The points for a thing. count is its number of tiles
  function pointsFor(kind, count, { open, belfries, gates, fullTowns = 0 }, isDone = open === 0) {
    if (kind === 'town') return (count + belfries) * (isDone ? 2 : 1);
    if (kind === 'road') return count + (isDone ? gates * 2 : 0);
    if (kind === 'canal') return count * (isDone ? 2 : 1);
    if (kind === 'mill') return 9 - open;
    return fullTowns * 3;                                  // a meadow
  }

  function pay(table, thing, isDone) {
    const players = ownersOf(table, thing.flags), { kind, tiles } = thing;
    if (!players.length) return;
    const points = pointsFor(kind, tiles.size, thing, isDone);
    for (const player of players) {
      table.score[player] += points;
      table.by[player][kind] += points;
      if (kind === 'town' && isDone) table.most[player] = Math.max(table.most[player], tiles.size);
    }
    if (points) table.gains.push({ kind, points, players, tiles: [...tiles] });
  }

  function play(table, move) {
    const { slot, x, y, turn, flag } = parse(move), { turn: player, map, players, hands, pile } = table, { goal } = VARIANTS[table.mode];
    const kind = table.hand[slot];
    map.push({ x, y, kind, turn, player, flag });
    if (flag >= 0) table.flags[player]--;
    table.gains = [];
    if (hands) {
      hands[player].splice(slot, 1);
      if (pile.length) hands[player].push(pile.pop());
    }

    // What is finished now? Only the new tile and the mills around it can have finished something
    const { at, thingAt, things } = look(table), number = map.length - 1, done = new Set();
    partsOf(table.mode, kind).forEach((part, p) => { const thing = thingAt(number, p); if (part.kind !== 'field' && !thing.open) done.add(thing); });
    for (const [dx, dy] of AROUND) {
      const near = at.get(placeKey(x + dx, y + dy)), p = near === undefined ? -1 : TILES[map[near].kind].parts.findIndex(part => part.kind === 'mill');
      if (p >= 0 && !thingAt(near, p).open) done.add(thingAt(near, p));
    }
    for (const thing of done) {
      pay(table, thing, true);
      if (!thing.flags.some(Boolean)) continue;
      // The flags go back to their owners
      for (const one of thing.tiles) {
        if (map[one].flag >= 0 && thingAt(one, map[one].flag) === thing) { table.flags[map[one].player]++; map[one].flag = -1; }
      }
    }
    if (done.size) table.version = (table.version ?? 0) + 1;     // the flags have changed, so look again

    table.turn = (player + 1) % players;
    const best = Math.max(...table.score);
    if (goal && best >= goal) return finish(table);
    fillHand(table);
    // With a choice of tiles, a player can run out before the others
    for (let i = 1; !table.hand.length && hands && i < players; i++) { table.turn = (table.turn + 1) % players; fillHand(table); }
    if (table.hand.length) return;
    // The end: unfinished things count too, and so do the meadows
    for (const thing of things.values()) {
      if (!thing.flags.some(Boolean) || done.has(thing)) continue;
      if (thing.kind === 'field') thing.fullTowns = [...thing.towns].filter(id => things.get(id).open === 0).length;
      pay(table, thing, false);
    }
    finish(table);
  }

  function finish(table) {
    const best = Math.max(...table.score), winners = table.score.flatMap((points, player) => (points === best ? [player] : []));
    const isTie = winners.some(player => !areTogether(table, player, winners[0]));
    table.over = { winner: isTie ? -1 : winners[0] };
    table.hand = [];
  }

  return {
    VARIANTS, TILES, STEPS, AROUND, newRound, allowedMoves, play, areTogether, sideOfPlayer, parse, asText, partsOf, sideOf, look, spotsOf, needsOf, turnsAt,
    preview, eachPlace, freeParts, ownersOf, pointsFor, placeKey, shuffle
  };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
