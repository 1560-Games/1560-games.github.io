/*
  Banners and Borders, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the map and the rules, and those of all variants.

  The map has regions, and a few regions together are a land. A turn has two parts: first you put your new soldiers
  down ("muster"), then you attack as often as you like ("main"). A march ends the turn.
  A move is a short text. The numbers are regions and soldiers:
    call                trade your drums for extra soldiers
    add.12.3            put 3 new soldiers in region 12
    hit.12.13           attack region 13 from region 12, with one throw of the dice
    storm.12.13         the same, but go on until region 13 falls or nobody is left to attack with
    go.4                move 4 soldiers into the region that just fell
    march.12.20.5       move 5 soldiers through your own land, and end the turn
    end                 end the turn

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // share: the part of all regions that wins. rounds: the game ends after so many rounds
  const VARIANTS = {
    classic:  { share: .65, rounds: 40 },
    short:    { share: .8, rounds: 8 },
    newLand:  { share: .65, rounds: 40, random: true },
    capitals: { share: 1, rounds: 40, capitals: true },
    walls:    { share: .65, rounds: 40, walls: true },
    partners: { share: .7, rounds: 40, partners: true },
    conquest: { share: 1, rounds: 80 }
  };
  const LEAST = 3;                                         // new soldiers per turn, at least
  const MOST_DRUMS = 5;
  const DRUMS = [0, 0, 0, 5, 8, 12];                       // soldiers for so many drums

  /* ---------- The map ----------
     Every region belongs to a point on the map: it is everything that lies closer to that point than to any other. Such a
     drawing is called a Voronoi diagram. The sea and the land abroad are made of points too, but nobody can go there. */

  // The Low Countries around 1560: [name, land, x, y]. The places are roughly right, pushed apart a little.
  // Never change the order: saved games remember a region by its number.
  const TOWNS = [
    ['dunkirk', 0, 62, 254], ['ypres', 0, 92, 300], ['bruges', 0, 126, 246], ['ghent', 0, 168, 272], ['lille', 0, 118, 336],
    ['arras', 1, 84, 378], ['tournai', 1, 164, 330], ['valenciennes', 1, 136, 392], ['mons', 1, 196, 372],
    ['antwerp', 2, 216, 238], ['brussels', 2, 212, 302], ['leuven', 2, 260, 290], ['breda', 2, 254, 200], ['denBosch', 2, 306, 196],
    ['namur', 3, 262, 356], ['liege', 3, 330, 344], ['maastricht', 3, 330, 284], ['bastogne', 3, 306, 406], ['luxembourg', 3, 360, 424],
    ['middelburg', 4, 140, 198], ['dordrecht', 4, 214, 168], ['delft', 4, 202, 128], ['amsterdam', 4, 244, 100], ['alkmaar', 4, 230, 52],
    ['utrecht', 5, 272, 146], ['nijmegen', 5, 336, 150], ['zutphen', 5, 376, 116], ['roermond', 5, 360, 224],
    ['leeuwarden', 6, 318, 18], ['groningen', 6, 390, 14], ['zwolle', 6, 346, 74], ['coevorden', 6, 406, 64]
  ];
  // What you get every turn for having a whole land
  const BONUS = [3, 2, 5, 3, 3, 3, 2];
  const SEA = [[-10, 200], [30, 208], [70, 212], [96, 166], [134, 146], [154, 98], [180, 50], [176, 0], [100, 40], [40, 110], [228, 4], [272, 24], [284, 74], [272, -34], [330, -40], [400, -44], [0, 256]];
  const ABROAD = [[4, 300], [40, 330], [36, 400], [84, 440], [150, 452], [212, 432], [262, 420], [276, 476], [330, 490], [408, 500], [428, 420], [404, 372], [396, 322], [396, 272], [412, 214], [396, 170], [432, 130], [460, 80], [450, 20], [456, 200], [450, 300], [20, 470], [200, 500]];
  // Ships go here, over the water
  const FERRIES = [[23, 28]];

  // The same small random numbers for the same seed, for a new land
  const makeRandom = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed); mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix; return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32; };

  // The shape around every point: a list of { x, y, next }, where next is the point on the other side of the line that starts there
  function shapesOf(points, [left, top, right, bottom]) {
    return points.map(([px, py], me) => {
      let shape = [[left, top], [right, top], [right, bottom], [left, bottom]].map(([x, y]) => ({ x, y, next: -1 }));
      points.forEach(([ox, oy], other) => {
        if (other === me) return;
        // Cut off everything that is closer to the other point
        const mx = (px + ox) / 2, my = (py + oy) / 2, dx = ox - px, dy = oy - py, side = ({ x, y }) => (x - mx) * dx + (y - my) * dy, cut = [];
        shape.forEach((from, i) => {
          const to = shape[(i + 1) % shape.length], a = side(from), b = side(to);
          if (a <= 0) cut.push(from);
          if ((a < 0 && b > 0) || (a > 0 && b < 0)) {
            const part = a / (a - b);
            cut.push({ x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part, next: a < 0 ? other : from.next });
          }
        });
        shape = cut;
      });
      return shape;
    });
  }

  const SHORT = 9;                                         // regions that share less than this do not count as neighbours
  const maps = {};

  // regions: { name, land, x, y, links }   x and y: where the soldiers stand. links: the regions you can go to
  // lands:   { regions, bonus }
  // borders: { a, b, from, to }            a line between two points. A number above the regions is sea or abroad
  // seas:    how many points after the regions are sea, the others are abroad
  function mapOf({ map }) {
    if (maps[map]) return maps[map];
    const { points, land, bonus, names, seas, frame, ferries } = map ? inventMap(map) : {
      points: [...TOWNS.map(([, , x, y]) => [x, y]), ...SEA, ...ABROAD], land: TOWNS.map(town => town[1]), bonus: BONUS, names: TOWNS.map(town => town[0]), seas: SEA.length, frame: [14, -20, 436, 482], ferries: FERRIES
    };
    const shapes = shapesOf(points, [frame[0] - 600, frame[1] - 600, frame[2] + 600, frame[3] + 600]), count = land.length, borders = [];
    const regions = land.map((of, i) => {
      // The middle of the shape
      let area = 0, x = 0, y = 0;
      shapes[i].forEach((from, j) => { const to = shapes[i][(j + 1) % shapes[i].length], part = from.x * to.y - to.x * from.y; area += part; x += (from.x + to.x) * part; y += (from.y + to.y) * part; });
      return { name: names?.[i] ?? null, land: of, x: x / area / 3, y: y / area / 3, links: [] };
    });
    shapes.forEach((shape, a) => shape.forEach(({ x, y, next: b }, i) => {
      if (b < 0 || a > b || a >= count) return;
      const to = shape[(i + 1) % shape.length], long = Math.hypot(to.x - x, to.y - y);
      borders.push({ a, b, from: [x, y], to: [to.x, to.y] });
      // Where only the corners touch, you cannot pass
      if (b < count && long > SHORT) { regions[a].links.push(b); regions[b].links.push(a); }
    }));
    for (const [a, b] of ferries) { regions[a].links.push(b); regions[b].links.push(a); }
    const lands = bonus.map((n, i) => ({ bonus: n, regions: land.map((of, region) => (of === i ? region : -1)).filter(region => region >= 0) }));
    return (maps[map] = { regions, lands, borders, shapes, seas, ferries, frame });
  }

  // A new land from a seed: points spread evenly, the outer ones are sea, and a few lakes
  function inventMap(seed) {
    const random = makeRandom(seed), WIDE = 480, HIGH = 560, COLUMNS = 8, ROWS = 9;
    for (let tries = 0; ; tries++) {
      let points = [];
      for (let row = 0; row < ROWS; row++) for (let i = 0; i < COLUMNS; i++) points.push([(i + .25 + (row % 2) * .5 + (random() - .5) * .62) * WIDE / COLUMNS, (row + .5 + (random() - .5) * .62) * HIGH / ROWS]);
      const all = shapesOf(points, [0, 0, WIDE, HIGH]), isEdge = all.map(shape => shape.some(({ next }) => next < 0)), links = all.map(shape => shape.filter(({ x, y, next }, i) => { const to = shape[(i + 1) % shape.length]; return next >= 0 && Math.hypot(to.x - x, to.y - y) > SHORT; }).map(({ next }) => next));
      const isLand = isEdge.map(edge => !edge);   // sea all around
      // Take away regions by chance until 32 are left, as long as you can still walk everywhere
      const isWhole = () => { const start = isLand.indexOf(true), seen = new Set([start]); for (const one of seen) for (const next of links[one]) if (isLand[next]) seen.add(next); return seen.size === isLand.filter(Boolean).length; };
      for (let i = 0; i < 300 && (isLand.filter(Boolean).length > 32); i++) { const one = Math.floor(random() * points.length); if (!isLand[one]) continue; isLand[one] = false; if (!isWhole()) isLand[one] = true; }
      if (isLand.filter(Boolean).length !== 32 || !isWhole()) continue;
      const order = [...points.keys()].sort((a, b) => isLand[b] - isLand[a]), numberOf = new Map(order.map((old, i) => [old, i])), count = isLand.filter(Boolean).length;
      points = order.map(i => points[i]);
      const near = order.slice(0, count).map(old => links[old].map(next => numberOf.get(next)).filter(next => next < count));
      // Seven lands grow from regions far from each other, the smallest one first
      const land = Array(count).fill(-1), starts = [Math.floor(random() * count)];
      while (starts.length < 7) {
        const far = points.slice(0, count).map(([x, y]) => Math.min(...starts.map(start => Math.hypot(points[start][0] - x, points[start][1] - y))));
        starts.push(far.indexOf(Math.max(...far)));
      }
      starts.forEach((region, i) => { land[region] = i; });
      for (let left = count - 7; left > 0;) {
        const sizes = starts.map((_, i) => land.filter(of => of === i).length), options = [];
        near.forEach((list, region) => { if (land[region] < 0) for (const next of list) if (land[next] >= 0) options.push([region, land[next]]); });
        if (!options.length) break;
        const least = Math.min(...options.map(([, of]) => sizes[of])), good = options.filter(([, of]) => sizes[of] === least), [region, of] = good[Math.floor(random() * good.length)];
        land[region] = of;
        left--;
      }
      if (land.includes(-1)) continue;
      const bonus = starts.map((_, i) => {
        const inside = land.map((of, region) => (of === i ? region : -1)).filter(region => region >= 0), doors = inside.filter(region => near[region].some(next => land[next] !== i)).length;
        return Math.max(1, Math.round(inside.length * .35 + doors * .4));
      });
      // The picture shows the land, with a strip of sea around it
      const corners = order.slice(0, count).flatMap(old => all[old]), xs = corners.map(({ x }) => x), ys = corners.map(({ y }) => y), STRIP = 12;
      const frame = [Math.min(...xs) - STRIP, Math.min(...ys) - STRIP, Math.max(...xs) + STRIP, Math.max(...ys) + STRIP].map(Math.round);
      return { points, land, bonus, names: null, seas: points.length - count, frame, ferries: [] };
    }
  }

  function shuffle(list, random) {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }

  /* ---------- A round ----------
     A "round" of board-match.js is a whole game here. In the table:
     map:      0 for the Low Countries, or the seed of a new land
     owner:    whose every region is. -1: nobody's, with soldiers who only defend
     army:     how many soldiers stand there
     phase:    'muster', 'main', or 'advance' right after a victory
     left:     the soldiers you may still put down
     drums:    how many drums everybody has. You get one in a turn in which you took a region
     won:      did the player take a region in this turn?
     fallen:   { from, to, least } while you choose how many soldiers move in
     capitals: the capital of every player, or null. walls: the regions with walls
     last:     what just happened, for the screen. Not needed for the rules */

  function newRound({ mode, players, starter }, random) {
    const { random: isNew, capitals, walls } = VARIANTS[mode], map = isNew ? 1 + Math.floor(random() * 2 ** 31) : 0, { regions, lands } = mapOf({ map }), count = regions.length;
    // With two players a third part of the map belongs to nobody
    const parts = players === 2 ? 3 : players, owner = Array(count).fill(-1);
    // Deal again when somebody would start with a whole land
    do { shuffle([...owner.keys()], random).forEach((region, i) => { const player = (starter + i) % parts; owner[region] = player < players ? player : -1; }); }
    while (lands.some(({ regions: list }) => owner[list[0]] >= 0 && list.every(region => owner[region] === owner[list[0]])));
    const army = owner.map(player => (player < 0 ? 2 : 1));
    // Everybody has the same number of soldiers, by chance spread over the regions
    const each = Math.round(count / parts * 2.4);
    for (let player = 0; player < players; player++) {
      const own = regionsOf({ owner }, player);
      for (let left = each - own.length; left > 0; left--) { const few = own.filter(region => army[region] < 4); army[few[Math.floor(random() * few.length)]]++; }
    }
    const table = {
      mode, players, turn: starter, starter, round: 1, map, owner, army, phase: 'muster', left: 0, drums: Array(players).fill(0), won: false, fallen: null,
      capitals: null, walls: [], score: [], dice: null, last: null, over: null
    };
    if (capitals) {
      // Capitals as far from each other as possible, with walls and some extra soldiers
      table.capitals = [];
      for (let player = 0; player < players; player++) {
        const own = regionsOf(table, player), far = region => Math.min(999, ...table.capitals.map(other => Math.hypot(regions[region].x - regions[other].x, regions[region].y - regions[other].y)));
        const best = own.reduce((a, b) => (far(b) > far(a) ? b : a));
        table.capitals.push(best);
        army[best] += players === 2 ? 9 : 6;
      }
    }
    if (walls) table.walls = shuffle([...lands.keys()], random).map(land => lands[land].regions[Math.floor(random() * lands[land].regions.length)]);
    if (table.capitals) table.walls = [...table.capitals];
    countRegions(table);
    table.left = Math.min(LEAST, incomeOf(table, starter));   // whoever starts gets no more than the least
    return table;
  }

  const regionsOf = ({ owner }, player) => owner.reduce((list, one, region) => { if (one === player) list.push(region); return list; }, []);
  const areTogether = ({ mode }, one, other) => one === other || (Boolean(VARIANTS[mode].partners) && one >= 0 && other >= 0 && one % 2 === other % 2);
  const landsOf = (table, player) => mapOf(table).lands.filter(({ regions }) => regions.every(region => table.owner[region] === player));
  const isIn = (table, player) => table.score[player] > 0;

  // The new soldiers of a turn: one for every three regions, and the bonus of every whole land
  const incomeOf = (table, player) => Math.max(LEAST, Math.floor(regionsOf(table, player).length / 3)) + landsOf(table, player).reduce((sum, { bonus }) => sum + bonus, 0);
  const goalOf = table => Math.ceil(table.owner.length * VARIANTS[table.mode].share);

  function countRegions(table) { table.score = Array.from({ length: table.players }, (_, player) => regionsOf(table, player).length); }

  // The regions you can walk to through your own land (and that of your partner), without where you start
  function reachOf(table, from) {
    const { regions } = mapOf(table), player = table.owner[from], seen = new Set([from]);
    for (const region of seen) for (const next of regions[region].links) if (areTogether(table, player, table.owner[next])) seen.add(next);
    seen.delete(from);
    return [...seen].filter(region => table.owner[region] === player);
  }

  /* ---------- What you can do ---------- */

  function allowedMoves(table) {
    const { phase, turn: player, owner, army, left, drums, fallen } = table, { regions } = mapOf(table), own = regionsOf(table, player), moves = [];
    if (phase === 'muster') {
      if (drums[player] >= 3) moves.push('call');
      // One, five or all of them at once
      for (const region of own) for (const n of new Set([1, 5, left])) if (n <= left) moves.push(`add.${region}.${n}`);
      return moves;
    }
    if (phase === 'advance') {
      for (let n = fallen.least; n < army[fallen.from]; n++) moves.push('go.' + n);
      return moves;
    }
    for (const from of own) {
      if (army[from] < 2) continue;
      for (const to of regions[from].links) if (!areTogether(table, player, owner[to])) moves.push(`hit.${from}.${to}`, `storm.${from}.${to}`);
      for (const to of reachOf(table, from)) for (let n = 1; n < army[from]; n++) moves.push(`march.${from}.${to}.${n}`);
    }
    return [...moves, 'end'];
  }

  /* ---------- Doing it ---------- */

  const throwDice = (n, random) => Array.from({ length: n }, () => 1 + Math.floor(random() * 6)).sort((a, b) => b - a);

  // Up to three dice against up to two. The highest against the highest, and with equal dice the defender wins.
  // Behind walls the highest die of the defender counts one more.
  function fight(table, from, to, random) {
    const { army, walls } = table, attack = throwDice(Math.min(3, army[from] - 1), random), defence = throwDice(Math.min(2, army[to]), random);
    if (walls.includes(to)) defence[0]++;
    const lost = [0, 0];
    for (let i = 0; i < Math.min(attack.length, defence.length); i++) lost[attack[i] > defence[i] ? 1 : 0]++;
    army[from] -= lost[0]; army[to] -= lost[1];
    table.dice = { attack, defence };
    return { lost, dice: attack.length };
  }

  function finish(table, winner, reason) { table.over = { winner, reason }; }

  // Who has the most regions? With partners, the two together
  function leaderOf(table) {
    const points = table.score.map((n, player) => table.score.reduce((sum, more, other) => sum + (areTogether(table, player, other) ? more : 0), 0));
    const best = Math.max(...points), leader = points.indexOf(best);
    return points.some((n, player) => n === best && !areTogether(table, player, leader)) ? -1 : leader;
  }

  function conquer(table, from, to, least) {
    const { turn: player, owner, drums, capitals } = table, loser = owner[to];
    owner[to] = player;
    table.won = true;
    Object.assign(table.last, { fell: true, loser });
    countRegions(table);
    if (loser >= 0) {
      // Whoever loses the capital is out. The other regions then belong to nobody
      if (capitals?.[loser] === to) { regionsOf(table, loser).forEach(region => { owner[region] = -1; }); countRegions(table); }
      if (!isIn(table, loser)) { drums[player] = Math.min(MOST_DRUMS, drums[player] + drums[loser]); drums[loser] = 0; table.last.out = true; }
    }
    Object.assign(table, { phase: 'advance', fallen: { from, to, least: Math.min(least, table.army[from] - 1) } });
    if (table.score.every((n, other) => !n || areTogether(table, player, other)) && owner.every(one => one >= 0 || VARIANTS[table.mode].share < 1 || capitals)) return finish(table, player, 'alone');
    const together = table.score.reduce((sum, n, other) => sum + (areTogether(table, player, other) ? n : 0), 0);
    if (together >= goalOf(table)) finish(table, player, 'share');
  }

  function endTurn(table) {
    const { players, turn: player, drums } = table;
    if (table.won && drums[player] < MOST_DRUMS) drums[player]++;
    let next = player;
    do {
      next = (next + 1) % players;
      if (next === table.starter) table.round++;
    } while (!isIn(table, next));
    if (table.round > VARIANTS[table.mode].rounds) { table.round--; return finish(table, leaderOf(table), 'time'); }
    Object.assign(table, { turn: next, phase: 'muster', won: false, dice: null });
    // In the first round everybody gets the least, so that it matters less who starts
    table.left = table.round === 1 ? LEAST + (next === table.starter ? 0 : 1) : incomeOf(table, next);
  }

  function play(table, move, random) {
    const [what, ...rest] = move.split('.'), [one, two, three] = rest.map(Number), { turn: player, army } = table;
    table.last = { what, player, ...(rest.length > 0 && { one }), ...(rest.length > 1 && { two }) };
    if (what === 'call') {
      const n = table.drums[player];
      table.last.one = DRUMS[n];
      table.left += DRUMS[n];
      table.drums[player] = 0;
    } else if (what === 'add') {
      army[one] += two;
      table.left -= two;
      if (!table.left) table.phase = 'main';
    } else if (what === 'hit' || what === 'storm') {
      const lost = [0, 0];
      let thrown;
      do { thrown = fight(table, one, two, random); lost[0] += thrown.lost[0]; lost[1] += thrown.lost[1]; } while (what === 'storm' && army[one] > 1 && army[two] > 0);
      table.last.lost = lost;
      if (!army[two]) conquer(table, one, two, thrown.dice);
    } else if (what === 'go') {
      const { from, to } = table.fallen;
      army[from] -= one; army[to] += one;
      Object.assign(table.last, { from, to });
      Object.assign(table, { fallen: null, phase: 'main' });
    } else if (what === 'march') {
      army[one] -= three; army[two] += three;
      table.last.n = three;
      endTurn(table);
    } else if (what === 'end') endTurn(table);
  }

  return { newRound, allowedMoves, play, mapOf, regionsOf, landsOf, incomeOf, goalOf, reachOf, areTogether, isIn, VARIANTS, DRUMS, MOST_DRUMS, LEAST };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
