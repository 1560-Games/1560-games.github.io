/*
  1560 Games Gable Cat, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: how the cat runs, jumps and falls, and everything it meets. Plays the game in small steps, and
  never touches the page.

  Places are counted in squares. x goes to the right, y goes DOWN: the sky is 0 and the canal is at 14.
  Of the cat we remember the middle of its paws. Time is in seconds.
*/

const ROWS = 14;                   // how high the world is
const JOIN = 9;                    // the roofs of two pieces meet at this height

// How it moves. Speeds in squares per second. Change these with care: the test then tells which pieces no longer work.
const RUN = 5.6, GRIP = 46, STOP = 58, AIR = 32;    // the top speed, and how fast the cat gets there and stops
const FALL = 36, FASTEST = 15;                      // gravity, and the fastest fall
const JUMP = 13.4;                                  // reaches two and a half squares
const SHORT = 2.4;                                  // let go early, and gravity pulls this much harder: a small jump
const AWNING = 20.5, POUNCE = 10.5;                 // the bounce from an awning, and from a bird
const LATE = .1, EARLY = .14;                       // you may jump this much after the edge, or before landing
const HALF = .34, TALL = .8;                        // half the width of the cat, and its height

const STEAM = { off: 1.7, warns: .5, on: 1.1, high: 2 };                // seconds, and how high it blows
const LOOSE = { holds: .45, back: 3 };                                  // seconds until a board falls, and comes back
const HOIST = { half: 1.5, far: 2.6, time: 4.2, up: 2.3, upTime: 4 };   // half its width, how far it goes, seconds for a round
const FOES = {
  pigeon: { speed: 1.3, half: .35, tall: .6 },
  gull:   { speed: 2.2, half: .45, tall: .5, flies: 2.4 },              // flies this far to each side
  dog:    { speed: 1.5, runs: 4.6, sees: 6, half: .5, tall: .8, barks: .6, sulks: 1.6 }     // the last two in seconds, see moveDog()
};
const FOE_LETTERS = { p: 'pigeon', g: 'gull', d: 'dog' };
// The breeds you can choose from. Each is good at one thing and a little worse at another. The numbers say how many times
// more or less than the ones above: run (top speed), jump, start and stop (how fast it gets going and stands still), and
// barks (how long a dog barks first). The test proves that every breed can pass every piece, so test a change.
const BREEDS = {
  ginger:  { run: 1, jump: 1, start: 1, stop: 1, barks: 1 },
  siamese: { run: .93, jump: 1.07, start: 1, stop: 1, barks: 1 },
  bengal:  { run: 1.1, jump: 1, start: 1, stop: .45, barks: 1 },
  coon:    { run: 1, jump: 1, start: .55, stop: 1, barks: 2 }
};
const SAFE = 1.6;                  // seconds that nothing can hurt you after you lost a life
const EXTRA_LIFE = 50;             // fish

/* ---------- The world ---------- */

// rule: 'plain', 'run' (the cat runs by itself), 'ice' (slippery) or 'feather' (light).
// pieces: the names for a street with an end. Without it the roofs go on for ever, and `hardest` gives the
// highest rank at the start and how many pieces it takes until harder ones come.
// isMade: also use the pieces that makers.js makes, and not only the typed ones. breed: a key of BREEDS.
function makeCatWorld({ pieces = null, look, rule = 'plain', breed = 'ginger', lives, seed, hardest = null, isMade = false }) {
  const world = {
    rule, breed, look, lives, most: lives, seed, hardest, isMade, dice: 0, time: 0,
    todo: pieces && ['start', ...pieces, 'finish'],
    pieces: [], placed: 0,         // { name, x, wide }: the pieces around you, and how many there have been
    items: [], foes: [], hoists: [], loose: {},
    cat: { x: 3, y: JOIN, right: 0, down: 0, onGround: true, face: 1, late: 0, early: 0, jumps: false, isCut: false, safe: 0, rides: null },
    start: 3,                      // where you come back after a fall
    fish: 0, allFish: 0, pounced: 0, lost: 0, score: 0, far: 0, over: null
  };
  addPieces(world);
  return world;
}

// Every piece as rows from the sky to the canal, with the houses going all the way down.
const builtPieces = {};
function rowsOf(name) {
  if (builtPieces[name]) return builtPieces[name];
  const { rows } = ALL_PIECES[name], join = rows.findIndex(row => row[0] === '#'), wide = Math.max(...rows.map(row => row.length));
  const cells = Array.from({ length: ROWS }, (_, y) => [...(rows[y - JOIN + join] ?? '').padEnd(wide, '.')]);
  for (let y = 1; y < ROWS; y++) for (let x = 0; x < wide; x++) if (cells[y - 1][x] === '#') cells[y][x] = '#';
  return builtPieces[name] = cells.map(row => row.join(''));
}

function nextPiece(world) {
  if (world.todo) return world.todo[world.placed];
  if (!world.placed) return 'start';
  const highest = Math.min(5, world.hardest.rank + Math.floor(world.placed / world.hardest.every));
  const recent = world.pieces.slice(-4).map(({ name }) => name);
  if (world.isMade) {
    const kinds = kindsBetween(highest - 2, highest, world.rule === 'run'), before = recent.map(one => ALL_PIECES[one].kind);
    const dice = () => seededRandom(world.seed, world.dice++);
    return pickFrom(dice, kinds[pickFrom(dice, Object.keys(kinds).filter(kind => !before.includes(kind)))]);
  }
  // Only typed pieces: the Daily game, and games that were saved before there were made ones.
  // Not the easiest ones any more when you are far
  const fits = Object.keys(PIECES).filter(name => PIECES[name].rank && PIECES[name].rank <= highest && PIECES[name].rank >= highest - 3 && !recent.includes(name)
    && !(world.rule === 'run' && PIECES[name].noRun));
  return fits[Math.floor(seededRandom(world.seed, world.dice++) * fits.length)];
}

// Puts new pieces in front of the cat, and forgets those far behind. A street with an end is there completely.
function addPieces(world) {
  for (;;) {
    const last = world.pieces.at(-1), x = last ? last.x + last.wide : 0;
    if (!world.todo && x > world.cat.x + 40) break;
    const name = nextPiece(world);
    if (!name) break;
    const rows = rowsOf(name), wide = rows[0].length;
    world.pieces.push({ name, x, wide });
    world.placed++;
    rows.forEach((row, y) => [...row].forEach((letter, column) => {
      const a = x + column + .5, key = `${x + column},${y}`;
      if (letter === 'o') { world.items.push({ x: a, y: y + .5 }); world.allFish++; }
      if (letter === 'M' || letter === 'm') world.hoists.push({ key, x: a, y, midX: a, midY: y, isLift: letter === 'm' });
      if (FOE_LETTERS[letter]) {
        const kind = FOE_LETTERS[letter];
        world.foes.push({ kind, x: a, y: y + (kind === 'gull' ? .75 : 1), mid: a, way: -1 });
      }
    }));
  }
  if (world.todo) return;
  const behind = world.start - 16;
  world.pieces = world.pieces.filter(({ x, wide }) => x + wide > behind);
  for (const list of ['items', 'foes', 'hoists']) world[list] = world[list].filter(({ x }) => x > behind);
}

function letterAt(world, x, y) {
  if (y < 0 || y >= ROWS) return '.';
  const piece = world.pieces.find(one => x >= one.x && x < one.x + one.wide);
  return piece ? rowsOf(piece.name)[y][x - piece.x] : x < world.pieces[0].x ? '#' : '.';
}

const isWall = letter => letter === '#' || letter === 'c' || letter === 'C';
// A loose board that has fallen is not there for a while
function isGone(world, x, y) {
  const since = world.time - (world.loose[`${x},${y}`] ?? -99);
  return since > LOOSE.holds && since < LOOSE.back;
}
const isLedge = (world, x, y) => {
  const letter = letterAt(world, x, y);
  return letter === '=' || letter === '^' || (letter === 'b' && !isGone(world, x, y));
};

// What a steam chimney does now: 'off', 'warns' or 'on'. They do not all blow at the same moment.
function steamOf(world, x) {
  const round = STEAM.off + STEAM.warns + STEAM.on, now = (world.time + x * .37) % round;
  return now < STEAM.off ? 'off' : now < STEAM.off + STEAM.warns ? 'warns' : 'on';
}

// Games that were saved before there were breeds have the ginger cat
const breedOf = world => BREEDS[world.breed] ?? BREEDS.ginger;

/* ---------- One step ---------- */

// input: { way: -1, 0 or 1, jump: pressed just now, holds: still pressed }
// Returns what happened, as a list: { type, x, y, ... }
function playCat(world, seconds, input) {
  if (world.over) return [];
  const events = [], { cat } = world;
  world.time += seconds;
  moveHoists(world);
  moveFoes(world, seconds, events);
  moveCat(world, seconds, input, events);
  meet(world, events);

  const far = Math.floor(cat.x) - 3;
  if (far > world.far) { world.score += far - world.far; world.far = far; }
  // The beginning of every piece is a safe place to come back to
  const here = world.pieces.find(({ x, wide }) => cat.x >= x && cat.x < x + wide);
  if (here && cat.onGround && here.x + .8 > world.start) world.start = here.x + .8;
  if (!world.todo) addPieces(world);
  cat.safe = Math.max(0, cat.safe - seconds);
  if (cat.y > ROWS + 1 && !world.over) loseLife(world, events, 'splash');
  return events;
}

function moveHoists(world) {
  for (const hoist of world.hoists) {
    const angle = world.time / (hoist.isLift ? HOIST.upTime : HOIST.time) * Math.PI * 2;
    hoist.wentX = hoist.isLift ? 0 : hoist.midX + Math.sin(angle) * HOIST.far - hoist.x;
    hoist.wentY = hoist.isLift ? hoist.midY - Math.sin(angle) * HOIST.up - hoist.y : 0;
    hoist.x += hoist.wentX;
    hoist.y += hoist.wentY;
  }
}

function moveFoes(world, seconds, events) {
  const { cat } = world;
  for (const foe of world.foes) {
    if (Math.abs(foe.x - cat.x) > 16) continue;              // who is far away waits for you
    const { speed, flies } = FOES[foe.kind];
    if (flies) {
      foe.x += foe.way * speed * seconds;
      if (Math.abs(foe.x - foe.mid) > flies) foe.way = foe.x > foe.mid ? -1 : 1;
      continue;
    }
    if (foe.kind === 'dog') moveDog(world, foe, seconds, events);
    else walk(world, foe, speed * seconds);
  }
}

// Returns false at a wall and at the edge of the roof. There the animal turns around.
function walk(world, foe, distance) {
  const x = foe.x + foe.way * distance, front = Math.floor(x + foe.way * FOES[foe.kind].half), row = Math.round(foe.y);
  if (isWall(letterAt(world, front, row - 1)) || !isWall(letterAt(world, front, row))) { foe.way = -foe.way; return false; }
  foe.x = x;
  return true;
}

// A dog always does the same, so you can see what comes. foe.mood:
//   (nothing)  it walks to and fro until it sees you
//   'barks'    it stands still and barks for a moment, looking at you
//   'runs'     it runs straight on, also when you jump over it. Once you are well behind it, it has to see you again
//   'sulks'    it came to a wall or the edge, and walks away without looking. So it never keeps waiting behind a chimney
function moveDog(world, foe, seconds, events) {
  const { cat } = world, { speed, runs, sees, barks, sulks } = FOES.dog, away = cat.x - foe.x;
  foe.wait = Math.max(0, (foe.wait ?? 0) - seconds);         // seconds until it stops barking or sulking
  if (foe.mood === 'barks') {
    if (!foe.wait) foe.mood = 'runs';
  } else if (foe.mood === 'runs') {
    if (!walk(world, foe, runs * seconds)) Object.assign(foe, { mood: 'sulks', wait: sulks });
    else if (away * foe.way < -1.5 || Math.abs(away) > sees) foe.mood = null;
  } else {
    if (!foe.wait) foe.mood = null;
    walk(world, foe, speed * seconds);
    if (foe.mood || Math.abs(away) > sees || Math.abs(foe.y - cat.y) > 1.2) return;
    Object.assign(foe, { mood: 'barks', wait: barks * breedOf(world).barks, way: away > 0 ? 1 : -1 });
    events.push({ type: 'bark', x: foe.x, y: foe.y });
  }
}

function moveCat(world, seconds, input, events) {
  const { cat, rule } = world, runs = rule === 'run', breed = breedOf(world);
  const way = runs ? 1 : input.way, top = (runs ? Math.min(6.6, 5.2 + world.far / 500) : RUN) * breed.run;
  const wanted = way * top, grip = cat.onGround ? (way ? GRIP * breed.start : STOP * breed.stop) * (rule === 'ice' ? .16 : 1) : AIR * (rule === 'ice' ? .7 : 1);
  const change = grip * seconds;
  cat.right += Math.max(-change, Math.min(change, wanted - cat.right));
  if (way) cat.face = way;

  cat.late = cat.onGround ? LATE : Math.max(0, cat.late - seconds);
  cat.early = input.jump ? EARLY : Math.max(0, cat.early - seconds);
  if (cat.early && cat.late) {
    cat.down = -JUMP * breed.jump;
    cat.early = cat.late = 0;
    cat.onGround = false;
    cat.jumps = true;                                        // a jump of its own, that can be cut short
    cat.isCut = false;
    cat.rides = null;
    events.push({ type: 'jump', x: cat.x, y: cat.y });
  }
  if (!input.holds) cat.isCut = true;
  const pull = FALL * (rule === 'feather' ? .55 : 1) * (cat.jumps && cat.isCut && cat.down < 0 ? SHORT : 1);
  cat.down = Math.min(rule === 'feather' ? FASTEST * .6 : FASTEST, cat.down + pull * seconds);

  // To the side first, then up or down. So the cat slides along a wall and does not stick to it.
  const ride = cat.rides && world.hoists.find(({ key }) => key === cat.rides);
  if (ride) { pushSide(world, ride.wentX); cat.y += ride.wentY; }
  pushSide(world, cat.right * seconds);
  const before = cat.y;
  cat.y += cat.down * seconds;
  const wasOnGround = cat.onGround, speed = cat.down;
  cat.onGround = false;
  cat.rides = null;
  const left = Math.floor(cat.x - HALF), right = Math.floor(cat.x + HALF);
  if (cat.down < 0) {
    const row = Math.floor(cat.y - TALL);
    for (let x = left; x <= right; x++) if (isWall(letterAt(world, x, row))) { cat.y = row + 1 + TALL; cat.down = 0; break; }
    return;
  }
  const row = Math.floor(cat.y);
  let lands = null;
  for (let x = left; x <= right; x++) {
    if (isWall(letterAt(world, x, row)) || (isLedge(world, x, row) && before <= row + .001)) { lands = row; break; }
  }
  for (const hoist of world.hoists) {
    if (Math.abs(hoist.x - cat.x) > HOIST.half + HALF || cat.y < hoist.y || before > hoist.y + .12 + Math.abs(hoist.wentY)) continue;
    if (lands === null || hoist.y < lands) { lands = hoist.y; cat.rides = hoist.key; }
  }
  if (lands === null) return;
  cat.y = lands;
  cat.down = 0;
  cat.onGround = true;
  cat.jumps = false;
  if (!wasOnGround && speed > 6) events.push({ type: 'land', x: cat.x, y: cat.y });
  if (cat.rides) return;
  for (let x = left; x <= right; x++) {
    const letter = letterAt(world, x, lands), key = `${x},${lands}`;
    if (letter === '^') {
      Object.assign(cat, { down: -AWNING, onGround: false, jumps: false });
      events.push({ type: 'awning', x: x + .5, y: lands });
      break;
    }
    if (letter === 'b' && world.time - (world.loose[key] ?? -99) >= LOOSE.back) {
      world.loose[key] = world.time;
      events.push({ type: 'crack', x: x + .5, y: lands });
    }
  }
}

function pushSide(world, distance) {
  const { cat } = world;
  cat.x += distance;
  // The street of a journey ends behind the bell: you cannot walk off it
  const last = world.todo && world.pieces.at(-1);
  if (last) cat.x = Math.min(cat.x, last.x + last.wide - HALF - .001);
  if (!distance) return;
  const way = Math.sign(distance), column = Math.floor(cat.x + way * HALF);
  for (let row = Math.floor(cat.y - TALL + .01); row <= Math.floor(cat.y - .01); row++) {
    if (!isWall(letterAt(world, column, row))) continue;
    cat.x = way > 0 ? column - HALF - .001 : column + 1 + HALF + .001;
    cat.right = 0;
    return;
  }
}

/* ---------- Meeting things ---------- */

function meet(world, events) {
  const { cat } = world, middle = cat.y - TALL / 2;
  world.items = world.items.filter(({ x, y }) => {
    if (Math.abs(x - cat.x) > .75 || Math.abs(y - middle) > .8) return true;
    world.fish++;
    world.score += 5;
    events.push({ type: 'fish', x, y });
    if (!world.todo && world.fish % EXTRA_LIFE === 0 && world.lives < world.most) {
      world.lives++;
      events.push({ type: 'life', x, y });
    }
    return false;
  });

  let hurt = false;
  for (const foe of world.foes) {
    const { half, tall } = FOES[foe.kind];
    if (Math.abs(foe.x - cat.x) > half + HALF - .1 || cat.y < foe.y - tall || cat.y - TALL > foe.y) continue;
    // Coming down on top of a bird chases it away. A dog is too big for that.
    if (foe.kind !== 'dog' && cat.down > 1 && cat.y < foe.y - tall * .25) {
      foe.gone = true;
      Object.assign(cat, { down: -POUNCE, onGround: false, jumps: false });
      world.pounced++;
      world.score += 10;
      events.push({ type: 'pounce', x: foe.x, y: foe.y, kind: foe.kind });
    } else hurt = true;
  }
  world.foes = world.foes.filter(({ gone }) => !gone);

  for (let x = Math.floor(cat.x - HALF + .1); x <= Math.floor(cat.x + HALF - .1); x++) {
    for (let y = Math.floor(middle); y <= Math.floor(middle) + STEAM.high; y++) {
      if (letterAt(world, x, y) === 'C' && steamOf(world, x) === 'on' && cat.y > y - STEAM.high) hurt = true;
    }
  }
  if (hurt && !cat.safe) return loseLife(world, events, 'hurt');

  const bell = world.todo && world.pieces.at(-1);
  if (bell && Math.abs(cat.x - bellOf(bell).x) < 1.1 && Math.abs(middle - bellOf(bell).y) < 1.5) {
    world.over = 'won';
    events.push({ type: 'bell', ...bellOf(bell) }, { type: 'over' });
  }
}

const bellOf = piece => {
  const rows = rowsOf('finish'), y = rows.findIndex(row => row.includes('F'));
  return { x: piece.x + rows[y].indexOf('F') + .5, y: y + .5 };
};

function loseLife(world, events, type) {
  const { cat } = world;
  world.lives--;
  world.lost++;
  events.push({ type, x: cat.x, y: Math.min(cat.y, ROWS - .5) });
  if (world.lives <= 0) {
    world.over = 'lost';
    events.push({ type: 'over' });
    return;
  }
  Object.assign(cat, { x: world.start, y: JOIN, right: 0, down: 0, onGround: true, face: 1, early: 0, late: 0, jumps: false, rides: null, safe: SAFE });
}
