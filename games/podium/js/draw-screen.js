/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the track, the cars and the rain on the canvas, and the small map of a track.
  A car is a dot in the colour of its team. Your own cars are larger and have a name.
*/

// The board has the shape of the screen. On a large screen it is wider, so that the cars do not become huge
function boardSize() {
  const { clientWidth, clientHeight } = find('stage'), width = Math.min(170, Math.max(95, clientWidth / 3.4));
  return { width, height: width * clientHeight / (clientWidth || 1) };
}

/* ---------- Where the track goes ----------
   The track is turned a quarter if it then fits better, and made as large as possible. */
function fitTrack(track, width, height, edge) {
  const [xs, ys] = [0, 1].map(k => track.line.map(point => point[k])), size = [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
  const room = [width - edge * 2, height - edge * 2], scaleOf = turned => Math.min(room[0] / size[turned ? 1 : 0], room[1] / size[turned ? 0 : 1]);
  const isTurned = scaleOf(true) > scaleOf(false), scale = scaleOf(isTurned), middle = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
  return ({ x, y }) => (isTurned ? [width / 2 - (y - middle[1]) * scale, height / 2 + (x - middle[0]) * scale] : [width / 2 + (x - middle[0]) * scale, height / 2 + (y - middle[1]) * scale]);
}

// A small map for between the races, as an SVG
function smallMap(track) {
  const place = fitTrack(track, 160, 100, 9), text = spot => place(spot).map(value => value.toFixed(1)).join(' ');
  const line = track.line.filter((_, i) => i % 2 === 0).map(([x, y]) => text({ x, y })).join('L'), dot = (at, kind) => { const [x, y] = place(placeOnTrack(track, at)); return `<circle class="${kind}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4"/>`; };
  return `<svg class="small-map" viewBox="0 0 160 100" aria-hidden="true"><path class="edge" d="M${line}Z"/><path class="road" d="M${line}Z"/>${track.zones.map(({ at }) => dot(at, 'zone')).join('')}${dot(0, 'start')}</svg>`;
}

/* ---------- The race ---------- */

const drops = Array.from({ length: 46 }, (_, i) => ({ x: (i * 37.7) % 100, y: (i * 61.3) % 100, fast: 60 + (i * 13) % 40 }));

function drawBoard(pen, time) {
  const { width, height } = boardSize(), { race } = game.world;
  pen.clearRect(0, 0, width, height);
  if (!race || game.world.phase !== 'race') return;
  const track = trackOf(race.track), place = fitTrack(track, width, height, 8), wet = race.wet[Math.min(race.lap, race.laps)];

  const road = new Path2D();
  track.line.forEach(([x, y], i) => road[i ? 'lineTo' : 'moveTo'](...place({ x, y })));
  road.closePath();
  pen.lineJoin = 'round';
  pen.strokeStyle = race.safety ? '#ffd23f' : colours['on-ground'];
  pen.lineWidth = 5.4;
  pen.stroke(road);
  pen.strokeStyle = wet > .15 ? '#2c4a7d' : '#2a2140';
  pen.lineWidth = 4.2;
  pen.stroke(road);

  for (const { at } of track.zones) disc(pen, '#ffa63d', ...place(placeOnTrack(track, at)), 1.25);
  drawStart(pen, track, place);
  const cars = race.order.map(id => race.cars[id]).filter(isRacing);
  // The first one is drawn last, and your own cars over all others
  for (const car of cars.toReversed().sort((a, b) => (a.isMine ? 1 : 0) - (b.isMine ? 1 : 0))) drawCar(pen, track, place, car);
  if (race.rain[race.lap]) drawRain(pen, width, height, time, race.rain[race.lap]);
  drawBanner(pen, time, width, height, .5);
  refresh(time);                                // the words around the board, see screen.js
}

function drawStart(pen, track, place) {
  const [x, y] = place(placeOnTrack(track, 0)), [u, v] = place(placeOnTrack(track, .004)), turn = Math.atan2(v - y, u - x);
  pen.save();
  pen.translate(x, y);
  pen.rotate(turn);
  for (let i = 0; i < 6; i++) { pen.fillStyle = i % 2 ? '#ffffff' : '#111111'; pen.fillRect(-.6, -2.7 + i * .9, 1.2, .9); }
  pen.fillStyle = '#7ff0c4';                      // an arrow for the way they go
  pen.beginPath();
  pen.moveTo(3, -4.6); pen.lineTo(6, -5.8); pen.lineTo(3, -7);
  pen.fill();
  pen.restore();
}

function drawCar(pen, track, place, car) {
  let [x, y] = place(placeOnTrack(track, car.at));
  if (car.pit > 0) {                            // next to the start line, on the inside
    const [u, v] = place(placeOnTrack(track, .004)), long = Math.hypot(u - x, v - y) || 1;
    [x, y] = [x + (v - y) / long * 5.5, y - (u - x) / long * 5.5];
  }
  const { colour } = game.world.teams[car.team], radius = car.isMine ? 2.5 : 1.75;
  disc(pen, '#140c28', x, y, radius + .6);
  if (car.isMine) disc(pen, '#ffffff', x, y, radius + .1);
  disc(pen, colour, x, y, radius - (car.isMine ? .5 : 0));
  if (!car.isMine) return;
  const { width } = boardSize(), side = x > width - 16 ? -1 : 1;
  pen.font = `800 4.6px ${colours.font}`;
  pen.textAlign = side > 0 ? 'left' : 'right';
  pen.textBaseline = 'middle';
  pen.lineWidth = 1.3;
  pen.strokeStyle = '#140c28';
  pen.strokeText(car.code, x + 3.6 * side, y - 2.6);
  pen.fillStyle = colour;
  pen.fillText(car.code, x + 3.6 * side, y - 2.6);
}

function drawRain(pen, width, height, time, hard) {
  pen.strokeStyle = 'rgb(160 205 255 / .55)';
  pen.lineWidth = .35;
  pen.beginPath();
  for (const drop of drops.slice(0, Math.round(46 * hard))) {
    if (!isCalm.matches) drop.y = (drop.y + drop.fast * time) % 100;
    const x = drop.x / 100 * width, y = drop.y / 100 * height;
    pen.moveTo(x, y);
    pen.lineTo(x - .7, y + 3);
  }
  pen.stroke();
}
