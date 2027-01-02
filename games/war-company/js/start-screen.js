/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  start-screen.js: the last file. Everything is there now, so the game can begin.
*/

// The picture on the start screen: a part of a battle that is going on, the same every time
function drawPicture() {
  const map = makeMap('medium', 7), route = [map.targets[0]];
  const world = makeBattle(map, FIRST_SQUADS.map((machines, i) => ({ machines, order: 'attack', route: i < 2 ? route : [map.targets[1], ...route] })));
  const effects = [];
  while (world.hits.length < 60 && !world.over) playStep(world);
  for (const unit of world.units) { unit.oldX = unit.x; unit.oldY = unit.y; }
  for (const { from, to, weapon, side } of world.shots) effects.push({ type: weapon, age: LIVES[weapon] * .6, from, to, side });
  const picture = find('picture').getContext('2d'), scale = 800 / 14, { x, y } = world.hits.at(-1);
  picture.setTransform(scale, 0, 0, scale, -Math.min(WIDE - 14, Math.max(0, x - 7)) * scale, -Math.min(HIGH - 8.4, Math.max(0, y - 4.2)) * scale);
  drawGround(picture, map);
  drawBattle(picture, world, { part: 1, effects, showAll: true, hasLabels: false });
}

useLanguage(draw);      // see language.js; every text is ready after this
drawPicture();
requestAnimationFrame(onFrame);     // the clock of everything that moves, in screen.js
const wanted = location.hash.slice(1);
if (wanted === 'mission') continueGame('campaign');
else if (isMode(wanted)) continueGame(wanted);
else draw();
