/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-banner.js: large words over the board for a moment, such as "Player 2", and drawing a round dot.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  Load it after arcade-screen.js. In screen.js:
    showBanner(big, small)                     shows the words. small may be left out.
    drawBanner(pen, time, width, height)       at the end of drawBoard()
    hideBanner()                               in onShow()
*/

const BANNER_SECONDS = 1.7;
let banner = null;                 // { big, small, age }

const showBanner = (big, small = '') => { banner = { big, small, age: 0 }; };
const hideBanner = () => { banner = null; };

function disc(pen, look, x, y, radius) {
  pen.fillStyle = look;
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
}

// place: how high on the board, 0 is the top and 1 the bottom
function drawBanner(pen, time, width, height, place = .5) {
  if (!banner) return;
  banner.age += time;
  if (banner.age > BANNER_SECONDS) { banner = null; return; }
  // From here on we draw as if the board is 10 wide, so the words have the same size in every game
  const scale = width / 10, middle = height / scale * place, high = banner.small ? 2.3 : 1.6;
  pen.save();
  pen.scale(scale, scale);
  pen.globalAlpha = Math.min(1, banner.age * 6 + .2, (BANNER_SECONDS - banner.age) * 4);
  pen.fillStyle = 'rgb(36 26 54 / .88)';
  pen.beginPath();
  pen.roundRect(.6, middle - high / 2, 8.8, high, .4);
  pen.fill();
  pen.fillStyle = '#ffffff';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  writeFitting(pen, banner.big, 5, middle - (banner.small ? .42 : 0), 800, .95, 8);
  if (banner.small) writeFitting(pen, banner.small, 5, middle + .55, 600, .52, 8);
  pen.restore();
}

// Makes the letters smaller if the words are wider than `room`
function writeFitting(pen, text, x, y, weight, size, room) {
  pen.font = `${weight} ${size}px ${colours.font}`;
  const wide = pen.measureText(text).width;
  if (wide > room) pen.font = `${weight} ${size * room / wide}px ${colours.font}`;
  pen.fillText(text, x, y);
}
