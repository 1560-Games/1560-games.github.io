/*
  Land Ahoy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  map.js: calculating with the map: where a country lies, how far two places are apart, and from latitude and
  longitude to the flat map and back. Drawing the map is in map-screen.js.
*/

const RAD = Math.PI / 180;

/* ---------- Reading world.js ----------
   The map is a list of lines. A border between two countries is in it only once. A line is "x y x y ...": first where it
   starts and then every step from there, in small whole numbers. A piece of land is a list of rings (its outline, and
   perhaps holes), and a ring is a list of line numbers. A number below 0 means: this line backwards, -1 is line 0. */
const LINES = WORLD.lines.map(text => {
  const numbers = text.split(' ').map(Number), points = [];
  for (let i = 0, x = 0, y = 0; i < numbers.length; i += 2) {
    x += numbers[i];
    y += numbers[i + 1];
    points.push([x * WORLD.scale[0] + WORLD.move[0], y * WORLD.scale[1] + WORLD.move[1]]);
  }
  return points;
});

// All rings of a country, each a list of [longitude, latitude]
const ringsOf = code => WORLD.lands[code].flat().map(ring =>
  ring.flatMap(number => (number < 0 ? LINES[~number].toReversed() : LINES[number]).slice(1)));

// Is this place in the country? Walk from the place to the east: whoever crosses the border an odd number of times was inside.
function isInCountry([lat, lon], code) {
  let inside = false;
  for (const ring of ringsOf(code)) {
    ring.forEach(([x, y], i) => {
      const [u, v] = ring.at(i - 1);
      if ((y > lat) !== (v > lat) && lon < (u - x) * (lat - y) / (v - y) + x) inside = !inside;
    });
  }
  return inside;
}

// The distance over the globe in kilometres, between two places [latitude, longitude]
function kilometres([lat, lon], [lat2, lon2]) {
  const part = Math.sin((lat2 - lat) * RAD / 2) ** 2 + Math.cos(lat * RAD) * Math.cos(lat2 * RAD) * Math.sin((lon2 - lon) * RAD / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(part)));
}

/* ---------- The flat map ----------
   This is Miller's projection. North is up everywhere, and the far north is enlarged less than on most maps on the internet.
   The map is cut in the Bering Strait, so Russia stays in one piece: everything west of that comes on the right. */
const CUT = -168.5;
const flatX = lon => lon * RAD;
const flatY = lat => -1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * lat * RAD));
const toFlat = ([lat, lon]) => [flatX(lon < CUT ? lon + 360 : lon), flatY(lat)];
const fromFlat = ([x, y]) => {
  const lon = x / RAD;
  return [2.5 * (Math.atan(Math.exp(-y / 1.25)) - Math.PI / 4) / RAD, lon > 180 ? lon - 360 : lon];
};
const MAP_EDGES = { left: flatX(-171), right: flatX(192), top: flatY(83.8), bottom: flatY(-57) };
