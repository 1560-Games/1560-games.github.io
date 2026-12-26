/*
  Banners and Borders, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It knows exactly how likely every fight is to succeed, and gives every region it could take a value: is a land nearly
  complete, does it break somebody's land, does it make its border shorter? It puts its new soldiers where they help the
  best attack, attacks as long as that pays, and then moves soldiers from quiet regions to the border.
  The best level also plays its best plans on for a round, with other dice.
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   mistake:  how far its judgement can be off. lazy: how often it stops attacking although it could go on
  //   scatter:  how often it puts its new soldiers anywhere. plans: how many plans the best level plays on
  const LEVELS = {
    easy:   { mistake: 9, lazy: .5, scatter: .85, plans: 0 },
    medium: { mistake: 3, lazy: .12, scatter: .25, plans: 0 },
    hard:   { mistake: 0, lazy: 0, scatter: 0, plans: 0 },
    expert: { mistake: 0, lazy: 0, scatter: 0, plans: 5 }
  };
  const SECONDS = 1.1;                                     // the longest time to play plans on
  const { VARIANTS, areTogether } = rules;

  /* ---------- How a fight ends ---------- */

  // For 1 to 3 dice against 1 or 2, with or without walls: the chances of [attacker loses 0, 1, 2]
  const throwsOf = n => { let list = [[]]; for (let i = 0; i < n; i++) list = list.flatMap(one => [1, 2, 3, 4, 5, 6].map(die => [...one, die])); return list.map(one => one.sort((a, b) => b - a)); };
  const chances = [0, 1].map(wall => [1, 2, 3].map(a => [1, 2].map(d => {
    const count = [0, 0, 0], defences = throwsOf(d);
    for (const attack of throwsOf(a)) for (const defence of defences) {
      let lost = 0;
      for (let i = 0; i < Math.min(a, d); i++) if (attack[i] <= defence[i] + (i ? 0 : wall)) lost++;
      count[lost]++;
    }
    return count.map(n => n / (6 ** (a + d)));
  })));

  // The chance to win with `a` soldiers that can fight against `d`, and how many are left then on average
  const results = new Map();
  function resultOf(a, d, wall = 0) {
    if (d <= 0) return { win: 1, left: a };
    if (a <= 0) return { win: 0, left: 0 };
    if (a > 60 || d > 60) { const part = Math.min(60 / a, 60 / d), small = resultOf(Math.round(a * part), Math.round(d * part), wall); return { win: small.win, left: small.left / part }; }
    const key = (a * 100 + d) * 2 + wall;
    if (results.has(key)) return results.get(key);
    const few = Math.min(2, d), pairs = Math.min(a, few), list = chances[wall][Math.min(3, a) - 1][few - 1];
    let win = 0, left = 0;
    for (let lost = 0; lost <= pairs; lost++) {
      const next = resultOf(a - lost, d - (pairs - lost), wall);
      win += list[lost] * next.win;
      left += list[lost] * next.win * next.left;
    }
    const result = { win, left: win ? left / win : 0 };
    results.set(key, result);
    return result;
  }
  const fightOf = (table, from, to, extra = 0) => resultOf(table.army[from] + extra - 1, table.army[to], table.walls.includes(to) ? 1 : 0);

  /* ---------- What a region is worth ---------- */

  const enemiesAt = (table, region, player) => rules.mapOf(table).regions[region].links.filter(next => !areTogether(table, player, table.owner[next]));
  // The strongest neighbour that could attack this region
  const threatTo = (table, region, player) => enemiesAt(table, region, player).reduce((sum, next) => (table.owner[next] < 0 ? sum : Math.max(sum, table.army[next] - 1)), 0);

  function worthOf(table, region, player) {
    const { regions, lands } = rules.mapOf(table), { owner, score, capitals, mode } = table, land = lands[regions[region].land], other = owner[region];
    const missing = land.regions.filter(one => !areTogether(table, player, owner[one])).length;
    let value = 3 + land.bonus * (missing === 1 ? 4.5 : 2.2 / missing);
    // Take away a land from somebody else
    if (other >= 0) {
      if (land.regions.every(one => owner[one] === other)) value += land.bonus * 3.2;
      value += score[other] / owner.length * 5;
      // Whoever has few regions left can be thrown out, and leaves drums behind
      if (score[other] <= 3) value += (4 - score[other]) * 3 + table.drums[other] * 1.5;
      if (capitals?.[other] === region) value += 14;
    }
    // The last regions before the goal
    const away = rules.goalOf(table) - score.reduce((sum, n, one) => sum + (areTogether(table, player, one) ? n : 0), 0);
    if (away <= 3) value += (4 - away) * 9;
    if (VARIANTS[mode].rounds - table.round < 1) value += 6;
    // A region between your own is easier to hold
    const links = regions[region].links;
    return value + links.filter(next => areTogether(table, player, owner[next])).length / links.length * 3;
  }

  // Every attack with a number, the best first. extra: soldiers that you can still put down
  function attacks(table, player, extra, { mistake = 0, random }) {
    const { regions } = rules.mapOf(table), list = [], worths = new Map();
    for (const from of rules.regionsOf(table, player)) {
      if (table.army[from] + extra < 2) continue;
      const enemies = regions[from].links.filter(to => !areTogether(table, player, table.owner[to]));
      for (const to of enemies) {
        if (!worths.has(to)) worths.set(to, worthOf(table, to, player));
        const { win, left } = fightOf(table, from, to, extra), lost = table.army[from] + extra - 1 - left * win;
        // Leaving a region nearly empty next to a strong neighbour is a risk
        const danger = (table.capitals?.[player] === from ? 3 : 1) * Math.max(0, threatTo(table, from, player) - (enemies.length > 1 ? 1 + left * .4 : 9)) * .16;
        list.push({ from, to, win, value: worths.get(to) * win - lost * .8 + Math.min(left, 6) * win * .35 - danger + (mistake ? (random() + random() - 1) * mistake : 0) });
      }
    }
    return list.sort((a, b) => b.value - a.value);
  }

  /* ---------- One move ---------- */

  // The region at the border that needs help the most
  function weakest(table, player, list) {
    let best = list[0], most = -Infinity;
    for (const region of list) {
      const threat = threatTo(table, region, player);
      if (!enemiesAt(table, region, player).length) continue;
      const { regions, lands } = rules.mapOf(table), land = lands[regions[region].land], isWhole = land.regions.every(one => table.owner[one] === player);
      const need = (threat - table.army[region]) * .5 + (isWhole ? land.bonus : 0) + (table.capitals?.[player] === region ? 9 : 0) - table.army[region] * .2;
      if (need > most) { most = need; best = region; }
    }
    return best;
  }

  function think(table, options) {
    const { lazy = 0, scatter = 0, random } = options, { turn: player, phase, army, left } = table, own = rules.regionsOf(table, player);
    if (phase === 'muster') {
      const drums = table.drums[player];
      if (drums >= 5 || (drums >= 3 && (drums === 4 ? .5 : .75) > random())) return 'call';
      if (random() < scatter) { const region = own[Math.floor(random() * own.length)]; return `add.${region}.1`; }
      const [best] = attacks(table, player, left, options), help = weakest(table, player, own);
      const isInDanger = threatTo(table, help, player) > army[help] - 1 && table.capitals?.[player] === help;
      const region = !best || best.value < 1.5 || isInDanger ? help : best.from;
      return `add.${region}.${left}`;
    }
    if (phase === 'advance') {
      const { from, to, least } = table.fallen, most = army[from] - 1, total = army[from];
      const before = threatTo(table, from, player), after = threatTo(table, to, player), isQuiet = !enemiesAt(table, from, player).length;
      if (least >= most) return 'go.' + most;
      if (isQuiet) return 'go.' + most;
      const next = attacks(table, player, 0, options)[0];
      if (!enemiesAt(table, to, player).length) return 'go.' + least;
      // Keep going with everything, unless the old region needs a guard
      const stay = next?.from === from ? Math.round(total * .5) : table.capitals?.[player] === from ? Math.min(most, before + 2) : Math.max(1, Math.round((total * before) / (before + after + 1) * .5));
      return 'go.' + Math.max(least, Math.min(most, total - stay));
    }
    if (random() >= lazy) {
      const [best] = attacks(table, player, 0, options);
      // After the first region of this turn, which brings a drum, only good attacks are worth it
      if (best && best.value > (table.won ? 1.2 : -.3) && best.win > (table.won ? .5 : .38)) return `storm.${best.from}.${best.to}`;
    }
    // March: the biggest group that has no enemy next to it goes to where it is needed
    let march = null;
    for (const from of own) {
      if (army[from] < 2 || enemiesAt(table, from, player).length) continue;
      if (march && army[from] <= army[march]) continue;
      if (rules.reachOf(table, from).some(to => enemiesAt(table, to, player).length)) march = from;
    }
    if (march !== null && random() >= lazy) {
      const to = weakest(table, player, rules.reachOf(table, march).filter(region => enemiesAt(table, region, player).length));
      return `march.${march}.${to}.${army[march] - 1}`;
    }
    return 'end';
  }

  /* ---------- Looking ahead ---------- */

  function judge(table, player) {
    if (table.over) return table.over.winner >= 0 && areTogether(table, player, table.over.winner) ? 200 : -100;
    const value = one => {
      if (!rules.isIn(table, one)) return -20;
      const soldiers = rules.regionsOf(table, one).reduce((sum, region) => sum + table.army[region], 0);
      return table.score[one] * 1.6 + rules.incomeOf(table, one) * 3.2 + soldiers * .55 + table.drums[one] * 1.6;
    };
    let own = 0, best = -Infinity, sum = 0, n = 0;
    for (let one = 0; one < table.players; one++) {
      if (areTogether(table, player, one)) own += value(one);
      else { best = Math.max(best, value(one)); sum += value(one); n++; }
    }
    return own - best * .5 - sum / n * .5;
  }

  const copy = table => ({ ...table, owner: [...table.owner], army: [...table.army], drums: [...table.drums], score: [...table.score], fallen: table.fallen && { ...table.fallen } });

  function ideasFor(table, options, plans) {
    const { turn: player, phase, left } = table, first = think(table, options), ideas = [first];
    const list = attacks(table, player, phase === 'muster' ? left : 0, options);
    if (phase === 'muster') {
      if (first === 'call') return ideas;
      ideas.push(...list.slice(0, 12).map(({ from }) => `add.${from}.${left}`), `add.${weakest(table, player, rules.regionsOf(table, player))}.${left}`);
    } else if (phase === 'main') {
      ideas.push(...list.slice(0, plans).filter(({ win }) => win > .3).map(({ from, to }) => `storm.${from}.${to}`), 'end');
    } else {
      const { from, least } = table.fallen, most = table.army[from] - 1;
      ideas.push('go.' + least, 'go.' + most, 'go.' + Math.ceil((least + most) / 2));
    }
    return [...new Set(ideas)].slice(0, plans + 1);
  }

  function choose(table, level, random) {
    const { plans, ...rest } = LEVELS[level], options = { ...rest, random };
    if (!plans) return think(table, options);
    const ideas = ideasFor(table, options, plans).map(move => ({ move, sum: 0 }));
    if (ideas.length < 2) return ideas[0].move;
    const stopAt = Date.now() + SECONDS * 1000, player = table.turn;
    let rounds = 0;
    while (rounds < 80 && (rounds < 4 || Date.now() < stopAt)) {
      for (const idea of ideas) {
        const next = copy(table);
        rules.play(next, idea.move, random);
        // On to the start of your own next turn
        let isAway = next.turn !== player, steps = 0;
        while (!next.over && steps++ < 200) {
          rules.play(next, think(next, options), random);
          if (next.turn !== player) isAway = true;
          else if (isAway) break;
        }
        idea.sum += judge(next, player);
      }
      rounds++;
    }
    return ideas.reduce((best, idea) => (idea.sum > best.sum ? idea : best)).move;
  }

  return { choose, judge, resultOf, fightOf };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
