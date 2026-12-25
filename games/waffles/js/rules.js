/*
  1560 Games Waffle Watch, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules. Plays the game in small steps, and never touches the page.

  Hungry animals walk to the waffle stall. Your towers scare them off. Nobody gets hurt: every animal has
  some courage, and runs home when it is gone. An animal that reaches the stall takes waffles.

  Places are counted in tiles: the middle of the tile at the top left is (0, 0). Time is in seconds.
*/

// ---------- The towers ----------
// price: what each of the three levels costs. range: how far it reaches, in tiles. reload: seconds between
// two shots. scare: how much courage a hit takes away. For the levels that are not in a list, all are the same.
//   splash    scares everything this close to where it lands
//   around    does not shoot, but reaches everything in range at once
//   slow      animals keep this part of their speed, for `slowTime` seconds
//   pierce    thick fur does not help against it
//   ground    does not reach animals that fly
const TOWERS = {
  water:    { price: [50, 55, 110], range: [2.2, 2.5, 2.9], reload: [.5, .42, .34], scare: [4, 7.5, 13], speed: 9 },
  drum:     { price: [80, 85, 150], range: [1.5, 1.6, 1.8], reload: [1, .9, .8], scare: [7, 13, 24], around: true },
  catapult: { price: [90, 95, 170], range: [2.8, 3, 3.3], reload: [1.8, 1.7, 1.5], scare: [15, 28, 52], speed: 5, splash: [.85, .95, 1.1], ground: true },
  syrup:    { price: [70, 70, 110], range: [1.6, 1.9, 2.3], reload: [.5, .5, .5], scare: [0, 0, 1], around: true, slow: [.62, .5, .4], slowTime: 1.2, ground: true },
  sling:    { price: [120, 120, 200], range: [3.8, 4.3, 5], reload: [2, 1.8, 1.5], scare: [32, 62, 115], speed: 14, pierce: true }
};
const HIGHEST = 3;                 // levels
const REFUND = .75;                // the part of the price you get back
const AIMS = ['first', 'strongest', 'nearest'];

// ---------- The animals ----------
// courage: how much it takes to scare it. speed in tiles per second. coins: what you earn, and also its points.
// takes: waffles. from: the first wave it can come in. gap: seconds between two of them. size: how much room
// one takes in a wave, see waveOf(). thick: how much weaker every hit is.
const ANIMALS = {
  goose:  { courage: 22, speed: 1, coins: 5, takes: 1, from: 1, gap: .95, size: 1 },
  mouse:  { courage: 9, speed: 1.75, coins: 2, takes: 1, from: 2, gap: .38, size: .6 },
  gull:   { courage: 20, speed: .95, coins: 6, takes: 1, from: 4, gap: 1, size: 1.2, flies: true },
  goat:   { courage: 75, speed: .72, coins: 13, takes: 2, from: 5, gap: 1.7, size: 2.8 },
  hen:    { courage: 40, speed: .85, coins: 6, takes: 1, from: 6, gap: 1.7, size: 2.3, young: 3 },
  boar:   { courage: 70, speed: .85, coins: 15, takes: 2, from: 8, gap: 1.8, size: 3.2, thick: 5 },
  bear:   { courage: 520, speed: .5, coins: 80, takes: 5, from: 10, gap: 5, size: 14 },
  chick:  { courage: 8, speed: 1.35, coins: 1, takes: 1 }              // only comes out of a hen
};
const WAFFLES = 20;
const BOSS = 10;                   // every tenth wave there is a bear

const SURPRISE_START = 4;          // Surprise box: the towers you begin with

/* ---------- The start ---------- */

// rule: 'road', 'open' (no road), 'purse' (all coins at the start) or 'surprise' (towers for free, but which?)
// waves: how many there are, or 0 if it never ends. seed: decides everything that looks like chance.
function makeWaffleWorld({ rows, rule = 'road', waves = 0, coins, strength, growth, look, seed, towers = Object.keys(TOWERS), kinds = Object.keys(ANIMALS) }) {
  const world = {
    rows, rule, waves, coins, strength, growth, look, seed, choice: towers, kinds: kinds.filter(kind => ANIMALS[kind].from),
    waffles: WAFFLES, score: 0, scared: 0, stolen: 0, spent: 0, time: 0,
    wave: 0,                       // the wave that came last
    paid: 0,                       // the last wave that is completely gone
    queue: [],                     // animals that still have to come: { kind, at, start }
    animals: [], towers: [], shots: [], nextId: 1, draws: 0,
    stock: null, over: null
  };
  if (rule === 'surprise') {
    world.stock = Object.fromEntries(towers.map(kind => [kind, 0]));
    world.stock.water++;                                     // always something useful to begin with
    for (let i = 1; i < SURPRISE_START; i++) giveTower(world);
  }
  return world;
}

function giveTower(world) {
  const kind = world.choice[Math.floor(seededRandom(world.seed + 77, world.draws++) * world.choice.length)];
  world.stock[kind]++;
  return kind;
}

/* ---------- The way to the stall ----------
   For every tile we count how many steps it is to the stall, starting at the stall and going outwards.
   An animal always steps to a tile with a lower number. That works for a road and for an open square. */

const place = (x, y) => y * COLUMNS_WIDE + x;
const letterAt = (world, x, y) => world.rows[y]?.[x];
const findLetters = (world, letter) => world.rows.flatMap((row, y) => [...row].flatMap((other, x) => (other === letter ? [{ x, y }] : [])));
const towerAt = (world, x, y) => world.towers.find(tower => tower.x === x && tower.y === y);

function stepsToStall(world, extra) {
  const walls = new Set(world.towers.map(({ x, y }) => place(x, y)));
  if (extra) walls.add(place(extra.x, extra.y));
  const free = world.rule === 'open' ? '.SE' : '#SE';
  const [stall] = findLetters(world, 'E'), steps = Array(COLUMNS_WIDE * ROWS_HIGH).fill(Infinity);
  steps[place(stall.x, stall.y)] = 0;
  for (const list = [stall]; list.length;) {
    const { x, y } = list.shift();
    for (const [right, down] of NEXT_TO) {
      const a = x + right, b = y + down, letter = letterAt(world, a, b);
      if (!letter || !free.includes(letter) || walls.has(place(a, b)) || steps[place(a, b)] !== Infinity) continue;
      steps[place(a, b)] = steps[place(x, y)] + 1;
      list.push({ x: a, y: b });
    }
  }
  return steps;
}

// Counting the steps takes time, so we remember them until a tower is added or taken away.
const ways = new WeakMap();        // world -> { towers, steps, stall }
function wayOf(world) {
  let way = ways.get(world);
  if (way && way.towers === world.towers.length) return way;
  way = { towers: world.towers.length, steps: stepsToStall(world), stall: findLetters(world, 'E')[0], starts: findLetters(world, 'S') };
  ways.set(world, way);
  return way;
}

/* ---------- Building ---------- */

const priceOf = (kind, level) => TOWERS[kind].price[level - 1];
const refundOf = tower => Math.floor(tower.paid * REFUND);

// Why can you not build here? null: you can. 'full' (something stands there), 'busy' (an animal), 'closed' (no way left)
function whyNotHere(world, x, y) {
  if (letterAt(world, x, y) !== '.' || towerAt(world, x, y)) return 'full';
  if (world.rule !== 'open') return null;
  if (world.animals.some(({ flies, from, to }) => !flies && ((from.x === x && from.y === y) || (to.x === x && to.y === y)))) return 'busy';
  const steps = stepsToStall(world, { x, y });
  const mustReach = [...wayOf(world).starts, ...world.animals.filter(({ flies }) => !flies).map(({ to }) => to)];
  return mustReach.every(spot => steps[place(spot.x, spot.y)] < Infinity) ? null : 'closed';
}

// Can you pay for this level of this tower?
const canPay = (world, kind, level) => (world.stock ? world.stock[kind] > 0 : world.coins >= priceOf(kind, level));

function pay(world, kind, level) {
  if (world.stock) world.stock[kind]--;
  else { world.coins -= priceOf(kind, level); world.spent += priceOf(kind, level); }
}

function buildTower(world, kind, x, y) {
  if (!world.choice.includes(kind) || !canPay(world, kind, 1) || whyNotHere(world, x, y)) return null;
  pay(world, kind, 1);
  const tower = { kind, x, y, level: 1, wait: 0, aim: 'first', paid: world.stock ? 0 : priceOf(kind, 1) };
  world.towers.push(tower);
  return tower;
}

function upgradeTower(world, tower) {
  if (tower.level >= HIGHEST || !canPay(world, tower.kind, tower.level + 1)) return false;
  pay(world, tower.kind, tower.level + 1);
  tower.level++;
  if (!world.stock) tower.paid += priceOf(tower.kind, tower.level);
  return true;
}

function removeTower(world, tower) {
  world.towers = world.towers.filter(other => other !== tower);
  if (world.stock) world.stock[tower.kind] += tower.level;
  else world.coins += refundOf(tower);
}

/* ---------- The waves ---------- */

// Which animals come in wave `n`: a list of { kind, count }. Always the same for the same seed,
// so that the game can show what comes next.
function waveOf(world, n) {
  const dice = step => seededRandom(world.seed, n * 16 + step), { kinds } = world;
  const known = kinds.filter(kind => ANIMALS[kind].from <= n && kind !== 'bear');
  let room = 5 + n * 1.6;
  const groups = [];
  const add = (kind, part) => {
    const count = Math.max(1, Math.round(room * part / ANIMALS[kind].size)), same = groups.find(group => group.kind === kind);
    if (same) same.count += count; else groups.push({ kind, count });
  };
  if (n % BOSS === 0 && kinds.includes('bear')) {
    groups.push({ kind: 'bear', count: n / BOSS });
    room *= .5;
  }
  // An animal that comes for the first time gets the wave for itself
  const isNew = known.find(kind => ANIMALS[kind].from === n && n > 1);
  const first = isNew ?? known[Math.floor(dice(1) * known.length)];
  if (isNew || n < 3 || dice(2) < .35) add(first, 1);
  else {
    add(first, .55);
    add(known[Math.floor(dice(3) * known.length)], .45);
  }
  return groups;
}

// Two waves never mix at the start of the road: the next one waits until all animals of this one have come.
const canCallWave = world => !world.over && !world.queue.length && (!world.waves || world.wave < world.waves);
const isQuiet = world => !world.queue.length && !world.animals.length;
// Calling the next wave while there are still animals gives something extra
const earlyBonus = world => (isQuiet(world) || world.wave === 0 ? 0 : 8 + world.wave);
const waveBonus = wave => 18 + wave * 2;

function callWave(world) {
  if (!canCallWave(world)) return [];
  const bonus = earlyBonus(world);
  if (world.rule !== 'purse' && !world.stock) world.coins += bonus;
  world.score += bonus;
  world.wave++;
  let at = world.time + .3;
  const starts = wayOf(world).starts;
  for (const { kind, count } of waveOf(world, world.wave)) {
    for (let i = 0; i < count; i++) {
      world.queue.push({ kind, at, start: i % starts.length });
      at += ANIMALS[kind].gap / (starts.length > 1 ? 1.5 : 1);
    }
    at += 1;
  }
  return [{ type: 'wave' }];
}

const courageOf = (world, kind, wave = world.wave) => ANIMALS[kind].courage * world.strength * world.growth ** (wave - 1);

function addAnimal(world, kind, from, more) {
  const { speed, flies } = ANIMALS[kind], courage = courageOf(world, kind);
  const animal = { id: world.nextId++, kind, courage, most: courage, speed, slow: 0, slowed: 1, from, to: from, done: 0, x: from.x, y: from.y, right: true, ...(flies && { flies }), ...more };
  if (flies) animal.to = wayOf(world).stall;
  else stepOn(world, animal);
  world.animals.push(animal);
  return animal;
}

// The next tile: the one that is nearest to the stall, and straight on if there is a choice
function stepOn(world, animal) {
  const { steps } = wayOf(world), { from, to } = animal, right = to.x - from.x, down = to.y - from.y;
  let best = null, least = steps[place(to.x, to.y)];
  for (const [a, b] of [[right, down], ...NEXT_TO]) {
    const x = to.x + a, y = to.y + b;
    if (x < 0 || y < 0 || x >= COLUMNS_WIDE || y >= ROWS_HIGH || steps[place(x, y)] >= least) continue;
    least = steps[place(x, y)];
    best = { x, y };
  }
  animal.from = to;
  animal.to = best ?? to;
}

// How far it still has to go, in tiles
function restOf(world, { from, to, done, flies }) {
  if (flies) return Math.hypot(to.x - from.x, to.y - from.y) * (1 - done);
  return wayOf(world).steps[place(to.x, to.y)] + 1 - done;
}

/* ---------- One step ---------- */

// Returns what happened, as a list: { type, x, y, ... }
function playWaffles(world, seconds) {
  if (world.over) return [];
  const events = [];
  world.time += seconds;
  while (world.queue.length && world.queue[0].at <= world.time) {
    const { kind, start } = world.queue.shift();
    addAnimal(world, kind, wayOf(world).starts[start]);
  }
  moveAnimals(world, seconds, events);
  if (world.over) return events;
  useTowers(world, seconds, events);
  moveShots(world, seconds, events);

  if (world.paid < world.wave && isQuiet(world)) {
    const { stock, rule } = world, coins = stock || rule === 'purse' ? 0 : waveBonus(world.wave);
    world.coins += coins;
    world.score += waveBonus(world.wave);
    const gift = stock && world.wave !== world.waves ? giveTower(world) : null;
    if (gift && world.wave % 3 === 0) giveTower(world);
    world.paid = world.wave;
    if (world.waves && world.wave >= world.waves) {
      world.over = 'won';
      events.push({ type: 'won' }, { type: 'over' });
    } else events.push({ type: 'cleared', coins, gift });
  }
  return events;
}

function moveAnimals(world, seconds, events) {
  const { stall } = wayOf(world);
  for (const animal of world.animals) {
    animal.slow = Math.max(0, animal.slow - seconds);
    let way = animal.speed * (animal.slow ? animal.slowed : 1) * seconds;
    if (animal.flies) {
      const { from, to } = animal;
      animal.done = Math.min(1, animal.done + way / Math.hypot(to.x - from.x, to.y - from.y));
    } else {
      animal.done += way;
      if (animal.done >= 1 && (animal.to.x !== stall.x || animal.to.y !== stall.y)) {
        animal.done -= 1;
        stepOn(world, animal);
      }
    }
    const { from, to } = animal, done = Math.min(1, animal.done);
    animal.x = from.x + (to.x - from.x) * done;
    animal.y = from.y + (to.y - from.y) * done;
    if (to.x !== from.x) animal.right = to.x > from.x;
    if (done < 1) continue;
    animal.gone = true;
    const takes = Math.min(world.waffles, ANIMALS[animal.kind].takes);
    world.waffles -= takes;
    world.stolen += takes;
    events.push({ type: 'stolen', x: animal.x, y: animal.y, takes });
    if (world.waffles > 0) continue;
    world.over = 'lost';
    events.push({ type: 'over' });
    break;
  }
  world.animals = world.animals.filter(({ gone }) => !gone);
}

const valueAt = (tower, name) => {
  const value = TOWERS[tower.kind][name];
  return Array.isArray(value) ? value[tower.level - 1] : value;
};
const reaches = (tower, animal, range = valueAt(tower, 'range')) =>
  !(animal.flies && TOWERS[tower.kind].ground) && (animal.x - tower.x) ** 2 + (animal.y - tower.y) ** 2 <= range ** 2;

function useTowers(world, seconds, events) {
  for (const tower of world.towers) {
    tower.wait = Math.max(0, tower.wait - seconds);
    if (tower.wait > 0) continue;
    const near = world.animals.filter(animal => reaches(tower, animal));
    if (!near.length) continue;
    const { around, slowTime } = TOWERS[tower.kind];
    tower.wait = valueAt(tower, 'reload');
    if (around) {
      for (const animal of near) {
        const slowed = valueAt(tower, 'slow');
        if (slowed) {
          // The strongest syrup counts, they do not add up
          animal.slowed = animal.slow ? Math.min(animal.slowed, slowed) : slowed;
          animal.slow = slowTime;
        }
        if (valueAt(tower, 'scare')) scare(world, animal, valueAt(tower, 'scare'), false, events);
      }
      events.push({ type: tower.kind, x: tower.x, y: tower.y, range: valueAt(tower, 'range') });
      continue;
    }
    const target = chooseTarget(world, tower, near);
    world.shots.push({ kind: tower.kind, level: tower.level, x: tower.x, y: tower.y - .3, fromX: tower.x, fromY: tower.y - .3, toX: target.x, toY: target.y, id: target.id });
    events.push({ type: tower.kind, x: tower.x, y: tower.y });
  }
  world.animals = world.animals.filter(({ gone }) => !gone);
}

function chooseTarget(world, tower, near) {
  const score = {
    first: animal => -restOf(world, animal),
    strongest: animal => animal.courage,
    nearest: animal => -Math.hypot(animal.x - tower.x, animal.y - tower.y)
  }[tower.aim];
  return near.reduce((best, animal) => (score(animal) > score(best) ? animal : best));
}

function moveShots(world, seconds, events) {
  for (const shot of world.shots) {
    const target = world.animals.find(({ id }) => id === shot.id);
    if (target) { shot.toX = target.x; shot.toY = target.y; }  // it follows, so it always hits
    const right = shot.toX - shot.x, down = shot.toY - shot.y, far = Math.hypot(right, down);
    const way = TOWERS[shot.kind].speed * seconds;
    if (far > way) {
      shot.x += right / far * way;
      shot.y += down / far * way;
      continue;
    }
    shot.gone = true;
    const { pierce } = TOWERS[shot.kind], power = valueAt(shot, 'scare'), splash = valueAt(shot, 'splash');
    if (splash) {
      for (const animal of world.animals) {
        if (!animal.flies && !animal.gone && (animal.x - shot.toX) ** 2 + (animal.y - shot.toY) ** 2 <= splash ** 2) scare(world, animal, power, pierce, events);
      }
      events.push({ type: 'splash', x: shot.toX, y: shot.toY, size: splash });
    } else if (target && !target.gone) {
      scare(world, target, power, pierce, events);
      events.push({ type: 'hit', x: shot.toX, y: shot.toY, kind: shot.kind });
    }
  }
  world.shots = world.shots.filter(({ gone }) => !gone);
  world.animals = world.animals.filter(({ gone }) => !gone);
}

function scare(world, animal, power, pierce, events) {
  if (animal.gone) return;
  const { thick = 0, coins, young } = ANIMALS[animal.kind];
  // Even the thickest fur lets something through
  animal.courage -= pierce ? power : Math.max(power * .2, power - thick);
  animal.hurt = world.time;                                  // for the picture: it flashes
  if (animal.courage > 0) return;
  animal.gone = true;
  world.scared++;
  world.score += coins;
  if (!world.stock && world.rule !== 'purse') world.coins += coins;
  events.push({ type: 'scared', x: animal.x, y: animal.y, kind: animal.kind, right: animal.right, coins });
  for (let i = 0; i < (young ?? 0); i++) {
    // The chicks run on from where their mother was, one behind the other
    addAnimal(world, 'chick', animal.from, { to: animal.to, done: Math.max(0, animal.done - i * .22), x: animal.x, y: animal.y, right: animal.right });
  }
}
