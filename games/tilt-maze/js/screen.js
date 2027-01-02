/*
  1560 Games Tilting maze, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the board. How you tilt it is in steering.js.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  tick: { tone: [900, 500], time: .04, volume: .025, shape: 'triangle' },
  knock: { tone: [420, 200], time: .07, volume: .07, shape: 'triangle' },
  fall: { tone: [420, 70], time: .5, volume: .09, shape: 'sine' },
  post: { tone: [523, 784], time: .2, volume: .07, shape: 'triangle' },
  star: { tone: [784, 1175], time: .16, volume: .06, shape: 'triangle' },
  home: { tone: [523, 1046], time: .5, volume: .09, shape: 'triangle' }
};

/* ---------- What arcade-screen.js asks ---------- */

const EDGE = .22;                  // the wooden frame around the maze, in squares
const boardSize = () => {
  const { cols, rows } = game.world.size;
  return { width: cols + 2 * EDGE, height: rows + 2 * EDGE };
};
const startText = () => (canTilt() ? (game.seconds ? 'tapToGoOn' : 'tapThenTilt') : 'dragToTilt');

function statusTexts() {
  const { rule, lives, number, falls, stars } = game.world, best = bestScore(game.mode, game.level);
  if (rule === 'trip') return [`● ${lives}`, t('maze', { n: number }), t('best', { n: best })];
  const left = rule === 'stars' ? `★ ${stars.filter(({ taken }) => taken).length}/${stars.length}` : t('falls', { n: falls });
  return [left, formatTime(Math.floor(game.seconds)), best ? t('best', { n: formatTime(best) }) : ''];
}

const describeSaved = ({ mode, level, seconds, world }) => {
  const far = mode === 'trip' ? t('maze', { n: world.number }) : formatTime(Math.floor(seconds));
  return MODES[mode].daily ? far : `${t(level)}, ${far}`;
};

function endTexts() {
  const { rule, number, falls } = game.world;
  if (rule === 'trip') return { title: t('noMarbles'), big: t('mazes', { n: number - 1 }) };
  return { title: t('arrived'), big: formatTime(game.seconds), text: `${falls ? t('falls', { n: falls }) + '.' : t('noFalls')} ${describeResult()}` };
}

const onSwipe = () => {};          // see steering.js
const onTap = () => {};

let tilt = { right: 0, down: 0 };
function playStep(seconds) {
  tilt = readTilt();
  const before = game.world.marbles.map(({ x, y }) => ({ x, y })), events = playMaze(game.world, tilt, seconds);
  game.world.marbles.forEach((marble, i) => rollSpots(i, marble.x - before[i].x, marble.y - before[i].y));
  return events;
}

const tiltBox = find('use-tilt');
tiltBox.checked = settings.tilt ??= true;
tiltBox.addEventListener('change', () => changeSetting('tilt', tiltBox.checked));

/* ---------- Small effects ---------- */

let rings = [];                    // circles that grow and fade away: { x, y, age, look }
let lean = { right: 0, down: 0 };  // the tilt that you see. It follows the real one a bit slower, that looks calmer.

function onShow() {
  rings = [];
  tilt = { right: 0, down: 0 };
  lean = { right: 0, down: 0 };
  letGo();
}

function onEvent({ type, x, y }) {
  if (type === 'next') fitBoard();                 // the next maze can have another size
  const look = { post: '#7ff0c4', star: '#ffd866', home: '#7ff0c4' }[type];
  if (look) rings.push({ x, y, age: 0, look });
}

/* ---------- The spots on a marble ----------
   They sit on a real ball in our imagination, and turn along when the marble rolls. That is how you see it roll. */

const SPOTS = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
const spots = [0, 1].map(() => SPOTS.map(spot => [...spot]));

function rollSpots(marble, right, down) {
  if (Math.hypot(right, down) > .3) return;        // back at a post after a fall: that is not rolling
  const [sinX, cosX, sinY, cosY] = [Math.sin(right / MARBLE), Math.cos(right / MARBLE), Math.sin(down / MARBLE), Math.cos(down / MARBLE)];
  for (const spot of spots[marble]) {
    let [x, y, z] = spot;
    [x, z] = [x * cosX + z * sinX, z * cosX - x * sinX];
    [y, z] = [y * cosY + z * sinY, z * cosY - y * sinY];
    const length = Math.hypot(x, y, z);            // against rounding, or the ball slowly grows
    spot[0] = x / length; spot[1] = y / length; spot[2] = z / length;
  }
}

/* ---------- Drawing ---------- */

// Wood stays wood in every theme, only darker in the dark
const WOOD = {
  light: { floor: '#e9c795', grain: '#dfb87f', frame: '#8a5230', wall: '#a5683c', top: '#c4854f', hole: '#2b1a12', rim: '#b98c56' },
  dark:  { floor: '#7d5a3a', grain: '#724f31', frame: '#3c2417', wall: '#4b2d1c', top: '#6b4329', hole: '#120a07', rim: '#5f4128' }
};
const MARBLES = [{ glass: '#2f7fe0', deep: '#123a7d', spot: '#bfe0ff' }, { glass: '#e5486d', deep: '#7d1232', spot: '#ffd0dc' }];

function circle(pen, look, x, y, radius) {
  pen.fillStyle = look;
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
}

function drawBoard(pen, time) {
  const { world } = game, { width, height } = boardSize(), wood = WOOD[colours.isDark ? 'dark' : 'light'];
  const { cols, rows } = world.size, follow = Math.min(1, time * 9), goal = isWaiting ? { right: 0, down: 0 } : tilt;
  lean.right += (goal.right - lean.right) * follow;
  lean.down += (goal.down - lean.down) * follow;
  leanBoard();

  drawOnce(pen, 'floor', world.holes, sheet => {
    sheet.fillStyle = wood.frame;
    sheet.fillRect(0, 0, width, height);
    sheet.translate(EDGE, EDGE);
    drawFloor(sheet, wood, cols, rows);
    for (const hole of world.holes) drawHole(sheet, wood, hole);
  });
  pen.save();
  pen.translate(EDGE, EDGE);
  world.posts.forEach((post, i) => drawPost(pen, post, i === 0));
  for (const star of world.stars) if (!star.taken) drawStar(pen, star.x, star.y, .24);
  drawFlag(pen, world.goal, world.stars.every(({ taken }) => taken));
  world.marbles.forEach((marble, i) => { if (marble.falling) drawMarble(pen, marble, i); });
  drawWalls(pen, wood, world.walls);
  world.marbles.forEach((marble, i) => { if (!marble.falling) drawMarble(pen, marble, i); });
  if (MODES[game.mode].isDark && !game.finished) drawNight(pen, cols, rows);

  for (const ring of rings) {
    ring.age += time;
    pen.globalAlpha = Math.max(0, 1 - ring.age * 1.8);
    pen.strokeStyle = ring.look;
    pen.lineWidth = .09;
    pen.beginPath();
    pen.arc(ring.x, ring.y, .3 + ring.age * 1.1, 0, 2 * Math.PI);
    pen.stroke();
  }
  pen.globalAlpha = 1;
  rings = rings.filter(({ age }) => age < .55);
  pen.restore();
}

// The whole board leans a little on the screen. Not when you tilt the phone: then it already does so for real.
function leanBoard() {
  const isStill = isCalm.matches || (canTilt() && !drag && !held.size);
  const [x, y] = isStill ? [0, 0] : [-lean.down * 11, lean.right * 11].map(angle => Math.round(angle * 10) / 10);
  const wanted = x || y ? `perspective(900px) rotateX(${x}deg) rotateY(${y}deg)` : '';
  if (canvas.dataset.lean !== wanted) { canvas.dataset.lean = wanted; canvas.style.transform = wanted; }
}

function drawFloor(pen, wood, cols, rows) {
  pen.fillStyle = wood.floor;
  pen.fillRect(0, 0, cols, rows);
  // The grain of the wood: thin wavy lines, that stay inside the floor
  pen.save();
  pen.beginPath();
  pen.rect(0, 0, cols, rows);
  pen.clip();
  pen.strokeStyle = wood.grain;
  pen.lineWidth = .035;
  pen.beginPath();
  for (let x = .22; x < cols; x += .37) {
    pen.moveTo(x, 0);
    for (let y = 0; y < rows; y += 1.5) pen.quadraticCurveTo(x + Math.sin(x * 9 + y) * .09, y + .75, x, y + 1.5);
  }
  pen.stroke();
  pen.restore();
}

function drawHole(pen, wood, { x, y }) {
  circle(pen, wood.rim, x, y, HOLE + .035);
  circle(pen, wood.hole, x, y, HOLE);
}

// A mint ring on the floor. It gets filled when you have been there.
function drawPost(pen, { x, y, reached }, isStart) {
  pen.strokeStyle = colours.isDark ? '#7ff0c4' : '#0f7a57';
  pen.lineWidth = .05;
  if (!isStart) pen.setLineDash(reached ? [] : [.13, .1]);
  pen.beginPath();
  pen.arc(x, y, .32, 0, 2 * Math.PI);
  if (reached) { pen.fillStyle = 'rgb(47 190 140 / .35)'; pen.fill(); }
  pen.stroke();
  pen.setLineDash([]);
}

function drawStar(pen, x, y, size) {
  pen.beginPath();
  for (let i = 0; i < 10; i++) {
    const far = i % 2 ? size * .45 : size, turn = i * Math.PI / 5;
    pen.lineTo(x + Math.sin(turn) * far, y - Math.cos(turn) * far);
  }
  pen.closePath();
  pen.fillStyle = '#ffd23e';
  pen.strokeStyle = '#8a5a00';
  pen.lineWidth = .05;
  pen.lineJoin = 'round';
  pen.stroke();
  pen.fill();
}

// Where you have to go. In "Stars" the flag is grey until you have them all.
function drawFlag(pen, { x, y }, isOpen) {
  pen.fillStyle = isOpen ? 'rgb(229 72 109 / .28)' : 'rgb(80 70 90 / .28)';
  pen.beginPath();
  pen.arc(x, y, .36, 0, 2 * Math.PI);
  pen.fill();
  pen.strokeStyle = colours.isDark ? '#fff' : '#3a2417';
  pen.lineWidth = .055;
  pen.lineCap = 'round';
  pen.beginPath();
  pen.moveTo(x - .1, y + .24);
  pen.lineTo(x - .1, y - .27);
  pen.stroke();
  pen.fillStyle = isOpen ? '#e5486d' : '#8d8798';
  pen.beginPath();
  pen.moveTo(x - .08, y - .28);
  pen.lineTo(x + .25, y - .14);
  pen.lineTo(x - .08, y);
  pen.fill();
}

// First the shadows, that move when the board leans, then the sides, then the lighter top
function drawWalls(pen, wood, walls) {
  const all = (sheet, look, width) => {
    sheet.lineCap = 'round';
    sheet.lineWidth = width;
    sheet.strokeStyle = look;
    sheet.beginPath();
    for (const { x1, y1, x2, y2 } of walls) { sheet.moveTo(EDGE + x1, EDGE + y1); sheet.lineTo(EDGE + x2, EDGE + y2); }
    sheet.stroke();
  };
  pen.save();
  pen.translate(-EDGE, -EDGE);                     // a sheet is as large as the whole board, with the frame
  pen.save();
  pen.translate(.05 - lean.right * .05, .07 - lean.down * .05);
  drawOnce(pen, 'shadows', walls, sheet => all(sheet, 'rgb(40 20 10 / .3)', WALL));
  pen.restore();
  drawOnce(pen, 'walls', walls, sheet => { all(sheet, wood.wall, WALL); all(sheet, wood.top, WALL * .45); });
  pen.restore();
}

function drawMarble(pen, marble, number) {
  const look = MARBLES[number], { falling } = marble;
  let { x, y } = marble, size = MARBLE;
  if (falling) {                                   // it slides to the middle of the hole and gets smaller
    const part = Math.min(1, falling.time / .35);
    x += (falling.x - x) * part;
    y += (falling.y - y) * part;
    size *= 1 - part * .55;
    pen.globalAlpha = 1 - part * .85;
  } else circle(pen, 'rgb(40 20 10 / .3)', x + .05 - lean.right * .05, y + .06 - lean.down * .05, size);

  const glass = pen.createRadialGradient(x - size * .35, y - size * .4, size * .1, x, y, size);
  glass.addColorStop(0, look.glass);
  glass.addColorStop(.6, look.glass);
  glass.addColorStop(1, look.deep);
  circle(pen, glass, x, y, size);
  for (const [right, down, up] of spots[number]) {
    if (up < .15) continue;                        // this spot is on the other side now
    pen.fillStyle = look.spot;
    pen.beginPath();
    // Near the edge you see a spot from the side, so it is narrower
    pen.ellipse(x + right * size * .8, y + down * size * .8, size * .26 * up, size * .26, Math.atan2(down, right), 0, 2 * Math.PI);
    pen.fill();
  }
  circle(pen, 'rgb(255 255 255 / .85)', x - size * .36, y - size * .42, size * .17);
  pen.globalAlpha = 1;
}

// Everything is dark, except around the marble. The dark is a second sheet with holes in it, laid over the first one.
const darkSheet = document.createElement('canvas'), darkPen = darkSheet.getContext('2d');

function drawNight(pen, cols, rows) {
  const scale = canvas.width / boardSize().width / 3;      // three times as coarse: nobody sees that in the dark
  darkSheet.width = Math.ceil(cols * scale);               // this also wipes the sheet
  darkSheet.height = Math.ceil(rows * scale);
  darkPen.setTransform(scale, 0, 0, scale, 0, 0);
  darkPen.fillStyle = 'rgb(14 8 30 / .985)';
  darkPen.fillRect(0, 0, cols, rows);
  darkPen.globalCompositeOperation = 'destination-out';    // from here on, drawing takes the dark away
  const glow = (x, y, radius, strength) => {
    const light = darkPen.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, `rgb(0 0 0 / ${strength})`);
    light.addColorStop(.6, `rgb(0 0 0 / ${strength * .85})`);
    light.addColorStop(1, 'rgb(0 0 0 / 0)');
    darkPen.fillStyle = light;
    darkPen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  for (const { x, y } of game.world.marbles) glow(x, y, 2.1, 1);
  glow(game.world.goal.x, game.world.goal.y, .8, .9);
  for (const { x, y } of game.world.posts) glow(x, y, .6, .6);
  pen.drawImage(darkSheet, 0, 0, darkSheet.width / scale, darkSheet.height / scale);
}

startArcade();
