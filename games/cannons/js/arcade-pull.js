/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-pull.js: pull back anywhere on the screen and let go, as with a slingshot. For games where you aim and shoot.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after arcade-screen.js. In screen.js:

    const pulling = makePull({ aimOf, shoot });
  aimOf(right, down)   the direction of the shot, so the other way than the finger went. Gives the angle
  shoot(aim)           the finger lets go: aim is { angle, power }, with power from 0 to 1
  pulling.aim()        where it aims now, or null
  pulling.letGo()      forgets it, for example when another game opens

  Further back is harder. Going back to where you began is no shot. Close to the edge of the screen there is less room to
  pull, so there a shorter pull is full power already.
*/

function makePull({ aimOf, shoot }) {
  const FULL = 140, SHORTEST_FULL = 26, LEAST = 12, EDGE = 14;      // pixels
  let aim = null, pull = null;           // pull: { pointer, x, y }, where the finger came down

  // How far the finger can go from here in this direction, before it reaches the edge of the screen
  function roomFrom({ x, y }, right, down) {
    const far = Math.hypot(right, down);
    const along = (place, way, size) => (Math.abs(way) < 1e-6 ? Infinity : ((way < 0 ? place : size - place) - EDGE) / Math.abs(way / far));
    return Math.min(along(x, right, innerWidth), along(y, down, innerHeight));
  }
  const fullPull = (from, right, down) => Math.max(SHORTEST_FULL, Math.min(FULL, roomFrom(from, right, down)));
  const letGo = () => { aim = pull = null; };

  find('game').addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || event.target.closest('button') || !canPlay()) return;
    goOn();
    pull = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
  });
  window.addEventListener('pointermove', event => {
    if (pull?.pointer !== event.pointerId) return;
    const right = pull.x - event.clientX, down = pull.y - event.clientY, far = Math.hypot(right, down);
    aim = far < LEAST ? null : { angle: aimOf(right, down), power: Math.min(1, (far - LEAST) / (fullPull(pull, -right, -down) - LEAST)) };
  });
  window.addEventListener('pointerup', event => {
    if (pull?.pointer !== event.pointerId) return;
    const wanted = aim;
    letGo();
    if (wanted && canPlay() && !isWaiting) shoot(wanted);
  });
  window.addEventListener('pointercancel', letGo);
  window.addEventListener('blur', letGo);
  return { aim: () => aim, letGo };
}
