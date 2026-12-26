/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  district.js: districts that the game makes itself, from building blocks. It never touches the page.

  A district has a number, and the same number always gives the same district. So only that number is saved.
  It is made in the same way as you would do it in the map maker, as a list of things (see own-map.js):
    1. planStreets()   how many streets, what they look like, and how high they are
    2. fillRow()       every row of a street is cut into two or three plots, and each plot gets a building block from BLOCKS
    3. placeGang()     enemies look for a free place in a plot
    4. checkMap()      a walk to every enemy. If somebody or a chest cannot be reached, everything starts over with other dice.
  Sizes are in metres. x goes from left to right, y from the top to the safe house at the bottom.
*/

const DISTRICTS = 9999, DISTRICT_WIDTH = 30;
const EDGE = .9;                               // every plot keeps this free all around, so there is always a way past it
const MOST_TRIES = 30, MOST_SEARCHES = 300;
const OWN_STREET = { least: 8, most: 36 };     // how high a street of your own map may be to be used as a building block

// What a street can look like (see LOOKS in draw-screen.js), its names in texts.js, and the building blocks that suit it
const STREET_KINDS = {
  gateStreet: { titles: ['gateStreet', 'smithStreet', 'wallStreet'], blocks: ['house', 'twins', 'alley', 'courtyard', 'ruin'] },
  marketStreet: { titles: ['marketStreet', 'bakerStreet', 'clothStreet'], blocks: ['stalls', 'kiosk', 'parking', 'twins'] },
  churchStreet: { titles: ['churchStreet', 'abbeyStreet', 'bellStreet'], blocks: ['church', 'columns', 'courtyard', 'corner'] },
  quayStreet: { titles: ['quayStreet', 'fishStreet', 'ferryStreet'], blocks: ['pond', 'island', 'stalls', 'house'] },
  parkStreet: { titles: ['parkStreet', 'gardenStreet', 'limeStreet'], blocks: ['park', 'pond', 'columns', 'kiosk'] }
};

// Who stands together, for each row of STRENGTHS in rules.js: [kind, page, from this level on]
const GANGS = [
  [
    [['runner', 'health'], ['runner', 'speed'], ['runner', 'recovery', 'hard']],
    [['gunman', 'damage'], ['runner', 'recovery']],
    [['runner', 'damage'], ['runner', 'health']],
    [['gunman', 'damage'], ['runner', 'recovery', 'medium']]
  ], [
    [['runner', 'health'], ['runner', 'speed'], ['runner', 'damage', 'medium']],
    [['gunman', 'damage'], ['gunman', 'damage'], ['runner', 'recovery']],
    [['runner', 'recovery'], ['runner', 'damage'], ['runner', 'health', 'hard']],
    [['gunman', 'damage'], ['runner', 'health'], ['runner', 'recovery', 'medium']]
  ], [
    [['gunman', 'damage'], ['runner', 'health'], ['runner', 'speed'], ['gunman', 'damage', 'medium']],
    [['gunman', 'damage'], ['gunman', 'damage'], ['runner', 'health'], ['runner', 'recovery']],
    [['gunman', 'damage'], ['runner', 'health'], ['runner', 'recovery']],
    [['runner', 'recovery'], ['runner', 'health'], ['runner', 'damage', 'medium'], ['runner', 'damage', 'hard']]
  ]
];

/* ---------- Dice ---------- */

const tenth = value => Math.round(value * 10) / 10;

// The same seed always throws the same numbers
function makeDice(seed) {
  const source = { seed }, throwOne = () => random(source);       // random() is in rules.js
  const dice = {
    chance: part => throwOne() < part,
    size: (least, most) => tenth(least + throwOne() * Math.max(0, most - least)),
    whole: (least, most) => least + Math.floor(throwOne() * (most - least + 1)),
    pick: list => list[Math.floor(throwOne() * list.length)],
    shuffle: list => list.map(one => [throwOne(), one]).sort(([a], [b]) => a - b).map(([, one]) => one)
  };
  return dice;
}

/* ---------- The building blocks ----------
   Every block gets a plot { x, y, w, h, side } and dice, and returns its things. side is -1 for a plot at the left edge of
   the district, 1 at the right edge and 0 in between. A thing with isNook is not a thing but a good place for a chest.
   `least` is how wide the plot must be. Blocks must leave a way of 1.6 metres between their own things. */

const LANE = 1.6;
const wallAt = (x, y, w, h) => ({ kind: 'wall', x: tenth(x), y: tenth(y), w: tenth(w), h: tenth(h) });
const waterAt = (x, y, w, h) => ({ ...wallAt(x, y, w, h), kind: 'water' });
const placed = (kind, x, y, more) => ({ kind, x: tenth(x), y: tenth(y), ...more });
// Houses at the edge of the district stand against it, others anywhere in their plot
const besideStreet = (plot, dice, w) => (plot.side < 0 ? plot.x : plot.side > 0 ? plot.x + plot.w - w : dice.size(plot.x, plot.x + plot.w - w));

const BLOCKS = {
  house: { least: 6, make(plot, dice) {
    const w = dice.size(3.4, Math.min(7, plot.w - 2.4)), h = dice.size(2.4, 3.6);
    return [wallAt(besideStreet(plot, dice, w), dice.size(plot.y, plot.y + plot.h - h), w, h)];
  } },

  // Two houses, one further up than the other
  twins: { least: 8, make(plot, dice) {
    const room = plot.w - LANE - .6, first = dice.size(3, room - 3), second = dice.size(3, room - first), h = dice.size(2.4, 3.2), isUp = dice.chance(.5);
    const up = plot.y, down = plot.y + plot.h - h;
    return [wallAt(plot.x, isUp ? up : down, first, h), wallAt(plot.x + plot.w - second, isUp ? down : up, second, h)];
  } },

  // A narrow way between two long houses
  alley: { least: 8, make(plot, dice) {
    const lane = dice.size(2.6, 3.4), h = dice.size(4, plot.h), y = dice.size(plot.y, plot.y + plot.h - h), left = dice.size(2.2, plot.w - lane - 2.2);
    return [wallAt(plot.x, y, left, h), wallAt(plot.x + left + lane, y, plot.w - lane - left, h)];
  } },

  // Walls around a yard with one gate, and room for a chest at the back
  courtyard: { least: 7, make(plot, dice) {
    const w = dice.size(6.4, Math.min(8.4, plot.w)), h = dice.size(5.6, Math.min(6.8, plot.h)), x = besideStreet(plot, dice, w), y = dice.size(plot.y, plot.y + plot.h - h);
    const gate = 2.2, open = dice.pick(plot.side < 0 ? ['down', 'right'] : plot.side > 0 ? ['down', 'left'] : ['down', 'left', 'right']);
    const walls = [wallAt(x, y, w, 1)], sideHeight = h - 2;
    for (const [name, at] of [['left', x], ['right', x + w - 1]]) {
      if (open !== name) walls.push(wallAt(at, y + 1, 1, sideHeight));
      else if (sideHeight - gate >= 1) walls.push(wallAt(at, y + 1, 1, sideHeight - gate));
    }
    if (open !== 'down') walls.push(wallAt(x, y + h - 1, w, 1));
    else {
      const before = dice.size(1, w - gate - 1);
      walls.push(wallAt(x, y + h - 1, before, 1), wallAt(x + before + gate, y + h - 1, w - before - gate, 1));
    }
    return [...walls, { isNook: true, x: tenth(x + (open === 'left' ? w - 2.4 : 1.2)), y: tenth(y + 1.1) }];
  } },

  // A house around a corner
  corner: { least: 7, make(plot, dice) {
    const w = dice.size(5.4, Math.min(8, plot.w - 1)), x = besideStreet(plot, dice, w), long = dice.size(5, plot.h), isLeft = plot.side ? plot.side < 0 : dice.chance(.5);
    const y = dice.size(plot.y, plot.y + plot.h - long);
    return [wallAt(x, y, w, 2.4), wallAt(isLeft ? x : x + w - 2.4, y + 2.4, 2.4, long - 2.4), { isNook: true, x: tenth(isLeft ? x + 2.6 : x + w - 3.8), y: tenth(y + 2.5) }];
  } },

  // What is left of old walls
  ruin: { least: 6, make(plot, dice) {
    const walls = [];
    for (let n = 0; n < 60 && walls.length < 4; n++) {
      const isWide = dice.chance(.5), long = dice.size(2, 3.6), w = isWide ? long : 1, h = isWide ? 1 : long;
      const wall = wallAt(dice.size(plot.x, plot.x + plot.w - w), dice.size(plot.y, plot.y + plot.h - h), w, h);
      if (!walls.some(other => overlaps(wall, other, LANE))) walls.push(wall);
    }
    return walls;
  } },

  // The stalls of a market. Low, so the wire goes over them.
  stalls: { least: 6, make(plot, dice) {
    const columns = Math.floor((plot.w + 2) / 3.7), rows = dice.whole(2, 3), wide = plot.w / columns, high = plot.h / rows, stalls = [];
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
      if (dice.chance(.2)) continue;
      stalls.push(placed('crate', plot.x + column * wide + dice.size(0, wide - 1.6 - LANE), plot.y + row * high + dice.size(0, high - 1 - LANE)));
    }
    return stalls;
  } },

  kiosk: { least: 6, make(plot, dice) {
    const w = dice.size(2.6, 4), h = dice.size(2, 2.6), x = plot.x + (plot.w - w) / 2, y = plot.y + (plot.h - h) / 2;
    return [wallAt(x, y, w, h), ...dice.shuffle([[-1.8, -1.8], [w + .5, -1.8], [-1.8, h + .5], [w + .5, h + .5]]).slice(0, 2).map(([right, down]) => placed('tree', x + right, y + down))]
      .filter(thing => fitsIn(plot, thing));
  } },

  parking: { least: 6, make(plot, dice) {
    const places = Math.floor((plot.w + LANE) / 3.6), wide = plot.w / places;
    return Array.from({ length: places }, (_, number) => placed('car', plot.x + number * wide + dice.size(0, wide - 1.9 - LANE), dice.size(plot.y, plot.y + plot.h - 4.1), { colour: dice.whole(0, CARS_IN_COLOUR - 1) }))
      .filter((_, number) => number < 2 || dice.chance(.6));
  } },

  park: { least: 6, make(plot, dice) {
    const columns = Math.floor((plot.w + 1) / 3.4), wide = plot.w / columns, high = plot.h / 2, trees = [];
    for (let row = 0; row < 2; row++) for (let column = 0; column < columns; column++) {
      if (dice.chance(.85)) trees.push(placed('tree', plot.x + column * wide + dice.size(0, wide - 1.3 - LANE), plot.y + row * high + dice.size(0, high - 1.3 - LANE)));
    }
    return trees;
  } },

  // Two rows of pillars
  columns: { least: 6, make(plot, dice) {
    const count = Math.floor((plot.w - .9) / 2.7) + 1, step = (plot.w - .9) / (count - 1), space = dice.size(3.4, plot.h - 1), y = dice.size(plot.y, plot.y + plot.h - 1 - space);
    return Array.from({ length: count }, (_, number) => [placed('pillar', plot.x + number * step, y), placed('pillar', plot.x + number * step, y + space)]).flat();
  } },

  church: { least: 11, make(plot, dice) {
    const w = dice.size(7.5, Math.min(11, plot.w - 1)), h = dice.size(3, 3.8), x = besideStreet(plot, dice, w), y = plot.y + 2, tower = dice.size(2.6, 3.4), isLeft = dice.chance(.5);
    const front = y + h + LANE, pillars = [.5, w / 2 - .45, w - 1.4].map(right => placed('pillar', x + right, front));
    return [wallAt(isLeft ? x : x + w - tower, y - 2, tower, 2), wallAt(x, y, w, h), ...pillars.filter(thing => fitsIn(plot, thing))];
  } },

  // Water to go around, or to cross with the wire
  pond: { least: 7, make(plot, dice) {
    const w = dice.size(2.8, 4), h = dice.size(2.6, 4.2), x = dice.size(plot.x + LANE, plot.x + plot.w - w - LANE), y = dice.size(plot.y, plot.y + plot.h - h), at = y + h / 2;
    return [waterAt(x, y, w, h), placed('post', x - .7, at), placed('post', x + w + .7, at)];
  } },

  // Water all around a chest: only the wire gets you there. A district has one of these at most.
  island: { least: 8, isSingle: true, make(plot, dice) {
    const x = plot.x + (plot.w - 5.8) / 2, y = dice.size(plot.y, plot.y + plot.h - 5), isLeft = plot.side ? plot.side > 0 : dice.chance(.5);
    const post = right => placed('post', isLeft ? x + right : x + 5.8 - right, y + 3.1);
    return [
      waterAt(x, y, 5.8, 1.2), waterAt(x, y + 1.2, 1.4, 2.6), waterAt(x + 4.4, y + 1.2, 1.4, 2.6), waterAt(x, y + 3.8, 5.8, 1.2), post(2), post(-.7),
      placed('chest', x + 2.3, y + 1.6), { isIsland: true, x: tenth(x + 1.4), y: tenth(y + 1.2), w: 3, h: 2.6 }
    ];
  } }
};

/* ---------- Free places ---------- */

const sizeOfThing = ({ kind, w, h }) => ({ w: w ?? THINGS[kind].w ?? 0, h: h ?? THINGS[kind].h ?? 0 });
const blockOf = thing => ({ x: thing.x, y: thing.y, ...sizeOfThing(thing) });
const overlaps = (a, b, space = 0) => a.x < b.x + b.w + space && a.x + a.w + space > b.x && a.y < b.y + b.h + space && a.y + a.h + space > b.y;
function fitsIn(plot, thing) {
  const { x, y, w, h } = blockOf(thing);
  return x >= plot.x - .01 && y >= plot.y - .01 && x + w <= plot.x + plot.w + .01 && y + h <= plot.y + plot.h + .01;
}
// The crate that addCrates() in map.js puts in front of a gunman
const crateOf = ({ x, y }) => ({ x: x - .8, y: y + .7, w: 1.6, h: 1 });

// The district while it is being made. `blocks` is everything that is in the way, `people` everybody who can be hit.
const newSite = (width, dice) => ({ width, dice, things: [], blocks: [], people: [], nooks: [], island: null });

function build(site, things) {
  for (const { isNook, isIsland, ...thing } of things) {
    if (isNook) site.nooks.push(thing);
    else if (isIsland) site.island = thing;
    else {
      site.things.push(thing);
      if (THINGS[thing.kind].w) site.blocks.push(blockOf(thing));
    }
  }
}

const isFreeAt = ({ width, blocks }, x, y, space) => x > space && x < width - space && !blocks.some(block => isInside({ x, y }, block, space));

// Throws the dice until somebody of this kind has a good place in the area. isGood checks what else is needed.
function search({ dice, ...site }, kind, area, isGood) {
  for (let n = 0; n < MOST_SEARCHES; n++) {
    const place = { kind, x: dice.size(area.x, area.x + area.w), y: dice.size(area.y, area.y + area.h) };
    if (!isFreeAt(site, place.x, place.y, .9) || !isGood(place)) continue;
    if (kind !== 'gunman') return place;
    // A gunman needs a crate that people can walk around, and room to step aside on both sides
    const crate = crateOf(place);
    if (crate.x < LANE || crate.x + crate.w > site.width - LANE || site.blocks.some(block => overlaps(crate, block, 1.2))) continue;
    if (isFreeAt(site, place.x - PEEK, place.y, .6) && isFreeAt(site, place.x + PEEK, place.y, .6)) return place;
  }
  return null;
}

function settle(site, person) {
  site.things.push(person);
  site.people.push(person);
  if (person.kind === 'gunman') site.blocks.push(crateOf(person));
}

// Puts a gang in a plot, away from the others: who stands close together fights together, see TOGETHER in own-map.js
function placeGang(site, plot, gang) {
  const others = [...site.people], area = { x: plot.x, y: plot.y + .3, w: plot.w, h: plot.h - .6 }, members = [];
  // Gunmen first, they need the most room
  for (const [kind, page, from] of [...gang].sort(([a], [b]) => a.localeCompare(b))) {
    const place = search(site, kind, area, place => others.every(other => distance(place, other) > TOGETHER + .3) &&
      members.every(member => distance(place, member) > (kind === 'gunman' ? 3.5 : 1.6)) && (!members.length || members.some(member => distance(place, member) < TOGETHER - .2)));
    if (!place) return false;
    const person = { ...place, page, ...(from && { from }) };
    members.push(person);
    settle(site, person);
  }
  return true;
}

/* ---------- Streets ---------- */

// Cuts a row into plots, and builds something in each of them
function fillRow(site, top, height, { blocks }, recent, isFirst) {
  const { dice, width } = site, parts = dice.pick([[1, 1, 1], [1, 1, 1], [3, 4, 3], [4, 3, 4], [1, 1], [3, 2], [2, 3]]), all = parts.reduce((sum, part) => sum + part);
  let x = 0;
  return parts.map((part, number) => {
    const wide = part / all * width, side = number === 0 ? -1 : number === parts.length - 1 ? 1 : 0;
    const plot = { x, y: top, w: wide, h: height };
    const inner = { x: x + (side < 0 ? 0 : EDGE), y: top + EDGE, w: wide - (side ? EDGE : 2 * EDGE), h: height - 2 * EDGE, side };
    x += wide;
    const fits = name => BLOCKS[name].least <= inner.w && !recent.includes(name) && !(BLOCKS[name].isSingle && (isFirst || site.island));
    const suitable = blocks.filter(fits), name = suitable.length && dice.chance(.75) ? dice.pick(suitable) : dice.pick(Object.keys(BLOCKS).filter(fits));
    recent.push(name);
    if (recent.length > 4) recent.shift();
    build(site, BLOCKS[name].make(inner, dice));
    return plot;
  });
}

// Something across the whole district, with openings: a wall with gates, or a canal with bridges
function crossing(site, y, high, kind, openings, wide = 4) {
  const { dice, width } = site, part = width / openings, posts = [];
  let x = 0;
  const pieces = Array.from({ length: openings }, (_, number) => dice.size(number * part + 2, (number + 1) * part - 2 - wide)).map(open => {
    const piece = [x, open - x];
    x = open + wide;
    return piece;
  });
  for (const [left, w] of [...pieces, [x, width - x]]) {
    build(site, [kind === 'water' ? waterAt(left, y, w, high) : wallAt(left, y, w, high)]);
    if (kind === 'water' && w > 3) posts.push(placed('post', left + w / 2, y - .7), placed('post', left + w / 2, y + high + .7));
  }
  build(site, posts);
}

// From the safe house up. The last one is the square of the boss.
function planStreets(dice, ownStreets) {
  const rows = dice.pick([[2, 2, 2], [2, 2, 2], [2, 2, 1, 1], [2, 1, 2, 1]]);
  // One street of your own map, but never the first one. No other street looks the same.
  const own = ownStreets.length ? dice.pick(ownStreets) : null, ownPlace = own ? dice.whole(1, rows.length - 1) : -1;
  const looks = dice.shuffle(Object.keys(STREET_KINDS).filter(look => look !== own?.look));
  return rows.map((count, number) => (number === ownPlace ? own : { look: looks[number], title: dice.pick(STREET_KINDS[looks[number]].titles), rows: count }));
}

// Things that nobody has to beat, and somebody on a balcony
function addExtras(site, top, bottom, number) {
  const { dice, people, width } = site, area = { x: 1, y: top + 1, w: width - 2, h: bottom - top - 2 };
  const farFrom = (list, least) => place => list.every(other => distance(place, other) > least);
  const add = (kind, isGood, more) => {
    const place = search(site, kind, area, isGood);
    if (place) settle(site, { ...place, ...more });
  };
  const gang = people.filter(({ kind, y }) => (kind === 'runner' || kind === 'gunman') && y > top && y < bottom);
  if (number && dice.chance(.6)) add('turret', farFrom(people, TOGETHER + .5), { page: 'damage' });
  for (let n = 0; n < 2; n++) add('stash', farFrom(people, 3.2), { page: dice.pick(['health', 'recovery', 'damage']) });
  // A barrel next to somebody, where it is of use
  for (let n = 0; n < 2; n++) add('barrel', place => farFrom(people, 1.5)(place) && gang.some(other => distance(place, other) < 2.3));
  if (!number || !dice.chance(.7)) return;
  const front = wall => ({ x: wall.x, y: wall.y + wall.h, w: wall.w, h: 3 });
  const houses = site.things.filter(thing => thing.kind === 'wall' && thing.y > top && thing.y + thing.h < bottom - 4 && thing.w >= 3 && thing.h >= 2 && !site.blocks.some(block => overlaps(front(thing), block)));
  if (!houses.length) return;
  const house = dice.pick(houses);
  site.things.push({ kind: 'gunman', x: tenth(house.x + house.w / 2), y: tenth(house.y + house.h / 2), page: 'damage' });
}

// A chest in a yard, or else behind a house
function addChest(site, top, bottom) {
  const { dice } = site, isHere = ({ y }) => y > top && y < bottom - 1, size = THINGS.chest;
  const behind = site.things.filter(({ kind, x, y, w }) => kind === 'wall' && w >= 2.4 && y - 3 > top && y < bottom && x >= 0).map(({ x, y, w }) => ({ x: tenth(dice.size(x + .2, x + w - 1.4)), y: tenth(y - .9) }));
  const good = [...dice.shuffle(site.nooks.filter(isHere)), ...dice.shuffle(behind)].find(place => {
    const chest = { ...place, w: size.w, h: size.h }, room = { x: place.x - .2, y: place.y - (behind.includes(place) ? 1.7 : 0), w: 1.6, h: behind.includes(place) ? 2.4 : 2.2 };
    return room.x > .3 && room.x + room.w < site.width - .3 && !site.blocks.some(block => overlaps(behind.includes(place) ? room : chest, block)) && site.people.every(person => !isInside(person, chest, .9));
  });
  if (good) build(site, [placed('chest', good.x, good.y)]);
  return Boolean(good);
}

/* ---------- Streets of your own map ----------
   Every street of a map from the map maker can be a building block, except the one of the boss. */

function streetsOfMap(file) {
  if (!file) return [];
  const bottom = file.height - SAFE_HEIGHT, borders = file.things.filter(({ kind }) => kind === 'border').sort((a, b) => b.y - a.y);
  return borders.map(({ y: top }, number) => {
    const { look, name } = number ? borders[number - 1] : { look: file.look, name: file.streetName }, end = borders[number - 1]?.y ?? bottom, things = [];
    for (const thing of file.things) {
      const { h } = sizeOfThing(thing);
      if (thing.kind === 'border' || thing.kind === 'collector') continue;
      if (THINGS[thing.kind].grows) {            // a wall can be in two streets
        const from = Math.max(top, thing.y), to = Math.min(end, thing.y + h);
        if (to - from > .2) things.push({ ...thing, y: from - top, h: to - from });
      } else if (thing.y + h / 2 >= top && thing.y + h / 2 < end) things.push({ ...thing, y: between(0, thing.y - top, end - top - h) });
    }
    return { look, name, own: { width: file.width, height: end - top, things } };
  }).filter(({ own }) => own.height >= OWN_STREET.least && own.height <= OWN_STREET.most);
}

function buildOwnStreet(site, top, { width, height, things }) {
  const left = tenth((site.width - width) / 2);
  if (left > .5) build(site, [wallAt(0, top, left, height), wallAt(site.width - left, top, left, height)]);
  for (const { ...thing } of things) {
    Object.assign(thing, { x: thing.x + left, y: thing.y + top });
    if (isEnemy(thing)) { site.things.push(thing); site.people.push(thing); }
    else build(site, [thing]);
  }
}

/* ---------- The whole district ---------- */

const SQUARES = [                              // what stands on the square of the boss: [kind, from the middle, from the top]
  [['tree', -4.4, 4.4], ['tree', 3.1, 4.4], ['tree', -4.4, 11.4], ['tree', 3.1, 11.4]],
  [['pillar', -6, 3], ['pillar', 5.1, 3], ['pillar', -8, 8], ['pillar', 7.1, 8], ['pillar', -6, 13], ['pillar', 5.1, 13]],
  [['wall', -7.5, 8, 3, 2.4], ['wall', 4.5, 8, 3, 2.4], ['tree', -4, 13], ['tree', 2.7, 13]],
  [['car', -7, 3], ['car', 5.1, 9], ['tree', -5, 11.6], ['tree', 4, 4]],
  [['water', -9, 6, 3.4, 5], ['water', 5.6, 6, 3.4, 5], ['pillar', -3.6, 12], ['pillar', 2.7, 12]]
];

// Everything is first drawn with y = 0 at the gate of the safe house, going up into the minus. That way the height
// can follow from what is built. Returns null when somebody did not fit.
function drawDistrict(dice, ownStreets) {
  const streets = planStreets(dice, ownStreets), width = Math.max(DISTRICT_WIDTH, ...streets.map(({ own }) => own?.width ?? 0)), site = newSite(width, dice);
  const recent = [], borders = [], middle = width / 2, half = 2.2, crossed = dice.whole(0, streets.length);      // at most one street has a crossing in the middle
  let y = 0;
  const gate = openings => { crossing(site, y - EDGE - 2, 2, 'wall', openings); y -= 2 + 2 * EDGE; return y + EDGE + 1; };

  build(site, [wallAt(0, -1, middle - half, 1), wallAt(middle + half, -1, middle - half, 1)]);       // the gate of the safe house
  y -= 1 + EDGE;
  for (const [number, street] of streets.entries()) {
    const bottom = number ? borders[number - 1] : 0, strength = Math.min(2, streets.length < 4 ? number : Math.round(number * 3 / streets.length));
    if (street.own) {
      const { own } = street;
      y -= EDGE + own.height;
      buildOwnStreet(site, y, own);
      y -= EDGE;
    } else {
      const plots = [];
      for (let row = 0; row < street.rows; row++) {
        const height = dice.size(8.4, 9.8);
        y -= height;
        plots.push(...fillRow(site, y, height, STREET_KINDS[street.look], recent, !number));
        if (row === 0 && crossed === number && street.rows > 1) {
          const isCanal = street.look === 'quayStreet' || dice.chance(.5), high = isCanal ? dice.size(2.2, 3) : 1;
          crossing(site, y - EDGE - high, high, isCanal ? 'water' : 'wall', 2, 3.4);
          y -= high + 2 * EDGE;
        }
      }
      const gangs = GANGS[strength].slice(0, street.rows === 1 ? 3 : 4), places = dice.shuffle(plots);
      // First the plot that got no gang yet. One that is too full passes it on to the next.
      for (const gang of gangs) {
        const place = places.findIndex(plot => placeGang(site, plot, gang));
        if (place === -1) return null;
        places.push(...places.splice(place, 1));
      }
    }
    // To the next street through a gate, or just across the border. The square always has a gate.
    const isLast = number === streets.length - 1;
    const top = isLast || dice.chance(.5) ? gate(isLast ? 1 : dice.whole(1, 2)) : y;
    borders.push(top);
    if (top === y) build(site, [placed('pillar', 0, top - .5), placed('pillar', width - .9, top - .5)].filter(pillar => !site.people.some(person => isInside(person, blockOf(pillar), .9))));
    if (street.own) continue;
    if (!addChest(site, top, bottom) && !number) return null;
    addExtras(site, y, bottom, number);
  }

  const high = 16;
  y -= high;
  build(site, dice.pick(SQUARES).map(([kind, right, down, w, h]) => placed(kind, middle + right, y + down, { ...(w && { w, h }), ...(kind === 'car' && { colour: dice.whole(0, CARS_IN_COLOUR - 1) }) })));
  site.things.push(placed('barrel', middle - 9.6, y + 12.4), placed('barrel', middle + 9.6, y + 12.4), placed('collector', middle, y + 6.6));

  const moved = thing => ({ ...thing, y: tenth(thing.y - y) }), [first] = streets, height = tenth(-y) + SAFE_HEIGHT;
  const rounded = Math.ceil(height * 2) / 2, extra = rounded - height;       // the squares of makeRoutes() are half a metre
  const down = thing => { const place = moved(thing); return { ...place, y: tenth(place.y + extra) }; };
  return {
    file: {
      name: undefined, width, height: rounded, look: first.look, things: [
        ...site.things.map(down),
        ...borders.map((top, number) => ({ kind: 'border', ...down({ y: top }), look: streets[number + 1]?.look ?? 'towerSquare', name: streets[number + 1]?.name }))
      ]
    },
    island: site.island && down(site.island), titles: [...streets.map(({ title }) => title), 'towerSquare']
  };
}

// Stricter than checkMap(), where the wire may take the hero across water: can the hero walk to everybody, to every place
// where a gunman steps aside to shoot, and to every chest, except the one on the island?
function isAllInReach(map, island) {
  const { steps, across } = makeRoutes(makeWorld(map, { level: 'expert' }), map.start);
  const isReached = area => steps.some((count, square) => count > 0 && isInside({ x: (square % across + .5) * SQUARE, y: (Math.floor(square / across) + .5) * SQUARE }, area));
  const around = ({ x, y, w = 0, h = 0 }, space) => ({ x: x - space, y: y - space, w: w + 2 * space, h: h + 2 * space });
  return map.chests.every(chest => (island && isInside(chest, island)) || isReached(around(chest, .9))) &&
    map.groups.every(({ enemies }) => enemies.every(({ x, y, cover = 0, perch }) => perch !== undefined || [x, x + cover * PEEK].every(place => isReached(around({ x: place, y }, .5)))));
}

// The map of a district, ready for makeWorld() in rules.js. ownMap is a map file from the map maker, or nothing.
function makeDistrict(number, ownMap = null) {
  const ownStreets = streetsOfMap(ownMap);
  for (let n = 0; ; n++) {
    // When the street of your own map does not fit anywhere, the district goes without it
    const dice = makeDice(Math.imul(number, 7919) + n * 104729), drawn = drawDistrict(dice, n < MOST_TRIES ? ownStreets : []);
    if (!drawn || checkMap(drawn.file).length) continue;
    const { file, island, titles } = drawn, map = buildMap(file);
    if (n < MOST_TRIES && !isAllInReach(map, island)) continue;
    const blocks = [...map.walls, ...map.water, ...map.low, ...map.chests];
    const wet = Array.from({ length: 30 }, () => [dice.size(1, file.width - 3), dice.size(1, file.height - 3), dice.whole(13, 20)]);
    return {
      ...map, ...(island && { island }), streets: map.streets.map((street, place) => ({ ...street, title: titles[place] })),
      puddles: wet.filter(([x, y]) => !blocks.some(block => isInside({ x: x + .6, y: y + .3 }, block, .9))).slice(0, 14),
      drains: map.streets.map(({ top }) => top + 3).filter(y => !blocks.some(block => isInside({ x: file.width / 2, y }, block, .5)))
    };
  }
}

const newNumber = () => 1 + Math.floor(Math.random() * DISTRICTS);

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') Object.assign(module.exports, { DISTRICTS, BLOCKS, makeDistrict, streetsOfMap });
