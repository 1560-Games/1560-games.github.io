/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-bits.js: clouds of smoke and flying bits, for when something shoots or breaks. Only to look at.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after arcade-banner.js. In screen.js:

    smokeAt(x, y, { amount, right, down, size, look })   right and down: which way it blows
    bitsAt(x, y, looks, { amount, wide, high, speed })   bits in these colours, from a place that is so wide and high
    drawBits(pen, time)                                  in drawBoard(): moves and draws everything
    clearBits()                                          in onShow()
  Who wants no movement on the screen does not get any.
*/

let flyingBits = [], smokeClouds = [];
const clearBits = () => { flyingBits = []; smokeClouds = []; };
const around = size => (Math.random() - .5) * 2 * size;

function smokeAt(x, y, { amount = 6, right = 0, down = -.5, size = .3, look = '255 255 255' } = {}) {
  if (isCalm.matches) return;
  for (let i = 0; i < amount; i++) smokeClouds.push({ x, y, right: right + around(1), down: down + around(.8), size: size * (.7 + Math.random() * .7), look, age: 0 });
}
function bitsAt(x, y, looks, { amount = 12, wide = .6, high = 1, speed = 3 } = {}) {
  if (isCalm.matches) return;
  for (let i = 0; i < amount; i++) flyingBits.push({ x: x + around(wide / 2), y: y + around(high / 2), right: around(speed), down: -Math.random() * speed * 1.6, look: looks[i % looks.length], age: 0 });
}

function drawBits(pen, time) {
  for (const cloud of smokeClouds) {
    cloud.age += time; cloud.x += cloud.right * time; cloud.y += cloud.down * time;
    disc(pen, `rgb(${cloud.look} / ${Math.max(0, .7 - cloud.age * 1.1)})`, cloud.x, cloud.y, cloud.size * (1 + cloud.age * 2));
  }
  smokeClouds = smokeClouds.filter(({ age }) => age < .6);
  for (const bit of flyingBits) {
    bit.age += time; bit.down += 12 * time; bit.x += bit.right * time; bit.y += bit.down * time;
    pen.globalAlpha = Math.max(0, 1 - bit.age * 1.4);
    pen.fillStyle = bit.look;
    pen.fillRect(bit.x - .07, bit.y - .07, .15, .15);
  }
  pen.globalAlpha = 1;
  flyingBits = flyingBits.filter(({ age }) => age < .7);
}
