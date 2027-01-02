/*
  1560 Games Belfries and Bastions, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the map as an old map on parchment, with the towers, the roads and the soldiers.
  Every colour also has its own sign on its flags, for people who see colours differently.
*/

// main: roofs, flags and roads. dark: soldiers and numbers.
const TEAMS = [
  { main: '#4f86c6', dark: '#1d4a80' },        // blue, that is you
  { main: '#d9634f', dark: '#8f2619' },        // red
  { main: '#6aa84f', dark: '#2c5f1b' },        // green
  { main: '#e5b33c', dark: '#7d5600' }         // yellow
];
const NEUTRAL = { main: '#b5ab98', dark: '#5e5648' };
const teamOf = owner => TEAMS[owner] ?? NEUTRAL;
const SKY = 8;                        // extra room at the top, for the flags of the highest towers
const PARCHMENT = '#efe3c4', INK = '#54432a', STONE = '#f8f1de', WATER = '#a9cbd2';

function drawMap(pen, world, picked, clock) {
  const ahead = world.over === null ? world.left : 0;        // the rules go in larger steps than the drawing
  pen.save();
  drawOnce(pen, 'land', world.towers, sheet => { sheet.translate(0, SKY); drawLand(sheet, world); });
  pen.restore();
  pen.save();
  pen.translate(0, SKY);
  for (const road of world.roads) drawRoad(pen, world, road);
  for (const walker of world.walkers) drawWalker(pen, world, walker, ahead);
  drawPicked(pen, world, picked);
  // From top to bottom, so that a tower in front covers the one behind it
  world.towers.map((tower, i) => ({ tower, i })).sort((a, b) => a.tower.y - b.tower.y).forEach(({ tower, i }) => drawTower(pen, world, tower, i, clock));
  if (stormOf(world) > 1) drawStorm(pen, clock);
  world.towers.forEach((tower, i) => drawNumber(pen, world, tower, i));         // later, so that no flag covers a number
  pen.strokeStyle = INK;
  pen.lineWidth = .35;
  pen.beginPath();
  for (const { x, y, toX, toY, age } of world.arrows) {       // an arrow is a short line on its way
    const part = Math.min(1, age / .2), size = Math.hypot(toX - x, toY - y) || 1;
    const nowX = x + part * (toX - x), nowY = y + part * (toY - y);
    pen.moveTo(nowX, nowY);
    pen.lineTo(nowX - (toX - x) / size * 3, nowY - (toY - y) / size * 3);
  }
  pen.stroke();
  pen.restore();
}

/* ---------- The land ---------- */

function drawLand(pen, world) {
  pen.fillStyle = PARCHMENT;
  pen.fillRect(0, -SKY, WIDE, HIGH + SKY);
  // Little hills and trees, always in the same place on the same map
  for (let i = 0; i < 46; i++) {
    const x = 4 + seededRandom(world.seed, 9000 + i * 2) * 92, y = 5 + seededRandom(world.seed, 9001 + i * 2) * 130;
    if (world.ponds.some(pond => between(pond, { x, y }) < pond.size + 4) || world.towers.some(tower => between(tower, { x, y }) < 11)) continue;
    pen.strokeStyle = '#c4b184';
    pen.lineWidth = .4;
    pen.beginPath();
    if (i % 3) {                                              // a hill
      pen.moveTo(x - 3, y);
      pen.quadraticCurveTo(x - .5, y - 4, x + 2.4, y);
      pen.moveTo(x + 1, y - 1.2);
      pen.quadraticCurveTo(x + 2.5, y - 3, x + 4.4, y);
    } else {                                                  // a tree
      pen.moveTo(x, y);
      pen.lineTo(x, y - 1.6);
      pen.arc(x, y - 2.8, 1.2, Math.PI / 2, Math.PI * 2.5);
    }
    pen.stroke();
  }
  for (const { x, y, size } of world.ponds) {
    pen.beginPath();
    pen.ellipse(x, y, size, size * .92, 0, 0, Math.PI * 2);
    pen.fillStyle = WATER;
    pen.fill();
    pen.strokeStyle = '#5d8a94';
    pen.lineWidth = .5;
    pen.stroke();
    pen.lineWidth = .35;
    pen.beginPath();
    for (const [right, down] of [[-.45, -.3], [.15, 0], [-.35, .35]]) {       // waves
      pen.moveTo(x + right * size, y + down * size);
      pen.quadraticCurveTo(x + (right + .15) * size, y + (down - .14) * size, x + (right + .3) * size, y + down * size);
    }
    pen.stroke();
  }
}

// Dusk and rain. The rain stands still for people who want no movement.
function drawStorm(pen, clock) {
  pen.fillStyle = 'rgb(38 50 78 / .28)';
  pen.fillRect(0, -SKY, WIDE, HIGH + SKY);
  pen.strokeStyle = 'rgb(235 243 255 / .6)';
  pen.lineWidth = .35;
  pen.beginPath();
  for (let i = 0; i < 90; i++) {
    const fall = isCalm.matches ? 0 : clock * (70 + i % 5 * 8);
    const x = (i * 37.7) % (WIDE + 10), y = (i * 53.3 + fall) % (HIGH + SKY + 6) - SKY - 6;
    pen.moveTo(x, y);
    pen.lineTo(x - 1.2, y + 5);
  }
  pen.stroke();
}

/* ---------- Roads and soldiers ----------
   A road looks like a town wall seen from above: a light path between two rows of battlements. */

function drawRoad(pen, world, { from, to, age }) {
  const a = world.towers[from], b = world.towers[to], length = between(a, b), { main, dark } = teamOf(a.owner);
  // It is built in a moment, and stops halfway when the other tower builds one towards us
  const part = Math.min(findRoad(world, to, from) ? .5 : 1, age * 60 / length);
  const x = a.x + part * (b.x - a.x), y = a.y + part * (b.y - a.y);
  const line = (colour, width, dashes = []) => {
    pen.strokeStyle = colour;
    pen.lineWidth = width;
    pen.setLineDash(dashes);
    pen.beginPath();
    pen.moveTo(a.x, a.y);
    pen.lineTo(x, y);
    pen.stroke();
  };
  pen.lineCap = 'butt';
  line(dark, 4.6, [1.3, 1]);
  line(dark, 3.8);
  line(main, 3);
  pen.setLineDash([]);
  if (part >= 1) {                                            // an arrowhead, to see where it goes
    const right = (b.x - a.x) / length, down = (b.y - a.y) / length, tipX = b.x - right * 7.5, tipY = b.y - down * 7.5;
    pen.fillStyle = dark;
    pen.beginPath();
    pen.moveTo(tipX + right * 2, tipY + down * 2);
    pen.lineTo(tipX - right * 2 - down * 2.8, tipY - down * 2 + right * 2.8);
    pen.lineTo(tipX - right * 2 + down * 2.8, tipY - down * 2 - right * 2.8);
    pen.fill();
  }
}

function drawWalker(pen, world, walker, ahead) {
  const { x, y } = placeOnRoad(world, { ...walker, way: walker.way + WALK * ahead }), { main, dark } = teamOf(walker.owner);
  const size = walker.power > 1 ? 1.9 : 1.35;
  pen.fillStyle = dark;
  pen.strokeStyle = STONE;
  pen.lineWidth = .45;
  pen.beginPath();
  pen.arc(x, y, size, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  if (walker.power > 1) {                                     // somebody from the smithy, in armour
    pen.fillStyle = main;
    pen.fillRect(x - .35, y - 1.2, .7, 2.4);
    pen.fillRect(x - 1.2, y - .35, 2.4, .7);
  }
}

/* ---------- Towers ---------- */

function drawTower(pen, world, tower, i, clock) {
  const { x, y, kind, owner, count } = tower, { main, dark } = teamOf(owner);
  const high = count >= THIRD_ROAD ? 2 : count >= SECOND_ROAD ? 1 : 0;
  const box = (left, top, width, height, colour) => {
    pen.fillStyle = colour;
    pen.fillRect(left, top, width, height);
    pen.strokeRect(left, top, width, height);
  };
  const shape = (points, colour) => {
    pen.fillStyle = colour;
    pen.beginPath();
    points.forEach(([right, down]) => pen.lineTo(right, down));
    pen.closePath();
    pen.fill();
    pen.stroke();
  };
  pen.save();
  pen.translate(x, y);
  pen.fillStyle = '#dccda3';                                  // the ground it stands on
  pen.strokeStyle = owner === NOBODY ? '#a8987a' : dark;
  pen.lineWidth = owner === NOBODY ? .4 : .7;
  pen.beginPath();
  pen.ellipse(0, 1, 7, 5.6, 0, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.strokeStyle = INK;
  pen.lineWidth = .45;
  pen.lineJoin = 'round';
  pen.scale(1 + high * .1, 1 + high * .1);                    // a tower with more soldiers is larger

  if (kind === 'mill') {
    shape([[-3, 2], [-2, -6], [2, -6], [3, 2]], STONE);
    shape([[-2.3, -6], [0, -9], [2.3, -6]], main);
    pen.save();
    pen.translate(0, -6);
    pen.rotate(owner === NOBODY || isCalm.matches ? .5 : clock * 1.6 + i);
    for (let sail = 0; sail < 4; sail++) {
      pen.rotate(Math.PI / 2);
      box(.2, .6, 1.5, 4.8, STONE);
    }
    pen.restore();
  } else if (kind === 'smithy') {
    box(1.8, -8, 1.5, 4, STONE);                              // the chimney, with smoke
    if (owner !== NOBODY && !isCalm.matches) {
      pen.fillStyle = 'rgb(84 67 42 / .3)';
      for (const puff of [0, .5]) {
        const up = (clock * .5 + puff + i * .3) % 1;
        pen.beginPath();
        pen.arc(2.6 + up * 1.5, -8.6 - up * 4, .6 + up * .9, 0, Math.PI * 2);
        pen.fill();
      }
    }
    box(-4, -3, 8, 5, STONE);
    shape([[-4.8, -3], [-2.6, -6.6], [2.6, -6.6], [4.8, -3]], main);
    box(-1.3, -1.4, 2.6, 3.4, '#e38b3a');                     // the fire
  } else if (kind === 'bowmen') {
    box(-2.8, -6, 5.6, 8, STONE);
    for (const left of [-3.8, -1, 1.8]) box(left, -8.6, 2, 1.6, main);       // battlements
    box(-3.8, -7.4, 7.6, 1.8, main);
    pen.beginPath();                                          // a bow
    pen.arc(-.9, -2.6, 2, -1.1, 1.1);
    pen.closePath();
    pen.moveTo(-1.4, -2.6);
    pen.lineTo(2.2, -2.6);
    pen.stroke();
  } else {
    box(-2.6, -5.5, 5.2, 7.5, STONE);
    box(-3.1, -6.5, 6.2, 1.4, STONE);
    shape([[-2.9, -6.5], [-1.1, -9], [0, -12.4], [1.1, -9], [2.9, -6.5]], main);
    pen.fillStyle = INK;
    pen.beginPath();
    pen.arc(0, -3.2, 1.05, Math.PI, 0);
    pen.lineTo(1.05, -1.6);
    pen.lineTo(-1.05, -1.6);
    pen.fill();
  }
  if (owner !== NOBODY) drawFlag(pen, owner, kind === 'belfry' ? -12 : -8.5, main, dark);
  pen.restore();
}

// The number, and a dot for every road the tower may have. A full dot is a road that is there.
function drawNumber(pen, world, tower, i) {
  const { x, y, owner, count } = tower, { dark } = teamOf(owner), isHidden = world.rule === 'hidden' && owner !== 0;
  const text = isHidden ? '?' : String(count);
  pen.save();
  pen.translate(x, y + 5);
  if (owner === 1 && isTogether()) pen.rotate(Math.PI);       // the friend sits on the other side of the phone
  pen.fillStyle = dark;
  pen.strokeStyle = STONE;
  pen.lineWidth = .6;
  const wide = text.length > 1 ? 8.4 : 6.4;
  pen.beginPath();
  pen.roundRect(-wide / 2, -3, wide, 6, 2.6);
  pen.fill();
  pen.stroke();
  pen.fillStyle = '#fff';
  pen.font = `800 5px ${colours.font}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(text, 0, .3);
  pen.restore();
  if (owner === NOBODY || isHidden) return;
  const roads = roadsFrom(world, i).length, allowed = Math.max(roads, roadsAllowed(world, tower));
  for (let dot = 0; dot < allowed; dot++) {
    pen.beginPath();
    pen.arc(x + (dot - (allowed - 1) / 2) * 2.7, y + 10, .95, 0, Math.PI * 2);
    pen.fillStyle = dot < roads ? dark : STONE;
    pen.strokeStyle = dark;
    pen.lineWidth = .45;
    pen.fill();
    pen.stroke();
  }
}

// Blue is plain, red has a cross, green a stripe and yellow a dot
function drawFlag(pen, owner, top, main, dark) {
  pen.beginPath();
  pen.moveTo(0, top);
  pen.lineTo(0, top - 4.4);
  pen.stroke();
  pen.fillStyle = main;
  pen.fillRect(0, top - 4.4, 4.6, 3);
  pen.fillStyle = owner === 1 ? STONE : dark;
  if (owner === 1) { pen.fillRect(1.9, top - 4.4, .8, 3); pen.fillRect(0, top - 3.3, 4.6, .8); }
  if (owner === 2) pen.fillRect(0, top - 3.3, 4.6, .9);
  if (owner === 3) { pen.beginPath(); pen.arc(2.3, top - 2.9, .8, 0, Math.PI * 2); pen.fill(); }
  pen.strokeRect(0, top - 4.4, 4.6, 3);
}

/* ---------- What your fingers do ----------
   picked: { drags, chosen, cursor }, see screen.js */

function drawPicked(pen, world, { drags, chosen, cursor }) {
  const ring = (i, colour, width = .9) => {
    pen.strokeStyle = colour;
    pen.lineWidth = width;
    pen.beginPath();
    pen.ellipse(world.towers[i].x, world.towers[i].y + 1, 8.6, 7.2, 0, 0, Math.PI * 2);
    pen.stroke();
  };
  pen.lineCap = 'round';
  if (chosen !== null) ring(chosen, teamOf(world.towers[chosen].owner).dark, 1.4);
  if (cursor !== null && cursor !== chosen) { pen.setLineDash([2, 1.6]); ring(cursor, INK); pen.setLineDash([]); }
  for (const { from, over, x, y, trail } of drags) {
    if (from === null) {                                      // a cut through roads
      pen.strokeStyle = INK;
      pen.lineWidth = .8;
      pen.beginPath();
      for (const point of trail) pen.lineTo(point.x, point.y);
      pen.stroke();
      continue;
    }
    const a = world.towers[from], { dark } = teamOf(a.owner), goal = over === null ? { x, y } : world.towers[over];
    const why = over === null ? null : whyNoRoad(world, from, over), colour = why && why !== 'same' ? '#a01c1c' : dark;
    ring(from, dark, 1.4);
    if (over !== null) ring(over, colour, 1.4);
    pen.strokeStyle = colour;
    pen.lineWidth = 1.6;
    pen.setLineDash([2.4, 3]);
    pen.beginPath();
    pen.moveTo(a.x, a.y);
    pen.lineTo(goal.x, goal.y);
    pen.stroke();
    pen.setLineDash([]);
    if (colour !== dark) {                                    // a cross: no road possible
      const midX = (a.x + goal.x) / 2, midY = (a.y + goal.y) / 2;
      pen.beginPath();
      pen.moveTo(midX - 2.4, midY - 2.4); pen.lineTo(midX + 2.4, midY + 2.4);
      pen.moveTo(midX + 2.4, midY - 2.4); pen.lineTo(midX - 2.4, midY + 2.4);
      pen.stroke();
    }
  }
}
