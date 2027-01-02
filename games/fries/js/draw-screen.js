/*
  1560 Games Fries to Rockets, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the town at the top of the screen: the shops you have, the owl with its mirror, and the rocket.
  The board is 110 wide. Its height follows from the room there is; the ground is at the bottom.
*/

const WIDE = 110, PAD = 99;          // where the middle of the rocket stands

/* ---------- Pictures on the canvas ----------
   A canvas cannot draw SVG by itself. So every drawing becomes an image, once. */

const images = {};
function imageOf(name, width, height, drawing) {
  if (!images[name]) {
    images[name] = new Image();
    images[name].src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width * 4}" height="${height * 4}" viewBox="0 0 ${width} ${height}">${drawing}</svg>`);
  }
  return images[name];
}
function drawImage(pen, image, x, y, width, height) {
  if (image.complete && image.naturalWidth) pen.drawImage(image, x, y, width, height);
}
const shopImage = id => (images[id] ?? imageOf(id, 48, 48, shopPicture(id)));
const partImage = part => (images[part] ?? imageOf(part, 48, 96, `<g ${ROCKET_LINE}>${ROCKET_PICTURES[part]}</g>`));
const owlImage = () => (images.owl ?? imageOf('owl', 256, 256, `<g color="#fff" transform="translate(-12 -4)">${owl()}</g>`));

/* ---------- The colours of a world ---------- */

// The Earth has a violet evening. Other worlds get their colours from their own dice.
let sky = null;
function skyOf(world) {
  if (sky?.seed === world.seed) return sky;
  const dice = n => seededRandom(world.seed, 300 + n), hue = world.number === 1 ? 262 : Math.floor(dice(0) * 360);
  sky = {
    seed: world.seed,
    top: `hsl(${hue} 55% 16%)`, low: `hsl(${hue + 30} 50% 42%)`,
    ground: `hsl(${world.number === 1 ? 140 : hue + 150} 32% 40%)`, edge: `hsl(${world.number === 1 ? 140 : hue + 150} 36% 54%)`,
    moons: [0, 1].map(n => ({ x: 12 + dice(n * 3 + 1) * 70, y: .12 + dice(n * 3 + 2) * .3, size: 2 + dice(n * 3 + 3) * 4, hue: hue + 60 + n * 90 })),
    stars: Array.from({ length: 26 }, (_, n) => [dice(20 + n * 2) * WIDE, dice(21 + n * 2)])
  };
  return sky;
}

/* ---------- The town ---------- */

let clock = 0;                       // seconds, for small movements
let flight = null;                   // the rocket is leaving: for how many seconds already
let coins = [];                      // amounts of money that float up: { x, age, text }
const floatMoney = (i, text) => { if (!isCalm.matches && coins.length < 12) coins.push({ x: placeOf(game.world, i), age: 0, text }); };

const placeOf = (world, i) => 6 + (i + .5) * (PAD - 15) / world.size;

function drawBoard(pen, time) {
  const { world } = game, { height } = boardSize(), { top, low, ground, edge, moons, stars } = skyOf(world), floor = height - 5;
  clock += time;
  const back = pen.createLinearGradient(0, 0, 0, floor);
  back.addColorStop(0, top);
  back.addColorStop(1, low);
  pen.fillStyle = back;
  pen.fillRect(0, 0, WIDE, height);
  pen.fillStyle = '#ffffffb0';
  for (const [x, y] of stars) pen.fillRect(x, y * floor * .8, .5, .5);
  for (const { x, y, size, hue } of moons) {
    pen.fillStyle = `hsl(${hue} 45% 74%)`;
    circle(pen, x, 3 + y * floor, size);
  }
  pen.fillStyle = edge;
  pen.fillRect(0, floor - .8, WIDE, 6);
  pen.fillStyle = ground;
  pen.fillRect(0, floor, WIDE, 6);

  const room = (PAD - 15) / world.size;
  world.shops.forEach((shop, i) => {
    if (!shop.count) return;
    // A shop grows a little at every milestone
    const size = Math.min(room * 1.2, room * (.85 + milestonesAt(shop.count) * .05)), x = placeOf(world, i);
    const isBusy = shop.helper || shop.runs, hop = isBusy && !isCalm.matches ? Math.abs(Math.sin(clock * 5 + i)) * .35 : 0;
    if (world.mirror === i) drawLight(pen, x, floor, size);
    drawImage(pen, shopImage(SHOPS[i].id), x - size / 2, floor - size * .96 - hop, size, size);
    if (world.mirror === i) drawImage(pen, owlImage(), x - 3.4, floor - size - 8.4 - hop, 9, 9);
  });
  drawRocket(pen, world, floor, time);

  pen.font = `800 4.200px ${colours.font}`;
  pen.textAlign = 'center';
  pen.fillStyle = '#fff';
  for (const coin of coins) {
    coin.age += time;
    pen.globalAlpha = Math.min(1, (1 - coin.age) * 2.5);
    if (coin.age < 1) pen.fillText(coin.text, coin.x, floor - 12 - coin.age * 9);
  }
  pen.globalAlpha = 1;
  coins = coins.filter(({ age }) => age < 1);
  drawBanner(pen, time, WIDE, height, .4);
}

function circle(pen, x, y, size) {
  pen.beginPath();
  pen.arc(x, y, size, 0, Math.PI * 2);
  pen.fill();
}

// The light of the mirror
function drawLight(pen, x, floor, size) {
  pen.fillStyle = 'rgb(255 236 150 / .34)';
  pen.beginPath();
  pen.moveTo(x + 2, floor - size - 5);
  pen.lineTo(x - size * .72, floor);
  pen.lineTo(x + size * .72, floor);
  pen.fill();
}

// Parts that are not there yet are only a faint shape, so you see what it will become
function drawRocket(pen, world, floor, time) {
  const high = Math.min(34, floor - 3), wide = high / 2;
  let up = 0;
  if (flight !== null) { flight += time; up = Math.max(0, flight - .25) ** 2 * 45; }
  pen.fillStyle = '#2b1d4a';
  pen.fillRect(PAD - wide * .5, floor - 1, wide, 1.600);
  if (up) {
    pen.fillStyle = '#ffc93c';
    pen.beginPath();
    pen.moveTo(PAD - wide * .2, floor - 3 - up);
    pen.lineTo(PAD, floor + 5 + Math.sin(clock * 40) * 2 - up);
    pen.lineTo(PAD + wide * .2, floor - 3 - up);
    pen.fill();
  }
  PARTS.forEach((part, n) => {
    pen.globalAlpha = n < world.parts ? 1 : .16;
    drawImage(pen, partImage(part), PAD - wide / 2, floor - .8 - high * .97 - up, wide, high);
  });
  pen.globalAlpha = 1;
}
