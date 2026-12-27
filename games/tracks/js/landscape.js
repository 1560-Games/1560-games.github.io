/*
  Tracks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  landscape.js: everything on the board that the puzzle itself does not draw:
  - the river, the mountains, the bridges, the tunnels and the crossings. They belong to the puzzle: the C code in
    ../logic-engine/changed/tracks-land.h places them and knows their rules. Here they only get their looks;
  - the numbers. One is crossed out when its row or column is full, and on an enlarged board they stay in place;
  - the train that drives over the railway when the puzzle is solved.

  logic-screen.js calls paintGround(), drawLandscape(), driveTrain() and numbersEdge() through LOOK in levels.js.
  Everything is measured in pixels of the picture. On which sides rails leave a square is a sum of these four:
*/
const EAST = 1, NORTH = 2, WEST = 4, SOUTH = 8;
const SIDES = [EAST, NORTH, WEST, SOUTH];
const stepX = side => (side === EAST) - (side === WEST);
const stepY = side => (side === SOUTH) - (side === NORTH);
const opposite = side => (side << 2 | side >> 2) & 15;

// What can be on a square. 1 to 15 is a river: the sum of its two sides. The same numbers are in tracks-land.h.
const HILL = 16, LEVEL_CROSSING = 17, BRIDGE_ACROSS = 18, BRIDGE_UPRIGHT = 19, WRONG = 32;
const isRiver = land => land > 0 && land < HILL;

// The places of our own colours in LOOK.colours, after the 13 of the puzzle
const PAINT = Object.fromEntries(['river', 'wave', 'deck', 'railing', 'hill', 'slope', 'shade', 'snow', 'tunnel', 'engine', 'wagon', 'roof', 'smoke', 'fixed']
  .map((name, i) => [name, 13 + i]));
const paint = name => paper.colours[PAINT[name]];
const GROUND = 1, INK = 3, SLEEPER = 7, MISTAKE = 10, MISTAKE_PAPER = 12;     // five of the puzzle itself

/* ---------- What is on the board now ---------- */

// Reads the numbers that board_info() in ../logic-engine/puzzles/tracks.c puts in a row.
function readRailway() {
  const place = engine.boardInfo(), [w, h] = new Int32Array(engine.memory.buffer, place, 2), lines = w + h;
  const list = [...new Int32Array(engine.memory.buffer, place, 6 + 3 * lines + 2 * w * h)], land = list.slice(6 + 3 * lines + w * h);
  const part = (from, count) => list.slice(from, from + count);
  return {
    w, h, square: list[2], edge: list[3], rowA: list[4], columnB: list[5],
    numbers: part(6, lines), counts: part(6 + lines, lines), wrong: part(6 + 2 * lines, lines), rails: part(6 + 3 * lines, w * h),
    land: land.map(number => number & ~WRONG), mistakes: land.map(number => Boolean(number & WRONG))
  };
}

// The mountains, each as a list of squares. They never touch each other.
function mountainsOf({ w, land }) {
  const mountains = [], left = new Set(land.flatMap((what, cell) => (what === HILL ? [cell] : [])));
  for (const first of left) {
    const mountain = [first];
    left.delete(first);
    for (const cell of mountain) {                  // the list grows while we walk through it
      for (const next of [cell - w, cell + w, cell % w ? cell - 1 : -1, (cell + 1) % w ? cell + 1 : -1]) if (left.delete(next)) mountain.push(next);
    }
    mountains.push(mountain);
  }
  return mountains;
}

/* ---------- Places without rails ---------- */

// A tap did nothing: gives the key of the message that explains it. x and y are pixels of the picture.
function whyNoRails(x, y) {
  const { w, h, square, edge, land, rails } = readRailway();
  const across = (x - edge) / square - 1, down = (y - edge) / square - 1, column = Math.floor(across), row = Math.floor(down);
  if (column < 0 || row < 0 || column >= w || row >= h) return null;
  const dx = across - column - .5, dy = down - row - .5, isMiddle = Math.max(Math.abs(dx), Math.abs(dy)) < .25;
  const side = isMiddle ? 0 : Math.abs(dx) < Math.abs(dy) ? (dy < 0 ? NORTH : SOUTH) : dx < 0 ? WEST : EAST;
  const nextColumn = column + stepX(side), nextRow = row + stepY(side), cells = [row * w + column];
  if (!isMiddle && nextColumn >= 0 && nextRow >= 0 && nextColumn < w && nextRow < h) cells.push(nextRow * w + nextColumn);
  if (cells.some(cell => land[cell] === HILL)) return 'noRailsHill';
  if (cells.some(cell => isRiver(land[cell]))) return 'noRailsRiver';
  return cells.some(cell => rails[cell]) && !isMiddle ? 'noRailsFixed' : null;
}

/* ---------- Below the rails: the river and the bridges ---------- */

// Follows a square from side to side: straight on, or a quarter of a circle. With one side it stops in the middle.
function followSides(context, sides, left, top, size) {
  const used = SIDES.filter(side => sides & side), half = size / 2;
  const middle = side => [left + half + stepX(side) * half, top + half + stepY(side) * half];
  context.beginPath();
  if (used.length === 2 && used[0] !== opposite(used[1])) {
    const dx = stepX(used[0]) + stepX(used[1]), dy = stepY(used[0]) + stepY(used[1]);
    const start = Math.atan2(-dy, 0), other = Math.atan2(0, -dx);     // seen from the corner between the two sides
    const turn = Math.atan2(Math.sin(other - start), Math.cos(other - start));
    context.arc(left + half + dx * half, top + half + dy * half, half, start, other, turn < 0);
  } else {
    context.moveTo(...middle(used[0]));
    context.lineTo(...(used.length === 2 ? middle(used[1]) : [left + half, top + half]));
  }
}

function strokeWith(context, colour, width) {
  context.strokeStyle = colour;
  context.lineWidth = width;
  context.stroke();
}

// The puzzle calls this for every rectangle it draws. The background of a square on the river gets water, and a bridge
// if there are rails. The puzzle draws those after this, so they come on top. See LOOK.rect in logic-screen.js.
function paintGround(context, x, y, width, height, colour) {
  if (width !== height || !engine) return false;
  const { w, h, square, edge, rails, land } = readRailway();
  if (width === square || width < square * .8) return false;          // the lines around the square, or something else
  const column = Math.floor((x - edge) / square) - 1, row = Math.floor((y - edge) / square) - 1, cell = row * w + column;
  if (column < 0 || row < 0 || column >= w || row >= h) return false;
  const water = land[cell];
  if (!isRiver(water)) return false;

  context.save();
  context.fillStyle = paper.colours[colour];
  context.fillRect(x, y, width, height);
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  context.lineCap = 'butt';
  const left = edge + (column + 1) * square, top = edge + (row + 1) * square;
  followSides(context, water, left, top, square);
  strokeWith(context, paint('river'), square * .64);
  context.setLineDash([square * .22, square * .28]);
  strokeWith(context, paint('wave'), square * .05);
  context.setLineDash([]);
  if (rails[cell]) {
    followSides(context, rails[cell], left, top, square);
    strokeWith(context, paint('railing'), square * .84);
    strokeWith(context, paint('deck'), square * .72);
  }
  context.restore();
  return true;
}

/* ---------- On top of the rails: the crossings, the mountains and the tunnels ---------- */

let layers = null;       // the elements on top of the board, made the first time

function makeLayers() {
  if (layers) return layers;
  find('picture').insertAdjacentHTML('afterend', '<canvas id="landscape" aria-hidden="true"></canvas>');
  find('hint-ring').insertAdjacentHTML('afterend', `<div id="fixed-numbers" aria-hidden="true">
    <canvas id="row-numbers"></canvas><canvas id="column-numbers"></canvas><div id="number-corner"></div></div>`);
  find('stage').addEventListener('pointerdown', touchFinished);
  find('train-button').addEventListener('click', () => { if (game?.finished && !driving) driveTrain(() => {}, true); });
  layers = { picture: find('landscape'), columns: find('column-numbers'), rows: find('row-numbers'), corner: find('number-corner') };
  return layers;
}

const middleOf = (cell, { w, square, edge }) => [edge + (cell % w + 1.5) * square, edge + (Math.floor(cell / w) + 1.5) * square];

// A straight piece of track from left to right around the middle, from one place to another. 1 is a whole square.
function drawStraight(context, from, to, colour) {
  context.beginPath();
  for (let x = Math.ceil((from - .125) * 4) / 4 + .125; x < to; x += .25) { context.moveTo(x, -1 / 3); context.lineTo(x, 1 / 3); }
  strokeWith(context, paper.colours[SLEEPER], 1 / 12);
  context.beginPath();
  for (const y of [-1 / 6, 1 / 6]) { context.moveTo(from, y); context.lineTo(to, y); }
  strokeWith(context, colour, 1 / 8);
}

// Works in squares instead of pixels, from the middle of a square. With `upright` left to right becomes top to bottom.
function inSquare(context, cell, railway, upright, work) {
  context.save();
  context.translate(...middleOf(cell, railway));
  context.scale(railway.square, railway.square);
  if (upright) context.rotate(Math.PI / 2);
  context.lineCap = 'butt';
  work();
  context.restore();
}

// Two tracks at the same height, with planks between the rails
function drawLevelCrossing(context, cell, railway) {
  const colour = paper.colours[railway.mistakes[cell] ? MISTAKE : INK];
  inSquare(context, cell, railway, false, () => {
    context.fillStyle = paper.colours[GROUND];
    context.fillRect(-.47, -.47, .94, .94);
    drawStraight(context, -.5, .5, colour);
    context.rotate(Math.PI / 2);
    drawStraight(context, -.5, .5, colour);
    context.fillStyle = paint('railing');
    context.beginPath();
    context.roundRect(-.35, -.35, .7, .7, .06);
    context.fill();
    context.fillStyle = paint('deck');
    for (let i = 0; i < 5; i++) context.fillRect(-.32, -.32 + i * .13, .64, .11);
    for (let i = 0; i < 2; i++) {
      context.rotate(Math.PI / 2);
      context.beginPath();
      for (const y of [-1 / 6, 1 / 6]) { context.moveTo(-.5, y); context.lineTo(.5, y); }
      strokeWith(context, colour, 1 / 10);
    }
  });
}

// One track on a bridge over the other. The bridge reaches halfway into the squares on both sides.
const BRIDGE_REACH = .82;
function drawBridge(context, cell, railway) {
  const colour = paper.colours[railway.mistakes[cell] ? MISTAKE : INK];
  inSquare(context, cell, railway, railway.land[cell] === BRIDGE_UPRIGHT, () => {
    context.fillStyle = paint('tunnel');                              // the shadow on the track below
    context.globalAlpha *= .5;
    context.fillRect(-.36, -.56, .72, 1.12);
    context.globalAlpha /= .5;
    context.fillStyle = paint('railing');
    context.beginPath();
    context.roundRect(-BRIDGE_REACH, -.45, 2 * BRIDGE_REACH, .9, .05);
    context.fill();
    context.fillStyle = paint('deck');
    context.fillRect(-BRIDGE_REACH, -.38, 2 * BRIDGE_REACH, .76);
    drawStraight(context, -BRIDGE_REACH, BRIDGE_REACH, colour);
  });
}

function drawMountain(context, mountain, railway) {
  const { w, square } = railway, has = cell => mountain.includes(cell);
  // One shape from the middle of every square to its neighbours. A thick line around it makes the foot.
  context.beginPath();
  for (const cell of mountain) {
    const [x, y] = middleOf(cell, railway), right = cell % w < w - 1 && has(cell + 1), below = has(cell + w);
    context.moveTo(x, y);
    context.lineTo(x + .01, y);                                       // a square on its own becomes a dot
    if (right) context.lineTo(x + square, y);
    if (below) { context.moveTo(x, y); context.lineTo(x, y + square); }
    if (right && below && has(cell + w + 1)) context.rect(x, y, square, square);
  }
  context.lineCap = context.lineJoin = 'round';
  context.fillStyle = paint('hill');
  context.fill();
  strokeWith(context, paint('hill'), square * .98);
  // Then a peak on every square, from the back to the front, with light from the left and snow on top
  mountain.toSorted((a, b) => a - b).forEach(cell => {
    const [x, y] = middleOf(cell, railway), high = square * (cell % 3 ? .36 : .44), wide = square * .43, foot = y + square * .3;
    const triangle = (colour, ...points) => {
      context.fillStyle = paint(colour);
      context.beginPath();
      for (const [right, down] of points) context.lineTo(x + right * wide, foot - high * 1.5 + down * high * 1.5);
      context.fill();
    };
    triangle('slope', [0, 0], [1, 1], [-1, 1]);
    triangle('shade', [0, 0], [1, 1], [.15, 1], [-.12, .55]);
    triangle('snow', [0, 0], [.36, .36], [.14, .28], [0, .44], [-.16, .28], [-.36, .36]);
  });
}

// A dark opening wherever rails go into the mountain
function drawTunnels(context, mountain, railway) {
  const { w, h, square, rails } = railway;
  for (const cell of mountain) for (const side of SIDES) {
    const column = cell % w + stepX(side), row = Math.floor(cell / w) + stepY(side);
    if (!(rails[cell] & side) || column < 0 || row < 0 || column >= w || row >= h || mountain.includes(row * w + column)) continue;
    const [x, y] = middleOf(cell, railway);
    context.save();
    context.translate(x + stepX(side) * square / 2, y + stepY(side) * square / 2);
    context.rotate(Math.atan2(stepY(side), stepX(side)));             // now the mountain is at the left
    for (const [colour, wide, deep] of [['railing', .39, .3], ['tunnel', .31, .22]]) {
      context.fillStyle = paint(colour);
      context.beginPath();
      context.ellipse(0, 0, deep * square, wide * square, 0, Math.PI / 2, Math.PI * 1.5);
      context.fill();
    }
    context.restore();
  }
}

// The way through a tunnel, as a dotted line over the mountain
function drawWayThrough(context, mountain, { w, square, edge, rails }) {
  context.lineCap = 'round';
  context.setLineDash([.01, square * .17]);
  for (const cell of mountain) {
    if (!rails[cell]) continue;
    followSides(context, rails[cell], edge + (cell % w + 1) * square, edge + (Math.floor(cell / w) + 1) * square, square);
    strokeWith(context, paint('tunnel'), square * .13);
    strokeWith(context, paint('snow'), square * .08);
  }
  context.setLineDash([]);
}

// Draws everything on top of the board. `train` is a function that draws the train, while it drives.
function drawLandscape(train) {
  if (making || !game || view === 'home' || !engine) return;
  const { picture } = makeLayers(), board = find('picture'), railway = readRailway(), { square } = railway;
  if (!square) return;                                                // the board has no size yet
  if (picture.width !== board.width || picture.height !== board.height) Object.assign(picture, { width: board.width, height: board.height });
  const context = picture.getContext('2d');
  context.clearRect(0, 0, picture.width, picture.height);
  if (driving && !train) return;                                      // the next frame of the train draws it all
  const { land } = railway;
  land.forEach((what, cell) => { if (what === LEVEL_CROSSING) drawLevelCrossing(context, cell, railway); });
  train?.(context, railway, true);                                    // what is below a bridge now
  land.forEach((what, cell) => { if (what === BRIDGE_ACROSS || what === BRIDGE_UPRIGHT) drawBridge(context, cell, railway); });
  train?.(context, railway, false);
  for (const mountain of mountainsOf(railway)) {
    drawMountain(context, mountain, railway);
    drawTunnels(context, mountain, railway);
    drawWayThrough(context, mountain, railway);
  }
  if (!train) drawNumbersAround(railway);
}

/* ---------- The numbers ---------- */

let lastNumbers = '';

// Draws the numbers again on two strips of their own. style.css keeps those at the edge of an enlarged board.
function drawNumbersAround(railway) {
  const { columns, rows, corner } = layers, { w, h, square, edge, numbers, counts, wrong } = railway;
  const { width, height } = find('picture'), zoomed = isZoomed();
  const state = JSON.stringify([width, height, zoomed, numbers, counts, wrong, paper.colours, paper.font]);
  if (state === lastNumbers) return;
  lastNumbers = state;
  const line = Math.ceil(square / 32), thick = edge + square - line, wide = width - (edge + (w + 1) * square) - line;
  const css = pixels => pixels / pixelsPerPoint + 'px';
  Object.assign(columns, { width, height: thick });
  Object.assign(rows, { width: wide, height });
  Object.assign(columns.style, { width: css(width), height: css(thick) });
  Object.assign(rows.style, { width: css(wide), height: css(height) });
  Object.assign(corner.style, { width: css(wide), height: css(thick) });

  const write = (canvas, i, x, y) => {
    const context = canvas.getContext('2d'), size = square / 2, isFull = counts[i] === numbers[i] && !wrong[i];
    if (wrong[i]) {
      context.fillStyle = paper.colours[MISTAKE_PAPER];
      context.fillRect(x - size + line, y - size + line, square - 2 * line, square - 2 * line);
    }
    context.font = `600 ${size}px ${paper.font}`;
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.fillStyle = context.strokeStyle = paper.colours[wrong[i] ? MISTAKE : INK];
    context.globalAlpha = isFull ? .65 : 1;
    context.fillText(numbers[i], x, y + context.measureText('0').actualBoundingBoxAscent / 2);
    context.globalAlpha = 1;
    if (!isFull) return;
    context.beginPath();
    context.moveTo(x - size * .62, y + size * .42);
    context.lineTo(x + size * .62, y - size * .42);
    context.lineCap = 'round';
    context.lineWidth = Math.max(1.5, square * .055);
    context.stroke();
  };
  for (let i = 0; i < w; i++) write(columns, i, edge + (i + 1.5) * square, edge + square / 2);
  for (let i = 0; i < h; i++) write(rows, w + i, square / 2 - line, edge + (i + 1.5) * square);
}

// How much of an enlarged board is behind the numbers, at the top and the right. See LOOK.fixedEdge.
const numbersEdge = () => (layers ? [layers.columns.offsetHeight, layers.rows.offsetWidth] : [0, 0]);

/* ---------- The train ---------- */

let driving = null;      // { game, points, length, start, done } while the train drives

const WAGONS = 3, WAGON = .8;                      // how long each is, in squares; the engine is just as long
const TRAIN = (WAGONS + 1) * WAGON;

// All points of the railway from A to B, close together, in squares from the corner of the board: { x, y, hidden }.
// `hidden` is 'below' for the lower track of a bridge, and 'inside' for a tunnel.
// It starts and ends far enough outside the board to hide the whole train there.
function followRailway({ w, h, rowA, rails, land }) {
  const STEPS = 16, points = [];
  for (let x = -TRAIN - .5; x < 0; x += 1 / STEPS) points.push({ x, y: rowA + .5 });
  let column = 0, row = rowA, from = WEST;
  while (column >= 0 && row >= 0 && column < w && row < h && points.length < w * h * STEPS * 2) {
    const cell = row * w + column, isCrossing = land[cell] >= LEVEL_CROSSING, to = isCrossing ? opposite(from) : rails[cell] & ~from;
    const overBridge = land[cell] === BRIDGE_ACROSS ? EAST | WEST : land[cell] === BRIDGE_UPRIGHT ? NORTH | SOUTH : 15;
    const hidden = land[cell] === HILL ? 'inside' : to & overBridge ? null : 'below';
    if (!SIDES.includes(to)) return null;
    for (let i = 0; i < STEPS; i++) {
      const part = i / STEPS;
      if (to === opposite(from)) {
        points.push({ x: column + .5 + stepX(to) * (part - .5), y: row + .5 + stepY(to) * (part - .5), hidden });
      } else {                                     // a quarter of a circle around the corner between the two sides
        const angle = part * Math.PI / 2;
        points.push({
          x: column + .5 + (stepX(from) + stepX(to)) / 2 - stepX(to) * Math.cos(angle) / 2 - stepX(from) * Math.sin(angle) / 2,
          y: row + .5 + (stepY(from) + stepY(to)) / 2 - stepY(to) * Math.cos(angle) / 2 - stepY(from) * Math.sin(angle) / 2,
          hidden
        });
      }
    }
    column += stepX(to);
    row += stepY(to);
    from = opposite(to);
  }
  for (let y = 0; y < TRAIN + .5; y += 1 / STEPS) points.push({ x: column + .5, y: h + y });
  // How far each point is from the start, because a corner is shorter than a straight piece
  points.forEach((point, i) => {
    const before = points[i - 1];
    point.far = before ? before.far + Math.hypot(point.x - before.x, point.y - before.y) : 0;
  });
  return points;
}

// The point at a distance from the start
function pointAt(points, far) {
  let low = 0, high = points.length - 1;
  while (low < high) {
    const half = (low + high) >> 1;
    if (points[half].far < far) low = half + 1; else high = half;
  }
  return points[low];
}

// `front` is where the front of the train is. A bridge is drawn between two calls: first with `below`, for the parts of
// the train that are on the track under it, and then without, for all others.
function drawTrain(context, { w, h, square, edge }, points, front, below) {
  context.save();
  context.beginPath();
  context.rect(edge + square, edge + square, w * square, h * square); // only on the board itself
  context.clip();
  context.translate(edge + square, edge + square);
  context.scale(square, square);                                      // from now on 1 is a whole square
  const block = (colour, x, y, width, height, corner) => {
    context.fillStyle = paint(colour);
    context.beginPath();
    context.roundRect(x, y, width, height, corner);
    context.fill();
  };
  for (let i = WAGONS; i >= 0; i--) {
    const middle = front - (i + .5) * WAGON;
    const head = pointAt(points, middle + .24), tail = pointAt(points, middle - .24);
    const isBelow = [-.48, -.24, 0, .24, .48].some(part => pointAt(points, middle + part).hidden === 'below');
    if (isBelow !== below) continue;
    context.save();
    context.translate((head.x + tail.x) / 2, (head.y + tail.y) / 2);
    context.rotate(Math.atan2(head.y - tail.y, head.x - tail.x));
    block('tunnel', -WAGON / 2, -.04, WAGON, .08, 0);                 // what holds the wagons together
    if (i) {
      block('wagon', -.35, -.24, .7, .48, .07);
      block('roof', -.28, -.16, .56, .32, .05);
    } else {
      block('engine', -.36, -.25, .28, .5, .05);                      // the cab
      block('engine', -.12, -.18, .48, .36, .14);                     // the boiler
      block('roof', -.32, -.19, .18, .38, .03);
      block('tunnel', .14, -.07, .14, .14, .07);                      // the chimney
    }
    context.restore();
  }
  // Smoke stays behind above the railway. In a tunnel and below a bridge you do not see it.
  const chimney = front - WAGON / 2 + .2;
  for (let i = 0; i < 6 && !below; i++) {
    const far = Math.floor((chimney - i * .4) / .4) * .4, age = (chimney - far) / 2.4, place = pointAt(points, far);
    if (far < 0 || age > 1 || place.hidden) continue;
    context.globalAlpha = .75 * (1 - age);
    context.fillStyle = paint('smoke');
    context.beginPath();
    context.arc(place.x + age * .25, place.y - age * .35, .09 + age * .2, 0, 2 * Math.PI);
    context.fill();
  }
  context.restore();
}

// Lets the train drive from A to B, and then calls done(). A tap on the board ends it at once. Somebody who does not want
// moving pictures only sees the train after asking for it.
function driveTrain(done, asked = false) {
  const railway = readRailway(), points = followRailway(railway);
  drawLandscape();
  if (!points || (!asked && matchMedia('(prefers-reduced-motion: reduce)').matches)) return void setTimeout(done, 700);
  const length = points.at(-1).far, seconds = Math.max(4, Math.min(10, length / 6));
  driving = { game, done, start: performance.now() };
  const ride = driving;
  drawTrainButton();
  const frame = now => {
    if (driving !== ride) return;
    if (game !== ride.game || view === 'home') { driving = null; return; }      // the player went away
    const part = Math.max(0, now - ride.start) / 1000 / seconds;
    if (part >= 1) return endTrain();
    drawLandscape((context, railwayNow, below) => drawTrain(context, railwayNow, points, part * length, below));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function endTrain() {
  const { done } = driving;
  driving = null;
  drawTrainButton();
  drawLandscape();
  done();
}

// Below a finished board there is a button for the train, at the place of the short explanation.
function drawTrainButton() {
  const isFinished = !making && view !== 'home' && Boolean(game?.finished), button = find('train-button');
  button.hidden = !isFinished;
  button.disabled = Boolean(driving);
  button.previousElementSibling.classList.toggle('covered', isFinished);
}

// A tap while the train drives goes straight to the result. On a finished board a tap lets it drive once more.
function touchFinished() {
  if (making || !game?.finished) return;
  if (driving) endTrain();
  else driveTrain(() => {}, true);
}
