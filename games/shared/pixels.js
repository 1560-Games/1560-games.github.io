/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  pixels.js: small tools for drawing on a canvas, for the games with pixel art. Change it only in games/shared/.
  index.html loads it before the game's sprites.js and draw-screen.js. makeSprite() and pixelText() use the game's own
  INKS (a colour for every letter) and DIGITS (5 rows of 3 dots for every digit), see sprites.js there.
*/

// Always the same "random" number for the same place
const speckle = (a, b) => { const mixed = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return mixed - Math.floor(mixed); };

// From rows of letters to a picture that can be copied quickly. A point leaves the dot open.
function makeSprite(rows, inks = INKS) {
  const sheet = document.createElement('canvas');
  sheet.width = Math.max(...rows.map(row => row.length));
  sheet.height = rows.length;
  const ink = sheet.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter === '.') return;
    ink.fillStyle = inks[letter];
    ink.fillRect(x, y, 1, 1);
  }));
  return sheet;
}

// A number in dots with a dark edge, around x and with its top at y
function pixelText(pen, text, x, y, colour) {
  const letters = String(text), left = Math.round(x - letters.length * 2);
  for (const [paint, moves] of [[INKS.K, [[-1, 0], [1, 0], [0, -1], [0, 1]]], [colour, [[0, 0]]]]) {
    pen.fillStyle = paint;
    [...letters].forEach((letter, i) => [...DIGITS[letter]].forEach((dot, at) => {
      if (dot === 'X') for (const [a, b] of moves) pen.fillRect(left + i * 4 + at % 3 + a, Math.round(y) + Math.floor(at / 3) + b, 1, 1);
    }));
  }
}
