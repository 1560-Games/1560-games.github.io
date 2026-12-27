/*
  Land Ahoy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  make-data.js (in the repository in source/land-ahoy): makes the four files with maps, shapes, cities and flags in js/. You only need it to change those.
    node data/make-data.js <folder>
  The folder must hold, besides node_modules with mapshaper, svgo and sharp:
    ne_10m_admin_0_countries.json, ne_10m_admin_0_disputed_areas.json, ne_50m_admin_0_countries.json, ne_50m_populated_places.json
        from https://github.com/nvkelso/natural-earth-vector (folder geojson, public domain)
    flags/be.svg and so on, the folder flags/4x3 of https://github.com/lipis/flag-icons (MIT licence)

  Borders: Natural Earth draws who controls a place. We follow the United Nations instead, so Crimea belongs to
  Ukraine, the Golan Heights to Syria, Somaliland to Somalia and the north of Cyprus to Cyprus. Western Sahara is on the map as a place of its own.
*/
const fs = require('fs'), path = require('path');
const from = path.resolve(process.argv[2]), out = ['../js', '../../games/land-ahoy/js'].map(folder => path.join(__dirname, folder)).find(fs.existsSync);
const need = require('module').createRequire(path.join(from, 'package.json'));
const mapshaper = need('mapshaper'), { optimize } = need('svgo'), sharp = need('sharp');
const read = name => JSON.parse(fs.readFileSync(path.join(from, name), 'utf8'));
const { COUNTRIES } = new Function(fs.readFileSync(path.join(out, 'countries.js'), 'utf8') + '\nreturn { COUNTRIES };')();
const codes = Object.keys(COUNTRIES);
const header = (name, about) => `/*
  Land Ahoy, Copyright (C) 2026 the 1560 Games contributors
  ${name}: ${about}
  Made by make-data.js, see README.md, so do not change it by hand.
*/
`;

/* ---------- Which country is a piece of land? ---------- */

// Pieces that Natural Earth keeps apart, and the country they belong to
const BELONGS_TO = { SOL: 'so', CYN: 'cy', CNM: 'cy', ALD: 'fi', HKG: 'cn', MAC: 'cn', KAB: 'kz', USG: 'cu', KOS: 'xk', PSX: 'ps' };
const codeOf = ({ ADM0_A3, ISO_A2_EH }) => {
  const code = BELONGS_TO[ADM0_A3] ?? ISO_A2_EH.toLowerCase();
  return codes.includes(code) && !['IOA', 'ATC', 'CSI'].includes(ADM0_A3) ? code : ADM0_A3.toLowerCase();
};
const isCrimea = ring => ring.every(([x, y]) => x > 32 && x < 36.8 && y > 44 && y < 46.4);

// Every ring of land apart, with its code
function pieces(file) {
  const features = [];
  for (const { properties, geometry } of read(file).features) {
    if (properties.ADM0_A3 === 'ATA') continue;
    const code = codeOf(properties);
    for (const polygon of geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates) {
      const id = code === 'ru' && isCrimea(polygon[0]) ? 'ua' : code;
      features.push({ type: 'Feature', properties: { id }, geometry: { type: 'Polygon', coordinates: polygon } });
    }
  }
  return features;
}
const asFile = features => JSON.stringify({ type: 'FeatureCollection', features });
// Easter Island is too small for the rough map, but one of the places is there
const isEasterIsland = ({ geometry }) => geometry.coordinates[0].every(([x, y]) => x > -110 && x < -109 && y > -28 && y < -26);

// Cuts the Golan Heights out of every country and gives them to Syria. The rest of a command for mapshaper comes after it.
const golan = () => asFile(read('ne_10m_admin_0_disputed_areas.json').features.filter(({ properties }) => properties.BRK_NAME === 'Golan Heights')
  .map(({ geometry }) => ({ type: 'Feature', properties: { id: 'sy' }, geometry })));
const WITH_GOLAN = '-i in.json -clean -i golan.json -erase golan.json target=in -merge-layers target=in,golan force name=all -explode ' +
  // The border on the two maps is not quite the same, so a few crumbs are left
  `-each 'if (id === "il" && this.centroidX > 35.6 && this.centroidY > 32.6 && this.area < 2e8) id = "sy"'`;

/* ---------- The world map ---------- */

// A border between two countries is one line in this format (TopoJSON), so the map stays small and has no gaps.
async function makeWorld() {
  const done = await mapshaper.applyCommands(WITH_GOLAN + ' -dissolve2 id -explode -simplify weighted 32% keep-shapes -clean -dissolve2 id -o out.json format=topojson quantization=20000 id-field=id',
    { 'in.json': asFile([...pieces('ne_50m_admin_0_countries.json'), ...pieces('ne_10m_admin_0_countries.json').filter(isEasterIsland)]), 'golan.json': golan() });
  const { transform, arcs, objects } = JSON.parse(done['out.json']);
  const lands = Object.fromEntries(Object.values(objects)[0].geometries.map(({ id, properties, type, arcs: rings }) =>
    [id ?? properties.id, type === 'Polygon' ? [rings] : rings]));
  const missing = codes.filter(code => !lands[code]);
  if (missing.length) console.log('not on the map:', missing.join(' '));
  fs.writeFileSync(path.join(out, 'world.js'), header('world.js', 'the world map, from Natural Earth (public domain). How to read it is in map.js.') +
    `const WORLD = ${JSON.stringify({ scale: transform.scale, move: transform.translate, lands, lines: arcs.map(arc => arc.flat().join(' ')) }).replace(/"lines":/, '\n"lines":')};\n`);
}

/* ---------- The shapes ---------- */

const RADIUS = 6371, rad = Math.PI / 180, SIZE = 600;
const toVector = ([lon, lat]) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)];

// Lambert's azimuthal projection around the middle of the country: every country gets its true shape and area
function projectAround(rings) {
  const sum = rings.flat().map(toVector).reduce((a, b) => a.map((value, i) => value + b[i]), [0, 0, 0]), length = Math.hypot(...sum);
  const lat0 = Math.asin(sum[2] / length), lon0 = Math.atan2(sum[1], sum[0]);
  return rings.map(ring => ring.map(([lon, lat]) => {
    const f = lat * rad, l = lon * rad - lon0, k = RADIUS * Math.sqrt(2 / (1 + Math.sin(lat0) * Math.sin(f) + Math.cos(lat0) * Math.cos(f) * Math.cos(l)));
    return [k * Math.cos(f) * Math.sin(l), -k * (Math.cos(lat0) * Math.sin(f) - Math.sin(lat0) * Math.cos(f) * Math.cos(l))];
  }));
}
const areaOf = ring => Math.abs(ring.reduce((sum, [x, y], i) => { const [u, v] = ring[(i + 1) % ring.length]; return sum + x * v - u * y; }, 0) / 2);
const boxOf = points => points.reduce(([a, b, c, d], [x, y]) => [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)], [1e9, 1e9, -1e9, -1e9]);
const gap = (a, b) => Math.hypot(Math.max(0, a[0] - b[2], b[0] - a[2]), Math.max(0, a[1] - b[3], b[1] - a[3]));

// Leaves out points that make less than `limit` difference (Douglas and Peucker)
function thin(points, limit) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let most = 0, where = 0;
  points.forEach(([x, y], i) => {
    const off = length ? Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length : Math.hypot(x - a[0], y - a[1]);
    if (off > most) [most, where] = [off, i];
  });
  return most <= limit ? [a, b] : [...thin(points.slice(0, where + 1), limit).slice(0, -1), ...thin(points.slice(where), limit)];
}

// Islands far from the rest would make the country very small on the screen, so they are left out. The number says
// how far away a piece may be, compared with the size of the largest piece.
const REACH = { us: .05, fr: .2, cl: .1, ec: .2, es: .15, pt: .2, no: .12, nl: .3, au: .15, za: .2, cr: .2, co: .1, ve: .2, br: .05, in: .08, ru: .3, ca: .3, jp: .1, gq: 1.5, st: 9, mu: .5, ag: 9, vc: 9, kn: 9, cv: 9, km: 9, bs: 1.5, mt: 9, tt: 9, fj: 1.2, vu: 9, sb: 3, to: 1.5, ws: 9, id: 1, ph: 1, dk: 1, gr: 1, nz: .12, ye: .1, om: .3, my: 1.5 };

async function makeShapes() {
  const done = await mapshaper.applyCommands(WITH_GOLAN + ' -dissolve2 id -o out.json', { 'in.json': asFile(pieces('ne_10m_admin_0_countries.json')), 'golan.json': golan() });
  const lines = [];
  for (const { properties: { id }, geometry } of JSON.parse(done['out.json']).features) {
    if (!codes.includes(id)) continue;
    const lands = (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).sort((a, b) => areaOf(b[0]) - areaOf(a[0]));
    // First choose the pieces, in a projection around the largest one, and then project again around those
    const rough = projectAround([lands[0][0], ...lands.map(land => land[0])]).slice(1), boxes = rough.map(boxOf);
    const reach = (REACH[id] ?? .4) * Math.hypot(boxes[0][2] - boxes[0][0], boxes[0][3] - boxes[0][1]), chosen = [0];
    for (let grown = true; grown;) {
      grown = false;
      boxes.forEach((box, i) => {
        if (chosen.includes(i) || !chosen.some(other => gap(boxes[other], box) < reach)) return;
        chosen.push(i);
        grown = true;
      });
    }
    const rings = projectAround(chosen.flatMap(i => lands[i])), [left, top, right, bottom] = boxOf(rings.flat());
    const scale = SIZE / Math.max(right - left, bottom - top);
    const text = rings.map(ring => ring.map(([x, y]) => [(x - left) * scale, (y - top) * scale]))
      .filter((ring, i) => i === 0 || areaOf(ring) > 5)
      .map(ring => {
        const half = Math.floor(ring.length / 2), points = [...thin(ring.slice(0, half + 1), 1.2).slice(0, -1), ...thin(ring.slice(half), 1.2)].map(point => point.map(Math.round));
        let [x, y] = points[0], text = `M${x} ${y}l`;
        for (const [u, v] of points.slice(1, -1)) { text += `${u - x} ${v - y} `; [x, y] = [u, v]; }
        return text.trim().replace(/ -/g, '-') + 'z';
      }).join('');
    lines.push(`  ${id}: [${Math.round((right - left) * scale)}, ${Math.round((bottom - top) * scale)}, '${text}']`);
  }
  fs.writeFileSync(path.join(out, 'shapes.js'), header('shapes.js', `the outline of every country, from Natural Earth (public domain).
  A line is [width, height, an outline for a <path> in SVG]. North is up.`) + `const SHAPES = {\n${lines.sort().join(',\n')}\n};\n`);
}

/* ---------- Capitals and other large cities ---------- */

const { LEAVE_OUT, NO_CAPITAL, NAMES, ADD } = require('./city-names.js');

function makeCities() {
  const lists = Object.fromEntries(codes.map(code => [code, []]));
  const all = read('ne_50m_populated_places.json').features.map(({ properties, geometry }) => ({ ...properties, at: geometry.coordinates }));
  for (const city of all.sort((a, b) => b.POP_MAX - a.POP_MAX)) {
    const code = BELONGS_TO[city.ADM0_A3] ?? codes.find(code => code === (city.ISO_A2 === '-99' ? { FRA: 'fr', NOR: 'no', KOS: 'xk' }[city.ADM0_A3] : city.ISO_A2.toLowerCase()));
    if (!code || !lists[code]) continue;
    if (LEAVE_OUT.includes(city.NAME_EN)) continue;
    const isCapital = city.FEATURECLA === 'Admin-0 capital' && !NO_CAPITAL.includes(city.NAME_EN);
    const names = NAMES[city.NAME_EN] ?? [city.NAME_EN, city.NAME_NL, city.NAME_FR, city.NAME_DE];
    const cities = lists[code].filter(([capital]) => !capital).length;
    if (!isCapital && !NO_CAPITAL.includes(city.NAME_EN) && (cities >= 3 || city.POP_MAX < 700000)) continue;
    lists[code].push([isCapital, +city.at[1].toFixed(2), +city.at[0].toFixed(2), ...names.map(name => name.replaceAll("'", '’'))]);
  }
  for (const [code, cities] of Object.entries(ADD)) lists[code].push(...cities);
  const line = ([isCapital, lat, lon, ...names]) => {
    while (names.length > 1 && new Set(names).size === 1) names.pop();
    return `[${isCapital ? 1 : 0}, ${lat}, ${lon}, ${names.map(name => `'${name}'`).join(', ')}]`;
  };
  fs.writeFileSync(path.join(out, 'cities.js'), header('cities.js', `the capital of every country and up to three other large cities, from Natural Earth (public domain).
  A line is [1 for a capital, latitude, longitude, English, Dutch, French, German], or one name if they are all the same.
  Names that had to be better are in city-names.js, next to make-data.js.`) + `const CITIES = {\n${codes.map(code => `  ${code}: [${lists[code].sort((a, b) => b[0] - a[0]).map(line).join(', ')}]`).join(',\n')}\n};\n`);
  console.log('without a capital:', codes.filter(code => !lists[code].some(([capital]) => capital)).join(' '));
}

/* ---------- The flags ---------- */

async function makeFlags() {
  const lines = [], small = {};
  for (const code of codes) {
    const source = fs.readFileSync(path.join(from, 'flags', code + '.svg'), 'utf8');
    // The more there is in a flag, the less every tiny line matters
    const precision = source.length > 60000 ? 0 : source.length > 9000 ? 1 : 2;
    const { data } = optimize(source, { multipass: true, floatPrecision: precision, plugins: ['preset-default'] });
    lines.push(`  ${code}: '${data.replaceAll("'", '&apos;').replace(/\n/g, ' ')}'`);
    const picture = async text => new Uint8Array(await sharp(Buffer.from(text), { density: 72 }).flatten({ background: '#fff' }).resize(32, 24, { fit: 'fill' }).removeAlpha().raw().toBuffer());
    small[code] = await picture(data);
    const loss = difference(small[code], await picture(source));
    if (loss > 6) console.log('check the flag of', code, loss.toFixed(1));
  }
  // The flags that look most like each other, for the harder levels. The number of the first is how alike they are.
  const alike = codes.map(code => {
    const others = codes.filter(other => other !== code).map(other => [difference(small[code], small[other]), other]).sort((a, b) => a[0] - b[0]);
    for (const [much, other] of others.slice(0, 3)) if (much < 22 && code < other) console.log('nearly the same:', code, other, much.toFixed(1));
    return `  ${code}: '${others.slice(0, 8).map(([, other]) => other).join(' ')}'`;
  });
  fs.writeFileSync(path.join(out, 'flags.js'), header('flags.js', `the flags, from flag-icons (https://github.com/lipis/flag-icons), made smaller.
  Copyright (c) 2013 Panayiotis Lipiridis, MIT licence, see FLAGS-LICENSE.txt in this folder.
  All flags are drawn 4 wide and 3 high here, also when the real flag has another shape.`) +
    `const FLAGS = {\n${lines.join(',\n')}\n};\n\n// For every flag, the eight that look most like it\nconst FLAGS_ALIKE = {\n${alike.join(',\n')}\n};\n`);
}
const difference = (a, b) => a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / a.length;

(async () => {
  const wanted = process.argv[3]?.split(',') ?? ['world', 'shapes', 'cities', 'flags'];
  if (wanted.includes('world')) await makeWorld();
  if (wanted.includes('shapes')) await makeShapes();
  if (wanted.includes('cities')) makeCities();
  if (wanted.includes('flags')) await makeFlags();
})();
