/*
  Test Tubes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch on the board. What this game shares with our other first puzzles is in
  shared/puzzle-screen.js: the start screen, the clock, the pop-ups, and draw(), which calls drawPuzzle() here.
*/

let selected = null;     // the tube to pour from, after the first tap
let focused = 0;         // the tube for the keyboard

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

const INFO_TEXTS = ['level-text', 'pours-text', 'time-text'];

// A new drawing ends the film of the pouring, see stopPour()
function beforeDraw() {
  stopPour();
}

function drawPuzzle() {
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

  find('pours-text').textContent = t('pours', { n: game.history.length });
}

/* ---------- Actions ---------- */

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

// Adds the least possible number of pours to the pop-up. Working that out can take a few seconds on a phone.
async function showFewest(text) {
  const solved = game;
  solved.fewest ??= await fewestPours(tubesBefore(solved.history.length), heightNow());
  if (game !== solved) return;
  saveGame();
  if (solved.fewest === null || find('win-text').textContent !== text) return;
  find('win-text').textContent = text + ' ' + (solved.history.length <= solved.fewest ? t('fewestReached') : t('fewestPours', { n: solved.fewest }));
}

/* ---------- Taps on the tubes ---------- */

// A click also comes from the Enter key, the space bar and screen readers
find('board').addEventListener('click', event => {
  const i = tubes.indexOf(event.target.closest('button'));
  if (i !== -1) tapTube(i);
});

/* ---------- Buttons ---------- */

find('undo-button').addEventListener('click', () => undoPours());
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

/* ---------- What puzzle-screen.js asks for ---------- */

const makeFor = (mode, level, date) => makePuzzle(MODES[mode].levels[level], date);
const describeLevel = ({ about, height, colours }) => (height ? t('layersHigh', { n: height }) + ', ' : '') + t(about, { n: colours });
function resultParts() {
  return [t('pours', { n: game.history.length }), ...(game.hints ? [t('hints', { n: game.hints })] : [])];
}

function resetScreen() {
  selected = null;
  focused = 0;
}

function restart() {
  undoPours(game.history.length);
}

// The pop-up is open already while the phone counts the fewest pours
function afterResult(text) {
  showFewest(text);
}

function prepareMenu() {
  find('mystery-rule').hidden = !MODES[view].mystery;
}

startPuzzleScreen();
