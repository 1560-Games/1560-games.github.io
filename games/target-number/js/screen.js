/*
  Target number, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

let picked = null;       // the place of the number you tapped first
let sign = null;         // the sign you tapped after it, such as 'plus'
let hint = null;         // the hint on the screen, see findHint() in game.js
let view = 'home';       // 'home' or the name of a mode, see MODES in game.js

/* ---------- Drawing ---------- */

const rulesNow = () => MODES[game.mode];

// Makes sure a box holds this many buttons. Buttons that are there stay, so the keyboard keeps its place.
function buttonsIn(box, amount) {
  while (box.children.length > amount) box.lastChild.remove();
  while (box.children.length < amount) box.append(document.createElement('button'));
  return [...box.children];
}

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  const { daily, timed, all } = rulesNow();
  find('mode-title').textContent = t(view);
  find('level-text').textContent = t(game.level);
  find('middle-text').textContent = timed ? t('scoreNow', { n: game.score }) : all ? t('useAllShort') : '';
  find('target').textContent = game.target;
  find('steps').innerHTML = stepsWithNumbers().map(({ a, op, b, result }) =>
    `<li class="${result === game.target ? 'hit' : ''}">${writeStep(a, op, b)} = <b>${result}</b></li>`).join('');

  drawTiles();
  drawSigns();

  find('undo-button').disabled = game.finished || !game.steps.length;
  find('undo-button').classList.toggle('target', Boolean(hint?.back));
  find('hint-button').hidden = Boolean(timed);
  find('hint-button').disabled = game.finished;
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
  find('skip-button').hidden = !timed;
  find('skip-button').disabled = game.finished;
  find('new-button').hidden = Boolean(daily);
  drawTime();
}

// The number tiles. A tile you used leaves an empty place, so the others never move.
function drawTiles() {
  const values = valuesNow(), results = new Set(game.steps.map(([, , to]) => to));
  find('tiles').dataset.count = values.length;      // style.css uses this for the columns
  buttonsIn(find('tiles'), values.length).forEach((button, place) => {
    const value = values[place], isResult = results.has(place);
    const text = value === null ? '' : String(value);
    button.textContent = text;
    button.disabled = game.finished || value === null;
    button.className = value === null ? 'used' : isResult ? 'result' : value > 10 ? 'big' : 'small';
    button.classList.toggle('long', text.length > 4);
    button.classList.toggle('hinted', Boolean(hint?.step) && (hint.step[0] === place || hint.step[2] === place));
    button.classList.toggle('hit', game.finished && !game.givenUp && value === game.target);
    button.setAttribute('aria-pressed', picked === place);
    button.setAttribute('aria-label', text || t('usedUp'));
  });
}

function drawSigns() {
  const ops = ['plus', 'minus', 'times', 'divide', 'power'].filter(op => game.ops.includes(op) || game.broken === op);
  buttonsIn(find('signs'), ops.length).forEach((button, i) => {
    const op = ops[i], isBroken = game.broken === op;
    button.textContent = signOf(op);
    button.dataset.op = op;
    button.disabled = game.finished || isBroken;
    button.classList.toggle('broken', isBroken);
    button.classList.toggle('hinted', hint?.step?.[1] === op);
    button.setAttribute('aria-pressed', sign === op);
    button.setAttribute('aria-label', t(op) + (isBroken ? ', ' + t('isBroken') : ''));
  });
}

function drawTime() {
  const { timed } = rulesNow(), time = formatTime(timed ? TIMED_SECONDS - game.seconds : game.seconds);
  find('time-text').textContent = time;
  find('time-text').setAttribute('aria-label', t(timed ? 'timeLeft' : 'timePlayed', { time }));
  find('time-text').classList.toggle('hurry', Boolean(timed) && TIMED_SECONDS - game.seconds <= 10);
}

// The start screen: one row per mode, with a play button that continues or starts a game for the chosen age.
// The variants get the same rows in a pop-up, so that the start screen stays short.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const { about, daily } = MODES[mode];
    const name = t(mode);
    const saved = readSavedGame(mode), goesOn = Boolean(saved) && !saved.finished;
    const text = daily ? describeDaily(saved) : goesOn ? describeSaved(saved) : t(about);
    return `<li class="mode">
      <div><h2>${name}</h2><p>${text}</p></div>
      ${goesOn && !daily ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');

  const variants = Object.keys(MODES).filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(Object.keys(MODES).filter(mode => !MODES[mode].variant));
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
  drawAges();
}

// Where you were, for example "Target 456, 3:12"
function describeSaved(saved) {
  if (MODES[saved.mode].timed) return t('timedSaved', { n: saved.score, time: formatTime(TIMED_SECONDS - saved.seconds) });
  return `${t('target')} ${saved.target}, ${formatTime(saved.seconds)}`;
}

// For example "Wednesday, the same target for everyone" or "Solved in 6:40, next one tomorrow"
function describeDaily(saved) {
  if (saved?.givenUp) return t('dailyGivenUp');
  if (saved?.finished) return t('solvedNextTomorrow', { time: formatTime(saved.seconds) });
  return `${weekdayName()}, ${saved ? describeSaved(saved) : t('aboutDaily')}`;
}

let messageTimer;
// Shows a short message above the numbers. It goes away after a few seconds, unless `stay` is true.
function say(text, stay = false) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  if (!stay) messageTimer = setTimeout(() => { find('message').textContent = ''; }, 5000);
}

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && Boolean(game) && !game.finished;

// Forgets what was tapped, and takes the hint and the message off the screen
function clearTaps() {
  picked = sign = hint = null;
  say('');
}

// Number, sign, number: the second number makes the calculation.
function tapNumber(place) {
  if (!canPlay() || valuesNow()[place] === null) return;
  if (hint) clearTaps();
  if (picked === place) picked = sign = null;                 // tapping it again lets go of it
  else if (picked === null || !sign) picked = place;
  else return play(picked, sign, place);
  say('');
  draw();
}

function tapSign(op) {
  if (!canPlay() || !game.ops.includes(op)) return;
  if (hint) clearTaps();
  if (picked === null) say(t('numberFirst'));
  else {
    sign = sign === op ? null : op;
    say('');
  }
  draw();
}

function play(from, op, to) {
  const reason = whyNot(from, op, to), values = valuesNow();
  if (reason) {
    // The first number stays picked, so you can go on with another sign or number
    say(t(reason, { step: writeStep(values[from], op, values[to]) }));
    sign = null;
    return draw();
  }
  clearTaps();
  const outcome = playStep(from, op, to);
  if (outcome === 'solved') {
    if (!rulesNow().timed) { draw(); return showResult(); }
    say(t('nextOne', { target: game.target }));
    nextTarget();
  } else {
    if (outcome === 'useRest') say(t('useRest'), true);
    else if (outcome === 'missed') say(t('missed', { value: valuesNow()[to], target: game.target }), true);
    if (outcome !== 'missed') picked = to;                    // most of the time you go on with the result
  }
  draw();
}

function undoStep() {
  if (!canPlay()) return;
  clearTaps();
  undo();
  draw();
}

// The first tap explains the next step, the second tap does it.
function askHint() {
  if (!canPlay() || rulesNow().timed) return;
  if (hint?.step) return play(...hint.step);
  if (hint) {
    const { back } = hint;
    clearTaps();
    for (let i = 0; i < back; i++) undo();
    return draw();
  }
  clearTaps();
  hint = findHint();
  game.hints++;
  saveGame();
  say(hint.text, true);
  draw();
}

function skip() {
  if (!canPlay() || !rulesNow().timed) return;
  clearTaps();
  nextTarget();
  draw();
}

function startNew(mode) {
  startGame(mode);
  clearTaps();
  show(mode);
  say(t('start'));
}

let dialogMode;  // the mode the New game pop-up is open for

// Starts at once, but asks first when there is something to lose.
function askNew(mode) {
  dialogMode = mode;
  const old = readSavedGame(mode);
  if (!old || old.finished || !(old.steps.length || old.score)) return startNew(mode);
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('new-dialog').showModal();
}

function showResult() {
  const best = updateBest(), { daily, timed } = rulesNow();
  const shortest = solution(), { steps } = game;
  let title = 'reached', text, line = '', other = '';
  if (timed) {
    title = 'timeUp';
    text = t('timedResult', { n: game.score });
    if (game.score) text += ' ' + (best === game.score ? t('bestScoreNew') : t('bestScoreOld', { n: best }));
    other = 'lastSolution';
  } else if (game.givenUp) {
    title = 'oneSolution';
    line = asOneLine(shortest);
    text = daily ? t('newPuzzleTomorrow') : '';
  } else {
    // Steps that did not help do not end up in this line
    line = asOneLine(steps);
    text = t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) }) +
      (game.hints ? `, ${t('hints', { n: game.hints })}.` : '.') + (daily ? ' ' + t('newPuzzleTomorrow') : '');
    if (best === game.seconds && !game.hints) text += ' ' + t('yourBestTime');
    else if (best !== undefined) text += ' ' + t('yourBest', { time: formatTime(best) });
    if (shortest.length < usefulSteps(steps)) other = 'shorter';
  }
  const fill = (id, words) => { find(id).textContent = words; find(id).hidden = !words; };
  fill('win-title', t(title));
  fill('win-line', line);
  fill('win-text', text);
  fill('other-text', other && t(other));
  fill('other-line', other && asOneLine(shortest));
  find('again-button').textContent = t(daily ? 'backToStart' : 'playAnother');
  find('win-dialog').showModal();
}

// How many steps lead to the last result. The player can also have done steps that turned out not to matter.
function usefulSteps(steps) {
  const needed = new Set([steps.at(-1)[2]]);
  let amount = 0;
  for (const [from, , to] of steps.toReversed()) {
    if (!needed.has(to)) continue;
    needed.add(from);
    amount++;
  }
  return amount;
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#classic.
   That makes the Back button of the phone go to the start screen instead of
   closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    clearTaps();
    if (name === 'home') saveGame();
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

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  game = saved;
  show(mode);
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Buttons ---------- */

find('tiles').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) tapNumber([...find('tiles').children].indexOf(button));
});
find('signs').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) tapSign(button.dataset.op);
});

find('undo-button').addEventListener('click', undoStep);
find('hint-button').addEventListener('click', askHint);
find('skip-button').addEventListener('click', skip);
find('new-button').addEventListener('click', () => askNew(game.mode));
find('home-button').addEventListener('click', () => show('home'));
find('replace-button').addEventListener('click', () => {
  find('new-dialog').close();
  startNew(dialogMode);
});

find('menu-button').addEventListener('click', () => {
  const { timed, all, powers } = rulesNow();
  const rules = [all ? 'ruleOnceAll' : 'ruleOnce', 'ruleWhole', powers && 'rulePower', game.broken && 'ruleBroken', timed ? 'ruleTimed' : 'ruleSolvable'];
  find('rules').innerHTML = rules.filter(Boolean).map(rule => `<li>${t(rule)}</li>`).join('');
  find('hint-rule').hidden = Boolean(timed);
  find('solution-button').hidden = Boolean(timed) || game.finished;
  find('solution-button').textContent = t('showSolution');
  find('menu-dialog').showModal();
});

// This ends the puzzle, so it asks for a second tap.
find('solution-button').addEventListener('click', () => {
  const button = find('solution-button'), question = t('showSolutionSure');
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  clearTaps();
  giveUp();
  draw();
  showResult();
});

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

find('again-button').addEventListener('click', () => {
  find('win-dialog').close();
  if (rulesNow().daily) show('home');
  else startNew(game.mode);
});

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  const mode = button.dataset.play || button.dataset.new;
  if (!mode) return;
  const saved = readSavedGame(mode);
  if (button.dataset.play && saved && (MODES[mode].daily || !saved.finished)) continueGame(mode);
  else askNew(mode);
}
find('home').addEventListener('click', tapHome);
find('variant-list').addEventListener('click', tapHome);

/* ---------- Keyboard, for playing on a computer ----------
   The numbers and signs are buttons, so Tab and Enter work. The signs also have their own key. */

const KEYS = { '+': 'plus', '-': 'minus', '*': 'times', x: 'times', '/': 'divide', ':': 'divide', '^': 'power' };

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay()) return;
  const isUndo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z';
  if (isUndo || event.key === 'Backspace') { event.preventDefault(); undoStep(); }
  else if (event.key in KEYS && !event.ctrlKey && !event.metaKey) { event.preventDefault(); tapSign(KEYS[event.key]); }
  else if (event.key === 'Escape') { clearTaps(); draw(); }
});

/* ---------- The clock ---------- */

// Counts only while you can really play: no pop-up open and the page visible.
setInterval(() => {
  if (!canPlay() || document.hidden || document.querySelector('dialog[open]')) return;
  tick();
  drawTime();
  if (game.finished) {            // the time is up
    clearTaps();
    draw();
    showResult();
  }
}, 1000);

// Save when the player switches to another app. Android may close us after that.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && view !== 'home') saveGame();
  if (!document.hidden && view === 'home') draw();   // there may be a new Daily puzzle
});

/* ---------- Start ---------- */

// Normally the start screen, or straight into a game when the address says so
useLanguage(draw);      // see language.js; every text is ready after this
useAges(draw);          // see ages.js
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
