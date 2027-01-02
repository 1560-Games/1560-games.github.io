/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-city.js: the view from headquarters: a city in 2096, at night and in the rain.
  The neon signs carry the names of companies in the game. A rival that you take over gets your colour.
  The towers stay where they are, so they are drawn once on a canvas of their own. What moves is drawn on top of that.
*/

const NEON = { rival: '#ff3d6e', supplier: '#ffb347', other: '#9a7bff', own: '#46f0d0' };
const SMALL_WINDOWS = ['#ffcf87', '#ffb35c', '#9fe8e0', '#f7e7c0'];

let city = null;                   // { key, picture, signs, lights, drops }

function buildCity(wide, high, sharp, taken) {
  const dice = makeDice(2096), picture = document.createElement('canvas'), signs = [], lights = [];
  Object.assign(picture, { width: wide * sharp, height: high * sharp });
  const pen = picture.getContext('2d'), ground = high;
  pen.scale(sharp, sharp);
  // The sky: nearly black above, and smog lit from below
  const sky = pen.createLinearGradient(0, 0, 0, high);
  for (const [at, colour] of [[0, '#05080f'], [.35, '#16253c'], [.7, '#6a2f45'], [1, '#d9642e']]) sky.addColorStop(at, colour);
  pen.fillStyle = sky; pen.fillRect(0, 0, wide, high);

  // Three rows of towers, from far to close by: each one darker, with bigger windows
  const rows = [{ colour: '#3d2c46', least: .3, most: .62, width: 20, pane: 1 }, { colour: '#1f1d33', least: .36, most: .8, width: 36, pane: 1.6 }, { colour: '#0a0c16', least: .18, most: .5, width: 58, pane: 2.4 }];
  rows.forEach(({ colour, least, most, width, pane }, row) => {
    for (let x = -width * dice.roll(); x < wide;) {
      const w = width * (.7 + dice.roll() * .8), h = high * (least + dice.roll() * (most - least)), top = ground - h;
      pen.fillStyle = colour; pen.fillRect(x, top, w, h);
      // Towers get narrower in steps, and some have a mast with a red lamp
      const step = w * (.15 + dice.roll() * .15), up = h * .12;
      pen.fillRect(x + step, top - up, w - 2 * step, up + 1);
      if (dice.roll() < .5) { pen.fillRect(x + w / 2 - .6, top - up - high * .09, 1.2, high * .09); lights.push({ x: x + w / 2, y: top - up - high * .09, phase: dice.roll() * 6 }); }
      for (let wy = top + pane * 2; wy < ground; wy += pane * 2.6) for (let wx = x + pane * 1.5; wx < x + w - pane * 2; wx += pane * 2.2) {
        if (dice.roll() > .22 + row * .03) continue;
        pen.globalAlpha = .25 + dice.roll() * (.3 + row * .15);
        pen.fillStyle = dice.pick(SMALL_WINDOWS); pen.fillRect(wx, wy, pane * 1.2, pane * 1.3);
      }
      pen.globalAlpha = 1;
      x += w + dice.roll() * width * .25;
    }
    // Smog between the rows
    if (row < 2) { const smog = pen.createLinearGradient(0, high * .35, 0, high); smog.addColorStop(0, 'rgb(255 120 60 / 0)'); smog.addColorStop(1, `rgb(255 120 60 / ${.3 - row * .1})`); pen.fillStyle = smog; pen.fillRect(0, 0, wide, high); }
  });

  // The signs: as many as there is room for. The rivals come first. The owl sits on the left and the meters are below.
  const names = [...RIVALS, ...COMPANY_IDS.filter(id => COMPANIES[id].type !== 'rival')], room = Math.floor(wide / 76);
  names.slice(0, Math.min(names.length, Math.max(5, room))).forEach((id, i, all) => {
    const isOwn = taken.includes(id), isUpright = i % 2 === 0;
    signs.push({ name: COMPANIES[id].name.toUpperCase(), colour: isOwn ? NEON.own : NEON[COMPANIES[id].type], isUpright, size: isUpright ? 8.5 : 10, x: wide * (.27 + .71 * (i + .5) / all.length), y: high * (isUpright ? .05 + dice.roll() * .06 : .22 + dice.roll() * .2), phase: dice.roll() * 50, isBroken: !isOwn && dice.roll() < .35 });
  });
  const drops = Array.from({ length: Math.round(wide / 4) }, () => ({ x: dice.roll(), y: dice.roll(), long: 6 + dice.roll() * 10, speed: .9 + dice.roll() * .8 }));
  return { picture, signs, lights, drops };
}

function drawSign(pen, { name, colour, isUpright, size, x, y, phase, isBroken }, time) {
  // A broken sign flickers now and then. Two sines that never meet are irregular enough.
  const isDim = isBroken && Math.sin(time * 2.1 + phase) + Math.sin(time * 5.3 + phase * 2) > 1.25;
  pen.save();
  pen.translate(x, y);
  pen.font = `700 ${size}px ui-monospace, "Roboto Mono", "DejaVu Sans Mono", Menlo, Consolas, monospace`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  const long = isUpright ? name.length * size * 1.02 + 6 : pen.measureText(name).width + 12, [w, h] = isUpright ? [size + 7, long] : [long, size + 8];
  const top = isUpright ? 0 : -h / 2;
  pen.fillStyle = 'rgb(6 8 16 / .86)'; pen.fillRect(-w / 2, top, w, h);
  pen.globalAlpha = isDim ? .3 : 1;
  pen.strokeStyle = pen.fillStyle = pen.shadowColor = colour;
  pen.shadowBlur = isDim ? 0 : 9; pen.lineWidth = 1;
  pen.strokeRect(-w / 2 + 1, top + 1, w - 2, h - 2);
  if (isUpright) [...name].forEach((letter, i) => pen.fillText(letter, 0, 4 + size * (.5 + i * 1.02)));
  else pen.fillText(name, 0, .5);
  pen.restore();
}

// time in seconds. With `isStill` nothing moves, for who asked the phone for less motion.
function drawCity(canvas, time, taken) {
  const wide = canvas.clientWidth, high = canvas.clientHeight, sharp = Math.min(2, devicePixelRatio || 1);
  if (!wide || !high) return;
  const key = [wide, high, sharp, taken.length].join();
  if (city?.key !== key) { city = { key, ...buildCity(wide, high, sharp, taken) }; Object.assign(canvas, { width: wide * sharp, height: high * sharp }); }
  const pen = canvas.getContext('2d');
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.drawImage(city.picture, 0, 0);
  pen.scale(sharp, sharp);

  // Two searchlights
  pen.globalCompositeOperation = 'lighter';
  for (const [x, pace, phase] of [[.22, .11, 0], [.8, .08, 2]]) {
    const angle = Math.sin(time * pace + phase) * .5, long = high * 1.3, tip = { x: wide * x + Math.sin(angle) * long, y: high - Math.cos(angle) * long };
    const beam = pen.createLinearGradient(wide * x, high, tip.x, tip.y);
    beam.addColorStop(0, 'rgb(150 220 255 / .2)'); beam.addColorStop(1, 'rgb(150 220 255 / 0)');
    pen.fillStyle = beam; pen.beginPath(); pen.moveTo(wide * x, high); pen.lineTo(tip.x - 16, tip.y); pen.lineTo(tip.x + 16, tip.y); pen.fill();
  }
  pen.globalCompositeOperation = 'source-over';

  for (const sign of city.signs) drawSign(pen, sign, time);
  for (const { x, y, phase } of city.lights) { pen.fillStyle = `rgb(255 70 60 / ${.35 + .6 * Math.max(0, Math.sin(time * 1.6 + phase))})`; circle(pen, x, y, 1.5); pen.fill(); }
  // Cargo drones on two lanes through the sky
  for (let i = 0; i < 6; i++) {
    const way = i % 2 ? 1 : -1, part = ((time * (.02 + i * .004) + i * .37) % 1 + 1) % 1, x = (way > 0 ? part : 1 - part) * (wide + 40) - 20, y = high * (.12 + i * .055) + Math.sin(time * .7 + i) * 2;
    pen.fillStyle = 'rgb(255 236 190 / .22)'; pen.fillRect(x - way * 12 - 5, y - .6, 10, 1.2);
    pen.fillStyle = way > 0 ? '#ffeec2' : '#ff6a5a'; circle(pen, x, y, 1.2); pen.fill();
  }
  pen.strokeStyle = 'rgb(170 205 225 / .3)'; pen.lineWidth = .8; pen.beginPath();
  for (const { x, y, long, speed } of city.drops) {
    const at = (y + time * speed) % 1 * (high + 20) - 20, left = (x + .04 * at / high) % 1 * wide;
    pen.moveTo(left, at); pen.lineTo(left + long * .12, at + long);
  }
  pen.stroke();
}
