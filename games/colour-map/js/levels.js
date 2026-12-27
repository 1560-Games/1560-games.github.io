/*
  Colour the map, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'colourmap';

// The id is width x height, n = number of regions, d = how hard the thinking is: e, n or h. The size does not change that:
//   e: some region always has three different colours around it, so only one colour is left
//   n: also two regions next to each other that share the same two colours, so what is around both cannot have those
//   h: also longer chains: "if this one is yellow, then that one is blue, and then..."
// u also exists, but then you must guess.
const DAILY = { easy: '9x11n14de', medium: '11x14n22dn', hard: '11x14n22dh', expert: '14x18n32dh' };
const DIFFICULTIES = { easy: 'de', medium: 'dn', hard: 'dh' };
const describe = (level, id) => `${t('regionCount', { n: id.match(/n(\d+)/)[1] })}, ${t(ABOUT_LEVEL[level])}`;

const MODES = {
  daily:     { daily: true, levels: DAILY },
  classic:   { about: 'aboutClassic', describe, sizes: { small: '9x11n14', medium: '11x14n22', large: '13x16n30' }, difficulties: DIFFICULTIES,
    formerly: { easy: 'small-easy', medium: 'medium-medium', hard: 'large-medium', expert: 'large-hard' } },
  patchwork: { about: 'aboutPatchwork', describe, variant: true, sizes: { small: '8x10n20', medium: '10x12n30', large: '11x14n40' }, difficulties: DIFFICULTIES,
    formerly: { easy: 'small-easy', medium: 'medium-medium', hard: 'large-medium' } },
  giant:     { about: 'aboutGiantMode', describe, variant: true, sizes: { giant: '19x24n60' }, difficulties: DIFFICULTIES,
    formerly: { giant: 'giant-medium' } }
};

// Yellow, light blue, purple and orange, see logic-colours.js. The player can choose others, see choose-colours.js
const MAP_COLOURS = [1, 7, 5, 4];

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
  options: { signs: { standard: true }, hideMistakes: { env: 'MAP_HIDE_MISTAKES', on: 'y', off: 'n', standard: false } },
  slower: 5,                                         // at the end the colours change places for 1.5 seconds
  finish: showResult => setTimeout(showResult, 2200),
  // Without marks a full map with a mistake looks finished, so we say that it is not
  drawn() {
    if (settings.hideMistakes && canPlay() && !hint && !engine.countNow()) say(t('notRight'), true);
    else if (find('message').textContent === t('notRight')) say('');
  },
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
