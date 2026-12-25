/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  logic-colours.js: ten colours for logic puzzles where you choose colours, such as Flood and Colour code.
  Every colour also has its own sign, so you can play without seeing the difference between red and green.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games. Load it before levels.js. The words are in logic-colour-texts.js.

  The colours are the same in every theme of the app, in light and in dark.
*/

// name: the key of its word. sign: a drawing around the middle, from -10 to 10. dark: is the sign dark?
const COLOURS = [
  { name: 'red', colour: '#d42f45', sign: 'M0 8C-9 2-8-7-3.5-7-1.5-7 0-5.5 0-4 0-5.5 1.5-7 3.5-7 8-7 9 2 0 8z' },
  { name: 'yellow', colour: '#f5c72c', dark: true, sign: 'M0-9L2.6-3 9-2.5 4.2 1.8 5.7 8 0 4.7-5.7 8-4.2 1.8-9-2.5-2.6-3z' },
  { name: 'green', colour: '#1f8a4c', sign: 'M0-8L8 7H-8z' },
  { name: 'blue', colour: '#2b62d9', sign: 'M-6.5-6.5h13v13h-13z' },
  { name: 'orange', colour: '#f58220', dark: true, sign: 'M-2.5-8h5v5.5H8v5H2.5V8h-5V2.5H-8v-5h5.5z' },
  { name: 'purple', colour: '#7f3cc4', sign: 'M0-9L7 0 0 9-7 0z' },
  { name: 'brown', colour: '#7a4a2b', sign: 'M-8-6.5H8v4H-8zM-8 2.5H8v4H-8z' },
  { name: 'lightBlue', colour: '#7fd3f7', dark: true, sign: 'M0-7.5A7.5 7.5 0 1 0 0 7.5 7.5 7.5 0 1 0 0-7.5zM0-3.5A3.5 3.5 0 1 1 0 3.5 3.5 3.5 0 1 1 0-3.5z' },
  { name: 'pink', colour: '#f9a3cf', dark: true, sign: 'M3-8A8 8 0 1 0 8 4 6.5 6.5 0 0 1 3-8z' },
  { name: 'grey', colour: '#c4c9d1', dark: true, sign: 'M-4-8L0-4 4-8 8-4 4 0 8 4 4 8 0 4-4 8-8 4-4 0-8-4z' }
];
const signColour = ({ dark }) => (dark ? '#231744' : '#fff');

// Draws the sign of a colour on the board. `size` is the width of the square or peg.
function drawSign(context, number, x, y, size) {
  const colour = COLOURS[number];
  colour.path ??= new Path2D(colour.sign);          // made once, and only when there is a screen
  context.save();
  context.translate(x, y);
  context.scale(size / 40, size / 40);
  context.fillStyle = signColour(colour);
  context.globalAlpha = .75;
  context.fill(colour.path, 'evenodd');
  context.restore();
}

// The same as a picture for a button
const colourPicture = number => `<svg class="sign" viewBox="-20 -20 40 40" aria-hidden="true">
  <rect x="-20" y="-20" width="40" height="40" rx="9" style="fill: ${COLOURS[number].colour}; stroke: none"/>
  <path d="${COLOURS[number].sign}" fill-rule="evenodd" style="fill: ${signColour(COLOURS[number])}; stroke: none; opacity: .75"/></svg>`;
