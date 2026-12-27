/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tracks.js: makes the circuits. No track is drawn by hand, and none is a real one.
  A track starts as a few corners around the middle. Between two corners comes a building block: a straight, a kink,
  a chicane, a sweep or a hairpin. Then every corner gets its own roundness, from tight to wide.
  After that we let a car drive one lap. That tells how fast each part is, where overtaking is possible, and
  what the track asks of a car. So what you see on the map is what counts in the race.
  Changing something here changes the tracks of the Daily race and of seasons that players have saved.
*/

const PLACES = ['Uilenbos', 'Spiegelmeer', 'Monte Corvo', 'Silverbrook', 'Sankt Veltin', 'Port Ardent', 'Kaldvik', 'Serra Ventosa', 'Hoshigawa', 'Dunmarrow',
  'Col du Renard', 'Grauwacht', 'Punta Celeste', 'Redwater Flats', 'Hollewinde', 'Vallombrée', 'Ostrava Nova', 'Lake Tamarra', 'Zilverduin', 'Bruckenau Forst',
  'Isla Perdida', 'Fjellheim', 'Cap Mirador', 'Torre Amara', 'Windhoek Vlakte', 'Kirschental', 'Maravento', 'Oakhollow', 'Roche-Bleue', 'Noorderkaap', 'Sable d’Or', 'Pinar Alto'];

const POINTS = 360;                 // a lap is this many small pieces, all equally long
const FASTEST = 90;                 // metres per second, about 325 km/h
const GRIP = 27, BRAKES = 34;       // metres per second, every second

const between = (random, low, high) => low + random() * (high - low);

/* The blocks between two corners. Each gives extra corners as [how far along, how far to the inside], both as a
   part of the distance between the two, with a roundness from 0 (tight) to 1 (wide). */
const BLOCKS = {
  straight: () => [],
  kink: random => [[between(random, .35, .65), between(random, -.1, .1), 1]],
  esses: random => { const way = random() < .5 ? 1 : -1; return [[.2, .11 * way, .5], [.4, -.09 * way, .5], [.6, .1 * way, .5], [.8, -.07 * way, .5]]; },
  sweep: random => [[.3, between(random, .08, .16), 1], [.7, between(random, .08, .16), 1]],
  chicane: random => { const way = random() < .5 ? 1 : -1, at = between(random, .35, .55); return [[at, .1 * way, .15], [at + .14, -.08 * way, .15]]; },
  hairpin: random => { const deep = between(random, .4, .62), at = between(random, .32, .4); return [[at, 0, .35], [at + .06, deep, 0], [at + .22, deep, 0], [at + .28, 0, .35]]; }
};
const BLOCK_CHOICE = ['straight', 'straight', 'straight', 'kink', 'sweep', 'esses', 'esses', 'chicane', 'chicane', 'hairpin', 'hairpin', 'hairpin'];

function drawCorners(random) {
  const count = 5 + Math.floor(random() * 5), turn = between(random, 0, 6.28), flat = between(random, .6, .85);
  const ring = Array.from({ length: count }, (_, i) => {
    const angle = turn + (i + between(random, -.25, .25)) / count * 2 * Math.PI, far = between(random, .6, 1);
    return [Math.cos(angle) * far, Math.sin(angle) * far * flat, random() ** 2];
  });
  const corners = [];
  ring.forEach((from, i) => {
    const to = ring[(i + 1) % count], along = [to[0] - from[0], to[1] - from[1]], long = Math.hypot(...along);
    corners.push(from);
    const block = long < .55 ? 'straight' : BLOCK_CHOICE[Math.floor(random() * BLOCK_CHOICE.length)];
    // The inside is on the left of the way we go
    for (const [far, inside, round] of BLOCKS[block](random)) corners.push([from[0] + along[0] * far - along[1] * inside, from[1] + along[1] * far + along[0] * inside, round]);
  });
  return corners;
}

// Rounds off the corners, and gives a closed line of POINTS points at equal distances
function roundOff(corners) {
  const line = [], count = corners.length;
  corners.forEach((corner, i) => {
    const before = corners[(i + count - 1) % count], after = corners[(i + 1) % count];
    const reach = side => { const long = Math.hypot(side[0] - corner[0], side[1] - corner[1]); return [long, Math.min(long * .48, .04 + corner[2] * .3)]; };
    const [inLong, inCut] = reach(before), [outLong, outCut] = reach(after), cut = Math.min(inCut, outCut);
    const start = [0, 1].map(k => corner[k] + (before[k] - corner[k]) * cut / inLong), end = [0, 1].map(k => corner[k] + (after[k] - corner[k]) * cut / outLong);
    for (let step = 0; step <= 16; step++) {
      const s = step / 16;
      line.push([0, 1].map(k => (1 - s) ** 2 * start[k] + 2 * s * (1 - s) * corner[k] + s * s * end[k]));
    }
  });
  const far = [0];
  line.forEach((point, i) => { const next = line[(i + 1) % line.length]; far.push(far[i] + Math.hypot(next[0] - point[0], next[1] - point[1])); });
  const long = far.at(-1), points = [];
  for (let i = 0, at = 0; i < POINTS; i++) {
    const goal = long * i / POINTS;
    while (far[at + 1] < goal) at++;
    const part = (goal - far[at]) / (far[at + 1] - far[at] || 1), next = line[(at + 1) % line.length];
    points.push([0, 1].map(k => line[at][k] + (next[k] - line[at][k]) * part));
  }
  return { points, long };
}

// No part of the track may come too close to another part, or you cannot see where the cars are
function isClear(points, long) {
  const near = Math.ceil(.13 / long * POINTS);
  for (let i = 0; i < POINTS; i += 3) {
    for (let j = i + near; j < POINTS && j - i <= POINTS - near; j += 3) {
      if (Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]) < .075) return false;
    }
  }
  return true;
}

// Drives one lap. Gives the speed at each point, and how round the track is there
function driveLap(points, step) {
  const at = i => points[(i + POINTS) % POINTS];
  const bend = points.map((_, i) => {
    const [a, b, c] = [at(i - 3), at(i), at(i + 3)], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
    return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) / (3 * step);
  });
  const speed = bend.map(value => Math.min(FASTEST, Math.max(17, Math.sqrt(GRIP / Math.max(value, 1e-6)))));
  // Twice around: speeding up out of a corner, and braking for the next one
  for (let i = 0; i < POINTS * 2; i++) {
    const here = i % POINTS, before = speed[(here + POINTS - 1) % POINTS];
    speed[here] = Math.min(speed[here], Math.sqrt(before ** 2 + 2 * step * 15 * (1.05 - before / FASTEST)));
  }
  for (let i = POINTS * 2; i > 0; i--) speed[i % POINTS] = Math.min(speed[i % POINTS], Math.sqrt(speed[(i + 1) % POINTS] ** 2 + 2 * step * BRAKES));
  return { speed, bend };
}

// Where a car brakes hard after a long run. ease: how easy overtaking is there, from 0 to 1
function findZones(speed, step) {
  const zones = [];
  for (let i = 0; i < POINTS; i++) {
    const at = k => speed[(i + k + POINTS * 2) % POINTS];
    if (!(at(0) >= at(-1) && at(0) > at(1) && at(0) > 62)) continue;
    let slow = at(0), run = 0;
    for (let k = 1; k < POINTS / 3 && at(k) <= slow; k++) slow = at(k);
    while (run < POINTS / 2 && at(-run) > 48) run++;
    const ease = Math.min(1, (at(0) - slow) / 60) * Math.min(1, run * step / 900);
    if (ease > .35) zones.push({ point: i, ease });
  }
  return zones.sort((a, b) => b.ease - a.ease).slice(0, 3);
}

const tracks = new Map();           // the ones we made already, because a race asks for its track all the time

function trackOf(seed) {
  if (tracks.has(seed)) return tracks.get(seed);
  let step = 0;
  const random = () => seededRandom(seed, ++step);
  const place = Math.floor(random() * PLACES.length);
  for (;;) {
    const { points, long } = roundOff(drawCorners(random));
    if (!isClear(points, long)) continue;
    const metres = between(random, 4400, 6100), piece = metres / POINTS;
    const { speed, bend } = driveLap(points, piece), zones = findZones(speed, piece);
    if (!zones.length) continue;
    const track = describeTrack({ seed, place, points, metres, speed, bend, zones, random });
    if (track.lapTime < 68 || track.lapTime > 100) continue;
    tracks.set(seed, track);
    return track;
  }
}

function describeTrack({ seed, place, points, metres, speed, bend, zones, random }) {
  // The start is halfway down the longest straight
  let start = 0, longest = 0;
  for (let i = 0, run = 0; i < POINTS * 2; i++) {
    run = speed[i % POINTS] > 45 && bend[i % POINTS] < .0022 ? run + 1 : 0;
    if (run > longest && run < POINTS) { longest = run; start = i - Math.floor(run / 2); }
  }
  const turned = list => list.map((_, i) => list[(i + start + POINTS) % POINTS]);
  const fast = turned(speed), line = turned(points), piece = metres / POINTS;
  // clock: which part of the lap time has passed at each point. Cars move by the clock, so they brake for corners
  const clock = [0];
  for (const value of fast) clock.push(clock.at(-1) + piece / value);
  const lapTime = clock.at(-1), share = test => fast.reduce((sum, value, i) => sum + (test(value, i) ? piece / value : 0), 0) / lapTime;
  const around = turned(bend), turning = i => around[i] > .0022;
  const quick = share((value, i) => turning(i) && value >= 50), slow = share((value, i) => turning(i) && value < 50), straight = 1 - quick - slow;
  // What counts for a car: the engine on the straights, aerodynamics in quick corners, grip in slow ones
  const parts = { engine: .16 + straight * .55, aero: .16 + quick * .75, grip: .16 + slow * 1.4 }, all = parts.engine + parts.aero + parts.grip;
  return {
    seed, name: PLACES[place], line, metres, lapTime, topSpeed: Math.max(...fast), straight, quick, slow,
    clock: clock.map(value => value / lapTime),
    weights: { engine: parts.engine / all, aero: parts.aero / all, grip: parts.grip / all },
    // Fast corners and many corners wear out the tyres
    stress: Math.min(1.25, Math.max(.8, 1 + (quick * 1.2 + slow * .3 - .47) * 1.1)),
    // The best wing, from 1 (small, for straights) to 5 (large, for corners)
    wing: Math.min(4.7, Math.max(1.3, 3 + (quick + slow * .5 - .43) * 9)),
    pitTime: between(random, 17, 22),
    rainChance: between(random, .1, .45),
    zones: zones.map(({ point, ease }) => ({ at: clock[(point - start + POINTS * 2) % POINTS] / lapTime, ease })).sort((a, b) => a.at - b.at)
  };
}

// The place on the line for a part of a lap, from 0 up to 1. Gives [x, y] and the number of the point
function placeOnTrack(track, part) {
  const { clock, line } = track, wanted = ((part % 1) + 1) % 1;
  let low = 0, high = POINTS;
  while (high - low > 1) { const middle = (low + high) >> 1; if (clock[middle] <= wanted) low = middle; else high = middle; }
  const more = (wanted - clock[low]) / (clock[low + 1] - clock[low]), from = line[low], to = line[(low + 1) % POINTS];
  return { x: from[0] + (to[0] - from[0]) * more, y: from[1] + (to[1] - from[1]) * more, point: low };
}
