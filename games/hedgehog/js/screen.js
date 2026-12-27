/*
  1560 Games Hedgehog Walk, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the landscape, and turns swipes and taps into hops. The drawings are in drawings.js.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  hop:    { tone: [300, 420], time: .06, volume: .035, shape: 'triangle' },
  snack:  { tone: [660, 990], time: .12, volume: .05 },
  bump:   { tone: [240, 70], time: .35, volume: .1 },
  splash: { hiss: 900, time: .4, volume: .4 },
  home:   { tone: [523, 1046], time: .35, volume: .06 },
  stage:  { tone: [392, 1175], time: .7, volume: .06 },
  bell:   { tone: [980, 960], time: .12, volume: .03, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => ({ width: WIDTH, height: VISIBLE });
const startText = () => (game.seconds ? 'tapToGoOn' : 'tapOrSwipe');

function statusTexts() {
  const { lives, timeLeft, score, walk } = game.world;
  return [
    timeLeft !== null ? formatTime(Math.ceil(timeLeft)) : walk === 'crossing' ? t('livesLeft', { n: lives }) : t(game.level),
    score,
    t('best', { n: Math.max(bestScore(game.mode, game.level), score) })
  ];
}

const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + t('points', { n: world.score });

function endTexts() {
  const { over, score, walk, stage, furthest } = game.world;
  const far = walk === 'crossing' ? t('reachedStage', { n: stage }) : t('rows', { n: furthest });
  return { title: t('over_' + over), big: t('points', { n: score }), text: `${far}. ${describeResult()}` };
}

/* ---------- Hopping ----------
   A tap is a hop forward. A swipe during a hop is kept for right after it, so fast players lose nothing.
   While the game waits, at the start and after a pause, the first tap or swipe only sets it going:
   otherwise the hedgehog would hop into the traffic before you had a look. */

let wanted = null, angle = 0;      // the next hop, and which way the hedgehog looks
const ANGLES = { up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 };

function onSwipe(way, goesOn) {
  if (goesOn) return;
  if (isWaiting) return goOn();
  wanted = way;
}
const onTap = () => onSwipe('up', false);

function playStep(seconds) {
  if (wanted && !game.world.hedgehog.hop) {
    if (!game.world.hedgehog.hurt) {
      angle = ANGLES[wanted];
      if (hop(game.world, wanted)) playSound('hop');
    }
    wanted = null;
  }
  return playWalk(game.world, seconds);
}

/* ---------- Small effects ---------- */

let bits = [];                     // drops, stars and points that fly up: { x, row, right, up, age, look }

function onShow() {
  bits = [];
  wanted = null;
  angle = 0;
}

function onEvent({ type, x, row }) {
  if (type === 'home' || type === 'stage' || type === 'bump' || type === 'splash') angle = 0;
  if (type === 'over' || type === 'stage' || isCalm.matches) return;
  const look = { snack: '#e0436b', splash: '#d3edfb', bump: '#ffd866', home: '#7ff0c4' }[type];
  for (let i = 0; i < 9; i++) {
    const turn = i / 9 * 2 * Math.PI;
    bits.push({ x: x + .5, row, right: Math.cos(turn) * 1.8, up: Math.sin(turn) * 1.8, age: 0, look });
  }
}

/* ---------- Drawing ---------- */

// Row numbers go up and the canvas counts down, so this turns one into the other: the top of a row on the canvas
const topOf = row => VISIBLE - 1 - (row - game.world.camera);

let lastBell = 0;

function drawBoard(pen, time) {
  const { world } = game, { hedgehog, rows, first, camera } = world, look = COLOURS[colours.isDark ? 'dark' : 'light'];
  pen.fillStyle = look.hedge;                        // below the start there is only a hedge
  pen.fillRect(0, 0, WIDTH, VISIBLE);
  pen.lineCap = 'butt';
  const seen = rows.map((row, i) => [row, first + i]).filter(([, number]) => number > camera - 1 && number < camera + VISIBLE);

  for (const [row, number] of seen) {
    const y = topOf(number);
    if (row.kind === 'nests') { drawNests(pen, y, world.nests, look); continue; }
    drawGround(pen, row, number, y, rowAt(world, number + 1)?.kind, look);
    if (row.snack !== null) drawBeetle(pen, row.snack + .5, y + .5);
    for (const x of row.plants) drawPlant(pen, x + .5, y + .5, look, (x + number) % 3 === 0);
  }
  for (const [row, number] of seen) if (row.kind === 'water') drawThings(pen, row, number);
  if (hedgehog.hurt?.reason !== 'traffic') drawWalker(pen);
  for (const [row, number] of seen) if (row.kind !== 'water') drawThings(pen, row, number);
  if (hedgehog.hurt?.reason === 'traffic') drawWalker(pen);
  if (MODES[game.mode].isDark) drawDark(pen, seen);

  for (const bit of bits) {
    bit.age += time;
    pen.globalAlpha = Math.max(0, 1 - bit.age * 2);
    dot(pen, bit.look, bit.x + bit.right * bit.age, topOf(bit.row + bit.up * bit.age) + .5, .1);
  }
  pen.globalAlpha = 1;
  bits = bits.filter(({ age }) => age < .5);
}

function drawThings(pen, row, number) {
  const y = topOf(number);
  thingsNow(game.world, row).forEach(thing => {
    // The same car keeps the same colour, because it always has the same place in the row
    const place = row.things.findIndex(({ at, look }) => look === thing.look && Math.abs(mod(at + row.way * row.speed * game.world.time - .5 - thing.x, row.loop)) < .01);
    drawThing(pen, thing, y, row.way, CARS[(Math.max(0, place) * 2 + number) % CARS.length]);
  });
  if (row.kind === 'rail') drawLights(pen, row, y);
}

// The remainder that is closest to zero, so 19.99 in a loop of 20 gives -0.01
const mod = (value, loop) => value - Math.round(value / loop) * loop;

function drawLights(pen, row, y) {
  const wait = trainComesIn(game.world, row), warns = wait < TRAIN_WARNING, isLeft = Math.floor(game.world.time * 5) % 2 === 0;
  if (warns && wait > 0 && Math.abs(game.world.time - lastBell) > .4 && !isWaiting) { lastBell = game.world.time; playSound('bell'); }
  for (const x of [.12, WIDTH - .62]) {
    box(pen, '#231744', x, y - .12, .5, .28, .14);
    dot(pen, warns && isLeft ? '#ff5470' : '#6b2438', x + .14, y + .02, .1);
    dot(pen, warns && !isLeft ? '#ff5470' : '#6b2438', x + .36, y + .02, .1);
  }
}

function drawWalker(pen) {
  const { hedgehog, over } = game.world, { x, row } = placeNow(hedgehog), y = topOf(row) + .5, { hurt } = hedgehog;
  if (hurt?.reason === 'water') {                    // only rings are left
    pen.strokeStyle = '#d3edfb';
    pen.lineWidth = .06;
    for (const later of [0, .25]) {
      const age = hurt.time - later;
      if (age < 0 || age > .8) continue;
      pen.globalAlpha = 1 - age / .8;
      pen.beginPath();
      pen.arc(x + .5, y, .15 + age * .7, 0, 2 * Math.PI);
      pen.stroke();
    }
    pen.globalAlpha = 1;
    return;
  }
  if (hurt) {                                        // rolls up into a ball and is fine again soon
    drawBall(pen, x + .5, y, .38, isCalm.matches ? 0 : Math.min(hurt.time, .7) * 9);
    if (hurt.time > .3) for (let i = 0; i < 3; i++) {
      const turn = hurt.time * 4 + i * 2.1;
      dot(pen, '#ffd866', x + .5 + Math.cos(turn) * .5, y - .3 + Math.sin(turn) * .16, .07);
    }
    return;
  }
  if (over === 'behind') return;
  const height = hedgehog.hop ? Math.sin(hedgehog.hop.progress * Math.PI) : 0;
  dot(pen, 'rgb(12 6 32 / .2)', x + .5 + .06, y + .1 + height * .12, .34);
  drawHedgehog(pen, x + .5, y - height * .16, angle, 1 + height * .2);
}

// At night everything is dark, except around the hedgehog and in front of the traffic.
// The dark is a second sheet with holes in it, laid over the first one.
const darkSheet = document.createElement('canvas'), darkPen = darkSheet.getContext('2d');

function drawDark(pen, seen) {
  const scale = canvas.width / WIDTH / 3;            // three times as coarse: nobody sees that in the dark
  darkSheet.width = Math.ceil(WIDTH * scale);        // this also wipes the sheet
  darkSheet.height = Math.ceil(VISIBLE * scale);
  darkPen.setTransform(scale, 0, 0, scale, 0, 0);
  darkPen.fillStyle = 'rgb(12 6 32 / .93)';
  darkPen.fillRect(0, 0, WIDTH, VISIBLE);
  darkPen.globalCompositeOperation = 'destination-out';     // from here on, drawing takes the dark away
  const glow = (x, y, radius, strength) => {
    const light = darkPen.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, `rgb(0 0 0 / ${strength})`);
    light.addColorStop(.55, `rgb(0 0 0 / ${strength * .75})`);
    light.addColorStop(1, 'rgb(0 0 0 / 0)');
    darkPen.fillStyle = light;
    darkPen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  const { x, row } = placeNow(game.world.hedgehog);
  glow(x + .5, topOf(row) + .5, 3.1, 1);
  for (const [row, number] of seen) {
    if (!['road', 'path', 'rail'].includes(row.kind)) continue;
    for (const { x, length } of thingsNow(game.world, row)) glow(row.way === 1 ? x + length + .3 : x - .3, topOf(number) + .5, 1.3, .8);
    if (row.kind === 'rail' && trainComesIn(game.world, row) < TRAIN_WARNING) for (const x of [.4, WIDTH - .4]) glow(x, topOf(number), .7, .9);
  }
  pen.drawImage(darkSheet, 0, 0, darkSheet.width / scale, darkSheet.height / scale);
}

startArcade();
