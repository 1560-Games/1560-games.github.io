/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  strategy.js: which tyres, and when to stop. The computer teams use this, and so does the owl on the pit wall
  that gives the player advice.
  bestPlan() works from the last lap back to now. For every lap it knows the best that can still be done from
  there on, so for the lap before it only has to try the next stint: which tyre, and for how many laps.
*/

/* What the teams know about the rain in a lap that is still to come. Three laps ahead the radar is right. Further
   away a shower can come earlier or later, or not at all. Gives { rain, chance }, both from 0 to 1. */
function forecast(race, lap) {
  const ahead = lap - race.lap, { shift, phantom } = race.doubt;
  if (ahead <= 3) return { rain: race.rain[lap] ?? 0, chance: race.rain[lap] ? 1 : 0 };
  const seen = race.rain[Math.min(race.laps, Math.max(race.lap, lap + Math.round(shift * Math.min(1, (ahead - 3) / 6))))];
  if (seen) return { rain: seen, chance: ahead <= 7 ? .8 : .6 };
  return phantom !== null && lap >= phantom && lap < phantom + 5 ? { rain: .5, chance: .4 } : { rain: 0, chance: ahead > 8 ? .1 : 0 };
}

// How wet the track will be in each lap, as far as the teams can tell
function expectedWet(race) {
  const wet = Array(race.laps + 1).fill(0);
  wet[race.lap] = race.wet[race.lap];
  for (let lap = race.lap + 1; lap <= race.laps; lap++) {
    const { rain, chance: odds } = forecast(race, lap);
    wet[lap] = rain && odds > .5 ? Math.min(rain * odds, wet[lap - 1] + .4) : Math.max(0, wet[lap - 1] - .14);
  }
  return wet;
}

const KINDS = ['soft', 'medium', 'hard', 'rain'];

/* The fastest way to the finish for a car, from the lap it is in. Gives { time, stints: [{ tyre, laps }] }.
   The first stint goes on with the tyres that are on the car, unless isNew: then every tyre is possible. */
function bestPlan(race, car, isNew = false) {
  const track = trackOf(race.track), wet = expectedWet(race), from = Math.max(0, car.lap), laps = race.laps, tyres = tyreCare(car) * track.stress;
  const care = car.isMine ? { pace: [0, 0, 0], wear: 1 } : car.taste;
  // Under the safety car the others drive slowly, so a stop costs less
  const stop = track.pitTime + crewTime(car.parts.crew) + .8, isCheap = race.lap < race.safety - 1;
  const mustChange = race.twoTyres && !race.wasWet && !wet.some(value => value > .3);
  const lapCost = (kind, lap, wear) => TYRES[KINDS[kind]].pace + (care.pace[kind] ?? 0) + wearCost(wear) + wetCost(KINDS[kind], wet[lap], car.driver.rain);
  // best[used][lap]: the least time from that lap to the end, when those tyres were used before.
  // Each kind of tyre is one bit of `used`
  const masks = mustChange ? 8 : 1, best = Array.from({ length: masks }, () => Array(laps + 1)), pick = best.map(() => Array(laps + 1));
  const countBits = value => (value & 1) + (value >> 1 & 1) + (value >> 2 & 1), after = (used, kind) => (mustChange && kind < 3 ? used | 1 << kind : used);
  const tryStint = (kind, lap, used, wear, offer) => {
    let time = 0;
    for (let end = lap + 1; end <= laps; end++) {
      time += lapCost(kind, end - 1, wear);
      wear += wearOf(KINDS[kind], wet[end - 1]) * tyres * care.wear;
      if (wear > 1.15 && end < laps) return;
      offer(time + best[used][end] + (end < laps ? stop : 0), end);
    }
  };
  for (let used = 0; used < masks; used++) best[used][laps] = mustChange && countBits(used) < 2 ? PENALTY : 0;
  for (let lap = laps - 1; lap > from; lap--) {
    for (let used = 0; used < masks; used++) {
      best[used][lap] = Infinity;
      for (let kind = 0; kind < 4; kind++) tryStint(kind, lap, after(used, kind), 0, (time, end) => { if (time < best[used][lap]) { best[used][lap] = time; pick[used][lap] = { kind, end }; } });
    }
  }
  let first = { time: Infinity };
  const offerFirst = (kind, used, wear, extra) => tryStint(kind, from, used, wear, (time, end) => { if (time + extra < first.time) first = { time: time + extra, kind, end, used, isNow: extra > 0 }; });
  const before = mustChange ? car.used.reduce((all, tyre) => after(all, KINDS.indexOf(tyre)), 0) : 0;
  if (isNew) for (let kind = 0; kind < 4; kind++) offerFirst(kind, after(0, kind), 0, 0);
  else {
    offerFirst(KINDS.indexOf(car.tyre), before, car.wear, 0);
    // Or straight into the pits
    if (from > 0) for (let kind = 0; kind < 4; kind++) offerFirst(kind, after(before, kind), 0, stop * (isCheap ? .55 : 1) + .001);
  }
  const stints = [];
  let { kind, end, used } = first, lap = from;
  for (;;) {
    stints.push({ tyre: KINDS[kind], laps: end - lap });
    if (end >= laps) break;
    lap = end;
    ({ kind, end } = pick[used][lap]);
    used = after(used, kind);
  }
  return { time: first.time, stints, isNow: Boolean(first.isNow) };
}

// The tyre to start with. Not every team dares the same, see `taste` in race.js
const adviseStart = (race, car) => bestPlan(race, car, true).stints[0].tyre;

/* What a team should do now: { tyre, lap }. lap is the number of laps until the stop, 0 is now and null is never. */
function adviseStop(race, car) {
  const { stints, isNow } = bestPlan(race, car);
  if (isNow) return { tyre: stints[0].tyre, lap: 0 };
  return stints.length > 1 ? { tyre: stints[1].tyre, lap: stints[0].laps } : { tyre: null, lap: null };
}

// A computer team at the start of a new lap
function think(race, car) {
  const { tyre, lap } = adviseStop(race, car);
  if (lap === 0) { car.box = tyre; car.tempo = 'normal'; return; }
  const gap = gapAhead(race, car), left = race.laps - car.lap, target = lap ?? left;
  const wearAtEnd = car.wear + target * wearOf(car.tyre, race.wet[race.lap]) * trackOf(race.track).stress * tyreCare(car);
  if (car.hot) car.tempo = 'save';
  else if (wearAtEnd > .98) car.tempo = 'save';
  else car.tempo = (target <= 2 && car.wear < .8) || (wearAtEnd < .6 && gap !== null && gap < 2) ? 'push' : 'normal';
}
