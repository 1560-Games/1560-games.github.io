/*
  1560 Games Pinball, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the table. What never moves is drawn once on a second sheet, and copied for every picture.
  A real table is dark with bright lights, so this one looks the same in light and in dark mode.
*/

// The colour behind the table: top, bottom, and the lines on it
const TABLE_LOOKS = [
  ['#3b2a78', '#1a1240', '#8e78d8'],          // night violet, of the owl table
  ['#14506b', '#0b2338', '#5fa9c9'],          // sea
  ['#6b2146', '#2b0f27', '#cc7ba2'],          // wine
  ['#1f5a47', '#0c2823', '#69b497'],          // forest
  ['#70401c', '#2c1712', '#cf9a68'],          // autumn
  ['#33406f', '#141a34', '#8895cf'],          // slate
  ['#5a2a75', '#210f36', '#b483d0']           // heather
];
// Every kind of part has its own colour, and so has its light around the owl
const PART_COLOURS = {
  lanes: '#ffd866', bumpers: '#ff7aa8', orbit: '#6fc3ff', bank: '#ff9a52', targets: '#8be36b', centre: '#cba8ff', nest: '#7ff0c4', rail: '#ff6b5e'
};
const METAL = '#dfe3f2', SHADE = 'rgb(8 4 24 / .38)', DARK = '#120b2b', FLIPPER_LOOK = '#7ff0c4';
const OWL_PLACE = { x: MIDDLE, y: 119, size: 25 };

// The owl of the logo as a picture. owl() is in owl.js.
const owlPictures = {};
function owlPicture(colour) {
  if (!owlPictures[colour]) {
    const picture = owlPictures[colour] = new Image();
    picture.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="12 0 256 256" color="${colour}">${owl()}</svg>`);
    picture.onload = () => { sheetKey = ''; if (view !== 'home') drawBoard(pen, 0); };
  }
  return owlPictures[colour].complete && owlPictures[colour].naturalWidth ? owlPictures[colour] : null;
}

const strokeLine = (pen, points) => {
  pen.beginPath();
  points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.stroke();
};
const ring = (pen, look, x, y, radius, wide) => {
  pen.strokeStyle = look;
  pen.lineWidth = wide;
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.stroke();
};
function star(pen, x, y, size) {
  pen.beginPath();
  for (let i = 0; i < 8; i++) {
    const far = i % 2 ? size * .35 : size, angle = i * Math.PI / 4;
    pen.lineTo(x + far * Math.sin(angle), y - far * Math.cos(angle));
  }
  pen.fill();
}

// In a mirrored table the whole drawing is turned around, but letters must stay readable
function writeOnTable(pen, text, x, y, size, look, weight = 800) {
  pen.save();
  pen.translate(x, y);
  if (MODES[game.mode].isMirrored) pen.scale(-1, 1);
  pen.font = `${weight} ${size}px ${colours.font}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillStyle = look;
  pen.fillText(text, 0, 0);
  pen.restore();
}

/* ---------- What never moves ---------- */

const sheet = document.createElement('canvas');
let sheetKey = '';

function drawSheet(pen, world) {
  const key = [canvas.width, canvas.height, JSON.stringify(world.plan)].join();
  if (sheetKey !== key) {
    sheetKey = key;
    sheet.width = canvas.width;
    sheet.height = canvas.height;
    const sheetPen = sheet.getContext('2d');
    sheetPen.scale(canvas.width / TABLE.width, canvas.height / TABLE.height);
    drawTable(sheetPen, world);
  }
  pen.drawImage(sheet, 0, 0, TABLE.width, TABLE.height);
}

function drawTable(pen, { plan }) {
  const [top, bottom, line] = TABLE_LOOKS[plan.look], table = tableOf({ plan }), { width, height } = TABLE;
  pen.fillStyle = DARK;
  pen.fillRect(0, 0, width, height);
  const field = new Path2D();
  field.moveTo(1, height);
  field.lineTo(1, 32);
  field.arc(32, 32, 31, Math.PI, 1.5 * Math.PI);
  field.arc(68, 32, 31, 1.5 * Math.PI, 2 * Math.PI);
  field.lineTo(99, height);
  const colour = pen.createLinearGradient(0, 0, 0, height);
  colour.addColorStop(0, top);
  colour.addColorStop(1, bottom);
  pen.fillStyle = colour;
  pen.fill(field);
  pen.save();
  pen.clip(field);

  // Stars, a moon behind the bumpers, and a row of stepped gables at the bottom
  pen.fillStyle = line;
  pen.globalAlpha = .4;
  for (let i = 0; i < 34; i++) star(pen, 4 + seededRandom(plan.look + 5, i * 3) * 84, 5 + seededRandom(plan.look + 5, i * 3 + 1) * 95, .5 + seededRandom(plan.look + 5, i * 3 + 2) * .9);
  pen.globalAlpha = .14;
  disc(pen, line, MIDDLE, 54, 25);
  pen.globalAlpha = .16;
  for (let i = 0; i < 9; i++) {
    const x = 1 + i * 10.4, high = 142 + 9 * seededRandom(plan.look + 9, i);
    for (let step = 0; step < 4; step++) pen.fillRect(x + step * 1.2, high - step * 2.4, 9.6 - step * 2.4, 2.5);
    pen.fillRect(x, high + 2.4, 9.6, 60);
  }
  pen.globalAlpha = 1;
  // The launch lane
  pen.fillStyle = 'rgb(8 4 24 / .35)';
  pen.fillRect(91.6, 42, 8, height);
  // Little arrows that point the way into the lanes at the bottom
  pen.fillStyle = line;
  pen.globalAlpha = .7;
  for (const x of [5, 13.3, 79.3, 87.6]) { pen.beginPath(); pen.moveTo(x - 1.4, 133); pen.lineTo(x + 1.4, 133); pen.lineTo(x, 136); pen.fill(); }
  pen.globalAlpha = 1;

  const ground = OWL_PLACE.size * .62;
  disc(pen, 'rgb(8 4 24 / .3)', OWL_PLACE.x, OWL_PLACE.y, ground);
  ring(pen, line, OWL_PLACE.x, OWL_PLACE.y, ground, .4);
  const picture = owlPicture('#f5f2fd');
  if (picture) pen.drawImage(picture, OWL_PLACE.x - OWL_PLACE.size / 2 + .3, OWL_PLACE.y - OWL_PLACE.size / 2 + .8, OWL_PLACE.size, OWL_PLACE.size);

  // Everything that sticks out has a shadow. First all shadows, then the things.
  pen.lineCap = pen.lineJoin = 'round';
  for (const isShadow of [true, false]) {
    pen.save();
    if (isShadow) pen.translate(.9, 1.4);
    for (const side of ['left', 'right']) {
      const [[x1, y1], [x2, y2], [x3, y3]] = [[17.5, 127], [17.5, 141.5], [27.5, 148.2]].map(([x, y]) => [across(side, x), y]);
      pen.fillStyle = isShadow ? SHADE : line;
      pen.beginPath(); pen.moveTo(x1, y1); pen.lineTo(x2, y2); pen.lineTo(x3, y3); pen.fill();
    }
    plan.parts.forEach(part => drawBlock(pen, part, isShadow ? SHADE : null, line));
    for (const { x1, y1, x2, y2, half, isGate, part, sling, isPost } of table.walls) {
      if (isGate || part !== undefined) continue;
      pen.strokeStyle = isShadow ? SHADE : sling ? '#ffffff' : isPost ? '#ffffff' : METAL;
      pen.lineWidth = half * 2;
      strokeLine(pen, [[x1, y1], [x2, y2]]);
    }
    for (const { x, y, radius } of table.bumpers) if (isShadow) disc(pen, SHADE, x, y, radius);
    pen.restore();
  }
  pen.restore();
  pen.strokeStyle = METAL;
  pen.lineWidth = EDGE * 2;
  pen.stroke(field);
  for (const { x, y } of table.nests) {
    disc(pen, PART_COLOURS.nest, x, y, 4.4);
    disc(pen, DARK, x, y, 3.7);
  }
}

// The solid pieces behind the targets and around the nest
function drawBlock(pen, { type, side, y }, shade, line) {
  const shapes = {
    bank: [[1, 60], [13.5, 73], [5, 104], [1, 108]], targets: [[1, 60], [13.5, 73], [5, 104], [1, 108]],
    nest: [[1, 62], [14, 75], [14, 79], [1, 82]]
  };
  const fill = points => {
    pen.fillStyle = shade ?? line;
    pen.beginPath();
    points.forEach(([px, py]) => pen.lineTo(px, py));
    pen.fill();
  };
  if (shapes[type]) fill(shapes[type].map(([px, py]) => [across(side, px), py]));
  if (type === 'nest') fill([[1, 94], [12, 97], [1, 110]].map(([px, py]) => [across(side, px), py]));
  if (type === 'centre') fill([[MIDDLE - 6.2, y + 8], [MIDDLE + .8, y], [MIDDLE + 6.2, y + 8]]);
  if (type === 'rail') { const x = across(side, 28); fill([[x - 4.6, 88], [x, 81.5], [x + 4.6, 88]]); }
}

/* ---------- What moves ---------- */

// glow: how brightly something still shines after a hit, from 1 to 0. See glows in screen.js.
function drawParts(pen, world, glowOf) {
  const table = tableOf(world), { parts } = playerOf(world);
  for (const { part, spot, x, y } of table.rollovers) {
    const isOn = parts[part].lit[spot], isSkill = !world.skillDone && world.skill % world.plan.parts[part].count === spot;
    disc(pen, isOn ? PART_COLOURS.lanes : 'rgb(8 4 24 / .5)', x, y, 1.9);
    ring(pen, PART_COLOURS.lanes, x, y, 1.9, .45);
    if (isSkill && performance.now() % 700 < 400) ring(pen, '#ffffff', x, y, 3, .6);
  }
  for (const wall of table.walls) {
    if (wall.part === undefined) continue;
    const { type } = world.plan.parts[wall.part], isLit = parts[wall.part].lit[wall.spot], look = PART_COLOURS[type];
    pen.lineCap = 'round';
    pen.lineWidth = wall.half * 2 + .5;
    // A dropped target leaves a dark slit. The others stay up, and get white when they are hit.
    pen.strokeStyle = !isLit ? look : type === 'bank' ? 'rgb(8 4 24 / .6)' : '#ffffff';
    strokeLine(pen, [[wall.x1, wall.y1], [wall.x2, wall.y2]]);
  }
  for (const { part, spot, x, y, radius } of table.bumpers) {
    const glow = glowOf(part, spot), size = radius * (1 + glow * .1);
    disc(pen, '#ffffff', x, y, size);
    disc(pen, PART_COLOURS.bumpers, x, y, size * .84);
    disc(pen, glow > .1 ? '#ffffff' : '#7c1f48', x, y, size * .56);
    // Two eyes and a beak: these bumpers are owls too
    const eye = radius * .24;
    for (const way of [-1, 1]) { disc(pen, '#ffe9a8', x + way * eye * 1.05, y - eye * .3, eye); disc(pen, DARK, x + way * eye * 1.05, y - eye * .3, eye * (glow > .1 ? .75 : .45)); }
    pen.fillStyle = '#ff9a52';
    pen.beginPath(); pen.moveTo(x - eye * .5, y + eye * .55); pen.lineTo(x + eye * .5, y + eye * .55); pen.lineTo(x, y + eye * 1.5); pen.fill();
  }
  for (const { part, x, y, half } of table.spinners) {
    const flat = Math.abs(Math.cos(parts[part].phase * Math.PI));
    disc(pen, METAL, x - half, y, .8);
    disc(pen, METAL, x + half, y, .8);
    pen.fillStyle = PART_COLOURS.orbit;
    pen.fillRect(x - half + .6, y - .4 - 2.4 * flat, half * 2 - 1.2, .8 + 4.8 * flat);
  }
  const time = performance.now() / 1000;
  for (const { part, x, y } of table.nests) {
    // Somebody lives there. It looks out now and then, and comes up when a ball drops in.
    if (world.balls.some(ball => ball.nest?.part === part)) {
      const picture = owlPicture('#7ff0c4');
      if (picture) pen.drawImage(picture, x - 7, y - 12, 15, 15);
    } else if (time % 5 > 1) {
      for (const way of [-1, 1]) { disc(pen, '#ffd866', x + way * 1.3, y - .2, 1); disc(pen, DARK, x + way * 1.3, y - .2, .45); }
    }
  }
}

// One light for every part, around the owl. A half ring is a part that is halfway.
function drawLights(pen, world) {
  const { plan } = world, player = playerOf(world), lights = plan.parts.flatMap((part, i) => (hasLight(part) ? [i] : []));
  const isFeast = isDouble(world), blink = performance.now() % 500 < 250;
  lights.forEach((part, n) => {
    const angle = Math.PI * (1 + (n + .5) / lights.length), far = OWL_PLACE.size * .62;
    const x = OWL_PLACE.x + far * Math.cos(angle), y = OWL_PLACE.y + far * Math.sin(angle);
    const look = PART_COLOURS[plan.parts[part].type], state = player.parts[part], isOn = state.done || (isFeast && blink);
    disc(pen, DARK, x, y, 2.6);
    if (isOn) { pen.globalAlpha = .35; disc(pen, look, x, y, 3.8); pen.globalAlpha = 1; }
    disc(pen, look, x, y, isOn ? 2.2 : .8);
    pen.strokeStyle = look;
    pen.lineWidth = .6;
    pen.beginPath();
    pen.arc(x, y, 2, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, state.count / neededFor(world, part)));
    if (!isOn) pen.stroke();
  });
  if (player.times > 1) writeOnTable(pen, `\u00D7${player.times}`, MIDDLE, 140.5, 5, '#ffd866');
  if (world.saveLeft > 0 && (world.saveLeft > 2 || blink)) {
    disc(pen, '#7ff0c4', MIDDLE, 173, 1.5);
    pen.globalAlpha = .3;
    disc(pen, '#7ff0c4', MIDDLE, 173, 2.8);
    pen.globalAlpha = 1;
  }
}

function drawFlippers(pen, world) {
  for (const side of [0, 1]) {
    const { x1, y1, x2, y2 } = flipperAt(world, side), angle = Math.atan2(y2 - y1, x2 - x1), far = Math.hypot(x2 - x1, y2 - y1);
    for (const isShadow of [true, false]) {
      pen.save();
      pen.translate(x1 + (isShadow ? .9 : 0), y1 + (isShadow ? 1.4 : 0));
      pen.rotate(angle);
      pen.fillStyle = isShadow ? SHADE : world.isTilted ? '#8d86a5' : FLIPPER_LOOK;
      pen.beginPath();
      pen.arc(0, 0, FLIPPER.thick, Math.PI / 2, 1.5 * Math.PI);
      pen.arc(far, 0, FLIPPER.tip, -Math.PI / 2, Math.PI / 2);
      pen.fill();
      if (!isShadow) disc(pen, DARK, 0, 0, .8);
      pen.restore();
    }
  }
}

function drawPlunger(pen, world) {
  const waits = world.balls.some(ball => ball.inLane && !ball.isAuto && isAtRest(ball)), down = world.pull * 6;
  pen.fillStyle = METAL;
  pen.fillRect(LANE.x - .8, LANE.floor + .6 + down, 1.6, 12);
  pen.fillStyle = '#ff7aa8';
  pen.fillRect(LANE.x - 2.4, LANE.floor + down, 4.8, 1.8);
  if (!waits) return;
  // How far you pull, as a bar next to the ball
  pen.fillStyle = 'rgb(255 255 255 / .2)';
  pen.fillRect(LANE.x - .9, 112, 1.8, 44);
  pen.fillStyle = '#ffd866';
  pen.fillRect(LANE.x - .9, 156 - 44 * world.pull, 1.8, 44 * world.pull);
}

function drawRails(pen, world) {
  pen.lineCap = pen.lineJoin = 'round';
  for (const { path } of tableOf(world).rails) {
    const points = path.map(({ x, y }) => [x, y]);
    pen.globalAlpha = .3;
    pen.strokeStyle = '#ffd9d4';
    pen.lineWidth = 6;
    strokeLine(pen, points);
    pen.globalAlpha = 1;
    // The two wires on its sides
    for (const way of [-1, 1]) {
      pen.strokeStyle = PART_COLOURS.rail;
      pen.lineWidth = .7;
      strokeLine(pen, points.map(([x, y], i) => {
        const [ax, ay] = points[Math.max(0, i - 1)], [bx, by] = points[Math.min(points.length - 1, i + 1)], far = Math.hypot(bx - ax, by - ay);
        return [x - (by - ay) / far * 3 * way, y + (bx - ax) / far * 3 * way];
      }));
    }
  }
}

function drawBall(pen, { x, y, nest }) {
  if (nest) return;
  disc(pen, SHADE, x + .9, y + 1.4, BALL);
  const shine = pen.createRadialGradient(x - .9, y - 1, .2, x, y, BALL);
  shine.addColorStop(0, '#ffffff');
  shine.addColorStop(.45, '#d4d9ea');
  shine.addColorStop(1, '#6d7492');
  disc(pen, shine, x, y, BALL);
}

/* ---------- The night ---------- */

// A dark sheet with a hole around every ball
const nightSheet = document.createElement('canvas');
function drawNight(pen, world) {
  const scale = 1.5;                               // soft edges need no sharp sheet, and this is faster
  nightSheet.width = TABLE.width * scale;          // this also wipes it
  nightSheet.height = TABLE.height * scale;
  const night = nightSheet.getContext('2d');
  night.scale(scale, scale);
  night.fillStyle = 'rgb(6 3 18 / .955)';
  night.fillRect(0, 0, TABLE.width, TABLE.height);
  night.globalCompositeOperation = 'destination-out';
  for (const { x, y } of [...world.balls, { x: OWL_PLACE.x, y: 160 }]) {
    const lamp = night.createRadialGradient(x, y, 6, x, y, 27);
    lamp.addColorStop(0, 'rgb(0 0 0 / 1)');
    lamp.addColorStop(1, 'rgb(0 0 0 / 0)');
    night.fillStyle = lamp;
    night.fillRect(x - 27, y - 27, 54, 54);
  }
  pen.drawImage(nightSheet, 0, 0, TABLE.width, TABLE.height);
}
