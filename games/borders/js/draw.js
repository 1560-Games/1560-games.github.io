/*
  Banners and Borders, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw.js: draws the map and everything on it, as SVG. The colours are in style.css.
  The borders in rules.js are straight. Here they get little bends, so that they look like rivers and coasts.
*/

const point = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// A line with bends. The same line always gets the same bends, whichever side you draw it from
function bend(from, to, random, depth = 3) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (!depth || long < 7) return [to];
  const push = (random() - .5) * long * .3, middle = [(from[0] + to[0]) / 2 - (to[1] - from[1]) / long * push, (from[1] + to[1]) / 2 + (to[0] - from[0]) / long * push];
  return [...bend(from, middle, random, depth - 1), ...bend(middle, to, random, depth - 1)];
}

const drawn = {};            // the drawing of every map, because it never changes

// shapes: the outline of every region and of every piece of land abroad. lines: the borders, by kind
function drawingOf(table) {
  if (drawn[table.map]) return drawn[table.map];
  const { regions, borders, shapes, seas } = rules.mapOf(table), count = regions.length, isSea = one => one >= count && one < count + seas, lines = { inner: '', outer: '', coast: '' }, paths = new Map();
  borders.forEach(({ a, b, from, to }) => {
    const bent = [from, ...bend(from, to, makeSeededRandom(a * 1000 + b))];
    paths.set(`${a}-${b}`, bent);
    lines[isSea(b) || b >= count ? 'coast' : regions[a].land === regions[b].land ? 'inner' : 'outer'] += `M${bent.map(point).join('L')}`;
  });
  const outlines = shapes.map((shape, me) => {
    const list = shape.flatMap(({ x, y, next }) => {
      const bent = paths.get(`${Math.min(me, next)}-${Math.max(me, next)}`);
      return !bent ? [[x, y]] : (me < next ? bent : [...bent].reverse()).slice(0, -1);
    });
    return `M${list.map(point).join('L')}Z`;
  });
  return (drawn[table.map] = { shapes: outlines.slice(0, count), abroad: outlines.slice(count + seas).join(''), lines });
}

/* ---------- The soldiers ---------- */

// Every player has an own shape, for who sees colours differently. The last one is for regions of nobody
const SHAPES = ['<circle r="14"/>', '<rect x="-13" y="-13" width="26" height="26" rx="4"/>', '<path d="M0-18 18 0 0 18-18 0Z"/>', '<path d="M0-17 18 12H-18Z"/>'];
const NOBODY = '<circle r="11"/>';
const badgeSvg = (player, n) => `<g class="badge ${player < 0 ? 'nobody' : 'k' + player}">${player < 0 ? NOBODY : SHAPES[player]}<text y="${player === 3 ? 9 : 5.5}">${n}</text></g>`;
const WALLS = '<path class="walls" d="M-22 24V14h6v4h6v-4h6v4h8v-4h6v4h6v-4h6v10Z"/>';
const CROWN = '<path class="crown" d="M-10-17-13-28-6-23 0-31 6-23 13-28 10-17Z"/>';

function mapSvg(table) {
  const { shapes, abroad, lines } = drawingOf(table), { regions, ferries } = rules.mapOf(table);
  const boats = ferries.map(([a, b]) => `<path class="ferry" d="M${point([regions[a].x, regions[a].y])}L${point([regions[b].x, regions[b].y])}"/>`).join('');
  return `<path class="abroad" d="${abroad}"/><path class="beach" d="${lines.coast}"/>${boats}
    ${shapes.map((d, region) => { const owner = table.owner[region]; return `<path class="region ${owner < 0 ? 'nobody' : 'k' + owner}" data-region="${region}" d="${d}"/>`; }).join('')}
    <path class="inner" d="${lines.inner}"/><path class="outer" d="${lines.outer}"/><path class="coast" d="${lines.coast}"/>`;
}

const DRUM = '<svg class="drum" viewBox="0 0 24 24" aria-hidden="true"><path class="drumbody" d="M3 9v7c0 5 18 5 18 0V9Z"/><ellipse class="drumskin" cx="12" cy="9" rx="9" ry="3.6"/><path class="drumline" d="M3 9l4.5 10L12 12.6 16.5 19 21 9M17 1l-5 7M21 3l-7 5.5"/></svg>';

/* ---------- Dice ---------- */

const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
// Behind walls a die can count for 7: a six with a plus
const dieSvg = (n, player) => `<svg class="die ${player < 0 ? 'nobody' : 'k' + player}" viewBox="-20 -20 40 40" aria-hidden="true"><rect x="-17" y="-17" width="34" height="34" rx="8"/>${n > 6 ? '<text y="7">6+</text>' : PIPS[n].map(([x, y]) => `<circle cx="${x * 8.5}" cy="${y * 8.5}" r="3.6"/>`).join('')}</svg>`;
