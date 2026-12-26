/*
  Tracks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  landscape.js: everything on the board that Simon Tatham's puzzle does not draw itself:
  - the river, the mountains, the bridges and the tunnels. They are only decoration: they change no rule, and they
    say nothing about the solution, because they are placed without looking at it;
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

// The places of our own colours in LOOK.colours, after the 13 of the puzzle
const PAINT = Object.fromEntries(['river', 'wave', 'deck', 'railing', 'hill', 'slope', 'shade', 'snow', 'tunnel', 'engine', 'wagon', 'roof', 'smoke', 'fixed']
  .map((name, i) => [name, 13 + i]));
const paint = name => paper.colours[PAINT[name]];
const PAPER = 0, INK = 3, MISTAKE = 10, MISTAKE_PAPER = 12;     // four of the puzzle itself

/* ---------- What is on the board now ---------- */

// Reads the numbers that board_info() in ../logic-engine/puzzles/tracks.c puts in a row.
function readRailway() {
  const place = engine.boardInfo(), [w, h] = new Int32Array(engine.memory.buffer, place, 2), lines = w + h;
  const list = [...new Int32Array(engine.memory.buffer, place, 6 + 3 * lines + w * h)];
  const part = (from, count) => list.slice(from, from + count);
  return {
    w, h, square: list[2], edge: list[3], rowA: list[4], columnB: list[5],
    numbers: part(6, lines), counts: part(6 + lines, lines), wrong: part(6 + 2 * lines, lines), rails: part(6 + 3 * lines, w * h)
  };
}

/* ---------- Placing the river and the mountains ---------- */

let landscape = null;    // { key, river, mountains, isMountain } of the puzzle on the screen

// The same puzzle always gets the same landscape. The seed comes from what everybody can see: the numbers, A and B.
function landscapeOf(railway) {
  const { w, h, rowA, columnB, numbers } = railway, key = [w, h, rowA, columnB, ...numbers].join();
  if (landscape?.key === key) return landscape;
  let seed = 7;
  for (const letter of key) seed = (seed * 31 + letter.charCodeAt()) >>> 0;
  const random = seededRandom(seed), river = makeRiver(railway, random), mountains = makeMountains(railway, random, river);
  return landscape = { key, river, mountains, isMountain: new Set(mountains.flat()) };
}

// A river from one side of the board to another: a Map from every square to its two sides. If possible it starts
// between A and B, going around the corner at the lower left, so that the railway must cross it somewhere.
function makeRiver({ w, h, rowA, columnB }, random) {
  const taken = new Set([rowA * w, (h - 1) * w + columnB]);           // the squares at A and B
  const free = list => list.filter(([cell]) => !taken.has(cell));
  const left = Array.from({ length: h }, (_, y) => [y * w, WEST]), bottom = Array.from({ length: w }, (_, x) => [(h - 1) * w + x, SOUTH]);
  const top = Array.from({ length: w }, (_, x) => [x, NORTH]), right = Array.from({ length: h }, (_, y) => [y * w + w - 1, EAST]);
  const between = free([...left.slice(rowA + 1), ...bottom.slice(0, columnB)]);
  const starts = between.length ? between : free(top.slice(0, w >> 1));
  const ends = free(between.length ? [...top.slice(w >> 1), ...right.slice(0, h >> 1)] : right.slice(h >> 1));
  const [start, startSide] = starts[random(starts.length)], [end, endSide] = ends[random(ends.length)];

  // The easiest way, over ground where every square is a different amount of work: that winds like a river
  const work = Array.from({ length: w * h }, () => 1 + random(5) ** 2), cost = Array(w * h).fill(Infinity), from = [];
  const open = new Set([start]);
  cost[start] = 0;
  while (open.size) {
    const cell = [...open].reduce((best, other) => (cost[other] < cost[best] ? other : best));
    open.delete(cell);
    for (const side of SIDES) {
      const x = cell % w + stepX(side), y = Math.floor(cell / w) + stepY(side), next = y * w + x;
      if (x < 0 || y < 0 || x >= w || y >= h || taken.has(next) || cost[cell] + work[next] >= cost[next]) continue;
      cost[next] = cost[cell] + work[next];
      from[next] = { cell, side };
      open.add(next);
    }
  }
  const river = new Map();
  if (cost[end] === Infinity) return river;
  for (let cell = end, out = endSide; ;) {
    const { cell: before, side } = cell === start ? { side: opposite(startSide) } : from[cell];
    river.set(cell, out | opposite(side));
    if (cell === start) return river;
    out = side;
    cell = before;
  }
}

// Mountains of 2 to 5 squares, or 7 on a giant board. They never touch each other, the river, A or B.
function makeMountains({ w, h, rowA, columnB }, random, river) {
  const taken = new Set([rowA * w, (h - 1) * w + columnB, ...river.keys()]), mountains = [];
  const around = (cell, far) => {
    const cells = [], x = cell % w, y = Math.floor(cell / w);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!far && dx && dy) continue;                                 // not the corners
      if (x + dx >= 0 && y + dy >= 0 && x + dx < w && y + dy < h) cells.push(cell + dy * w + dx);
    }
    return cells;
  };
  for (let number = Math.max(2, Math.round(w * h / 42)); number > 0; number--) {
    const free = Array.from({ length: w * h }, (_, cell) => cell).filter(cell => !taken.has(cell));
    if (!free.length) break;
    const mountain = [free[random(free.length)]], size = 2 + random(w * h > 150 ? 6 : 4);
    while (mountain.length < size) {
      const next = mountain.flatMap(cell => around(cell, false)).filter(cell => !taken.has(cell) && !mountain.includes(cell));
      if (!next.length) break;
      mountain.push(next[random(next.length)]);
    }
    for (const cell of mountain.flatMap(cell => around(cell, true))) taken.add(cell);
    mountains.push(mountain);
  }
  return mountains;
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
  if (!settings.scenery || width !== height) return false;
  const railway = readRailway(), { w, h, square, edge, rails } = railway;
  if (width === square || width < square * .8) return false;          // the lines around the square, or something else
  const column = Math.floor((x - edge) / square) - 1, row = Math.floor((y - edge) / square) - 1, cell = row * w + column;
  if (column < 0 || row < 0 || column >= w || row >= h) return false;
  const water = landscapeOf(railway).river.get(cell);
  if (!water) return false;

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

/* ---------- On top of the rails: the mountains and the tunnels ---------- */

let layers = null;       // the elements on top of the board, made the first time

function makeLayers() {
  if (layers) return layers;
  find('picture').insertAdjacentHTML('afterend', '<canvas id="landscape" aria-hidden="true"></canvas>');
  find('hint-ring').insertAdjacentHTML('afterend', `<div id="fixed-numbers" aria-hidden="true">
    <canvas id="row-numbers"></canvas><canvas id="column-numbers"></canvas><div id="number-corner"></div></div>`);
  find('stage').addEventListener('pointerdown', touchFinished);
  layers = { picture: find('landscape'), columns: find('column-numbers'), rows: find('row-numbers'), corner: find('number-corner') };
  return layers;
}

const middleOf = (cell, { w, square, edge }) => [edge + (cell % w + 1.5) * square, edge + (Math.floor(cell / w) + 1.5) * square];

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

// Draws everything on top of the board. `train` is a function that draws the train, while it drives.
function drawLandscape(train) {
  if (making || !game || view === 'home' || !engine) return;
  const { picture } = makeLayers(), board = find('picture'), railway = readRailway(), { square } = railway;
  if (!square) return;                                                // the board has no size yet
  if (picture.width !== board.width || picture.height !== board.height) Object.assign(picture, { width: board.width, height: board.height });
  const context = picture.getContext('2d');
  context.clearRect(0, 0, picture.width, picture.height);
  if (driving && !train) return;                                      // the next frame of the train draws it all
  train?.(context, railway);
  if (settings.scenery) {
    // While you play you can look through the mountains. In the end the rails really go under them.
    context.globalAlpha = game.finished ? 1 : .42;
    const { mountains } = landscapeOf(railway);
    const whole = game.finished ? context : document.createElement('canvas').getContext('2d');
    if (whole !== context) Object.assign(whole.canvas, { width: picture.width, height: picture.height });
    for (const mountain of mountains) {
      drawMountain(whole, mountain, railway);
      drawTunnels(whole, mountain, railway);
    }
    // As one picture, otherwise the layers of a mountain would shine through each other
    if (whole !== context) context.drawImage(whole.canvas, 0, 0);
    context.globalAlpha = 1;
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

// All points of the railway from A to B, close together, in squares from the corner of the board: { x, y, cell }.
// It starts and ends far enough outside the board to hide the whole train there.
function followRailway({ w, h, rowA, rails }) {
  const STEPS = 16, points = [];
  for (let x = -TRAIN - .5; x < 0; x += 1 / STEPS) points.push({ x, y: rowA + .5 });
  let column = 0, row = rowA, from = WEST;
  while (column >= 0 && row >= 0 && column < w && row < h && points.length < w * h * STEPS * 2) {
    const cell = row * w + column, to = rails[cell] & ~from;
    if (!SIDES.includes(to)) return null;
    for (let i = 0; i < STEPS; i++) {
      const part = i / STEPS;
      if (to === opposite(from)) {
        points.push({ x: column + .5 + stepX(to) * (part - .5), y: row + .5 + stepY(to) * (part - .5), cell });
      } else {                                     // a quarter of a circle around the corner between the two sides
        const angle = part * Math.PI / 2;
        points.push({
          x: column + .5 + (stepX(from) + stepX(to)) / 2 - stepX(to) * Math.cos(angle) / 2 - stepX(from) * Math.sin(angle) / 2,
          y: row + .5 + (stepY(from) + stepY(to)) / 2 - stepY(to) * Math.cos(angle) / 2 - stepY(from) * Math.sin(angle) / 2,
          cell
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

// `front` is where the front of the train is
function drawTrain(context, { w, h, square, edge }, points, front) {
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
  // Smoke stays behind above the railway. In a tunnel you do not see it.
  const chimney = front - WAGON / 2 + .2;
  for (let i = 0; i < 6; i++) {
    const far = Math.floor((chimney - i * .4) / .4) * .4, age = (chimney - far) / 2.4, place = pointAt(points, far);
    if (far < 0 || age > 1 || (settings.scenery && landscape?.isMountain.has(place.cell))) continue;
    context.globalAlpha = .75 * (1 - age);
    context.fillStyle = paint('smoke');
    context.beginPath();
    context.arc(place.x + age * .25, place.y - age * .35, .09 + age * .2, 0, 2 * Math.PI);
    context.fill();
  }
  context.restore();
}

// Lets the train drive from A to B, and then calls done(). A tap on the board ends it at once.
function driveTrain(done) {
  const railway = readRailway(), points = followRailway(railway);
  drawLandscape();
  if (!points || matchMedia('(prefers-reduced-motion: reduce)').matches) return void setTimeout(done, 700);
  const length = points.at(-1).far, seconds = Math.max(4, Math.min(10, length / 6));
  driving = { game, done, start: performance.now() };
  const ride = driving;
  const frame = now => {
    if (driving !== ride) return;
    if (game !== ride.game || view === 'home') { driving = null; return; }      // the player went away
    const part = Math.max(0, now - ride.start) / 1000 / seconds;
    if (part >= 1) return endTrain();
    drawLandscape((context, railwayNow) => drawTrain(context, railwayNow, points, part * length));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function endTrain() {
  const { done } = driving;
  driving = null;
  drawLandscape();
  done();
}

// A tap while the train drives goes straight to the result. On a finished board a tap lets it drive once more.
function touchFinished() {
  if (making || !game?.finished) return;
  if (driving) endTrain();
  else driveTrain(() => {});
}
