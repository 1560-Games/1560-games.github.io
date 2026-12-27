/*
  Land Ahoy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  map-screen.js: draws the map of the world, and lets you move it, enlarge it and put a pin in it.
  screen.js uses only these:
    startMap(onPin)     once, when the page opens. onPin([latitude, longitude]) is called for every tap
    showMap(content)    draws { pin, target, name, country }. All may be missing. target is where the place really is
    moveMapTo(area)     glides to { left, top, right, bottom } on the flat map, see map.js
    wholeWorld()        glides back to the whole world
    areaAround(places)  the area with these places [latitude, longitude] in it, with some room around them
    areaOfCountry(code) the area of a country
*/

const MOST_ZOOM = 60;              // so many times larger than when the whole world is on the screen
const TAP_ZOOM = 4;                // a tap on the whole world first enlarges it, so you can put the pin more precisely
const GLIDE_TIME = 450;            // milliseconds

const mapCanvas = document.getElementById('map-canvas');
let mapPaths = null;               // the outlines for the canvas, made the first time they are needed
let mapPlace = null;               // { x, y, scale }: what is in the middle, and how many pixels one step on the flat map is
let mapContent = {};
let mapGlide = 0;                  // the number of the animation frame, or 0

/* ---------- The outlines ---------- */

function makeMapPaths() {
  // All points of one piece go to the same side of the cut
  const trace = (path, points, isClosed) => {
    const isBehind = Math.max(...points.map(([lon]) => lon)) < CUT;
    let from = null;
    for (const [lon, lat] of points) {
      // Natural Earth cuts countries in two at 180 degrees. Do not draw a border along that cut.
      const isCut = !isClosed && from && Math.abs(lon) > 179.98 && Math.abs(from) > 179.98;
      path[from === null || isCut ? 'moveTo' : 'lineTo'](flatX(isBehind ? lon + 360 : lon), flatY(lat));
      from = lon;
    }
    if (isClosed) path.closePath();
  };
  mapPaths = { lands: {}, all: new Path2D(), borders: new Path2D() };
  for (const code of Object.keys(WORLD.lands)) {
    mapPaths.lands[code] = new Path2D();
    for (const ring of ringsOf(code)) trace(mapPaths.lands[code], ring, true);
    mapPaths.all.addPath(mapPaths.lands[code]);
  }
  for (const line of LINES) trace(mapPaths.borders, line, false);
}

/* ---------- Where we look ---------- */

const mapSize = () => ({ width: mapCanvas.clientWidth, height: mapCanvas.clientHeight });
const smallestScale = () => {
  const { width, height } = mapSize();
  return Math.min(width / (MAP_EDGES.right - MAP_EDGES.left), height / (MAP_EDGES.bottom - MAP_EDGES.top));
};

// Keeps the map on the screen: no further away than the whole world, and no empty sea beside it
function fitMap({ x, y, scale }) {
  const { width, height } = mapSize(), least = smallestScale();
  const good = Math.max(least, Math.min(least * MOST_ZOOM, scale));
  const keep = (value, from, to, size) => (to - from <= size / good ? (from + to) / 2 :
    Math.max(from + size / good / 2, Math.min(to - size / good / 2, value)));
  return { x: keep(x, MAP_EDGES.left, MAP_EDGES.right, width), y: keep(y, MAP_EDGES.top, MAP_EDGES.bottom, height), scale: good };
}

const placeOfArea = ({ left, top, right, bottom }) => {
  const { width, height } = mapSize();
  return { x: (left + right) / 2, y: (top + bottom) / 2, scale: Math.min(width / (right - left), height / (bottom - top)) };
};

function boxAround(points, room, least) {
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  const extra = Math.max(least, room * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)));
  return { left: Math.min(...xs) - extra, right: Math.max(...xs) + extra, top: Math.min(...ys) - extra, bottom: Math.max(...ys) + extra };
}
const areaAround = places => boxAround(places.map(toFlat), .35, .06);
const areaOfCountry = code => boxAround(ringsOf(code).reduce((most, ring) => (ring.length > most.length ? ring : most), [])
  .map(([lon, lat]) => toFlat([lat, lon])), .6, .06);

function stopGlide() {
  cancelAnimationFrame(mapGlide);
  mapGlide = 0;
}

function glideTo(wanted) {
  stopGlide();
  const from = mapPlace, to = fitMap(wanted), started = performance.now();
  if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    mapPlace = to;
    return drawMap();
  }
  const step = now => {
    if (!mapCanvas.clientWidth) {        // the map went away meanwhile: begin with the whole world next time
      mapPlace = null;
      mapGlide = 0;
      return;
    }
    const part = Math.min(1, Math.max(0, now - started) / GLIDE_TIME), smooth = part * part * (3 - 2 * part);
    const scale = from.scale * (to.scale / from.scale) ** smooth;
    // While the scale changes, let the middle move along with it, or the map seems to swing
    const moved = Math.abs(to.scale / from.scale - 1) < .01 ? smooth : (1 / from.scale - 1 / scale) / (1 / from.scale - 1 / to.scale);
    mapPlace = fitMap({ x: from.x + (to.x - from.x) * moved, y: from.y + (to.y - from.y) * moved, scale });
    mapGlide = part < 1 ? requestAnimationFrame(step) : 0;
    drawMap();
  };
  mapGlide = requestAnimationFrame(step);
}
const moveMapTo = area => glideTo(placeOfArea(area));
const wholeWorld = () => moveMapTo(MAP_EDGES);

/* ---------- Drawing ---------- */

// A canvas does not know the names of colours in style.css, so a hidden element looks them up
function mapColour(name) {
  const probe = document.getElementById('map-probe');
  probe.style.color = `var(--${name})`;
  return getComputedStyle(probe).color;
}

function drawPin(paint, x, y, colour) {
  paint.beginPath();
  paint.moveTo(x, y);
  paint.bezierCurveTo(x - 4, y - 12, x - 12, y - 17, x - 12, y - 26);
  paint.arc(x, y - 26, 12, Math.PI, 0);
  paint.bezierCurveTo(x + 12, y - 17, x + 4, y - 12, x, y);
  paint.fillStyle = colour;
  paint.strokeStyle = '#ffffff';
  paint.lineWidth = 2;
  paint.fill();
  paint.stroke();
  paint.beginPath();
  paint.arc(x, y - 26, 4.5, 0, 7);
  paint.fillStyle = '#ffffff';
  paint.fill();
}

function drawMap() {
  const { width, height } = mapSize();
  if (!width || !height) return;
  if (!mapPaths) makeMapPaths();
  mapPlace = fitMap(mapPlace ?? placeOfArea(MAP_EDGES));
  const dots = Math.min(3, devicePixelRatio || 1), paint = mapCanvas.getContext('2d');
  if (mapCanvas.width !== Math.round(width * dots) || mapCanvas.height !== Math.round(height * dots)) {
    mapCanvas.width = Math.round(width * dots);
    mapCanvas.height = Math.round(height * dots);
  }
  const { x, y, scale } = mapPlace, { pin, target, name, country } = mapContent;
  paint.setTransform(dots, 0, 0, dots, 0, 0);
  paint.fillStyle = mapColour('sea');
  paint.fillRect(0, 0, width, height);
  paint.setTransform(dots * scale, 0, 0, dots * scale, dots * (width / 2 - x * scale), dots * (height / 2 - y * scale));
  paint.lineJoin = 'round';
  paint.fillStyle = mapColour('land');
  paint.fill(mapPaths.all, 'evenodd');
  if (country) {
    paint.fillStyle = mapColour('found');
    paint.fill(mapPaths.lands[country], 'evenodd');
  }
  paint.strokeStyle = mapColour('border');
  paint.lineWidth = (scale > smallestScale() * 3 ? 1 : .6) / scale;
  paint.stroke(mapPaths.borders);

  // The pins keep their size, however large the map is
  paint.setTransform(dots, 0, 0, dots, 0, 0);
  const onScreen = place => { const [u, v] = toFlat(place); return [width / 2 + (u - x) * scale, height / 2 + (v - y) * scale]; };
  if (target) {
    const [u, v] = onScreen(target);
    if (pin) {
      paint.beginPath();
      paint.moveTo(...onScreen(pin));
      paint.lineTo(u, v);
      paint.setLineDash([6, 5]);
      paint.strokeStyle = mapColour('ink');
      paint.lineWidth = 2;
      paint.stroke();
      paint.setLineDash([]);
    }
    paint.beginPath();
    paint.arc(u, v, 7, 0, 7);
    paint.fillStyle = mapColour('target');
    paint.strokeStyle = '#ffffff';
    paint.lineWidth = 2.5;
    paint.fill();
    paint.stroke();
    paint.font = `700 15px ${getComputedStyle(document.body).fontFamily}`;
    paint.textAlign = 'center';
    const half = paint.measureText(name).width / 2 + 4;
    const labelX = Math.max(half, Math.min(width - half, u)), labelY = v + 26 < height - 4 ? v + 25 : v - 14;
    paint.lineWidth = 4;
    paint.strokeStyle = mapColour('paper');
    paint.strokeText(name, labelX, labelY);
    paint.fillStyle = mapColour('ink');
    paint.fillText(name, labelX, labelY);
  }
  if (pin) drawPin(paint, ...onScreen(pin), mapColour('pin'));
}

function showMap(content) {
  mapContent = content;
  if (!mapGlide) drawMap();
}

/* ---------- Fingers, mouse and keys ---------- */

function startMap(onPin) {
  const fingers = new Map();       // every finger or mouse button on the map: number -> { x, y }
  let start = null;                // { x, y } of the first finger, as long as it can still be a tap

  const flatAt = (x, y) => {
    const { width, height } = mapSize();
    return [mapPlace.x + (x - width / 2) / mapPlace.scale, mapPlace.y + (y - height / 2) / mapPlace.scale];
  };
  // Enlarges, and keeps the same spot under the finger
  const zoomAt = (factor, x, y, glides) => {
    const { width, height } = mapSize(), [u, v] = flatAt(x, y), least = smallestScale();
    const scale = Math.max(least, Math.min(least * MOST_ZOOM, mapPlace.scale * factor));
    const wanted = { x: u - (x - width / 2) / scale, y: v - (y - height / 2) / scale, scale };
    if (glides) return glideTo(wanted);
    mapPlace = fitMap(wanted);
    drawMap();
  };
  const spotOf = event => {
    const box = mapCanvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const put = place => onPin([Math.max(-57, Math.min(83.5, place[0])), place[1]]);

  mapCanvas.addEventListener('pointerdown', event => {
    if (event.button) return;
    stopGlide();
    mapCanvas.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, spotOf(event));
    start = fingers.size === 1 ? spotOf(event) : null;
  });
  mapCanvas.addEventListener('pointermove', event => {
    const old = fingers.get(event.pointerId);
    if (!old) return;
    const now = spotOf(event);
    if (start && Math.hypot(now.x - start.x, now.y - start.y) < 9) return;     // a finger is never quite still
    start = null;
    const other = [...fingers].find(([number]) => number !== event.pointerId)?.[1];
    fingers.set(event.pointerId, now);
    mapPlace = fitMap({ ...mapPlace, x: mapPlace.x - (now.x - old.x) / mapPlace.scale / fingers.size, y: mapPlace.y - (now.y - old.y) / mapPlace.scale / fingers.size });
    if (other) {
      const before = Math.hypot(old.x - other.x, old.y - other.y), after = Math.hypot(now.x - other.x, now.y - other.y);
      if (before > 5) return zoomAt(after / before, (now.x + other.x) / 2, (now.y + other.y) / 2);
    }
    drawMap();
  });
  const lift = event => {
    if (!fingers.delete(event.pointerId) || !start || event.type !== 'pointerup') return;
    const { x, y } = start;
    start = null;
    put(fromFlat(flatAt(x, y)));
    if (mapPlace.scale < smallestScale() * TAP_ZOOM * .6) {
      const [u, v] = flatAt(x, y);
      glideTo({ x: u, y: v, scale: smallestScale() * TAP_ZOOM });
    }
  };
  mapCanvas.addEventListener('pointerup', lift);
  mapCanvas.addEventListener('pointercancel', lift);
  mapCanvas.addEventListener('wheel', event => {
    event.preventDefault();
    stopGlide();
    const { x, y } = spotOf(event);
    zoomAt(Math.exp(-Math.max(-100, Math.min(100, event.deltaY)) * .004), x, y);
  }, { passive: false });

  // Arrows move the pin, plus and minus change the size
  mapCanvas.addEventListener('keydown', event => {
    const { width, height } = mapSize(), step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (step && !mapContent.target) {
      const [x, y] = mapContent.pin ? toFlat(mapContent.pin) : [mapPlace.x, mapPlace.y], far = (event.shiftKey ? 40 : 10) / mapPlace.scale;
      const inside = (value, from, to) => Math.max(from, Math.min(to, value));
      const to = [inside(x + step[0] * far, MAP_EDGES.left, MAP_EDGES.right), inside(y + step[1] * far, MAP_EDGES.top, MAP_EDGES.bottom)];
      put(fromFlat(to));
      const outside = Math.abs(to[0] - mapPlace.x) * mapPlace.scale > width * .4 || Math.abs(to[1] - mapPlace.y) * mapPlace.scale > height * .4;
      if (outside) glideTo({ ...mapPlace, x: to[0], y: to[1] });
    } else if (event.key === '+' || event.key === '=') zoomAt(1.6, width / 2, height / 2, true);
    else if (event.key === '-') zoomAt(1 / 1.6, width / 2, height / 2, true);
    else return;
    event.preventDefault();
  });
  document.getElementById('map-in').addEventListener('click', () => zoomAt(2, mapSize().width / 2, mapSize().height / 2, true));
  document.getElementById('map-out').addEventListener('click', () => zoomAt(.5, mapSize().width / 2, mapSize().height / 2, true));
  document.getElementById('map-world').addEventListener('click', wholeWorld);
  new ResizeObserver(() => { if (!mapGlide) drawMap(); }).observe(mapCanvas);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawMap);
}
