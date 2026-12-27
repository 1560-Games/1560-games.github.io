/*
  1560 Games Pinball, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  makers.js: the plans of the tables. One is drawn by hand, all others are put together by the game from building
  blocks: what is at the top, which bumpers, what is on the left, on the right and in the middle, and perhaps a rail.
  table.js explains the building blocks.

  The number of a table decides everything, so the same number is the same table for everyone.
  tests/find-goals.js lets a computer player try every number. After any change here, run it again.
*/

const MOST_TABLES = 999;
const LOOKS = 7;                   // colours, see draw-screen.js

const OWL_TABLE = {
  look: 0,
  parts: [
    { type: 'lanes', count: 3 },
    { type: 'bumpers', radius: 5.4, spots: [[36, 44], [56.6, 44], [46.3, 60]] },
    { type: 'nest', side: 'left' },
    { type: 'orbit', side: 'right' },
    { type: 'centre', y: 84 },
    { type: 'rail', side: 'left' }
  ]
};

// Bumpers as [to the right of the middle, y]. Balls must fit between them, and between them and what is next to them.
// Not close to the middle of the round corners (see CORNERS): those then send a ball back to the bumper again and again.
const BUMPER_SHAPES = [
  [[-10.3, 44], [10.3, 44], [0, 60]],
  [[0, 43], [-10.8, 57], [10.8, 57]],
  [[0, 41], [-13, 51], [13, 51], [0, 61]],
  [[-10, 42], [3, 52], [16, 62]],
  [[10, 42], [-3, 52], [-16, 62]],
  [[-9, 50], [9, 50]],
  [[-8, 43], [8, 43], [-11, 59], [11, 59]],
  [[0, 50]]
];
const SIDES = ['orbit', 'bank', 'targets', 'nest'];

function makePlan(number) {
  let step = 0;
  const chance = () => seededRandom(number * 7919 + 1560, ++step);
  const pick = list => list[Math.floor(chance() * list.length)];
  const flip = chance() < .5 ? 1 : -1;

  // Four lanes ask for a lot of balls at the top, so not on a hard table
  const parts = [{ type: 'lanes', count: pick(levelOfNumber(number) === 'hard' ? [2, 3, 3, 3] : [2, 3, 3, 4]) }];
  const shape = pick(BUMPER_SHAPES), radius = shape.length === 1 ? 8 : shape.length === 4 ? 4.6 : pick([4.8, 5.4]);
  parts.push({ type: 'bumpers', radius, spots: shape.map(([right, y]) => [MIDDLE + flip * right, y]) });
  const left = pick(SIDES), right = pick(SIDES.filter(type => type !== left));
  parts.push({ type: left, side: 'left' }, { type: right, side: 'right' });
  const middle = pick(['centre', 'centre', 'posts', 'open']);
  if (middle === 'centre') parts.push({ type: 'centre', y: 84 });
  if (middle === 'posts') parts.push({ type: 'posts', spots: pick([[[MIDDLE, 82]], [[MIDDLE - 5, 78], [MIDDLE + 5, 78], [MIDDLE, 89]], [[MIDDLE - 6, 84], [MIDDLE + 6, 84]]]) });
  // Without targets in the middle there is always a rail, or there would be too little to do
  if (middle !== 'centre' || chance() < .6) parts.push({ type: 'rail', side: pick(['left', 'right']), ...(chance() < .4 && { crosses: true }) });
  return { look: number % LOOKS, parts };
}

// The table of the day is one of the numbers, so a computer player has tried it as well. The dates are mixed
// first, because dates that follow each other should not give numbers that do.
const numberOfDay = date => 1 + Math.floor(seededRandom(date, 1) * MOST_TABLES);

// The first twenty tables are gentle. After that they differ.
const levelOfNumber = number => (number <= 20 ? 'easy' : number <= 60 ? 'medium' : ['medium', 'hard', 'medium', 'easy', 'hard'][number % 5]);
