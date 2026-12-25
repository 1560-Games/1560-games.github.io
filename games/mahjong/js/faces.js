/*
  Mahjong, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  faces.js: our own drawings on the tiles. Every tile has a drawing with its own shape, so you never need the colours.
  drawFace() draws in a space of 30 wide and 40 high with the middle at (0, 0), whatever the size of the tile.
*/

const INK = { blue: 6, red: 7, green: 8, black: 9, yellow: 10 };     // numbers in LOOK.colours

// Where the dots or sticks stand, for 1 to 9
const SPOTS = [
  [[0, 0]],
  [[0, -9], [0, 9]],
  [[-8, -11], [0, 0], [8, 11]],
  [[-6.5, -9], [6.5, -9], [-6.5, 9], [6.5, 9]],
  [[-8, -11], [8, -11], [0, 0], [-8, 11], [8, 11]],
  [[-6.5, -12], [6.5, -12], [-6.5, 0], [6.5, 0], [-6.5, 12], [6.5, 12]],
  [[-8.5, -14], [0, -11], [8.5, -8], [-6.5, 3], [6.5, 3], [-6.5, 13], [6.5, 13]],
  [[-6.5, -14], [6.5, -14], [-6.5, -4.7], [6.5, -4.7], [-6.5, 4.7], [6.5, 4.7], [-6.5, 14], [6.5, 14]],
  [[-9, -12], [0, -12], [9, -12], [-9, 0], [0, 0], [9, 0], [-9, 12], [0, 12], [9, 12]]
];

function drawFace(context, face, x, y, size) {
  context.save();
  context.translate(x, y);
  context.scale(size / 34, size / 34);
  context.lineCap = context.lineJoin = 'round';
  const ink = name => paper.colours[INK[name]];
  const disc = (dx, dy, radius, name) => { context.fillStyle = ink(name); context.beginPath(); context.arc(dx, dy, radius, 0, 2 * Math.PI); context.fill(); };
  const line = (name, width, ...points) => {
    context.strokeStyle = ink(name);
    context.lineWidth = width;
    context.beginPath();
    for (const point of points) context.lineTo(...point);
    context.stroke();
  };
  // The same drawing a few times around the middle, such as the petals of a flower
  const around = (count, draw) => { for (let i = 0; i < count; i++) { context.save(); context.rotate(i * 2 * Math.PI / count); draw(i); context.restore(); } };
  const number = face % 9;

  if (face < 9) drawDots(disc, ink, context, number);
  else if (face < 18) drawSticks(line, number);
  else if (face < 27) {                                      // a number above three waves
    context.fillStyle = ink('black');
    context.font = `800 26px ${paper.font}`;
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.fillText(number + 1, 0, 6);
    line('red', 2.6, [-9, 14], [-4.5, 11], [0, 14], [4.5, 11], [9, 14]);
  } else if (face < 31) {                                    // arrows: up, right, down and left
    context.rotate((face - 27) * Math.PI / 2);
    line('blue', 4.4, [0, 11], [0, -11]);
    line('blue', 4.4, [-8, -3], [0, -11], [8, -3]);
  } else if (face === 31) {                                  // signs: a red diamond, a green triangle and a blue frame
    context.fillStyle = ink('red');
    context.beginPath();
    for (const point of [[0, -14], [10, 0], [0, 14], [-10, 0]]) context.lineTo(...point);
    context.fill();
  } else if (face === 32) {
    context.fillStyle = ink('green');
    context.beginPath();
    for (const point of [[0, -13], [11, 10], [-11, 10]]) context.lineTo(...point);
    context.fill();
  } else if (face === 33) {
    context.strokeStyle = ink('blue');
    context.lineWidth = 3;
    context.strokeRect(-9.5, -14, 19, 28);
  } else if (face < SEASONS) {                               // flowers with four, five, six or eight petals
    const count = [4, 5, 6, 8][face - FLOWERS], name = ['red', 'blue', 'yellow', 'red'][face - FLOWERS];
    around(count, () => { context.fillStyle = ink(name); context.beginPath(); context.ellipse(0, -8, 26 / count + 1, 6, 0, 0, 2 * Math.PI); context.fill(); });
    disc(0, 0, 3.6, name === 'yellow' ? 'red' : 'yellow');
  } else drawSeason(context, face - SEASONS, { ink, disc, line, around });
  context.restore();
}

function drawDots(disc, ink, context, number) {
  const names = [['red'], ['green', 'blue'], ['blue', 'red', 'green'], ['blue', 'green', 'green', 'blue'], ['blue', 'green', 'red', 'green', 'blue'],
    ['green', 'green', 'red', 'red', 'red', 'red'], ['green', 'green', 'green', 'red', 'red', 'red', 'red'], Array(8).fill('blue'),
    ['green', 'green', 'green', 'red', 'red', 'red', 'blue', 'blue', 'blue']][number];
  const radius = [12, 7.2, 5.6, 5.6, 5.2, 5.2, 4.3, 4.3, 4.2][number];
  SPOTS[number].forEach(([x, y], i) => {
    disc(x, y, radius, names[i]);
    context.fillStyle = paper.colours[TILE];                 // a ring in the colour of the tile
    context.beginPath();
    context.arc(x, y, radius * .55, 0, 2 * Math.PI);
    context.fill();
    disc(x, y, radius * .28, names[i]);
  });
}

function drawSticks(line, number) {
  const half = number === 0 ? 12 : [0, 7, 4.6, 6, 4.6, 4, 3.4, 3, 4][number], width = number === 0 ? 6 : 4;
  SPOTS[number].forEach(([x, y], i) => {
    const name = (number === 4 && i === 2) || (number === 6 && i < 3) || (number === 8 && i % 3 === 1) ? 'red' : 'green';
    line(name, width, [x, y - half + 1], [x, y - 1.4]);      // two pieces with a joint in between, like bamboo
    line(name, width, [x, y + 1.4], [x, y + half - 1]);
    line(name, 1.6, [x - width * .75, y], [x + width * .75, y]);
  });
}

// Spring: a sprout. Summer: the sun. Autumn: a leaf. Winter: a snowflake.
function drawSeason(context, season, { ink, disc, line, around }) {
  if (season === 0) {
    line('green', 2.6, [0, 14], [0, -2]);
    context.fillStyle = ink('green');
    for (const side of [-1, 1]) { context.beginPath(); context.ellipse(side * 6, -6, 7.5, 4, side * -.6, 0, 2 * Math.PI); context.fill(); }
  } else if (season === 1) {
    disc(0, 0, 6.5, 'yellow');
    around(8, () => line('yellow', 2.6, [0, -10], [0, -13.5]));
  } else if (season === 2) {
    context.fillStyle = ink('red');
    context.beginPath();
    context.moveTo(0, -14);
    context.quadraticCurveTo(13, -2, 0, 9);
    context.quadraticCurveTo(-13, -2, 0, -14);
    context.fill();
    line('red', 2.4, [0, 6], [0, 14]);
  } else {
    around(6, () => { line('blue', 2.2, [0, 0], [0, -13]); line('blue', 2, [-3.6, -11.5], [0, -8], [3.6, -11.5]); });
  }
}
