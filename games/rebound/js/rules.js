/*
  1560 Games Rebound, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Rebound: two bats, a ball, and the edges it bounces off. The field is 100 wide and
  160 high. All speeds are per second. Nothing here touches the page.

  The world is:
    rule       'plain' or one of the variants: 'twoBalls', 'blocks', 'shrink', 'curve'. Or 'wall': alone.
    level      a key of COMPUTERS or WALLS, or null with two players
    bats       [bottom, top]. Each has x (its middle), width, way (how fast it moves now) and wanted (where
               the finger is). Player 0 is at the bottom. With 'wall' there is only one bat.
    balls      each has x, y, right and down (its speed), spin, and wait: seconds until it is served
    blocks     each has x, y, width and right: bars that slide in the middle
    score      [bottom, top]. With 'wall': [hits, 0]
    lives      only with 'wall': balls left
    rally      hits in this rally, and longest: in the whole game
    plan       what the computer player is up to, see moveComputer()
    over       null, or who won: 0 or 1. With 'wall' it is 0.
*/

const FIELD = { width: 100, height: 160 };
const GOAL = 7;                    // points to win
const BAT = { width: 24, height: 3.4, edge: 9 };   // edge: from its middle to the end of the field
const BALL = 2.4;                  // radius
const BAT_SPEED = 420;             // the most, for a finger
const SERVE = 78, FASTER = 1.06, FASTEST = 200;   // the ball: at the start, per hit, and the most
const STEEPEST = 1.02;             // radians away from straight ahead, at the end of a bat
const SMALLEST = 11, SHRINK = .9;  // the variant with bats that shrink
const LIVES = 3;

// speed: of its bat. sees: how far away the ball can be when it starts to think, as a part of the field.
// error: how far it can be wrong. aims: how much it tries to place the ball away from you, from 0 to 1.
const COMPUTERS = {
  easy:   { speed: 40, sees: .5, error: 27, aims: 0 },
  medium: { speed: 62, sees: .65, error: 20, aims: .3 },
  hard:   { speed: 90, sees: .85, error: 15, aims: .6 },
  expert: { speed: 130, sees: 1, error: 10, aims: 1 }
};
// Alone against the wall: the width of your bat, and how fast the ball is
const WALLS = {
  easy:   { width: 28, serve: 80 },
  medium: { width: 22, serve: 100 },
  hard:   { width: 17, serve: 120 }
};

function makeReboundWorld({ rule, level }) {
  const width = rule === 'wall' ? WALLS[level].width : BAT.width;
  const world = {
    rule, level, score: [0, 0], lives: LIVES, rally: 0, longest: 0, plan: null, over: null, balls: [],
    bats: (rule === 'wall' ? [0] : [0, 1]).map(() => ({ x: 50, width, way: 0, wanted: 50 })),
    blocks: rule === 'blocks' ? [{ x: 25, y: 68, width: 22, right: 17 }, { x: 75, y: 92, width: 22, right: -17 }] : []
  };
  serve(world, Math.random() < .5 ? 0 : 1);
  if (rule === 'twoBalls') serve(world, world.balls[0].down > 0 ? 1 : 0, 1.6);
  return world;
}

const batY = player => (player === 0 ? FIELD.height - BAT.edge : BAT.edge);

// A new ball from the middle, towards a player, after a short wait
function serve(world, player, wait = .8) {
  const speed = world.rule === 'wall' ? WALLS[world.level].serve : SERVE, angle = (Math.random() - .5) * 1.1;
  const away = player === 0 ? 1 : -1;
  world.balls.push({ x: 50, y: FIELD.height / 2, right: Math.sin(angle) * speed, down: Math.cos(angle) * speed * away, spin: 0, wait });
}

/* ---------- One step ---------- */

function playRebound(world, seconds) {
  if (world.over !== null) return [];
  const events = [];
  if (world.level && world.rule !== 'wall') moveComputer(world, seconds);
  for (const [player, bat] of world.bats.entries()) {
    const most = (player === 1 && world.level ? COMPUTERS[world.level].speed : BAT_SPEED) * seconds, half = bat.width / 2;
    const target = Math.max(half, Math.min(FIELD.width - half, bat.wanted)), move = Math.max(-most, Math.min(most, target - bat.x));
    bat.x += move;
    // A finger moves with jerks, so we take the average over the last moments
    bat.way += (move / seconds - bat.way) * Math.min(1, seconds * 25);
  }
  for (const block of world.blocks) {
    block.x += block.right * seconds;
    if (block.x < block.width / 2 && block.right < 0 || block.x > FIELD.width - block.width / 2 && block.right > 0) block.right *= -1;
  }
  for (const ball of [...world.balls]) {
    if (ball.wait > 0) { ball.wait -= seconds; continue; }
    moveBall(world, ball, seconds, events);
    if (world.over !== null) break;
  }
  return events;
}

function moveBall(world, ball, seconds, events) {
  if (ball.spin) {                                   // the ball curves, but keeps its speed
    const turn = ball.spin * seconds * Math.sign(-ball.down), speed = Math.hypot(ball.right, ball.down);
    const angle = Math.atan2(ball.right, Math.abs(ball.down)) - turn;
    const kept = Math.max(-STEEPEST - .15, Math.min(STEEPEST + .15, angle));
    ball.right = Math.sin(kept) * speed;
    ball.down = Math.cos(kept) * speed * Math.sign(ball.down);
  }
  ball.x += ball.right * seconds;
  ball.y += ball.down * seconds;

  if (ball.x < BALL && ball.right < 0 || ball.x > FIELD.width - BALL && ball.right > 0) {
    ball.right *= -1;
    ball.spin *= -.5;
    events.push({ type: 'edge', x: ball.x, y: ball.y });
  }
  if (world.rule === 'wall' && ball.y < BALL && ball.down < 0) {
    ball.down *= -1;
    events.push({ type: 'edge', x: ball.x, y: ball.y });
  }
  for (const block of world.blocks) if (touches(ball, block.x, block.y, block.width)) bounceOffBlock(ball, block, events);
  for (const [player, bat] of world.bats.entries()) {
    const comes = player === 0 ? ball.down > 0 : ball.down < 0;
    if (comes && touches(ball, bat.x, batY(player), bat.width)) hit(world, ball, player, events);
  }
  if (ball.y > FIELD.height + BALL) miss(world, ball, 0, events);
  else if (ball.y < -BALL) miss(world, ball, 1, events);
}

// Is the ball against a bar with its middle at x and y?
function touches(ball, x, y, width) {
  const right = Math.max(0, Math.abs(ball.x - x) - width / 2), down = Math.max(0, Math.abs(ball.y - y) - BAT.height / 2);
  return right * right + down * down < BALL * BALL;
}

function bounceOffBlock(ball, block, events) {
  const away = ball.x - block.x, isAtEnd = Math.abs(away) > block.width / 2;
  if (isAtEnd && Math.sign(ball.right - block.right) !== Math.sign(away)) ball.right *= -1;
  else if (!isAtEnd && Math.sign(ball.down) !== Math.sign(ball.y - block.y)) ball.down *= -1;
  else return;                                       // it is already on its way out
  events.push({ type: 'edge', x: ball.x, y: ball.y });
}

// Where the ball touches the bat decides where it goes: in the middle straight ahead, at the ends far to the side.
function hit(world, ball, player, events) {
  const bat = world.bats[player], place = Math.max(-1, Math.min(1, (ball.x - bat.x) / (bat.width / 2)));
  const speed = Math.min(FASTEST, Math.hypot(ball.right, ball.down) * FASTER);
  ball.right = Math.sin(place * STEEPEST) * speed;
  ball.down = Math.cos(place * STEEPEST) * speed * (player === 0 ? -1 : 1);
  ball.spin = 0;
  if (world.rule === 'curve') ball.spin = Math.max(-1.7, Math.min(1.7, bat.way / 60));
  if (world.rule === 'shrink') bat.width = Math.max(SMALLEST, bat.width * SHRINK);
  world.rally++;
  world.longest = Math.max(world.longest, world.rally);
  world.plan = null;
  if (world.rule === 'wall') world.score[0]++;
  events.push({ type: 'hit', player, x: ball.x, y: ball.y });
}

function miss(world, ball, player, events) {
  world.balls.splice(world.balls.indexOf(ball), 1);
  world.rally = 0;
  world.plan = null;
  events.push({ type: player === 0 && world.level ? 'lost' : 'point', player, x: ball.x });
  if (world.rule === 'wall') {
    if (--world.lives === 0) world.over = 0;
  } else {
    if (++world.score[1 - player] === GOAL) world.over = 1 - player;
    if (world.rule === 'shrink') {
      for (const bat of world.bats) {
        bat.width = BAT.width;
        bat.x = Math.max(bat.width / 2, Math.min(FIELD.width - bat.width / 2, bat.x));
      }
    }
  }
  if (world.over !== null) events.push({ type: 'over' });
  else serve(world, player);                         // the one who missed gets the ball
}

/* ---------- The computer player ----------
   It works out once per ball where it will arrive, with a mistake, and then goes there with its own top speed.
   So it never sees more than you do, and it misses like a person does: just too late, or just beside it. */

function moveComputer(world, seconds) {
  const bat = world.bats[1], { sees, error, aims } = COMPUTERS[world.level];
  const coming = world.balls.filter(ball => ball.wait <= 0 && ball.down < 0 && ball.y < FIELD.height * sees + BAT.edge)
    .sort((a, b) => timeToTop(a) - timeToTop(b))[0];
  if (!coming) {
    // Nothing to do: stroll back towards the middle
    bat.wanted = bat.x + (50 - bat.x) * Math.min(1, seconds * 2);
    return;
  }
  const ball = world.balls.indexOf(coming);
  if (world.plan?.ball !== ball) {
    // Twice the dice: small mistakes are more likely than large ones. Fast balls are harder.
    const hurry = Math.hypot(coming.right, coming.down) / 110;
    const mistake = (Math.random() + Math.random() - 1) * error * 1.6 * hurry;
    const away = Math.random() < aims ? (world.bats[0].x > 50 ? 1 : -1) * bat.width * .32 : 0;
    world.plan = { ball, offset: mistake + away };
  }
  bat.wanted = arrival(coming) + world.plan.offset;
}

const timeToTop = ball => (ball.y - BAT.edge) / Math.max(1, -ball.down);

// Where the ball will be at the top, with the bounces off the sides
function arrival(ball) {
  const room = FIELD.width - 2 * BALL;
  let x = (ball.x - BALL + ball.right * timeToTop(ball)) % (2 * room);
  if (x < 0) x += 2 * room;
  return BALL + (x > room ? 2 * room - x : x);
}
