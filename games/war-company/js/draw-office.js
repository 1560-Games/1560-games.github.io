/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-office.js: your office on top of your tower, as if the roof and two walls were taken off. It is one SVG drawing.
  The floor is 10 by 10. Everything stands at a column (to the lower right), a row (to the lower left) and a height.
  What you can tap is a <g data-go="name of a page">. hq-screen.js does the rest.
*/

const OFFICE = { size: 10, x: 180, y: 182, wide: 17, high: 13.4, wall: 138 };
const spotAt = (column, row, height = 0) => ({ x: OFFICE.x + (column - row) * OFFICE.wide, y: OFFICE.y + (column + row) * OFFICE.high - height });
const shape = (points, fill, extra = '') => `<path fill="${fill}" ${extra} d="M${points.map(point => { const { x, y } = spotAt(...point); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join('L')}Z"/>`;
const bar = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const repeat = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('');

// A block: you see its top, its left side and its right side
function block(column, row, height, w, d, h, [top, left, right], edge = '') {
  const c = column + w, r = row + d, up = height + h, line = edge && `stroke="${edge}" stroke-width=".8"`;
  return shape([[column, r, up], [c, r, up], [c, r, height], [column, r, height]], left, line) + shape([[c, row, up], [c, r, up], [c, r, height], [c, row, height]], right, line) +
    shape([[column, row, up], [c, row, up], [c, r, up], [column, r, up]], top, line);
}
// Draws flat on something that stands along the columns, such as the right wall. 20 units are one column.
const along = (column, row, height, inside) => { const { x, y } = spotAt(column, row, height); return `<g transform="matrix(${OFFICE.wide / 20} ${OFFICE.high / 20} 0 1 ${x} ${y})">${inside}</g>`; };
const label = (x, y, text) => { const wide = text.length * 7.3 + 16; return `<g>${bar(x - wide / 2, y - 10, wide, 20, '#05080f', 'stroke="#ffb347" rx="2"')}<text x="${x}" y="${y + 4.2}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffb347">${text}</text></g>`; };
const padlock = (x, y) => `<path transform="translate(${x - 14} ${y - 14}) scale(1.200)" fill="#05080f" stroke="#ffb347" stroke-width="2" d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>`;

function pricePath(prices, x, y, w, h, colour) {
  const low = Math.min(...prices), high = Math.max(...prices);
  return `<path fill="none" stroke="${colour}" stroke-width="1.600" stroke-linejoin="round" d="M${prices.map((value, i) => `${(x + i / (prices.length - 1) * w).toFixed(1)} ${(y + h - (value - low) / (high - low || 1) * h).toFixed(1)}`).join('L')}"/>`;
}

// The prototype, 64 wide and 90 high. Every field of research finishes one part of it, and the field at work glows.
const PROTOTYPE = {
  logistics: 'M12 22H52V48H12Z',                                                                             // the pack on its back
  vehicles: 'M21 52H30V68L28 84H31V90H15V84H19L18 68ZM34 52H43L46 68L45 84H49V90H33V84H36L34 68Z',            // legs
  armour: 'M18 23L24 19H40L46 23L44 50H20Z',                                                                  // chest
  weapons: 'M4 24H15V48L13 62H5ZM49 24H60V46H64V53H60V66H56V53H49Z',                                          // arms, one with a gun
  computers: 'M25 3H39L41 8V16H23V8Z'                                                                         // head
};
function prototype(company) {
  const isBusy = field => isOpen(company) && company.focus === field && company.scientists > 0;
  return Object.entries(PROTOTYPE).map(([field, path]) => {
    const { level } = company.research[field], colour = isBusy(field) ? '#ffb347' : level ? '#46f0d0' : '#6c7f90';
    return `<path class="${isBusy(field) ? 'busy-part' : ''}" d="${path}" fill="${level ? colour : '#0c141b'}" fill-opacity="${level ? .25 + level * .15 : .8}" stroke="${colour}" stroke-width="1.500" ${level || isBusy(field) ? '' : 'stroke-dasharray="3 2"'}/>`;
  }).join('') + `<path fill="none" stroke="${company.research.computers.level ? '#eafffb' : '#6c7f90'}" stroke-width="2.500" d="M27 10.500H37"/>`;
}

/* ---------- The building ---------- */

function building() {
  const { size, wall } = OFFICE, dice = makeDice(2096), deep = 420;
  // Lit windows in the two fronts below the floor
  let panes = '';
  for (let floor = 0; floor < 16; floor++) for (let i = 0; i < 9; i++) for (const isLeft of [true, false]) {
    if (dice.roll() > .36) continue;
    const top = -26 - floor * 24, from = .55 + i, to = from + .6, point = (at, height) => { const { x, y } = isLeft ? spotAt(at, size, height) : spotAt(size, at, height); return `${x.toFixed(1)} ${y.toFixed(1)}`; };
    panes += `M${point(from, top)}L${point(to, top)}L${point(to, top - 11)}L${point(from, top - 11)}Z`;
  }
  const { x, y } = spotAt(0, 0, wall), left = spotAt(0, size, wall), right = spotAt(size, 0, wall);
  const pane = (from, to) => { const points = [[0, from, 108], [0, to, 108], [0, to, 34], [0, from, 34]].map(point => spotAt(...point)); return `M${points.map(point => `${point.x} ${point.y}`).join('L')}Z`; };
  const windows = pane(4.1, 5.8) + pane(6, 7.7) + pane(7.9, 9.6);
  return `<defs><linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2633"/><stop offset=".6" stop-color="#0c1119"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#46f0d0" stop-opacity=".3"/><stop offset="1" stop-color="#46f0d0" stop-opacity="0"/></radialGradient>
      <clipPath id="tape"><rect x="3" y="3" width="118" height="13"/></clipPath></defs>
    ${shape([[0, size, 0], [size, size, 0], [size, size, -deep], [0, size, -deep]], 'url(#front)')}${shape([[size, size, 0], [size, 0, 0], [size, 0, -deep], [size, size, -deep]], '#0b1018')}
    <path fill="#ffcf87" opacity=".5" d="${panes}"/>${block(0, 0, -9, size, size, 9, ['#1a212b', '#46566a', '#2d3947'])}
    ${repeat(9, i => shape([[i + 1, 0], [i + 1, size]], 'none', 'stroke="#242e3b"') + shape([[0, i + 1], [size, i + 1]], 'none', 'stroke="#242e3b"'))}
    <path fill="#202a37" fill-rule="evenodd" d="M${x} ${y}L${left.x} ${left.y}V${left.y + wall}L${x} ${y + wall}Z${windows}"/><path fill="rgb(20 30 50 / .25)" stroke="#5b6e83" stroke-width="2" d="${windows}"/>
    <path fill="#2a2530" d="M${x} ${y}L${right.x} ${right.y}V${right.y + wall}L${x} ${y + wall}Z"/>
    ${shape([[0, 0, 8], [size, 0, 8], [size, 0, 0], [0, 0, 0]], '#12161e')}${shape([[0, 0, 8], [0, size, 8], [0, size, 0], [0, 0, 0]], '#12161e')}
    <path fill="none" stroke="#64788e" stroke-width="3" stroke-linejoin="round" d="M${left.x} ${left.y + wall}V${left.y}L${x} ${y}L${right.x} ${right.y}V${right.y + wall}"/>`;
}

/* ---------- The five things you can tap ---------- */

// The prototype behind glass
function laboratory(company) {
  const foot = spotAt(1.9, 1.9, 8), c = 3.5, glass = 'rgb(120 240 225 / .09)', edge = 'stroke="#7fd9cc" stroke-opacity=".75"';
  return block(.3, .3, 0, 3.2, 3.2, 8, ['#16302f', '#274a49', '#1d3837']) + `<ellipse cx="${foot.x}" cy="${foot.y}" rx="34" ry="20" fill="url(#glow)"/><ellipse cx="${foot.x}" cy="${foot.y}" rx="25" ry="15" fill="none" stroke="#46f0d0"/>
    <svg x="${foot.x - 31}" y="${foot.y - 85}" width="62" height="88" viewBox="0 0 64 91">${prototype(company)}</svg>` +
    shape([[.3, c, 98], [c, c, 98], [c, c, 8], [.3, c, 8]], glass, edge) + shape([[c, .3, 98], [c, c, 98], [c, c, 8], [c, .3, 8]], glass, edge) + shape([[.3, .3, 98], [c, .3, 98], [c, c, 98], [.3, c, 98]], 'rgb(120 240 225 / .14)', edge) +
    (isOpen(company) ? '' : padlock(foot.x, foot.y - 42));
}

// The board on the wall: the tape with prices, one chart, and how far you are with each rival
function ticker(company) {
  const { market } = company, goal = RIVALS.find(id => !company.taken.includes(id)) ?? RIVALS[0];
  const tape = COMPANY_IDS.map(id => `<tspan fill="#ffb347">${COMPANIES[id].name.toUpperCase()}</tspan><tspan fill="${changeOf(market, id) < 0 ? '#ff6b7f' : '#46f0d0'}"> ${priceNow(market, id).toFixed(1)}${changeOf(market, id) < 0 ? '▼' : '▲'}  </tspan>`).join('');
  return along(3.7, 0, 126, `${bar(0, 0, 124, 66, '#05080c', 'data-middle stroke="#76899d" stroke-width="2.500"')}${bar(3, 3, 118, 13, '#1b0d05')}<g clip-path="url(#tape)"><text class="tape" x="4" y="13" font-size="10" font-weight="700" xml:space="preserve">${tape}</text></g>` +
    (isOpen(company) ? `${repeat(3, i => bar(5, 26 + i * 12, 62, .6, '#17463f'))}${pricePath(market.prices[goal], 6, 24, 60, 34, '#46f0d0')}${RIVALS.map((id, i) => { const isTaken = company.taken.includes(id); return bar(74, 22 + i * 8, 44, 5, '#1b222b') + bar(74, 22 + i * 8, 44 * (isTaken ? 1 : sharesOf(company, id) / 51), 5, isTaken ? '#46f0d0' : '#ff3d6e'); }).join('')}` : padlock(62, 40)));
}

function computer(company) {
  const metal = ['#3b4654', '#252e39', '#1b222b'], screens = [[6.1, 1, 22], [7.25, 1.35, 29], [8.75, 1, 22]], { lines } = company.last ?? {};
  const inside = [
    (w, h) => repeat(5, i => bar(3, 4 + i * 3.5, [10, 14, 7, 12, 9][i], 1.5, '#46f0d0')),
    (w, h) => `<svg x="2" y="2" width="${w - 4}" height="${h - 4}" viewBox="12 60 140 190" color="#ffb347">${owl(false)}</svg>`,
    (w, h) => repeat(4, i => bar(4 + i * 4, h - 4 - [7, 11, 9, 14][i], 2.6, [7, 11, 9, 14][i], lines && lines.mission < 0 ? '#ff6b7f' : '#46f0d0'))
  ];
  return block(5.8, .9, 0, 4, 1.7, 18, ['#5a3f2c', '#3a281c', '#2a1c14']) + block(6.1, 1, 0, .2, 1.4, 17, metal) +
    screens.map(([column, w, h], i) => block(column, 1.15, 22, w, .25, h, metal) + along(column, 1.4, 22 + h, bar(1.5, 1.5, w * 20 - 3, h - 3, '#04110f') + inside[i](w * 20, h)) + block(column + w / 2 - .1, 1.2, 18, .2, .2, 4, metal)).join('') +
    block(6.9, 1.95, 18, 1.6, .45, 2, ['#8d9aa6', '#56616c', '#454e58']) +
    block(7.3, 3.1, 7, .95, .95, 4, ['#7a2f2a', '#552019', '#431913']) + block(7.3, 3.95, 11, .95, .2, 17, ['#8d3a33', '#6b2a23', '#4c1d18']) + block(7.68, 3.5, 0, .2, .2, 7, metal);
}

// The map as a hologram above the table. The pins are the contracts, with what they pay. First it shows some hills, and
// once the world map is open the world lies on it, with every pin in its region.
const TABLE = { column: 4.3, row: 4.8, wide: 4, deep: 3.8, height: 22 };
const placeOnTable = (x, y) => [TABLE.column + x / WORLD_SIZE.wide * TABLE.wide, TABLE.row + y / WORLD_SIZE.high * TABLE.deep];
function worldOnTable(company) {
  const { wide, high } = OFFICE, { x, y } = spotAt(TABLE.column, TABLE.row, TABLE.height), across = TABLE.wide / WORLD_SIZE.wide, down = TABLE.deep / WORLD_SIZE.high;
  const land = open => REGIONS.filter(region => canWorkIn(company, region) === open).map(region => WORLD_SHAPES[region].path).join('');
  return `<g transform="matrix(${across * wide} ${across * high} ${-down * wide} ${down * high} ${x} ${y})"><path fill="#46f0d0" opacity=".3" d="${land(false)}"/><path fill="#46f0d0" opacity=".85" d="${land(true)}"/></g>`;
}
function mapTable(company) {
  const hill = (column, row, size, high) => { const top = [column, row, 22 + high]; return shape([[column - size, row + size, 22], [column + size, row + size, 22], top], 'rgb(70 240 208 / .45)') + shape([[column + size, row - size, 22], [column + size, row + size, 22], top], 'rgb(70 240 208 / .22)'); };
  const isWide = hasMap(company), places = isWide ? company.offers.map(({ region }) => placeOnTable(...WORLD_SHAPES[region].mark)) : [[5, 6.9], [6.3, 5.3], [7.4, 7.3]];
  const pins = company.offers.map((offer, i) => ({ offer, foot: spotAt(...places[i], 22) }));
  if (isWide) {
    // Beside each other, so that no sign covers another one. Each stands as close as it can to its own region.
    const room = 43, middle = pins.reduce((sum, { foot }) => sum + foot.x, 0) / pins.length, most = 352 - 20, sorted = [...pins].sort((a, b) => a.foot.x - b.foot.x), from = Math.min(most - (pins.length - 1) * room, Math.max(100, middle - (pins.length - 1) * room / 2));
    sorted.forEach((pin, i) => Object.assign(pin, { x: from + i * room, y: Math.min(...pins.map(({ foot }) => foot.y)) - 34 }));
  }
  const drawn = pins.map(({ offer, foot, x = foot.x, y = foot.y - 44 }) => `<ellipse class="pulse" cx="${foot.x}" cy="${foot.y}" rx="10" ry="5.500" fill="none" stroke="#ff5a6a" stroke-width="1.500"/><path stroke="#ff5a6a" stroke-width="1.600" d="M${x} ${y + 8}L${foot.x} ${foot.y}"/>${bar(x - 20, y - 13, 40, 25, '#2a0a10', 'rx="2" stroke="#ff5a6a" stroke-width="1.500"')}
      <text x="${x}" y="${y}" text-anchor="middle" font-size="14" font-weight="700" fill="#ffe2a8">${feeOf(offer)}</text><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="7" fill="#ff9aa6">${'★'.repeat(CONTRACT_LEVELS.indexOf(offer.level) + 1)}</text>`).join('');
  return shape([[3.7, 4.4], [8.9, 4.4], [8.9, 9.1], [3.7, 9.1]], 'rgb(70 240 208 / .07)') + block(4.9, 5.3, 0, 2.8, 2.9, 13, ['#222b36', '#1b232d', '#131a22']) + block(4.2, 4.7, 13, 4.2, 4, 7, ['#0b2a2a', '#5b6c7e', '#3c4957'], '#46f0d0') +
    repeat(5, i => shape([[4.9 + i * .7, 4.9, 21], [4.9 + i * .7, 8.5, 21]], 'none', 'stroke="#46f0d0" stroke-opacity=".35" stroke-width=".7"') + shape([[4.4, 5.3 + i * .7, 21], [8.2, 5.3 + i * .7, 21]], 'none', 'stroke="#46f0d0" stroke-opacity=".35" stroke-width=".7"')) +
    (isWide ? worldOnTable(company) : shape([[4.4, 6, 21], [5.8, 6.3, 21], [6.8, 7.700, 21], [8.2, 8, 21], [8.2, 8.25, 21], [6.6, 8, 21], [5.6, 6.6, 21], [4.4, 6.3, 21]], '#3d8fd6', 'opacity=".7"') + hill(5.5, 5.6, .5, 15) + hill(7.5, 6, .6, 20) + hill(5.6, 7.900, .45, 11)) + drawn;
}

// A tank on the workbench, under the lamp of the hoist
function workbench() {
  const blue = ['#5b93d8', '#2f5f9f', '#234a80'], dark = ['#3b434d', '#20262d', '#181d23'];
  return block(.5, 5.4, 0, 3, 4.1, 7, ['#3a3226', '#ffb347', '#6d4f24']) + repeat(7, i => shape([[.5 + i * .43, 9.5, 7], [.7 + i * .43, 9.5, 7], [.58 + i * .43, 9.5, 0], [.38 + i * .43 + (i ? 0 : .12), 9.5, 0]], '#1a1510')) +
    block(.85, 5.9, 7, .6, 3.1, 11, dark) + block(1.35, 6.1, 11, 1.2, 2.7, 12, blue) + block(2.5, 5.9, 7, .6, 3.1, 11, dark) + block(1.45, 6.5, 23, 1, 1.3, 9, ['#7db0ec', '#3f74b8', '#2b5690']) + block(1.85, 7.8, 27, .2, 1.9, 3, dark) +
    `<path fill="#ffe2a8" opacity=".13" d="M${spotAt(2, 7.3, 100).x} ${spotAt(2, 7.3, 100).y}L${spotAt(.6, 9.4, 7).x} ${spotAt(.6, 9.4, 7).y}L${spotAt(3.4, 5.6, 7).x} ${spotAt(3.4, 5.6, 7).y}Z"/>`;
}

// `titles` has the words on the labels, by the name of the page they open
function drawOffice(company, titles) {
  const thing = (go, drawing, column, row, height) => { const { x, y } = spotAt(column, row, height); return `<g role="button" tabindex="0" data-go="${go}" aria-label="${titles[go]}">${drawing}${label(x, y, titles[go])}</g>`; };
  const perch = spotAt(0, 8.5, 34);
  return `<svg class="office" viewBox="0 20 360 452">${building()}
    <svg class="office-owl" x="${perch.x - 2}" y="${perch.y - 50}" width="38" height="52" viewBox="12 60 140 190">${owl(false)}</svg>
    ${thing('shares', ticker(company), 7.6, 0, 152)}${thing('research', laboratory(company), 1.9, 1.9, 124)}${thing('overview', computer(company), 8.9, 3.3, 2)}${thing('design', workbench(), 2.4, 9.2, -6)}${thing('offers', mapTable(company), 7.3, 9, -2)}</svg>`;
}
