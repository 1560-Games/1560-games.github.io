/*
  1560 Games Tilting maze, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Tilting maze, and the making of the mazes. Nothing here touches the page.
  Bouncing against walls is in rolling.js.

  Everything is measured in squares of the maze: x goes to the right, y goes down, and the middle of the first
  square is x = 0.5, y = 0.5.

  The world is:
    rule     'race' (to the flag), 'stars' (first pick up all stars), 'twins' (two marbles) or 'trip' (maze after maze)
    size     { cols, rows, holes, posts }, how big and how hard the maze is
    seed, number   the dice of the maze, and in a trip which maze this is: 1, 2, 3...
    walls    [{ x1, y1, x2, y2 }]
    holes    [{ x, y }]
    posts    places where you start again after a fall: [{ x, y, reached }]. The first one is the start.
    goal     { x, y }
    stars    [{ x, y, taken }]
    marbles  [{ x, y, right, down, post, falling, isHome }]. post is the number of the post where it starts again.
             falling is null or { x, y, time }: the hole, and for how long.
    falls    how often a marble fell
    lives    marbles left, or null if that does not matter
    over     null, 'home' or 'lost'
*/

const MARBLE = .2, HOLE = .25, WALL = .12;   // radius, radius, thickness
const REACH = MARBLE + WALL / 2;
const PULL = 21;                   // how fast a marble speeds up when the board stands upright, in squares per second, per second
const DRAG = .55;                  // how fast it slows down by itself
const TOP_SPEED = 6.5;
const FALL_TIME = .7;              // seconds before a fallen marble is back
const BOUNCE = .32;

/* ---------- Making a maze ---------- */

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];      // up, right, down, left

// All squares get a way to each other, in one long winding walk: go to a random new neighbour, and
// if there is none, go back until there is one. `open` holds the pairs of squares without a wall between them.
function carveMaze(cols, rows, dice) {
  const seen = new Set([0]), walk = [0], open = new Set();
  while (walk.length) {
    const here = walk.at(-1), next = neighbours(here, cols, rows).filter(square => !seen.has(square));
    if (!next.length) { walk.pop(); continue; }
    const square = next[Math.floor(dice() * next.length)];
    open.add(pairOf(here, square));
    seen.add(square);
    walk.push(square);
  }
  // A few walls less, so that there is sometimes more than one way
  for (let i = 0; i < cols * rows * .07; i++) {
    const square = Math.floor(dice() * cols * rows), next = neighbours(square, cols, rows);
    open.add(pairOf(square, next[Math.floor(dice() * next.length)]));
  }
  return open;
}

const pairOf = (a, b) => Math.min(a, b) + '-' + Math.max(a, b);

function neighbours(square, cols, rows) {
  const x = square % cols, y = Math.floor(square / cols);
  return SIDES.map(([right, down]) => [x + right, y + down])
    .filter(([x, y]) => x >= 0 && x < cols && y >= 0 && y < rows).map(([x, y]) => y * cols + x);
}

// The shortest way from one square to another, as a list of squares
function wayBetween(from, to, cols, rows, open) {
  const cameFrom = new Map([[from, null]]), queue = [from];
  for (const square of queue) {
    for (const next of neighbours(square, cols, rows)) {
      if (cameFrom.has(next) || !open.has(pairOf(square, next))) continue;
      cameFrom.set(next, square);
      queue.push(next);
    }
  }
  const way = [];
  for (let square = to; square !== null; square = cameFrom.get(square)) way.unshift(square);
  return way;
}

// The walls as lines, as long as possible: a marble must not feel where one square ends and the next begins
function makeWalls(cols, rows, open) {
  const walls = [];
  for (let y = 0; y <= rows; y++) {
    let start = null;
    for (let x = 0; x <= cols; x++) {
      const isWall = x < cols && (y === 0 || y === rows || !open.has(pairOf((y - 1) * cols + x, y * cols + x)));
      if (isWall) start ??= x;
      else if (start !== null) { walls.push({ x1: start, y1: y, x2: x, y2: y }); start = null; }
    }
  }
  for (let x = 0; x <= cols; x++) {
    let start = null;
    for (let y = 0; y <= rows; y++) {
      const isWall = y < rows && (x === 0 || x === cols || !open.has(pairOf(y * cols + x - 1, y * cols + x)));
      if (isWall) start ??= y;
      else if (start !== null) { walls.push({ x1: x, y1: start, x2: x, y2: y }); start = null; }
    }
  }
  return walls;
}

// A hole is always against a wall, never in the middle of a passage. So you can get past it along the other side.
function placeForHole(square, cols, rows, open, dice) {
  const x = square % cols, y = Math.floor(square / cols), shift = .5 - WALL / 2 - HOLE - .01;
  const isClosed = SIDES.map(([right, down]) => {
    const inside = x + right >= 0 && x + right < cols && y + down >= 0 && y + down < rows;
    return !inside || !open.has(pairOf(square, (y + down) * cols + x + right));
  });
  const closed = [0, 1, 2, 3].filter(side => isClosed[side]);
  if (!closed.length) return null;
  const side = closed[Math.floor(dice() * closed.length)];
  // In a corner it goes all the way into the corner
  const other = [(side + 1) % 4, (side + 3) % 4].find(next => isClosed[next]);
  const [right, down] = SIDES[side], [right2, down2] = other === undefined ? [0, 0] : SIDES[other];
  return { x: x + .5 + (right + right2) * shift, y: y + .5 + (down + down2) * shift };
}

// Is there a way for the middle of a marble from one place to all others? It tries places on a fine grid,
// and stays a bit further away from the holes than it has to.
function canReach(from, places, { cols, rows, walls, holes }) {
  const fine = 20, wide = cols * fine + 1, high = rows * fine + 1, isFree = new Uint8Array(wide * high).fill(1);
  const block = (x1, y1, x2, y2, isNear) => {
    for (let y = Math.max(0, Math.ceil(y1 * fine)); y <= Math.min(high - 1, y2 * fine); y++) {
      for (let x = Math.max(0, Math.ceil(x1 * fine)); x <= Math.min(wide - 1, x2 * fine); x++) {
        if (isNear(x / fine, y / fine)) isFree[y * wide + x] = 0;
      }
    }
  };
  for (const wall of walls) {
    block(wall.x1 - REACH, wall.y1 - REACH, wall.x2 + REACH, wall.y2 + REACH, (x, y) => {
      const place = closestOnWall(wall, x, y);
      return Math.hypot(place.x - x, place.y - y) < REACH;
    });
  }
  const far = HOLE + .03;
  for (const hole of holes) block(hole.x - far, hole.y - far, hole.x + far, hole.y + far, (x, y) => Math.hypot(hole.x - x, hole.y - y) < far);
  const at = ({ x, y }) => Math.round(y * fine) * wide + Math.round(x * fine);
  const queue = [at(from)];
  isFree[queue[0]] = 0;
  const reached = new Set(queue);
  for (const place of queue) {
    for (const next of [place - 1, place + 1, place - wide, place + wide]) {
      if (isFree[next]) { isFree[next] = 0; reached.add(next); queue.push(next); }
    }
  }
  return places.every(place => reached.has(at(place)));
}

function makeMaze(world) {
  const { size: { cols, rows, holes: amount, posts }, rule } = world;
  let step = 0;
  const seed = world.seed + (world.number - 1) * 7919, dice = () => seededRandom(seed, step++);
  const middle = square => ({ x: square % cols + .5, y: Math.floor(square / cols) + .5 });
  const open = carveMaze(cols, rows, dice), last = cols * rows - 1, way = wayBetween(0, last, cols, rows, open);

  world.walls = makeWalls(cols, rows, open);
  world.goal = middle(last);
  // The posts are spread over the way to the flag
  const postSquares = Array.from({ length: posts + 1 }, (_, i) => way[Math.floor(i * (way.length - 1) / (posts + 1))]);
  world.posts = [...new Set(postSquares)].map((square, i) => ({ ...middle(square), reached: i === 0 }));

  const free = Array.from({ length: cols * rows }, (_, i) => i).filter(square => square !== last && !postSquares.includes(square));
  const pick = () => free.splice(Math.floor(dice() * free.length), 1)[0];
  world.stars = rule === 'stars' ? Array.from({ length: 3 + Math.round(cols * rows / 16) }, () => ({ ...middle(pick()), taken: false })) : [];
  world.holes = [];
  const places = [world.goal, ...world.posts, ...world.stars];
  while (world.holes.length < amount && free.length) {
    const hole = placeForHole(pick(), cols, rows, open, dice);
    if (!hole) continue;
    world.holes.push(hole);
    if (!canReach(world.posts[0], places, { cols, rows, walls: world.walls, holes: world.holes })) world.holes.pop();
  }
  world.marbles = (rule === 'twins' ? [-.21, .21] : [0]).map(shift => ({
    x: .5 + shift, y: .5 + (shift && .01), right: 0, down: 0, post: 0, falling: null, isHome: false
  }));
}

// In a trip the mazes grow
function sizeInTrip({ holes }, number) {
  const cols = Math.min(8, 4 + Math.floor(number / 2)), rows = Math.min(12, 5 + Math.floor(number * .8));
  return { cols, rows, holes: Math.round(cols * rows * Math.min(.42, holes * (.6 + number * .08))), posts: 0 };
}

function makeMazeWorld({ rule, size, seed, lives = null }) {
  const world = { rule, size, seed, number: 1, falls: 0, lives, over: null };
  if (rule === 'trip') { world.trip = size; world.size = sizeInTrip(size, 1); }
  makeMaze(world);
  return world;
}

/* ---------- Rolling ---------- */

// Plays one small step. tilt: how far the board leans to the right and down, as { right, down } from -1 to 1.
function playMaze(world, tilt, seconds) {
  if (world.over) return [];
  const events = [], { marbles, walls } = world;
  for (const marble of marbles) {
    if (marble.isHome) continue;
    if (marble.falling) { waitInHole(world, marble, seconds, events); continue; }
    const slower = Math.exp(-DRAG * seconds);
    marble.right = (marble.right + tilt.right * PULL * seconds) * slower;
    marble.down = (marble.down + tilt.down * PULL * seconds) * slower;
    const speed = Math.hypot(marble.right, marble.down);
    if (speed > TOP_SPEED) { marble.right *= TOP_SPEED / speed; marble.down *= TOP_SPEED / speed; }
    marble.x += marble.right * seconds;
    marble.y += marble.down * seconds;
    let hit = 0;
    for (const wall of walls) hit = Math.max(hit, bounceOffWall(marble, wall, REACH, BOUNCE));
    if (hit > .9) events.push({ type: hit > 2.6 ? 'knock' : 'tick' });
    visit(world, marble, events);
    if (world.over) return events;
  }
  if (marbles.length === 2 && !marbles.some(({ falling, isHome }) => falling || isHome) &&
    bounceBalls(...marbles, 2 * MARBLE, BOUNCE) > .9) events.push({ type: 'tick' });
  return events;
}

const isNear = (marble, place, far) => Math.hypot(marble.x - place.x, marble.y - place.y) < far;

// What is under the marble?
function visit(world, marble, events) {
  const hole = world.holes.find(place => isNear(marble, place, HOLE * .92));
  if (hole) {
    marble.falling = { ...hole, time: 0 };
    marble.right = marble.down = 0;
    world.falls++;
    if (world.lives !== null) world.lives--;
    events.push({ type: 'fall', ...hole });
    return;
  }
  world.posts.forEach((post, number) => {
    if (!isNear(marble, post, .42)) return;
    if (number > marble.post) marble.post = number;
    if (!post.reached) { post.reached = true; events.push({ type: 'post', x: post.x, y: post.y }); }
  });
  for (const star of world.stars) {
    if (!star.taken && isNear(marble, star, .4)) { star.taken = true; events.push({ type: 'star', x: star.x, y: star.y }); }
  }
  if (world.stars.every(({ taken }) => taken) && isNear(marble, world.goal, .3)) arrive(world, marble, events);
}

function arrive(world, marble, events) {
  Object.assign(marble, { ...world.goal, right: 0, down: 0, isHome: true });
  events.push({ type: 'home', ...world.goal });
  if (!world.marbles.every(({ isHome }) => isHome)) return;
  if (world.rule === 'trip') {
    world.number++;
    world.size = sizeInTrip(world.trip, world.number);
    makeMaze(world);
    events.push({ type: 'next' });
  } else {
    world.over = 'home';
    events.push({ type: 'over' });
  }
}

function waitInHole(world, marble, seconds, events) {
  marble.falling.time += seconds;
  if (marble.falling.time < FALL_TIME) return;
  if (world.lives === 0) {
    world.over = 'lost';
    events.push({ type: 'over' });
    return;
  }
  const { x, y } = world.posts[marble.post];
  const isTaken = world.marbles.some(other => other !== marble && !other.falling && isNear(other, { x, y }, 2 * MARBLE + .02));
  if (isTaken) return;                         // wait until the other marble has left
  Object.assign(marble, { x, y, right: 0, down: 0, falling: null });
}
