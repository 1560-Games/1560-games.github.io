/*
  Test Tubes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

let selected = null;     // the tube to pour from, after the first tap
let focused = 0;         // the tube for the keyboard
let hint = null;         // the hint on the screen, see findHint() in game.js
let making = false;      // true while a new puzzle is being made
let makeNumber = 0;      // goes up with every request, so an outdated puzzle can be ignored
let view = 'home';       // 'home' or the name of a mode, see MODES in game.js

/* ---------- Building the tubes ---------- */

let tubes = [];          // the buttons, one per tube

// Makes the buttons, in two rows. Does nothing when there are enough already.
function buildBoard(amount) {
  if (tubes.length === amount) return;
  const columns = Math.ceil(amount / 2);
  tubes = Array.from({ length: amount }, () => {
    const button = document.createElement('button');
    button.innerHTML = '<span class="tube"><span class="glass"><span class="water"></span></span></span>';
    return button;
  });
  const rows = [tubes.slice(0, columns), tubes.slice(columns)].map(list => {
    const row = document.createElement('div');
    row.className = 'row';
    row.append(...list);
    return row;
  });
  find('board').replaceChildren(...rows);
  find('board').style.setProperty('--columns', columns);   // style.css uses this to size everything
}

// The water in one tube as HTML, from the bottom to the top
function drawWater(tube, hidden) {
  return tube.map((colour, i) => {
    if (i < hidden) return '<i class="layer secret">?</i>';
    const sign = settings.showSigns ? `<svg viewBox="0 0 24 24"><use href="#sign-${colour}"/></svg>` : '';
    return `<i class="layer colour-${colour}${tube[i + 1] === colour ? '' : ' surface'}">${sign}</i>`;
  }).join('');
}

// The same for screen readers, from the top to the bottom: "red, 2 blue, hidden"
function describeTube(tube, hidden) {
  if (!tube.length) return t('empty');
  const parts = [];
  for (let end = tube.length; end > 0;) {
    const run = end > hidden ? Math.min(topRun(tube.slice(0, end)), end - hidden) : 1;
    parts.push(end <= hidden ? t('hidden') : (run > 1 ? run + ' ' : '') + t('colour' + tube[end - 1]));
    end -= run;
  }
  return parts.join(', ') + (isComplete(tube, heightNow()) ? ', ' + t('complete') : '');
}

/* ---------- Drawing ---------- */

function draw() {
  stopPour();
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  find('mode-title').textContent = t(view);
  find('cover').hidden = !making;
  find('board').hidden = making;
  for (const id of ['undo-button', 'hint-button', 'new-button', 'menu-button']) find(id).disabled = making;
  find('new-button').hidden = Boolean(MODES[view].daily);
  if (making) {
    for (const id of ['level-text', 'pours-text', 'time-text']) find(id).textContent = '';
    return;
  }

  buildBoard(game.tubes.length);
  find('board').style.setProperty('--layers', heightNow());
  const [from, to] = hint?.pour ?? [];
  tubes.forEach((button, i) => {
    const tube = game.tubes[i], complete = isComplete(tube, heightNow());
    const water = button.querySelector('.water'), layers = drawWater(tube, game.hidden[i]);
    // Only replace water that changed. Asking for a colour makes the browser stop and calculate, so that is slow.
    if (water.dataset.layers !== layers) {
      water.dataset.layers = layers;
      water.innerHTML = layers;
      // Fills the corners of the round bottom when the tube tilts
      water.style.setProperty('--bottom', tube.length ? getComputedStyle(water.firstChild).backgroundColor : 'transparent');
    }
    // classList.toggle(name, yesOrNo) adds or removes a CSS class
    button.classList.toggle('selected', i === (selected ?? from));
    button.classList.toggle('hinted', i === from || i === to);
    button.classList.toggle('into', i === to);
    button.querySelector('.cork')?.remove();
    if (complete) button.querySelector('.tube').insertAdjacentHTML('beforeend', '<span class="cork"></span>');

    // For screen readers, and so that the Tab key stops at one tube instead of all of them
    button.tabIndex = i === focused ? 0 : -1;
    button.setAttribute('aria-pressed', i === selected);
    button.setAttribute('aria-label', t('tube', { n: i + 1, content: describeTube(tube, game.hidden[i]) }) +
      (i === from ? ', ' + t('pourFrom') : i === to ? ', ' + t('pourInto') : ''));
  });

  find('board').classList.toggle('solved', game.finished);
  find('undo-button').disabled = game.finished || !game.history.length;
  find('hint-button').disabled = game.finished;
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
  find('level-text').textContent = t(game.level);
  find('pours-text').textContent = t('pours', { n: game.history.length });
  drawTime();
}

function drawTime() {
  find('time-text').textContent = formatTime(game.seconds);
  find('time-text').setAttribute('aria-label', t('timePlayed', { time: formatTime(game.seconds) }));
}

// The start screen: one row per mode, with a play button that continues or starts.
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
}

// Where you were, for example "Medium, 3:12"
const describeSaved = saved => `${t(saved.level)}, ${formatTime(saved.seconds)}`;

// For example "Wednesday, Medium" or "Solved in 6:40, next one tomorrow"
function describeDaily(saved) {
  if (saved?.finished) return t('solvedNextTomorrow', { time: formatTime(saved.seconds) });
  return `${weekdayName()}, ${saved ? describeSaved(saved) : t(dailyLevel())}`;
}

let messageTimer;
// Shows a short message below the board. It goes away after a few seconds, unless `stay` is true.
function say(text, stay = false) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  if (!stay) messageTimer = setTimeout(() => { find('message').textContent = ''; }, 5000);
}

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && !making && Boolean(game) && !game.finished;

// Takes the hint off the screen
function dropHint() {
  if (!hint) return;
  hint = null;
  say('');
}

// The first tap picks a tube, the second tap pours. A second tap on water that
// cannot be poured picks that tube instead.
function tapTube(i) {
  if (!canPlay()) return;
  focused = i;
  if (selected !== null && selected !== i && canPour(selected, i)) return play(selected, i);
  const canPick = game.tubes[i].length && !isComplete(game.tubes[i], heightNow());
  if (selected === null && !canPick && !hint) say(t('tapFrom'));
  selected = canPick && selected !== i ? i : null;
  draw();
}

// Pours (see pour() in game.js) and shows the result.
async function play(from, to) {
  dropHint();
  say('');
  const amount = pour(from, to);
  selected = null;
  draw();
  if (isStuck()) say(t('stuck'), true);
  const { finished } = game;
  await showPour(from, to, amount);
  if (finished && game.finished && view === game.mode && !document.querySelector('dialog[open]')) showResult();
}

// The first tap shows the next pour, the second tap does it.
function askHint() {
  if (!canPlay()) return;
  if (hint?.back) return undoPours(hint.back);
  if (hint) return play(...hint.pour);
  selected = null;
  hint = findHint();
  game.hints++;
  saveGame();
  say(hint.text, true);
  draw();
}

function undoPours(times = 1) {
  if (!canPlay()) return;
  dropHint();
  say('');
  selected = null;
  undo(times);
  draw();
}

/* ---------- The pouring itself ----------
   draw() has already put the water in its new place. Here we play a short film of how it
   got there. A tap in the meantime ends the film at once, so nobody has to wait for it. */

let film = [];           // the running animations and the extra elements of the film

function stopPour() {
  for (const part of film.splice(0)) part instanceof Animation ? part.cancel() : part.remove();
}

// Resolves when the film is over
async function showPour(from, to, amount) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const board = find('board'), source = tubes[from].querySelector('.tube'), target = tubes[to].querySelector('.tube');
  const arriving = [...target.querySelectorAll('.layer')].slice(-amount);
  const place = element => element.getBoundingClientRect();
  // The film starts at the lifted tube, so measure where the tube stands without the lift
  source.style.transition = 'none';
  const start = place(source), end = place(target), around = place(board);
  const { width, height } = start, layer = place(arriving[0]).height;
  source.style.transition = '';

  // While pouring, the tube hangs over the middle of the board and not over the edge of the screen
  const side = end.left + end.width / 2 < around.left + around.width / 2 - 1 ? -1 : 1;
  const moveX = end.left + end.width / 2 - (side < 0 ? start.left : start.right);
  const moveY = end.top - width * .35 - start.top;

  // The water runs out when its surface touches the rim. The surface turns around the middle of
  // the tube, so the angle follows from the free height above the water and half the width.
  const angleFor = layers => side * Math.atan((height - layers * layer) / (width / 2));
  const left = game.tubes[from].length, first = angleFor(left + amount), last = angleFor(left);

  const POURING = 200 + amount * 80, timing = { duration: 280 + POURING + 260, fill: 'both' };
  const begin = 280 / timing.duration, stop = (280 + POURING) / timing.duration;    // as a part of the whole film
  const run = (element, frames) => {
    const animation = element.animate(frames, timing);
    film.push(animation);
    return animation;
  };

  tubes[from].style.zIndex = 2;
  film.push({ remove: () => { tubes[from].style.zIndex = ''; source.style.transformOrigin = ''; } });
  source.style.transformOrigin = side < 0 ? '0 0' : '100% 0';
  const tilted = angle => `translate(${moveX}px, ${moveY}px) rotate(${angle}rad)`;
  const main = run(source, [
    { transform: `translate(0px, ${-width * .32}px) rotate(0rad)`, easing: 'ease-in-out' },
    { transform: tilted(first), offset: begin },
    { transform: tilted(last), offset: stop, easing: 'ease-in-out' },
    { transform: 'translate(0px, 0px) rotate(0rad)' }
  ]);
  // The water turns the other way, which keeps it level
  const level = angle => `rotate(${-angle}rad) scaleY(${Math.cos(angle)})`;
  const water = source.querySelector('.water');
  run(water, [
    { transform: level(0), easing: 'ease-in-out' },
    { transform: level(first), offset: begin },
    { transform: level(last), offset: stop, easing: 'ease-in-out' },
    { transform: level(0) }
  ]);

  // The same layers shrink in one tube and grow in the other
  const full = layer + 'px', none = '0px';
  for (const element of arriving) {
    const leaving = element.cloneNode(true);
    water.append(leaving);
    film.push(leaving);
    run(leaving, [{ height: full }, { height: full, offset: begin }, { height: none, offset: stop }, { height: none }]);
    run(element, [{ height: none }, { height: none, offset: begin }, { height: full, offset: stop }, { height: full }]);
  }
  if (!left) {     // the last water leaves, so the round bottom runs dry as well
    const colour = getComputedStyle(arriving[0]).backgroundColor;
    run(water, [{ '--bottom': colour }, { '--bottom': colour, offset: stop }, { '--bottom': 'transparent', offset: stop }, { '--bottom': 'transparent' }]);
  }

  const stream = document.createElement('span');
  stream.className = 'stream ' + arriving[0].classList[1];
  const thick = Math.max(4, width * .13), before = game.tubes[to].length - amount;
  Object.assign(stream.style, {
    left: end.left + end.width / 2 - around.left - thick / 2 + 'px', width: thick + 'px',
    top: end.top - around.top - width * .35 + 'px', height: width * .35 + height - before * layer - 2 + 'px'
  });
  board.append(stream);
  film.push(stream);
  run(stream, [{ opacity: 0 }, { opacity: 0, offset: begin }, { opacity: 1, offset: begin }, { opacity: 1, offset: stop }, { opacity: 0, offset: stop }, { opacity: 0 }]);

  // The cork goes on when the tube is full
  const cork = target.querySelector('.cork');
  if (cork) run(cork, [{ opacity: 0, transform: 'translateY(-80%)' }, { opacity: 0, transform: 'translateY(-80%)', offset: stop }, { opacity: 1, transform: 'none' }]);

  // "finished" fails when stopPour() ends the film early. That is fine.
  await main.finished.then(() => { if (film.includes(main)) stopPour(); }, () => {});
}

// Makes a puzzle and starts it.
async function makeAndStart(mode, level, date) {
  const myNumber = ++makeNumber;
  making = true;
  hint = null;
  say('');
  show(mode);
  // A short wait gives the browser time to show "Making your puzzle" first.
  await new Promise(resolve => setTimeout(resolve, 50));
  const puzzle = await makePuzzle(MODES[mode].levels[level], date);
  if (myNumber !== makeNumber) return;  // the player went back in the meantime
  startGame(puzzle, mode, level, date);
  making = false;
  selected = null;
  focused = 0;
  draw();
}

let dialogMode;  // the mode the New game pop-up is open for

function openNewDialog(mode) {
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('level-list').innerHTML = Object.entries(MODES[mode].levels).map(([id, level]) =>
    `<button data-level="${id}"><b>${t(id)}</b><small>${level.height ? t('layersHigh', { n: level.height }) + ', ' : ''}${t(level.about, { n: level.colours })}</small></button>`).join('');
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !old || old.finished || !old.history.length;
  find('new-dialog').showModal();
}

// Adds the least possible number of pours to the pop-up. Working that out can take a few seconds on a phone.
async function showFewest(text) {
  const solved = game;
  solved.fewest ??= await fewestPours(tubesBefore(solved.history.length), heightNow());
  if (game !== solved) return;
  saveGame();
  if (solved.fewest === null || find('win-text').textContent !== text) return;
  find('win-text').textContent = text + ' ' + (solved.history.length <= solved.fewest ? t('fewestReached') : t('fewestPours', { n: solved.fewest }));
}

function showResult() {
  const best = updateBest(), { daily } = MODES[game.mode];
  let text = t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) }) +
    `, ${t('pours', { n: game.history.length })}` + (game.hints ? `, ${t('hints', { n: game.hints })}.` : '.') + (daily ? ' ' + t('newPuzzleTomorrow') : '');
  if (best === game.seconds && !game.hints) text += ' ' + t('yourBestTime');
  else if (best !== undefined) text += ' ' + t('yourBest', { time: formatTime(best) });
  find('win-text').textContent = text;
  showFewest(text);
  find('again-button').textContent = t(daily ? 'backToStart' : 'playAnother');
  find('win-dialog').showModal();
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
    dropHint();
    if (name === 'home') {                      // leaving a game: save it, forget unfinished work
      if (!making) saveGame();
      making = false;
      makeNumber++;
    }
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
  making = false;
  makeNumber++;
  game = saved;
  selected = null;
  focused = 0;
  show(mode);
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Taps on the tubes ---------- */

// A click also comes from the Enter key, the space bar and screen readers
find('board').addEventListener('click', event => {
  const i = tubes.indexOf(event.target.closest('button'));
  if (i !== -1) tapTube(i);
});

/* ---------- Buttons ---------- */

find('undo-button').addEventListener('click', () => undoPours());
find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', () => openNewDialog(game.mode));
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', () => {
  find('restart-button').textContent = t('restartPuzzle');
  find('restart-button').disabled = game.finished || !game.history.length;
  find('mystery-rule').hidden = !MODES[view].mystery;
  find('menu-dialog').showModal();
});

find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  makeAndStart(dialogMode, button.dataset.level);
});

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

find('again-button').addEventListener('click', () => {
  find('win-dialog').close();
  if (MODES[game.mode].daily) show('home');
  else openNewDialog(game.mode);
});

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  const mode = button.dataset.play || button.dataset.new;
  const saved = readSavedGame(mode);
  if (button.dataset.play && saved && (MODES[mode].daily || !saved.finished)) continueGame(mode);
  else if (MODES[mode].daily) makeAndStart(mode, dailyLevel(), today());
  else openNewDialog(mode);
}
find('home').addEventListener('click', tapHome);
find('variant-list').addEventListener('click', tapHome);

// This throws work away, so it asks for a second tap. The clock goes on, so it is no trick for a best time.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('restartSure');
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  undoPours(game.history.length);
});

// Connects a checkbox to a setting.
function connectOption(id, name) {
  find(id).checked = settings[name];
  find(id).addEventListener('change', () => {
    settings[name] = find(id).checked;
    save(SETTINGS_KEY, settings);
    draw();
  });
}
connectOption('show-signs', 'showSigns');

/* ---------- Keyboard, for playing on a computer ---------- */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay()) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === 'z') { event.preventDefault(); undoPours(); }
    return;
  }
  const columns = Math.ceil(tubes.length / 2);
  const steps = { ArrowUp: -columns, ArrowDown: columns, ArrowLeft: -1, ArrowRight: 1 };
  if (event.key in steps) {
    event.preventDefault();                              // stops the page from scrolling
    const next = focused + steps[event.key];
    if (next < 0 || next >= tubes.length) return;
    tubes[focused].tabIndex = -1;
    focused = next;
    tubes[focused].tabIndex = 0;
    tubes[focused].focus();
  } else if (event.key === 'Escape' && selected !== null) {
    selected = null;
    draw();
  }
});

/* ---------- The clock ---------- */

// Counts only while you can really play: no pop-up open and the page visible.
setInterval(() => {
  if (!canPlay() || document.hidden || document.querySelector('dialog[open]')) return;
  tick();
  drawTime();
}, 1000);

// Save when the player switches to another app. Android may close us after that.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && view !== 'home' && !making) saveGame();
  if (!document.hidden && view === 'home') draw();   // there may be a new Daily puzzle
});

/* ---------- Start ---------- */

// Normally the start screen, or straight into a game when the address says so
useLanguage(draw);      // see language.js; every text is ready after this
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
