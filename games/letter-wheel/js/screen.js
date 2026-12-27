/*
  Letter wheel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see and touch of the puzzle itself. The start screen, the pop-ups and the clock are in
  word-screen.js, which also explains the functions with fixed names, such as drawGame().
*/

let picked = [];         // the letters of the word you are making, as places on the wheel
let swipe = null;        // while a finger is on the wheel: { start, moved }
let point = null;        // where that finger is, for the end of the line
let fresh = [];          // squares that just opened, they hop once
let waiting = null;      // the timer that brings another wheel, in the game against the clock

const pickedWord = () => picked.map(i => game.letters[i]).join('');

/* ---------- Drawing ---------- */

// Where the letters are, on a wheel of 200 by 200. The first one is at the top. A middle letter comes last.
function placeOnWheel(i) {
  const middle = middleLetter(), around = game.letters.length - (middle ? 1 : 0);
  if (i === around) return { x: 100, y: 100 };
  const turn = i / around * 2 * Math.PI;
  return { x: 100 + 72 * Math.sin(turn), y: 100 - 72 * Math.cos(turn) };
}

function drawWheel() {
  const { letters, finished } = game, box = find('letters'), middle = middleLetter();
  // Only make the buttons again for another wheel, so the keyboard keeps its place
  if (box.dataset.letters !== letters + middle) {
    box.dataset.letters = letters + middle;
    box.innerHTML = [...letters].map((letter, i) => {
      const { x, y } = placeOnWheel(i);
      return `<button style="left: ${x / 2}%; top: ${y / 2}%" data-letter="${i}">${letter}</button>`;
    }).join('');
    box.style.setProperty('--count', letters.length);
    find('spokes').innerHTML = [...letters].map((_, i) => placeOnWheel(i)).map(({ x, y }) => `<path d="M100 100L${x} ${y}"/>`).join('');
  }
  [...box.children].forEach((button, i) => {
    button.className = [picked.includes(i) && 'picked', middle && i === letters.length - 1 && 'middle'].filter(Boolean).join(' ');
    button.setAttribute('aria-pressed', picked.includes(i));
    button.disabled = finished;
  });
  drawLine();
}

// The line through the letters you swipe over
function drawLine() {
  const points = picked.map(placeOnWheel);
  if (swipe?.moved && point) points.push(point);
  find('line').setAttribute('points', points.map(({ x, y }) => `${x},${y}`).join(' '));
}

// The word you are making takes the place of the message.
function drawWord() {
  const word = pickedWord();
  find('word').textContent = word;
  find('word').hidden = !word;
  find('message').classList.toggle('behind', Boolean(word));
  find('enter-button').disabled = !word || game.finished;
  find('erase-button').disabled = !word || game.finished;
}

const squareHtml = (letter, isOpen, name, style = '') =>
  `<span class="${[isOpen && 'open', name].filter(Boolean).join(' ')}"${style && ` style="${style}"`}>${isOpen ? letter : ''}</span>`;

function drawPuzzle() {
  const { places, found, finished } = game, { middle, mist, timed } = MODES[game.mode];
  const open = openCells(), board = find('board');
  const look = cell => (fresh.includes(cellKey(cell)) ? 'fresh' : '');
  board.className = timed ? 'words' : middle ? 'list' : 'crossword';
  if (timed) {
    board.innerHTML = game.extra.map(word => `<b>${word}</b>`).join('');
  } else if (middle) {
    // Every word on its own, the short ones first
    board.innerHTML = places.map(place => `<span class="row">${cellsOf(place).map(cell =>
      squareHtml(cell.letter, open.has(cellKey(cell)), look(cell))).join('')}</span>`).join('');
    // As large as fits
    let size = 32;
    do board.style.setProperty('--size', `${size--}px`); while (size > 11 && (board.offsetHeight > board.parentNode.clientHeight || board.scrollWidth > board.clientWidth));
  } else {
    board.style.removeProperty('--size');
    const cells = new Map(places.flatMap(place => cellsOf(place).map(cell => [cellKey(cell), cell])));
    const { width, height } = sizeOf(places);
    board.style.setProperty('--across', width);
    board.style.setProperty('--down', height);
    // In the mist you only see the squares you opened
    board.innerHTML = [...cells.values()].filter(cell => !mist || finished || open.has(cellKey(cell))).map(cell =>
      squareHtml(cell.letter, open.has(cellKey(cell)), look(cell), `grid-area: ${cell.y + 1} / ${cell.x + 1}`)).join('');
  }
  board.setAttribute('aria-label', timed ? t('wordsDone', { n: game.words }) :
    `${t('wordOf', { n: found.length, all: places.length })}. ${found.map(i => places[i].word).join(', ')}`);
}

// The extra words, on one line below the puzzle. Against the clock the words are on the board already.
function drawExtra() {
  const { extra } = game;
  find('extra-button').hidden = !extra.length || Boolean(MODES[game.mode].timed);
  find('extra-count').textContent = t('extraCount', { n: extra.length });
  find('extra-last').textContent = extra.toReversed().join(', ');
}

// All of them in a pop-up, in the order of the alphabet, so you can quickly see if you had a word
function showExtra() {
  find('extra-title').textContent = t('extraCount', { n: game.extra.length });
  find('extra-words').innerHTML = game.extra.toSorted().map(word => `<b>${word}</b>`).join(' ');
  find('extra-dialog').showModal();
}

function drawGame() {
  const { places, found, finished, score } = game, { timed, mist } = MODES[game.mode];
  // Closed the app just after the fifth word: go on with other letters
  if (timed && !finished && !waiting && game.extra.length >= WORDS_PER_WHEEL) nextWheel();
  find('level-text').textContent = t(game.level);
  find('middle-text').textContent = timed ? t('points', { n: score }) : t('wordOf', { n: found.length, all: places.length });
  drawExtra();             // before the puzzle, which takes the space that is left
  drawPuzzle();
  drawWheel();
  drawWord();
  find('skip-button').hidden = !timed;
  for (const id of ['mix-button', 'skip-button']) find(id).disabled = finished;
  const isNew = !finished && !found.length && !game.extra.length && !game.open.length && !score;
  if (isNew && !find('message').textContent) say(t(timed ? 'startTimed' : middleLetter() ? 'startMiddle' : mist ? 'startMist' : 'start'), true);
}

/* ---------- Playing a word ---------- */

const isBusy = () => !canPlay() || waiting !== null;

// Does something that can open squares, and lets those hop.
function openWith(work) {
  const before = openCells(), outcome = work();
  fresh = [...openCells()].filter(cell => !before.has(cell));
  return outcome;
}

function enterWord() {
  const word = pickedWord(), { timed } = MODES[game.mode];
  picked = [];
  if (!word) return draw();
  const outcome = openWith(() => playWord(word));
  const points = pointsFor(word);
  say(outcome === 'found' ? (timed ? t('foundPoints', { word, n: points }) : t('found', { word })) :
    outcome === 'extra' ? t('extra', { word, n: game.extra.length }) :
    outcome === 'noMiddle' ? t('noMiddle', { letter: middleLetter() }) : t(outcome, { word }));
  if (timed && outcome === 'found' && game.extra.length >= WORDS_PER_WHEEL) {
    waiting = setTimeout(() => { waiting = null; nextWheel(); draw(); }, 600);
  }
  if (!['found', 'extra'].includes(outcome)) {
    find('message').classList.remove('shake');
    void find('message').offsetWidth;             // makes the browser start the animation again
    find('message').classList.add('shake');
  }
  draw();
  fresh = [];
  if (game.finished) showResult();
}

// A tap on a letter adds it. A tap on the last one takes it back.
function tapLetter(i) {
  if (picked.at(-1) === i) picked.pop();
  else if (!picked.includes(i)) picked.push(i);
  drawWheel();
  drawWord();
}

// Typing works too: it takes the first free letter
function typeKey(key) {
  if (isBusy()) return;
  if (key === 'Enter') return enterWord();
  if (key === 'Backspace') picked.pop();
  else {
    const i = [...game.letters].findIndex((letter, place) => letter === key && !picked.includes(place));
    if (i !== -1) picked.push(i);
  }
  drawWheel();
  drawWord();
}

/* ---------- Swiping ----------
   Swipe over the letters and let go to play the word. If you go back to the letter before, the last one is taken
   back. A finger that does not leave its letter was only a tap. */

const wheel = find('wheel');

// From the place on the screen to the place on the wheel of 200 by 200
function pointOf(event) {
  const { left, top, width } = wheel.getBoundingClientRect();
  return { x: (event.clientX - left) / width * 200, y: (event.clientY - top) / width * 200 };
}

function letterAt({ x, y }, reach) {
  const near = [...game.letters].map((_, i) => ({ i, ...placeOnWheel(i) })).find(place => Math.hypot(place.x - x, place.y - y) < reach);
  return near ? near.i : -1;
}

wheel.addEventListener('pointerdown', event => {
  if (isBusy() || swipe || event.button) return;
  const start = letterAt(pointOf(event), 27);
  if (start === -1) return;
  swipe = { start, moved: false, finger: event.pointerId };
  wheel.setPointerCapture(event.pointerId);
});

wheel.addEventListener('pointermove', event => {
  if (swipe?.finger !== event.pointerId) return;
  // A quick finger skips places. The browser remembers those in between.
  for (const step of [...(event.getCoalescedEvents?.() ?? []), event]) {
    point = pointOf(step);
    const i = letterAt(point, 21);
    if (i === -1 || (!swipe.moved && i === swipe.start)) continue;
    if (!swipe.moved) {
      swipe.moved = true;
      picked = [swipe.start];       // letters you tapped before do not count
      say('');
    }
    if (picked.at(-2) === i) picked.pop();
    else if (!picked.includes(i)) picked.push(i);
  }
  if (!swipe.moved) return;
  drawWheel();
  drawWord();
});

let lastTouch = -1000;       // a tap also gives a click, which we should not count twice
wheel.addEventListener('pointerup', event => {
  if (swipe?.finger !== event.pointerId) return;
  const { start, moved } = swipe;
  swipe = point = null;
  lastTouch = event.timeStamp;
  if (isBusy()) return;
  if (moved) enterWord();
  else tapLetter(start);
});
wheel.addEventListener('pointercancel', () => {
  swipe = point = null;
  picked = [];
  if (canPlay()) draw();
});
// Enter or the space bar on a letter, or a screen reader
wheel.addEventListener('click', event => {
  const button = event.target.closest('[data-letter]');
  if (button && !isBusy() && event.timeStamp - lastTouch > 400) tapLetter(Number(button.dataset.letter));
});

/* ---------- The buttons at the bottom ---------- */

const connect = (id, work) => find(id).addEventListener('click', () => { if (!isBusy()) work(); });
connect('enter-button', enterWord);
connect('erase-button', () => { picked = []; draw(); });
connect('mix-button', () => { picked = []; mixLetters(); draw(); });
connect('skip-button', () => { picked = []; nextWheel(); draw(); });
connect('hint-button', () => {
  picked = [];
  say('');
  openWith(giveLetter);
  draw();
  fresh = [];
  if (game.finished) showResult();
});

find('extra-button').addEventListener('click', showExtra);      // also when the puzzle is finished

// Another size of the screen, for example a phone that is turned
window.addEventListener('resize', () => { if (view !== 'home' && middleLetter()) drawPuzzle(); });

/* ---------- What word-screen.js asks ---------- */

function clearTaps() {
  clearTimeout(waiting);
  waiting = swipe = point = null;
  picked = [];
  fresh = [];
}

function describeSaved({ mode, level, score, seconds, found, places }) {
  const { timed } = MODES[mode];
  return timed ? t('savedTimed', { n: score, time: formatTime(timed - seconds) }) : t('savedAt', { level: t(level), n: found.length, all: places.length });
}
const hasProgress = saved => saved.found.length > 0 || saved.score > 0;

function aboutLevel(mode, level) {
  const { letters, words } = MODES[mode].levels[level], { middle, timed } = MODES[mode];
  return middle || timed ? t('levelLetters', { n: letters }) : t('levelWords', { n: letters, words });
}

function rulesNow() {
  const { timed, middle, mist } = MODES[view];
  return ['ruleTap', middle && 'ruleMiddle', mist && 'ruleMist', timed ? 'ruleTimed' : 'ruleExtra', !timed && 'hintRule', 'ruleOnce', 'accentRule', 'languageRule'].filter(Boolean);
}

function resultNow(best) {
  if (MODES[game.mode].timed) return { title: t('timeUp'), text: `${t('timedText', { n: game.words, points: t('points', { n: game.score }) })} ${describeScore(best)}` };
  const extra = game.extra.length ? ' ' + t('extraText', { n: game.extra.length }) : '';
  return { title: t('allFound'), text: describeTimes(best) + extra };
}

startScreen();
