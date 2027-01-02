/*
  1560 Games Tower for Tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the two towers, and lets you aim and shoot.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here. Pulling back is in arcade-pull.js, smoke and flying bits in arcade-bits.js.
*/

const SOUNDS = {
  shoot:   { hiss: 260, time: .28, volume: .6 },
  thud:    { tone: [120, 60], time: .14, volume: .14, shape: 'triangle' },
  hit:     { tone: [190, 80], time: .12, volume: .16, shape: 'triangle' },
  crumble: { hiss: 500, time: .3, volume: .4 },
  crack:   { hiss: 1100, time: .2, volume: .4 },
  boom:    { hiss: 160, time: .5, volume: .9 },
  bell:    { tone: [1180, 1160], time: 1, volume: .09, shape: 'sine' },
  answer:  { tone: [392, 784], time: .4, volume: .07, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const VIEW = { width: 18.4, height: 26, ground: 2.2 };      // ground: how much of it you see
const boardSize = () => VIEW;
const startText = () => (game.seconds ? 'tapToGoOn' : 'dragToShoot');
const levelOf = ({ mode, level }) => MODES[mode].levels[level];

const nameOf = player => (game.place ? shortName(player) : game.world.computer ? t(player ? 'computerName' : 'you') : t('player', { n: player + 1 }));
const statusTexts = () => [nameOf(0), game.world.player ? '▶' : '◀', nameOf(1)];

function describeSaved({ mode, level, number, world }) {
  const name = MODES[mode].daily ? '' : (number ? t('journeyName', { n: number }) : t(level)) + ', ';
  return name + [0, 1].map(side => bellsLeft(world, side)).join(' \u2013 ');
}

function endTexts() {
  const { world } = game, { over, computer, shots, first } = world, left = [0, 1].map(side => bellsLeft(world, side));
  const title = over === 'draw' ? t('draw') : computer ? t(over ? 'computerWins' : 'youWin') : t('playerWins', { n: over + 1 });
  const why = left[0] && left[1] ? t('outOfShots', { n: MOST_SHOTS }) : over === 'draw' ? t('bothDown') : t('inShots', { n: shots[over] });
  return { title, big: game.number && over === 0 ? '★'.repeat(starsOf(world)).padEnd(3, '☆') : left.join(' \u2013 '), text: MODES[game.mode].daily && over === 0 ? `${why} ${bestDailyText()}` : why };
}
const bestDailyText = () => t('bestToday', { n: bestScore('daily') }) + '.';

const onSwipe = () => {};          // fingers and keys are handled below
const onTap = () => {};

/* ---------- Aiming ---------- */

let barrels = [-.7, -.7];          // where both cannons point now
let ball = 'iron';                 // what you shoot next
let keyAim = null;                 // aiming with the keyboard: { angle, power }, or null

const isYourTurn = () => canPlay() && canShoot(game.world) && !isComputerTurn(game.world);

// An angle as rules.js wants it: seen from the player. Who aims the wrong way shoots straight up or straight ahead.
function angleFrom(right, down) {
  const angle = Math.atan2(down, right * wayOf(game.world.player));
  return allowedAngle(angle > Math.PI / 2 ? 0 : angle);
}
const pulling = makePull({ aimOf: angleFrom, shoot: doShot });

function doShot(aim) {
  if (!isYourTurn()) return;
  const shot = { ...aim, ball: hasBall(game.world, ball) ? ball : 'iron' };
  pickBall('iron');
  if (game.place) arcadeOnline.say(shotLine(shot));
  else shoot(game.world, shot.angle, shot.power, shot.ball).forEach(react);
}

function pickBall(wanted) {
  ball = wanted;
  drawStock();
}
find('stock').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || !isYourTurn()) return;
  goOn();
  pickBall(button.dataset.ball);
});

// Four buttons under the board, with how many you still have. Only changes the page when something is different.
let shownStock = '';
function drawStock() {
  if (!game) return;
  const { world } = game, canPick = canShoot(world) && !isComputerTurn(world) && !game.finished && (!game.place || arcadeOnline.canAct());
  const owner = game.place?.seat ?? (world.computer ? 0 : world.player), key = JSON.stringify([ball, canPick, world.stocks[owner], language]);
  if (key === shownStock) return;
  shownStock = key;
  for (const button of find('stock').children) {
    const name = button.dataset.ball, left = world.stocks[owner][name];
    button.disabled = !canPick || left === 0;
    button.setAttribute('aria-pressed', name === ball);
    button.querySelector('small').textContent = left ?? '∞';
  }
}

// With the keyboard: left and right turn, up and down change the power, 1 to 4 pick a ball, Enter shoots
const keys = new Set();
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !isYourTurn()) return;
  const wanted = Object.keys(BALLS)[Number(event.key) - 1];
  if (wanted && hasBall(game.world, wanted)) { goOn(); pickBall(wanted); }
  if (event.key === 'Enter' && !event.target.closest('button') && keyAim && !isWaiting) { doShot(keyAim); return; }
  if (!Object.hasOwn(ARROW_KEYS, event.key)) return;
  goOn();
  keyAim ??= { angle: barrels[game.world.player], power: .6 };
  keys.add(event.key);
});
window.addEventListener('keyup', event => keys.delete(event.key));
window.addEventListener('blur', () => keys.clear());

/* ---------- Playing ---------- */

const SHOWS_AIM = .9;              // seconds that you see the computer aim
const LONGEST_THOUGHT = 4;         // seconds. After that it shoots the best it has found, for slow phones
let thought = null;                // what the computer is thinking, see computer.js
let showing = null;                // the shot it has picked, and how long it still waits with it
let ticks = 0;

function playStep(seconds) {
  const { world } = game;
  if (isComputerTurn(world) && canShoot(world)) return playComputer(world, seconds);
  if (keyAim && keys.size) {
    keyAim.angle = allowedAngle(keyAim.angle + (keys.has('ArrowRight') - keys.has('ArrowLeft')) * wayOf(world.player) * seconds * .5);
    keyAim.power = Math.max(0, Math.min(1, keyAim.power + (keys.has('ArrowUp') - keys.has('ArrowDown')) * seconds * .35));
  }
  return playDuel(world, seconds);
}

// First it thinks, then you see it aim for a moment
function playComputer(world, seconds) {
  if (!showing) {
    thought ??= { age: 0 };
    thought.age += seconds;
    thought.isHurried = thought.age > LONGEST_THOUGHT;
    const found = ++ticks % 2 === 0 && thinkStep(world, thought);
    if (found) showing = { ...found, wait: SHOWS_AIM, from: barrels[1] };
    return [];
  }
  showing.wait -= seconds;
  barrels[1] = showing.from + (showing.angle - showing.from) * Math.min(1, (1 - showing.wait / SHOWS_AIM) * 1.5);
  if (showing.wait > 0) return [];
  const events = shoot(world, showing.angle, showing.power, showing.ball);
  thought = showing = null;
  return events;
}

/* ---------- What you see of an event ---------- */

const DEBRIS = { stone: ['#a9aebb', '#868c9c', '#d5d9e4'], wood: ['#d9a05f', '#b87a3d', '#8a5a2b'], roof: ['#d4573b', '#a83e28', '#f0876c'] };
let trails = [null, null];         // the way of the last shot of each player, to correct your aim with
let quake = 0, owlHop = 0;         // the board shakes, and the owl jumps, for so long still

function onShow() {
  trails = [null, null];
  barrels = [-.7, -.7];
  thought = showing = keyAim = null;
  quake = owlHop = 0;
  keys.clear();
  pulling.letGo();
  clearBits();
  hideBanner();
  pickBall('iron');
  const { world } = game;
  if (!game.seconds && !world.computer && !game.place) showBanner(nameOf(world.player));
  if (game.number && !game.seconds) showBanner(t('journeyName', { n: game.number }), describeNumber(game.mode, game.number));
}

function onEvent(event) {
  const { type, x, y, angle, player, kind, wide, high } = event, { world } = game;
  if (type === 'shoot') {
    barrels[player] = angle;
    trails[player] = [{ x, y }];
    keyAim = null;
    smokeAt(x, y, { amount: 8, right: Math.cos(angle) * wayOf(player) * 2, down: Math.sin(angle) * 2, size: .35 });
  }
  if (type === 'puff') smokeAt(x, y);
  if (type === 'thud') bitsAt(x, y, ['#5fae57', '#8a6440'], { amount: 6 });
  if (type === 'crumble' || type === 'crack') bitsAt(x, y, DEBRIS[kind], { wide, high, amount: 14 });
  if (type === 'boom') {
    smokeAt(x, y, { amount: 16, size: .7, look: '255 190 90' });
    smokeAt(x, y, { amount: 10, size: .6, look: '90 80 100' });
    quake = .35;
  }
  if (type === 'bell') bitsAt(x, y, ['#ffd866', '#fff3c4', '#c98a1a'], { amount: 16, speed: 4 });
  if (type === 'bell' || type === 'boom') owlHop ||= .5;
  if (type === 'turn' && !world.computer && !game.place) showBanner(nameOf(world.player));
  if (type === 'answer') showBanner(t('answerNow'), nameOf(world.player));
  if (type === 'turn' || type === 'answer') saveGame();
}

/* ---------- Drawing ---------- */

const LOOKS = {
  light: { sky: ['#7cc4ee', '#fdf0d2'], far: '#b4cfc0', near: '#8fc08a', hill: '#6aa85f', hillEdge: '#4c8a47', grass: '#5fae57', earth: '#8a6440', owl: '#43307a' },
  dark:  { sky: ['#131737', '#4a3a6e'], far: '#2b2f58', near: '#26404a', hill: '#2f6b40', hillEdge: '#1f4d33', grass: '#2f6b40', earth: '#4b3524', owl: '#e9ddff' }
};
const MOON_LOOK = { sky: ['#0d0b24', '#2a2550'], far: '#45425f', near: '#5d5a78', hill: '#8a87a3', hillEdge: '#6b6886', grass: '#a9a6bd', earth: '#7d7a94', owl: '#e9ddff' };
const DARK = '#241a36', SIDES = ['#c9486a', '#2f6fc0'];
const BLOCKS = { stone: ['#b3b8c6', '#8c92a3', '#4b5060'], wood: ['#d9a05f', '#b87a3d', '#6b421d'], roof: ['#d4573b', '#a83e28', '#6b2415'] };

const lookNow = ({ rule }) => (rule.pull < GRAVITY ? MOON_LOOK : LOOKS[colours.isDark ? 'dark' : 'light']);
const sheet = document.createElement('canvas');            // the background does not move, so it is drawn once
let sheetKey = '';

// The owl of the logo looks on from the hill, with its mirror
const owlPictures = {};
function owlPicture(colour) {
  if (!owlPictures[colour]) {
    const picture = owlPictures[colour] = new Image();
    picture.onload = () => { if (view !== 'home') drawBoard(pen, 0); };
    picture.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="12 4 256 256" color="${colour}">${owl()}</svg>`);
  }
  return owlPictures[colour];
}

function drawBoard(pen, time) {
  const { world } = game, { width, height, ground } = VIEW, look = lookNow(world);
  const key = [canvas.width, canvas.height, look.sky[0], JSON.stringify(world.hill)].join();
  if (key !== sheetKey) {
    sheetKey = key;
    sheet.width = canvas.width; sheet.height = canvas.height;
    const back = sheet.getContext('2d');
    back.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    drawBackground(back, world, look);
  }
  pen.drawImage(sheet, 0, 0, width, height);
  pen.save();
  quake = Math.max(0, quake - time);
  const shake = isCalm.matches ? 0 : quake * .5;
  pen.translate(width / 2 + Math.sin(quake * 90) * shake, height - ground + Math.cos(quake * 70) * shake);
  const isAiming = isYourTurn() && !isWaiting, now = isAiming ? pulling.aim() ?? keyAim : null;
  if (now) { barrels[world.player] = now.angle; drawDots(pen, world, now); }
  trackBall(world);
  for (const { x, y } of trails[world.player] ?? []) disc(pen, 'rgb(255 255 255 / .55)', x, y, .08);
  drawOwl(pen, world, look, time);
  for (const body of world.bodies) drawBody(pen, body);
  for (const player of [0, 1]) drawCannon(pen, world, player, player === world.player ? now : null);
  drawBits(pen, time);
  drawCounts(pen, world);
  if (world.rule.wind) drawWind(pen, world);
  pen.restore();
  drawBanner(pen, time, width, height, .3);
  drawStock();
}

function drawBackground(pen, { hill, rule }, look) {
  const { width, height, ground } = VIEW, floor = height - ground, sky = pen.createLinearGradient(0, 0, 0, floor), isNight = look !== LOOKS.light;
  sky.addColorStop(0, look.sky[0]); sky.addColorStop(1, look.sky[1]);
  pen.fillStyle = sky; pen.fillRect(0, 0, width, height);
  if (isNight) for (let i = 0; i < 70; i++) disc(pen, `rgb(255 255 255 / ${.3 + seededRandom(3, i) * .5})`, seededRandom(5, i) * width, seededRandom(6, i) * floor * .8, .03 + seededRandom(7, i) * .04);
  if (rule.pull < GRAVITY) disc(pen, '#5aa5dc', 14.6, 4, 1.2);
  else if (isNight) { disc(pen, '#fdf0d2', 14.8, 3.6, 1); disc(pen, look.sky[0], 14.35, 3.35, .9); }
  else for (const [x, y, size] of [[3.5, 4.5, 1], [13.6, 7.2, .8], [9.5, 2.6, .65]]) for (const [right, down, part] of [[-1.1, .15, .6], [0, -.15, .9], [1, .1, .7]]) disc(pen, 'rgb(255 255 255 / .75)', x + right * size, y + down * size, part * size);
  disc(pen, look.far, 2, floor + 9, 12.5); disc(pen, look.far, 15.5, floor + 11, 14);
  disc(pen, look.near, 9, floor + 17.5, 18.8);
  pen.fillStyle = look.earth; pen.fillRect(0, floor, width, ground);
  pen.fillStyle = look.grass; pen.fillRect(0, floor, width, .4);
  if (!hill) return;
  pen.save();
  pen.translate(width / 2, floor);
  pen.beginPath(); pen.rect(-width, -height, width * 2, height + .2); pen.clip();
  pen.lineJoin = 'round'; pen.lineWidth = .16; pen.strokeStyle = look.hillEdge; pen.fillStyle = look.hill;
  pen.beginPath(); for (const [x, y] of hill) pen.lineTo(x, y); pen.closePath(); pen.fill(); pen.stroke();
  pen.restore();
}

function drawOwl(pen, { hill, bodies }, look, time) {
  const picture = owlPicture(look.owl), [x, y] = hill ? [(hill[0][0] + hill[1][0]) / 2, hill[0][1]] : [0, 0];
  // A ball that comes too close makes it jump
  if (bodies.some(({ kind, x: ballX, y: ballY }) => kind === 'ball' && Math.hypot(ballX - x, ballY - y + .8) < 1.6)) owlHop ||= .5;
  owlHop = Math.max(0, owlHop - time);
  if (picture.complete && picture.naturalWidth) pen.drawImage(picture, x - .8, y - 1.62 - Math.sin(owlHop / .5 * Math.PI) * 1.1, 1.7, 1.7);
}

function drawBody(pen, body) {
  const { kind, x, y, angle, wide, high, radius, gone } = body;
  if (kind === 'ground' || kind === 'hill') return;
  if (kind === 'ball') return drawBall(pen, body, x, y, radius);
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  if (kind === 'bell') drawBell(pen, body, gone);
  else drawBlock(pen, body, wide, high);
  pen.restore();
}

function drawBall(pen, { ball }, x, y, radius) {
  const high = -VIEW.height + VIEW.ground;
  if (y < high) {
    // Above the picture: an arrow shows where
    pen.fillStyle = '#ffffff'; pen.beginPath(); pen.moveTo(x, high + .25); pen.lineTo(x + .35, high + .85); pen.lineTo(x - .35, high + .85); pen.fill();
    return;
  }
  disc(pen, DARK, x, y, radius);
  disc(pen, ball === 'bomb' ? '#7a2c3f' : '#4a4163', x, y, radius - .07);
  if (ball === 'bomb') disc(pen, '#ffd866', x + radius * .6, y - radius * .8, .13);
  disc(pen, 'rgb(255 255 255 / .5)', x - radius * .35, y - radius * .4, radius * .2);
}

// The corners of a shape, a bit smaller for what is inside the edge
function outline(pen, shape, size = 1) {
  pen.beginPath();
  for (const [x, y] of shape) pen.lineTo(x * size, y * size);
  pen.closePath();
}

function drawBell(pen, { shape, wide, high }, gone) {
  if (gone !== null) { pen.globalAlpha = Math.max(0, 1 - gone * 1.7); pen.scale(1 + gone * .6, 1 + gone * .6); }
  const bottom = shape[2][1], top = shape[0][1];
  disc(pen, DARK, 0, bottom - .02, .15);
  pen.fillStyle = '#f2b624'; pen.strokeStyle = DARK; pen.lineWidth = .08; pen.lineJoin = 'round';
  pen.beginPath();
  pen.moveTo(-wide / 2 + .04, bottom - .08);
  pen.quadraticCurveTo(-wide * .3, bottom - high * .25, -wide * .27, top + high * .35);
  pen.quadraticCurveTo(-wide * .24, top + .04, 0, top + .04);
  pen.quadraticCurveTo(wide * .24, top + .04, wide * .27, top + high * .35);
  pen.quadraticCurveTo(wide * .3, bottom - high * .25, wide / 2 - .04, bottom - .08);
  pen.closePath(); pen.fill(); pen.stroke();
  pen.fillStyle = '#fff3c4'; pen.fillRect(-wide * .14, top + high * .3, .08, high * .38);
}

function drawBlock(pen, body, wide, high) {
  const { kind, shape, damage, id } = body, [look, light, edge] = BLOCKS[kind], line = .07;
  pen.lineJoin = 'round';
  if (kind === 'roof') {
    outline(pen, shape); pen.fillStyle = edge; pen.fill();
    outline(pen, shape, .9); pen.fillStyle = look; pen.fill();
    pen.strokeStyle = light; pen.lineWidth = .07; pen.beginPath();
    for (const part of [.3, .55]) { const y = shape[2][1] - high * part, half = wide / 2 * (1 - part) * .8; pen.moveTo(-half, y); pen.lineTo(half, y); }
    pen.stroke();
  } else {
    pen.fillStyle = edge; pen.fillRect(-wide / 2, -high / 2, wide, high);
    pen.fillStyle = look; pen.fillRect(-wide / 2 + line, -high / 2 + line, wide - line * 2, high - line * 2);
    pen.strokeStyle = light; pen.lineWidth = .06; pen.beginPath();
    if (kind === 'wood') {
      if (wide > high) { pen.moveTo(-wide * .38, 0); pen.lineTo(wide * .3, 0); } else { pen.moveTo(0, -high * .38); pen.lineTo(0, high * .3); }
    } else { pen.moveTo(-wide * .3, -high * .2); pen.lineTo(-wide * .05, -high * .2); pen.moveTo(wide * .05, high * .22); pen.lineTo(wide * .32, high * .22); }
    pen.stroke();
  }
  if (damage > .15) drawCracks(pen, wide, high, damage, id);
}

// A block that was hit shows how close it is to breaking
function drawCracks(pen, wide, high, damage, id) {
  pen.strokeStyle = DARK; pen.lineWidth = .05;
  pen.beginPath();
  for (let i = 0; i < Math.ceil(damage * 4); i++) {
    const at = step => (seededRandom(id * 9 + i, step) - .5) * .8, isTall = high > wide, along = at(1);
    [-.44, -.12, .16, .44].forEach((aside, j) => {
      const bend = along + at(j + 2) * .22;
      pen[j ? 'lineTo' : 'moveTo']((isTall ? aside : bend) * wide, (isTall ? bend : aside) * high);
    });
  }
  pen.stroke();
}

function drawCannon(pen, world, player, now) {
  const { x, y, length } = CANNON, way = wayOf(player), hasShot = world.player === player && world.flight !== null, kick = hasShot && world.flight < .2 ? .3 * (1 - world.flight / .2) : 0;
  pen.save();
  pen.translate(-x * way, y);
  pen.scale(way, 1);                                        // the one on the right is the mirror
  pen.save();
  pen.rotate(barrels[player]);
  pen.translate(-kick, 0);
  pen.fillStyle = DARK; pen.beginPath(); pen.roundRect(-.6, -.48, length + .65, .96, .2); pen.fill();
  pen.fillStyle = SIDES[player]; pen.beginPath(); pen.roundRect(-.53, -.41, length + .51, .82, .15); pen.fill();
  pen.fillStyle = '#ffd866'; pen.fillRect(length - .32, -.41, .2, .82); pen.fillRect(-.2, -.41, .14, .82);
  pen.restore();
  disc(pen, DARK, 0, .42, .53); disc(pen, '#d9a05f', 0, .42, .44); disc(pen, DARK, 0, .42, .13);
  pen.strokeStyle = DARK; pen.lineWidth = .07; pen.beginPath();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; pen.moveTo(Math.cos(a) * .44, .42 + Math.sin(a) * .44); pen.lineTo(-Math.cos(a) * .44, .42 - Math.sin(a) * .44); }
  pen.stroke();
  pen.restore();
  if (!now) return;
  // How hard: a bar above the cannon
  const left = -x * way - 1.5;
  pen.fillStyle = 'rgb(36 26 54 / .75)'; pen.beginPath(); pen.roundRect(left, -3.6, 3, .5, .25); pen.fill();
  pen.fillStyle = now.power > .8 ? '#ff8fa8' : now.power > .4 ? '#ffd866' : '#7ff0c4';
  pen.beginPath(); pen.roundRect(left + .07, -3.53, Math.max(.36, 2.86 * now.power), .36, .18); pen.fill();
}

function drawDots(pen, world, { angle, power }) {
  lookAhead(world, angle, power, ball, levelOf(game).line).forEach(({ x, y }, i, all) => {
    pen.globalAlpha = 1 - i / all.length * .6;
    disc(pen, DARK, x, y, .16); disc(pen, '#ffffff', x, y, .11);
  });
  pen.globalAlpha = 1;
}

// The way of the last ball stays on the screen, so you can correct your aim
function trackBall(world) {
  const flying = ballsOf(world), middle = flying[Math.floor(flying.length / 2)], trail = trails[world.player], last = trail?.at(-1);
  if (!last || !middle || middle.hitAt !== null || Math.hypot(middle.x - last.x, middle.y - last.y) < .6) return;
  trail.push({ x: middle.x, y: middle.y });
}

// Under each tower its bells: gold is still there. In the middle which shot this is.
function drawCounts(pen, world) {
  for (const side of [0, 1]) {
    const all = world.bells[side], left = bellsLeft(world, side), gap = Math.min(.72, 4.6 / all), middle = -(TOWER_X - .2) * wayOf(side);
    for (let i = 0; i < all; i++) {
      const x = middle + (i - (all - 1) / 2) * gap, isThere = i < left;
      pen.fillStyle = isThere ? '#ffd24a' : 'rgb(20 12 30 / .4)';
      pen.beginPath(); pen.moveTo(x - .28, 1.5); pen.quadraticCurveTo(x - .17, 1.3, x - .17, 1.02); pen.arc(x, 1.02, .17, Math.PI, 0); pen.quadraticCurveTo(x + .17, 1.3, x + .28, 1.5); pen.fill();
      disc(pen, pen.fillStyle, x, 1.56, .09);
    }
  }
  pen.fillStyle = '#ffffff'; pen.textAlign = 'center'; pen.textBaseline = 'middle';
  const shot = Math.min(MOST_SHOTS, world.shots[world.player] + (canShoot(world) ? 1 : 0));
  writeFitting(pen, t('shotOf', { n: Math.max(1, shot), all: MOST_SHOTS }), 0, 1.3, 700, .62, 4);
}

function drawWind(pen, world) {
  const wind = world.flight === null ? windNow(world) : world.wind, part = wind / world.rule.wind, y = -VIEW.height + VIEW.ground + 1.7;
  pen.fillStyle = 'rgb(36 26 54 / .75)'; pen.beginPath(); pen.roundRect(-2.6, y - .55, 5.2, 1.1, .55); pen.fill();
  disc(pen, '#ffffff', 0, y, .1);
  const long = part * 2, way = Math.sign(part);
  pen.strokeStyle = '#7ff0c4'; pen.lineWidth = .2; pen.lineCap = pen.lineJoin = 'round';
  pen.beginPath(); pen.moveTo(0, y); pen.lineTo(long, y);
  pen.moveTo(long - way * .28, y - .26); pen.lineTo(long, y); pen.lineTo(long - way * .28, y + .26); pen.stroke();
}

startArcade();
