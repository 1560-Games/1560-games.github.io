/*
  Drums at Dawn, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw.js: all drawings: the map, the towns and the soldiers. A square is 40 by 40, with 0,0 in its middle.
  The colours are in css/style.css.
*/

const SQUARE = 40;

/* ---------- The map ---------- */

const TREE = (x, y, size) => `<path class="trunk" d="M${x} ${y}v${5 * size}"/><path class="leaves" d="M${x - 7 * size} ${y + 1}L${x} ${y - 14 * size}L${x + 7 * size} ${y + 1}Z"/>`;
const HOUSE = (x, y, size) => `<path class="wall" d="M${x} ${y}h${11 * size}v${-8 * size}h${-11 * size}Z"/><path class="roof" d="M${x - 2} ${y - 8 * size}l${5.5 * size + 2}${-7 * size}l${5.5 * size + 2} ${7 * size}Z"/>`;

const LANDSCAPES = [
  '',
  `${TREE(-9, 1, 1)}${TREE(9, -2, 1)}${TREE(0, 11, 1.1)}`,
  '<path class="hill" d="M-19 13C-12-7-4-10 2 13Z"/><path class="hill" d="M-9 14C-1-17 11-17 19 14Z"/><path class="rock" d="M-1-3l5-6 6 5-4 3Z"/>',
  '<path class="wave" d="M-13-6q4-5 8 0t8 0M-3 7q4-5 8 0t8 0"/>'
];
const ICE = '<path class="crack" d="M-13-9l9 5 3 9M-4-4l10-7M4 14l3-8 9-1"/>';
const TOWN = `${HOUSE(-15, 14, 1.1)}${HOUSE(2, 14, 1.2)}${HOUSE(-8, 6, 1)}`;
const CAPITAL = '<path class="wall" d="M-15 15v-22h4v4h4v-4h4v4h6v-4h4v4h4v-4h4v22Z"/><path class="gate" d="M-4 15V7q4-6 8 0v8Z"/>';
const CASTLE = '<path class="wall castle" d="M-17 16v-20h-1v-9h4v4h4v-4h4v9h3v-13h-1v-6h3v3h2v-3h3v3h2v-3h1v6h-1v13h3v-9h4v4h4v-4h2v9h-1v20Z"/><path class="gate" d="M-4 16V8q4-6 8 0v8Z"/>';
const MARKET_STALL = '<g class="stall"><path class="canvas" d="M-7-3h14l2 5H-9Z"/><path class="poles" d="M-7 2v6M7 2v6"/></g>';

const placeOf = (map, at) => [(at % map.wide + .5) * SQUARE, (Math.floor(at / map.wide) + .5) * SQUARE];
const moveTo = (map, at) => `translate(${placeOf(map, at).join(' ')})`;

function mapSvg(table) {
  const map = rules.mapOf(table), { ice } = rules.VARIANTS[table.mode];
  const squares = map.land.map((land, at) => {
    const town = rules.townAt(table, at), isDark = (at % map.wide + Math.floor(at / map.wide)) % 2;
    return `<g transform="${moveTo(map, at)}"><rect class="ground land${land} ${isDark ? 'dark' : ''} ${ice ? 'cold' : ''}" x="-20" y="-20" width="40" height="40"/>${
      town ? `<rect class="square ${town.owner < 0 ? 'nobody' : 'k' + town.owner}" x="-18.5" y="-18.5" width="37" height="37" rx="6"/>${town.owner >= 0 && map.towns.indexOf(at) === town.owner ? CAPITAL : TOWN}`
        : at === map.castle ? CASTLE : land === rules.WATER && ice ? ICE : LANDSCAPES[land]}</g>`;
  });
  return squares.join('');
}

// The flags and markets, on top of the soldiers
const FLAG = '<path class="pole" d="M8-7V-20"/><path class="flag" d="M8-20h11l-3 4 3 4H8Z"/>';
const flagsSvg = table => {
  const map = rules.mapOf(table);
  return table.towns.map(({ owner, market }, i) => `<g class="${owner < 0 ? 'nobody' : 'k' + owner}" transform="${moveTo(map, map.towns[i])}">${owner < 0 ? '' : FLAG}${market ? `<g transform="translate(-12 11)">${MARKET_STALL}</g>` : ''}</g>`).join('');
};

/* ---------- The soldiers ---------- */

// Every player has an own shape, for who sees colours differently
const SHAPES = ['<circle r="15"/>', '<rect x="-14" y="-14" width="28" height="28" rx="4"/>', '<path d="M0-18.5 18.5 0 0 18.5-18.5 0Z"/>', '<path d="M-8.5-15h17L17 0 8.5 15h-17L-17 0Z"/>'];
const SOLDIERS = {
  pike: '<path class="line" d="M-7 9L6-6M7 9L-6-6"/><path class="full" d="M9-10l-1 6-5-4ZM-9-10l1 6 5-4Z"/>',
  archer: '<path class="line" d="M-3-10C8-7 8 7-3 10M-3-10V10M-9 0H9"/><path class="full" d="M12 0l-5-3.500v7Z"/>',
  horse: '<path class="full" d="M-7 10C-7 3-3 1-2-2l-5 2-3-3 6-6 1-3 3 2C6-9 9-3 9 10Z"/>',
  cannon: '<path class="full" d="M-9-1L7-9l3 6L-4 5Z"/><circle class="wheel" cx="-2" cy="5" r="5"/>',
  drummer: '<path class="full" d="M-8-1v7c0 4 16 4 16 0v-7Z"/><ellipse class="skin" cx="0" cy="-1" rx="8" ry="3.2"/><path class="line" d="M-9-10l7 8M9-10L2-2"/>'
};
const soldierSvg = (kind, owner) => `<g class="shape">${SHAPES[owner]}</g>${SOLDIERS[kind]}`;
const healthSvg = health => (health < rules.HEALTH ? `<g class="health"><rect x="3" y="6" width="15" height="13" rx="5"/><text x="10.5" y="16.5">${health}</text></g>` : '');

function soldiersSvg(table) {
  const map = rules.mapOf(table);
  return table.units.map(({ at, owner, kind, health, done, walked }) => {
    const isAsleep = owner === table.turn && !table.over && (done || (walked && !rules.targetsOf(table, rules.unitAt(table, at)).length));
    return `<g data-unit="${at}" transform="${moveTo(map, at)}"><g class="soldiers k${owner} ${isAsleep ? 'asleep' : ''}">${soldierSvg(kind, owner)}${healthSvg(health)}</g></g>`;
  }).join('');
}

// For buttons and tables
const kindIcon = (kind, owner) => `<svg class="kind k${owner}" viewBox="-20 -20 40 40" aria-hidden="true">${soldierSvg(kind, owner)}</svg>`;
const MARKET_ICON = `<svg class="kind" viewBox="-11 -8 22 20" aria-hidden="true">${MARKET_STALL}</svg>`;
const COIN = '<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><path d="M7.5 7.500h5v5h-5z"/></svg>';
