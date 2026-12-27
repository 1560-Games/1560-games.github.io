/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  district.js: districts that the game makes itself, from building blocks. It never touches the page.

  A district has a number, and the same number always gives the same district. So only that number is saved.
  It is made in the same way as you would do it in the map maker, as a list of things (see own-map.js):
    1. planStreets()   the streets: how they follow each other (LAYOUTS), and what they look like
    2. separate()      a row of houses between two streets, with one gate to the next street
    3. fillStreet()    every street is cut into plots, and each plot gets a building block from BLOCKS
    4. placeGang()     enemies look for a free place in a plot
    5. isAllInReach()  a walk to every enemy. If somebody or a chest cannot be reached, everything starts over with other dice.
  Sizes are in metres. x goes from left to right, y from the top to the safe house at the bottom.
*/

const DISTRICTS = 9999, DISTRICT_WIDTH = 40;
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
const newSite = (width, height, dice) => ({ width, height, dice, things: [], blocks: [], people: [], nooks: [], gates: [], stations: [], island: null });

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
    if (crate.x < LANE || crate.x + crate.w > site.width - LANE || crate.y + crate.h > site.height - LANE || site.blocks.some(block => overlaps(crate, block, 1.2))) continue;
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
  const others = [...site.people], area = shrink(plot, .3), members = [];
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

/* ---------- How the streets follow each other ----------
   A layout gives the rectangles of the streets in the order in which you walk through them, and the square of the boss as the last one.
   Here `up` counts from the safe house, so the first street is at 0. Every layout can also be the other way around, in a mirror.
   isAcross: the street goes sideways. All sizes are whole or half metres, because the squares of makeRoutes() are half a metre. */

const THICK = 2;                               // the row of houses between two streets, half of it in each
const GATE = 4;                                // how wide the opening in it is
const SQUARE_HEIGHT = 16;                      // what SQUARES needs
const FROM_SIDE = 7;                           // how far from the side the door of the safe house is
const halves = (dice, least, most) => dice.whole(least * 2, most * 2) / 2;

const LAYOUTS = {
  // Around the square, and at the end into it
  spiral: { least: 4, most: 4, make(dice) {
    const thick = halves(dice, 13.5, 14.5), square = halves(dice, 23, 25), long = thick + square;
    return [
      { x: 0, up: 0, w: long, h: thick, isAcross: true }, { x: long, up: 0, w: thick, h: long },
      { x: thick, up: long, w: long, h: thick, isAcross: true }, { x: 0, up: thick, w: thick, h: long },
      { x: thick, up: thick, w: square, h: square }
    ];
  } },

  // To the right, to the left, to the right
  zigzag: { least: 3, most: 4, make(dice, streets, width) {
    let up = 0;
    const rows = streets.map(({ own }) => {
      const h = own ? heightFor(own) : halves(dice, 13.5, 14.5), row = { x: 0, up, w: width, h, isAcross: true };
      up += h;
      return row;
    });
    return [...rows, { x: 0, up, w: width, h: SQUARE_HEIGHT + THICK / 2 }];
  } },

  // First a zigzag, and then up and around the square
  hook: { least: 4, most: 4, ownPlace: 1, make(dice, [, second], width) {
    const thick = halves(dice, 13.5, 14.5), high = second.own ? heightFor(second.own) : halves(dice, 13.5, 14.5), square = halves(dice, 21, 23), up = thick + high;
    return [
      { x: 0, up: 0, w: width, h: thick, isAcross: true }, { x: 0, up: thick, w: width, h: high, isAcross: true },
      { x: 0, up, w: thick, h: square + thick }, { x: thick, up: up + square, w: width - thick, h: thick, isAcross: true },
      { x: thick, up, w: width - thick, h: square }
    ];
  } }
};
const heightFor = own => Math.ceil((own.height + THICK + 4 * EDGE) * 2) / 2;

// Chooses the streets and where they go: { width, height, streets, square }. In each of them `area` is its rectangle.
function planStreets(dice, ownStreets) {
  // One street of your own map, but never the first one. No other street looks the same.
  const own = ownStreets.length ? dice.pick(ownStreets) : null, layout = LAYOUTS[dice.pick(own ? ['zigzag', 'hook'] : ['spiral', 'spiral', 'zigzag', 'hook'])];
  const count = dice.whole(layout.least, layout.most), ownPlace = own ? layout.ownPlace ?? dice.whole(1, count - 1) : -1;
  const looks = dice.shuffle(Object.keys(STREET_KINDS).filter(look => look !== own?.look));
  const streets = Array.from({ length: count }, (_, number) => (number === ownPlace ? own : { look: looks[number], title: dice.pick(STREET_KINDS[looks[number]].titles) }));
  const places = layout.make(dice, streets, Math.max(DISTRICT_WIDTH, own?.own.width ?? 0));
  const width = Math.max(...places.map(({ x, w }) => x + w)), height = Math.max(...places.map(({ up, h }) => up + h)), isMirrored = dice.chance(.5);
  const all = places.map(({ x, up, w, h, isAcross = false }, number) =>
    ({ ...(streets[number] ?? { look: 'towerSquare', title: 'towerSquare' }), isAcross, area: { x: isMirrored ? width - x - w : x, y: height - up - h, w, h } }));
  return { width, height, streets: all.slice(0, -1), square: all.at(-1), door: isMirrored ? width - FROM_SIDE : FROM_SIDE };
}

/* ---------- Between the streets ---------- */

// The line that two rectangles share: { isUpright, at, from, to }, or null
function sharedSide(a, b) {
  const from = { x: Math.max(a.x, b.x), y: Math.max(a.y, b.y) }, to = { x: Math.min(a.x + a.w, b.x + b.w), y: Math.min(a.y + a.h, b.y + b.h) };
  if (from.x === to.x && to.y > from.y) return { isUpright: true, at: from.x, from: from.y, to: to.y };
  if (from.y === to.y && to.x > from.x) return { isUpright: false, at: from.y, from: from.x, to: to.x };
  return null;
}

// Houses or a canal along a line, with an opening of `wide` metres. `at` is the middle of its thickness.
function barrier(site, kind, { isUpright, at, from, to }, thick, open = null, wide = GATE) {
  const { dice } = site, make = kind === 'water' ? waterAt : wallAt;
  const pieces = open === null ? [[from, to]] : [[from, open], [open + wide, to]];
  for (const [start, end] of pieces) {
    // From top to bottom it is a row of separate houses, or it would be one endless roof
    const count = kind === 'wall' && isUpright && thick > 1 ? Math.max(1, Math.round((end - start) / dice.size(5, 8))) : 1, long = (end - start) / count;
    for (let n = 0; n < count; n++) {
      const place = start + n * long;
      build(site, [isUpright ? make(at - thick / 2, place, thick, long) : make(place, at - thick / 2, long, thick)]);
    }
    if (kind !== 'water' || end - start < 2) continue;
    const middle = (start + end) / 2;
    build(site, [-1, 1].map(side => (isUpright ? placed('post', at + side * (thick / 2 + .7), middle) : placed('post', middle, at + side * (thick / 2 + .7)))));
  }
}

// Where a street of your own map begins and ends, because it can be narrower than the district
const ownSides = ({ own }, area) => (own ? [area.x + (area.w - own.width) / 2, area.x + (area.w + own.width) / 2] : [area.x, area.x + area.w]);

// Houses between all streets that lie next to each other. There is only a gate to the next street, at the far end:
// that way you walk through the whole street.
function separate(site, streets, door) {
  let last = door;
  for (const [number, street] of streets.entries()) for (let other = number + 1; other < streets.length; other++) {
    const next = streets[other], side = sharedSide(street.area, next.area);
    if (!side) continue;
    let open = null;
    if (other === number + 1) {
      const [start, end] = side.isUpright ? [side.from, side.to] : [street, next].map(one => ownSides(one, one.area)).reduce(([a, b], [c, d]) => [Math.max(a, c), Math.min(b, d)]);
      const least = Math.max(start, side.from) + THICK / 2 + EDGE, most = Math.min(end, side.to) - THICK / 2 - EDGE - GATE, before = side.isUpright ? last.y : last.x;
      const more = site.dice.size(0, Math.min(3, most - least));
      open = tenth(Math.abs(before - least) > Math.abs(before - most) ? least + more : most - more);
      last = side.isUpright ? { x: side.at, y: open + GATE / 2 } : { x: open + GATE / 2, y: side.at };
      site.gates.push({ ...last, isUpright: side.isUpright });
    }
    barrier(site, 'wall', side, THICK, open);
  }
}

/* ---------- Streets ---------- */

const shrink = ({ x, y, w, h }, by) => ({ x: x + by, y: y + by, w: w - 2 * by, h: h - 2 * by });

// The part of a street between the houses, with room to walk along them. At the left and right end of the district there is
// no such room, because the houses there stand against the side.
function insideOf({ width, height }, { x, y, w, h }) {
  const wall = THICK / 2 + EDGE, left = x ? wall : 0, right = x + w < width ? wall : 0, top = y ? wall : EDGE, bottom = y + h < height ? wall : EDGE;
  return { x: x + left, y: y + top, w: w - left - right, h: h - top - bottom };
}

// Cuts a street into plots from one end to the other, and builds something in each of them. With `isCrossed` there is a wall
// or a canal across the middle. Returns the plots.
function fillStreet(site, { area, isAcross, look }, recent, isFirst, isCrossed) {
  const { dice, width } = site, inside = insideOf(site, area), isCanal = look === 'quayStreet' || dice.chance(.5), high = isCanal ? dice.size(2.2, 3) : 1;
  const room = (isAcross ? inside.w : inside.h) - (isCrossed ? high + 2 * EDGE : 0), count = Math.round(room / (isAcross ? 11.3 : 9.6)), crossedAt = isCrossed ? dice.whole(1, count - 1) : -1;
  const parts = Array.from({ length: count }, () => (isAcross ? dice.size(1, 1.25) : 1)), all = parts.reduce((sum, part) => sum + part);
  let at = isAcross ? inside.x : inside.y;
  return parts.map((part, number) => {
    if (number === crossedAt) {
      const line = isAcross ? { from: area.y ? area.y + 1 : 0, to: area.y + area.h < site.height ? area.y + area.h - 1 : site.height } : { from: area.x ? area.x + 1 : 0, to: area.x + area.w < width ? area.x + area.w - 1 : width };
      const wide = 3.4, open = tenth(dice.size(line.from + 1.5, line.to - 1.5 - wide));
      barrier(site, isCanal ? 'water' : 'wall', { isUpright: isAcross, at: at + EDGE + high / 2, ...line }, high, open, wide);
      at += high + 2 * EDGE;
    }
    const size = part / all * room, plot = isAcross ? { x: at, y: inside.y, w: size, h: inside.h } : { x: inside.x, y: at, w: inside.w, h: size };
    at += size;
    const side = plot.x < .1 ? -1 : plot.x + plot.w > width - .1 ? 1 : 0;
    const inner = { x: plot.x + (side < 0 ? 0 : EDGE), y: plot.y + EDGE, w: plot.w - (side ? EDGE : 2 * EDGE), h: plot.h - 2 * EDGE, side };
    const fits = name => BLOCKS[name].least <= inner.w && !recent.includes(name) && !(BLOCKS[name].isSingle && (isFirst || site.island)), { blocks } = STREET_KINDS[look];
    const suitable = blocks.filter(fits), name = suitable.length && dice.chance(.75) ? dice.pick(suitable) : dice.pick(Object.keys(BLOCKS).filter(fits));
    recent.push(name);
    if (recent.length > 4) recent.shift();
    build(site, BLOCKS[name].make(inner, dice));
    return plot;
  });
}

// The entrance of the metro is in the houses at the top of a street, away from its gate and as far from the enemies as possible.
// x is the middle of the entrance, and y the foot of the wall.
function addStation(site, street, number) {
  const { area } = street, [start, end] = ownSides(street, area), y = area.y ? area.y + THICK / 2 : 0, places = [];
  const isFree = x => site.gates.every(gate => gate.isUpright || Math.abs(gate.y - area.y) > .1 || Math.abs(gate.x - x) > GATE / 2 + 1.6);
  for (let x = start + 2.6; x <= end - 2.6; x += .5) if (isFree(x)) places.push({ x: tenth(x), y, street: number });
  const room = place => Math.min(8, ...site.people.map(person => distance(person, stopOf(place))));
  site.stations.push(places.reduce((best, place) => (room(place) > room(best) ? place : best)));
}

// Things that nobody has to beat, and somebody on a balcony
function addExtras(site, street, number) {
  const { dice, people } = site, area = shrink(insideOf(site, street), .5), isHere = thing => isInside(thing, street);
  const farFrom = (list, least) => place => list.every(other => distance(place, other) > least);
  const add = (kind, isGood, more) => {
    const place = search(site, kind, area, isGood);
    if (place) settle(site, { ...place, ...more });
  };
  const gang = people.filter(({ kind, x, y }) => (kind === 'runner' || kind === 'gunman') && isHere({ x, y }));
  if (number && dice.chance(.6)) add('turret', farFrom(people, TOGETHER + .5), { page: 'damage' });
  for (let n = 0; n < 2; n++) add('stash', farFrom(people, 3.2), { page: dice.pick(['health', 'recovery', 'damage']) });
  // A barrel next to somebody, where it is of use
  for (let n = 0; n < 2; n++) add('barrel', place => farFrom(people, 1.5)(place) && gang.some(other => distance(place, other) < 2.3));
  if (!number || !dice.chance(.7)) return;
  const front = wall => ({ x: wall.x, y: wall.y + wall.h, w: wall.w, h: 3 });
  const houses = site.things.filter(thing => thing.kind === 'wall' && isInside({ x: thing.x + thing.w / 2, y: thing.y }, street) && thing.y > street.y + THICK && thing.y + thing.h < street.y + street.h - 4 && thing.w >= 3 && thing.h >= 2 && !site.blocks.some(block => overlaps(front(thing), block)));
  if (!houses.length) return;
  const house = dice.pick(houses);
  site.things.push({ kind: 'gunman', x: tenth(house.x + house.w / 2), y: tenth(house.y + house.h / 2), page: 'damage' });
}

// A chest in a yard, or else behind a house
function addChest(site, street) {
  const { dice } = site, isHere = place => isInside(place, street), size = THINGS.chest;
  const behind = site.things.filter(({ kind, x, y, w }) => kind === 'wall' && w >= 2.4 && isHere({ x: x + w / 2, y: y - 3 }) && isHere({ x: x + w / 2, y })).map(({ x, y, w }) => ({ x: tenth(dice.size(x + .2, x + w - 1.4)), y: tenth(y - .9) }));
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

function buildOwnStreet(site, area, { width, height, things }) {
  const left = tenth((site.width - width) / 2), top = tenth(area.y + THICK / 2 + 2 * EDGE), inside = { y: area.y + THICK / 2, h: area.h - THICK };
  if (left > .5) build(site, [wallAt(0, inside.y, left, inside.h), wallAt(site.width - left, inside.y, left, inside.h)]);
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

// Returns the map file with everything in it and the plan for buildMap(), or null when somebody did not fit
function drawDistrict(dice, ownStreets) {
  const { width, height, streets, square, door } = planStreets(dice, ownStreets), site = newSite(width, height, dice), all = [...streets, square];
  const recent = [], crossed = dice.whole(0, streets.length);           // at most one street has a crossing in the middle
  separate(site, all, { x: door, y: height });
  for (const [number, street] of streets.entries()) {
    const { area, own } = street, strength = Math.min(2, streets.length < 4 ? number : Math.round(number * 3 / streets.length));
    if (own) buildOwnStreet(site, area, own);
    else {
      const plots = fillStreet(site, street, recent, !number, crossed === number), places = dice.shuffle(plots);
      // First the plot that got no gang yet. One that is too full passes it on to the next.
      for (const gang of GANGS[strength].slice(0, Math.min(4, plots.length + 1))) {
        const place = places.findIndex(plot => placeGang(site, plot, gang));
        if (place === -1) return null;
        places.push(...places.splice(place, 1));
      }
      if (!addChest(site, area) && !number) return null;
      addExtras(site, area, number);
    }
    addStation(site, street, number);
  }

  const { x, y, w, h } = square.area, middle = x + w / 2, top = y + (y ? (h - SQUARE_HEIGHT) / 2 : 0);
  build(site, dice.pick(SQUARES).map(([kind, right, down, w, h]) => placed(kind, middle + right, top + down, { ...(w && { w, h }), ...(kind === 'car' && { colour: dice.whole(0, CARS_IN_COLOUR - 1) }) })));
  for (const boss of [placed('barrel', middle - 9.4, top + 12.4), placed('barrel', middle + 9.4, top + 12.4), placed('collector', middle, top + 6.6)]) settle(site, boss);
  addStation(site, square, streets.length);

  const { things, stations, island, gates } = site;
  return { file: { width, height: height + SAFE_HEIGHT, things }, plan: { streets: all, start: { x: door, y: height + SAFE_HEIGHT - 2.5 } }, stations, island, gates };
}

// Stricter than checkMap() in own-map.js, where the wire may take the hero across water: can the hero walk to everybody, to every place
// where a gunman steps aside to shoot, and to every chest and station, except the chest on the island?
function isAllInReach(map, island) {
  const routes = makeRoutes(makeWorld(map, { level: 'expert' }), map.start), { steps, across } = routes;
  const isReached = area => steps.some((count, square) => count > 0 && isInside({ x: (square % across + .5) * SQUARE, y: (Math.floor(square / across) + .5) * SQUARE }, area));
  const around = ({ x, y, w = 0, h = 0 }, space) => ({ x: x - space, y: y - space, w: w + 2 * space, h: h + 2 * space });
  return map.stations.every(station => stepsTo(routes, stopOf(station)) < Infinity) && map.chests.every(chest => (island && isInside(chest, island)) || isReached(around(chest, .9))) &&
    map.groups.every(({ enemies }) => enemies.every(({ x, y, cover = 0, perch }) => perch !== undefined || [x, x + cover * PEEK].every(place => isReached(around({ x: place, y }, .5)))));
}

// The map of a district, ready for makeWorld() in rules.js. ownMap is a map file from the map maker, or nothing.
function makeDistrict(number, ownMap = null) {
  const ownStreets = streetsOfMap(ownMap);
  for (let n = 0; ; n++) {
    // When the street of your own map does not fit anywhere, the district goes without it
    const dice = makeDice(Math.imul(number, 7919) + n * 104729), drawn = drawDistrict(dice, n < MOST_TRIES ? ownStreets : []);
    if (!drawn) continue;
    const { file, plan, stations, island, gates } = drawn, map = { ...buildMap(file, plan), stations, gates, ...(island && { island }) };
    if (!isAllInReach(map, island)) continue;
    const blocks = [...map.walls, ...map.water, ...map.low, ...map.chests], isFree = (x, y, space) => !blocks.some(block => isInside({ x, y }, block, space));
    const wet = Array.from({ length: 40 }, () => [dice.size(1, file.width - 3), dice.size(1, map.safeFrom - 2), dice.whole(13, 20)]);
    return {
      ...map, puddles: wet.filter(([x, y]) => isFree(x + .6, y + .3, .9)).slice(0, 20),
      drains: map.streets.map(({ area }) => [area.x + area.w / 2, area.y + area.h / 2]).filter(([x, y]) => isFree(x, y, .5))
    };
  }
}

const newNumber = () => 1 + Math.floor(Math.random() * DISTRICTS);

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') Object.assign(module.exports, { DISTRICTS, BLOCKS, makeDistrict, streetsOfMap });
