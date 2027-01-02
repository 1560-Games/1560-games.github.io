/*
  1560 Games Clover and Clay, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the farm. One unit is one tile of the field.
  PICTURES holds a small picture of every product and animal, 1 wide and 1 high, with its middle at 0, 0.
*/

const DARK = '#3a2a26';
const LOOKS = {
  spring: { sky: ['#a9dcf5', '#e9f8ff'], hill: '#a8d67f', grass: '#7cc25a', edge: '#5da43f' },
  summer: { sky: ['#7cc9f2', '#dff5ff'], hill: '#b9d468', grass: '#8fbf4a', edge: '#6b9c35' },
  autumn: { sky: ['#c3cfe0', '#f6e6d2'], hill: '#d9a659', grass: '#a9a84c', edge: '#84803a' },
  winter: { sky: ['#b9c8dc', '#eef3f8'], hill: '#dfe9f2', grass: '#e4ecf3', edge: '#b5c4d4' }
};
const SOILS = ['#cfae88', '#a3764c', '#75502f'];           // poor, normal, rich
const WET = ['#97806b', '#6f5040', '#483129'];             // the same, with water
const TOP = 2.6, SIDE = .2;               // the sky and the meadow above the field, and the edge beside it

/* ---------- Drawing helpers ---------- */

const path = (pen, look, draw, edge = DARK, width = .05) => {
  pen.beginPath(); draw(pen); pen.closePath();
  if (look) { pen.fillStyle = look; pen.fill(); }
  if (edge) { pen.strokeStyle = edge; pen.lineWidth = width; pen.stroke(); }
};
const round = (pen, look, x, y, wide, high = wide, turn = 0, edge = DARK) => path(pen, look, () => pen.ellipse(x, y, wide, high, turn, 0, 2 * Math.PI), edge);
const stroke = (pen, look, width, draw) => { pen.beginPath(); draw(pen); pen.strokeStyle = look; pen.lineWidth = width; pen.stroke(); };
const leaf = (pen, look, x, y, long, angle) => {
  pen.save(); pen.translate(x, y); pen.rotate(angle);
  path(pen, look, () => { pen.moveTo(0, 0); pen.quadraticCurveTo(long * .45, -long * .4, long, 0); pen.quadraticCurveTo(long * .45, long * .4, 0, 0); }, DARK, .035);
  pen.restore();
};
const UP = -Math.PI / 2, GREEN = '#58b04a', DEEP = '#3b8a3f';

const PICTURES = {
  lettuce(pen) { round(pen, '#7ccf57', 0, .05, .38, .33); round(pen, '#a6e37c', 0, .02, .25, .22, 0, DEEP); stroke(pen, DEEP, .035, () => { pen.moveTo(0, .2); pen.lineTo(0, -.12); pen.moveTo(0, .08); pen.lineTo(-.12, -.04); pen.moveTo(0, .08); pen.lineTo(.12, -.04); }); },
  potato(pen) { round(pen, '#d9a863', -.1, .12, .29, .2, .3); round(pen, '#e6bb78', .12, -.08, .28, .21, -.35); for (const [x, y] of [[.05, -.12], [.2, -.05], [.13, .02]]) round(pen, '#a3763c', x, y, .022, .022, 0, null); },
  strawberry(pen) { path(pen, '#e93b4d', () => { pen.moveTo(0, .4); pen.bezierCurveTo(-.55, .02, -.36, -.3, 0, -.2); pen.bezierCurveTo(.36, -.3, .55, .02, 0, .4); }); for (const [x, y] of [[-.15, -.02], [0, .05], [.15, -.02], [-.08, .16], [.08, .16]]) round(pen, '#ffe08a', x, y, .024, .03, 0, null); for (const a of [-2.6, -1.57, -.55]) leaf(pen, GREEN, 0, -.2, .22, a); },
  pea(pen) { pen.save(); pen.rotate(-.5); path(pen, '#6cc24a', () => { pen.moveTo(-.42, 0); pen.quadraticCurveTo(0, -.32, .42, 0); pen.quadraticCurveTo(0, .32, -.42, 0); }); for (const x of [-.18, 0, .18]) round(pen, '#a9e87a', x, 0, .085, .085, 0, DEEP); pen.restore(); },
  courgette(pen) { pen.save(); pen.rotate(-.7); path(pen, '#3f9a45', () => pen.roundRect(-.4, -.12, .74, .25, .12)); stroke(pen, '#8fd67d', .035, () => { pen.moveTo(-.26, -.03); pen.lineTo(.2, -.03); pen.moveTo(-.2, .05); pen.lineTo(.12, .05); }); path(pen, '#c9d98a', () => pen.rect(.33, -.06, .11, .12)); pen.restore(); },
  tomato(pen) { round(pen, '#e8402c', 0, .06, .34, .31); round(pen, 'rgb(255 255 255 / .55)', -.14, -.05, .06, .05, 0, null); for (const a of [-2.7, -1.57, -.45]) leaf(pen, GREEN, 0, -.2, .2, a); },
  corn(pen) { round(pen, '#ffd24a', 0, -.06, .17, .35); stroke(pen, '#d99a1c', .03, () => { for (const y of [-.25, -.12, .01, .14]) { pen.moveTo(-.13, y); pen.lineTo(.13, y); } pen.moveTo(0, -.36); pen.lineTo(0, .2); }); leaf(pen, GREEN, 0, .42, .55, UP - .5); leaf(pen, GREEN, 0, .42, .55, UP + .5); },
  bean(pen) { for (const [x, turn] of [[-.13, 0], [.12, .25]]) { pen.save(); pen.translate(x, 0); pen.rotate(turn); stroke(pen, DARK, .2, () => { pen.moveTo(-.04, -.32); pen.quadraticCurveTo(.14, 0, -.04, .32); }); stroke(pen, '#5dbb4c', .12, () => { pen.moveTo(-.04, -.32); pen.quadraticCurveTo(.14, 0, -.04, .32); }); pen.restore(); } },
  beetroot(pen) { for (const a of [-.5, 0, .5]) leaf(pen, GREEN, 0, -.05, .42, UP + a); round(pen, '#a3275e', 0, .13, .25, .24); stroke(pen, DARK, .05, () => { pen.moveTo(0, .36); pen.lineTo(.03, .47); }); },
  pumpkin(pen) { round(pen, '#f08a24', -.2, .06, .2, .28); round(pen, '#f08a24', .2, .06, .2, .28); round(pen, '#ffa63d', 0, .06, .2, .3); path(pen, DEEP, () => pen.rect(-.05, -.38, .1, .15)); },
  leek(pen) { pen.save(); pen.rotate(.45); for (const a of [-.4, .4, 0]) leaf(pen, DEEP, 0, -.05, .44, UP + a); path(pen, '#f4f6e4', () => pen.roundRect(-.09, -.08, .18, .5, .07)); pen.restore(); },
  clover(pen) { stroke(pen, DEEP, .06, () => { pen.moveTo(0, 0); pen.quadraticCurveTo(.03, .25, -.08, .42); }); for (const a of [UP, UP + 2.09, UP - 2.09]) round(pen, '#4fb04a', Math.cos(a) * .19, Math.sin(a) * .19 - .04, .17, .17); },
  chicory(pen) { path(pen, '#fbf6d8', () => { pen.moveTo(0, -.45); pen.bezierCurveTo(.3, -.15, .26, .3, 0, .4); pen.bezierCurveTo(-.26, .3, -.3, -.15, 0, -.45); }); stroke(pen, '#d9cf6a', .05, () => { pen.moveTo(0, -.3); pen.quadraticCurveTo(-.17, 0, -.07, .3); pen.moveTo(0, -.3); pen.quadraticCurveTo(.17, 0, .07, .3); }); },
  sprouts(pen) { for (const [x, y] of [[-.17, .14], [.17, .14], [0, -.14]]) { round(pen, '#7cc24e', x, y, .2, .19); stroke(pen, DEEP, .035, () => { pen.moveTo(x, y + .12); pen.lineTo(x, y - .1); pen.moveTo(x, y); pen.lineTo(x - .09, y - .07); pen.moveTo(x, y); pen.lineTo(x + .09, y - .07); }); } },
  kale(pen) { stroke(pen, '#cfe3a0', .09, () => { pen.moveTo(0, .42); pen.lineTo(0, 0); }); for (const [x, y] of [[-.22, .02], [.22, .02], [-.13, -.2], [.13, -.2], [0, 0]]) round(pen, '#2f7f4a', x, y, .17, .16); },
  mustard(pen) { stroke(pen, DEEP, .06, () => { pen.moveTo(0, .42); pen.lineTo(0, -.1); pen.moveTo(0, .15); pen.lineTo(-.2, -.02); pen.moveTo(0, .15); pen.lineTo(.2, -.02); }); for (const [x, y] of [[0, -.2], [-.22, -.05], [.22, -.05]]) round(pen, '#ffd93b', x, y, .13, .13); },
  egg(pen) { path(pen, '#fff3df', () => { pen.moveTo(0, -.36); pen.bezierCurveTo(.36, -.3, .4, .36, 0, .36); pen.bezierCurveTo(-.4, .36, -.36, -.3, 0, -.36); }); },
  wool(pen) { round(pen, '#f4efe6', 0, 0, .35, .33); stroke(pen, '#b9ad9c', .045, () => { pen.arc(-.05, .05, .2, 3.4, 5.6); pen.moveTo(.2, .2); pen.arc(0, .16, .22, .3, 2.6); }); },
  milk(pen) { path(pen, '#dfe9f2', () => { pen.moveTo(-.12, -.4); pen.lineTo(.12, -.4); pen.lineTo(.12, -.22); pen.lineTo(.24, -.05); pen.lineTo(.24, .4); pen.lineTo(-.24, .4); pen.lineTo(-.24, -.05); pen.lineTo(-.12, -.22); }); path(pen, '#ffffff', () => pen.rect(-.24, .02, .48, .38)); path(pen, '#e5486d', () => pen.rect(-.15, -.46, .3, .1)); },
  honey(pen) { path(pen, '#f5a623', () => pen.roundRect(-.28, -.2, .56, .6, .12)); path(pen, '#fff3c9', () => pen.rect(-.2, 0, .4, .2), null); path(pen, '#c98a45', () => pen.rect(-.24, -.34, .48, .15)); },
  manure(pen) { path(pen, '#7a5230', () => { pen.moveTo(-.4, .32); pen.quadraticCurveTo(-.3, .05, -.16, 0); pen.quadraticCurveTo(-.05, -.32, .1, -.05); pen.quadraticCurveTo(.32, .02, .4, .32); }); stroke(pen, '#d9b45a', .04, () => { pen.moveTo(-.2, .16); pen.lineTo(-.03, .08); pen.moveTo(.05, .2); pen.lineTo(.22, .13); }); },
  sprinkler(pen) { path(pen, '#6f7a90', () => pen.rect(-.05, -.12, .1, .5)); path(pen, '#c7cfe0', () => pen.roundRect(-.22, -.2, .44, .13, .05)); path(pen, '#6f7a90', () => pen.rect(-.2, .33, .4, .09)); stroke(pen, '#4aa3e0', .05, () => { for (const way of [-1, 1]) { pen.moveTo(way * .24, -.24); pen.quadraticCurveTo(way * .38, -.4, way * .45, -.12); } pen.moveTo(0, -.26); pen.lineTo(0, -.42); }); },
  barrow(pen) { path(pen, '#3f9a45', () => { pen.moveTo(-.2, -.2); pen.lineTo(.42, -.2); pen.lineTo(.28, .14); pen.lineTo(-.08, .14); }); stroke(pen, DARK, .06, () => { pen.moveTo(-.2, -.2); pen.lineTo(-.46, -.12); pen.moveTo(-.05, .14); pen.lineTo(-.14, .38); }); round(pen, '#b9b4c8', .24, .26, .13); },
  hen(pen) { path(pen, '#ffffff', () => { pen.moveTo(-.38, -.2); pen.quadraticCurveTo(-.32, .3, .05, .28); pen.quadraticCurveTo(.3, .22, .24, -.2); pen.quadraticCurveTo(.14, -.38, .04, -.2); pen.quadraticCurveTo(-.1, .02, -.38, -.2); }); path(pen, '#e5383b', () => { pen.moveTo(.04, -.26); pen.lineTo(.08, -.42); pen.lineTo(.15, -.33); pen.lineTo(.22, -.42); pen.lineTo(.24, -.26); }); path(pen, '#ffb02e', () => { pen.moveTo(.25, -.2); pen.lineTo(.38, -.14); pen.lineTo(.25, -.09); }); round(pen, DARK, .16, -.18, .025, .025, 0, null); stroke(pen, '#e08a1c', .05, () => { pen.moveTo(-.04, .28); pen.lineTo(-.04, .42); pen.moveTo(.1, .27); pen.lineTo(.1, .42); }); },
  sheep(pen) { stroke(pen, DARK, .08, () => { for (const x of [-.22, .14]) { pen.moveTo(x, .2); pen.lineTo(x, .42); } }); for (const [x, y] of [[-.25, .02], [0, .1], [.15, .03], [-.1, -.12], [.08, -.12]]) round(pen, '#fbf7ee', x, y, .19); for (const [x, y] of [[-.18, .02], [.05, .02], [-.03, -.08]]) round(pen, '#fbf7ee', x, y, .18, .16, 0, null); round(pen, '#4a4048', .33, -.08, .13, .16, -.2); round(pen, '#ffffff', .36, -.12, .03, .03, 0, null); },
  cow(pen) { stroke(pen, DARK, .1, () => { for (const x of [-.28, .14]) { pen.moveTo(x, .15); pen.lineTo(x, .42); } }); path(pen, '#ffffff', () => pen.roundRect(-.42, -.2, .68, .42, .14)); round(pen, '#5b4a46', -.2, -.05, .12, .1, .3, null); round(pen, '#5b4a46', .08, .08, .1, .07, 0, null); path(pen, '#ffffff', () => pen.roundRect(.18, -.36, .24, .32, .09)); round(pen, '#f3a6b0', .32, -.09, .12, .08); round(pen, DARK, .3, -.23, .025, .025, 0, null); round(pen, '#f3a6b0', -.12, .23, .09, .05); },
  bees(pen) { for (const [y, wide] of [[.26, .36], [.08, .34], [-.1, .27], [-.25, .16]]) path(pen, '#e6b450', () => pen.roundRect(-wide, y - .09, wide * 2, .19, .09)); round(pen, DARK, 0, .2, .08, .08); round(pen, '#ffd93b', .36, -.26, .07, .05); stroke(pen, DARK, .03, () => { pen.moveTo(.36, -.31); pen.lineTo(.36, -.21); }); }
};

const picture = (pen, name, x, y, size) => { pen.save(); pen.translate(x, y); pen.scale(size, size); pen.lineCap = pen.lineJoin = 'round'; PICTURES[name](pen); pen.restore(); };

/* ---------- The farm ---------- */

let night = 0;                             // seconds that the night still takes
let bits = [];                             // drops, crumbs and coins that fly up

function burst(x, y, looks, many = 7) {
  if (isCalm.matches) return;
  for (let i = 0; i < many; i++) bits.push({ x: x + Math.random() * .5 - .25, y: y + Math.random() * .3 - .15, right: Math.random() * 1.6 - .8, down: -.6 - Math.random() * 1.2, look: looks[i % looks.length], age: 0 });
}
// A picture that goes up and fades, such as a harvest
const rise = (name, x, y, text) => bits.push({ x, y, right: 0, down: -1, name, text, age: 0 });

function drawBoard(pen, time) {
  const { world } = game, { width, height } = boardSize(), season = seasonOf(world, world.day), look = LOOKS[season];
  // The farm only changes when you do something
  drawOnce(pen, 'farm', JSON.stringify([world.seed, world.rule, world.day, world.tiles, world.animals, document.documentElement.lang]), sheet => {
    drawSky(sheet, world, look, width);
    sheet.translate(SIDE, TOP);
    world.tiles.forEach((tile, place) => drawTile(sheet, world, tile, place % world.rule.wide, Math.floor(place / world.rule.wide), look));
  });
  pen.lineCap = pen.lineJoin = 'round';
  pen.save();
  pen.translate(SIDE, TOP);
  if (cursor !== null) { pen.strokeStyle = '#ffffff'; pen.lineWidth = .08; pen.strokeRect(cursor % world.rule.wide + .06, Math.floor(cursor / world.rule.wide) + .06, .88, .88); }
  pen.restore();
  if (weatherOf(world, world.day) === 'rain') drawRain(pen, width, height, colours.clock += time);
  for (const bit of bits) {
    bit.age += time; if (!bit.name) bit.down += 5 * time;
    bit.x += bit.right * time; bit.y += bit.down * time;
    pen.globalAlpha = Math.max(0, 1 - bit.age * (bit.name ? .9 : 1.5));
    if (bit.name) {
      picture(pen, bit.name, bit.x, bit.y, .62);
      if (bit.text) { pen.font = `800 .4px ${colours.font}`; pen.textAlign = 'left'; pen.textBaseline = 'middle'; pen.strokeStyle = DARK; pen.lineWidth = .1; pen.fillStyle = '#ffffff'; pen.strokeText(bit.text, bit.x + .3, bit.y); pen.fillText(bit.text, bit.x + .3, bit.y); }
    } else { pen.fillStyle = bit.look; pen.beginPath(); pen.arc(bit.x, bit.y, .05, 0, 2 * Math.PI); pen.fill(); }
  }
  pen.globalAlpha = 1;
  bits = bits.filter(({ age, name }) => age < (name ? 1.1 : .65));
  if (night > 0) {
    night -= time;
    pen.fillStyle = `rgb(20 16 50 / ${Math.min(.8, night * 1.8)})`; pen.fillRect(0, 0, width, height);
  }
  drawBanner(pen, time, width, height, .35);
}

function drawSky(pen, world, look, width) {
  const weather = weatherOf(world, world.day), isGrey = weather !== 'sun', sky = pen.createLinearGradient(0, 0, 0, TOP - .8);
  sky.addColorStop(0, isGrey ? '#a9b4c4' : look.sky[0]); sky.addColorStop(1, look.sky[1]);
  pen.lineCap = pen.lineJoin = 'round';
  pen.fillStyle = sky; pen.fillRect(0, 0, width, TOP);
  pen.fillStyle = look.hill; pen.beginPath(); pen.ellipse(width * .3, TOP, width * .5, TOP * .62, 0, 0, 2 * Math.PI); pen.ellipse(width * .85, TOP, width * .4, TOP * .5, 0, 0, 2 * Math.PI); pen.fill();
  drawWeather(pen, weather, width * .47, .48, .8);
  drawHouse(pen, .95, 1.36);
  pen.fillStyle = look.grass; pen.fillRect(0, TOP - 1, width, boardSize().height);
  // Tomorrow, on a small sign
  const day = world.day + 1;
  if (daysLeft(world) > 0) {
    const wide = 1.5, left = width - wide - .15;
    path(pen, '#fff6e2', () => pen.roundRect(left, .12, wide, .74, .14));
    drawWeather(pen, weatherOf(world, day), left + wide - .4, .5, .52);
    pen.fillStyle = DARK; pen.textAlign = 'left'; pen.textBaseline = 'middle';
    pen.save(); writeFittingLeft(pen, t('tomorrow'), left + .12, .5, .64); pen.restore();
  }
  // The animals in the meadow. A drop above their heads: not looked after yet today.
  const { animals } = world, size = Math.min(.82, (width - .3) / Math.max(5, animals.length));
  animals.forEach((animal, i) => {
    const x = .2 + size * (i + .5), y = TOP - .44;
    picture(pen, animal.kind, x, y, size);
    if (needsCare(animal)) { round(pen, '#ffffff', x + size * .05, y - size * .66, .13, .13); path(pen, '#e5383b', () => { const [hx, hy] = [x + size * .05, y - size * .66 + .07]; pen.moveTo(hx, hy); pen.bezierCurveTo(hx - .15, hy - .08, hx - .06, hy - .19, hx, hy - .1); pen.bezierCurveTo(hx + .06, hy - .19, hx + .15, hy - .08, hx, hy); }, null); }
  });
}

function writeFittingLeft(pen, text, x, y, room) {
  pen.font = `700 .24px ${colours.font}`;
  const wide = pen.measureText(text).width;
  if (wide > room) pen.font = `700 ${.24 * room / wide}px ${colours.font}`;
  pen.fillText(text, x, y);
}

function drawHouse(pen, x, y) {
  path(pen, '#f7ede0', () => pen.rect(x - .7, y - .3, 1.4, .55));
  path(pen, '#c8553d', () => { pen.moveTo(x - .82, y - .28); pen.lineTo(x - .55, y - .78); pen.lineTo(x + .55, y - .78); pen.lineTo(x + .82, y - .28); });
  path(pen, '#8c4a38', () => pen.rect(x + .22, y - .95, .17, .26));
  path(pen, '#3f7d5a', () => pen.rect(x - .12, y - .13, .24, .38));
  for (const place of [-.47, .27]) path(pen, '#bfe3f2', () => pen.rect(x + place, y - .15, .2, .2));
}

function drawWeather(pen, kind, x, y, size) {
  pen.save(); pen.translate(x, y); pen.scale(size, size);
  const cloud = look => { for (const edge of [DARK, null]) for (const [cx, cy, r] of [[-.28, .05, .2], [0, -.08, .27], [.28, .05, .2], [0, .1, .22]]) { pen.beginPath(); pen.arc(cx, cy, r + (edge ? .05 : 0), 0, 2 * Math.PI); pen.fillStyle = edge ?? look; pen.fill(); } };
  if (kind === 'sun' || kind === 'cloud') {
    const [sx, sy] = kind === 'sun' ? [0, 0] : [.22, -.2];
    stroke(pen, '#f0a323', .07, () => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; pen.moveTo(sx + Math.cos(a) * .35, sy + Math.sin(a) * .35); pen.lineTo(sx + Math.cos(a) * .46, sy + Math.sin(a) * .46); } });
    round(pen, '#ffd23f', sx, sy, .27);
  }
  if (kind !== 'sun') cloud(kind === 'rain' ? '#9fb0c6' : '#ffffff');
  if (kind === 'rain') stroke(pen, '#2f8fe0', .08, () => { for (const cx of [-.25, 0, .25]) { pen.moveTo(cx, .38); pen.lineTo(cx - .06, .52); } });
  if (kind === 'snow') for (const cx of [-.25, 0, .25]) round(pen, '#ffffff', cx, .45, .06);
  pen.restore();
}

function drawRain(pen, width, height, clock) {
  if (isCalm.matches) return;
  stroke(pen, 'rgb(70 140 210 / .45)', .03, () => {
    for (let i = 0; i < 34; i++) {
      const x = seededRandom(3, i) * width, y = (seededRandom(4, i) * height + clock * 7) % height;
      pen.moveTo(x, y); pen.lineTo(x - .05, y + .28);
    }
  });
}

/* ---------- A tile ---------- */

function drawTile(pen, world, { ground, soil, crop, age, isWet, sprinkler }, x, y, look) {
  pen.save();
  pen.translate(x + .5, y + .5);
  pen.lineCap = pen.lineJoin = 'round';
  if (ground !== 'field') {
    pen.fillStyle = look.edge; pen.globalAlpha = .35; pen.beginPath(); pen.roundRect(-.47, -.47, .94, .94, .14); pen.fill(); pen.globalAlpha = 1;
    if (ground === 'stone') { round(pen, '#a9a6b8', -.05, .06, .33, .26); round(pen, '#c3c0d0', .14, .16, .2, .15); }
    else { const green = seasonOf(world, world.day) === 'winter' ? '#8fae9a' : DEEP; for (const [bx, by, r] of [[-.17, .08, .22], [.17, .1, .2], [0, -.1, .25]]) round(pen, green, bx, by, r); round(pen, '#e5486d', -.05, -.08, .05); round(pen, '#e5486d', .15, .08, .05); }
    pen.restore();
    return;
  }
  path(pen, (isWet ? WET : SOILS)[soil], () => pen.roundRect(-.47, -.47, .94, .94, .12), isWet ? '#2f7fc0' : 'rgb(58 42 38 / .5)', isWet ? .05 : .03);
  stroke(pen, 'rgb(40 25 20 / .28)', .035, () => { for (const line of [-.24, 0, .24]) { pen.moveTo(-.36, line); pen.lineTo(.36, line); } });
  if (soil === 2) for (const [sx, sy] of [[-.32, -.34], [.3, -.12], [-.1, .36], [.34, .34]]) round(pen, '#d9b45a', sx, sy, .025, .025, 0, null);
  if (sprinkler) PICTURES.sprinkler(pen);
  if (crop) drawCrop(pen, crop, age);
  pen.restore();
}

// Seeds, a small plant, a big one, and the ripe product
function drawCrop(pen, crop, age) {
  const { days } = CROPS[crop], part = age / days;
  if (part >= 1) {
    for (const a of [-1.1, -.4, .4, 1.1]) leaf(pen, DEEP, 0, .36, .42, UP + a);
    pen.save(); pen.translate(0, -.03); pen.scale(.88, .88); PICTURES[crop](pen); pen.restore();
    round(pen, '#ffffff', .33, -.33, .1, .1); stroke(pen, '#2fa866', .05, () => { pen.moveTo(.28, -.33); pen.lineTo(.32, -.29); pen.lineTo(.38, -.37); });
    return;
  }
  if (part === 0) { for (const [x, y] of [[-.2, -.12], [.2, -.12], [0, .12], [-.2, .24], [.2, .24]]) round(pen, '#f4e2b8', x, y, .045, .06); return; }
  const size = .2 + part * .32;
  const spots = part < .5 ? [[-.2, .05], [.2, .05], [0, .28]] : [[0, .3]];
  for (const [x, y] of spots) for (const a of part < .5 ? [-.7, .7] : [-1.2, -.6, 0, .6, 1.2]) leaf(pen, part < .5 ? '#7ccf57' : GREEN, x, y, size, UP + a);
}
