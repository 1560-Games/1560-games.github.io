/*
  Physics lab, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js, then draw() brings the whole
  screen up to date. So there is one place that decides how the screen looks.
  Only the moving picture is extra: runTest() draws it again and again until the test is over.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in game.js
let typed = '';          // the answer so far, with a point for the decimals: '1.5'
let testing = false;     // is the moving picture running?

/* ---------- Words with numbers in them ---------- */

// Fills in the numbers of an exercise, written as in this language
function withNumbers(words, exercise) {
  const values = { ...exercise.values, answer: exercise.answer };
  return words.replace(/\{(\w+)\}/g, (_, name) => showNumber(values[name]))
    .replace(/(\d) (?=(kg|cm|m|N|kN|kNm)\b)/g, '$1\u00a0');          // keeps a number and its unit on one line
}
const ask = (key, exercise) => withNumbers(t(key), exercise);

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  const { exercise, done, points } = game, isDone = done && !testing, { mistakes, seconds } = MODES[game.mode];
  const number = points.length + (done ? 0 : 1);
  find('mode-title').textContent = t(game.mode);
  find('number-text').textContent = isRound(game) ? `${number}/${ROUND}` : t('exerciseNumber', { n: number });
  find('middle-text').textContent = seconds ? formatTime(game.left) : mistakes ? '♥'.repeat(mistakes - shownScore().mistakes) || '–' : '';
  if (mistakes) find('middle-text').setAttribute('aria-label', t('mistakesLeft', { n: shownScore().mistakes }));
  else find('middle-text').removeAttribute('aria-label');
  find('score-text').textContent = t(isRound(game) ? 'points' : 'rightCount', { n: shownScore().score });

  find('question').textContent = ask(exercise.type, exercise);
  if (!testing) drawPicture(done ? game.given : null, done ? 1 : 0);

  find('typing').hidden = isDone;
  find('typing').classList.toggle('testing', testing);
  find('typed').textContent = typed.replace('.', language === 'en' ? '.' : ',');
  find('unit').textContent = exercise.unit;
  find('test-button').textContent = t('test');
  find('hint-button').hidden = !isRound(game);
  drawKeys();
  simplifyCalculator(game.level === 'age8' || game.level === 'age10');       // see calculator.js

  find('result').hidden = !isDone;
  if (isDone) {
    find('solution').textContent = `${withNumbers(exercise.solution, exercise)} ${exercise.unit}`;
    find('next-button').textContent = t(game.finished ? 'seeResult' : 'nextExercise');
  }
}

// game.js already knows the result while the test is still running. Keep it secret until the end.
function shownScore() {
  if (!testing || !game.done) return game;
  const last = game.points.at(-1);
  return { score: game.score - last, mistakes: game.mistakes - (last ? 0 : 1) };
}

const drawPicture = (given, p) => { find('scene').innerHTML = drawScene(game.exercise, given, p); };

// Two rows of six keys. Up to 11 years all answers are whole numbers, so the comma is off.
function drawKeys() {
  const point = language === 'en' ? '.' : ',', whole = game.level === 'age8' || game.level === 'age10';
  const state = point + whole;
  if (find('keys').dataset.state !== state) {
    find('keys').dataset.state = state;
    find('keys').innerHTML = ['1', '2', '3', '4', '5', 'erase', '6', '7', '8', '9', '0', '.'].map(key => key === 'erase'
      ? `<button data-key="erase"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-5-6zM12 9.5l5 5M17 9.5l-5 5"/></svg></button>`
      : `<button data-key="${key}" ${key === '.' && whole ? 'disabled' : ''}>${key === '.' ? point : key}</button>`).join('');
  }
  find('keys').querySelector('[data-key="erase"]').setAttribute('aria-label', t('erase'));
}

// The pictures on the topic buttons
const TOPIC_ICONS = {
  seesaw: '<path d="M3 11l18-4M12 9.500l4 9.500H8zM4 5.500h4v4.500H4z"/>',
  motion: '<path d="M8 8h11v8H8zM2 9h3M1 12h4M2 15h3"/><circle cx="10.500" cy="18" r="2"/><circle cx="16.500" cy="18" r="2"/>',
  slope: '<path d="M2 20h20V8zM8 13l-2-4 4.500-2.200 2 4"/>',
  beam: '<path d="M2 11h20M5 11v9M19 11v9M10 5h5v6h-5z"/>'
};

const canContinue = saved => Boolean(saved) && !saved.finished;

// The start screen. Everything on it is about the age that is picked.
function drawHome() {
  drawAges();
  const age = chosenAge();
  // Where you were in a saved game, or else null
  const progress = saved => (!canContinue(saved) ? null
    : isRound(saved) ? t('progress', { n: Math.min(saved.points.length + (saved.done ? 0 : 1), ROUND), all: ROUND }) : t('rightSoFar', { n: saved.score }));
  const label = (mode, goesOn) => t(goesOn ? 'continueMode' : 'playMode', { name: t(mode) });

  const rows = modes => modes.map(mode => {
    const { about, daily } = MODES[mode], saved = readSavedGame(mode), goesOn = canContinue(saved), best = bestScore(mode, age);
    const words = progress(saved) ?? (daily && saved ? t('playedToday', { n: saved.score, all: ROUND * FULL_POINTS }) : t(about));
    return `<li class="mode">
      <div><h2>${t(mode)}</h2><p>${words}</p>${best && !daily ? `<p class="best">${t('bestIs', { n: best })}</p>` : ''}</div>
      <button class="play" data-play="${mode}" aria-label="${label(mode, goesOn)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');

  const modes = Object.keys(MODES), variants = modes.filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(['daily', 'mix']);
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
  find('topic-list').innerHTML = TOPICS.map(topic => {
    const saved = readSavedGame(topic), best = bestScore(topic, age);
    const words = progress(saved) ? `${saved.points.length}/${ROUND}` : best ? t('bestIs', { n: best }) : '';
    return `<button data-play="${topic}" aria-label="${label(topic, canContinue(saved))}">
      <svg viewBox="0 0 24 24" aria-hidden="true">${TOPIC_ICONS[topic]}</svg><span><b>${t(topic)}</b>${words ? `<small>${words}</small>` : ''}</span></button>`;
  }).join('');
}

// Shows a message above the answer. It stays until the next answer.
const say = words => { find('message').textContent = words; };

/* ---------- Typing and testing ---------- */

const canType = () => view !== 'home' && !testing && !game.done && !game.finished && !document.querySelector('dialog[open]');

function press(key) {
  if (!canType()) return;
  if (key === 'erase') typed = typed.slice(0, -1);
  else if (key === '.') {
    if (typed.includes('.') || find('keys').querySelector('[data-key="."]').disabled) return;
    typed = (typed || '0') + '.';
  } else if (typed.length < 7) typed = typed === '0' ? key : typed + key;
  draw();
}

const TEST_TIME = 2600;  // milliseconds

function test() {
  if (!canType()) return;
  const given = Number(typed);
  if (!given) return say(t('typeFirst'));
  const result = giveAnswer(given);
  testing = true;
  say(t('answerIs', { answer: withUnit(given, game.exercise.unit) }));
  draw();
  runTest(given, () => {
    testing = false;
    typed = '';
    draw();
    drawPicture(given, 1);                     // also after a first try: keep showing what went wrong
    tellResult(result.over);
    if (game.done) find('next-button').focus({ preventScroll: true });
  });
}

// Says how it went, for the last answer
function tellResult(over) {
  const { exercise, given } = game;
  if (isRight(exercise, given)) return say(isRound(game) ? `${t('right')} ${t('points', { n: game.points.at(-1) })}.` : t('right'));
  const wrong = t(exercise.miss + (given > exercise.answer ? 'High' : 'Low'));
  say(over ? wrong : `${wrong} ${t('onceMore')}`);
}

let frame = 0;           // the number of the next drawing, so that it can be cancelled

function runTest(given, whenOver) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return whenOver();
  let start;
  const step = now => {
    start ??= now;
    const p = Math.min(1, (now - start) / TEST_TIME);
    drawPicture(given, Math.max(p, 0.001));
    if (p < 1) frame = requestAnimationFrame(step);
    else whenOver();
  };
  frame = requestAnimationFrame(step);
}

// Leaving the game while the picture moves: game.js already counted the answer
function stopTest() {
  cancelAnimationFrame(frame);
  testing = false;
  typed = '';
}

function goOn() {
  if (testing || !game.done) return;
  if (game.finished) return showEnd();
  nextExercise();
  say('');
  draw();
}

/* ---------- The clock ---------- */

setInterval(() => {
  if (view === 'home' || document.hidden || testing || document.querySelector('dialog[open]')) return;
  if (!MODES[game.mode].seconds || game.done || game.finished) return;
  const isOver = tick();
  draw();
  if (isOver) showEnd();
}, 1000);

/* ---------- The end ---------- */

function showEnd() {
  const { daily, seconds, mistakes } = MODES[game.mode], best = bestScore(game.mode, game.level);
  find('end-title').textContent = t(seconds ? 'timeUp' : mistakes ? 'thirdMistake' : 'roundOver');
  find('end-marks').hidden = !isRound(game);
  find('end-marks').innerHTML = game.points.map(points => `<i class="${['none', 'half', 'full'][points]}">${points}</i>`).join('');
  find('end-score').textContent = isRound(game) ? t('outOf', { n: game.score, all: ROUND * FULL_POINTS }) : t('rightCount', { n: game.score });
  find('end-text').textContent = daily ? t('roundTomorrow') : !best ? '' : game.isBest ? t('newBest') : t('oldBest', { n: best });
  find('again-button').hidden = Boolean(daily);
  find('again-button').textContent = t('playAgain');
  find('end-dialog').showModal();
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#mix.
   That makes the Back button of the phone go to the start screen instead of
   closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
  stopTest();
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    const cameFromHome = view === 'home';
    view = name;
    scrollTo(0, 0);
    if (location.hash !== hash) {
      if (name === 'home' && openedFromHome) history.back();
      else if (name === 'home') location.replace('#');
      else location.hash = hash;
      openedFromHome = name !== 'home' && cameFromHome;
    }
  }
  draw();
}

function newGame(mode) {
  startGame(mode);
  say('');
  show(mode);
}

// Opens the saved game of a mode, for the age that is picked.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  game = saved;
  say('');
  show(mode);
  if (game.given !== null) tellResult(game.done);
  if (game.finished) showEnd();
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Taps ---------- */

find('keys').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) press(button.dataset.key);
});
find('test-button').addEventListener('click', test);
find('next-button').addEventListener('click', goOn);
find('home-button').addEventListener('click', () => show('home'));

// The hint costs a point, so it first says so. Once it is open you can read it again for free.
function openHint(isOpen) {
  const { exercise } = game;
  find('hint-text').textContent = isOpen ? ask(exercise.type + 'Hint', exercise) : t('hintCosts');
  find('hint-show').textContent = t(isOpen ? 'backToGame' : 'showHint');
  find('hint-cancel').hidden = isOpen;
}
find('hint-button').addEventListener('click', () => {
  if (!canType()) return;
  openHint(game.hint || game.tries > 0);       // on the second try it costs nothing any more
  find('hint-dialog').showModal();
});
find('hint-show').addEventListener('click', () => {
  if (find('hint-cancel').hidden) return find('hint-dialog').close();
  useHint();
  openHint(true);
});

find('menu-button').addEventListener('click', () => {
  if (testing) return;
  const { seconds, mistakes, daily } = MODES[game.mode];
  find('mode-rule').textContent = t(seconds ? 'ruleClock' : mistakes ? 'ruleLives' : 'ruleRound');
  find('rounding-rule').hidden = game.level !== 'age16' && game.level !== 'grade2';
  find('restart-button').hidden = Boolean(daily);
  find('restart-button').textContent = t('startAgain');
  find('menu-dialog').showModal();
});

// This button throws your game away, so it asks for a second tap. The first tap only changes the text.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('dropSure');
  if (!game.finished && game.points.length && button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  newGame(game.mode);
});

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  const mode = button.dataset.play, saved = readSavedGame(mode);
  if (canContinue(saved) || (saved && MODES[mode].daily)) continueGame(mode);
  else newGame(mode);
}
find('home').addEventListener('click', tapHome);
find('variant-list').addEventListener('click', tapHome);

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}
find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  newGame(game.mode);
});
find('end-home-button').addEventListener('click', () => show('home'));

/* ---------- Keyboard, for playing on a computer ---------- */

document.addEventListener('keydown', event => {
  if (view === 'home' || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key === ',' ? '.' : event.key === 'Backspace' ? 'erase' : event.key;
  if (/^(\d|\.|erase)$/.test(key)) { event.preventDefault(); press(key); }
  // Enter on a button already taps that button
  if (key === 'Enter' && !event.target.closest('button')) { event.preventDefault(); if (game.done) goOn(); else test(); }
});

/* ---------- Start ---------- */

// Save the clock when the player goes away, and look for a new Daily round when they come back.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && view !== 'home') saveGame();
  if (!document.hidden && view === 'home') draw();
});

// Normally the start screen, or straight into a game when the address says so
useLanguage(draw);      // see language.js; every text is ready after this
useAges(draw);          // see ages.js
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
