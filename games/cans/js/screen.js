/*
  1560 Games Tumbling Cans, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the fairground, and lets you aim and shoot.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  shoot:   { hiss: 320, time: .22, volume: .55 },
  bump:    { tone: [180, 100], time: .08, volume: .12, shape: 'triangle' },
  can:     { tone: [1500, 700], time: .16, volume: .05, shape: 'square' },
  glass:   { hiss: 5200, time: .3, volume: .35 },
  wood:    { hiss: 900, time: .22, volume: .5 },
  cleared: { tone: [523, 1046], time: .4, volume: .08, shape: 'triangle' },
  enough:  { tone: [300, 200], time: .3, volume: .06, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const VIEW = { width: 12.4, height: 15.5, ground: 1.5 };      // ground: how much of it you see
const boardSize = () => VIEW;
const startText = () => 'dragToShoot';
const isWithFriends = () => game.world.cards.length > 1;
// Against a friend on another phone: your total and that of your friend
const totalsText = () => { const [one, two] = game.world.cards.map(totalOf); return (game.place.seat ? [two, one] : [one, two]).join(' \u2013 '); };
const nameOf = player => (game.place ? shortName(player) : t('player', { n: player + 1 }));

function numberText({ number, course, amount }) {
  const all = standsIn({ course, amount });
  return all ? t('standOf', { n: number + 1, all }) : t('stand', { n: number + 1 });
}

// How many balls: used so far at this stand, or what is left of your stock
function statusTexts() {
  const { world } = game, { balls, stock, rule, player } = world, par = standOf(world, world.number).par;
  const middle = stock !== null ? '● ' + stock : rule.single ? world.tumbled : balls;
  return [isWithFriends() ? nameOf(player) : numberText(world), middle, isWithFriends() ? (game.place ? totalsText() + ' \u00b7 ' : '') + numberText(world) : par && !rule.wind && rule.pull === GRAVITY && rule.radius === RADIUS ? t('par', { n: par }) : t('cansLeft', { n: cansLeft(world) })];
}

const describeSaved = ({ mode, level, world }) => (MODES[mode].daily ? '' : t(level) + ', ') + numberText(world);

function endTexts() {
  const { cards, cleared, tumbled, rule, stock } = game.world, totals = cards.map(totalOf);
  if (isWithFriends()) {
    const best = Math.min(...totals), winners = totals.flatMap((total, i) => (total === best ? [i + 1] : []));
    return {
      title: winners.length === 1 ? t('playerWins', { n: winners[0] }) : t('shared', { names: winners.join(', ') }),
      big: totals.join(' \u2013 '), text: t('fewestWins')
    };
  }
  if (stock !== null) return { title: t('ballsGone'), big: t('standsDone', { n: cleared }) };
  if (rule.single) return { title: t('fairDone'), big: t('cans', { n: tumbled }) };
  return { title: t('fairDone'), big: t('balls', { n: totals[0] }) };
}

const onSwipe = () => {};          // fingers and keys are handled below
const onTap = () => {};

/* ---------- Aiming ----------
   Pull back anywhere on the screen and let go: the ball goes the other way.
   Pull further for a harder shot. Go back to where you began to change your mind.
   Close to the edge of the screen there is less room to pull. There a shorter pull is full power already. */

const FULL_PULL = 140, SHORTEST_FULL = 26, LEAST_PULL = 12, EDGE = 14;      // pixels
let aim = null;                    // { angle, power }, or null
let pull = null;                   // { pointer, x, y }
let barrel = -.7;                  // where the cannon points now

// How far the finger can go from here in this direction, before it reaches the edge of the screen
function roomFrom({ x, y }, right, down) {
  const far = Math.hypot(right, down), along = (place, way, size) => (Math.abs(way) < 1e-6 ? Infinity : ((way < 0 ? place : size - place) - EDGE) / Math.abs(way / far));
  return Math.min(along(x, right, innerWidth), along(y, down, innerHeight));
}
const fullPull = (from, right, down) => Math.max(SHORTEST_FULL, Math.min(FULL_PULL, roomFrom(from, right, down)));

const letGoOfAim = () => { aim = pull = null; };

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button') || !canPlay()) return;
  goOn();
  pull = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
});
window.addEventListener('pointermove', event => {
  if (pull?.pointer !== event.pointerId) return;
  const right = pull.x - event.clientX, down = pull.y - event.clientY, far = Math.hypot(right, down);
  aim = far < LEAST_PULL ? null : { angle: turnedRight(Math.atan2(down, right)), power: Math.min(1, (far - LEAST_PULL) / (fullPull(pull, -right, -down) - LEAST_PULL)) };
});
window.addEventListener('pointerup', event => {
  if (pull?.pointer !== event.pointerId) return;
  const wanted = aim;
  letGoOfAim();
  if (wanted && canPlay() && !isWaiting) doShot(wanted);
});
window.addEventListener('pointercancel', letGoOfAim);
window.addEventListener('blur', letGoOfAim);

// A finger that goes to the wrong side aims straight up or straight ahead, whichever is closer
const turnedRight = angle => (angle > Math.PI / 2 ? .25 : allowedAngle(angle));

function doShot({ angle, power }) {
  if (game.place) arcadeOnline.say(shotLine(angle, power));
  else shoot(game.world, angle, power).forEach(react);
}

// With the keyboard: left and right turn, up and down change the power, Enter shoots
const keys = new Set();
let keyAim = null;
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay()) return;
  if (event.key === 'Enter' && !event.target.closest('button') && keyAim && !isWaiting) doShot(keyAim);
  if (!Object.hasOwn(ARROW_KEYS, event.key)) return;
  goOn();
  keyAim ??= { angle: barrel, power: .6 };
  keys.add(event.key);
});
window.addEventListener('keyup', event => keys.delete(event.key));
window.addEventListener('blur', () => keys.clear());

function playStep(seconds) {
  if (keyAim) {
    keyAim.angle = allowedAngle(keyAim.angle + (keys.has('ArrowRight') - keys.has('ArrowLeft')) * seconds * .6);
    keyAim.power = Math.max(0, Math.min(1, keyAim.power + (keys.has('ArrowUp') - keys.has('ArrowDown')) * seconds * .4));
  }
  return playCans(game.world, seconds);
}

/* ---------- Small effects ---------- */

let bits = [], smoke = [], lastDots = null;     // glass and stars, clouds, and the way of the shot before

function onShow() {
  bits = [];
  smoke = [];
  lastDots = keyAim = null;
  keys.clear();
  letGoOfAim();
  hideBanner();
  lastPushes = new Map();
  if (isWithFriends() && !game.seconds) showBanner(nameOf(game.world.player));
}

function onEvent({ type, x, y, angle, balls, par }) {
  const { world } = game;
  if (type === 'shoot') {
    const { x: fromX, y: fromY } = CANNON;
    barrel = angle;
    lastDots = [];
    if (!isCalm.matches) for (let i = 0; i < 7; i++) smoke.push({ x, y, right: Math.cos(angle + (Math.random() - .5)) * 2, down: Math.sin(angle + (Math.random() - .5)) * 2, size: .2 + Math.random() * .25, age: 0 });
    lastDots.push({ x: fromX, y: fromY });
  }
  if (type === 'puff') for (let i = 0; i < 5; i++) smoke.push({ x, y, right: Math.random() * 2 - 1, down: -Math.random(), size: .25, age: 0 });
  if (type === 'can' || type === 'glass' || type === 'wood') {
    const looks = { can: ['#ffe27a', '#ffffff', '#ff8aa5'], glass: ['#d9f4ff', '#a8def5', '#ffffff'], wood: ['#d9a05f', '#b87a3d', '#8a5a2b'] }[type];
    if (!isCalm.matches) for (let i = 0; i < 12; i++) bits.push({ x: x + Math.random() * .6 - .3, y: y + Math.random() - .5, right: Math.random() * 6 - 3, down: -Math.random() * 5, look: looks[i % 3], age: 0 });
  }
  if (type === 'cleared') showBanner(t(balls === 1 ? 'oneBall' : 'allDown'), world.stock !== null ? t('moreBalls', { n: REWARD }) : balls === 1 ? '' : t('balls', { n: balls }) + (par ? `  \u00B7  ${t('par', { n: par })}` : ''));
  if (type === 'enough' && !world.rule.single) showBanner(t('nextOne'), t('balls', { n: balls }));
  if (type === 'turn') {
    lastDots = null;
    if (isWithFriends()) showBanner(nameOf(world.player));
    saveGame();
  }
}

/* ---------- Drawing ---------- */

const LOOKS = {
  light: { sky: ['#8fd3f5', '#e8f7ff'], hill: '#9ed08a', far: '#b9dfb0', grass: '#5fae57', earth: '#8a6440' },
  dark:  { sky: ['#131737', '#33386e'], hill: '#22423f', far: '#2a3a5a', grass: '#2f6b40', earth: '#4b3524' }
};
const MOON = { sky: ['#0d0b24', '#2a2550'], hill: '#5d5a78', far: '#45425f', grass: '#a9a6bd', earth: '#7d7a94' };
const DARK = '#241a36';
const PIECES = { wood: ['#d9a05f', '#b87a3d', '#6b421d'], stone: ['#a9aebb', '#868c9c', '#4b5060'], glass: ['rgb(190 235 255 / .55)', 'rgb(255 255 255 / .7)', '#5aa5c9'], steel: ['#5b6480', '#7d88a8', '#2b3044'] };
const CANS = [['#e5486d', '#ffd866'], ['#2f8fe0', '#ffffff'], ['#f0a323', '#ffffff'], ['#2fa866', '#ffe27a'], ['#9458d6', '#ffffff']];

const sheet = document.createElement('canvas');            // the background does not move, so it is drawn once
let sheetKey = '';

function drawBoard(pen, time) {
  const { world } = game, { width, height, ground } = VIEW, isMoon = world.rule.pull < GRAVITY;
  const key = [canvas.width, canvas.height, colours.isDark, isMoon].join();
  if (key !== sheetKey) {
    sheetKey = key;
    sheet.width = canvas.width; sheet.height = canvas.height;
    const back = sheet.getContext('2d');
    back.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    drawBackground(back, isMoon ? MOON : LOOKS[colours.isDark ? 'dark' : 'light'], isMoon);
  }
  pen.drawImage(sheet, 0, 0, width, height);
  pen.save();
  pen.translate(0, height - ground);
  const now = canShoot(world) && !isWaiting && (!game.place || arcadeOnline.canAct()) ? aim ?? keyAim : null;
  if (now) { barrel = allowedAngle(now.angle); drawDots(pen, world, now); }
  trackBall(world, time);
  drawTrail(pen);
  for (const body of world.bodies) drawBody(pen, body);
  drawCannon(pen, now);
  if (world.rule.wind) drawWind(pen, world);
  moveBits(pen, time);
  pen.restore();
  drawBanner(pen, time, width, height, .3);
}

function drawBackground(pen, look, isMoon) {
  const { width, height, ground } = VIEW, floor = height - ground, sky = pen.createLinearGradient(0, 0, 0, floor);
  sky.addColorStop(0, look.sky[0]); sky.addColorStop(1, look.sky[1]);
  pen.fillStyle = sky; pen.fillRect(0, 0, width, height);
  if (isMoon || colours.isDark) for (let i = 0; i < 60; i++) disc(pen, `rgb(255 255 255 / ${.3 + seededRandom(3, i) * .5})`, seededRandom(5, i) * width, seededRandom(6, i) * floor * .8, .025 + seededRandom(7, i) * .03);
  if (isMoon) disc(pen, '#5aa5dc', 9.8, 2.6, .8);
  disc(pen, look.far, 2, floor + 5.5, 8); disc(pen, look.far, 11, floor + 7, 9.2);
  disc(pen, look.hill, 7, floor + 9, 10);
  if (!isMoon) {
    // A tent far away, and little flags
    pen.fillStyle = '#c9486a'; pen.beginPath(); pen.moveTo(1.2, floor - 1.5); pen.lineTo(3, floor - 3.6); pen.lineTo(4.8, floor - 1.5); pen.fill();
    pen.fillStyle = '#f6e6d2'; pen.beginPath(); pen.moveTo(2.4, floor - 1.5); pen.lineTo(3, floor - 3.6); pen.lineTo(3.6, floor - 1.5); pen.fill();
    pen.fillStyle = '#f6e6d2'; pen.fillRect(1.4, floor - 1.5, 3.2, 1.6);
    pen.fillStyle = '#c9486a'; for (let i = 0; i < 4; i++) pen.fillRect(1.4 + i * .8, floor - 1.5, .4, 1.6);
    pen.strokeStyle = 'rgb(255 255 255 / .8)'; pen.lineWidth = .05;
    const drop = x => .5 + Math.sin(x / width * Math.PI) * 1.1;
    pen.beginPath(); for (let x = 0; x <= width + .1; x += .3) pen.lineTo(x, drop(x)); pen.stroke();
    for (let i = 0; i < 13; i++) {
      const x = .3 + i * .96, y = drop(x + .2);
      pen.fillStyle = ['#e5486d', '#ffd866', '#2f8fe0', '#2fa866'][i % 4];
      pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + .5, y); pen.lineTo(x + .25, y + .6); pen.fill();
    }
  }
  pen.fillStyle = look.earth; pen.fillRect(0, floor, width, ground);
  pen.fillStyle = look.grass; pen.fillRect(0, floor, width, .35);
}

function drawBody(pen, body) {
  const { kind, x, y, angle, wide, high, gone, radius, id } = body;
  if (kind === 'ground') return;
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  if (kind === 'ball') {
    disc(pen, DARK, 0, 0, radius); disc(pen, '#4a4163', 0, 0, radius - .06);
    pen.rotate(-angle); disc(pen, 'rgb(255 255 255 / .5)', -radius * .35, -radius * .4, radius * .2);
  } else if (kind === 'can') {
    const [look, band] = CANS[id % CANS.length];
    if (gone !== null) { pen.globalAlpha = Math.max(0, 1 - gone * 1.8); pen.scale(1 + gone * .5, 1 + gone * .5); }
    const left = -wide / 2, top = -high / 2;
    pen.fillStyle = DARK; pen.beginPath(); pen.roundRect(left, top, wide, high, .1); pen.fill();
    pen.fillStyle = '#d5d9e4'; pen.beginPath(); pen.roundRect(left + .05, top + .05, wide - .1, high - .1, .07); pen.fill();
    pen.fillStyle = look; pen.fillRect(left + .05, top + .17, wide - .1, high - .34);
    pen.fillStyle = band; pen.fillRect(left + .05, -.13, wide - .1, .26);
    pen.fillStyle = 'rgb(255 255 255 / .35)'; pen.fillRect(left + .13, top + .1, .1, high - .2);
  } else {
    const [look, light, edge] = PIECES[kind], line = .055;
    pen.fillStyle = edge; pen.beginPath(); pen.roundRect(-wide / 2, -high / 2, wide, high, .06); pen.fill();
    pen.fillStyle = look; pen.beginPath(); pen.roundRect(-wide / 2 + line, -high / 2 + line, wide - line * 2, high - line * 2, .04); pen.fill();
    pen.strokeStyle = light; pen.lineWidth = .05; pen.lineCap = 'round';
    pen.beginPath();
    const long = Math.max(wide, high), thick = Math.min(wide, high), isTall = high > wide;
    const mark = (along1, aside1, along2, aside2) => { pen.moveTo(isTall ? aside1 : along1, isTall ? along1 : aside1); pen.lineTo(isTall ? aside2 : along2, isTall ? along2 : aside2); };
    if (kind === 'wood') for (const aside of thick > .7 ? [-.28, 0, .28] : [0]) mark(-long * .38, thick * aside, long * .3, thick * aside);
    if (kind === 'glass') mark(-long * .3, -thick * .2, long * .05, -thick * .2);
    if (kind === 'stone') { mark(-long * .3, -thick * .2, -long * .12, -thick * .2); mark(long * .1, thick * .18, long * .32, thick * .18); }
    pen.stroke();
    if (kind === 'wood' && body.damage > .2) drawCracks(pen, body);
    if (kind === 'steel') for (const way of [-1, 1]) disc(pen, '#c7cee4', isTall ? 0 : way * (long / 2 - .16), isTall ? way * (long / 2 - .16) : 0, .055);
  }
  pen.restore();
}

// Wood that was hit shows how close it is to breaking
function drawCracks(pen, { wide, high, damage, id }) {
  const amount = Math.ceil(damage * 4);
  pen.strokeStyle = '#3d2410'; pen.lineWidth = .045; pen.lineJoin = 'round';
  pen.beginPath();
  for (let i = 0; i < amount; i++) {
    const at = way => (seededRandom(id * 9 + i, way) - .5) * .8, isTall = high > wide, along = at(1);
    [-.46, -.12, .16, .46].slice(0, i % 2 ? 3 : 4).forEach((aside, j) => {
      const bend = along + at(j + 2) * .22;
      pen[j ? 'lineTo' : 'moveTo']((isTall ? aside : bend) * wide, (isTall ? bend : aside) * high);
    });
  }
  pen.stroke();
}

function drawCannon(pen, now) {
  const { x, y, length } = CANNON, { world } = game, thick = Math.max(.42, world.rule.radius * 1.08), kick = world.flight !== null && world.flight < .2 ? .25 * (1 - world.flight / .2) : 0;
  pen.save();
  pen.translate(x, y);
  pen.save();
  pen.rotate(barrel);
  pen.translate(-kick, 0);
  pen.fillStyle = DARK; pen.beginPath(); pen.roundRect(-.62, -thick - .06, length + .67, thick * 2 + .12, .2); pen.fill();
  pen.fillStyle = '#c9486a'; pen.beginPath(); pen.roundRect(-.56, -thick, length + .55, thick * 2, .16); pen.fill();
  pen.fillStyle = '#ffd866'; pen.fillRect(length - .3, -thick, .2, thick * 2); pen.fillRect(-.2, -thick, .14, thick * 2);
  pen.restore();
  pen.fillStyle = '#6b421d'; pen.beginPath(); pen.moveTo(-.75, 1.15); pen.lineTo(-.2, -.05); pen.lineTo(.2, -.05); pen.lineTo(.75, 1.15); pen.fill();
  disc(pen, DARK, 0, .62, .54); disc(pen, '#d9a05f', 0, .62, .46); disc(pen, DARK, 0, .62, .13);
  pen.strokeStyle = DARK; pen.lineWidth = .07; pen.beginPath();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; pen.moveTo(Math.cos(a) * .46, .62 + Math.sin(a) * .46); pen.lineTo(-Math.cos(a) * .46, .62 - Math.sin(a) * .46); }
  pen.stroke();
  pen.restore();
  if (!now) return;
  // How hard: a small bar under the cannon
  pen.fillStyle = 'rgb(36 26 54 / .7)'; pen.beginPath(); pen.roundRect(.25, .62, 3, .42, .21); pen.fill();
  pen.fillStyle = now.power > .8 ? '#ff8fa8' : now.power > .4 ? '#ffd866' : '#7ff0c4';
  pen.beginPath(); pen.roundRect(.31, .68, Math.max(.3, 2.88 * now.power), .3, .15); pen.fill();
}

function drawDots(pen, world, { angle, power }) {
  const { line } = MODES[game.mode].levels[game.level];
  lookAhead(world, angle, power, line).forEach(({ x, y }, i, all) => {
    pen.globalAlpha = 1 - i / all.length * .6;
    disc(pen, DARK, x, y, .13); disc(pen, '#ffffff', x, y, .09);
  });
  pen.globalAlpha = 1;
}

// The way of the last ball stays on the screen, so you can correct your aim
function trackBall(world, time) {
  const ball = ballOf(world), last = lastDots?.at(-1);
  if (!time || !ball || world.flight > 2.5 || Math.hypot(ball.x - last?.x, ball.y - last?.y) < .5) return;
  lastDots?.push({ x: ball.x, y: ball.y });
}
function drawTrail(pen) {
  for (const { x, y } of lastDots?.slice(1) ?? []) disc(pen, 'rgb(255 255 255 / .5)', x, y, .06);
}

function drawWind(pen, world) {
  const wind = world.flight === null ? windNow(world) : world.wind, part = wind / world.rule.wind, middle = VIEW.width / 2, y = -VIEW.height + VIEW.ground + 2.6;
  pen.fillStyle = 'rgb(36 26 54 / .75)'; pen.beginPath(); pen.roundRect(middle - 2.2, y - .45, 4.4, .9, .45); pen.fill();
  pen.fillStyle = '#ffffff'; disc(pen, '#ffffff', middle, y, .08);
  const long = part * 1.7, way = Math.sign(part);
  pen.strokeStyle = '#7ff0c4'; pen.lineWidth = .16; pen.lineCap = pen.lineJoin = 'round';
  pen.beginPath(); pen.moveTo(middle, y); pen.lineTo(middle + long, y);
  pen.moveTo(middle + long - way * .22, y - .2); pen.lineTo(middle + long, y); pen.lineTo(middle + long - way * .22, y + .2); pen.stroke();
}

function moveBits(pen, time) {
  for (const cloud of smoke) {
    cloud.age += time; cloud.x += cloud.right * time; cloud.y += cloud.down * time;
    disc(pen, `rgb(255 255 255 / ${Math.max(0, .7 - cloud.age * 1.1)})`, cloud.x, cloud.y, cloud.size * (1 + cloud.age * 2));
  }
  smoke = smoke.filter(({ age }) => age < .6);
  for (const bit of bits) {
    bit.age += time; bit.down += 12 * time; bit.x += bit.right * time; bit.y += bit.down * time;
    pen.globalAlpha = Math.max(0, 1 - bit.age * 1.4);
    pen.fillStyle = bit.look; pen.fillRect(bit.x - .06, bit.y - .06, .13, .13);
  }
  pen.globalAlpha = 1;
  bits = bits.filter(({ age }) => age < .7);
}

startArcade();
