/*
  Beams and balls, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  beams.js: works out the way of a beam through the box, and shows it as a moving light:
  - in the explanation, a pop-up with a small box where you can see the balls. It opens by itself before your first puzzle;
  - on the board when the puzzle is solved: your beams run once more, and a tap on the edge sends one again.
  While you play only the two ends of a beam light up. Its way would give the balls away.

  logic-screen.js calls drawBeamLayer() and showBeams() through LOOK in levels.js.

  A place in the box is [x, y]. The squares inside go from 1 to the width or height, and the edge around them is 0 and one
  more than that. The beams have the numbers of the puzzle: clockwise around the box, from the left square at the top.
*/

/* ---------- The way of a beam ---------- */

const UP = 0, RIGHT = 1, DOWN = 2, LEFT = 3;                    // one more is a quarter turn to the right
const stepFrom = ([x, y], direction) => [x + [0, 1, 0, -1][direction], y + [-1, 0, 1, 0][direction]];

// Where a beam starts and which way it goes
function startOfBeam({ w, h }, beam) {
  if (beam < w) return { place: [beam + 1, 0], direction: DOWN };
  if (beam < w + h) return { place: [w + 1, beam - w + 1], direction: LEFT };
  if (beam < 2 * w + h) return { place: [2 * w + h - beam, h + 1], direction: UP };
  return { place: [0, 2 * (w + h) - beam], direction: RIGHT };
}

// The number of the beam that starts at this place, or -1 if it is not on the edge
function beamAt({ w, h }, [x, y]) {
  const beams = Array.from({ length: 2 * (w + h) }, (_, beam) => beam);
  return beams.findIndex(beam => startOfBeam({ w, h }, beam).place.join() === `${x},${y}`);
}

// Gives { points, end }: the places where the light goes in a straight line to the next one, and how it ends:
// 'hit', 'back' if it comes out where it went in or cannot get in, or 'out'.
// The rules are those of fire_laser_internal() in ../../logic-engine/upstream/blackbox.c.
function wayOfBeam({ w, h, balls }, beam) {
  const isBall = ([x, y]) => balls.some(ball => ball[0] === x && ball[1] === y);
  const start = startOfBeam({ w, h }, beam), points = [start.place];
  let { place, direction } = start;
  const ahead = () => stepFrom(place, direction), besideAhead = turn => stepFrom(ahead(), (direction + turn) % 4);
  // Up to the ball, or to the edge of the box, but not all the way to the middle of the next square
  const partly = part => ahead().map((next, i) => place[i] + (next - place[i]) * part);

  if (isBall(ahead())) return { points: [...points, partly(.65)], end: 'hit' };
  if (isBall(besideAhead(LEFT)) || isBall(besideAhead(RIGHT))) return { points: [...points, partly(.5), start.place], end: 'back' };
  for (;;) {
    place = ahead();
    if (place[0] < 1 || place[0] > w || place[1] < 1 || place[1] > h) {
      return { points: [...points, place], end: place.join() === start.place.join() ? 'back' : 'out' };
    }
    for (;;) {                                                   // it can turn twice on the same square
      if (isBall(ahead())) return { points: [...points, place, partly(.65)], end: 'hit' };
      const turn = isBall(besideAhead(LEFT)) ? RIGHT : isBall(besideAhead(RIGHT)) ? LEFT : 0;
      if (!turn) break;
      points.push(place);
      direction = (direction + turn) % 4;
    }
  }
}

/* ---------- A moving light ----------
   A layer is an <svg> in which one unit is one square, with [0, 0] in the middle of the square at the top left. */

let lightNumber = 0;                                            // goes up with every new light, so the one before it stops

const wantsNoMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pathOf = points => 'M' + points.map(point => point.join(' ')).join('L');

// The same way, but without the middle of the squares at the edge: the number, dot or arrow there stays visible
function besideMarks({ points, end }) {
  const shorten = ([x, y], [nextX, nextY]) => [x + .3 * Math.sign(nextX - x), y + .3 * Math.sign(nextY - y)];
  const list = [shorten(points[0], points[1]), ...points.slice(1)];
  if (end !== 'hit') list[list.length - 1] = shorten(points.at(-1), points.at(-2));
  return { points: list, end };
}

function stopLight(layer) {
  lightNumber++;
  layer.innerHTML = '';
}

// Lets the light go along every way in turn, and then calls done().
// A way is { points, end, pause }, and `pace` is how many milliseconds one square takes.
function runLight(layer, ways, pace, done = () => {}) {
  const myNumber = ++lightNumber, [way, ...rest] = ways;
  if (!way) return done();
  layer.innerHTML = `<path class="light" d="${pathOf(way.points)}"/><circle class="spark" r=".15"/>`;
  const [line, spark] = layer.children, length = line.getTotalLength();
  line.style.strokeDasharray = length;
  const time = Math.max(300, length * pace);                    // a beam that cannot enter has a very short way
  const next = () => { if (myNumber === lightNumber) runLight(layer, rest, pace, done); };
  const reach = distance => {
    const { x, y } = line.getPointAtLength(distance);
    line.style.strokeDashoffset = length - distance;
    spark.setAttribute('cx', x);
    spark.setAttribute('cy', y);
  };
  const arrive = () => {
    reach(length);
    spark.classList.toggle('burst', way.end === 'hit');
    setTimeout(next, way.pause ?? 500);
  };
  if (wantsNoMotion()) return arrive();
  const start = performance.now();
  const move = now => {
    if (myNumber !== lightNumber) return;
    const distance = Math.max(0, now - start) / time * length;
    if (distance >= length) return arrive();
    reach(distance);
    requestAnimationFrame(move);
  };
  reach(0);
  requestAnimationFrame(move);
}

/* ---------- On the board ---------- */

let beamLayer = null;                                           // the <svg> on top of the board, made the first time
let lastTap = 0;                                                // the number of the last tap on the edge that we showed

// Reads the numbers that board_info() in ../../logic-engine/puzzles/blackbox.c puts in a row
function readBox() {
  const place = engine.boardInfo(), [w, h] = new Int32Array(engine.memory.buffer, place, 2), beams = 2 * (w + h);
  const [, , taps, beam, exit, ...list] = new Int32Array(engine.memory.buffer, place, 5 + beams + w * h);
  return {
    w, h, taps, beam, exit,                                     // the last beam that was tapped, and where it came out
    sent: list.slice(0, beams).flatMap((isSent, number) => (isSent ? [number] : [])),
    // There are only balls in this list when the puzzle is solved. They are your own, which give the same beams as the hidden ones
    balls: list.slice(beams).flatMap((isBall, cell) => (isBall ? [[cell % w + 1, Math.floor(cell / w) + 1]] : []))
  };
}

function makeBeamLayer() {
  find('picture').insertAdjacentHTML('afterend', '<svg id="beam-layer" aria-hidden="true"><g></g></svg>');
  beamLayer = find('beam-layer').firstChild;
  find('picture').addEventListener('click', tapBeam);           // comes after the touch, so the puzzle already knows it
  document.addEventListener('keyup', () => { if (canPlay()) showEnds(); });
  find('beams-button').addEventListener('click', () => { find('menu-dialog').close(); openLessons(); });
  find('next-lesson').addEventListener('click', () => {
    if (lesson + 1 < LESSONS.length) showLesson(lesson + 1); else find('beams-dialog').close();
  });
  find('lesson-list').addEventListener('click', ({ target }) => { if (target.dataset.lesson) showLesson(Number(target.dataset.lesson)); });
  find('beams-dialog').addEventListener('close', () => stopLight(find('lesson-light')));
}

// logic-screen.js calls this whenever the board may have changed
function drawBeamLayer() {
  if (!beamLayer) makeBeamLayer();
  const square = engine.squareSize(), picture = find('picture'), pixels = square * puzzlePixel;
  // In the puzzle's own pixels the middle of the square at the top left is one whole square from the corner
  find('beam-layer').setAttribute('viewBox',
    [hiddenLeft / square - 1, hiddenTop / square - 1, picture.clientWidth / pixels, picture.clientHeight / pixels].join(' '));
  const words = game.finished ? 'seeBeams' : 'legend', legend = document.querySelector('.legend');
  if (legend.dataset.text !== words) { legend.dataset.text = words; legend.textContent = t(words); }
  if (!settings.knowsBeams && canPlay() && !document.querySelector('dialog[open]')) openLessons();
}

// While you play: the light goes in, and a moment later it comes out. That always takes equally long, so it does not
// tell how far the beam went.
function showEnds() {
  const box = readBox(), { taps, beam, exit } = box;
  if (taps === lastTap || beam < 0) return;
  lastTap = taps;
  const way = (number, isOut) => {
    const { place, direction } = startOfBeam(box, number), edge = stepFrom(place, direction).map((next, i) => (place[i] + next) / 2);
    const outside = place.map((middle, i) => middle - (edge[i] - middle) * .8);
    return isOut ? [edge, outside] : [outside, edge];
  };
  const isHit = exit === -1, isBack = exit === -2;
  runLight(beamLayer, [
    { points: way(beam, false), end: isHit ? 'hit' : 'out', pause: isHit ? 450 : 250 },
    ...(isHit ? [] : [{ points: way(isBack ? beam : exit, true), end: 'out', pause: 300 }])
  ], 280, () => stopLight(beamLayer));
}

function tapBeam(event) {
  if (canPlay()) return showEnds();
  if (!game?.finished || making) return;
  const box = readBox(), square = engine.squareSize();
  const beam = beamAt(box, onPicture(event.clientX, event.clientY).map(pixels => Math.floor(pixels / square - .5)));
  if (beam >= 0) runLight(beamLayer, [{ ...besideMarks(wayOfBeam(box, beam)), pause: 2500 }], 170, () => stopLight(beamLayer));
}

// The puzzle is solved: the beams that you sent run once more, the ones with the most turns first. A tap skips them.
const MOST_BEAMS = 4, SHOW_TIME = 3200;                         // milliseconds for all of them together

function showBeams(done) {
  const box = readBox(), shown = new Set(), ways = [];
  for (const beam of box.sent) {
    if (shown.has(beam)) continue;                              // the other end of a beam that is already there
    const way = wayOfBeam(box, beam);
    shown.add(beamAt(box, way.points.at(-1)));
    ways.push({ ...besideMarks(way), pause: 250 });
  }
  const best = ways.sort((a, b) => b.points.length - a.points.length).slice(0, MOST_BEAMS);
  if (!best.length || wantsNoMotion()) return void setTimeout(done, 700);
  const lengthOf = ({ points }) => points.slice(1).reduce((sum, [x, y], i) => sum + Math.abs(x - points[i][0]) + Math.abs(y - points[i][1]), 0);
  const pace = Math.min(170, SHOW_TIME / best.reduce((sum, way) => sum + lengthOf(way), 0)), thisGame = game;
  const finish = () => {
    removeEventListener('pointerdown', finish);
    if (game !== thisGame) return;
    stopLight(beamLayer);
    done();
  };
  addEventListener('pointerdown', finish);
  runLight(beamLayer, best, pace, finish);
}

/* ---------- The explanation ---------- */

// Each lesson has a small box of its own. `marks` is what the puzzle then shows at the edge.
const LESSONS = [
  { text: 'beamStraight', balls: [[1, 3]], beam: 3 },
  { text: 'beamHit', balls: [[3, 4]], beam: 2 },
  { text: 'beamTurn', balls: [[2, 4]], beam: 2 },
  { text: 'beamBack', balls: [[2, 4], [4, 4]], beam: 2 },
  { text: 'beamBlocked', balls: [[2, 1]], beam: 2 }
].map(one => ({ w: 5, h: 5, ...one }));
const MARKS = {
  hit: '<circle class="mark" r=".16"/>',
  back: '<path class="turned" d="M-.2 -.15H.05A.15 .15 0 0 1 .05 .15H-.2M-.07 .02L-.2 .15L-.07 .28"/>',
  out: '<text class="mark" y=".17">1</text>'
};
let lesson = 0;

function openLessons() {
  settings.knowsBeams = true;                                   // it opens by itself only once
  save(SETTINGS_KEY, settings);
  find('beams-dialog').showModal();
  showLesson(0);
}

function showLesson(number) {
  lesson = number;
  const box = LESSONS[number], { w, h, balls, beam, text } = box, way = wayOfBeam(box, beam);
  const squares = Array.from({ length: w * h }, (_, i) => `<rect x="${i % w + .5}" y="${Math.floor(i / w) + .5}" width="1" height="1"/>`).join('');
  const ends = way.end === 'out' ? [way.points[0], way.points.at(-1)] : [way.points[0]];
  find('lesson-box').innerHTML = `<g class="squares">${squares}</g>` +
    balls.map(([x, y]) => `<circle class="ball" cx="${x}" cy="${y}" r=".38"/><circle class="shine" cx="${x - .12}" cy="${y - .12}" r=".08"/>`).join('') +
    ends.map(([x, y]) => `<g class="end" transform="translate(${x} ${y})">${MARKS[way.end]}</g>`).join('');
  find('lesson-text').textContent = t(text);
  find('next-lesson').textContent = t(number + 1 < LESSONS.length ? 'next' : 'gotIt');
  find('lesson-list').innerHTML = LESSONS.map((_, i) =>
    `<button data-lesson="${i}" aria-label="${t('lessonNumber', { n: i + 1, m: LESSONS.length })}" ${i === number ? 'aria-current="step"' : ''}></button>`).join('');
  repeatLesson(besideMarks(way));
}

// The light runs again and again, until another lesson comes or the pop-up closes
function repeatLesson(way) {
  runLight(find('lesson-light'), [{ ...way, pause: 1600 }], 300, () => { if (find('beams-dialog').open) repeatLesson(way); });
}
