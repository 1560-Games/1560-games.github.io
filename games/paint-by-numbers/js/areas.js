/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  areas.js: turns a picture into areas with a number. Every kind of picture goes through this file:
  the drawings of scenes.js, the paintings and your own photos.

  A picture is first a map: a grid of small cells, where every cell holds the number of its area.
    map = { width, height, cells, colours }
      cells    for every cell, row by row, the number of its area
      colours  for every area its colour, as [red, green, blue]
  finishPicture() makes of such a map what the screen needs: outlines, places for the numbers and a palette.
*/

// The three sizes to choose from.
// room:     an area with less room than this (in parts of the picture's width) is too small to tap.
//           It is painted from the start, so the picture stays easy to recognise.
// colours:  at most so many colours. parts: in how many areas a painting or a photo is divided.
const LEVELS = {
  large:  { room: .024, colours: 10, parts: 70 },
  middle: { room: .0145, colours: 16, parts: 130 },
  small:  { room: .0085, colours: 24, parts: 280 }
};

/* ---------- Colours ---------- */

// Distances between colours are measured in "Lab", where equal steps look equally big to people.
function toLab([red, green, blue]) {
  const line = [red, green, blue].map(part => (part /= 255) <= .04045 ? part / 12.92 : ((part + .055) / 1.055) ** 2.4);
  const curve = part => (part > .008856 ? Math.cbrt(part) : 7.787 * part + 16 / 116);
  const x = curve((.4124 * line[0] + .3576 * line[1] + .1805 * line[2]) / .9505);
  const y = curve(.2126 * line[0] + .7152 * line[1] + .0722 * line[2]);
  const z = curve((.0193 * line[0] + .1192 * line[1] + .9505 * line[2]) / 1.089);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const colourDistance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const toHex = colour => '#' + colour.map(part => Math.round(part).toString(16).padStart(2, '0')).join('');
const fromHex = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));

/* ---------- The map ---------- */

// Gives every connected piece a number of its own. from[number] is the area it was a part of.
function splitPieces({ width, height, cells }) {
  const pieces = new Int32Array(cells.length).fill(-1), from = [], sizes = [], stack = [];
  for (let start = 0; start < cells.length; start++) {
    if (pieces[start] !== -1) continue;
    const area = cells[start], piece = from.length;
    let size = 0;
    pieces[start] = piece;
    stack.push(start);
    while (stack.length) {
      const cell = stack.pop(), x = cell % width;
      size++;
      const visit = next => { if (pieces[next] === -1 && cells[next] === area) { pieces[next] = piece; stack.push(next); } };
      if (x > 0) visit(cell - 1);
      if (x < width - 1) visit(cell + 1);
      if (cell >= width) visit(cell - width);
      if (cell < cells.length - width) visit(cell + width);
    }
    from.push(area);
    sizes.push(size);
  }
  return { cells: pieces, from, sizes };
}

// For every area a Map with its neighbours and how long the border with each of them is
function findBorders({ width, height, cells }, count) {
  const borders = Array.from({ length: count }, () => new Map());
  const add = (a, b) => {
    if (a === b) return;
    borders[a].set(b, (borders[a].get(b) ?? 0) + 1);
    borders[b].set(a, (borders[b].get(a) ?? 0) + 1);
  };
  for (let y = 0, cell = 0; y < height; y++) {
    for (let x = 0; x < width; x++, cell++) {
      if (x < width - 1) add(cells[cell], cells[cell + 1]);
      if (y < height - 1) add(cells[cell], cells[cell + width]);
    }
  }
  return borders;
}

// Numbers the areas again from 0, after some were joined. parent[area] is the area it went into.
function renumber(map, parent) {
  const root = area => { while (parent[area] !== area) area = parent[area]; return area; };
  const numbers = new Map(), colours = [];
  const cells = map.cells.map(area => {
    const top = root(area);
    if (!numbers.has(top)) { numbers.set(top, colours.length); colours.push(map.colours[top]); }
    return numbers.get(top);
  });
  return { ...map, cells, colours };
}

// Specks of a few cells go to the neighbour they touch most.
function joinSpecks(map, smallest) {
  const { cells, from, sizes } = splitPieces(map);
  const pieces = { ...map, cells, colours: from.map(area => map.colours[area]) };
  const borders = findBorders(pieces, sizes.length), parent = sizes.map((_, piece) => piece);
  const root = piece => { while (parent[piece] !== piece) piece = parent[piece]; return piece; };
  const order = sizes.map((_, piece) => piece).filter(piece => sizes[piece] < smallest).sort((a, b) => sizes[a] - sizes[b] || a - b);
  for (const piece of order) {
    if (sizes[piece] >= smallest) continue;                 // it has grown in the meantime
    let best = -1, longest = 0;
    const lengths = new Map();
    for (const [other, length] of borders[piece]) {
      const top = root(other);
      if (top === piece) continue;
      lengths.set(top, (lengths.get(top) ?? 0) + length);
      if (lengths.get(top) > longest) { best = top; longest = lengths.get(top); }
    }
    if (best === -1) continue;
    parent[piece] = best;
    sizes[best] += sizes[piece];
    for (const [other, length] of borders[piece]) borders[best].set(other, (borders[best].get(other) ?? 0) + length);
  }
  return renumber(pieces, parent);
}

// For every area the cell that is farthest from its edge, and how far that is: the place for its number.
function findRoom({ width, height, cells, colours }) {
  const distance = new Float32Array(cells.length), ASIDE = 1, ACROSS = Math.SQRT2;
  const differs = (cell, x, y, dx, dy) => {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= width || ny >= height || cells[cell + dx + dy * width] !== cells[cell]) return 0;
    return distance[cell + dx + dy * width];
  };
  for (let y = 0, cell = 0; y < height; y++) for (let x = 0; x < width; x++, cell++) {
    distance[cell] = Math.min(differs(cell, x, y, -1, 0) + ASIDE, differs(cell, x, y, 0, -1) + ASIDE,
      differs(cell, x, y, -1, -1) + ACROSS, differs(cell, x, y, 1, -1) + ACROSS);
  }
  const room = colours.map(() => ({ x: 0, y: 0, radius: 0, size: 0 }));
  for (let y = height - 1, cell = cells.length - 1; y >= 0; y--) for (let x = width - 1; x >= 0; x--, cell--) {
    distance[cell] = Math.min(distance[cell], differs(cell, x, y, 1, 0) + ASIDE, differs(cell, x, y, 0, 1) + ASIDE,
      differs(cell, x, y, 1, 1) + ACROSS, differs(cell, x, y, -1, 1) + ACROSS);
    const area = room[cells[cell]];
    area.size++;
    if (distance[cell] > area.radius) Object.assign(area, { x: x + .5, y: y + .5, radius: distance[cell] });
  }
  return room;
}

/* ---------- The palette ---------- */

// Joins the colours that look most alike until there are at most `most`. A colour that covers much of the
// picture weighs more. Returns { palette, chosen }: the colours, and for every area which one it gets.
function makePalette(colours, sizes, most) {
  const groups = new Map();
  colours.forEach((colour, area) => {
    const hex = toHex(colour), weight = Math.sqrt(sizes[area]);
    const group = groups.get(hex) ?? { colour, lab: toLab(colour), weight: 0, areas: [], heaviest: 0 };
    group.weight += weight;
    group.heaviest = group.weight;
    group.areas.push(area);
    groups.set(hex, group);
  });
  const list = [...groups.values()];
  while (list.length > 1) {
    let least = Infinity, pair, nearest = Infinity;
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
      const distance = colourDistance(list[a].lab, list[b].lab);
      const cost = distance * distance * list[a].weight * list[b].weight / (list[a].weight + list[b].weight);
      nearest = Math.min(nearest, distance);
      // Two colours that nobody can tell apart always become one
      const value = distance < 6 ? cost / 1e6 : cost;
      if (value < least) { least = value; pair = [a, b]; }
    }
    if (list.length <= most && nearest >= 6) break;
    const [a, b] = pair, one = list[a], two = list[b], main = one.heaviest >= two.heaviest ? one : two;
    list[a] = { colour: main.colour, lab: main.lab, heaviest: main.heaviest, weight: one.weight + two.weight, areas: [...one.areas, ...two.areas] };
    list.splice(b, 1);
  }
  list.sort((a, b) => b.weight - a.weight);                 // number 1 is the colour you see most
  const chosen = [];
  list.forEach(({ areas }, colour) => { for (const area of areas) chosen[area] = colour; });
  return { palette: list.map(({ colour }) => toHex(colour)), chosen };
}

/* ---------- Outlines ----------
   The border between two areas is a staircase of cells. We cut all borders into pieces that run from one corner,
   where three areas meet, to the next. Each piece is made smooth once, and both areas use the same smooth line.
   So there are never gaps between neighbours. */

// Leaves out points that hardly change the line (the method of Douglas and Peucker).
function simplify(points, tolerance) {
  const keep = new Uint8Array(points.length), work = [[0, points.length - 1]];
  keep[0] = keep[points.length - 1] = 1;
  while (work.length) {
    const [first, last] = work.pop(), [ax, ay] = points[first], [bx, by] = points[last];
    const dx = bx - ax, dy = by - ay, length = Math.hypot(dx, dy);
    let farthest = tolerance, place = -1;
    for (let i = first + 1; i < last; i++) {
      const [x, y] = points[i];
      const away = length ? Math.abs((x - ax) * dy - (y - ay) * dx) / length : Math.hypot(x - ax, y - ay);
      if (away > farthest) { farthest = away; place = i; }
    }
    if (place !== -1) { keep[place] = 1; work.push([first, place], [place, last]); }
  }
  return points.filter((_, i) => keep[i]);
}

// Rounds the bends, but leaves sharp corners sharp, such as those of a roof.
function smooth(points) {
  if (points.length < 3) return points;
  const result = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1], [x, y] = points[i], [nx, ny] = points[i + 1];
    const before = Math.hypot(x - px, y - py), after = Math.hypot(nx - x, ny - y);
    const straight = ((x - px) * (nx - x) + (y - py) * (ny - y)) / (before * after || 1);     // 1: straight on, 0: a right angle
    if (straight < .55) { result.push([x, y]); continue; }
    const start = [(px + x) / 2, (py + y) / 2], end = [(x + nx) / 2, (y + ny) / 2];
    for (let step = 0; step <= 4; step++) {
      const part = step / 4, rest = 1 - part;
      result.push([rest * rest * start[0] + 2 * rest * part * x + part * part * end[0],
        rest * rest * start[1] + 2 * rest * part * y + part * part * end[1]]);
    }
  }
  result.push(points.at(-1));
  return result;
}

// Gives { outlines, borders }: for every area its closed lines, and all pieces of border once, each as a list of points
function traceOutlines({ width, height, cells, colours }) {
  const wide = width + 1, at = (x, y) => (x < 0 || y < 0 || x >= width || y >= height ? -1 : cells[y * width + x]);
  // The four steps from a corner of the grid: right, down, left, up. Each runs along a border if the cells on both sides differ.
  const STEPS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const sides = (x, y, way) => [                             // the area to the left and to the right of that step
    [at(x, y - 1), at(x, y)], [at(x, y), at(x - 1, y)], [at(x - 1, y), at(x - 1, y - 1)], [at(x - 1, y - 1), at(x, y - 1)]][way];
  const ways = (x, y) => [0, 1, 2, 3].filter(way => { const [left, right] = sides(x, y, way); return left !== right; });
  const used = new Uint8Array(wide * (height + 1) * 2);     // every step to the right or down, by the corner where it starts
  const mark = (x, y, way) => {
    const [dx, dy] = STEPS[way], place = way < 2 ? [x, y] : [x + dx, y + dy];
    const index = (place[1] * wide + place[0]) * 2 + way % 2, was = used[index];
    used[index] = 1;
    return was;
  };
  const pieces = [];
  const walk = (x, y, way) => {
    if (mark(x, y, way)) return;
    const [left, right] = sides(x, y, way), points = [[x, y]], startX = x, startY = y;
    for (;;) {
      const [dx, dy] = STEPS[way];
      points.push([x + dx / 2, y + dy / 2]);                // the middle of each step: a staircase then becomes a slope
      x += dx; y += dy;
      if (x === startX && y === startY) break;
      const next = ways(x, y);
      if (next.length !== 2) break;
      way = next.find(other => other !== (way + 2) % 4);
      mark(x, y, way);
    }
    points.push([x, y]);
    // The outside of the picture stays exactly straight
    const isEdge = left === -1 || right === -1;
    pieces.push({ left, right, isEdge, start: startY * wide + startX, end: y * wide + x, points: isEdge ? simplify(points, .1) : smooth(simplify(points, .75)) });
  };
  const corners = [];
  for (let y = 0; y <= height; y++) for (let x = 0; x <= width; x++) {
    const found = ways(x, y);
    if (found.length > 2) for (const way of found) walk(x, y, way);
    else if (found.length) corners.push([x, y, found[0]]);
  }
  for (const [x, y, way] of corners) walk(x, y, way);       // what is left are rings, such as an island in a lake

  const own = colours.map(() => []);
  for (const { left, right, start, end, points } of pieces) {
    if (left !== -1) own[left].push({ start, end, points });
    if (right !== -1) own[right].push({ start: end, end: start, points: [...points].reverse() });
  }
  const outlines = own.map(parts => {
    const starts = new Map(), rings = [];
    for (const part of parts) starts.set(part.start, [...(starts.get(part.start) ?? []), part]);
    for (const first of parts) {
      if (first.done) continue;
      const ring = [];
      for (let part = first; part; part = starts.get(part.end).find(({ done }) => !done)) {
        part.done = true;
        ring.push(...part.points);
      }
      rings.push(ring);
    }
    return rings;
  });
  return { outlines, borders: pieces.filter(({ isEdge }) => !isEdge).map(({ points }) => points) };
}

/* ---------- The whole picture ---------- */

// Makes the picture that the screen shows. Areas have the same order every time, because saved pictures count on that.
//   palette:  the colours, as '#rrggbb'
//   areas:    for every area { colour, x, y, radius, size, outline, given }; colour is a place in the palette,
//             x, y and radius are the place for the number, and given means: painted from the start
//   borders:  all lines between areas
function finishPicture(map, level) {
  const { room: least, colours: most } = LEVELS[level];
  const room = findRoom(map), { palette, chosen } = makePalette(map.colours, room.map(({ size }) => size), most);
  const { outlines, borders } = traceOutlines(map);
  const areas = room.map((place, area) => ({ ...place, colour: chosen[area], outline: outlines[area], given: place.radius < least * map.width }));
  return { width: map.width, height: map.height, cells: map.cells, inks: map.inks ?? [], palette, areas, borders };
}
