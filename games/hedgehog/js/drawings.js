/*
  1560 Games Hedgehog Walk, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  drawings.js: how everything looks: the hedgehog, the plants, the traffic and the boats.
  One square is 1 by 1. Every drawing gets the place of its middle, or for long things the left end.
  These colours have a meaning (grass, water), so they stay the same in every theme. Only at night, in dark
  mode, they are a bit darker.
*/

const COLOURS = {
  light: { grass: '#8fcf7c', grass2: '#84c571', road: '#6b6580', line: '#cfc9de', path: '#c4685a', gravel: '#b3a893', water: '#5fb4e0', wave: '#8dcbec', hedge: '#3f8a4b', hedge2: '#58a862' },
  dark: { grass: '#3f7a4c', grass2: '#397146', road: '#3b364d', line: '#8f88a6', path: '#7f4038', gravel: '#6a6254', water: '#24638d', wave: '#3b7da8', hedge: '#24573a', hedge2: '#317048' }
};
const CARS = ['#e0436b', '#f2b52b', '#7a4fe0', '#f4f1fb', '#2f8fd0'];

/* ---------- Shapes ---------- */

function box(pen, colour, x, y, width, height, round = 0) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.roundRect(x, y, width, height, round);
  pen.fill();
}
function dot(pen, colour, x, y, radius) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
}
function line(pen, colour, width, ...points) {
  pen.strokeStyle = colour;
  pen.lineWidth = width;
  pen.beginPath();
  points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.stroke();
}

/* ---------- The ground ---------- */

// y is the top of the row, `number` its place in the landscape, `next` the kind of the row above it
function drawGround(pen, row, number, y, next, look) {
  const all = colour => box(pen, colour, 0, y, WIDTH, 1.02);
  if (row.kind === 'grass') {
    all(number % 2 ? look.grass : look.grass2);
    for (let i = 0; i < 3; i++) {                    // a few blades of grass
      const x = seededRandom(number, i) * WIDTH, down = y + .2 + seededRandom(number, i + 9) * .6;
      line(pen, look.hedge2, .05, [x - .08, down - .12], [x, down], [x + .08, down - .14]);
    }
  } else if (row.kind === 'road') {
    all(look.road);
    if (next === 'road') for (let x = .25; x < WIDTH; x += 1.5) box(pen, look.line, x, y - .03, .7, .06);
  } else if (row.kind === 'path') {
    all(look.path);
    box(pen, look.line, 0, y + .04, WIDTH, .04);
    box(pen, look.line, 0, y + .92, WIDTH, .04);
  } else if (row.kind === 'rail') {
    all(look.gravel);
    for (let x = .1; x < WIDTH; x += .5) box(pen, '#6f5a48', x, y + .12, .2, .76);
    box(pen, '#c9c5d6', 0, y + .24, WIDTH, .08);
    box(pen, '#c9c5d6', 0, y + .68, WIDTH, .08);
  } else {
    all(look.water);
    pen.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const x = seededRandom(number, i) * WIDTH, down = y + .2 + i * .2;
      line(pen, look.wave, .05, [x, down], [x + .45, down]);
    }
  }
}

function drawPlant(pen, x, y, look, kind) {
  dot(pen, 'rgb(12 6 32 / .18)', x + .05, y + .1, .4);
  if (kind) {                                        // a bush
    for (const [right, down, radius] of [[-.16, .08, .25], [.17, .08, .25], [0, -.12, .27]]) dot(pen, look.hedge, x + right, y + down, radius);
    for (const [right, down] of [[-.2, 0], [.1, -.18], [.2, .1]]) dot(pen, '#e0436b', x + right, y + down, .055);
  } else {                                           // a small tree, seen from above
    dot(pen, look.hedge, x, y, .4);
    dot(pen, look.hedge2, x - .07, y - .08, .27);
  }
}

function drawBeetle(pen, x, y) {
  line(pen, '#231744', .05, [x - .22, y - .1], [x + .22, y + .1]);
  line(pen, '#231744', .05, [x - .22, y + .1], [x + .22, y - .1]);
  dot(pen, '#231744', x, y - .15, .1);
  dot(pen, '#e0436b', x, y, .16);
  line(pen, '#231744', .04, [x, y - .15], [x, y + .15]);
  for (const side of [-.08, .08]) dot(pen, '#231744', x + side, y + .01, .035);
}

// The row of nests: a hedge with openings. In a nest that is taken, a hedgehog sleeps.
function drawNests(pen, y, nests, look) {
  box(pen, look.grass, 0, y, WIDTH, 1.02);
  let left = -.2;
  for (const column of [...NESTS, WIDTH + .6]) {
    const right = column - .02;                      // the opening is a little wider than one square
    box(pen, look.hedge, left, y + .02, right - left, .9, .3);
    for (let x = left + .3; x < right - .15; x += .36) dot(pen, look.hedge2, x, y + .34, .17);
    left = column + 1.02;
  }
  NESTS.forEach((column, i) => {
    dot(pen, '#a8763e', column + .5, y + .52, .44);
    dot(pen, '#d9a262', column + .5, y + .5, .33);
    if (nests[i]) drawBall(pen, column + .5, y + .48, .3, 0);
  });
}

/* ---------- The hedgehog ---------- */

// Seen from above and a bit from behind. angle: 0 looks up. stretch: 1 on the ground, more while hopping.
function drawHedgehog(pen, x, y, angle, stretch = 1) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.scale(1 / Math.sqrt(stretch), stretch);
  for (const [right, down] of [[-.23, -.14], [.23, -.14], [-.23, .2], [.23, .2]]) dot(pen, '#e8c39a', right, down, .08);   // feet
  pen.fillStyle = '#f3d6b3';                         // the face, with a pointed nose
  pen.beginPath();
  pen.moveTo(-.21, -.14);
  pen.quadraticCurveTo(-.15, -.35, 0, -.46);
  pen.quadraticCurveTo(.15, -.35, .21, -.14);
  pen.fill();
  spines(pen, 0, .06, .34, 13, 0);
  for (const side of [-.17, .17]) dot(pen, '#e8c39a', side, -.2, .07);     // ears
  for (const side of [-.085, .085]) dot(pen, '#231744', side, -.29, .035); // eyes
  dot(pen, '#231744', 0, -.45, .05);
  pen.restore();
}

// Rolled up, for bumps and for sleeping
function drawBall(pen, x, y, radius, angle) {
  spines(pen, x, y, radius, 15, angle);
  dot(pen, '#f3d6b3', x + Math.cos(angle) * radius * .5, y + Math.sin(angle) * radius * .5, radius * .26);
}

function spines(pen, x, y, radius, points, angle) {
  pen.fillStyle = '#7a5236';
  pen.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const turn = angle + i / points * Math.PI, far = radius * (i % 2 ? .84 : 1.08);
    pen.lineTo(x + Math.cos(turn) * far, y + Math.sin(turn) * far);
  }
  pen.fill();
  pen.fillStyle = '#9c6d49';
  pen.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const turn = angle + .2 + i / points * Math.PI, far = radius * (i % 2 ? .5 : .72);
    pen.lineTo(x + Math.cos(turn) * far, y + Math.sin(turn) * far);
  }
  pen.fill();
}

/* ---------- What drives and floats ----------
   Drawn as if everything goes to the right, and then mirrored if it goes to the left. */

function drawThing(pen, { x, length, look }, y, way, colour) {
  pen.save();
  pen.translate(x + (way === 1 ? 0 : length), y);
  pen.scale(way, 1);
  THINGS[look](pen, length, colour);
  pen.restore();
}

const wheels = (pen, ...places) => { for (const x of places) { box(pen, '#231744', x, .1, .28, .8, .06); } };

const THINGS = {
  car(pen, length, colour) {
    wheels(pen, .22, length - .52);
    box(pen, colour, .05, .16, length - .1, .68, .2);
    box(pen, '#2f2352', .36, .23, .8, .54, .14);
    box(pen, colour, .5, .23, .42, .54, .08);
    for (const down of [.2, .66]) box(pen, '#fff3b0', length - .14, down, .09, .14, .04);
  },
  van(pen, length, colour) {
    wheels(pen, .25, length - .6);
    box(pen, colour, .05, .12, length - .1, .76, .14);
    box(pen, '#2f2352', length - .55, .19, .25, .62, .08);
    for (const down of [.3, .5, .7]) box(pen, 'rgb(12 6 32 / .16)', .2, down - .02, length - .95, .04);
    for (const down of [.17, .7]) box(pen, '#fff3b0', length - .13, down, .08, .13, .04);
  },
  bus(pen, length, colour) {
    wheels(pen, .35, length - .75);
    box(pen, colour, .05, .1, length - .1, .8, .14);
    box(pen, '#2f2352', length - .4, .17, .2, .66, .06);
    box(pen, 'rgb(255 255 255 / .55)', .3, .3, length - 1, .4, .08);
    for (let x = .55; x < length - .8; x += .5) box(pen, 'rgb(12 6 32 / .22)', x, .3, .06, .4);
    for (const down of [.15, .72]) box(pen, '#fff3b0', length - .13, down, .08, .13, .04);
  },
  bicycle(pen, length, colour) {
    pen.lineCap = 'round';
    line(pen, '#231744', .09, [.04, .5], [.34, .5]);
    line(pen, '#231744', .09, [.66, .5], [.96, .5]);
    line(pen, colour, .08, [.3, .5], [.72, .5]);
    line(pen, '#231744', .06, [.7, .28], [.7, .72]);        // handlebars
    line(pen, colour, .13, [.45, .4], [.67, .3]);           // arms
    line(pen, colour, .13, [.45, .6], [.67, .7]);
    dot(pen, colour, .42, .5, .19);
    dot(pen, '#f4f1fb', .5, .5, .13);                       // helmet
  },
  train(pen, length) {
    const wagon = length / 3;
    for (let i = 0; i < 3; i++) {
      const x = i * wagon, isFront = i === 2;
      box(pen, '#231744', x + .1, .45, wagon, .1);
      box(pen, isFront ? '#f2b52b' : '#d8d3e6', x + .06, .06, wagon - .12, .88, isFront ? [.12, .4, .4, .12] : .12);
      box(pen, '#4b2f9a', x + .06, .32, wagon - (isFront ? .5 : .12), .36);
      if (isFront) box(pen, '#2f2352', x + wagon - .62, .2, .26, .6, .1);
    }
  },
  trunk(pen, length) {
    box(pen, '#8a5a33', .04, .14, length - .08, .72, .34);
    pen.lineCap = 'round';
    line(pen, '#a8763e', .07, [.4, .34], [length - .7, .34]);
    line(pen, '#6d4526', .06, [.7, .62], [length - 1.1, .62]);
    dot(pen, '#d9a262', length - .36, .5, .28);
    dot(pen, '#a8763e', length - .36, .5, .14);
  },
  raft(pen, length) {
    for (let i = 0; i < 4; i++) box(pen, i % 2 ? '#c98f4e' : '#d9a262', .05, .1 + i * .2, length - .1, .19, .08);
    for (const x of [.4, length - .5]) box(pen, '#7a5236', x, .08, .1, .84, .04);
  },
  barge(pen, length) {
    box(pen, '#2b4a6b', .04, .08, length - .08, .84, [.2, .42, .42, .2]);
    box(pen, '#c98f4e', .9, .2, length - 1.7, .6, .08);
    for (let x = 1.35; x < length - .9; x += .5) box(pen, '#a8763e', x, .2, .06, .6);
    box(pen, '#f4f1fb', .2, .24, .55, .52, .08);            // the skipper's cabin
    box(pen, '#e0436b', .3, .34, .35, .32, .06);
  }
};
