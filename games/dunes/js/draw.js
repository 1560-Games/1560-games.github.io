/*
  Dunes and Dikes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw.js: all drawings, as SVG. A side of a field is 100 long. The colours are in style.css.
*/

// A good as a small picture of 24 by 24
const GOOD_SHAPES = [
  '<path class="g-wood" d="M4 14.5 15 8a3.2 3.2 0 0 1 4.6 4.4L8.6 19A3.2 3.2 0 0 1 4 14.5Z"/><ellipse class="g-ring" cx="6.4" cy="16.6" rx="2.6" ry="2.9"/><path class="g-line" d="M11 11.5l4-2.3M12 15l5-3"/>',
  '<path class="g-clay" d="M3 13h8.5v6H3zM12.5 13H21v6h-8.5zM7.5 6H16v6H7.5z"/><path class="g-shine" d="M4.5 14.5h5M14 14.5h5M9 7.5h5"/>',
  '<path class="g-wool" d="M7 18.5a4 4 0 0 1-2.5-7A4 4 0 0 1 9 6.5a4 4 0 0 1 6.5 0 4 4 0 0 1 4 5 4 4 0 0 1-2.5 7 5 5 0 0 1-10 0Z"/><path class="g-curl" d="M8 12a2 2 0 1 1 3 1.5M13.5 11a2 2 0 1 1 1.5 3M10 16.5a2 2 0 0 0 3.5 0"/>',
  '<path class="g-stem" d="M12 21V9M12 21 8 11M12 21l4-10"/><path class="g-grain" d="M12 2.5c2 2 2 5 0 7-2-2-2-5 0-7ZM6.5 5c2.2 1 3 3.8 2 6-2.2-1-3-3.8-2-6ZM17.5 5c1 2.2.2 5-2 6-1-2.2-.2-5 2-6Z"/><path class="g-tie" d="M9.5 15.5h5"/>',
  '<path class="g-salt" d="M2.5 19 9 7.5q1-1.5 2 0L17.5 19Z"/><path class="g-salt" d="M11 19l4.5-7.5q.8-1 1.6 0L21.5 19Z"/><path class="g-shade" d="M10 7.5 13 19H8Z"/>'
];
const goodSvg = good => `<svg class="good" viewBox="0 0 24 24" aria-hidden="true">${GOOD_SHAPES[good]}</svg>`;
// The same picture somewhere on the map
const goodAt = (good, x, y, size) => `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})">${GOOD_SHAPES[good]}</g>`;

const HEXAGON = [0, 1, 2, 3, 4, 5].map(i => { const angle = Math.PI / 3 * i - Math.PI / 2; return `${(Math.cos(angle) * 100).toFixed(1)} ${(Math.sin(angle) * 100).toFixed(1)}`; }).join('L');

/* ---------- The fields, each with a landscape around the number in the middle ---------- */

const tree = (x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})"><path class="trunk" d="M-3 0h6v-10h-6z"/><path class="leaves" d="M0-46 17-8H-17Z"/><path class="leaves-light" d="M0-46 0-8H-17Z"/></g>`;
const sheep = (x, y, turn = 1) => `<g transform="translate(${x} ${y}) scale(${turn} 1)"><path class="leg" d="M-7 6v8M6 6v8"/><path class="fleece" d="M-12 5a7 7 0 0 1-1-12A8 8 0 0 1 0-12 8 8 0 0 1 12-7 7 7 0 0 1 11 5Z"/><path class="face" d="M11-10q9-1 9 5 0 5-7 5-4-4-2-10Z"/></g>`;
const LANDSCAPES = [
  // Wood
  `${tree(-48, -24, .85)}${tree(-22, -38, 1)}${tree(10, -40, 1.05)}${tree(42, -28, .9)}${tree(-62, 22, .8)}${tree(64, 22, .8)}${tree(-34, 66, .85)}${tree(34, 66, .85)}${tree(0, 84, .8)}`,
  // Clay: a pit, a brick oven and stacks of bricks
  `<path class="pit" d="M-70 10Q-60 44-20 60 20 76 58 44 40 62 6 52-30 44-70 10Z"/><path class="pit" d="M-56-38Q-20-70 30-62 4-50-12-44-34-36-56-38Z"/>
   <path class="oven" d="M20-34V-58Q34-76 48-58V-34Z"/><path class="ovendoor" d="M28-34v-10q6-8 12 0v10z"/><path class="bricks" d="M-46 50h22v9h-22zM-40 41h22v9h-22zM16 66h22v9H16zM22 57h22v9H22z"/>`,
  // Wool: a meadow with sheep
  `<path class="tuft" d="M-60-20l4-10 4 10M52-8l4-10 4 10M-30 74l4-10 4 10M50 40l4-10 4 10M0-76l4-8 4 8"/>${sheep(-24, -50)}${sheep(26, -42, -1)}${sheep(-46, 46)}${sheep(16, 64, -1)}`,
  // Grain: rows of ears and a mill
  `<path class="rows" d="M-80-34 0-80M-80-14 34-80M-80 8-46-12M-80 30-46 10M-74 50-40 30M-52 62-22 44M-30 74 60 22M-8 86 82 34M46 8 82-12M46-12 82-34M34-26 60-42"/>
   <path class="mill" d="M-10-36-6-62H6L10-36Z"/><path class="sails" d="M-18-78 18-46M18-78-18-46"/>`,
  // Salt: pans of sea water with heaps of salt
  `<path class="pan" d="M-66-30-8-64V-36L-42-14ZM8-64 66-30 42-14 8-36ZM-74 4-42 18-20 48V66L-74 34ZM74 4 42 18 20 48V66L74 34Z"/><path class="heap" d="M-44-28l11-19 11 19zM22-34l11-19 11 19zM-60 32l10-17 10 17zM34 42l11-19 11 19z"/>`,
  // Dunes
  `<path class="ripple" d="M-74-12Q-40-44-6-20T70-22M-78 20Q-44-8-8 18T76 12M-58 50Q-28 26 4 46T56 44"/><path class="grass" d="M-34-40q-2-14-10-18M-34-40q0-14 2-20M-34-40q4-12 12-14M36-2q-2-14-10-18M36-2q0-14 2-20M36-2q4-12 12-14M-6 66q-2-14-10-18M-6 66q0-14 2-20M-6 66q4-12 12-14"/>`
];
const MIST = '<path class="cloud" d="M-60 14a18 18 0 0 1 8-34 26 26 0 0 1 46-12 24 24 0 0 1 42 10 18 18 0 0 1 16 34Z"/><path class="cloud" d="M-34 56a14 14 0 0 1 6-26 20 20 0 0 1 36-6 18 18 0 0 1 30 10 12 12 0 0 1 8 22Z"/>';
const STORM = '<g class="storm"><path class="stormcloud" d="M-42 12a17 17 0 0 1 2-33 25 25 0 0 1 45-13 22 22 0 0 1 36 14 16 16 0 0 1 4 32Z"/><path class="bolt" d="M4 2-12 28H0L-8 50 18 20H5L14 2Z"/></g>';

// The number, with a bar below it: the longer, the more often it is thrown
function numberSvg(number) {
  const wide = rules.chanceOf(number) * 7;
  return `<g class="number"><rect x="-27" y="-26" width="54" height="50" rx="11"/><text y="9">${number}</text><path class="often" d="M${-wide / 2} 16h${wide}"/></g>`;
}

function fieldSvg(table, field) {
  const { x, y } = rules.islandOf(table).fields[field], land = table.land[field], place = `transform="translate(${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)})"`;
  if (table.hidden[field]) return `<g class="field mist" data-field="${field}" ${place}><path class="ground" d="M${HEXAGON}Z"/>${MIST}</g>`;
  return `<g class="field land${land}" data-field="${field}" ${place}><path class="ground" d="M${HEXAGON}Z"/>${LANDSCAPES[land]}${table.numbers[field] ? numberSvg(table.numbers[field]) : ''}${field === table.storm && !rules.VARIANTS[table.mode].calm ? STORM : ''}</g>`;
}

// A pier with a sign: which good, and how many of it you pay
function harbourSvg(table, { side, good }) {
  const island = rules.islandOf(table), { x, y, ends, fields } = island.sides[side], field = island.fields[fields[0]];
  const far = Math.hypot(x - field.x, y - field.y), dx = (x - field.x) / far, dy = (y - field.y) / far, sx = (x + dx * .5) * 100, sy = (y + dy * .5) * 100;
  const planks = ends.map(end => { const { x: ex, y: ey } = island.corners[end]; return `M${(ex * 100).toFixed(1)} ${(ey * 100).toFixed(1)}L${sx.toFixed(1)} ${sy.toFixed(1)}`; }).join('');
  return `<g class="harbour"><path class="pier" d="${planks}"/><g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)})"><rect x="-34" y="-20" width="68" height="40" rx="20"/>
    <text x="${good < 0 ? 0 : -15}" y="10">${good < 0 ? '3:1' : 2}</text>${good < 0 ? '' : goodAt(good, 12, 0, 32)}</g></g>`;
}

/* ---------- What the players build ---------- */

// Every player also has an own sign, for who sees colours differently
const SIGNS = ['<circle r="7"/>', '<path d="M-7-7H7V7H-7Z"/>', '<path d="M0-9 9 0 0 9-9 0Z"/>', '<path d="M0-9 9 7H-9Z"/>'];
const FARM = '<path class="wall" d="M-19 18V-3L0-17 19-3V18Z"/><path class="roof" d="M-27 1 0-27 27 1 20 7 0-13-20 7Z"/>';
const TOWN = '<path class="wall" d="M-30 24V-8h5v-7h5v-7h6v-7H-4v7h5v7h5v7H30V24Z"/><path class="roof" d="M6-8 18-26 30-8Z M-32-8h7v-7h5v-7h6v-10h10v10h6v7h5v7h-6v-3h-5v-7h-5v-5h-2v5h-5v7h-5v3h-11Z"/>';
const buildingSvg = value => { const player = value % 4, isTown = value >= 4; return `<g class="built k${player}">${isTown ? TOWN : FARM}<g class="sign" transform="translate(${isTown ? -8 : 0} ${isTown ? 7 : 6}) scale(${isTown ? 1.1 : .95})">${SIGNS[player]}</g></g>`; };
const dikeSvg = player => `<g class="dike k${player}"><path class="under" d="M-37 0H37"/><path class="top" d="M-37 0H37"/><path class="mid mid${player}" d="M-33 0H33"/></g>`;

const iconOf = (what, player) => `<svg class="piece" viewBox="-36 -36 72 68" aria-hidden="true">${what === 'dike' ? `<g transform="rotate(-30)">${dikeSvg(player)}</g>` : buildingSvg(player + (what === 'town' ? 4 : 0))}</svg>`;
const LUCK_ICON = '<svg class="piece" viewBox="0 0 24 24" aria-hidden="true"><rect class="card" x="5" y="2.5" width="14" height="19" rx="2.5"/><path class="clover" d="M12 12c-5-1-5-6-1.5-6Q12 6 12 8q0-2 1.5-2C17 6 17 11 12 12Zm0 0c-4 1-4 5-1 5q1 0 1-2 0 2 1 2c3 0 3-4-1-5Z"/></svg>';
const TRADE_ICON = '<svg class="piece line" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>';
const END_ICON = '<svg class="piece line" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';

/* ---------- Dice ---------- */

const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
const dieSvg = n => `<svg class="die" viewBox="-20 -20 40 40" aria-hidden="true"><rect x="-17" y="-17" width="34" height="34" rx="8"/>${PIPS[n].map(([x, y]) => `<circle cx="${x * 8.5}" cy="${y * 8.5}" r="3.6"/>`).join('')}</svg>`;
