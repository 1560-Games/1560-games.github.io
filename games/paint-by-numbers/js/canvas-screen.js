/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)
  canvas-screen.js: draws the painting, and handles tapping, moving and enlarging it.
  The picture is measured in cells (see areas.js). `look` says how the cells come on the screen:
    screen = cell * look.scale + look.x (or look.y)
*/

const canvas = document.getElementById('canvas'), paper = canvas.getContext('2d');
const wantsCalm = matchMedia('(prefers-reduced-motion: reduce)');

let look = { scale: 1, x: 0, y: 0 };
let fitScale = 1;                 // the scale with which the whole picture is on the screen
let shapes = null;                // for the drawing on the screen: a Path2D for every area, and one for all lines
let filling = [];                 // areas that are filling up now, see startFilling()
let pointedAt = null;             // the area that the lamp shows: { area, until }
let replay = null;                // the film at the end: { start, step }
let photoFade = null;             // the real painting or photo over the picture: { image, start, shown }

/* ---------- Shapes ---------- */

function makeShapes(picture) {
  const trace = (path, points) => points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  const lines = new Path2D(), inks = new Map();
  for (const points of picture.borders) trace(lines, points);
  for (const { width, points } of picture.inks) {
    const key = width.toFixed(1);
    if (!inks.has(key)) inks.set(key, new Path2D());
    trace(inks.get(key), points);
  }
  const areas = picture.areas.map(({ outline }) => {
    const path = new Path2D();
    for (const ring of outline) { trace(path, ring); path.closePath(); }
    return path;
  });
  return { areas, lines, inks };
}

/* ---------- Drawing ---------- */

const PAPER = '#ffffff', LINE = '#8d889c', INK = '#35303f', NUMBER = '#2d2838';

// Paints one area on any canvas. The thin line around it hides the hair between two neighbours.
function fillArea(onto, path, colour, scale) {
  onto.fillStyle = onto.strokeStyle = colour;
  onto.lineWidth = .8 / scale;
  onto.fill(path, 'evenodd');
  onto.stroke(path);
}

function drawInks(onto, { inks }) {
  onto.strokeStyle = INK;
  onto.lineCap = onto.lineJoin = 'round';
  for (const [width, path] of inks) { onto.lineWidth = Number(width); onto.stroke(path); }
}

// A picture as it is painted now, without numbers: for the small previews and for saving
function drawPainted(target, picture, itsShapes, colourAt) {
  const onto = target.getContext('2d'), scale = target.width / picture.width;
  onto.setTransform(scale, 0, 0, scale, 0, 0);
  onto.fillStyle = PAPER;
  onto.fillRect(0, 0, picture.width, picture.height);
  let isWhole = true;
  itsShapes.areas.forEach((path, area) => { const colour = colourAt(area); if (colour) fillArea(onto, path, colour, scale); else isWhole = false; });
  onto.globalAlpha = isWhole ? .22 : 1;
  onto.strokeStyle = isWhole ? INK : LINE;
  onto.lineWidth = .9 / scale;
  onto.stroke(itsShapes.lines);
  onto.globalAlpha = 1;
  drawInks(onto, itsShapes);
}

// Small squares for the areas of the chosen colour. They keep the same size on the screen, however close you are.
let squares = null;
function squarePattern() {
  if (!squares) {
    const tile = document.createElement('canvas'), size = 7 * devicePixelRatio;
    tile.width = tile.height = size * 2;
    const onto = tile.getContext('2d');
    onto.fillStyle = '#f4f2f8';
    onto.fillRect(0, 0, size * 2, size * 2);
    onto.fillStyle = '#c3bdd2';
    onto.fillRect(0, 0, size, size);
    onto.fillRect(size, size, size, size);
    squares = paper.createPattern(tile, 'repeat');
  }
  squares.setTransform(new DOMMatrix().scale(1 / (look.scale * devicePixelRatio)));
  return squares;
}

let frame = 0;
const redrawCanvas = () => { frame ||= requestAnimationFrame(drawCanvas); };

const FILL_TIME = 420;            // milliseconds
function drawCanvas(now) {
  frame = 0;
  if (!drawing || !shapes) return;
  const { scale, x, y } = look, ratio = devicePixelRatio, { areas } = drawing;
  paper.setTransform(ratio, 0, 0, ratio, 0, 0);
  paper.clearRect(0, 0, canvas.width, canvas.height);
  paper.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * x, ratio * y);
  paper.save();
  paper.beginPath();
  paper.rect(0, 0, drawing.width, drawing.height);
  paper.clip();
  paper.fillStyle = PAPER;
  paper.fillRect(0, 0, drawing.width, drawing.height);

  // What is painted. During the film only the first areas are.
  const painted = new Set(game.order), step = replay ? Math.floor((now - replay.start) / replay.step) : 0;
  const shown = replay ? new Set(game.order.slice(0, step)) : painted;
  filling = filling.filter(({ start }) => now - start < FILL_TIME);
  const busy = new Set(filling.map(({ area }) => area));
  areas.forEach(({ given }, area) => {
    if ((given || shown.has(area)) && !busy.has(area)) fillArea(paper, shapes.areas[area], colourOf(area), scale);
  });

  // The areas that ask for the chosen colour
  if (!game.finished && settings.way === 'numbers' && chosen !== null) {
    paper.fillStyle = squarePattern();
    for (const area of leftOf(chosen)) paper.fill(shapes.areas[area], 'evenodd');
  }

  // Areas that fill up from the place where you tapped
  for (const { area, x: fromX, y: fromY, start, before, reach } of filling) {
    const part = 1 - (1 - (now - start) / FILL_TIME) ** 2, { width, height } = drawing;
    if (before) fillArea(paper, shapes.areas[area], before, scale);
    paper.save();
    paper.clip(shapes.areas[area], 'evenodd');
    paper.beginPath();
    paper.arc(fromX, fromY, Math.max(1, part * reach), 0, 2 * Math.PI);
    paper.fillStyle = colourOf(area);
    paper.fill();
    paper.restore();
  }

  const isDone = game.finished && !filling.length && (!replay || step >= game.order.length);
  paper.globalAlpha = isDone ? .22 : 1;
  paper.strokeStyle = isDone ? INK : LINE;
  paper.lineWidth = 1.1 / scale;
  paper.stroke(shapes.lines);
  paper.globalAlpha = 1;
  drawInks(paper, shapes);

  // The numbers, as soon as they are big enough to read
  if (!game.finished && settings.way === 'numbers') {
    paper.textAlign = 'center';
    paper.textBaseline = 'middle';
    paper.lineJoin = 'round';
    areas.forEach(({ given, colour, x: middleX, y: middleY, radius }, area) => {
      if (given || painted.has(area)) return;
      const digits = String(colour + 1), size = Math.min(radius * (digits.length > 1 ? 1.15 : 1.45), 30 / scale);
      if (size * scale < 7) return;
      paper.font = `${colour === chosen ? 800 : 600} ${size}px system-ui, sans-serif`;
      paper.strokeStyle = PAPER;                            // a white edge, so an ink line never makes a number hard to read
      paper.lineWidth = size * .22;
      paper.strokeText(digits, middleX, middleY + size * .05);
      paper.fillStyle = NUMBER;
      paper.fillText(digits, middleX, middleY + size * .05);
    });
  }

  // The lamp: a ring that slowly swells around the area
  if (pointedAt && now < pointedAt.until && !isPainted(pointedAt.area)) {
    const { x: middleX, y: middleY, radius } = areas[pointedAt.area];
    const swell = wantsCalm.matches ? .5 : .5 + .5 * Math.sin(now / 200);
    paper.beginPath();
    paper.arc(middleX, middleY, Math.min(radius, 34 / scale) + (14 + 8 * swell) / scale, 0, 2 * Math.PI);
    paper.lineWidth = 9 / scale;
    paper.strokeStyle = '#ffffff';
    paper.stroke();
    paper.lineWidth = 5 / scale;
    paper.strokeStyle = '#6a3fd0';
    paper.stroke();
  } else pointedAt = null;

  // The real painting comes slowly over yours, and goes away again
  if (photoFade) {
    const part = Math.min(1, (now - photoFade.start) / (wantsCalm.matches ? 1 : 900));
    paper.globalAlpha = photoFade.shown ? part : 1 - part;
    paper.imageSmoothingQuality = 'high';
    paper.drawImage(photoFade.image, 0, 0, drawing.width, drawing.height);
    paper.globalAlpha = 1;
    if (part < 1) redrawCanvas();
    else if (!photoFade.shown) photoFade = null;
  }
  paper.restore();

  if (replay && step > game.order.length) { const { end } = replay; replay = null; end(); }
  if (filling.length || replay || pointedAt) redrawCanvas();
}

/* ---------- The size ---------- */

// Makes the canvas as big as its place, and shows the whole picture in it.
function fitCanvas(keepLook = false) {
  if (!drawing) return;
  const { clientWidth: width, clientHeight: height } = document.getElementById('stage');
  if (!width || !height) return;
  canvas.width = Math.round(width * devicePixelRatio);
  canvas.height = Math.round(height * devicePixelRatio);
  const wasFitting = look.scale <= fitScale * 1.001;
  fitScale = Math.min(width / drawing.width, height / drawing.height);
  if (!keepLook || wasFitting) look.scale = fitScale;
  keepInside();
  redrawCanvas();
}

// The picture never goes further than its own edge. When it is smaller than its place, it stands in the middle.
function keepInside() {
  const width = canvas.width / devicePixelRatio, height = canvas.height / devicePixelRatio;
  look.scale = Math.max(fitScale, Math.min(fitScale * 9, look.scale));
  const place = (at, room, size) => (size <= room ? (room - size) / 2 : Math.max(room - size, Math.min(0, at)));
  look.x = place(look.x, width, drawing.width * look.scale);
  look.y = place(look.y, height, drawing.height * look.scale);
  document.getElementById('fit-button').hidden = !isEnlarged();
}
const isEnlarged = () => look.scale > fitScale * 1.02;

// Goes to another place on the picture, in a flowing movement
let glide = 0;
function glideTo(target) {
  cancelAnimationFrame(glide);
  const from = { ...look }, start = performance.now(), time = wantsCalm.matches ? 1 : 450;
  const move = now => {
    if (!drawing) return;          // you left the picture on the way
    const part = Math.min(1, Math.max(0, (now - start) / time)), eased = part * part * (3 - 2 * part);
    for (const name of ['scale', 'x', 'y']) look[name] = from[name] + (target[name] - from[name]) * eased;
    keepInside();
    redrawCanvas();
    if (part < 1) glide = requestAnimationFrame(move);
  };
  glide = requestAnimationFrame(move);
}
const showWhole = () => glideTo({ scale: fitScale, x: (canvas.width / devicePixelRatio - drawing.width * fitScale) / 2, y: (canvas.height / devicePixelRatio - drawing.height * fitScale) / 2 });

function zoomAt(scale, x, y) {
  const cellX = (x - look.x) / look.scale, cellY = (y - look.y) / look.scale;
  look.scale = Math.max(fitScale, Math.min(fitScale * 9, scale));
  look.x = x - cellX * look.scale;
  look.y = y - cellY * look.scale;
  keepInside();
  redrawCanvas();
}

// The lamp: comes close enough to tap the area easily, and puts a ring around it
function pointAt(area) {
  const { x, y, radius } = drawing.areas[area], scale = Math.min(fitScale * 9, Math.max(look.scale, 17 / radius));
  glideTo({ scale, x: canvas.width / devicePixelRatio / 2 - x * scale, y: canvas.height / devicePixelRatio / 2 - y * scale });
  pointedAt = { area, until: performance.now() + 5000 };
}

/* ---------- Touching ---------- */

const NEAR = 22;                  // pixels: a finger that lands just beside the right area still counts

// The area at this point of the screen. If it is not a good one, the nearest good one close by. isGood says which are.
function areaAt(x, y, isGood) {
  const cellX = (x - look.x) / look.scale, cellY = (y - look.y) / look.scale, { width, height, cells } = drawing;
  const at = (cx, cy) => (cx < 0 || cy < 0 || cx >= width || cy >= height ? null : cells[Math.floor(cy) * width + Math.floor(cx)]);
  const exact = at(cellX, cellY);
  if (exact !== null && isGood(exact)) return exact;
  for (let distance = 2; distance <= NEAR; distance += 2) {
    for (let i = 0; i < 16; i++) {
      const angle = i / 16 * 2 * Math.PI, near = at(cellX + Math.cos(angle) * distance / look.scale, cellY + Math.sin(angle) * distance / look.scale);
      if (near !== null && isGood(near)) return near;
    }
  }
  return exact;
}

// Lets an area fill up from a point on the picture
function startFilling(area, x, y, before) {
  if (wantsCalm.matches) return redrawCanvas();
  let reach = 0;
  for (const ring of drawing.areas[area].outline) for (const [px, py] of ring) reach = Math.max(reach, Math.hypot(px - x, py - y));
  filling = filling.filter(other => other.area !== area);
  filling.push({ area, x, y, before, reach, start: performance.now() });
  redrawCanvas();
}

// onTap and onHold get the place on the screen, measured from the corner of the canvas.
function connectCanvas({ canPaint, onTap, onHold }) {
  const fingers = new Map();
  let first = null, moved = false, holding, pinch = null;
  const place = event => { const box = canvas.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
  const forget = () => { clearTimeout(holding); first = null; };

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !drawing) return;
    canvas.setPointerCapture(event.pointerId);
    cancelAnimationFrame(glide);
    fingers.set(event.pointerId, place(event));
    if (fingers.size > 1) {                                 // a second finger: come closer instead of painting
      forget();
      const [a, b] = fingers.values();
      pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale: look.scale, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      return;
    }
    first = place(event);
    moved = false;
    holding = setTimeout(() => { if (first && !moved && canPaint()) { onHold(first.x, first.y); first = null; } }, 550);
  });

  canvas.addEventListener('pointermove', event => {
    if (!fingers.has(event.pointerId)) return;
    const before = fingers.get(event.pointerId), now = place(event);
    fingers.set(event.pointerId, now);
    if (pinch && fingers.size > 1) {
      const [a, b] = fingers.values(), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      look.x += x - pinch.x;
      look.y += y - pinch.y;
      zoomAt(pinch.scale * Math.hypot(a.x - b.x, a.y - b.y) / (pinch.distance || 1), x, y);
      Object.assign(pinch, { x, y });
      return;
    }
    // A finger that trembles is still a tap. On the whole picture there is nothing to move, so there it may go further.
    if (first && !moved && Math.hypot(now.x - first.x, now.y - first.y) > (isEnlarged() ? 12 : 28)) { moved = true; clearTimeout(holding); }
    if (moved && isEnlarged()) {
      look.x += now.x - before.x;
      look.y += now.y - before.y;
      keepInside();
      redrawCanvas();
    }
  });

  const lift = event => {
    if (!fingers.delete(event.pointerId)) return;
    if (first && !moved && event.type === 'pointerup' && canPaint()) onTap(first.x, first.y);
    forget();
    if (fingers.size < 2) pinch = null;
    moved = true;                                           // the finger that stays after a pinch only moves the picture
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('wheel', event => {
    if (!drawing) return;
    event.preventDefault();
    const { x, y } = place(event);
    zoomAt(look.scale * Math.exp(-event.deltaY * (event.ctrlKey ? .01 : .0015)), x, y);
  }, { passive: false });
}
