/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)
  photo.js: divides a photo or a painting into areas of about one colour.
  First it wipes out small details, but keeps the edges. Then every speck of equal colour is an area, thousands of them,
  and the two neighbours that differ least are joined, over and over, until there are few enough.
  Everything happens on the device itself. A photo is never sent anywhere.
*/

// pixels: red, green, blue and alpha for every cell, as getImageData() gives them. Returns a map, see areas.js.
function photoToMap(pixels, width, height, parts) {
  const count = width * height;
  let lab = [new Float32Array(count), new Float32Array(count), new Float32Array(count)];
  for (let cell = 0; cell < count; cell++) {
    const colour = toLab([pixels[cell * 4], pixels[cell * 4 + 1], pixels[cell * 4 + 2]]);
    for (let axis = 0; axis < 3; axis++) lab[axis][cell] = colour[axis];
  }
  for (const near of [22, 16, 12]) lab = evenOut(lab, width, height, near);

  // Specks: connected cells that are the same after rounding. splitPieces() finds them.
  const rounded = new Int32Array(count);
  for (let cell = 0; cell < count; cell++) {
    rounded[cell] = Math.round(lab[0][cell] / 5) * 10000 + (Math.round(lab[1][cell] / 6) + 50) * 100 + Math.round(lab[2][cell] / 6) + 50;
  }
  const { cells, sizes } = splitPieces({ width, height, cells: rounded });
  const sums = sizes.map(() => [0, 0, 0]);
  for (let cell = 0; cell < count; cell++) for (let part = 0; part < 3; part++) sums[cells[cell]][part] += pixels[cell * 4 + part];
  const colours = sums.map((sum, area) => sum.map(part => part / sizes[area]));

  const rough = joinAreas({ width, height, cells, colours }, parts);
  const calm = joinSpecks(calmEdges(calmEdges(rough)), count / 2500);
  return { ...calm, colours: freshen(calm) };
}

// An average of many colours looks dull. So we make the darkest area dark, the lightest one light, and all colours stronger.
function freshen({ cells, colours }) {
  const sizes = colours.map(() => 0), light = ([red, green, blue]) => .3 * red + .59 * green + .11 * blue;
  for (const area of cells) sizes[area]++;
  const order = colours.map((_, area) => area).sort((a, b) => light(colours[a]) - light(colours[b]));
  const lightAt = part => {                                 // so light is the cell at this part of the list from dark to light
    let left = part * cells.length;
    return light(colours[order.find(area => (left -= sizes[area]) <= 0) ?? order.at(-1)]);
  };
  const dark = Math.min(lightAt(.03), 60), bright = Math.max(lightAt(.96), 150), DARKEST = 38, LIGHTEST = 242, STRONGER = 1.18;
  return colours.map(colour => {
    const old = light(colour), fresh = DARKEST + (old - dark) / (bright - dark) * (LIGHTEST - DARKEST);
    return colour.map(part => Math.max(0, Math.min(255, Math.round(fresh + (part - old) * STRONGER * Math.min(1.5, fresh / Math.max(old, 1))))));
  });
}

// Every cell gets the average of the cells around it that look alike. So a wall becomes even, and its edge stays sharp.
function evenOut([light, a, b], width, height, near) {
  const result = [0, 1, 2].map(() => new Float32Array(light.length)), REACH = 3;
  for (let y = 0, cell = 0; y < height; y++) for (let x = 0; x < width; x++, cell++) {
    let sumL = 0, sumA = 0, sumB = 0, found = 0;
    const l0 = light[cell], a0 = a[cell], b0 = b[cell];
    for (let ny = Math.max(0, y - REACH); ny <= Math.min(height - 1, y + REACH); ny++) {
      for (let other = ny * width + Math.max(0, x - REACH), last = ny * width + Math.min(width - 1, x + REACH); other <= last; other++) {
        const dl = light[other] - l0, da = a[other] - a0, db = b[other] - b0;
        if (dl * dl + da * da + db * db > near * near) continue;
        sumL += light[other]; sumA += a[other]; sumB += b[other]; found++;
      }
    }
    result[0][cell] = sumL / found; result[1][cell] = sumA / found; result[2][cell] = sumB / found;
  }
  return result;
}

// Joins neighbours until there are at most `parts` areas. Joining costs more when the colours differ, when both are
// big, and when they hardly touch. The cheapest pair always goes first.
function joinAreas(map, parts) {
  const { colours } = map;
  if (colours.length <= parts) return map;
  const sizes = colours.map(() => 0);
  for (const area of map.cells) sizes[area]++;
  const areas = findBorders(map, colours.length).map((borders, area) =>
    ({ borders, size: sizes[area], rgb: colours[area], lab: toLab(colours[area]), version: 0 }));
  const parent = colours.map((_, area) => area);

  // The waiting list is a "heap": the cheapest pair is always in front, without sorting everything each time
  const heap = [];
  const add = item => {
    let place = heap.push(item) - 1;
    while (place > 0) {
      const above = place - 1 >> 1;
      if (heap[above].cost <= item.cost) break;
      heap[place] = heap[above];
      place = above;
    }
    heap[place] = item;
  };
  const takeFirst = () => {
    const first = heap[0], last = heap.pop();
    if (heap.length) {
      let place = 0;
      for (;;) {
        let below = place * 2 + 1;
        if (below >= heap.length) break;
        if (below + 1 < heap.length && heap[below + 1].cost < heap[below].cost) below++;
        if (heap[below].cost >= last.cost) break;
        heap[place] = heap[below];
        place = below;
      }
      heap[place] = last;
    }
    return first;
  };
  const offer = (a, b, length) => {
    const one = areas[a], two = areas[b], distance = colourDistance(one.lab, two.lab);
    add({ a, b, versions: one.version + two.version, cost: one.size * two.size / (one.size + two.size) * (distance * distance + 4) / length });
  };
  areas.forEach(({ borders }, a) => { for (const [b, length] of borders) if (a < b) offer(a, b, length); });

  let left = colours.length;
  while (left > parts && heap.length) {
    const { a, b, versions } = takeFirst();
    if (parent[a] !== a || parent[b] !== b || areas[a].version + areas[b].version !== versions) continue;    // out of date
    const [keep, go] = areas[a].size >= areas[b].size ? [a, b] : [b, a], big = areas[keep], small = areas[go];
    parent[go] = keep;
    const size = big.size + small.size;
    big.rgb = big.rgb.map((part, i) => (part * big.size + small.rgb[i] * small.size) / size);
    big.lab = toLab(big.rgb);
    big.size = size;
    big.version++;
    big.borders.delete(go);
    for (const [other, length] of small.borders) {
      if (other === keep) continue;
      const together = length + (big.borders.get(other) ?? 0);
      big.borders.set(other, together);
      areas[other].borders.delete(go);
      areas[other].borders.set(keep, together);
    }
    small.borders = null;
    left--;
    for (const [other, length] of big.borders) offer(keep, other, length);
  }
  return renumber({ ...map, colours: areas.map(({ rgb }) => rgb) }, parent);
}

// Every cell goes along with most of the cells around it. That takes the frayed edges away.
function calmEdges(map) {
  const { width, height, cells } = map, result = cells.slice(), REACH = 2, votes = new Map();
  for (let y = 0, cell = 0; y < height; y++) for (let x = 0; x < width; x++, cell++) {
    if (x > 0 && y > 0 && x < width - 1 && y < height - 1 && cells[cell] === cells[cell - 1] && cells[cell] === cells[cell + 1] &&
      cells[cell] === cells[cell - width] && cells[cell] === cells[cell + width]) continue;
    votes.clear();
    let best = cells[cell], most = 0;
    for (let ny = Math.max(0, y - REACH); ny <= Math.min(height - 1, y + REACH); ny++) {
      for (let nx = Math.max(0, x - REACH); nx <= Math.min(width - 1, x + REACH); nx++) {
        const area = cells[ny * width + nx], number = (votes.get(area) ?? 0) + 1;
        votes.set(area, number);
        if (number > most || number === most && area === cells[cell]) { most = number; best = area; }
      }
    }
    result[cell] = best;
  }
  return { ...map, cells: result };
}

// The picture for a level. A map with more areas than that level wants is made simpler first.
const makeFromMap = (map, level) => finishPicture(joinSpecks(joinAreas(map, LEVELS[level].parts), 60), level);

/* ---------- Keeping a map ----------
   As text: the width, the colours, and then for every row the runs of equal cells. Numbers are written with 36 digits
   (0 to 9 and a to z), which makes them short. */

function mapToText({ width, cells, colours }) {
  const runs = [];
  for (let start = 0; start < cells.length;) {
    let end = start;
    while (end < cells.length && cells[end] === cells[start] && end - start < 1295) end++;
    // Two digits for the area, one or two for the length. A capital letter would be a third kind, so a dot marks a long run.
    const length = end - start;
    runs.push(cells[start].toString(36).padStart(2, '0') + (length < 36 ? length.toString(36) : '.' + length.toString(36).padStart(2, '0')));
    start = end;
  }
  return [width, colours.map(toHex).join('').replaceAll('#', ''), runs.join('')].join('|');
}

function textToMap(text) {
  const [width, colourText, runs] = text.split('|');
  const colours = colourText.match(/.{6}/g).map(hex => fromHex('#' + hex)), cells = [];
  for (const [, area, long, short] of runs.matchAll(/(..)(?:\.(..)|(.))/g)) {
    const number = parseInt(area, 36);
    for (let left = parseInt(long ?? short, 36); left > 0; left--) cells.push(number);
  }
  return { width: Number(width), height: cells.length / width, cells: Int32Array.from(cells), colours };
}

const PHOTO_SIZE = 480;        // the longest side of the map of a photo or painting, in cells
