/*
  Word search, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see and touch of the puzzle itself. The start screen, the pop-ups and the clock are in
  word-screen.js, which also explains the functions with fixed names, such as drawGame().

  The grid is one SVG picture in which every cell is 1 wide and 1 high. The browser enlarges it to the space there
  is, so we never have to calculate with pixels.
*/

let start = null;        // the cell where you began to drag, or that you tapped as the first letter
let line = null;         // the cells you are dragging over now
let dragging = false;
let hint = null;         // { word, cell }, see findHint() in game.js

const COLOURS = 6;       // so many colours for found words, see --mark1 and so on in style.css

const middleOf = cell => [cell % game.width + .5, Math.floor(cell / game.width) + .5];

// A thick round line over cells
function markOver(cells, name) {
  const [x1, y1] = middleOf(cells[0]), [x2, y2] = middleOf(cells.at(-1));
  // A line of one cell gets a tiny bit of length, otherwise some browsers do not draw it
  return `<line class="${name}" x1="${x1}" y1="${y1}" x2="${x2 + .001}" y2="${y2}"/>`;
}

/* ---------- Drawing ---------- */

function drawGame() {
  const { width, height, letters, words, found, finished, theme } = game;
  find('level-text').textContent = t(theme);
  find('middle-text').textContent = t('count', { n: found.length, all: words.length });

  // The letters only change with a new game. The marks below them change all the time.
  const grid = find('grid'), id = [width, height, letters].join();
  if (grid.dataset.id !== id) {
    grid.dataset.id = id;
    grid.setAttribute('viewBox', `-.15 -.15 ${width + .3} ${height + .3}`);
    find('letters').innerHTML = [...letters].map((letter, cell) => {
      const [x, y] = middleOf(cell);
      return `<text x="${x}" y="${y + .22}">${letter}</text>`;
    }).join('');
  }
  drawMarks();
  const left = new Set(finished && MODES[game.mode].message ? cellsLeft() : []);
  [...find('letters').children].forEach((text, cell) => text.classList.toggle('left', left.has(cell)));

  const { noList } = MODES[game.mode];
  find('words').innerHTML = words.map(({ word, plain }, i) => {
    const place = found.findIndex(mark => mark.word === i), isHidden = noList && place === -1;
    const name = isHidden ? '•'.repeat(plain.length) : word.toUpperCase();
    const label = isHidden ? t('hiddenWord', { n: plain.length }) : place === -1 ? word : t('foundWord', { word });
    return `<li class="${place === -1 ? '' : `found mark${place % COLOURS + 1}`} ${hint?.word === i ? 'hinted' : ''}"><span aria-label="${label}" role="text">${name}</span></li>`;
  }).join('');
}

function drawMarks() {
  find('marks').innerHTML = game.found.map((mark, i) => markOver(placeOf(mark), `mark${i % COLOURS + 1}`)).join('') +
    (line ? markOver(line, 'now') : start !== null ? markOver([start], 'now') : '');
  const [x, y] = hint ? middleOf(hint.cell) : [-9, -9];
  find('ring').setAttribute('cx', x);
  find('ring').setAttribute('cy', y);
}

/* ---------- Dragging and tapping ---------- */

// Which cell is under the finger? `inside` is false for a place outside the grid; we then take the nearest cell.
function cellAt(event) {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(find('grid').getScreenCTM().inverse());
  const x = Math.floor(point.x), y = Math.floor(point.y), { width, height } = game;
  const within = (value, most) => Math.max(0, Math.min(most - 1, value));
  return { x: point.x - .5, y: point.y - .5, cell: within(y, height) * width + within(x, width), inside: x >= 0 && y >= 0 && x < width && y < height };
}

// The straight line from the first cell that comes closest to the finger. So you do not have to aim well.
function lineTowards({ x, y }) {
  const startX = start % game.width, startY = Math.floor(start / game.width), moveX = x - startX, moveY = y - startY;
  const turn = Math.round(Math.atan2(moveY, moveX) / (Math.PI / 4));        // one of eight directions
  const [stepX, stepY] = [[-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]][turn + 4];
  const wanted = Math.round((moveX * stepX + moveY * stepY) / (stepX * stepX + stepY * stepY));
  const roomX = !stepX ? Infinity : stepX > 0 ? game.width - 1 - startX : startX;
  const roomY = !stepY ? Infinity : stepY > 0 ? game.height - 1 - startY : startY;
  const steps = Math.max(0, Math.min(wanted, roomX, roomY));
  return Array.from({ length: steps + 1 }, (_, i) => start + i * (stepX + stepY * game.width));
}

function tryLine(cells) {
  const word = markLine(cells), text = cells.map(cell => game.letters[cell]).join('');
  start = line = null;
  if (word === -1) say(t('notInList', { word: text }));
  else {
    say('');
    if (hint?.word === word) hint = null;
  }
  draw();
  if (game.finished) { hint = null; draw(); showResult(MODES[game.mode].message ? 1800 : 900); }
}

find('grid').addEventListener('pointerdown', event => {
  if (!canPlay() || !event.isPrimary || event.button > 0) return;
  const at = cellAt(event);
  if (!at.inside) return;
  if (start !== null && start !== at.cell) {            // the second tap
    const cells = lineBetween(start, at.cell);
    if (cells) return tryLine(cells);
  }
  const again = start === at.cell;
  start = at.cell;
  line = [start];
  dragging = again ? 'again' : true;                    // tapping the same letter twice lets go of it
  find('grid').setPointerCapture(event.pointerId);
  drawMarks();
});

find('grid').addEventListener('pointermove', event => {
  if (!dragging || start === null || !canPlay()) return;
  line = lineTowards(cellAt(event));
  drawMarks();
});

find('grid').addEventListener('pointerup', () => {
  if (!dragging || start === null) return;
  const again = dragging === 'again', cells = line;
  dragging = false;
  line = null;
  if (cells.length > 1) return tryLine(cells);
  if (again) { start = null; say(''); } else say(t('tapEnd'));
  drawMarks();
});
find('grid').addEventListener('pointercancel', () => { dragging = false; clearTaps(); draw(); });

/* ---------- Hints ---------- */

// The first tap shows where a word starts, the second tap marks it.
find('hint-button').addEventListener('click', () => {
  if (!canPlay()) return;
  const known = hint;
  clearTaps();
  if (known) {
    markWord(known.word);
    say('');
    draw();
    if (game.finished) showResult();
    return;
  }
  hint = findHint();
  const { word, plain } = game.words[hint.word];
  say(MODES[game.mode].noList ? t('hintHidden', { n: plain.length }) : t('hintStart', { word: word.toUpperCase() }), true);
  draw();
});

/* ---------- What word-screen.js asks ---------- */

function clearTaps() {
  start = line = hint = null;
  dragging = false;
}

const describeSaved = saved => t('savedAt', { level: t(saved.level), n: saved.found.length, all: saved.words.length });
const hasProgress = saved => saved.found.length > 0;

function aboutLevel(mode, level) {
  const { width, height, about } = MODES[mode].levels[level];
  return t('levelAbout', { width, height, ways: t(about) });
}

function rulesNow() {
  const { message, noList, levels } = MODES[view];
  const ways = { waysStraight: 'ruleStraight', waysSlanted: 'ruleSlanted', waysAll: 'ruleAll' }[levels[game.level].about];
  return [ways, 'ruleShare', message && 'ruleMessage', noList && 'ruleNoList', 'hintRule', 'accentRule', 'languageRule'].filter(Boolean);
}

const resultNow = best => ({
  title: t('allFound'),
  word: game.message?.toUpperCase(),
  text: (game.message ? t('messageIs').replace(/\s?:$/, '. ') : '') + describeTimes(best)
});

// The words are found with a finger or a mouse, so typing does nothing
function typeKey() {}

startScreen();
