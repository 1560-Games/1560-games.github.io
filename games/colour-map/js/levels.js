/*
  Colour the map, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'colourmap';

// the id is width x height, n = number of regions, d = level e, n or h. Level u also exists, but then you must guess.
const LEVELS = { easy: '9x11n14de', medium: '11x14n22dn', hard: '13x16n30dn', expert: '14x18n32dh' };
const describe = (level, id) => `${t('regionCount', { n: id.match(/n(\d+)/)[1] })}, ${t(ABOUT_LEVEL[level])}`;

const MODES = {
  daily:     { daily: true, levels: LEVELS },
  classic:   { about: 'aboutClassic', describe, levels: LEVELS },
  patchwork: { about: 'aboutPatchwork', describe, variant: true, levels: { easy: '8x10n20de', medium: '10x12n30dn', hard: '11x14n40dn' } },
  giant:     { about: 'aboutGiantMode', describe, variant: true, levels: { giant: '19x24n60dn' } }
};

const MAP_COLOURS = [1, 7, 5, 4];                    // yellow, light blue, purple and orange, see logic-colours.js

const INPUT = {
  tools: () => MAP_COLOURS.map(number => ({ name: COLOURS[number].name, picture: colourPicture(number) })),
  startKeys: [76]                                    // the letter L: write something in every region, see text() below
};

const LOOK = {
  smallest: 19,
  enlarged: 30,
  crop: .9,
  outline: .09,
  line: .09,
  options: { signs: { standard: true } },
  // The borders are one pixel, which is thin on a sharp screen
  rect(context, x, y, width, height, colour) {
    if (colour !== 1) return false;
    const square = engine.squareSize(), more = Math.max(1, Math.round(square * .09));
    context.fillStyle = paper.colours[1];
    if (width > square) context.fillRect(x, y, width + more, height + more);
    else context.fillRect(x, y, Math.max(width, more), Math.max(height, more));
    return true;
  },
  // Every region has the number of its colour in it: 0 to 3, or 4 to 7 if it was given. We draw a sign there.
  text(context, x, y, size, text) {
    if (!settings.signs) return true;
    drawSign(context, MAP_COLOURS[text % 4], x, y, size);
    if (text < 4) return true;
    context.beginPath();                             // a ring around the sign of a region that was given
    context.arc(x, y, size * .38, 0, 2 * Math.PI);
    context.lineWidth = size * .07;
    context.strokeStyle = signColour(COLOURS[MAP_COLOURS[text % 4]]);
    context.stroke();
    return true;
  },
  colours: [
    'var(--land)',         // regions without a colour
    'var(--border)',       // borders
    ...MAP_COLOURS.map(number => COLOURS[number].colour),
    'var(--wrong-spot)',   // two neighbours with the same colour
    '#fff'                 // the exclamation mark in it
  ]
};
