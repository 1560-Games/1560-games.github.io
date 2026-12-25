/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  space.js: what the games in space share: the night sky, the rocket and flying bits.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  Space is dark in light mode too, so these colours do not come from the page. A game draws in units: its
  board is 100 wide. Load this file after arcade-screen.js.
*/

const SPACE = { width: 100, height: 140 };
const SKY = '#120c26', STAR = '#cfc4ff', WHITE = '#f5f2fd', GOLD = '#ffcf5c', FIRE = '#ff9a5c';
const PLAYERS = ['#7ff0c4', '#ff9ecb'];        // the first and the second player

function disc(pen, x, y, radius) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
}

/* ---------- The sky ---------- */

// The stars always stand in the same places. seededRandom() is in arcade-game.js.
let stars = null;

function drawSky(pen) {
  stars ??= Array.from({ length: 70 }, (_, i) => ({
    x: seededRandom(1560, i * 3) * SPACE.width, y: seededRandom(1560, i * 3 + 1) * SPACE.height, size: .2 + seededRandom(1560, i * 3 + 2) ** 3 * .5
  }));
  pen.fillStyle = SKY;
  pen.fillRect(0, 0, SPACE.width, SPACE.height);
  pen.fillStyle = STAR;
  for (const { x, y, size } of stars) {
    pen.globalAlpha = .3 + size * .6;
    pen.fillRect(x, y, size * 2, size * 2);
  }
  pen.globalAlpha = 1;
}

/* ---------- The rocket ----------
   It points up when angle is 0. Its middle is at x, y, and it is about 7 long. */

function drawRocket(pen, { x, y, angle = 0, colour, flame = 0, size = 1 }) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.scale(size, size);
  if (flame > 0) {
    pen.fillStyle = FIRE;
    pen.beginPath();
    pen.moveTo(-1.2, 2.6);
    pen.quadraticCurveTo(0, 3 + flame * 6, 1.2, 2.6);
    pen.fill();
  }
  pen.fillStyle = colour;                       // the fins
  pen.beginPath();
  pen.moveTo(-1.4, -.6);
  pen.lineTo(-3.4, 3.2);
  pen.lineTo(0, 2.2);
  pen.lineTo(3.4, 3.2);
  pen.lineTo(1.4, -.6);
  pen.fill();
  pen.fillStyle = WHITE;                        // the body
  pen.beginPath();
  pen.moveTo(0, -4);
  pen.quadraticCurveTo(2.6, -1, 1.5, 2.8);
  pen.lineTo(-1.5, 2.8);
  pen.quadraticCurveTo(-2.6, -1, 0, -4);
  pen.fill();
  pen.fillStyle = colour;                       // the nose
  pen.beginPath();
  pen.moveTo(0, -4);
  pen.quadraticCurveTo(1.1, -2.8, 1.55, -1.9);
  pen.lineTo(-1.55, -1.9);
  pen.quadraticCurveTo(-1.1, -2.8, 0, -4);
  pen.fill();
  pen.fillStyle = SKY;                          // the window
  disc(pen, 0, -.3, .85);
  pen.restore();
}

// The ring around a rocket that cannot be hit for a moment, or that has a shield
function drawShield(pen, x, y, colour, strength = 1) {
  pen.globalAlpha = .75 * strength;
  pen.strokeStyle = colour;
  pen.lineWidth = .5;
  pen.beginPath();
  pen.arc(x, y, 5.6, 0, 2 * Math.PI);
  pen.stroke();
  pen.globalAlpha = 1;
}

// How many rockets are left, at the bottom left of the board
function drawLives(pen, lives) {
  for (let i = 0; i < lives; i++) drawRocket(pen, { x: 4 + i * 5, y: SPACE.height - 4, colour: PLAYERS[0], size: .55 });
}

/* ---------- Flying bits ----------
   Only to look at, they are not part of the rules. */

let bits = [], labels = [];

function burst(x, y, colour, amount = 10, speed = 26) {
  if (isCalm.matches) amount = 0;               // see arcade-screen.js
  for (let i = 0; i < amount; i++) {
    const angle = (i + Math.random()) / amount * 2 * Math.PI, fast = speed * (.4 + Math.random() * .6);
    bits.push({ x, y, right: Math.cos(angle) * fast, down: Math.sin(angle) * fast, colour, age: 0 });
  }
}

// Points that float up from where you earned them
const label = (x, y, text) => labels.push({ x: Math.max(8, Math.min(SPACE.width - 8, x)), y, text, age: 0 });

function clearBits() {
  bits = [];
  labels = [];
}

function drawBits(pen, time) {
  for (const bit of bits) {
    bit.age += time;
    pen.globalAlpha = Math.max(0, 1 - bit.age * 1.8);
    pen.fillStyle = bit.colour;
    disc(pen, bit.x + bit.right * bit.age, bit.y + bit.down * bit.age, .7);
  }
  for (const text of labels) {
    text.age += time;
    pen.globalAlpha = Math.max(0, 1 - text.age);
    writeInSpace(pen, text.text, text.x, text.y - text.age * 8, 4);
  }
  pen.globalAlpha = 1;
  bits = bits.filter(({ age }) => age < .55);
  labels = labels.filter(({ age }) => age < 1);
}

function writeInSpace(pen, text, x, y, size) {
  pen.font = `800 ${size}px ${colours.font}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillStyle = WHITE;
  pen.fillText(text, x, y);
}
