/*
  1560 Games Soap Bubbles, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules. You shoot bubbles upwards. Three or more of one colour that touch pop, and what then hangs
  loose falls down. Nothing here touches the page.

  A bubble is 1 wide. The rows lie in each other's gaps: every other row is half a bubble to the right and has one
  bubble less. The world is:
    rule       'clear' (empty the board, then a fuller one comes), 'daily' (one board), 'endless' (new rows keep
               coming), or a variant: 'stones', 'rush', 'few', 'open' or 'friend'
    level      { colours, rows, patience, sight }, see LEVELS in game.js
    seed       the dice; the same seed gives the same board and, if you do the same, the same bubbles
    rows       lists of places, the top row first. A place is null, a colour (0, 1, 2...) or STONE.
    shift      0 or 1: is the top row one of those that lie half a bubble to the right?
    now, next  the colours of the bubble you shoot and the one after it
    ball       the flying bubble: { x, y, right, down, colour }, or null. Online also `place`: where it has to end
    misses     shots without popping since the last new row. In 'endless' every shot counts.
    shotsLeft  in 'few': how many shots you still have
    timeLeft   in 'rush': seconds
    player, scores    in 'friend': whose turn it is, and the points of both
    stage      which board, in the rules with more than one
    shots, popped, score
    over       null, or why it ended: 'line', 'cleared', 'time' or 'empty'
*/

const WIDE = 11, ROW = .866;                 // how much lower the next row is: half the square root of 3
const LAST_ROW = 13;                            // a bubble in this row is over the line, and then it is over
const LINE_Y = .5 + (LAST_ROW - .5) * ROW;
const SHOOTER = { x: WIDE / 2, y: LINE_Y + 1.7 };
const FIELD = { width: WIDE, height: SHOOTER.y + 1.4 };
const STONE = 9;
const SPEED = 24, REACH = .86;                  // reach: a flying bubble sticks a little before it really touches
const LOWEST = .14;                             // the flattest shot, in radians above the horizontal
const POP = 10, FALL = 20, CLEARED = 200;       // points
const MATCH = 3, RUSH = 120, LEAST_ROWS = 6;    // least: in 'endless' and 'rush' the board never gets emptier

const hasStages = rule => ['clear', 'stones', 'few', 'open'].includes(rule);

// After how many misses there is a new row. In 'endless' it gets one less after every 30 shots.
const patienceOf = ({ rule, level, shots }) => rule === 'endless' ? Math.max(3, level.patience - Math.floor(shots / 30)) : level.patience;
const comesDown = rule => rule === 'endless' || rule === 'rush';

/* ---------- Places ---------- */

const isShifted = (world, row) => (row + world.shift) % 2 === 1;
const columnsIn = (world, row) => WIDE - isShifted(world, row);
const placeOf = (world, row, column) => ({ x: column + .5 + isShifted(world, row) / 2, y: .5 + row * ROW });
const at = (world, row, column) => world.rows[row]?.[column] ?? null;

function neighboursOf(world, row, column) {
  const left = column - !isShifted(world, row);             // the left one of the two above, and of the two below
  return [[row, column - 1], [row, column + 1], [row - 1, left], [row - 1, left + 1], [row + 1, left], [row + 1, left + 1]]
    .filter(([row, column]) => row >= 0 && row <= LAST_ROW && column >= 0 && column < columnsIn(world, row));
}

// All places you can reach from a few, going from neighbour to neighbour
function reachFrom(world, starts, isAllowed) {
  const found = new Map(starts.map(place => [place.join(), place]));
  for (const [row, column] of found.values()) {
    for (const place of neighboursOf(world, row, column)) {
      if (!found.has(place.join()) && isAllowed(at(world, ...place))) found.set(place.join(), place);
    }
  }
  return [...found.values()];
}

/* ---------- A new board ---------- */

const throwDice = world => seededRandom(world.seed, world.thrown++);

function makeBubbleWorld({ level, rule, seed }) {
  const world = {
    rule, level, seed, thrown: 0, rows: [], shift: 0, now: 0, next: 0, ball: null, misses: 0, stage: 0,
    ...(rule === 'rush' && { timeLeft: RUSH }), ...(rule === 'friend' && { player: 0, scores: [0, 0] }),
    shots: 0, popped: 0, score: 0, over: null
  };
  fillBoard(world);
  world.now = pickColour(world);
  world.next = pickColour(world);
  return world;
}

function fillBoard(world) {
  world.stage++;
  world.rows = [];
  world.shift = 0;
  world.misses = 0;
  const rows = world.level.rows + (hasStages(world.rule) ? Math.min(3, Math.floor((world.stage - 1) / 2)) : 0);
  for (let row = 0; row < rows; row++) world.rows.push(makeRow(world, row));
  if (world.rule === 'few') world.shotsLeft = (world.shotsLeft ?? 0) + rows * world.level.shotsPerRow;
}

// Bubbles often get the colour of a neighbour, so there are nice groups. `row` is where the new row will be.
function makeRow(world, row) {
  const made = [], above = world.rows[row - 1] ?? world.rows[0] ?? [];
  for (let column = 0; column < columnsIn(world, row); column++) {
    const dice = throwDice(world), any = Math.floor(throwDice(world) * world.level.colours);
    const like = dice < .3 ? made[column - 1] : dice < .5 ? above[column] : null;
    const isStone = world.rule === 'stones' && row > 0 && row < 5 && dice > .91;
    made.push(isStone ? STONE : like === STONE ? any : like ?? any);
  }
  return made;
}

// Everything goes one row down. The new top row lies the other way round, so all others keep their gaps.
function addRow(world) {
  world.shift = 1 - world.shift;
  const row = makeRow(world, 0);
  world.rows.unshift(row);
}

// Only colours that are still on the board, so you never get a bubble that is of no use
function pickColour(world) {
  const left = [...new Set(world.rows.flat())].filter(colour => colour !== null && colour !== STONE).sort();
  const dice = throwDice(world);
  return left.length ? left[Math.floor(dice * left.length)] : Math.floor(dice * world.level.colours);
}

/* ---------- Shooting ---------- */

// Straight up is 0. Returns the angle you may really shoot at: never flat or down.
const allowAngle = angle => Math.max(LOWEST - Math.PI / 2, Math.min(Math.PI / 2 - LOWEST, angle));

// `place` is only for a shot that was already made on another phone, see onlineMoves in game.js
function shootBubble(world, angle, place = null) {
  if (world.ball || world.over || world.shotsLeft === 0) return [];
  angle = allowAngle(angle);
  world.ball = { ...SHOOTER, right: Math.sin(angle), down: -Math.cos(angle), colour: world.now, ...(place && { place }) };
  world.now = world.next;
  world.next = pickColour(world);
  world.shots++;
  if (world.shotsLeft) world.shotsLeft--;
  return [{ type: 'shoot' }];
}

function swapBubbles(world) {
  if (world.ball || world.over || world.now === world.next) return [];
  [world.now, world.next] = [world.next, world.now];
  return [{ type: 'swap' }];
}

// Moves a bubble a small bit. Returns true when it touches something. Also used to draw the aiming line.
function moveBall(world, ball, far) {
  ball.x += ball.right * far;
  ball.y += ball.down * far;
  if (world.rule === 'open') ball.x = (ball.x + WIDE) % WIDE;
  else if (ball.x < .5 || ball.x > WIDE - .5) {
    ball.x = ball.x < .5 ? 1 - ball.x : 2 * WIDE - 1 - ball.x;
    ball.right = -ball.right;
    ball.bounced = true;
  }
  if (ball.y <= .5) return true;
  // Only the rows near the ball can touch it
  const middle = Math.round((ball.y - .5) / ROW);
  for (let row = Math.max(0, middle - 1); row <= Math.min(world.rows.length - 1, middle + 1); row++) {
    for (let column = 0; column < world.rows[row].length; column++) {
      if (world.rows[row][column] === null) continue;
      const { x, y } = placeOf(world, row, column);
      if (Math.hypot(ball.x - x, ball.y - y) < REACH) return true;
    }
  }
  return false;
}

// The nearest empty place where the ball can hang: at the top or against another bubble
function landingPlace(world, ball) {
  let best = null, nearest = Infinity;
  const middle = Math.round((ball.y - .5) / ROW);
  for (let row = Math.max(0, middle - 1); row <= Math.min(LAST_ROW, middle + 1); row++) {
    for (let column = 0; column < columnsIn(world, row); column++) {
      if (at(world, row, column) !== null) continue;
      if (row > 0 && !neighboursOf(world, row, column).some(place => at(world, ...place) !== null)) continue;
      const { x, y } = placeOf(world, row, column), far = Math.hypot(ball.x - x, ball.y - y);
      if (far < nearest) { nearest = far; best = [row, column]; }
    }
  }
  return best;
}

// Where would a shot at this angle end? `points` are places along the way, for the dots.
function lookAhead(world, angle) {
  angle = allowAngle(angle);
  const ball = { ...SHOOTER, right: Math.sin(angle), down: -Math.cos(angle) }, points = [];
  for (let i = 0; i < 1200; i++) {
    if (moveBall(world, ball, .1)) break;
    if (i % 6 === 5) points.push({ x: ball.x, y: ball.y });
  }
  return { points, place: landingPlace(world, ball) };
}

// The place where a shot at this angle really ends: it takes the same steps as playBubbles() does
const STEPS_PER_SECOND = 120;
function endOfShot(world, angle) {
  const ball = { ...SHOOTER, right: Math.sin(angle), down: -Math.cos(angle) };
  while (!moveBall(world, ball, SPEED * (1 / STEPS_PER_SECOND)));
  return landingPlace(world, ball);
}

/* ---------- When it lands ---------- */

// What would go if a bubble of this colour came here: { popping, falling }, as lists of places
function whatPops(world, row, column) {
  const colour = at(world, row, column);
  const popping = reachFrom(world, [[row, column]], other => other === colour);
  if (popping.length < MATCH) return { popping: [], falling: [] };
  const gone = new Set(popping.map(String)), isLeft = ([row, column]) => at(world, row, column) !== null && !gone.has([row, column].join());
  const top = (world.rows[0] ?? []).map((_, column) => [0, column]).filter(isLeft);
  // From the top to all that still hangs. What you cannot reach, falls.
  const hanging = new Map(top.map(place => [place.join(), place]));
  for (const place of hanging.values()) {
    for (const next of neighboursOf(world, ...place)) if (!hanging.has(next.join()) && isLeft(next)) hanging.set(next.join(), next);
  }
  const falling = world.rows.flatMap((places, row) => places.map((_, column) => [row, column])).filter(place => isLeft(place) && !hanging.has(place.join()));
  return { popping, falling };
}

function put(world, row, column, colour) {
  while (world.rows.length <= row) world.rows.push(Array(columnsIn(world, world.rows.length)).fill(null));
  world.rows[row][column] = colour;
}

function landBall(world) {
  const { ball } = world, place = ball.place ?? landingPlace(world, ball), events = [];
  world.ball = null;
  put(world, ...place, ball.colour);
  const { popping, falling } = whatPops(world, ...place);
  const tell = ([row, column]) => ({ ...placeOf(world, row, column), colour: at(world, row, column) });
  const popped = popping.map(tell), fallen = falling.map(tell), points = popped.length * POP + fallen.length * FALL;
  if (popped.length) {
    events.push({ type: 'pop', popped, fallen, points });
    for (const [row, column] of [...popping, ...falling]) world.rows[row][column] = null;
    while (world.rows.length && world.rows.at(-1).every(colour => colour === null)) world.rows.pop();
    world.popped += popped.length + fallen.length;
    addPoints(world, points);
  } else events.push({ type: 'stick' });
  if (!popped.length || world.rule === 'endless') world.misses++;

  const isEmpty = !world.rows.flat().some(colour => colour !== null && colour !== STONE);
  if (isEmpty && !comesDown(world.rule)) {
    addPoints(world, CLEARED);
    if (world.rule === 'daily') addPoints(world, Math.max(0, 1500 - 25 * world.shots));      // fewer shots is better
    if (!hasStages(world.rule)) return end(world, 'cleared', events);
    if (world.rule === 'few') addPoints(world, world.shotsLeft * POP);
    fillBoard(world);
    world.now = pickColour(world);
    world.next = pickColour(world);
    return [...events, { type: 'stage' }];
  }
  if (world.rule !== 'few' && world.misses >= patienceOf(world)) {
    world.misses = 0;
    addRow(world);
    events.push({ type: 'row' });
  }
  if (comesDown(world.rule)) while (world.rows.length < LEAST_ROWS) { addRow(world); events.push({ type: 'row' }); }
  if (world.rows.length > LAST_ROW) return end(world, 'line', events);
  if (world.shotsLeft === 0) return end(world, 'empty', events);

  // A colour that has just disappeared from the board is of no use any more
  const left = new Set(world.rows.flat());
  if (!left.has(world.now)) world.now = pickColour(world);
  if (!left.has(world.next)) world.next = pickColour(world);
  if (world.rule === 'friend') world.player = 1 - world.player;
  return events;
}

function addPoints(world, points) {
  world.score += points;
  if (world.scores) world.scores[world.player] += points;
}

function end(world, reason, events = []) {
  world.over = reason;
  return [...events, { type: reason === 'cleared' ? 'stage' : 'lose' }, { type: 'over' }];
}

function playBubbles(world, seconds) {
  if (world.over) return [];
  if (world.ball && moveBall(world, world.ball, SPEED * seconds)) return landBall(world);
  if (world.rule === 'rush' && !world.ball) {
    // The clock never stops a bubble that is still flying
    if (world.timeLeft <= 0) return end(world, 'time');
  }
  if (world.rule === 'rush') world.timeLeft = Math.max(0, world.timeLeft - seconds);
  return [];
}
