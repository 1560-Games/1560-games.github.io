/*
  Roads and Ramparts, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-tile.js: draws the tiles as SVG. There are no pictures in this game: every tile is drawn from its description in
  rules.js. A tile is 100 by 100. The land turns with the tile, but houses, mills and flags always stand upright.
*/

const MIDDLES = [[50, 0], [100, 50], [50, 100], [0, 50]];       // the middle of each side: up, right, down, left
const CORNERS = [[0, 0], [100, 0], [100, 100], [0, 100]];       // the corner where each side starts, clockwise

const numberText = value => String(Math.round(value * 10) / 10);
const at = ([x, y]) => `${numberText(x)} ${numberText(y)}`;
const between = ([x1, y1], [x2, y2], part) => [x1 + (x2 - x1) * part, y1 + (y2 - y1) * part];
// Turns a point a number of quarters clockwise around the middle of the tile
function turned([x, y], quarters) {
  for (let i = 0; i < (quarters + 4) % 4; i++) [x, y] = [100 - y, x];
  return [x, y];
}

/* ---------- Towns ----------
   A town goes along its sides from corner to corner. Between them a wall bends inwards, over one, two or three
   sides without town. */

// The pieces of wall: { from, to, one, two, sides, gate }. one and two are the control points of the curve
function wallsOf(sides) {
  const walls = [];
  for (let side = 0; side < 4; side++) {
    if (!sides.includes(side) || sides.includes((side + 1) % 4)) continue;
    const free = [];
    for (let next = (side + 1) % 4; !sides.includes(next); next = (next + 1) % 4) free.push(next);
    const from = CORNERS[(side + 1) % 4], to = CORNERS[(side + 1 + free.length) % 4], deep = free.length === 3 ? .8 : .56;
    let one = between(from, [50, 50], deep), two = between(to, [50, 50], deep);
    if (free.length === 2) {
      // Straight from corner to corner would leave little room for a road, so this wall bends towards the town
      const corner = CORNERS[side], pull = point => between(point, corner, .3);
      one = pull(between(from, to, .3));
      two = pull(between(from, to, .7));
    }
    const gate = [0, 1].map(i => (from[i] + 3 * one[i] + 3 * two[i] + to[i]) / 8);
    walls.push({ from, to, one, two, sides: free, gate });
  }
  return walls;
}

function townPath(sides) {
  const walls = wallsOf(sides);
  if (!walls.length) return 'M0 0H100V100H0Z';
  let path = '', here = null;
  // From wall to wall, along the corners of the tile
  let wall = walls[0];
  for (const _ of walls) {
    path += here ? `L${at(wall.from)}` : `M${at(wall.from)}`;
    path += `C${at(wall.one)} ${at(wall.two)} ${at(wall.to)}`;
    let corner = CORNERS.indexOf(wall.to);
    here = wall.to;
    while (sides.includes(corner)) { corner = (corner + 1) % 4; path += `L${at(CORNERS[corner])}`; }
    wall = walls.find(({ from }) => from === CORNERS[corner]);
  }
  return path + 'Z';
}

// Where the houses stand, for a town at the top, and so on. The belfry comes in place of the nearest house
const HOUSES = {
  1: [[30, 15], [50, 21], [70, 15]],
  2: [[42, 13], [62, 17], [84, 15], [64, 36], [85, 38], [89, 62]],
  0: [[28, 16], [50, 18], [72, 16], [38, 38], [62, 38], [38, 62], [62, 62], [28, 88], [50, 88], [72, 88]],
  3: [[17, 18], [39, 16], [61, 16], [83, 18], [17, 42], [40, 40], [62, 40], [83, 42], [13, 68], [87, 68]],
  4: [[18, 20], [40, 18], [62, 18], [82, 20], [18, 44], [82, 44], [18, 68], [40, 70], [62, 70], [82, 68], [30, 92], [52, 93], [73, 92]]
};
const BELFRIES = { 2: [74, 30], 0: [50, 54], 3: [50, 44], 4: [50, 52] };

// Which drawing, and how far to turn it. Two opposite sides are number 0
function townForm(sides) {
  const isOpposite = sides.length === 2 && (sides[1] - sides[0]) % 2 === 0;
  const first = sides.length === 4 ? 0 : sides.find(side => !sides.includes((side + 3) % 4));
  // Three sides are drawn as left, up, right, so their first side is the left one
  return { form: isOpposite ? 0 : sides.length, quarters: isOpposite ? sides[0] : sides.length === 3 ? first + 1 : first };
}

/* ---------- Roads and water ---------- */

// The line of a road or canal, and a point on it where a flag can stand
function lineOf(tile, part) {
  const from = MIDDLES[part.sides[0]], { end } = part;
  if (!end) {
    const to = MIDDLES[part.sides[1]], isStraight = (part.sides[1] - part.sides[0]) % 2 === 0;
    const isCrossing = tile.water && tile.parts.some(({ kind }) => kind === 'road');
    // A straight road next to a town bends a little away from it
    const town = isStraight && !isCrossing && tile.parts.find(({ kind }) => kind === 'town'), towns = tile.parts.filter(({ kind }) => kind === 'town').length;
    if (!town || towns > 1) return { path: `M${at(from)}Q50 50 ${at(to)}`, flag: isCrossing && isStraight ? between(from, [50, 50], .45) : [0, 1].map(i => (from[i] + 100 + to[i]) / 4) };
    const middle = between([50, 50], MIDDLES[(town.sides[0] + 2) % 4], .14);
    const before = middle.map((value, i) => value - (to[i] - from[i]) * .2), after = middle.map((value, i) => value + (to[i] - from[i]) * .2);
    return { path: `M${at(from)}C${at(between(from, [50, 50], .5))} ${at(before)} ${at(middle)}S${at(between(to, [50, 50], .5))} ${at(to)}`, flag: middle };
  }
  if (end === '^') {
    const town = tile.parts.find(({ kind }) => kind === 'town'), { gate, sides } = wallsOf(town.sides).find(wall => wall.sides.includes(part.sides[0]));
    // Straight in, or with a bend when the road comes from aside
    const isAhead = sides.length < 3 || part.sides[0] === (town.sides[0] + 2) % 4, by = isAhead ? between(from, [50, 50], .7) : between([50, 50], MIDDLES[(town.sides[0] + 2) % 4], .3);
    return { path: `M${at(from)}Q${at(by)} ${at(gate)}`, flag: isAhead ? between(from, gate, .45) : [0, 1].map(i => (from[i] + 2 * by[i] + gate[i]) / 4), gate };
  }
  const to = end === '.' && part.kind === 'road' ? between([50, 50], from, .3) : [50, 50];
  return { path: `M${at(from)}L${at(to)}`, flag: between(from, [50, 50], end === '+' ? .34 : .4) };
}

/* ---------- Things that stand upright. Each is drawn around its foot, at 0, 0 ---------- */

// A house with steps along its roof
const house = tint => `<path class="h${tint}" d="M-8 0V-9H-6V-12H-4V-15H-2V-18H2V-15H4V-12H6V-9H8V0Z"/><path class="window" d="M-4.5 -8h3v3.5h-3zM1.5 -8h3v3.5h-3z"/><path class="door" d="M-1.5 0v-3.5h3V0z"/>`;
const belfry = '<path class="tower" d="M-8 0V-27H-10V-31H10V-27H8V0Z"/><path class="roof" d="M-8 -31L0 -47L8 -31Z"/><circle class="clock" cy="-22" r="4.6"/><path class="window" d="M-3 0v-9a3 3 0 0 1 6 0V0z"/>';
const mill = '<path class="hill" d="M-24 4Q0 -9 24 4Q0 10 -24 4Z"/><path class="millbody" d="M-8 1L-6 -18H6L8 1Z"/><path class="roof" d="M-7 -18Q0 -28 7 -18Z"/><path class="sails" d="M-15 -31L15 -5M-13 -4L13 -32"/><circle class="axle" cy="-18" r="2.4"/>';
const church = '<path class="h1" d="M-12 0V-9H4V0Z"/><path class="roof" d="M-13 -9L-10 -16H4V-9Z"/><path class="tower" d="M4 0V-16H12V0Z"/><path class="roof" d="M3 -16L8 -28L13 -16Z"/>';
const tree = '<path class="trunk" d="M-1.3 0h2.6v-7h-2.6z"/><path class="leaves" d="M0 -19c5 0 7 4 6 7c2 3-1 7-6 7s-8-4-6-7c-1-3 1-7 6-7z"/>';
const boat = '<path class="hull" d="M-9 0H9L6 5H-6Z"/><path class="sail" d="M0 -1V-15L8 -3Z"/>';

// A flag of a player. Every colour also has its own sign, for who sees colours differently
const SIGNS = ['<circle cx="9" cy="-24" r="3.6"/>', '<path d="M9 -28.5l4.4 7.6H4.6z"/>', '<path d="M5.6 -27.4h6.8v6.8H5.6z"/>', '<path d="M9 -28.6l4.6 4.6-4.6 4.6-4.6-4.6z"/>'];
// It is drawn around its own middle, so that it stays on the tile
const flagHtml = player => `<g class="flag f${player}" transform="translate(-9 17)"><ellipse class="shade" cx="1" cy="0" rx="7" ry="2.6"/><path class="pole" d="M0 0V-35"/><path class="cloth" d="M0 -34H22L16 -24L22 -14H0Z"/><g class="sign">${SIGNS[player]}</g></g>`;

const standing = (html, [x, y], size = 1) => `<g transform="translate(${numberText(x)} ${numberText(y)})${size === 1 ? '' : ` scale(${size})`}">${html}</g>`;

/* ---------- The whole tile ---------- */

// The place for a flag on each part, before turning. The meadows come after the other parts
function flagPlaces(tile) {
  const places = tile.parts.map(part => {
    if (part.kind === 'mill') return [50, 60];
    if (part.kind !== 'town') return lineOf(tile, part).flag;
    const { form, quarters } = townForm(part.sides);
    return turned({ 1: [50, 15], 2: [70, 32], 0: [50, 50], 3: [50, 36], 4: [50, 50] }[form], quarters);
  });
  for (const { halves } of tile.fields) {
    // In a corner if the meadow has one, otherwise near a side
    const corner = halves.find(half => half % 2 && halves.includes((half + 1) % 8)), half = halves[0];
    const nearSide = [[24, 11], [76, 11], [89, 34], [89, 74], [74, 89], [26, 89], [11, 74], [11, 34]];
    places.push(corner === undefined ? nearSide[half] : between(CORNERS[((corner + 1) / 2) % 4], [50, 50], .34));
  }
  return places;
}
const flagPlace = (tile, part, turn) => turned(flagPlaces(tile)[part], turn);

const drawnTiles = new Map();      // the tiles that were drawn before, by kind and turn

function tileHtml(kind, turn) {
  const key = kind * 4 + turn;
  if (!drawnTiles.has(key)) drawnTiles.set(key, makeTile(rules.TILES[kind], turn, kind));
  return drawnTiles.get(key);
}

function makeTile(tile, turn, seed) {
  const { parts } = tile, towns = parts.filter(({ kind }) => kind === 'town');
  const lines = kind => parts.filter(part => part.kind === kind).map(part => lineOf(tile, part));
  const draw = (list, name) => (list.length ? `<path class="${name}" d="${list.map(({ path }) => path).join('')}"/>` : '');
  const water = lines('canal'), roads = lines('road');
  const isPond = parts.some(({ kind, end }) => kind === 'canal' && end === '.'), isBridge = tile.water && roads.length && parts.find(({ kind }) => kind === 'road').sides[1] - parts.find(({ kind }) => kind === 'road').sides[0] === 2;
  const pond = name => (isPond ? `<ellipse class="${name}" cx="50" cy="44" rx="${name === 'bank' ? 23 : 20}" ry="${name === 'bank' ? 19 : 16}"/>` : '');
  // Furrows and hedges, so that the land is not one flat colour
  const land = `<path class="land" d="M0 0H100V100H0Z"/><path class="patch" d="${seed % 2 ? 'M0 62Q40 70 58 100H0Z' : 'M100 58Q62 66 48 100H100Z'}"/><path class="furrows" d="${seed % 2 ? 'M4 72Q26 76 38 98M4 82Q18 85 26 98M4 91Q12 92 15 98' : 'M96 69Q74 74 62 98M96 79Q82 83 74 98M96 89Q88 91 85 98'}"/>`;
  const flat = land + draw(water, 'bank') + pond('bank') + draw(water, 'water') + pond('water') + draw(roads, 'verge') + draw(roads, 'road') +
    (isBridge ? '<path class="rail" d="M36 41H64M36 59H64"/>' : '') + (tile.village ? '<circle class="verge2" cx="50" cy="50" r="13"/>' : '') +
    towns.map(({ sides }) => {
      const walls = wallsOf(sides).map(({ from, one, two, to }) => `M${at(from)}C${at(one)} ${at(two)} ${at(to)}`).join('');
      return `<path class="town" d="${townPath(sides)}"/>` + (walls ? `<path class="wall" d="${walls}"/><path class="stones" d="${walls}"/>` : '');
    }).join('') +
    [...roads, ...water].filter(({ gate }) => gate).map(({ gate: [x, y] }) => `<circle class="gate" cx="${numberText(x)}" cy="${numberText(y)}" r="7.5"/>`).join('');

  // What stands upright, from the back to the front
  const things = [];
  towns.forEach(({ sides, belfry: hasBelfry }, number) => {
    const { form, quarters } = townForm(sides), tower = hasBelfry && turned(BELFRIES[form], quarters);
    HOUSES[form].forEach((place, i) => {
      const [x, y] = turned(place, quarters), [sx, sy] = turned([x, y], turn);
      things.push({ x: sx, y: sy + 8, html: house((i * 2 + number + seed) % 3), size: .82, tower: tower && turned(tower, turn) });
    });
    if (tower) { const [x, y] = turned(tower, turn); things.push({ x, y: y + 14, html: belfry, size: 1, isTower: true }); }
  });
  if (tile.mill) things.push({ x: 50, y: 64, html: mill, size: 1.35 });
  if (tile.village) things.push({ x: 50, y: 57, html: church, size: .95 });
  if (isPond) { const [x, y] = turned([50, 44], turn); things.push({ x, y: y + 2, html: boat, size: .9 }); }
  for (const [x, y] of treesOf(tile, seed)) { const [tx, ty] = turned([x, y], turn); things.push({ x: tx, y: ty + 6, html: tree, size: .9 }); }
  const shown = things.filter(({ x, y, tower, isTower }) => isTower || !tower || Math.hypot(x - tower[0], (y - 8 - tower[1]) * .8) > 15).sort((a, b) => a.y - b.y);
  return `<g${turn ? ` transform="rotate(${turn * 90} 50 50)"` : ''}>${flat}</g>` + shown.map(({ x, y, html, size }) => standing(html, [x, Math.min(97, y)], size)).join('');
}

// A few trees, where there is nothing else
function treesOf(tile, seed) {
  const isFree = (x, y) => tile.parts.every(part => {
    if (part.kind === 'mill') return Math.hypot(x - 50, y - 50) > 34;
    if (part.kind === 'town') return part.sides.every(side => (side === 0 ? y : side === 1 ? 100 - x : side === 2 ? 100 - y : x) > 42);
    const { flag } = lineOf(tile, part), from = MIDDLES[part.sides[0]], to = part.sides[1] === undefined ? [50, 50] : MIDDLES[part.sides[1]];
    return [from, between(from, flag, .5), flag, between(to, flag, .5), to].every(([px, py]) => Math.hypot(x - px, y - py) > 19);
  });
  return [[18, 24], [80, 78], [24, 80], [78, 24], [30, 70], [88, 60]].filter(([x, y], i) => (i + seed) % 3 && isFree(x, y)).slice(0, 3);
}

// A whole tile. `more` is drawn on top of it, such as a flag
const tileSvg = (kind, turn, more = '', name = '') => `<svg class="tile ${name}" viewBox="0 0 100 100" aria-hidden="true">${tileHtml(kind, turn)}${more}</svg>`;
