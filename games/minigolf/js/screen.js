/*
  1560 Games Mini golf, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the hole, and lets you aim and shoot.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  hit:    { tone: [520, 260], time: .06, volume: .09, shape: 'triangle' },
  knock:  { tone: [300, 190], time: .05, volume: .06, shape: 'triangle' },
  splash: { hiss: 900, time: .4, volume: .35 },
  tunnel: { tone: [180, 420], time: .3, volume: .06, shape: 'sine' },
  cup:    { tone: [440, 880], time: .3, volume: .08, shape: 'triangle' },
  ace:    { tone: [523, 1568], time: .7, volume: .09, shape: 'triangle' },
  enough: { tone: [300, 200], time: .3, volume: .06, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

// The hole with some space around it. A small hole is drawn larger, but not much, or the ball would look very big.
const boardSize = () => {
  const { wide, high } = holeOf(game.world);
  return { width: Math.max(6.6, wide + 1), height: Math.max(9.5, high + 1) };
};
const startText = () => 'dragToShoot';
const isWithFriends = () => game.world.cards.length > 1;
// Against a friend on another phone: your total and that of your friend
const totalsText = () => { const [one, two] = game.world.cards.map(totalOf); return (game.place.seat ? [two, one] : [one, two]).join(' \u2013 '); };
const nameOf = player => (game.place ? shortName(player) : t('player', { n: player + 1 }));

function statusTexts() {
  const { world } = game, { number, strokes, player } = world;
  return [
    isWithFriends() ? nameOf(player) : t('holeOf', { n: number + 1, all: holesIn(world) }),
    strokes,
    isWithFriends() ? (game.place ? totalsText() + ' \u00b7 ' : '') + t('holeOf', { n: number + 1, all: holesIn(world) }) : t('par', { n: holeOf(world).par })
  ];
}

const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + t('holeOf', { n: world.number + 1, all: holesIn(world) });

// 3 over par is "+3"
const comparedToPar = difference => (difference > 0 ? `+${difference}` : difference < 0 ? `\u2212${-difference}` : '0');

function endTexts() {
  const { world } = game, totals = world.cards.map(totalOf);
  if (!isWithFriends()) {
    const par = parOf(world, world.cards[0].length);
    return { title: t('roundDone'), big: t('strokes', { n: totals[0] }), text: `${t('againstPar', { par, difference: comparedToPar(totals[0] - par) })} ${describeResult()}` };
  }
  const best = Math.min(...totals), winners = totals.flatMap((total, i) => (total === best ? [i + 1] : []));
  return {
    title: winners.length === 1 ? t('playerWins', { n: winners[0] }) : t('shared', { names: winners.join(' + ') }),
    big: totals.join(' \u2013 '), text: t('fewestWins')
  };
}

const onSwipe = () => {};          // fingers and keys are handled below
const onTap = () => {};

/* ---------- Aiming ----------
   Pull back anywhere on the screen, like a slingshot, and let go: the ball goes the other way.
   Pull further for a harder stroke. Go back to where you began to change your mind. */

const FULL_PULL = 150, LEAST_PULL = 14;      // pixels
let aim = null;                    // { angle, power }, or null
let pull = null;                   // { pointer, x, y }

const letGoOfAim = () => { aim = pull = null; };

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button') || !canPlay()) return;
  goOn();
  pull = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
});
window.addEventListener('pointermove', event => {
  if (pull?.pointer !== event.pointerId) return;
  const right = pull.x - event.clientX, down = pull.y - event.clientY, far = Math.hypot(right, down);
  aim = far < LEAST_PULL ? null : { angle: Math.atan2(down, right), power: Math.min(1, (far - LEAST_PULL) / (FULL_PULL - LEAST_PULL)) };
});
window.addEventListener('pointerup', event => {
  if (pull?.pointer !== event.pointerId) return;
  const wanted = aim;
  letGoOfAim();
  if (wanted && canPlay() && !isWaiting) doShot(wanted);
});
window.addEventListener('pointercancel', letGoOfAim);
window.addEventListener('blur', letGoOfAim);

function doShot({ angle, power }) {
  if (game.place) arcadeOnline.say(shotLine(game.world, angle, power));
  else shoot(game.world, angle, power).forEach(react);
}

// With the keyboard: left and right turn, up and down change the power, Enter shoots
const keys = new Set();
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || view === 'home' || !canPlay()) return;
  if (event.key === 'Enter' && !event.target.closest('button') && keyAim && !isWaiting) { doShot(keyAim); keyAim = null; }
  if (!Object.hasOwn(ARROW_KEYS, event.key)) return;
  goOn();
  keyAim ??= { angle: -Math.PI / 2, power: .4 };
  keys.add(event.key);
});
window.addEventListener('keyup', event => keys.delete(event.key));
window.addEventListener('blur', () => keys.clear());
let keyAim = null;

function playStep(seconds) {
  if (keyAim) {
    keyAim.angle += (keys.has('ArrowRight') - keys.has('ArrowLeft')) * seconds * 1.3;
    keyAim.power = Math.max(0, Math.min(1, keyAim.power + (keys.has('ArrowUp') - keys.has('ArrowDown')) * seconds * .6));
  }
  return (game.place ? onlineMoves.step : playGolf)(game.world, seconds);
}

/* ---------- Small effects ---------- */

let rings = [], banner = null, trail = [];     // circles that grow, the words over the board, and where the ball just was

function onShow() {
  rings = [];
  trail = [];
  banner = keyAim = null;
  keys.clear();
  letGoOfAim();
  if (isWithFriends() && !game.seconds) banner = { big: nameOf(game.world.player), small: '', age: 0 };
}

function onEvent({ type, x, y, strokes, par }) {
  if (type === 'splash') rings.push({ x, y, age: 0, look: '#e6f6ff' }, { x, y, age: -.18, look: '#e6f6ff' });
  if (type === 'ace' || type === 'cup') rings.push({ x, y, age: 0, look: '#ffd866' });
  if (type === 'splash') banner = { big: t('water'), small: t('extraStroke'), age: 0 };
  if (type === 'cup' || type === 'ace' || type === 'enough') {
    const { cards, player } = game.world, card = cards[player], total = totalOf(card), difference = comparedToPar(total - parOf(game.world, card.length));
    banner = {
      big: type === 'ace' ? t('ace') : t('strokes', { n: strokes }),
      small: type === 'enough' ? t('enough') : `${t('par', { n: par })}  \u00B7  ${t('total', { n: total })} (${difference})`, age: 0
    };
  }
  if (type === 'turn') {
    trail = [];
    fitBoard();                                      // the next hole can have another size
    banner = isWithFriends() ? { big: nameOf(game.world.player), small: '', age: .5 } : null;
  }
}

/* ---------- Drawing ---------- */

const LOOKS = {
  light: { rough: '#3f8f55', dots: '#378149', grass: '#86cf78', stripe: '#7cc56e', sand: '#ecd49a', grains: '#cfb272', water: '#4aa5dc', wave: '#8fcdee', wall: '#ffffff', side: '#b9c2d6', belt: '#6fb765' },
  dark:  { rough: '#1c4430', dots: '#173a28', grass: '#3f8450', stripe: '#3a7a4a', sand: '#b89a62', grains: '#97793f', water: '#25658f', wave: '#4c8db8', wall: '#d9d3ea', side: '#6d6785', belt: '#2f6b40' }
};
const BALLS = ['#ffffff', '#ffd23e', '#ff8fa8', '#8fd0ff'];      // one for every player
const MACHINE = '#e5486d', DARK = '#241a36';

const disc = (pen, look, x, y, radius) => {
  pen.fillStyle = look;
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
};

// The ground does not change during a hole, so it is drawn once on a second sheet, and then copied for every picture
const groundSheet = document.createElement('canvas');
let groundKey = '';

function drawBoard(pen, time) {
  const { world } = game, { width, height } = boardSize(), hole = holeOf(world), look = LOOKS[colours.isDark ? 'dark' : 'light'];
  const left = (width - hole.wide) / 2, top = (height - hole.high) / 2;
  const key = [world.course, world.seed, world.number, canvas.width, canvas.height, colours.isDark].join();
  if (groundKey !== key) {
    groundKey = key;
    groundSheet.width = canvas.width;
    groundSheet.height = canvas.height;
    const groundPen = groundSheet.getContext('2d');
    groundPen.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    drawGround(groundPen, hole, look, left, top, width, height);
  }
  pen.drawImage(groundSheet, 0, 0, width, height);

  pen.save();
  pen.translate(left, top);
  drawSlopes(pen, hole, world.time);
  drawCup(pen, hole.cup, world);
  if (canShoot(world) && !isWaiting && (!game.place || arcadeOnline.canAct())) drawAim(pen, world);
  drawBall(pen, world, time);
  for (const mover of hole.movers) drawMover(pen, mover, world.time);
  drawFlag(pen, hole.cup, world);
  for (const ring of rings) {
    ring.age += time;
    if (ring.age < 0) continue;
    pen.globalAlpha = Math.max(0, 1 - ring.age * 1.6);
    pen.strokeStyle = ring.look;
    pen.lineWidth = .07;
    pen.beginPath();
    pen.arc(ring.x, ring.y, .15 + ring.age * 1.3, 0, 2 * Math.PI);
    pen.stroke();
  }
  pen.globalAlpha = 1;
  rings = rings.filter(({ age }) => age < .6);
  pen.restore();
  drawBanner(pen, time, width, height);
}

function drawGround(pen, hole, look, left, top, width, height) {
  pen.fillStyle = look.rough;
  pen.fillRect(0, 0, width, height);
  for (let i = 0; i < 150; i++) disc(pen, look.dots, seededRandom(7, i * 2) * width, seededRandom(7, i * 2 + 1) * height, .05);
  pen.translate(left, top);

  // All grass as one shape. Everything on it stays inside that shape.
  const shape = new Path2D();
  hole.map.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter === ' ') return;
    const corners = [['7', x, y], ['9', x + 1, y], ['3', x + 1, y + 1], ['1', x, y + 1]].filter(([name]) => name !== letter);
    corners.forEach(([, right, down], i) => (i ? shape.lineTo(right, down) : shape.moveTo(right, down)));
    shape.closePath();
  }));
  pen.save();
  pen.clip(shape);
  pen.fillStyle = look.grass;
  pen.fillRect(0, 0, hole.wide, hole.high);
  pen.fillStyle = look.stripe;
  for (let y = 0; y < hole.high; y += 2) pen.fillRect(0, y, hole.wide, 1);
  hole.map.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter === 's') {
      pen.fillStyle = look.sand;
      pen.fillRect(x - .01, y - .01, 1.02, 1.02);
      for (let i = 0; i < 7; i++) disc(pen, look.grains, x + seededRandom(x * 31 + y, i), y + seededRandom(y * 17 + x, i + 9), .035);
    } else if (letter === 'w') {
      pen.fillStyle = look.water;
      pen.fillRect(x - .01, y - .01, 1.02, 1.02);
      pen.strokeStyle = look.wave;
      pen.lineWidth = .06;
      pen.beginPath();
      pen.arc(x + .35, y + .45, .16, .2 * Math.PI, .8 * Math.PI);
      pen.arc(x + .65, y + .45, .16, .8 * Math.PI, .2 * Math.PI, true);
      pen.stroke();
    } else if (PUSHES[letter]) {
      pen.fillStyle = look.belt;
      pen.fillRect(x - .01, y - .01, 1.02, 1.02);
    }
  }));
  pen.restore();

  // A thin mat where you begin
  pen.fillStyle = 'rgb(255 255 255 / .35)';
  pen.beginPath();
  pen.roundRect(hole.tee.x - .42, hole.tee.y - .3, .84, .6, .1);
  pen.fill();
  if (hole.entrance) for (const { x, y } of [hole.entrance, hole.exit]) {
    disc(pen, look.side, x, y, .42);
    disc(pen, DARK, x, y, .33);
  }
  const lines = shift => {
    pen.beginPath();
    for (const { x1, y1, x2, y2 } of hole.walls) { pen.moveTo(x1, y1 + shift); pen.lineTo(x2, y2 + shift); }
    pen.stroke();
  };
  pen.lineCap = 'round';
  pen.lineWidth = EDGE * 2;
  pen.strokeStyle = 'rgb(10 30 20 / .25)'; lines(.14);
  pen.strokeStyle = look.side; lines(.06);
  pen.strokeStyle = look.wall; lines(0);
  for (const { x, y } of hole.posts) {
    disc(pen, 'rgb(10 30 20 / .25)', x + .03, y + .13, POST);
    disc(pen, look.side, x, y + .06, POST);
    disc(pen, look.wall, x, y, POST);
    disc(pen, MACHINE, x, y, POST * .6);
  }
}

// Arrows that move the way the slope pushes
function drawSlopes(pen, { map }, clock) {
  const shift = isCalm.matches || isWaiting ? 0 : clock * .6 % 1;
  pen.strokeStyle = 'rgb(255 255 255 / .6)';
  pen.lineWidth = .08;
  pen.lineCap = pen.lineJoin = 'round';
  map.forEach((row, y) => [...row].forEach((letter, x) => {
    const push = PUSHES[letter];
    if (!push) return;
    const [right, down] = push, middle = shift - .5;
    pen.save();
    pen.beginPath();
    pen.rect(x, y, 1, 1);
    pen.clip();
    pen.translate(x + .5, y + .5);
    pen.rotate(Math.atan2(down, right));
    pen.beginPath();
    for (const at of [middle, middle + 1]) { pen.moveTo(at - .12, -.2); pen.lineTo(at + .08, 0); pen.lineTo(at - .12, .2); }
    pen.stroke();
    pen.restore();
  }));
}

// With the rule "off the wall" the cup has a lid until the ball has touched something
function drawCup(pen, { x, y }, { rule, hasTouched }) {
  disc(pen, 'rgb(255 255 255 / .55)', x, y, CUP + .05);
  disc(pen, DARK, x, y, CUP);
  if (rule === 'bank' && !hasTouched) { disc(pen, '#ffb13d', x, y, CUP * .9); disc(pen, DARK, x, y, CUP * .25); }
}

function drawFlag(pen, { x, y }, { ball }) {
  // The flag gets out of the way when the ball is close
  pen.globalAlpha = Math.max(.25, Math.min(1, Math.hypot(ball.x - x, ball.y - y) - .5));
  pen.strokeStyle = '#ffffff';
  pen.lineWidth = .07;
  pen.beginPath();
  pen.moveTo(x, y);
  pen.lineTo(x, y - 1.25);
  pen.stroke();
  pen.fillStyle = MACHINE;
  pen.beginPath();
  pen.moveTo(x, y - 1.28);
  pen.lineTo(x + .6, y - 1.04);
  pen.lineTo(x, y - .8);
  pen.fill();
  pen.globalAlpha = 1;
}

function drawBall(pen, world, time) {
  const { ball, next, wait } = world, isSunk = next === 'water' && wait > 0;
  if (time && world.isRolling && !isCalm.matches) trail.push({ x: ball.x, y: ball.y });
  if (trail.length > 14 || (trail.length && !world.isRolling)) trail.shift();
  trail.forEach(({ x, y }, i) => disc(pen, `rgb(255 255 255 / ${i / trail.length * .22})`, x, y, BALL * .8));
  if (isSunk) return;
  const isIn = next === 'hole' && wait > 0 && Math.hypot(ball.x - holeOf(world).cup.x, ball.y - holeOf(world).cup.y) < .01;
  const size = isIn ? BALL * .8 : BALL;
  if (!isIn) disc(pen, 'rgb(10 30 20 / .3)', ball.x + .04, ball.y + .07, BALL);
  disc(pen, DARK, ball.x, ball.y, size + .025);
  disc(pen, BALLS[world.player], ball.x, ball.y, size);
  if (isIn) disc(pen, 'rgb(36 26 54 / .35)', ball.x, ball.y, size);
}

function drawMover(pen, mover, clock) {
  pen.lineCap = 'round';
  for (const [shift, look, width] of [[.13, 'rgb(10 30 20 / .25)', 2], [.06, '#8f2442', 2], [0, MACHINE, 2], [0, '#ff9db4', .6]]) {
    pen.strokeStyle = look;
    pen.lineWidth = EDGE * width;
    pen.beginPath();
    for (const { x1, y1, x2, y2 } of barsNow(mover, clock)) { pen.moveTo(x1, y1 + shift); pen.lineTo(x2, y2 + shift); }
    pen.stroke();
  }
  if (mover.kind === 'blades' && !mover.inner) { disc(pen, '#8f2442', mover.x, mover.y, .2); disc(pen, '#ffffff', mover.x, mover.y, .1); }
}

// Dots for where the ball will go, and a ring around the ball that shows how hard
function drawAim(pen, world) {
  const { x, y } = world.ball, now = aim ?? keyAim;
  if (!now) {                                      // a soft ring says: it is your turn
    pen.strokeStyle = 'rgb(255 255 255 / .75)';
    pen.lineWidth = .05;
    pen.beginPath();
    pen.arc(x, y, BALL + .16 + (isCalm.matches ? 0 : Math.sin(performance.now() / 260) * .05), 0, 2 * Math.PI);
    pen.stroke();
    return;
  }
  const { line } = MODES[game.mode].levels[game.level];
  lookAhead(world, now.angle, now.power, line).forEach((place, i, all) => {
    pen.globalAlpha = 1 - i / all.length * .7;
    disc(pen, DARK, place.x, place.y, .085);
    disc(pen, '#ffffff', place.x, place.y, .06);
  });
  pen.globalAlpha = 1;
  // The stick behind the ball goes back as you pull further
  const back = BALL + .15 + now.power * 1.1, right = Math.cos(now.angle), down = Math.sin(now.angle);
  pen.lineCap = 'round';
  for (const [look, width] of [[DARK, .2], [now.power > .8 ? '#ff8fa8' : now.power > .4 ? '#ffd866' : '#7ff0c4', .12]]) {
    pen.strokeStyle = look;
    pen.lineWidth = width;
    pen.beginPath();
    pen.moveTo(x - right * back, y - down * back);
    pen.lineTo(x - right * (back + .3 + now.power * .9), y - down * (back + .3 + now.power * .9));
    pen.stroke();
  }
}

// Large words over the board, for a moment
function drawBanner(pen, time, width, height) {
  if (!banner) return;
  banner.age += time;
  if (banner.age > 1.7) { banner = null; return; }
  // From here on we draw as if the board is 10 wide, so the words have the same size on every hole
  const scale = width / 10, middle = height / scale / 2, high = banner.small ? 2.3 : 1.6;
  pen.save();
  pen.scale(scale, scale);
  pen.globalAlpha = Math.min(1, banner.age * 6 + .2, (1.7 - banner.age) * 4);
  pen.fillStyle = 'rgb(36 26 54 / .86)';
  pen.beginPath();
  pen.roundRect(.6, middle - high / 2, 8.8, high, .4);
  pen.fill();
  pen.fillStyle = '#ffffff';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  write(pen, banner.big, middle - (banner.small ? .42 : 0), 800, .95);
  if (banner.small) write(pen, banner.small, middle + .55, 600, .52);
  pen.restore();
}

// Makes the letters smaller if the words do not fit
function write(pen, text, y, weight, size) {
  pen.font = `${weight} ${size}px ${colours.font}`;
  const wide = pen.measureText(text).width, room = 8;
  if (wide > room) pen.font = `${weight} ${size * room / wide}px ${colours.font}`;
  pen.fillText(text, 5, y);
}

startArcade();
