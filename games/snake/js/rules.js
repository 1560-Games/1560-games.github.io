/*
  1560 Games Snake, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Snake. The snake takes one step at a time, from square to square. screen.js
  lets it slide in between. Nothing here touches the page.

  A square is one number: row times width, plus column. The world is:
    width, height   of the board, in squares
    rule            'walls' or one of the variants: 'open', 'stones', 'turnabout', 'calm'
    pace            squares per second at the start
    snake           its squares, the head first
    oldTail         the square the tail just left, or null. Only for drawing.
    way             where it goes: 'up', 'right', 'down' or 'left'
    turns           swipes that still have to be done, at most two (three in 'calm')
    grow            how many squares the snake still has to grow
    food            the square with the apple
    berry           { cell, left }: a golden berry, and for how many steps it stays. Or null.
    stones          squares with a stone
    eaten, score    apples, and points
    seed, thrown    the dice, and how often they were thrown
    progress        how far the snake is on its way to its next square, from 0 to 1
    grace           seconds that the snake has been standing still in front of something
    over            null, or why it ended: 'wall', 'self', 'stone', 'stuck' or 'full'
*/

const GROWTH = 2;                  // squares per apple
const BERRY_EVERY = 5;             // apples
const BERRY_POINTS = 3;
const STONE_EVERY = 3;             // apples, in the variant with stones
const DAILY_STONES = 7;
const GRACE = .16;                 // seconds. A last chance to turn away
const FASTER = .012, FASTEST = 1.6; // per apple, and the most, both as a part of the pace

const STEPS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

function makeSnakeWorld({ width, height, pace, rule, seed, daily }) {
  const row = Math.floor(height / 2), start = row * width + Math.floor(width / 2) - 1;
  const world = {
    width, height, rule, pace, snake: [start, start - 1, start - 2], oldTail: null, way: 'right', turns: [], grow: 0,
    food: null, berry: null, stones: [], eaten: 0, score: 0, seed, thrown: 0, progress: 1, grace: 0, over: null
  };
  if (daily) for (let i = 0; i < DAILY_STONES; i++) addStone(world);
  world.food = freeCell(world);
  return world;
}

const xOf = (world, cell) => cell % world.width;
const yOf = (world, cell) => Math.floor(cell / world.width);

// The next square in a direction, or null if there is a wall
function neighbour(world, cell, way) {
  let x = xOf(world, cell) + STEPS[way][0], y = yOf(world, cell) + STEPS[way][1];
  if (world.rule === 'open') { x = (x + world.width) % world.width; y = (y + world.height) % world.height; }
  return x < 0 || y < 0 || x >= world.width || y >= world.height ? null : y * world.width + x;
}

/* ---------- Food and stones ---------- */

// A square with nothing on it, or null. The dice depend only on the seed and on how often they were
// thrown, so who makes the same moves gets the same apples.
function freeCell(world, isAllowed = () => true) {
  const taken = new Set([...world.snake, ...world.stones, world.food, world.berry?.cell]), free = [];
  for (let cell = 0; cell < world.width * world.height; cell++) if (!taken.has(cell) && isAllowed(cell)) free.push(cell);
  const dice = seededRandom(world.seed, world.thrown++);
  return free.length ? free[Math.floor(dice * free.length)] : null;
}

// Stones never stand at the edge, next to each other or right in front of the snake. So you can always get around one.
function addStone(world) {
  const { width, height } = world, head = world.snake[0];
  const far = (a, b) => Math.max(Math.abs(xOf(world, a) - xOf(world, b)), Math.abs(yOf(world, a) - yOf(world, b)));
  const cell = freeCell(world, cell => {
    const x = xOf(world, cell), y = yOf(world, cell);
    return x > 0 && y > 0 && x < width - 1 && y < height - 1 && far(cell, head) > 4 && world.stones.every(stone => far(cell, stone) > 1);
  });
  if (cell !== null) world.stones.push(cell);
}

/* ---------- Moving ---------- */

// Remembers a swipe. Two quick swipes, such as up and left, are done one after the other.
function turnSnake(world, way) {
  if (world.rule === 'calm') return world.turns.length < 3 && Boolean(world.turns.push(way));
  const last = world.turns.at(-1) ?? world.way;
  if (way === last || way === OPPOSITE[last] || world.turns.length === 2) return false;
  world.turns.push(way);
  return true;
}

// What stands in the way: null, 'wall', 'stone' or 'self'. The tail moves on, so its square is free,
// unless the snake is growing.
function obstacle(world, way) {
  const cell = neighbour(world, world.snake[0], way);
  if (cell === null) return 'wall';
  if (world.stones.includes(cell)) return 'stone';
  const body = world.grow ? world.snake : world.snake.slice(0, -1);
  return body.includes(cell) ? 'self' : null;
}

// One square further. Returns what happened, as a list of events.
function moveSnake(world) {
  const events = [], cell = neighbour(world, world.snake[0], world.way);
  world.snake.unshift(cell);
  if (world.grow) { world.grow--; world.oldTail = null; } else world.oldTail = world.snake.pop();
  world.progress = 0;

  if (world.berry && cell === world.berry.cell) {
    world.score += BERRY_POINTS;
    world.berry = null;
    events.push({ type: 'berry', cell });
  } else if (world.berry && --world.berry.left === 0) world.berry = null;

  if (cell === world.food) {
    world.eaten++;
    world.score++;
    world.grow += GROWTH;
    events.push({ type: 'eat', cell });
    if (world.rule === 'stones' && world.eaten % STONE_EVERY === 0) addStone(world);
    world.food = freeCell(world);
    if (world.eaten % BERRY_EVERY === 0) {
      const berry = freeCell(world);
      if (berry !== null) world.berry = { cell: berry, left: world.width + world.height };
    }
    if (world.rule === 'turnabout') turnAbout(world);
  }
  world.food ??= freeCell(world);              // there was no room for it before
  if (world.snake.length === world.width * world.height - world.stones.length) return end(world, 'full', events);
  if (world.rule === 'calm' && Object.keys(STEPS).every(way => obstacle(world, way))) return end(world, 'stuck', events);
  return events;
}

// The tail becomes the head. It goes on in the direction the tail was pointing.
function turnAbout(world) {
  world.snake.reverse();
  const [head, next] = world.snake;
  world.way = Object.keys(STEPS).find(way => neighbour(world, next, way) === head);
  world.turns = [];
  world.oldTail = null;
  world.progress = 1;
}

function end(world, reason, events = []) {
  world.over = reason;
  return [...events, { type: reason === 'full' ? 'full' : 'crash' }, { type: 'over' }];
}

const paceOf = world => world.pace * Math.min(FASTEST, 1 + world.eaten * FASTER);

// Lets time pass, for all rules except 'calm'
function playSnake(world, seconds) {
  if (world.over) return [];
  world.progress = Math.min(1, world.progress + seconds * paceOf(world));
  if (world.progress < 1) return [];

  if (world.turns.length) world.way = world.turns.shift();
  const reason = obstacle(world, world.way);
  if (!reason) { world.grace = 0; return moveSnake(world); }
  world.grace += seconds;
  return world.grace < GRACE ? [] : end(world, reason);
}

// In 'calm' there is no clock: every swipe is one step, and what is blocked just does not happen.
const CALM_PACE = 14;              // squares per second, only to let you see the step
function playCalmly(world, seconds) {
  if (world.over) return [];
  world.progress = Math.min(1, world.progress + seconds * CALM_PACE);
  if (world.progress < 1 || !world.turns.length) return [];
  const way = world.turns.shift();
  if (obstacle(world, way)) return [{ type: 'blocked' }];
  world.way = way;
  return moveSnake(world);
}
