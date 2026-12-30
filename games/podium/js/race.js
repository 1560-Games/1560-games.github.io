/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  race.js: one race, in small steps of time. Nothing here touches the page.
  A race is plain numbers and lists, so it can be saved at any moment:
    track       the seed of the circuit, see trackOf()
    laps        how long the race is
    cars        see makeCar()
    rain        how hard it rains in each lap, from 0 to 1; wet is how wet the track then is
    now         seconds since the start
    lap         the lap of the leader, from 0
    safety      until which lap of the leader the safety car drives, or 0
    isCalm      no crashes, mistakes or hot engines, for the lesson
    seed, dice  for chance(): the same seed and the same choices give the same race
  A car goes forward by a part of a lap in each step: the length of the step divided by its lap time at that
  moment. All times are in seconds, and a lower lap time is a faster car.
*/

const TICK = .25;                    // seconds of racing in one step
const POINTS_FOR = [30, 25, 21, 18, 16, 14, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1];

/* pace: seconds per lap compared to hard tyres. wear: how much of the tyre one lap takes, 1 is a worn tyre */
const TYRES = {
  soft:   { pace: -1.05, wear: .1 },
  medium: { pace: -.5, wear: .067 },
  hard:   { pace: 0, wear: .046 },
  rain:   { pace: 0, wear: .03 }
};
const DRY_TYRES = ['soft', 'medium', 'hard'];

/* How hard a driver goes. pace: seconds per lap, wear and risk: times the normal one */
const TEMPOS = {
  save:   { pace: .65, wear: .65, risk: .4 },
  normal: { pace: 0, wear: 1, risk: 1 },
  push:   { pace: -.8, wear: 1.4, risk: 2 }
};

const WORN = .72;                    // from here on a tyre gets slower very quickly
const GAP = .45;                     // seconds between two cars that follow each other

const chance = race => seededRandom(race.seed, ++race.dice);
const spread = race => chance(race) + chance(race) - 1;           // from -1 to 1, mostly around 0

/* ---------- Lap times ---------- */

// What worn tyres cost, in seconds per lap
const wearCost = wear => 2.1 * wear + (wear > WORN ? 26 * (wear - WORN) : 0);

// What a tyre costs on a dry (0) to very wet (1) track
function wetCost(tyre, wet, rainSkill) {
  const skill = 1.2 - rainSkill / 250;
  return tyre === 'rain' ? 5 * (1 - wet) ** 1.3 + (1 + 2.5 * wet) * wet * skill : wet > 0 ? 20 * wet ** 1.25 * skill : 0;
}
// Rain tyres need water to stay cool
const wearOf = (tyre, wet) => TYRES[tyre].wear * (tyre === 'rain' ? 1 + 3 * (1 - wet) ** 2 : 1 - .3 * wet);

// Seconds per lap for a wing that does not suit the track. Smaller than the best one is less bad than larger
const wingCost = (track, wing) => .14 * (wing - track.wing) ** 2;
const topSpeedOf = (track, wing) => track.topSpeed * (1 + (3 - wing) * .011);

// The time of a car on this track without tyres, weather or chance
function pureTime(track, { parts, driver, wing }) {
  const { engine, aero, grip } = track.weights, car = parts.engine * engine + parts.aero * aero + parts.grip * grip;
  return track.lapTime * (1 - (car - 50) * .00042 - (driver.speed - 50) * .00020) + wingCost(track, wing);
}

const tyreCare = ({ parts, driver }) => 1.2 - driver.care * .0025 - parts.grip * .0015;

/* ---------- The start ---------- */

// Showers: in which laps it rains, and how hard. `showers` asks for certain rain
function makeRain(race, laps, rainChance, showers) {
  const rain = Array(laps + 1).fill(0), count = showers ? 1 + Math.floor(chance(race) * 2) : chance(race) < rainChance ? 1 : 0;
  for (let i = 0; i < count; i++) {
    const from = Math.floor(chance(race) * laps * .85 - laps * .1), long = Math.round(laps * (.15 + chance(race) * .35)), hard = .45 + chance(race) * .55;
    for (let lap = Math.max(0, from); lap <= Math.min(laps, from + long); lap++) rain[lap] = Math.max(rain[lap], hard);
  }
  const wet = [rain[0]];
  for (let lap = 1; lap <= laps; lap++) wet.push(rain[lap] ? Math.min(rain[lap], wet[lap - 1] + .4) : Math.max(0, wet[lap - 1] - .14));
  return { rain, wet };
}

// entry: { team, driver, parts, wing, isMine }. parts and driver hold numbers from 0 to 100
function makeCar(race, entry, id) {
  return {
    id, ...entry,
    time: pureTime(trackOf(race.track), entry),
    lap: -1, at: 0,                  // laps done, and which part of this lap. -1 is before the start line
    tyre: 'medium', wear: 0, used: [], tempo: 'normal',
    box: null,                       // the tyre for the next stop, if one was asked for
    pit: 0,                          // seconds that the stop still takes
    stops: 0, luck: 0, lost: 0, lapStart: 0, best: null, finished: null, out: null,
    hot: 0,                          // laps until an overheated engine is cool, or breaks
    passing: null,                   // the car it is overtaking right now
    taste: { pace: DRY_TYRES.map(() => spread(race) * .16), wear: 1 + spread(race) * .07 }    // how this team thinks about tyres, for the computer
  };
}

function makeRace({ seed, track, laps, entries, showers = false, twoTyres = true, rainChance }) {
  const race = { seed, dice: 0, track, laps, now: 0, lap: 0, safety: 0, twoTyres, cars: [], wasWet: false, bestLap: null };
  const circuit = trackOf(track);
  Object.assign(race, makeRain(race, laps, rainChance ?? circuit.rainChance, showers));
  race.doubt = { shift: Math.round(spread(race) * 5), phantom: chance(race) < .25 ? Math.floor(chance(race) * laps) : null };   // see forecast()
  race.cars = entries.map((entry, id) => makeCar(race, entry, id));
  // Qualifying: one fast lap each. Luck counts for a few places
  for (const car of race.cars) car.qualified = car.time + TYRES.soft.pace + wetCost(race.wet[0] > .3 ? 'rain' : 'soft', race.wet[0], car.driver.rain) + spread(race) * .55;
  race.order = race.cars.toSorted((a, b) => a.qualified - b.qualified).map(({ id }) => id);
  race.order.forEach((id, place) => { race.cars[id].grid = place + 1; race.cars[id].at = 1 - (place * .38 + .4) / circuit.lapTime; });
  return race;
}

// Off they go. By now every car needs a tyre: the player picked some, the computer does the others
function startRace(race) {
  for (const car of race.cars) {
    if (!car.isMine) car.tyre = adviseStart(race, car);
    car.used = [car.tyre];
    car.lost = Math.max(0, .35 + spread(race) * .4 - car.driver.fight * .003);          // a slow start
  }
}

/* ---------- The race ---------- */

const doneBy = car => car.lap + car.at;
const isRacing = car => !car.out && car.finished === null;
const carsInOrder = race => race.order.map(id => race.cars[id]);

function sortCars(race) {
  const rank = car => (car.finished !== null ? 1e6 - car.finished : car.out ? doneBy(car) - 1e6 : doneBy(car));
  const worth = race.cars.map(rank);
  race.order.sort((a, b) => worth[b] - worth[a]);
}

// The lap time that this car drives right now
function lapTimeNow(race, car) {
  const wet = race.wet[Math.min(race.laps, race.lap)];
  return car.time + TYRES[car.tyre].pace + wearCost(car.wear) + wetCost(car.tyre, wet, car.driver.rain) + TEMPOS[car.tempo].pace + (car.hot ? .5 : 0) + car.luck;
}

function tick(race) {
  const events = [], track = trackOf(race.track), cars = carsInOrder(race).filter(isRacing), isSlow = race.lap < race.safety;
  race.now += TICK;
  let front = null;                                                  // the car just ahead, unless it is in the pits
  for (const car of cars) {
    if (car.pit > 0) { stand(race, car, events); continue; }
    if (car.lost > 0) { car.lost -= TICK; if (car.lost > 0) { front = car; continue; } }
    let time = lapTimeNow(race, car);
    const gap = front ? (doneBy(front) - doneBy(car)) * time : 99;
    if (isSlow) time = track.lapTime * (front && gap > .9 ? 1.12 : 1.5);                // the field bunches up behind the safety car
    if (car.passing !== null && car.passing !== front?.id) car.passing = null;           // that one is gone
    if (front && car.passing === front.id) time *= .985;
    const before = car.at;
    let after = before + TICK / time;
    // Behind another car you cannot go faster than that car. In the first corners it is every man for himself
    const isFree = car.lap < 0 || (car.lap === 0 && car.at < .12) || (front && car.passing === front.id);
    if (front && !isFree) after = Math.max(before + TICK / time * .3, Math.min(after, doneBy(front) - GAP / time - car.lap));
    car.at = after;
    if (front && car.passing === front.id && doneBy(car) > doneBy(front)) {
      events.push({ type: 'pass', car: car.id, other: front.id });
      car.passing = null;
      car.at += .25 / time;
      front.passing = null;
    }
    if (front && !isFree && !isSlow && gap < 1.1) {
      const zone = track.zones.find(({ at }) => before < at && after >= at);
      if (zone) tryToPass(race, track, car, front, zone, events);
    }
    wearDown(race, track, car, TICK / time, gap);
    if (car.at >= 1) crossLine(race, track, car, events);
    if (car.pit === 0 && isRacing(car)) front = car;
  }
  sortCars(race);
  const leader = race.cars[race.order[0]], lap = Math.max(0, leader.finished !== null ? race.laps : leader.lap);
  if (lap > race.lap) {
    race.lap = lap;
    if (race.wet[lap] > .3) race.wasWet = true;
    if (race.safety === lap) { race.safety = 0; events.push({ type: 'green' }); }
    if (race.rain[lap] && !race.rain[lap - 1]) events.push({ type: 'rain' });
    if (!race.rain[lap] && race.rain[lap - 1]) events.push({ type: 'dry' });
    if (lap === race.laps - 1) events.push({ type: 'lastLap' });
  }
  if (!race.cars.some(isRacing)) { classify(race); events.push({ type: 'flag' }); }
  return events;
}

function wearDown(race, track, car, laps, gap) {
  const wet = race.wet[Math.min(race.laps, race.lap)], isSlow = race.lap < race.safety;
  car.wear += laps * wearOf(car.tyre, wet) * track.stress * tyreCare(car) * TEMPOS[car.tempo].wear * (gap < 1 ? 1.08 : 1) * (isSlow ? .35 : 1);
}

// Overtaking takes a faster car, a fast top speed and a driver with courage
function tryToPass(race, track, car, front, zone, events) {
  const faster = lapTimeNow(race, front) - lapTimeNow(race, car);
  const speed = (topSpeedOf(track, car.wing) - topSpeedOf(track, front.wing)) * .055 + (car.parts.engine - front.parts.engine) * .003;
  const odds = zone.ease * (.1 + faster * .42 + speed + (car.driver.fight - front.driver.fight) * .0035);
  // Two cars of the same team do not fight: the faster one may go past
  if (car.team === front.team ? faster > .15 : chance(race) < Math.min(.93, odds)) { car.passing = front.id; return; }
  if (!race.isCalm && chance(race) < .0025) { retire(race, car, 'crash', events); if (chance(race) < .4) retire(race, front, 'crash', events); }
}

function retire(race, car, reason, events) {
  if (!isRacing(car)) return;
  car.out = reason;
  events.push({ type: reason, car: car.id });
  if (reason === 'crash' && !race.safety && race.lap < race.laps - 3 && chance(race) < .35) {
    race.safety = race.lap + 3;
    events.push({ type: 'safety' });
  }
}

function crossLine(race, track, car, events) {
  car.at -= 1;
  car.lap++;
  if (car.lap > 0) {
    const time = race.now - car.lapStart;
    if (!car.best || time < car.best) car.best = time;
    if (car.lap > 1 && (!race.bestLap || time < race.bestLap.time)) race.bestLap = { time, car: car.id };
  }
  car.lapStart = race.now;
  const leader = race.cars[race.order[0]];
  if (car.lap >= race.laps || leader.finished !== null) {
    car.finished = race.now - car.at * car.time;
    if (!race.cars.some(other => other !== car && other.finished !== null)) events.push({ type: 'winner', car: car.id });
    return;
  }
  if (car.lap === 0) return;
  badLuck(race, car, events);
  if (!isRacing(car)) return;
  if (!car.isMine) think(race, car);
  if (car.box) {
    car.pit = stopTime(race, track, car);
    events.push({ type: 'pit', car: car.id });
  }
}

const crewTime = crew => 3.4 - crew * .014;                          // seconds that the car stands still

function stopTime(race, track, car) {
  const slip = chance(race) < .07 - car.parts.crew * .0005 ? 2 + chance(race) * 4 : 0;       // a wheel that does not want to
  const mate = race.cars.find(other => other !== car && other.team === car.team && other.pit > track.pitTime * .6);
  return track.pitTime + crewTime(car.parts.crew) + Math.abs(spread(race)) * .5 + slip + (mate ? 3 : 0);
}

function stand(race, car, events) {
  car.pit = Math.max(0, car.pit - TICK);
  if (car.pit) return;
  car.tyre = car.box;
  car.box = null;
  car.wear = 0;
  car.stops++;
  car.used.push(car.tyre);
  events.push({ type: 'out', car: car.id });
}

// Once per lap: small mistakes, crashes and engines that give up
function badLuck(race, car, events) {
  const { risk } = TEMPOS[car.tempo], wet = race.wet[race.lap], isSlow = race.lap < race.safety, long = 24 / race.laps;
  car.luck = spread(race) * .45;
  if (isSlow || race.isCalm) return;
  const slippery = 1 + (car.tyre === 'rain' ? 1.5 : 9) * wet * (1.3 - car.driver.rain / 125) + (car.wear > 1 ? 4 : 0);
  if (chance(race) < .0009 * risk * slippery * long) return retire(race, car, 'crash', events);
  if (chance(race) < .012 * risk * slippery) { car.luck += 1.5 + chance(race) * 2.5; events.push({ type: 'mistake', car: car.id }); }
  if (car.hot) {
    // Driving calmly cools the engine. Going on as before may break it
    if (car.tempo === 'save') { if (--car.hot === 0) events.push({ type: 'cool', car: car.id }); }
    else if (chance(race) < (car.tempo === 'push' ? .4 : .22)) return retire(race, car, 'broken', events);
  } else if (chance(race) < (.0115 - car.parts.sturdy * .00009) * long * (car.tempo === 'push' ? 1.8 : 1)) {
    if (chance(race) < .25) return retire(race, car, 'broken', events);
    car.hot = 3;
    events.push({ type: 'hot', car: car.id });
  }
}

/* ---------- The result ---------- */

// Whoever drove a dry race on one kind of tyre gets half a minute extra
const isPunished = (race, car) => race.twoTyres && !race.wasWet && car.finished !== null && new Set(car.used).size < 2;
const PENALTY = 30;

function classify(race) {
  const behind = car => (car.out ? 1e7 - doneBy(car) * 1e3 : (race.laps - car.lap) * 1e4 + car.finished + (isPunished(race, car) ? PENALTY : 0));
  race.order.sort((a, b) => behind(race.cars[a]) - behind(race.cars[b]));
  race.order.forEach((id, place) => { const car = race.cars[id]; car.place = place + 1; car.points = car.out ? 0 : POINTS_FOR[place]; });
  race.isOver = true;
}

const placeOf = (race, car) => race.order.indexOf(car.id) + 1;

// Seconds behind the car ahead, or behind the winner after the race. null for a car that is out
function gapAhead(race, car) {
  const place = race.order.indexOf(car.id), ahead = race.cars[race.order[place - 1]];
  if (!ahead || car.out) return null;
  if (car.finished !== null && ahead.finished !== null) return Math.max(0, car.finished - ahead.finished);
  return Math.max(0, (doneBy(ahead) - doneBy(car)) * car.time + (car.pit || 0) - (ahead.pit || 0));
}
