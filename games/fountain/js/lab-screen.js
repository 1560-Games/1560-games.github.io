/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  lab-screen.js: everything you see and touch in the physics and maths games for school.
  The pattern is always the same: a tap calls a function in lab-game.js, then draw() brings the whole screen
  up to date. Only the moving picture is extra: runTest() draws it again and again until the test is over.
  This file is the same in every such game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  What a game may add in its js/scenes.js, next to SCENES (see lab-drawing.js):
  - TOPIC_ICONS             for every topic the inside of a small 24 x 24 picture
  - TEST_TIMES[type]        how long a test takes to watch, in milliseconds
  - TOUCH[type]             { grab(exercise, setting, x, y), drag(exercise, setting, id, x, y) } for answering
                            with a finger in the picture. grab gives the id of the field under the finger, or null.
                            drag gives the new value of that field. Toggles only need grab.
  - missOf(exercise, setting)   the key of a text that says what goes wrong, or null for the usual text
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in lab-game.js
let setting = {};        // the answer so far: { id: value }
let typed = {};          // for exercises where you type: the keys so far, such as { f: '1.5' }
let selected = null;     // the id of the field you are changing
let testing = false;     // is the moving picture running?
let tested = false;      // does the picture show an answer that was tested?

const fieldOf = id => game.exercise.fields.find(field => field.id === id);
const nameOf = field => (Object.hasOwn(TEXTS, field.name ?? '') ? t(field.name) : field.name ?? '');

// A formula, that starts with =, is shown as it stands. Any other word is a key in texts.js.
const wordOf = value => (value.startsWith('=') ? `<span class=maths>${value.slice(1)}</span>` : t(value));

// F_A in a text becomes an F with a small A below it
const small = words => words.replace(/_(\w+)/g, '<sub>$1</sub>');

/* ---------- Words with numbers in them ---------- */

// Fills in the numbers of an exercise, written as in this language. A value that is a word is looked up.
// The result is HTML.
function withNumbers(words, exercise) {
  const values = { ...exercise.values, ...exercise.extra, ...rightAnswer(exercise), answer: exercise.fields[0].answer };
  return small(words).replace(/\{(\w+)\}/g, (hole, name) => (values[name] === undefined ? hole
    : typeof values[name] === 'string' ? wordOf(values[name]) : showNumber(values[name])))
    .replace(/([ (][a-zA-Zμηρ]) = (?=\d)/g, '$1\u00a0=\u00a0')              // keeps g = 10 on one line
    .replace(/([−×÷+] )(−[\d.,]+)/g, '$1($2)')                       // 5 − −3 becomes 5 − (−3)
    .replace(/([\d²³]) (?=(k?[gNJW]|kWh|t|[cm]?m[²³]?|k?Nm|s|h|l|bar|k?Pa|rad|min⁻¹|(m|km|N|kN|kg|Nm|l|rad)\/[\wé³]+)(?![\wé]))/g, '$1\u00a0');   // keeps a number and its unit on one line
}

/* ---------- Starting an exercise ---------- */

// Where the answer starts: at what you tried before, or else at the start of every field
function prepare() {
  const { exercise, given, done } = game;
  setting = {};
  typed = {};
  for (const field of exercise.fields) {
    const before = given?.[field.id];
    // What was wrong on the first try has to be typed again. What was right stays.
    const keep = before !== undefined && (done || exercise.kind !== 'number' || isFieldRight(field, before));
    if (keep) setting[field.id] = before;
    else if (exercise.kind === 'step') setting[field.id] = field.start ?? 0;
    else if (exercise.kind === 'toggle') setting[field.id] = false;
    if (keep && exercise.kind === 'number') typed[field.id] = String(before);
  }
  selected = (exercise.fields.find(field => setting[field.id] === undefined || !isFieldRight(field, setting[field.id])) ?? exercise.fields[0]).id;
  if (exercise.kind === 'step' && !given) selected = exercise.fields[0].id;
  tested = given !== null;
}

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  const { exercise, done, points } = game, isDone = done && !testing, { mistakes, seconds } = MODES[game.mode];
  const number = points.length + (done ? 0 : 1);
  find('mode-title').textContent = t(game.mode);
  find('number-text').textContent = isRound(game) ? `${number}/${ROUND}` : t('exerciseNumber', { n: number });
  find('middle-text').textContent = seconds ? formatTime(game.left) : mistakes ? '♥'.repeat(mistakes - shownScore().mistakes) || '–' : t(game.level);
  if (mistakes) find('middle-text').setAttribute('aria-label', t('mistakesLeft', { n: shownScore().mistakes }));
  else find('middle-text').removeAttribute('aria-label');
  find('score-text').textContent = t(isRound(game) ? 'points' : 'rightCount', { n: shownScore().score });

  find('question').innerHTML = withNumbers(t(exercise.type), exercise);
  if (!testing) drawPicture(tested && !isFresh() ? 1 : 0);

  find('typing').hidden = isDone;
  find('typing').dataset.kind = exercise.kind;
  find('typing').classList.toggle('testing', testing);
  find('stage').classList.toggle('touchable', Boolean(TOUCH[exercise.type]) && canAnswer());
  find('test-button').textContent = t('test');
  find('hint-button').hidden = !isRound(game);
  drawFields();
  if (exercise.kind === 'number') drawKeys();

  find('result').hidden = !isDone;
  if (isDone) {
    const lines = exercise.solution.map(words => withNumbers(words, exercise));
    if (exercise.explain) lines.push(`<small>${withNumbers(t(exercise.explain), exercise)}</small>`);
    find('solution').innerHTML = `<div>${lines.join('<br>')}</div>`;
    find('solution').classList.toggle('long', lines.join('').replace(/<.*?>/g, '').length > 110);
    find('next-button').textContent = t(game.finished ? 'seeResult' : 'nextExercise');
  }
}

// Has the player changed anything since the last test? Then the picture goes back to the start.
const isFresh = () => !game.done && game.exercise.fields.some(({ id }) => setting[id] !== game.given?.[id]);

// lab-game.js already knows the result while the test is still running. Keep it secret until the end.
function shownScore() {
  if (!testing || !game.done) return game;
  const last = game.points.at(-1);
  return { score: game.score - last, mistakes: game.mistakes - (last ? 0 : 1) };
}

function drawPicture(p) {
  const shown = p > 0 ? { ...setting, ...game.given } : setting;
  find('scene').innerHTML = drawScene(game.exercise, shown, p, { selected: canAnswer() ? selected : null, tested: p > 0 });
}

const typedText = id => (typed[id] ?? '').replace('.', language === 'en' ? '.' : ',');

// The fields you fill in. After a first try, the ones that were right have a tick.
function drawFields() {
  const { kind, fields } = game.exercise, isMark = field => tested && !testing && game.given && isFieldRight(field, game.given[field.id]) && setting[field.id] === game.given[field.id];
  const tick = field => (isMark(field) && (fields.length > 1) && kind !== 'toggle' ? ' right' : '');
  let html;
  if (kind === 'number') {
    html = fields.map(field => `<button class="field${tick(field)}" data-field="${field.id}" aria-pressed="${field.id === selected && fields.length > 1}">` +
      (field.name ? `<small>${small(nameOf(field))}</small>` : '') + `<b>${typedText(field.id) || '?'}<i> ${field.unit ?? ''}</i></b></button>`).join('');
  } else if (kind === 'step') {
    html = fields.map(field => `<button class="field${tick(field)}" data-field="${field.id}" aria-pressed="${field.id === selected}">` +
      `<small>${small(nameOf(field))}</small><b>${field.unit === PI_UNIT ? piText(setting[field.id]) : `${showNumber(setting[field.id])}<i> ${field.unit ?? ''}</i>`}</b></button>`).join('');
  } else if (kind === 'choice') {
    html = fields.map(field => `<div class="choice" role="group" aria-label="${nameOf(field).replace('_', '')}">${field.name ? `<small>${small(nameOf(field))}</small>` : ''}<div>` +
      field.options.map(option => `<button class="option-button" data-field="${field.id}" data-option="${option}" aria-pressed="${setting[field.id] === option}">` +
        `${typeof option === 'string' ? wordOf(option) : withUnit(option, field.unit)}</button>`).join('') + '</div></div>').join('');
  } else {
    html = fields.map(field => `<button class="option-button" data-field="${field.id}" aria-pressed="${setting[field.id]}">${nameOf(field)}</button>`).join('');
  }
  if (find('fields').innerHTML !== html) {
    const focus = document.activeElement?.closest?.('#fields button'), { field, option } = focus?.dataset ?? {};
    find('fields').innerHTML = html;
    if (field) [...find('fields').querySelectorAll('button')].find(button => button.dataset.field === field && button.dataset.option === option)?.focus({ preventScroll: true });
  }
  if (kind === 'step') {
    const field = fieldOf(selected);
    find('less-button').disabled = setting[selected] <= field.low;
    find('more-button').disabled = setting[selected] >= field.high;
  }
}

// Two rows of six keys
function drawKeys() {
  const point = language === 'en' ? '.' : ',';
  if (find('keys').dataset.state !== point) {
    find('keys').dataset.state = point;
    find('keys').innerHTML = ['1', '2', '3', '4', '5', 'erase', '6', '7', '8', '9', '0', '.'].map(key => (key === 'erase'
      ? '<button data-key="erase"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-5-6zM12 9.5l5 5M17 9.5l-5 5"/></svg></button>'
      : `<button data-key="${key}">${key === '.' ? point : key}</button>`)).join('');
  }
  find('keys').querySelector('[data-key="erase"]').setAttribute('aria-label', t('erase'));
}

const canContinue = saved => Boolean(saved) && !saved.finished;

// The start screen. Everything on it is about the level that is picked, only Daily has a level of its own.
function drawHome() {
  const picked = chosenLevel();
  find('level-picker').innerHTML = LEVEL_NAMES.map(level =>
    `<button data-level="${level}" aria-pressed="${level === picked}">${t(level)}</button>`).join('');
  // Where you were in a saved game, or else null
  const progress = saved => (!canContinue(saved) ? null
    : isRound(saved) ? t('progress', { n: Math.min(saved.points.length + (saved.done ? 0 : 1), ROUND), all: ROUND }) : t('rightSoFar', { n: saved.score }));
  const label = (mode, goesOn) => t(goesOn ? 'continueMode' : 'playMode', { name: t(mode) });

  const rows = modes => modes.map(mode => {
    const { about, daily } = MODES[mode], saved = readSavedGame(mode), goesOn = canContinue(saved), best = bestScore(mode, levelOf(mode));
    const words = progress(saved) ?? (daily && saved ? t('playedToday', { n: saved.score, all: ROUND * FULL_POINTS }) : t(about));
    return `<li class="mode">
      <div><h2>${t(mode)}</h2><p>${words}</p>${best && !daily ? `<p class="best">${t('bestIs', { n: best })}</p>` : ''}</div>
      <button class="play" data-play="${mode}" aria-label="${label(mode, goesOn)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');

  const variants = Object.keys(MODES).filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(['daily', 'mix']);
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
  find('topic-list').innerHTML = TOPICS.map(topic => {
    const saved = readSavedGame(topic), best = bestScore(topic, picked);
    const words = progress(saved) ? `${saved.points.length}/${ROUND}` : best ? t('bestIs', { n: best }) : '';
    return `<button data-play="${topic}" aria-label="${label(topic, canContinue(saved))}">
      <svg viewBox="0 0 24 24" aria-hidden="true">${TOPIC_ICONS[topic]}</svg><span><b>${t(topic)}</b>${words ? `<small>${words}</small>` : ''}</span></button>`;
  }).join('');
}

// Shows a message above the answer. It stays until the next answer.
const say = words => { find('message').textContent = words; };

/* ---------- Answering ---------- */

const canAnswer = () => view !== 'home' && !testing && !game.done && !game.finished && !document.querySelector('dialog[open]');

function press(key) {
  if (!canAnswer() || game.exercise.kind !== 'number') return;
  let keys = typed[selected] ?? '';
  if (key === 'erase') keys = keys.slice(0, -1);
  else if (key === '.') { if (!keys.includes('.')) keys = (keys || '0') + '.'; }
  else if (keys.length < 7) keys = keys === '0' ? key : keys + key;
  typed[selected] = keys;
  setting[selected] = keys && Number.isFinite(Number(keys)) ? Number(keys) : undefined;
  draw();
}

function select(id) {
  if (!canAnswer()) return;
  selected = id;
  draw();
}

// Another value for a field, kept between its lowest and highest
function change(id, value) {
  if (!canAnswer()) return;
  const { low, high, step } = fieldOf(id);
  selected = id;
  setting[id] = clamp(round(Math.round(value / step) * step, 6), low, high);
  draw();
}
const stepBy = steps => { if (canAnswer() && game.exercise.kind === 'step') change(selected, setting[selected] + steps * fieldOf(selected).step); };

function choose(id, option) {
  if (!canAnswer()) return;
  const { kind } = game.exercise;
  if (kind === 'toggle') setting[id] = !setting[id];
  else if (kind === 'choice') setting[id] = fieldOf(id).options.find(value => String(value) === String(option));
  draw();
}

/* ---------- A finger or the mouse in the picture ---------- */

let grabbed = null;      // the id of the field you are dragging

// From a place on the screen to a place in the picture
function placeOf(event) {
  const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(find('scene').getScreenCTM().inverse());
  return [x, y];
}
find('stage').addEventListener('pointerdown', event => {
  const touch = canAnswer() && TOUCH[game.exercise.type];
  if (!touch) return;
  const [x, y] = placeOf(event), id = touch.grab(game.exercise, setting, x, y);
  if (id === null || id === undefined) return;
  event.preventDefault();
  if (game.exercise.kind === 'toggle') return choose(id);
  grabbed = id;
  find('stage').setPointerCapture(event.pointerId);
  select(id);
});
find('stage').addEventListener('pointermove', event => {
  if (grabbed === null || !canAnswer()) return;
  const moved = TOUCH[game.exercise.type].drag(game.exercise, setting, grabbed, ...placeOf(event));
  // Usually one value. An arrow has two, so drag may also give { x: 3, y: -2 }.
  if (typeof moved === 'object') for (const [id, value] of Object.entries(moved)) change(id, value);
  else change(grabbed, moved);
});
for (const name of ['pointerup', 'pointercancel']) find('stage').addEventListener(name, () => { grabbed = null; });

/* ---------- Testing ---------- */

const TEST_TIME = 2600;  // milliseconds

function test() {
  if (!canAnswer()) return;
  const { exercise } = game, open = exercise.fields.find(({ id }) => setting[id] === undefined || Number.isNaN(setting[id]));
  if (open || (exercise.kind === 'toggle' && !Object.values(setting).some(Boolean))) {
    if (open && exercise.kind === 'number') selected = open.id;
    draw();
    return say(t(exercise.kind === 'number' ? 'typeFirst' : 'chooseFirst'));
  }
  const result = giveAnswer(setting);
  testing = true;
  tested = true;
  say(t('testing'));
  draw();
  runTest(() => {
    testing = false;
    prepare();
    draw();
    drawPicture(1);                            // also after a first try: keep showing what went wrong
    tellResult(result.over);
    if (game.done) find('next-button').focus({ preventScroll: true });
  });
}

// Says how it went, for the last answer
function tellResult(over) {
  const { exercise, given } = game, { fields } = exercise;
  if (isRight(exercise, given)) return say(isRound(game) ? `${t('right')} ${t('points', { n: game.points.at(-1) })}.` : t('right'));
  const wrongOnes = fields.filter(field => !isFieldRight(field, given[field.id]));
  let words;
  const key = missOf(exercise, given);
  if (key) words = t(key);
  else if (fields.length === 1 && exercise.miss) words = t(exercise.miss + (given[fields[0].id] > fields[0].answer ? 'High' : 'Low'));
  else if (fields.length > 1 && wrongOnes.length < fields.length && exercise.kind !== 'toggle') words = t('notYet', { names: wrongOnes.map(field => nameOf(field).replace('_', '')).join(', ') });
  else words = t('wrong');
  say(over ? words : `${words} ${t('onceMore')}`);
}

let frame = 0;           // the number of the next drawing, so that it can be cancelled

function runTest(whenOver) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return whenOver();
  const time = TEST_TIMES[game.exercise.type] ?? TEST_TIME;
  let start;
  const step = now => {
    start ??= now;
    const p = Math.min(1, (now - start) / time);
    drawPicture(Math.max(p, 0.001));
    if (p < 1) frame = requestAnimationFrame(step);
    else whenOver();
  };
  frame = requestAnimationFrame(step);
}

// Leaving the game while the picture moves: lab-game.js already counted the answer
function stopTest() {
  cancelAnimationFrame(frame);
  testing = false;
  grabbed = null;
}

function goOn() {
  if (testing || !game.done) return;
  if (game.finished) return showEnd();
  nextExercise();
  prepare();
  say('');
  draw();
}

/* ---------- The clock ---------- */

setInterval(() => {
  if (view === 'home' || document.hidden || testing || document.querySelector('dialog[open]')) return;
  if (!MODES[game.mode].seconds || game.done || game.finished) return;
  const isOver = tick();
  find('middle-text').textContent = formatTime(game.left);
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
   That makes the Back button of the phone go to the start screen instead of closing the game. */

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
  stopTest();
  startGame(mode);
  prepare();
  say('');
  show(mode);
}

// Opens the saved game of a mode, for the level that is picked.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  stopTest();
  game = saved;
  prepare();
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
find('fields').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { field, option } = button.dataset, { kind } = game.exercise;
  if (kind === 'number' || kind === 'step') select(field);
  else choose(field, option);
});
find('less-button').addEventListener('click', () => stepBy(-1));
find('more-button').addEventListener('click', () => stepBy(1));
find('test-button').addEventListener('click', test);
find('next-button').addEventListener('click', goOn);
find('home-button').addEventListener('click', () => show('home'));

// The hint costs a point, so it first says so. Once it is open you can read it again for free.
function openHint(isOpen) {
  const { exercise } = game;
  find('hint-text').innerHTML = isOpen ? withNumbers(t(exercise.hint ?? exercise.type + 'Hint'), exercise) : t('hintCosts');
  find('hint-show').textContent = t(isOpen ? 'backToGame' : 'showHint');
  find('hint-cancel').hidden = isOpen;
}
find('hint-button').addEventListener('click', () => {
  if (!canAnswer()) return;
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
  if (button.dataset.level) {
    const { level } = button.dataset;
    save(LEVEL_KEY, level);
    draw();
    return find('level-picker').querySelector(`[data-level="${level}"]`).focus({ preventScroll: true });
  }
  const mode = button.dataset.play;
  if (!mode) return;
  const saved = readSavedGame(mode);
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
  const steps = { ArrowUp: 1, ArrowRight: 1, '+': 1, ArrowDown: -1, ArrowLeft: -1, '-': -1 }[key];
  if (steps && game.exercise.kind === 'step') { event.preventDefault(); stepBy(steps); }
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
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
