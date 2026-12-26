/*
  1560 Games Belfries and Bastions, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: how the computer players think. They follow the same rules as you and get no extra soldiers.
  Now and then a computer player looks at every road it could make, gives each one points, and does the best
  thing it sees. A weaker player looks less often and sees the points less clearly.
*/

// pace: seconds between two moves. blur: how far off the points can be. plans: does it think about helping
// its own towers, and about roads that are no longer useful?
const BRAINS = {
  sleepy: { pace: 6.5, blur: 45, plans: false },
  easy:   { pace: 4.5, blur: 35, plans: false },
  medium: { pace: 2.4, blur: 14, plans: true },
  hard:   { pace: 1, blur: 3, plans: true }
};

const WORTH = { belfry: 0, mill: 9, smithy: 6, bowmen: 3 };

function think(world, player) {
  const { towers } = world, { blur, plans } = BRAINS[world.players[player].brain];
  const roll = () => seededRandom(world.seed, 5000000 + world.step++);       // see arcade-game.js
  const under = towers.map((_, i) => world.roads.filter(({ from, to }) => to === i && towers[from].owner !== towers[i].owner).length);
  let best = null;

  towers.forEach((tower, from) => {
    if (tower.owner !== player) return;
    const own = roadsFrom(world, from), isFull = own.length >= roadsAllowed(world, tower);
    // A road that brings nothing after a while becomes less attractive, or two equal players would push for ever
    const now = own.map(({ to, age }) => ({ to, points: pointsOf(from, to) - Math.max(0, age - 20) })).sort((a, b) => a.points - b.points);
    const worst = now[0];
    // Soldiers for a tower that does not need them can better stay at home
    if (plans && worst && worst.points < -5) consider({ from, cut: worst.to, gain: 12 });
    for (let to = 0; to < towers.length; to++) {
      if (to === from || whyNoRoad(world, from, to)) continue;
      const points = pointsOf(from, to) + (roll() - .5) * 2 * blur;
      if (points < 8) continue;
      if (!isFull) consider({ from, to, gain: points + (own.length ? 0 : 8) });
      else if (plans && points > worst.points + 14) consider({ from, to, cut: worst.to, gain: points - worst.points });
    }
  });

  if (!best) return;
  if (best.cut !== undefined) cutRoad(world, best.from, best.cut);
  if (best.to !== undefined) makeRoad(world, best.from, best.to);

  function consider(move) { if (!best || move.gain > best.gain) best = move; }

  function pointsOf(from, to) {
    const a = towers[from], b = towers[to], far = between(a, b);
    const helpers = world.roads.filter(road => road.to === to && road.from !== from && towers[road.from].owner === player).length;
    if (b.owner !== player) {
      let points = 48 - 36 * b.count / (b.count + 18) - far * .45 + WORTH[b.kind] + helpers * 9;
      if (b.owner !== NOBODY) points += 6;
      if (findRoad(world, to, from)) points += 18;            // hold off who comes at us
      return points;
    }
    if (!plans || leadsTo(to, from)) return -20;
    const attacks = roadsFrom(world, to).filter(road => towers[road.to].owner !== player).length;
    const isFull = b.count >= KINDS[b.kind].most;
    return 4 + under[to] * 16 + attacks * 9 - b.count * (isFull && attacks ? 0 : .35) - far * .3 - under[from] * 15;
  }

  // Can soldiers from tower a already get to tower b over our own roads? Then a road back makes no sense.
  function leadsTo(a, b, seen = new Set()) {
    if (a === b) return true;
    if (seen.has(a)) return false;
    seen.add(a);
    return roadsFrom(world, a).some(({ to }) => towers[to].owner === player && leadsTo(to, b, seen));
  }
}
