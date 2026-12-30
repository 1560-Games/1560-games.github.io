/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rolling.js: a ball that rolls against walls and other balls, for Tilting maze and Mini golf.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.
  A change here also changes how the Daily games play.
  Load exact.js first: with it two phones see exactly the same. So no Math.sin(), Math.cos(), Math.hypot() or ** in here.

  A ball is { x, y, right, down }: its middle, and its speed to the right and down.
  `reach` is how close the middle can come: the radius of the ball, plus half the thickness of the wall.
  `bounce` is how much speed is left after a hit: 0 is a dead stop, 1 is as fast as before.
  All functions give the speed of the hit, or 0 if nothing was touched. That is for the sound.
*/

// A round thing, such as a post or the end of a wall
function bounceOffPoint(ball, x, y, reach, bounce) {
  const right = ball.x - x, down = ball.y - y, far = exact.hypot(right, down);
  if (far >= reach || far === 0) return 0;
  // The direction away from the wall, with length 1
  const awayX = right / far, awayY = down / far;
  ball.x = x + awayX * reach;                  // out of the wall
  ball.y = y + awayY * reach;
  const speed = ball.right * awayX + ball.down * awayY;
  if (speed >= 0) return 0;                    // it already rolls away
  // Only the part of the speed that goes into the wall turns around. The part along the wall stays.
  ball.right -= (1 + bounce) * speed * awayX;
  ball.down -= (1 + bounce) * speed * awayY;
  return -speed;
}

// The place on a wall { x1, y1, x2, y2 } that is closest to a point
function closestOnWall({ x1, y1, x2, y2 }, x, y) {
  const wide = x2 - x1, high = y2 - y1, length = wide * wide + high * high;
  const part = length ? Math.max(0, Math.min(1, ((x - x1) * wide + (y - y1) * high) / length)) : 0;
  return { x: x1 + part * wide, y: y1 + part * high };
}

function bounceOffWall(ball, wall, reach, bounce) {
  const { x, y } = closestOnWall(wall, ball.x, ball.y);
  return bounceOffPoint(ball, x, y, reach, bounce);
}

// Two balls of the same weight: they swap the part of their speed that goes towards each other
function bounceBalls(one, two, reach, bounce) {
  const right = two.x - one.x, down = two.y - one.y, far = exact.hypot(right, down);
  if (far >= reach || far === 0) return 0;
  const awayX = right / far, awayY = down / far, overlap = (reach - far) / 2;
  one.x -= awayX * overlap; one.y -= awayY * overlap;
  two.x += awayX * overlap; two.y += awayY * overlap;
  const speed = (one.right - two.right) * awayX + (one.down - two.down) * awayY;
  if (speed <= 0) return 0;
  const push = speed * (1 + bounce) / 2;
  one.right -= push * awayX; one.down -= push * awayY;
  two.right += push * awayX; two.down += push * awayY;
  return speed;
}
