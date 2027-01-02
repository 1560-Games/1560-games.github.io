// Corpobellum, GPL-3.0-or-later
// Makes js/world-shapes.js: the outlines of the eighteen regions, from the public domain map of Natural Earth.
//   npm install mapshaper world-atlas     (in a folder of your own)
//   NODE_PATH=that-folder/node_modules node data/make-world.js
const mapshaper = require('mapshaper'), fs = require('fs'), path = require('path');
const world = fs.readFileSync(require.resolve('world-atlas/countries-110m.json'), 'utf8');

// Which countries make up a region. Three large ones are cut in two along a meridian: see CUTS.
const REGIONS = {
  pacificCoast: 'west:Canada, west:United States of America',
  greatLakes: 'east:Canada, east:United States of America',
  caribbean: 'Mexico, Guatemala, Belize, Honduras, El Salvador, Nicaragua, Costa Rica, Panama, Cuba, Jamaica, Haiti, Dominican Rep., Puerto Rico, Bahamas, Trinidad and Tobago, Colombia, Venezuela',
  amazon: 'Brazil, Guyana, Suriname, Ecuador, Peru, Bolivia',
  southernCone: 'Argentina, Chile, Uruguay, Paraguay, Falkland Is.',
  northSea: 'United Kingdom, Ireland, Iceland, Greenland, Norway, Sweden, Denmark, Finland, Netherlands, Belgium, Luxembourg, Germany, France, Switzerland, Austria',
  easternPlains: 'west:Russia, Estonia, Latvia, Lithuania, Poland, Belarus, Ukraine, Moldova, Romania, Czechia, Slovakia, Hungary',
  mediterranean: 'Portugal, Spain, Italy, Slovenia, Croatia, Bosnia and Herz., Serbia, Montenegro, Kosovo, Albania, Macedonia, Greece, Bulgaria, Turkey, Cyprus, N. Cyprus, Syria, Lebanon, Israel, Palestine, Tunisia, Georgia',
  sahara: 'Morocco, W. Sahara, Algeria, Libya, Egypt, Mauritania, Mali, Niger, Chad, Sudan',
  gulfOfGuinea: "Senegal, Gambia, Guinea-Bissau, Guinea, Sierra Leone, Liberia, Côte d'Ivoire, Burkina Faso, Ghana, Togo, Benin, Nigeria, Cameroon, Eq. Guinea, Gabon, Congo, Central African Rep.",
  southernAfrica: 'Dem. Rep. Congo, Angola, Zambia, Malawi, Mozambique, Zimbabwe, Botswana, Namibia, South Africa, Lesotho, eSwatini, Madagascar, Tanzania, Kenya, Uganda, Rwanda, Burundi, S. Sudan',
  gulf: 'Saudi Arabia, Yemen, Oman, United Arab Emirates, Qatar, Kuwait, Iraq, Jordan, Iran, Ethiopia, Eritrea, Djibouti, Somalia, Somaliland, Armenia, Azerbaijan',
  centralAsia: 'Kazakhstan, Uzbekistan, Turkmenistan, Kyrgyzstan, Tajikistan, Afghanistan, Mongolia',
  siberia: 'east:Russia',
  indianOcean: 'India, Pakistan, Nepal, Bhutan, Bangladesh, Sri Lanka',
  southeastAsia: 'Myanmar, Thailand, Laos, Cambodia, Vietnam, Malaysia, Brunei, Indonesia, Timor-Leste, Philippines',
  eastAsia: 'China, Japan, North Korea, South Korea, Taiwan',
  oceania: 'Australia, New Zealand, Papua New Guinea, Solomon Is., Vanuatu, New Caledonia, Fiji'
};
const CUTS = { Canada: -100, 'United States of America': -100, Russia: 60 }, WIDE = 360;
// Where the signs of a region stand: degrees east and north
const MARKS = {
  pacificCoast: [-118, 46], greatLakes: [-84, 44], caribbean: [-82, 18], amazon: [-57, -8], southernCone: [-66, -37], northSea: [3, 56], easternPlains: [37, 57], mediterranean: [20, 39], sahara: [10, 25],
  gulfOfGuinea: [2, 8], southernAfrica: [24, -16], gulf: [47, 24], centralAsia: [67, 45], siberia: [103, 63], indianOcean: [78, 19], southeastAsia: [112, 2], eastAsia: [113, 34], oceania: [136, -26]
};

(async () => {
  const run = (command, input) => mapshaper.applyCommands(command, input);
  const own = Object.fromEntries(Object.entries(REGIONS).flatMap(([region, list]) => list.split(', ').map(name => [name, region])));
  const all = JSON.parse((await run('-i w.json -o all.json target=countries format=geojson', { 'w.json': world }))['all.json']);
  const parts = {};
  const layer = async (name, box) => (await run(`-i w.json -filter "name === ${JSON.stringify(name).replace(/"/g, "'")}" -clip bbox=${box} -o out.json format=geojson`, { 'w.json': JSON.stringify(all) }))['out.json'];
  const features = [];
  for (const feature of all.features) {
    const { name } = feature.properties, cut = CUTS[name];
    if (cut === undefined) {
      if (!own[name]) console.log('left out:', name);
      else if (name !== 'France') features.push({ ...feature, properties: { region: own[name] } });
      // French Guiana lies in the Amazon
      else for (const [region, box] of [['amazon', '-60,0,-50,10'], ['northSea', '-10,40,10,52']]) for (const part of JSON.parse(await layer(name, box)).features) features.push({ ...part, properties: { region } });
      continue;
    }
    // The tip of Siberia lies across the date line, so it is in the west of the map
    const boxes = name === 'Russia' ? [['west', `-100,-90,${cut},90`], ['east', `${cut},-90,180,90`], ['east', '-180,-90,-100,90']] : [['west', `-180,-90,${cut},90`], ['east', `${cut},-90,180,90`]];
    for (const [side, box] of boxes) for (const part of JSON.parse(await layer(name, box)).features) {
      features.push({ ...part, properties: { region: own[side + ':' + name] } });
    }
  }
  if (features.length < 170) throw new Error('countries are missing');
  const points = { type: 'FeatureCollection', features: Object.entries(MARKS).map(([mark, coordinates]) => ({ type: 'Feature', properties: { mark }, geometry: { type: 'Point', coordinates } })) };
  const made = await run('-i map.json -snap interval=0.01 -simplify visvalingam weighted 45% keep-shapes -clean -filter-islands min-vertices=4 min-area=9000km2 -dissolve region -proj +proj=mill +lon_0=10 densify -o map.json format=geojson', { 'map.json': JSON.stringify({ type: 'FeatureCollection', features }) })
    .catch(error => { throw error; });
  const mill = ([lon, lat]) => { const p = lat * Math.PI / 180; return [lon, 1.25 * Math.asinh(Math.tan(.8 * p)) * 180 / Math.PI]; };
  const shapes = JSON.parse(made['map.json']).features, rings = ({ type, coordinates }) => (type === 'Polygon' ? coordinates : coordinates.flat());
  const every = shapes.flatMap(({ geometry }) => rings(geometry).flat()), R = 6378137 * Math.PI / 180;
  const left = Math.min(...every.map(([x]) => x)), right = Math.max(...every.map(([x]) => x)), top = Math.max(...every.map(([, y]) => y)), bottom = Math.min(...every.map(([, y]) => y)), scale = WIDE / (right - left);
  const spot = ([x, y]) => [Math.round((x - left) * scale * 10) / 10, Math.round((top - y) * scale * 10) / 10];
  const paths = Object.fromEntries(shapes.map(({ properties, geometry }) => [properties.region, rings(geometry).map(ring => {
    const list = ring.slice(0, -1).map(spot).filter((point, i, whole) => !i || String(point) !== String(whole[i - 1]));
    return 'M' + list.map(point => point.join(' ')).join('L') + 'Z';
  }).join('')]));
  const middles = Object.fromEntries(Object.entries(MARKS).map(([region, [lon, lat]]) => { const [x, y] = mill([lon - 10, lat]); return [region, spot([x * R, y * R])]; }));
  const text = `/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  world-shapes.js: the outlines of the eighteen regions, and the place of their signs. MADE by data/make-world.js: change that one.
  The map is from Natural Earth (naturalearthdata.com), which is in the public domain.
*/
const WORLD_SIZE = { wide: ${WIDE}, high: ${Math.ceil((top - bottom) * scale)} };
const WORLD_SHAPES = {
${Object.keys(REGIONS).map(region => `  ${region}: { mark: [${middles[region].join(', ')}], path: '${paths[region]}' }`).join(',\n')}
};
`;
  fs.writeFileSync(path.join(__dirname, '../js/world-shapes.js'), text);
  console.log(text.length, 'bytes', Math.ceil((top - bottom) * scale), 'high');
})();
