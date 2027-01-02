/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-map.js: draws the map, the machines, the plan and the battle on a canvas.
  Everything is measured in squares of the map: 1 is one square. There are no pictures, only lines and shapes.
*/

const SIDES = [
  { main: '#2f6fe0', dark: '#163c86', light: '#cfe0ff' },        // you
  { main: '#d9462b', dark: '#7c1f10', light: '#ffd9cf' }         // the enemy
];
const GROUND = { open: '#b9b78f', open2: '#b0af86', forest: ['#5f7d4d', '#557244', '#6b8a56'], water: '#5f8ea6', shore: '#d6cfa6', road: '#d3caa8', roof: ['#8d9096', '#7d8188', '#9a9da1'], house: ['#b5674a', '#a85b42', '#c27a55'], rock: ['#948c7f', '#7f776b', '#a9a194'], plank: '#a98d62' };

const circle = (pen, x, y, r) => { pen.beginPath(); pen.arc(x, y, r, 0, Math.PI * 2); };
const box = (pen, x, y, w, h, r = 0) => { pen.beginPath(); pen.roundRect(x, y, w, h, r); };

// Closer by, the map grows but lines, names and numbers grow less, or they would cover it
let slim = 1;
const setSquareSize = pixels => { slim = Math.min(1.35, (18 / pixels) ** .6); };    // pixels: how big one square is on the screen

/* ---------- The ground: drawn once, then used as a picture ---------- */

let groundPictures = { map: null };                              // one picture per size: the whole map and close up
function groundOf(map, scale) {
  if (groundPictures.map !== map) groundPictures = { map };
  const size = scale >= 80 ? 'close' : 'whole', kept = groundPictures[size];
  if (kept?.scale === scale) return kept.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(WIDE * scale);
  canvas.height = Math.round(HIGH * scale);
  const pen = canvas.getContext('2d');
  pen.scale(scale, scale);
  drawGround(pen, map);
  groundPictures[size] = { scale, canvas };
  return canvas;
}

function drawGround(pen, map) {
  const dice = makeDice(map.number), at = (x, y) => (isInside(x, y) ? map.ground[y * WIDE + x] : '.');
  const each = (kinds, draw) => { for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) if (kinds.includes(at(x, y))) draw(x, y); };
  pen.fillStyle = GROUND.open;
  pen.fillRect(0, 0, WIDE, HIGH);
  pen.fillStyle = GROUND.open2;
  for (let i = 0; i < 60; i++) { circle(pen, dice.roll() * WIDE, dice.roll() * HIGH, .5 + dice.roll() * 1.4); pen.fill(); }

  // Your side of the map
  pen.fillStyle = 'rgb(47 111 224 / .13)';
  pen.fillRect(0, START_ROW, WIDE, HIGH - START_ROW);

  // Water with a light shore: first everything a little bigger, then the water itself
  for (const [colour, extra] of [[GROUND.shore, .22], [GROUND.water, 0]]) {
    pen.fillStyle = colour;
    each('w+', (x, y) => { box(pen, x - extra, y - extra, 1 + 2 * extra, 1 + 2 * extra, extra ? .3 : 0); pen.fill(); });
  }
  pen.strokeStyle = 'rgb(255 255 255 / .3)';
  pen.lineWidth = .06;
  each('w', (x, y) => { if ((x + y) % 2) return; pen.beginPath(); pen.moveTo(x + .2, y + .5); pen.quadraticCurveTo(x + .5, y + .3, x + .8, y + .5); pen.stroke(); });

  // Roads: from the middle of each square to its neighbours
  pen.lineCap = pen.lineJoin = 'round';
  for (const [colour, width] of [['rgb(90 80 50 / .35)', .86], [GROUND.road, .7]]) {
    pen.strokeStyle = colour;
    pen.lineWidth = width;
    each('=', (x, y) => {
      pen.beginPath();
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [0, -1]]) {
        if (!'=+'.includes(at(x + dx, y + dy)) || (dx && dy && ('=+'.includes(at(x + dx, y)) || '=+'.includes(at(x, y + dy))))) continue;
        pen.moveTo(x + .5, y + .5);
        pen.lineTo(x + .5 + dx, y + .5 + dy);
      }
      pen.stroke();
    });
  }
  each('+', (x, y) => {
    pen.fillStyle = GROUND.plank;
    pen.fillRect(x, y - .1, 1, 1.2);
    pen.fillStyle = 'rgb(60 40 10 / .3)';
    for (let i = 0; i < 4; i++) pen.fillRect(x, y + i * .3, 1, .06);
    pen.fillStyle = '#6f5a38';
    if (at(x - 1, y) !== '+') pen.fillRect(x - .06, y - .1, .14, 1.2);
    if (at(x + 1, y) !== '+') pen.fillRect(x + .92, y - .1, .14, 1.2);
  });

  each('r', (x, y) => {
    const corners = Array.from({ length: 7 }, (_, i) => { const turn = i / 7 * Math.PI * 2, r = .48 + dice.roll() * .2; return [x + .5 + Math.cos(turn) * r, y + .5 + Math.sin(turn) * r]; });
    const shape = (dx, dy, part) => { pen.beginPath(); for (const [cx, cy] of corners) pen.lineTo(x + .5 + (cx - x - .5) * part + dx, y + .5 + (cy - y - .5) * part + dy); pen.closePath(); pen.fill(); };
    pen.fillStyle = 'rgb(40 35 20 / .3)'; shape(.1, .14, 1.05);
    pen.fillStyle = dice.pick(GROUND.rock); shape(0, 0, 1);
    pen.fillStyle = 'rgb(255 255 255 / .22)'; shape(-.09, -.11, .55);
  });
  each('bh', (x, y) => {
    const isHouse = at(x, y) === 'h', gap = isHouse ? .12 : .05;
    pen.fillStyle = 'rgb(30 30 30 / .3)';
    box(pen, x + gap + .1, y + gap + .14, 1 - 2 * gap, 1 - 2 * gap, .06); pen.fill();
    pen.fillStyle = dice.pick(isHouse ? GROUND.house : GROUND.roof);
    box(pen, x + gap, y + gap, 1 - 2 * gap, 1 - 2 * gap, .06); pen.fill();
    if (isHouse) { pen.fillStyle = 'rgb(255 255 255 / .2)'; pen.fillRect(x + gap, y + gap, 1 - 2 * gap, .5 - gap); }
    else { pen.strokeStyle = 'rgb(255 255 255 / .35)'; pen.lineWidth = .06; pen.strokeRect(x + .17, y + .17, .66, .66); pen.fillStyle = 'rgb(20 25 35 / .35)'; pen.fillRect(x + .3 + dice.roll() * .2, y + .32, .24, .24); }
  });
  each('f', (x, y) => {
    for (let i = 0; i < 3; i++) {
      const cx = x + .2 + dice.roll() * .6, cy = y + .2 + dice.roll() * .6, r = .3 + dice.roll() * .14;
      pen.fillStyle = 'rgb(25 35 15 / .28)'; circle(pen, cx + .07, cy + .1, r); pen.fill();
      pen.fillStyle = GROUND.forest[i]; circle(pen, cx, cy, r); pen.fill();
      pen.fillStyle = 'rgb(255 255 220 / .13)'; circle(pen, cx - r * .3, cy - r * .3, r * .5); pen.fill();
    }
  });
}

/* ---------- Machines, seen from above and pointing up ---------- */

const SHAPES = {
  wheels(pen, w, h) { pen.fillStyle = '#23252b'; for (const x of [-w / 2 - .05, w / 2 - .07]) for (const y of [-h / 2 + .04, h / 2 - .24]) { box(pen, x, y, .12, .2, .04); pen.fill(); } },
  tracks(pen, w, h) {
    pen.fillStyle = '#2b2d33';
    for (const x of [-w / 2, w / 2 - .17]) { box(pen, x, -h / 2, .17, h, .05); pen.fill(); }
    pen.fillStyle = '#55585f';
    for (const x of [-w / 2, w / 2 - .17]) for (let y = -h / 2 + .06; y < h / 2 - .05; y += .15) pen.fillRect(x, y, .17, .05);
  },
  robot(pen, { main, dark }, isStep) {
    pen.fillStyle = '#2b2d33';                                    // feet
    box(pen, -.17, isStep ? -.2 : -.05, .13, .26, .05); pen.fill();
    box(pen, .04, isStep ? -.05 : -.2, .13, .26, .05); pen.fill();
    pen.fillStyle = dark; box(pen, -.3, -.1, .6, .2, .1); pen.fill();
    pen.fillStyle = main; box(pen, -.19, -.14, .38, .27, .08); pen.fill();
    pen.fillStyle = '#e9edf3'; circle(pen, 0, -.02, .1); pen.fill();
    pen.fillStyle = '#23252b'; pen.fillRect(-.08, -.1, .16, .05);
  }
};
const DRAWINGS = {
  scout(pen, { main, dark, light }) {
    SHAPES.wheels(pen, .46, .7);
    pen.fillStyle = main; box(pen, -.21, -.36, .42, .72, .12); pen.fill();
    pen.fillStyle = light; box(pen, -.14, -.2, .28, .14, .04); pen.fill();
    pen.fillStyle = dark; circle(pen, 0, .12, .12); pen.fill();
    pen.fillRect(-.025, -.18, .05, .3);
  },
  hunter(pen, { main, dark }) {
    SHAPES.wheels(pen, .5, .76);
    pen.fillStyle = main; box(pen, -.23, -.38, .46, .76, .06); pen.fill();
    pen.fillStyle = dark; box(pen, -.2, -.1, .4, .42, .04); pen.fill();
    pen.fillStyle = '#e9edf3'; for (const x of [-.12, .02]) { box(pen, x, -.3, .1, .56, .05); pen.fill(); }
  },
  tank(pen, { main, dark, light }) {
    SHAPES.tracks(pen, .74, .86);
    pen.fillStyle = main; box(pen, -.24, -.4, .48, .8, .06); pen.fill();
    pen.fillStyle = dark; pen.fillRect(-.045, -.68, .09, .6);
    pen.fillStyle = light; circle(pen, 0, .04, .2); pen.fill();
    pen.fillStyle = dark; circle(pen, .04, .08, .07); pen.fill();
  },
  siege(pen, { main, dark, light }) {
    SHAPES.tracks(pen, .7, .92);
    pen.fillStyle = main; box(pen, -.22, -.42, .44, .86, .04); pen.fill();
    pen.fillStyle = light; box(pen, -.17, .02, .34, .36, .03); pen.fill();
    pen.fillStyle = dark; pen.fillRect(-.06, -.86, .12, 1.1); pen.fillRect(-.09, -.88, .18, .12);
  },
  rifle(pen, side, isStep) {
    SHAPES.robot(pen, side, isStep);
    pen.fillStyle = '#23252b'; pen.fillRect(.17, -.42, .06, .4);
  },
  rocket(pen, side, isStep) {
    SHAPES.robot(pen, side, isStep);
    pen.fillStyle = '#e9edf3'; box(pen, .14, -.42, .14, .62, .05); pen.fill();
    pen.fillStyle = side.dark; pen.fillRect(.14, -.42, .14, .1);
  },
  drone(pen, { main, dark, light }, _, turn = 0) {
    pen.strokeStyle = dark; pen.lineWidth = .08;
    pen.beginPath(); pen.moveTo(-.28, -.28); pen.lineTo(.28, .28); pen.moveTo(.28, -.28); pen.lineTo(-.28, .28); pen.stroke();
    for (const x of [-.3, .3]) for (const y of [-.3, .3]) {
      pen.fillStyle = 'rgb(255 255 255 / .5)'; circle(pen, x, y, .19); pen.fill();
      pen.strokeStyle = '#23252b'; pen.lineWidth = .04;
      pen.beginPath(); pen.moveTo(x - Math.cos(turn) * .18, y - Math.sin(turn) * .18); pen.lineTo(x + Math.cos(turn) * .18, y + Math.sin(turn) * .18); pen.stroke();
    }
    pen.fillStyle = main; box(pen, -.13, -.24, .26, .46, .12); pen.fill();
    pen.fillStyle = light; circle(pen, 0, -.12, .07); pen.fill();
  },
  repair(pen, { main, dark }) {
    SHAPES.wheels(pen, .54, .84);
    pen.fillStyle = dark; box(pen, -.23, -.44, .46, .24, .06); pen.fill();
    pen.fillStyle = main; box(pen, -.26, -.18, .52, .62, .05); pen.fill();
    pen.fillStyle = '#fff'; pen.fillRect(-.06, -.05, .12, .36); pen.fillRect(-.18, .07, .36, .12);
  },
  // Frames that you design in a campaign: the same bodies with another weapon
  gunTank(pen, { main, dark, light }) {
    SHAPES.tracks(pen, .74, .86);
    pen.fillStyle = main; box(pen, -.24, -.4, .48, .8, .06); pen.fill();
    pen.fillStyle = '#23252b'; for (const x of [-.13, .07]) pen.fillRect(x, -.5, .06, .44);
    pen.fillStyle = light; box(pen, -.2, -.12, .4, .34, .08); pen.fill();
    pen.fillStyle = dark; circle(pen, 0, .06, .08); pen.fill();
  },
  rocketTank(pen, { main, dark }) {
    SHAPES.tracks(pen, .74, .86);
    pen.fillStyle = main; box(pen, -.24, -.4, .48, .8, .06); pen.fill();
    pen.fillStyle = dark; box(pen, -.23, -.26, .46, .52, .05); pen.fill();
    pen.fillStyle = '#e9edf3'; for (const x of [-.2, -.05, .1]) { box(pen, x, -.36, .1, .56, .05); pen.fill(); }
  },
  cannonCar(pen, { main, dark, light }) {
    SHAPES.wheels(pen, .5, .74);
    pen.fillStyle = main; box(pen, -.22, -.37, .44, .74, .09); pen.fill();
    pen.fillStyle = dark; pen.fillRect(-.04, -.6, .08, .62);
    pen.fillStyle = light; circle(pen, 0, .06, .15); pen.fill();
  },
  cannonRobot(pen, side, isStep) {
    SHAPES.robot(pen, side, isStep);
    pen.fillStyle = side.dark; pen.fillRect(.15, -.46, .11, .5);
    pen.fillStyle = '#23252b'; pen.fillRect(.13, -.48, .15, .09);
  },
  rocketDrone(pen, side, isStep, turn) {
    DRAWINGS.drone(pen, side, isStep, turn);
    pen.fillStyle = '#e9edf3'; for (const x of [-.24, .15]) { box(pen, x, -.24, .09, .42, .04); pen.fill(); }
  },
  bigRepair(pen, side) {
    DRAWINGS.repair(pen, side);
    pen.strokeStyle = '#ffd866'; pen.lineWidth = .07; pen.beginPath(); pen.moveTo(.2, .36); pen.lineTo(.2, -.2); pen.lineTo(-.02, -.5); pen.stroke();
  },
  workshop(pen, { main, dark }) {
    pen.fillStyle = 'rgb(0 0 0 / .3)'; box(pen, -.85, -.7, 1.9, 1.6, .1); pen.fill();
    pen.fillStyle = '#6b6e75'; box(pen, -.95, -.8, 1.9, 1.6, .1); pen.fill();
    pen.fillStyle = main; for (const x of [-.85, -.25, .35]) { pen.beginPath(); pen.moveTo(x, .1); pen.lineTo(x, -.65); pen.lineTo(x + .5, .1); pen.fill(); }
    pen.fillStyle = dark; box(pen, -.4, .3, .8, .5, .05); pen.fill();
  },
  radar(pen, { main, light }, _, turn = 0) {
    pen.fillStyle = 'rgb(0 0 0 / .3)'; circle(pen, .1, .12, .75); pen.fill();
    pen.fillStyle = '#6b6e75'; circle(pen, 0, 0, .75); pen.fill();
    pen.save(); pen.rotate(turn / 8);
    pen.fillStyle = main; pen.beginPath(); pen.arc(0, 0, .6, Math.PI * 1.1, Math.PI * 1.9); pen.fill();
    pen.fillStyle = light; pen.fillRect(-.04, -.55, .08, .6);
    pen.restore();
  }
};

// The parts of your own design, on top of the machine. Standard parts are not drawn.
const SIZES = { car: [.25, .38], tank: [.37, .43], robot: [.28, .16], drone: [.15, .24], truck: [.28, .44] };
function drawParts(pen, { frame, parts: { armour, engine, computer } }, { light }) {
  const body = bodyOf(frame), [wide, high] = SIZES[body];
  // Thick armour: dark plates on both sides. Composite: light ones with a seam.
  if (armour === 'thick' || armour === 'composite') {
    const isBest = armour === 'composite';
    for (const x of [-wide - .07, wide - .02]) {
      pen.fillStyle = isBest ? light : '#4a4e57'; box(pen, x, -high * .8, .09, high * 1.6, .03); pen.fill();
      if (isBest) { pen.fillStyle = '#23252b'; pen.fillRect(x, -.02, .09, .04); }
    }
  }
  // A strong engine has one exhaust flame, a turbo has two
  const flames = { strong: [0], turbo: [-.1, .1] }[engine] ?? [];
  for (const x of flames) {
    pen.fillStyle = '#ff9d3c'; pen.beginPath(); pen.moveTo(x - .06, high); pen.lineTo(x + .06, high); pen.lineTo(x, high + .2); pen.fill();
  }
  // An aiming computer has an antenna, a thinking one a glowing eye
  if (computer === 'aiming') { pen.strokeStyle = '#23252b'; pen.lineWidth = .04; pen.beginPath(); pen.moveTo(-wide * .6, high * .5); pen.lineTo(-wide * .6, -high - .08); pen.stroke(); pen.fillStyle = '#ffd866'; circle(pen, -wide * .6, -high - .08, .05); pen.fill(); }
  if (computer === 'thinking') { pen.fillStyle = '#23252b'; circle(pen, 0, high * .45, .11); pen.fill(); pen.fillStyle = '#7ff0c4'; circle(pen, 0, high * .45, .065); pen.fill(); }
}

// A machine that looks in the direction dx, dy. On the map they are a bit too big, or you would not see them on a phone.
const BIGGER = 1.3;
function drawMachine(pen, id, side, { x, y, dx = 0, dy = -1, isStep = false, turn = 0 }) {
  const kind = kindOf(id);
  pen.save();
  pen.translate(x, y);
  if (kind.body !== 'building') { const size = BIGGER * Math.min(1.2, Math.max(1, slim)); pen.scale(size, size); }
  if (kind.body === 'air') { pen.fillStyle = 'rgb(0 0 0 / .22)'; circle(pen, .25, .45, .3); pen.fill(); }
  if (kind.body !== 'building') pen.rotate(Math.atan2(dx, -dy));
  // A soft edge in the colour of the side, so that you see machines well in a forest too
  pen.shadowColor = 'rgb(255 255 255 / .85)';
  pen.shadowBlur = 2;
  DRAWINGS[kind.frame ?? id](pen, SIDES[side], isStep, turn);
  if (kind.parts) drawParts(pen, kind, SIDES[side]);
  pen.restore();
}

// A siege gun that digs in: a wall of earth grows around it, and its legs go out behind it
function drawDugIn(pen, x, y, part, { dx, dy }) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(Math.atan2(dx, -dy));
  pen.lineCap = 'round';
  for (const [colour, width] of [['rgb(60 45 20 / .55)', .5], ['#8d7445', .34]]) {
    pen.strokeStyle = colour; pen.lineWidth = width;
    pen.beginPath(); pen.arc(0, 0, 1.02, -Math.PI / 2 - 2.1 * part, -Math.PI / 2 + 2.1 * part); pen.stroke();
  }
  pen.strokeStyle = '#2b2d33'; pen.lineWidth = .14;
  pen.beginPath(); for (const side of [-1, 1]) { pen.moveTo(side * .2, .4); pen.lineTo(side * (.2 + .55 * part), .4 + .7 * part); } pen.stroke();
  pen.restore();
}

// A small picture of a machine for the buttons
function makeIcon(id, side = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  canvas.className = 'icon';
  canvas.setAttribute('aria-hidden', 'true');
  const pen = canvas.getContext('2d');
  pen.translate(48, 48);
  const kind = kindOf(id), scale = kind.body === 'robot' ? 84 : 56, low = { tank: .14, siege: .24, rifle: .12, rocket: .12, cannonRobot: .12, gunTank: .04, cannonCar: .1 }[kind.frame ?? id] ?? 0;
  pen.scale(scale / BIGGER, scale / BIGGER);
  drawMachine(pen, id, side, { x: 0, y: low });
  return canvas;
}

/* ---------- Targets ---------- */

function drawTarget(pen, target, progress, state, hasLabel = true) {
  const { x, y, kind, main, how } = target, colour = state === 'done' ? '#1f9d63' : state === 'failed' ? '#555' : '#d9462b';
  if (how === 'take') {
    // A flag on a square
    pen.fillStyle = 'rgb(255 255 255 / .55)'; box(pen, x - 1, y - 1, 2, 2, .2); pen.fill();
    pen.strokeStyle = colour; pen.lineWidth = .1; pen.setLineDash([.3, .2]); pen.stroke(); pen.setLineDash([]);
    if (kind === 'depot') { pen.fillStyle = '#8a6f42'; for (const [dx, dy] of [[-.7, .1], [-.2, .1], [-.45, -.35]]) { box(pen, x + dx, y + dy, .42, .38, .04); pen.fill(); } }
    else { pen.fillStyle = '#6b6e75'; box(pen, x - .75, y - .35, .8, .85, .06); pen.fill(); }
    pen.fillStyle = '#333'; pen.fillRect(x + .3, y - .75, .08, 1.4);
    pen.fillStyle = state === 'done' ? SIDES[0].main : SIDES[1].main; pen.beginPath(); pen.moveTo(x + .38, y - .75); pen.lineTo(x + .95, y - .5); pen.lineTo(x + .38, y - .25); pen.fill();
  } else if (how === 'free') {
    pen.strokeStyle = colour; pen.lineWidth = .1; pen.setLineDash([.3, .2]); box(pen, x - 2.4, y - 2.4, 4.8, 4.8, .3); pen.stroke(); pen.setLineDash([]);
  }
  if (progress > 0 && state === 'open') {
    pen.strokeStyle = 'rgb(0 0 0 / .45)'; pen.lineWidth = .3; circle(pen, x, y, 1.35); pen.stroke();
    pen.strokeStyle = '#7ff0c4'; pen.lineWidth = .2; pen.beginPath(); pen.arc(x, y, 1.35, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2); pen.stroke();
  }
  if (!hasLabel) return;
  const text = (main ? '★ ' : '') + t(kind);
  pen.font = `700 ${.72 * slim}px system-ui, sans-serif`;
  pen.textAlign = 'center'; pen.textBaseline = 'middle';
  const wide = pen.measureText(text).width + .5 * slim, lx = Math.min(WIDE - wide / 2 - .1, Math.max(wide / 2 + .1, x)), ly = y - (how === 'free' ? 2.4 : 1.5) < .6 ? y + 1.7 : y - (how === 'free' ? 2.4 : 1.5);
  pen.fillStyle = state === 'done' ? '#14683f' : state === 'failed' ? '#555' : 'rgb(35 23 68 / .88)';
  box(pen, lx - wide / 2, ly - .5 * slim, wide, slim, .3 * slim); pen.fill();
  pen.fillStyle = '#fff'; pen.fillText(text, lx, ly + .04);
}

function drawBadge(pen, x, y, text, colour, size = .42) {
  size *= Math.max(1, slim);
  pen.fillStyle = colour; circle(pen, x, y, size); pen.fill();
  pen.strokeStyle = '#fff'; pen.lineWidth = .08; pen.stroke();
  pen.fillStyle = '#fff'; pen.font = `800 ${size * 1.35}px system-ui, sans-serif`; pen.textAlign = 'center'; pen.textBaseline = 'middle';
  pen.fillText(text, x, y + .03);
}

/* ---------- The plan ---------- */

function drawPath(pen, path, isChosen) {
  if (path.points.length < 2) return;
  const line = () => { pen.beginPath(); for (const { x, y } of path.points) pen.lineTo(x, y); pen.stroke(); };
  pen.lineCap = pen.lineJoin = 'round';
  pen.strokeStyle = isChosen ? '#fff' : 'rgb(255 255 255 / .55)'; pen.lineWidth = (isChosen ? .5 : .3) * slim; line();
  pen.strokeStyle = isChosen ? SIDES[0].main : 'rgb(47 111 224 / .6)'; pen.lineWidth = (isChosen ? .26 : .15) * slim; line();
  const { x, y, dx, dy } = pointAt(path, path.length);            // an arrow at the end
  pen.save(); pen.translate(x, y); pen.rotate(Math.atan2(dx, -dy)); pen.scale(slim, slim);
  pen.fillStyle = isChosen ? SIDES[0].main : 'rgb(47 111 224 / .7)'; pen.strokeStyle = '#fff'; pen.lineWidth = .1;
  pen.beginPath(); pen.moveTo(0, -.65); pen.lineTo(.48, .3); pen.lineTo(-.48, .3); pen.closePath(); pen.fill(); pen.stroke();
  pen.restore();
}

// state: { paths, chosen, plan, known, cursor }. known are the enemy groups you see.
function drawPlan(pen, map, { paths, chosen, plan, known, cursor }) {
  for (const target of map.targets) {
    if (target.how === 'destroy') drawMachine(pen, target.kind, 1, target);
    drawTarget(pen, target, 0, 'open');
  }
  map.groups.forEach((group, i) => {
    if (!known.has(i)) return;
    if (group.order === 'patrol') {
      pen.strokeStyle = 'rgb(217 70 43 / .55)'; pen.lineWidth = .14; pen.setLineDash([.4, .35]);
      pen.beginPath(); for (const { x, y } of makePath(map, pathBody(group.machines), group, [group.to]).points) pen.lineTo(x, y); pen.stroke(); pen.setLineDash([]);
    }
    const from = middleOf(nearestSquare(map, pathBody(group.machines), group));
    group.machines.forEach((id, slot) => { const [aside, behind] = FORMATION[slot]; drawMachine(pen, id, 1, { x: from.x - aside, y: from.y - behind, dx: 0, dy: 1 }); });
  });
  [0, 1, 2, 3].sort((a, b) => (a === chosen) - (b === chosen)).forEach(i => {
    if (paths[i]) drawPath(pen, paths[i], i === chosen);
  });
  // The points of the chosen route, which you can move, and how far this squad can shoot from its end
  const squad = plan[chosen], path = paths[chosen], end = path ? pointAt(path, path.length) : startOf(chosen);
  if (path) for (const stop of squad.route.slice(0, -1)) { const { x, y } = middleOf(nearestSquare(map, pathBody(squad.machines), stop)); pen.fillStyle = '#fff'; circle(pen, x, y, .3 * slim); pen.fill(); pen.strokeStyle = SIDES[0].main; pen.lineWidth = .12 * slim; pen.stroke(); }
  // A siege gun has two circles: while driving, and dug in
  const kinds = squad.machines.map(kindOf).filter(({ weapon }) => weapon), most = Math.max(0, ...kinds.map(reachOf));
  for (const reach of new Set(kinds.flatMap(kind => (reachOf(kind) < most ? [] : kind.digs ? [kind.range, kind.digs] : [kind.range])))) {
    pen.setLineDash([.45 * slim, .35 * slim]);
    for (const [colour, width] of [['rgb(35 23 68 / .5)', .2], ['#fff', .11]]) { pen.strokeStyle = colour; pen.lineWidth = width * slim; circle(pen, end.x, end.y, reach); pen.stroke(); }
    pen.setLineDash([]);
  }
  plan.forEach(({ machines }, i) => {
    const from = startOf(i);
    pen.fillStyle = i === chosen ? 'rgb(255 255 255 / .75)' : 'rgb(255 255 255 / .3)';
    box(pen, from.x - 1.7, from.y - .8, 3.4, 2.6, .35); pen.fill();
    machines.forEach((id, slot) => { const [aside, behind] = FORMATION[slot]; drawMachine(pen, id, 0, { x: from.x + aside, y: from.y + behind }); });
    drawBadge(pen, from.x - 1.45, from.y + 1.45, i + 1, i === chosen ? SIDES[0].main : '#5d6a86');
  });
  if (cursor) { pen.strokeStyle = '#fff'; pen.lineWidth = .16; circle(pen, cursor.x, cursor.y, .6); pen.stroke(); pen.strokeStyle = '#231744'; pen.lineWidth = .07; pen.stroke(); }
}

/* ---------- The battle ---------- */

// Darkness where nobody of yours can see: a dark layer with a soft hole around every machine
let darkness = null;
function drawDarkness(pen, battle, placeNow) {
  const size = 8;                                                // pixels per square; the edge is soft anyway
  darkness ??= Object.assign(document.createElement('canvas'), { width: WIDE * size, height: HIGH * size });
  const dark = darkness.getContext('2d');
  dark.globalCompositeOperation = 'source-over';
  dark.clearRect(0, 0, darkness.width, darkness.height);
  dark.fillStyle = 'rgb(18 20 42 / .46)';
  dark.fillRect(0, 0, darkness.width, darkness.height);
  dark.globalCompositeOperation = 'destination-out';
  for (const unit of battle.units) {
    if (unit.side || !isAlive(unit)) continue;
    const { x, y } = placeNow(unit), r = unit.kind.sight * size, hole = dark.createRadialGradient(x * size, y * size, r * .7, x * size, y * size, r);
    hole.addColorStop(0, '#000'); hole.addColorStop(1, 'transparent');
    dark.fillStyle = hole;
    circle(dark, x * size, y * size, r); dark.fill();
  }
  pen.drawImage(darkness, 0, 0, WIDE, HIGH);
}

// part: how far we are between the last step and the next one, from 0 to 1. showAll: also what nobody of yours sees.
function drawBattle(pen, battle, { part, effects, showAll, ring, hasLabels = true }) {
  const { map, time } = battle, now = time + part * STEP;
  const placeNow = unit => ({ x: unit.oldX + (unit.x - unit.oldX) * part, y: unit.oldY + (unit.y - unit.oldY) * part });
  for (const target of battle.targets) {
    if (target.unit) {
      if (isAlive(target.unit)) drawMachine(pen, target.kind, 1, { ...target, turn: now * 8 });
      else { pen.fillStyle = 'rgb(35 32 30 / .75)'; circle(pen, target.x, target.y, .9); pen.fill(); }
    }
    drawTarget(pen, target, target.progress, target.state, false);
  }
  // Wrecks below everything that still drives
  for (const unit of battle.units) {
    if (unit.health > 0 || !unit.squad) continue;
    pen.fillStyle = 'rgb(35 32 30 / .55)'; circle(pen, unit.x, unit.y, .34); pen.fill();
    pen.strokeStyle = SIDES[unit.side].dark; pen.lineWidth = .1;
    pen.beginPath(); pen.moveTo(unit.x - .22, unit.y - .22); pen.lineTo(unit.x + .22, unit.y + .22); pen.moveTo(unit.x + .22, unit.y - .22); pen.lineTo(unit.x - .22, unit.y + .22); pen.stroke();
  }
  if (!showAll) drawDarkness(pen, battle, placeNow);
  const shown = unit => unit.squad && isAlive(unit) && (!unit.side || showAll || unit.isSeen);
  for (const air of [false, true]) for (const unit of battle.units) {
    if (!shown(unit) || isFlying(unit) !== air) continue;
    const { x, y } = placeNow(unit), { target } = unit;
    const looks = target && isAlive(target) ? { dx: target.x - x, dy: target.y - y } : unit;
    if (unit.dug) drawDugIn(pen, x, y, unit.dug, looks);
    drawMachine(pen, unit.id, unit.side, { x, y, dx: looks.dx, dy: looks.dy, isStep: unit.isMoving && Math.floor(now * 4 + unit.slot) % 2 === 0, turn: now * 30 });
    const health = unit.health / unit.kind.health;
    if (health < .995) {
      pen.fillStyle = 'rgb(20 15 30 / .7)'; pen.fillRect(x - .42, y - .72, .84, .16);
      pen.fillStyle = health > .5 ? '#7ff0c4' : health > .25 ? '#ffd866' : '#ff8a70'; pen.fillRect(x - .39, y - .69, .78 * health, .1);
    }
    if (unit.kind.repairs && target) { pen.strokeStyle = 'rgb(127 240 196 / .8)'; pen.lineWidth = .08; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(target.x, target.y); pen.stroke(); }
  }
  for (const squad of battle.squads) {
    if (squad.side || !living(squad).length) continue;
    const first = placeNow(living(squad)[0]);
    drawBadge(pen, first.x - .55, first.y + .5, squad.number + 1, SIDES[0].main, .3);
  }
  for (const effect of effects) drawEffect(pen, effect);
  if (hasLabels) for (const target of battle.targets) drawTarget(pen, { ...target, how: 'label' }, 0, target.state);
  if (ring) {
    const r = 3 + Math.sin(now * 5) * .2;
    pen.strokeStyle = '#231744'; pen.lineWidth = .34; circle(pen, ring.x, ring.y, r); pen.stroke();
    pen.strokeStyle = '#ffd866'; pen.lineWidth = .18; pen.stroke();
  }
}

// Shots and explosions: { type, age, life, ... }. screen.js makes them and lets them grow older.
const LIVES = { gun: .12, cannon: .22, rocket: .35, shell: .6, burst: .35, wreck: .7 };
function drawEffect(pen, { type, age, from, to, x, y, side, size = 1 }) {
  const part = Math.min(1, age / LIVES[type]);
  if (part < 0) return;                                          // an explosion waits until the shot is there
  if (type === 'burst' || type === 'wreck') {
    const r = (type === 'wreck' ? .95 : .4) * size;
    pen.globalAlpha = 1 - part;
    pen.fillStyle = '#ffb347'; circle(pen, x, y, r * (.4 + part * .6)); pen.fill();
    pen.fillStyle = '#fff3cf'; circle(pen, x, y, r * .5 * (1 - part)); pen.fill();
    pen.globalAlpha = 1;
    return;
  }
  const at = p => ({ x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p });
  if (type === 'shell') {
    const { x, y } = at(part), high = Math.sin(part * Math.PI);
    pen.fillStyle = 'rgb(0 0 0 / .25)'; circle(pen, x, y, .12); pen.fill();
    pen.fillStyle = '#231744'; circle(pen, x, y - high * 1.3, .13 + high * .08); pen.fill();
    return;
  }
  const head = at(part), tail = at(Math.max(0, part - (type === 'gun' ? .5 : .25)));
  pen.strokeStyle = type === 'gun' ? (side ? '#ffe0a8' : '#eaf6ff') : '#fff3cf';
  pen.lineWidth = { gun: .06, cannon: .15, rocket: .1 }[type];
  pen.lineCap = 'round';
  pen.beginPath(); pen.moveTo(tail.x, tail.y); pen.lineTo(head.x, head.y); pen.stroke();
  if (type === 'rocket') { pen.fillStyle = '#ff8a3c'; circle(pen, head.x, head.y, .11); pen.fill(); }
}
