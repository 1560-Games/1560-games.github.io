/*
  Test Tubes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  generator.js: the rules of pouring, the solver and the maker of puzzles.

  A tube is a list of colours, from the bottom to the top: [3, 3, 0] has two layers of
  colour 3 with one layer of colour 0 above them. A puzzle is a list of tubes.

  Careful: changing this file also changes the Daily puzzles.
*/

// Two things are the same on every level, unless a level says otherwise:
const HEIGHT = 4;          // how many layers fit in a tube. Most functions get it as `height`
const EMPTY_TUBES = 2;     // how many tubes are empty at the start. A level calls it `spare`

// How hard a level is depends on two things:
//   colours: how many colours there are
//   luck:    how often someone who pours without a plan solves it, at least and at most
//            (0.25 is 25 out of 100 times). See measureLuck().
//   about:   the key of its description in texts.js
const LEVELS = {
  easy:   { colours: 5, about: 'aboutEasy', luck: [.8, 1] },
  medium: { colours: 7, about: 'aboutMedium', luck: [.35, .65] },
  hard:   { colours: 9, about: 'aboutHard', luck: [.05, .2] },
  expert: { colours: 12, about: 'aboutExpert', luck: [0, .01] }
};
// In Mystery you cannot see everything, so the same number of colours is harder there
const MYSTERY_LEVELS = {
  easy:   { colours: 4, about: 'aboutEasy', luck: [.8, 1] },
  medium: { colours: 6, about: 'aboutMedium', luck: [.5, .8] },
  hard:   { colours: 8, about: 'aboutHard', luck: [.15, .4] }
};
// Tall tubes hold more layers. Every colour then has just as many layers as fit in a tube.
const TALL_LEVELS = {
  easy:   { colours: 4, height: 5, about: 'aboutEasy', luck: [.8, 1] },
  medium: { colours: 6, height: 5, about: 'aboutMedium', luck: [.35, .65] },
  hard:   { colours: 8, height: 6, about: 'aboutHard', luck: [.05, .2] },
  expert: { colours: 9, height: 6, about: 'aboutExpert', luck: [0, .01] }
};
// With one spare tube most deals cannot be solved, and more colours would take too long to make
const SPARE_LEVELS = {
  easy:   { colours: 3, spare: 1, about: 'aboutEasy', luck: [.6, 1] },
  medium: { colours: 4, spare: 1, about: 'aboutMedium', luck: [.2, .5] },
  hard:   { colours: 5, spare: 1, about: 'aboutHard', luck: [.03, .15] },
  expert: { colours: 6, spare: 1, about: 'aboutExpert', luck: [0, .01] }
};

/* ---------- The rules of pouring ---------- */

// How many layers at the top have the same colour? These always move together.
function topRun(tube) {
  let run = 0;
  while (run < tube.length && tube.at(-1 - run) === tube.at(-1)) run++;
  return run;
}

const isUniform = tube => topRun(tube) === tube.length;               // one colour, or empty
const isComplete = (tube, height) => tube.length === height && isUniform(tube);
const isSorted = (tubes, height) => tubes.every(tube => !tube.length || isComplete(tube, height));

// How many layers go from one tube to the other? 0 means that you cannot pour.
function pourAmount(from, to, height) {
  if (from === to || !from.length || isComplete(from, height)) return 0;
  if (to.length && to.at(-1) !== from.at(-1)) return 0;
  return Math.min(topRun(from), height - to.length);
}

// All pours that change something, as [from, to]. Moving one colour to an empty
// tube changes nothing, and one empty tube is as good as another.
function usefulPours(tubes, height) {
  const pours = [], firstEmpty = tubes.findIndex(tube => !tube.length);
  tubes.forEach((from, i) => {
    tubes.forEach((to, j) => {
      if (!pourAmount(from, to, height)) return;
      if (!to.length && (j !== firstEmpty || isUniform(from))) return;
      pours.push([i, j]);
    });
  });
  return pours;
}

// The tubes after a pour. The old list stays as it was.
function afterPour(tubes, [from, to], height) {
  const amount = pourAmount(tubes[from], tubes[to], height), next = tubes.slice();
  next[from] = tubes[from].slice(0, tubes[from].length - amount);
  next[to] = tubes[to].concat(tubes[from].slice(tubes[from].length - amount));
  return next;
}

/* ---------- The solver ----------
   It looks at the most promising situation first. Promising means: few pours so far, and few
   blocks of colour left. Every pour joins at most two blocks, so blocks minus colours is the
   least number of pours that is still needed. (This way of searching is called A*.) */

function poursNeeded(tubes) {
  const colours = new Set();
  let blocks = 0;
  for (const tube of tubes) {
    tube.forEach((colour, i) => { if (colour !== tube[i - 1]) blocks++; colours.add(colour); });
  }
  return blocks - colours.size;
}

// The order of the tubes makes no difference, so sort them before comparing two situations
const nameOf = tubes => tubes.map(tube => tube.join()).sort().join('|');

// Returns a list of pours [from, to] that sorts everything, or null if it finds none.
// It is not always the shortest list. It gives up after `limit` situations.
function solve(tubes, height, limit = 60000) {
  const queues = [];                             // queues[3] holds the situations with score 3
  const add = situation => {
    const score = situation.count + 3 * poursNeeded(situation.tubes);
    (queues[score] ??= []).push(situation);
  };
  const seen = new Set([nameOf(tubes)]);
  add({ tubes, count: 0 });
  for (let score = 0; score < queues.length; score++) {
    while (queues[score]?.length) {
      const now = queues[score].pop();
      if (isSorted(now.tubes, height)) {
        const pours = [];
        for (let step = now; step.before; step = step.before) pours.unshift(step.pour);
        return pours;
      }
      for (const pour of usefulPours(now.tubes, height)) {
        const next = afterPour(now.tubes, pour, height), name = nameOf(next);
        if (seen.has(name)) continue;
        if (seen.size >= limit) return null;
        seen.add(name);
        add({ tubes: next, count: now.count + 1, before: now, pour });
      }
      score = Math.min(score, queues.findIndex(queue => queue?.length));  // a better one may have come in
      if (score < 0) return null;
    }
  }
  return null;
}

// The least number of pours that sorts everything, or null if that takes too long to find out. solve() is faster but
// may take a detour; this one never overrates what is still needed, so the first solution it meets is a shortest one.
// It is "async" for the same reason as makePuzzle() below.
async function fewestPours(start, height, limit = 400000) {
  const queues = [], fewest = new Map([[nameOf(start), 0]]);   // the least pours to every situation so far
  const add = (tubes, count) => (queues[count + poursNeeded(tubes)] ??= []).push({ tubes, count });
  let lastBreak = Date.now();
  add(start, 0);
  for (let score = 0; score < queues.length; score++) {
    while (queues[score]?.length) {
      const { tubes, count } = queues[score].pop();
      if (fewest.get(nameOf(tubes)) < count) continue;         // found a shorter way to it in the meantime
      if (isSorted(tubes, height)) return count;
      for (const pour of usefulPours(tubes, height)) {
        const next = afterPour(tubes, pour, height), name = nameOf(next);
        if ((fewest.get(name) ?? Infinity) <= count + 1) continue;
        if (fewest.size >= limit) return null;
        fewest.set(name, count + 1);
        add(next, count + 1);
      }
      if (Date.now() - lastBreak > 25) {
        await new Promise(resolve => setTimeout(resolve));
        lastBreak = Date.now();
      }
    }
  }
  return null;
}

/* ---------- Making a puzzle ---------- */

// Dice that always give the same throws for the same starting number (the "seed").
// The Daily puzzle uses the date as seed, so everyone gets the same puzzle without a server.
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32;
  };
}

const pickFrom = (list, random) => list[Math.floor(random() * list.length)];

// Returns a shuffled copy of a list (the "Fisher-Yates" shuffle)
function shuffled(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Fills the tubes, in any order. There are as many layers of every colour as fit in one tube.
function dealTubes(colours, height, spare, random) {
  const layers = shuffled(Array.from({ length: colours * height }, (_, i) => Math.floor(i / height)), random);
  const tubes = Array.from({ length: colours }, (_, i) => layers.slice(i * height, (i + 1) * height));
  return [...tubes, ...Array.from({ length: spare }, () => [])];
}

// Plays the puzzle 100 times without a plan: pour onto the same colour if you can, otherwise
// pour anywhere. Returns how often that works, from 0 (never) to 1 (always).
function measureLuck(start, height, random) {
  const TIMES = 100, MOST_POURS = 150;           // someone without a plan can go round in circles
  let solved = 0;
  for (let time = 0; time < TIMES; time++) {
    let tubes = start;
    for (let count = 0; count < MOST_POURS && !isSorted(tubes, height); count++) {
      const pours = usefulPours(tubes, height);
      if (!pours.length) break;
      const joining = pours.filter(([from, to]) => tubes[to].length && topRun(tubes[from]) + tubes[to].length <= height);
      tubes = afterPour(tubes, pickFrom(joining.length ? joining : pours, random), height);
    }
    if (isSorted(tubes, height)) solved++;
  }
  return solved / TIMES;
}

// Deals until a puzzle can be solved and is as hard as the level asks for.
// It is "async" so that it can pause: the page then stays alive on a slow phone.
async function makePuzzle({ colours, height = HEIGHT, spare = EMPTY_TUBES, luck: [least, most] }, seed) {
  const random = seed === undefined ? Math.random : makeSeededRandom(seed);
  let lastBreak = Date.now();
  while (true) {
    const tubes = dealTubes(colours, height, spare, random);
    if (!tubes.some(tube => isComplete(tube, height)) && solve(tubes, height)) {
      const luck = measureLuck(tubes, height, random);
      if (luck >= least && luck <= most) return tubes;
    }
    if (Date.now() - lastBreak > 50) {
      await new Promise(resolve => setTimeout(resolve));
      lastBreak = Date.now();
    }
  }
}
