/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-world.js: the world map, as one SVG drawing. The outlines are in world-shapes.js and the rules in world.js.
  A region is a <g data-region="name"> that you can tap. hq-screen.js does the rest.
*/

// The signs, drawn around 0, 0. The same ones are in the list below the map.
const SIGNS = {
  office: '<path fill="#ffb347" stroke="#05080f" stroke-width=".8" d="M-3.200 4V-4H3.200V4Z"/><path stroke="#05080f" stroke-width="1" d="M-1.600 -2H1.600M-1.600 0H1.600M-1.600 2H1.600"/>',
  centre: '<path fill="#ffb347" stroke="#05080f" stroke-width=".8" d="M-4.500 4V-1L0 -4.500L4.500 -1V4Z"/><path fill="#05080f" d="M-2 4V.5H2V4Z"/>',
  both: '<path fill="#ffb347" stroke="#05080f" stroke-width=".8" d="M-5.500 4.500V-.500L-1.500 -3V-5.500H4.500V4.500Z"/><path stroke="#05080f" stroke-width="1" d="M.3 -3.300H2.800M.3 -1H2.800M.3 1.300H2.800"/><path fill="#05080f" d="M-4 4.500V1.500H-1.200V4.500Z"/>',          // an office and a centre in the same place
  rivalHome: '<path fill="#ff5a6a" stroke="#05080f" stroke-width=".8" d="M-4.500 4V-3.500L-2 -1L0 -4.500L2 -1L4.500 -3.500V4Z"/>',
  rival: '<path fill="#ff5a6a" stroke="#05080f" stroke-width=".8" d="M0 -3.500L3.500 0L0 3.500L-3.500 0Z"/>',
  unrest: '<circle r="4" fill="none" stroke="#ffe2a8" stroke-width="1.500"/><circle r="1.300" fill="#ffe2a8"/>',
  contract: '<circle r="5" fill="#eafffb" stroke="#05080f"/>'
};
const sign = (name, x, y) => `<g transform="translate(${x} ${y}) scale(1.150)">${SIGNS[name]}</g>`;
const contractSign = (number, x, y) => `<g transform="translate(${x} ${y}) scale(1.150)"><path fill="#eafffb" stroke="#05080f" stroke-width=".8" d="M0 7L-3 3.500A6 6 0 1 1 3 3.500Z"/><text y="1" text-anchor="middle" font-size="8.500" font-weight="700" fill="#05080f">${number}</text></g>`;

// How you stand in a region: 'strong', 'near', or 'half' when only an office or only a centre is close by, else 'far'
const standIn = (company, region) => (canWorkIn(company, region) ? (strengthIn(company, region) === 1 ? 'strong' : 'near') : hasOffice(company, region) || hasSupply(company, region) ? 'half' : 'far');
const signsIn = (company, region) => [
  ...(SITE_KINDS.every(kind => ownsSite(company, kind, region)) ? ['both'] : SITE_KINDS.filter(kind => ownsSite(company, kind, region))),
  ...rivalsIn(company, region).map(id => (RIVAL_HOMES[id] === region ? 'rivalHome' : 'rival'))
];

// The links of the region you chose. Some go round the back of the world: they leave on the left and come in on the right.
function linksOf(region) {
  const { wide } = WORLD_SIZE;
  return NEIGHBOURS[region].map(other => {
    const [x, y] = WORLD_SHAPES[region].mark, [toX, toY] = WORLD_SHAPES[other].mark, round = toX - x > wide / 2 ? -wide : x - toX > wide / 2 ? wide : 0;
    return `M${x} ${y}L${toX + round} ${toY}` + (round ? `M${x - round} ${y}L${toX} ${toY}` : '');
  }).join('');
}

// names: what each region is called aloud, by region
function drawWorld(company, chosen, names) {
  const { wide, high } = WORLD_SIZE, unrest = unrestIn(company);
  const regions = REGIONS.map(region => `<g class="region ${standIn(company, region)} ${region === chosen ? 'chosen' : ''}" role="button" tabindex="0" data-region="${region}" aria-label="${names[region]}" aria-pressed="${region === chosen}"><path d="${WORLD_SHAPES[region].path}"/></g>`);
  const signs = REGIONS.map(region => {
    const [x, y] = WORLD_SHAPES[region].mark, list = signsIn(company, region), numbers = company.offers.flatMap((offer, i) => (offer.region === region ? [i + 1] : []));
    return (unrest[region] ? `<circle class="pulse" cx="${x}" cy="${y}" r="12" fill="none" stroke="#ffe2a8" stroke-width="1.500"/>` : '') +
      list.map((name, i) => sign(name, x + (i - (list.length - 1) / 2) * 10, y)).join('') +
      numbers.map((number, i) => contractSign(number, x + (i - (numbers.length - 1) / 2) * 14, y - (list.length ? 14 : 5))).join('');
  });
  return `<svg class="world" viewBox="-2 -6 ${wide + 4} ${high + 8}">${regions.join('')}${chosen ? `<path class="links" d="${linksOf(chosen)}"/>` : ''}<g class="signs">${signs.join('')}</g></svg>`;
}
// Tapped the sea? Then the nearest region counts, if it is close by.
function regionNear(x, y) {
  const far = region => { const [markX, markY] = WORLD_SHAPES[region].mark; return Math.sqrt((markX - x) ** 2 + (markY - y) ** 2); };
  const nearest = REGIONS.reduce((best, region) => (far(region) < far(best) ? region : best));
  return far(nearest) < 24 ? nearest : null;
}
