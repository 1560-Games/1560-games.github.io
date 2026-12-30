/*
  Beams and balls, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'beamsandballs';

// The id is w = width, h = height, m and M = the smallest and largest number of balls. The balls make the thinking hard and
// not the size: with more of them fewer beams go straight through, and more beams turn at several balls.
const DAILY = { easy: 'w5h5m3M3', medium: 'w7h7m4M4', hard: 'w8h8m5M5', expert: 'w9h10m6M6' };
const partOf = (id, letter) => Number(id.match(letter + '(\\d+)')[1]);
const ballsOf = id => [...new Set([partOf(id, 'm'), partOf(id, 'M')])].join('–');
const describe = (level, id) => `${t('sizeBy', { n: partOf(id, 'w'), m: partOf(id, 'h') })}, ${t('ballCount', { n: ballsOf(id) })}`;

const MODES = {
  daily:   { daily: true, levels: DAILY },
  classic: { about: 'aboutClassic', describe, sizes: { small: 'w5h5', medium: 'w7h7', large: 'w9h10' },
    difficulties: { easy: 'm3M3', medium: 'm4M4', hard: 'm5M5' },
    formerly: { easy: 'small-easy', medium: 'medium-medium', hard: 'medium-hard', expert: 'large-hard' } },
  unknown: { about: 'aboutUnknown', rule: 'aboutUnknown', describe, variant: true, sizes: { small: 'w6h6', medium: 'w8h8', large: 'w9h9' },
    difficulties: { easy: 'm2M4', medium: 'm3M6', hard: 'm3M8' },
    formerly: { easy: 'small-easy', medium: 'medium-medium', hard: 'large-hard' } },
  giant:   { about: 'aboutGiantMode', describe, variant: true, sizes: { giant: 'w11h14' },
    difficulties: { easy: 'm6M6', medium: 'm9M9', hard: 'm12M12' }, formerly: { giant: 'giant-medium' } }
};

const INPUT = { check: true, checkedWrong: 'notYet' };

const LOOK = {
  smallest: 24,
  crop: .4,
  count: 'ballsPlaced',
  countInfo: id => ({ m: ballsOf(id) }),
  line: .05,
  // The moving light, see js/beams.js
  drawn: () => drawBeamLayer(),
  finish: showResult => showBeams(showResult),
  // A ball gets a spot of light, and the button in the corner a tick
  circle(context, x, y, radius, fill) {
    if (fill !== 8 && fill !== 10) return false;
    context.beginPath();
    context.arc(x, y, radius * (fill === 8 ? .85 : 1), 0, 2 * Math.PI);
    context.fillStyle = paper.colours[fill];
    context.fill();
    context.beginPath();
    if (fill === 8) {
      context.arc(x - radius * .28, y - radius * .28, radius * .2, 0, 2 * Math.PI);
      context.fillStyle = '#fff';
      context.fill();
    } else {
      context.moveTo(x - radius * .45, y + radius * .05);
      context.lineTo(x - radius * .1, y + radius * .4);
      context.lineTo(x + radius * .5, y - radius * .35);
      context.lineWidth = radius * .22;
      context.lineCap = context.lineJoin = 'round';
      context.strokeStyle = paper.colours[0];
      context.stroke();
    }
    return true;
  },
  // The beam you tapped lights up. H (hit a ball) becomes a dot, and R (came back) an arrow that turns around.
  text(context, x, y, size, text, colour) {
    if (colour === 4) {
      context.beginPath();
      context.arc(x, y, size * .8, 0, 2 * Math.PI);
      context.fillStyle = paper.colours[11];
      context.fill();
    }
    if (text !== 'H' && text !== 'R') return false;
    context.fillStyle = context.strokeStyle = paper.colours[colour];
    context.beginPath();
    if (text === 'H') {
      context.arc(x, y, size * .32, 0, 2 * Math.PI);
      context.fill();
      return true;
    }
    const part = size * .1;
    context.moveTo(x - 4 * part, y - 3 * part);
    context.lineTo(x + part, y - 3 * part);
    context.arc(x + part, y, 3 * part, -Math.PI / 2, Math.PI / 2);
    context.lineTo(x - 4 * part, y + 3 * part);
    context.moveTo(x - 1.5 * part, y + .5 * part);
    context.lineTo(x - 4 * part, y + 3 * part);
    context.lineTo(x - 1.5 * part, y + 5.5 * part);
    context.lineWidth = size * .14;
    context.lineCap = context.lineJoin = 'round';
    context.stroke();
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--box)',          // the box where the balls are
    'var(--no-ball)',      // squares you marked: no ball here
    'var(--ink)',          // numbers
    'var(--on-accent)',    // the beam you tapped
    'var(--line-strong)',  // the edge of the box
    'var(--line-strong)',  // the same
    'var(--line)',         // thin lines
    'var(--ball)',         // balls
    'var(--wrong)',        // a beam that shows a mistake
    'var(--own)',          // the button in the corner
    'var(--accent)'        // the square of the arrow keys
  ]
};
