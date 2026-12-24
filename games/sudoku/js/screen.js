/*
  Sudoku, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

const HEART = '<path d="M12 21S3 14.6 3 8.5A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.5C21 14.6 12 21 12 21z"/>';

let selected = 0;        // the cell the player picked
let notesOn = false;     // is the Notes button switched on?
let paused = false;
let making = false;      // true while a new puzzle is being made
let makeNumber = 0;      // goes up with every request, so an outdated puzzle can be ignored
let view = 'home';       // 'home' or the name of a mode, see MODES in game.js
let boardShown = PLAIN;  // the board on the game screen, also while its puzzle is still being made

/* ---------- Building the board and the keypad ---------- */

let cells = [], keys = [];   // the buttons on the board and on the keypad
let builtFor = null;         // the shape they were made for
let noteColumns = 3;         // notes sit in rows of three, but of two in a 4 by 4 grid and of four in big grids
let marksOf = [];            // per cell: the signs, group or line it belongs to in words, for screen readers

const eraseKey = () => `<button data-digit="0" aria-label="${t('erase')}">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7zM12 9l5 6M17 9l-5 6"/></svg>
</button>`;

// Makes the buttons for a shape. Does nothing when they are already there.
function buildBoard(shape, irregular) {
  if (builtFor === shape) return;
  builtFor = shape;
  const { size, digits, boxOf, colOf, extraUnits, evenCells, signs, cages, lines } = shape;
  const colours = irregular ? colourBoxes(shape) : [];

  cells = boxOf.map((box, cell) => {
    const button = document.createElement('button');
    // A thick line wherever the neighbour to the right or below is in another box
    button.classList.toggle('line-right', colOf[cell] < size - 1 && boxOf[cell + 1] !== box);
    button.classList.toggle('line-below', !shape.noBoxes && cell + size < boxOf.length && boxOf[cell + size] !== box);
    if (irregular) button.classList.add('tint-' + colours[box]);
    if (extraUnits.some(unit => unit.includes(cell))) button.classList.add('tint-1');  // Diagonal, Windows
    if (evenCells.includes(cell)) button.classList.add('even');
    return button;
  });
  find('board').replaceChildren(...cells);
  if (signs.length) find('board').insertAdjacentHTML('beforeend', drawSigns(shape));
  if (cages.length) find('board').insertAdjacentHTML('beforeend', drawCages(shape));
  if (lines.length) find('board').insertAdjacentHTML('beforeend', drawLines(shape));
  marksOf = describeMarks(shape);
  find('board').classList.toggle('irregular', irregular);
  find('board').classList.toggle('tinted', irregular || extraUnits.length > 0);
  find('board').style.setProperty('--size', size);   // style.css uses these to size everything
  find('board').classList.toggle('big', size > 9);   // numbers of two digits need a smaller letter
  noteColumns = size === 4 ? 2 : size > 9 ? 4 : 3;
  find('board').style.setProperty('--note-columns', noteColumns);
  find('board').style.setProperty('--note-rows', Math.ceil(size / noteColumns));

  // data-digit tells the click handler which key it is
  find('keypad').innerHTML = digits.map(digit =>
    `<button data-digit="${digit}"><b>${digit}</b><small></small></button>`).join('') + eraseKey();
  find('keypad').dataset.size = size;                // style.css arranges the keys per size
  keys = [...find('keypad').children];
}

// Dots and Greater than: one drawing on top of the whole board, in which a cell is 1 by 1.
function drawSigns({ size, rowOf, colOf, signs }) {
  const marks = signs.map(({ cells: [first, second], sign }) => {
    const sideways = second === first + 1;
    const x = colOf[first] + (sideways ? 1 : .5), y = rowOf[first] + (sideways ? .5 : 1);  // the middle of the shared edge
    if (sign === 'black' || sign === 'white') return `<circle class="${sign}-dot" cx="${x}" cy="${y}" r=".13"/>`;
    // A > sign, turned so that the point is on the side of the smaller digit
    const turn = (sideways ? 0 : 90) + (sign === 'more' ? 0 : 180);
    return `<path d="M-.07 -.13L.07 0L-.07 .13" transform="translate(${x} ${y}) rotate(${turn})"/>`;
  });
  // Every > is drawn twice: first a wide one in the colour of the board, so that the line does not run through it
  const all = marks.join('');
  return `<svg class="signs" viewBox="0 0 ${size} ${size}" aria-hidden="true"><g class="under">${all}</g><g>${all}</g></svg>`;
}

// Killer: a dashed line around every cage, just inside its cells, and the total in its first cell.
function drawCages({ size, rowOf, colOf, cages }) {
  const gap = .07;                       // from the edge of the cell to the dashed line
  let path = '', totals = '';
  for (const { cells, total } of cages) {
    const inCage = (row, column) => column >= 0 && column < size && cells.includes(row * size + column);
    for (const cell of cells) {
      const row = rowOf[cell], column = colOf[cell], first = cell === cells[0];
      // Draws the line along one side. (down, right) is the step to the neighbour on that side.
      for (const [down, right] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (inCage(row + down, column + right)) continue;
        // Where the line ends on both sides: before the corner when the cage stops there, at the edge of
        // the cell when it goes on, and a bit past the edge when the cage turns the corner.
        const end = side => {
          const nextRow = row + (right ? side : 0), nextColumn = column + (down ? side : 0);
          if (!inCage(nextRow, nextColumn)) return .5 - gap;
          return inCage(nextRow + down, nextColumn + right) ? .5 + gap : .5;
        };
        const room = first && (down === -1 || right === -1) ? (down ? .4 : .28) + (total > 9 && down ? .12 : 0) : 0;   // for the total
        const x = column + .5 + right * (.5 - gap), y = row + .5 + down * (.5 - gap);
        const from = room ? -.5 + room : -end(-1), to = end(1);
        path += down ? `M${(x + from).toFixed(2)} ${y.toFixed(2)}H${(x + to).toFixed(2)}` : `M${x.toFixed(2)} ${(y + from).toFixed(2)}V${(y + to).toFixed(2)}`;
      }
    }
    totals += `<text data-cell="${cells[0]}" x="${colOf[cells[0]] + .05}" y="${rowOf[cells[0]] + .27}">${total}</text>`;
  }
  return `<svg class="signs cages" viewBox="0 0 ${size} ${size}" aria-hidden="true"><path d="${path}"/>${totals}</svg>`;
}

// Thermo: a thick line for every list of cells, with a round bulb where the lowest digit goes.
function drawLines({ size, rowOf, colOf, lines }) {
  const middle = cell => `${colOf[cell] + .5} ${rowOf[cell] + .5}`;
  const all = lines.map(line => `<path d="M${line.map(middle).join('L')}"/>
    <circle cx="${colOf[line[0]] + .5}" cy="${rowOf[line[0]] + .5}" r=".37"/>`).join('');
  return `<svg class="signs lines" viewBox="0 0 ${size} ${size}" aria-hidden="true">${all}</svg>`;
}

// All of that in words: per cell the text that a screen reader adds to it.
function describeMarks(shape) {
  const { boxOf, cages, lines } = shape;
  const texts = describeSigns(shape).map(signs => signs.map(({ sign, side }) => () => t(sign + 'Sign', { side: t(side + 'Side') })));
  for (const { cells, total } of cages) for (const cell of cells) texts[cell].push(() => t('inCage', { n: cells.length, total }));
  for (const line of lines) line.forEach((cell, i) => texts[cell].push(() => t('onLine', { n: i + 1, total: line.length })));
  return boxOf.map((_, cell) => () => texts[cell].map(text => ', ' + text()).join(''));   // functions, because the language can change
}

// The signs seen from each cell: a list per cell of { sign, side }.
function describeSigns({ boxOf, signs }) {
  const list = boxOf.map(() => []), opposite = { more: 'less', less: 'more' };
  for (const { cells: [first, second], sign } of signs) {
    const sideways = second === first + 1;
    list[first].push({ sign, side: sideways ? 'right' : 'below' });
    list[second].push({ sign: opposite[sign] ?? sign, side: sideways ? 'left' : 'above' });
  }
  return list;
}

// Gives each irregular box one of four colours, so that boxes that touch always differ.
// Like colouring a map: four colours are always enough. Returns a list: box -> 0, 1, 2 or 3.
function colourBoxes({ size, boxOf, colOf }) {
  const touching = Array.from({ length: size }, () => new Set());
  boxOf.forEach((box, cell) => {
    for (const next of [colOf[cell] < size - 1 ? cell + 1 : cell, cell + size]) {
      if (next < boxOf.length && boxOf[next] !== box) {
        touching[box].add(boxOf[next]);
        touching[boxOf[next]].add(box);
      }
    }
  });
  const colours = [];
  // Tries a colour for this box, then goes on with the next. Comes back if that gets stuck.
  const colour = box => box === size || [0, 1, 2, 3].some(choice => {
    if ([...touching[box]].some(other => colours[other] === choice)) return false;
    colours[box] = choice;
    if (colour(box + 1)) return true;
    colours[box] = undefined;
    return false;
  });
  colour(0);
  return colours;
}

/* ---------- Drawing ---------- */

function draw() {
  const covered = paused || making;
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  find('cover').hidden = !covered;
  // "inert" switches off taps and keyboard focus
  find('board').inert = covered;
  find('controls').inert = covered;
  drawTitle();
  // While a Chaos puzzle is being made its shape is not known yet, so a normal board stands in
  if (!game || making) buildBoard(shapeOf(boardShown), false);
  else buildBoard(shapeNow(), Boolean(game.boxOf));
  find('cover-text').textContent = t(making ? 'makingPuzzle' : 'paused');
  find('resume-button').hidden = making;
  drawZoom(covered);
  if (!game || making) {                     // the old game must not shine through
    for (const id of ['level-text', 'mistakes-text', 'time-text']) find(id).textContent = '';
    find('pause-button').disabled = true;
    return;
  }

  const shape = shapeNow(), selectedDigit = game.digits[selected];

  cells.forEach((button, cell) => {
    const digit = game.digits[cell];
    const noteDigits = shape.digits.filter(n => game.notes[cell] & bitOf(n));
    const wrong = showsMistakes() && isWrong(cell);

    // While covered the board is empty, so pausing cannot be used to think for free.
    const content = covered ? '' : digit ? String(digit) : noteDigits.map(n =>
      `<i class="note" style="grid-area: ${Math.ceil(n / noteColumns)} / ${(n - 1) % noteColumns + 1}">${n}</i>`).join('');
    // Only replace what changed. That is much faster on a board full of notes.
    if (button.dataset.content !== content) {
      button.dataset.content = content;
      button.innerHTML = content;
    }

    // classList.toggle(name, yesOrNo) adds or removes a CSS class
    button.classList.toggle('given', isGiven(cell));
    button.classList.toggle('wrong', wrong);
    button.classList.toggle('selected', cell === selected);
    button.classList.toggle('peer', shape.peers[selected].includes(cell));
    button.classList.toggle('same', settings.highlightSame && digit !== 0 && digit === selectedDigit);

    // For screen readers, and so that the Tab key stops at one cell instead of 81
    button.tabIndex = cell === selected ? 0 : -1;
    button.setAttribute('aria-label', t('rowColumn', { row: shape.rowOf[cell] + 1, column: shape.colOf[cell] + 1 }) + ', ' +
      (digit ? digit + (isGiven(cell) ? ', ' + t('given') : '') + (wrong ? ', ' + t('wrong') : '')
             : noteDigits.length ? t('notesList', { digits: noteDigits.join(' ') }) : t('empty')) +
      (shape.evenCells.includes(cell) ? ', ' + t('shaded') : '') +
      marksOf[cell]());
  });

  // Killer: the total in the selected cell needs a colour that shows up on mint
  for (const total of find('board').querySelectorAll('.cages text')) {
    total.classList.toggle('on-selected', Number(total.dataset.cell) === selected);
  }

  for (const key of keys.slice(0, -1)) {
    const digit = Number(key.dataset.digit), left = countLeft(digit);
    key.querySelector('small').textContent = left ? t('digitLeft', { n: left }) : t('digitDone');
    key.classList.toggle('done', left === 0);
    key.setAttribute('aria-label', `${digit}, ${t('digitLeft', { n: left })}`);
  }

  find('keypad').classList.toggle('notes', notesOn);
  find('notes-button').setAttribute('aria-pressed', notesOn);
  const ended = hasEnded(), run = game.run;
  find('undo-button').disabled = covered || ended || !game.history.length;
  find('notes-button').disabled = covered || ended;
  find('hint-button').disabled = covered || ended || hintsLeft() === 0;
  find('hint-text').textContent = run ? t('hints', { n: run.hints }) : t('hint');
  // In a run you can only go on when the puzzle or the run has ended
  find('new-button').hidden = (Boolean(run) && !ended) || game.mode === 'daily';
  find('new-text').textContent = t(!run ? 'new' : run.over ? 'newRun' : 'next');
  find('pause-button').disabled = ended;
  for (const key of keys) key.disabled = covered || ended;

  find('level-text').textContent = run ? t('puzzleNumber', { n: run.number }) : t(game.level);
  drawMiddleStatus();
  drawTime();
}

// Right in the status line: the time played. Timed shows its countdown in the middle instead.
function drawTime() {
  const timed = game.mode === 'timed';
  find('time-text').textContent = timed ? t('solvedCount', { n: game.run.solved }) : formatTime(game.seconds);
  find('time-text').setAttribute('aria-label', timed ? t('solvedCount', { n: game.run.solved }) : t('timePlayed', { time: formatTime(game.seconds) }));
  if (timed) drawMiddleStatus();
}

// The middle: lives in Endless, the countdown in Timed, otherwise the number of mistakes
function drawMiddleStatus() {
  const box = find('mistakes-text'), run = game.run;
  box.classList.toggle('lives', game.mode === 'endless');
  box.classList.toggle('countdown', game.mode === 'timed');
  box.classList.toggle('hurry', game.mode === 'timed' && run.timeLeft <= 30);
  if (game.mode === 'endless') {
    const total = MODES.endless.start.lives;
    box.innerHTML = Array.from({ length: total }, (_, i) => `<svg class="${i < run.lives ? '' : 'lost'}" viewBox="0 0 24 24">${HEART}</svg>`).join('');
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', t('livesOf', { n: run.lives, total }));
  } else {
    box.textContent = run ? formatTime(run.timeLeft) : settings.showMistakes ? t('mistakes', { n: game.mistakes }) : '';
    box.removeAttribute('role');
    if (run) box.setAttribute('aria-label', t('timeLeftLong', { time: formatTime(run.timeLeft) }));
    else box.removeAttribute('aria-label');
  }
}

// The start screen: one row per way to play, and a button for the variants
function drawHome() {
  find('mode-list').innerHTML = Object.keys(MODES).filter(mode => !MODES[mode].boards).map(modeRow).join('');
  const saved = readSavedGame('variants', lastBoard('variants'));
  find('variants-text').textContent = canContinue(saved) ? describeSaved(saved) : t('aboutVariants');
}

// One row, with a play button that continues or starts.
// "New" is only there when there is a game to go on with.
function modeRow(mode) {
  const { about, daily } = MODES[mode], name = t(mode);
  const saved = readSavedGame(mode, PLAIN), goesOn = canContinue(saved), best = bestRun(mode);
  const text = daily ? describeDaily(saved) : goesOn ? describeSaved(saved) : t(about);
  return `<li class="mode">
    <div>
      <h3>${name}</h3>
      <p>${text}</p>
      ${best ? `<p class="best">${t('bestRun', { n: best })}</p>` : ''}
    </div>
    ${goesOn && !daily ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
    <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
    </button>
  </li>`;
}

// Above the board. There is little room, so a variant is called by its rule, or else its size.
// A big board has a zoom button up there too, so the rule goes on a second line.
function drawTitle() {
  const { size, rule } = boardShown, big = shapeOf(boardShown).size > 9;
  find('mode-title').textContent = t(!MODES[view].boards ? view : rule !== 'none' && !big ? rule : size);
  if (big && rule !== 'none') find('mode-title').insertAdjacentHTML('beforeend', `<small>${t(rule)}</small>`);
}

/* ---------- Zoom ----------
   Only the board can be enlarged. It then moves inside its own place on the screen (.stage),
   so the buttons and the number keys always stay in view. Zooming the whole page is switched
   off in style.css (touch-action) and by the touchmove listener below. */

const EASY_CELL = 50, LARGEST_CELL = 84;   // pixels: easy to read and tap, and the most you can zoom in
let cellSize = 0;          // how big the cells are now, or 0 to show the whole board
let zoomTipShown = false;

// How big a cell is when the whole board is in view
const wholeBoardCell = () => Math.min(find('stage').offsetWidth, find('stage').offsetHeight) / shapeOf(boardShown).size;
const hasSmallCells = () => shapeOf(boardShown).size > 9 && wholeBoardCell() < EASY_CELL - 6;

// Called when a game opens. Boards with small cells start enlarged, unless the player switched that off.
function resetZoom() {
  cellSize = shapeOf(boardShown).size > 9 ? settings.bigCell : 0;
}

function drawZoom(covered) {
  const stage = find('stage'), before = stage.classList.contains('zoomed');
  const zoomed = !covered && cellSize > wholeBoardCell();
  find('zoom-button').hidden = !hasSmallCells() && !zoomed;
  find('zoom-button').disabled = covered;
  find('zoom-button').setAttribute('aria-pressed', zoomed);
  stage.classList.toggle('zoomed', zoomed);
  stage.style.setProperty('--zoomed-size', shapeOf(boardShown).size * cellSize + 'px');
  if (zoomed && !before) {
    showSelected();
    if (!zoomTipShown) say(t('zoomTip'));
    zoomTipShown = true;
  }
}

// Moves an enlarged board so that the selected cell is in view
function showSelected() {
  cells[selected]?.scrollIntoView({ block: 'center', inline: 'center' });
}

// Remembers the zoom for the next big board
function saveZoom() {
  if (shapeOf(boardShown).size <= 9) return;
  settings.bigCell = cellSize;
  save(SETTINGS_KEY, settings);
}

find('zoom-button').addEventListener('click', () => {
  cellSize = cellSize > wholeBoardCell() ? 0 : EASY_CELL;
  saveZoom();
  draw();
});
window.addEventListener('resize', () => { if (view !== 'home') draw(); });   // also when the phone is turned

// Zooming with two fingers. While they move, the spot between them stays between them.
let pinch = null;    // how it started: the distance between the fingers and the size of the cells

const fingers = ({ touches: [one, two] }) => ({
  distance: Math.hypot(one.clientX - two.clientX, one.clientY - two.clientY),
  x: (one.clientX + two.clientX) / 2,
  y: (one.clientY + two.clientY) / 2
});

find('stage').addEventListener('touchstart', event => {
  if (event.touches.length !== 2 || paused || making) return;
  const whole = wholeBoardCell(), start = Math.max(cellSize, whole);
  pinch = { distance: fingers(event).distance, start, whole };
});

// "passive: false" allows preventDefault, which stops the browser from zooming the whole page
document.addEventListener('touchmove', event => {
  if (event.touches.length < 2) return;
  if (event.cancelable) event.preventDefault();
  if (!pinch || event.touches.length !== 2) return;
  const { distance, x, y } = fingers(event), stage = find('stage');
  const before = find('board').getBoundingClientRect();
  const wanted = Math.min(LARGEST_CELL, pinch.start * distance / pinch.distance);
  cellSize = wanted > pinch.whole * 1.05 ? wanted : 0;      // nearly the whole board: show all of it
  stage.classList.toggle('zoomed', cellSize > 0);
  stage.style.setProperty('--zoomed-size', shapeOf(boardShown).size * cellSize + 'px');
  const after = find('board').getBoundingClientRect();
  stage.scrollLeft += after.left + (x - before.left) / before.width * after.width - x;
  stage.scrollTop += after.top + (y - before.top) / before.height * after.height - y;
}, { passive: false });

for (const type of ['touchend', 'touchcancel']) {
  document.addEventListener(type, () => {
    if (!pinch) return;
    pinch = null;
    saveZoom();
    draw();
  });
}

// For example "Wednesday, Medium" or "Solved in 6:40, next one tomorrow"
function describeDaily(saved) {
  if (saved?.finished) return t('solvedNextTomorrow', { time: formatTime(saved.seconds) });
  return `${weekdayName()}, ${saved ? describeSaved(saved) : t(dailyLevel())}`;
}

// Where you were, for example "6x6 Chaos, Medium, 3:12" or "Puzzle 4, 3 lives"
const describeSaved = saved => [describeBoard(saved.board), describeProgress(saved)].filter(Boolean).join(', ');

function describeProgress({ mode, level, run, seconds, finished }) {
  if (!run) return `${t(level)}, ${formatTime(seconds)}`;
  return t('puzzleNumber', { n: run.number + (finished ? 1 : 0) }) + ', ' +
    (mode === 'timed' ? t('timeLeft', { time: formatTime(run.timeLeft) }) : t('lives', { n: run.lives }));
}

// The key of a text about a rule: ('about', 'chaos') gives 'aboutChaos'
const ruleText = (kind, rule) => kind + rule[0].toUpperCase() + rule.slice(1);

/* ---------- The rules ---------- */

// The rules in words: first the main rule, then the extra rule of this board if it has one
function rulesOf(board) {
  const { digits } = shapeOf(board), { size, rule } = board;
  const box = rule === 'chaos' ? t('boxOutlined') : t('boxNormal', SIZES[size]);
  const even = digits.filter(digit => digit % 2 === 0).join(', ');
  const noBoxes = rule !== 'chaos' && !hasBoxes(size);          // 5x5 and 7x7
  return {
    main: t(noBoxes ? 'mainRuleNoBox' : 'mainRule', { box, size: digits.length }) + ' ' + t('oneSolution'),
    extra: rule === 'none' ? '' : t(noBoxes && rule === 'greater' ? 'ruleGreaterNoBox' : ruleText('rule', rule), { size: digits.length, even, sum: digits.length * (digits.length + 1) / 2 })
  };
}

// A small example for each rule. Every character is one cell, row by row.
// digits: what is in it (. is empty, x is a cross)   tints: its colour, 0 to 3
// boxes:  in which box it is, for the thick lines     even: which cells are shaded
// cages and lines: as in makeShape() in generator.js
const NINE_BOXES = '000111222'.repeat(3) + '333444555'.repeat(3) + '666777888'.repeat(3);
const EXAMPLES = {
  none: { size: 9, boxes: NINE_BOXES,
    tints: '000000030 000000030 000000030 000222030 222222232 000222030 000000030 000000030 000000030' },
  noBox: { size: 5, tints: '00030 00030 22232 00030 00030' },          // the main rule on 5x5 and 7x7
  chaos: { size: 4, boxes: '0001 0211 2231 2333', tints: '0001 0211 2231 2333' },
  diagonal: { size: 9, boxes: NINE_BOXES,
    tints: '100000001 010000010 001000100 000101000 000010000 000101000 001000100 010000010 100000001' },
  windows: { size: 9, boxes: NINE_BOXES,
    tints: '000000000 011101110 011101110 011101110 000000000 011101110 011101110 011101110 000000000' },
  evenodd: { size: 3, digits: '835 261 947', even: '100 100 010' },
  knight: { size: 5, digits: '.x.x. x...x ..5.. x...x .x.x.', tints: '03030 30003 00100 30003 03030' },
  king: { size: 3, digits: 'x.x .5. x.x', tints: '303 010 303' },
  dots: { size: 3, digits: '365 481 279' },
  greater: { size: 3, digits: '365 481 279' },
  killer: { size: 3, digits: '365 481 279', cages: [{ cells: [0, 1], total: 9 }, { cells: [2, 5], total: 6 }, { cells: [3, 6], total: 6 }, { cells: [4, 7, 8], total: 24 }] },
  thermo: { size: 3, digits: '365 481 279', lines: [[6, 3, 4], [5, 2, 1]] }
};

function rulePicture(rule) {
  const { size, cages, lines: paths, ...texts } = EXAMPLES[rule];
  // Without the spaces, which are only there to make the lists above readable
  const [digits, tints, boxes, even] = ['digits', 'tints', 'boxes', 'even'].map(name => (texts[name] ?? '').replaceAll(' ', ''));
  let squares = '', lines = '';
  for (let cell = 0; cell < size * size; cell++) {
    const x = cell % size, y = Math.floor(cell / size), digit = digits[cell] ?? '.';
    squares += `<rect class="tint-${tints[cell] ?? 0}" x="${x}" y="${y}" width="1" height="1"/>`;
    if (even[cell] === '1') squares += `<rect class="shade" x="${x + .09}" y="${y + .09}" width=".82" height=".82" rx=".16"/>`;
    if (digit === 'x') squares += `<path class="cross" d="M${x + .3} ${y + .3}l.4 .4m0 -.4l-.4 .4"/>`;
    else if (digit !== '.') squares += `<text x="${x + .5}" y="${y + .71}">${digit}</text>`;
    if (x < size - 1 && boxes[cell] !== boxes[cell + 1]) lines += `M${x + 1} ${y}v1`;
    if (y < size - 1 && boxes[cell] !== boxes[cell + size]) lines += `M${x} ${y + 1}h1`;
  }
  // The marks come from the same code as on the board
  const grid = { size, boxOf: [...digits].map(() => 0), rowOf: [...digits].map((_, cell) => Math.floor(cell / size)), colOf: [...digits].map((_, cell) => cell % size) };
  const signs = rule === 'dots' || rule === 'greater' ? drawSigns({ ...grid, signs: findSigns(grid, rule, [...digits].map(Number)) })
    : cages ? drawCages({ ...grid, cages }) : paths ? drawLines({ ...grid, lines: paths }) : '';
  return `<svg class="example" viewBox="-.05 -.05 ${size + .1} ${size + .1}" aria-hidden="true" style="--line-width: ${size / 90}">${squares}
    <path class="box-lines" d="${lines}M0 0h${size}v${size}h-${size}z"/>${signs}</svg>`;
}

const ruleBlock = (title, text, picture = '') =>
  `<section class="rule">${title ? `<h3>${title}</h3>` : ''}${picture}<p>${text}</p></section>`;

// Opens the explanation. With a board: only what you need for that board.
// Without one: everything, from the start screen.
function openRules(board, mode) {
  const { main, extra } = rulesOf(board ?? PLAIN);
  const blocks = [];
  if (extra) blocks.push(ruleBlock(t(board.rule), extra, rulePicture(board.rule)));
  blocks.push(ruleBlock(t('mainRuleTitle'), main, rulePicture(board && !hasBoxes(board.size) ? 'noBox' : 'none')), ruleBlock(t('notes'), t('notesRule')));
  if (!board || mode === 'timed') blocks.push(ruleBlock(t('timed'), t('timedRules')));
  if (!board || mode === 'endless') blocks.push(ruleBlock(t('endless'), t('endlessRules')));
  if (!board) {
    blocks.push(`<h2>${t('variants')}</h2>`);
    for (const rule of RULES.slice(1)) blocks.push(ruleBlock(t(rule), rulesOf({ size: 'nine', rule }).extra, rulePicture(rule)));
  }
  find('rules-list').innerHTML = blocks.join('');
  find('rules-dialog').showModal();
  find('rules-dialog').scrollTop = 0;
}

find('home-rules-button').addEventListener('click', () => openRules());
find('explain-button').addEventListener('click', () => openRules(dialogBoard, 'variants'));
find('title-button').addEventListener('click', () => {
  if (view === 'timed') setPaused(true);      // covers the board, so you cannot study it for free
  openRules(boardShown, view);
});
find('menu-rules-button').addEventListener('click', () => {
  find('menu-dialog').close();
  openRules(boardShown, view);
});

let messageTimer;
// Shows a short message above the buttons for a few seconds.
function say(text) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { find('message').textContent = ''; }, 5000);
}

/* ---------- Actions ---------- */

// Digit 0 means erase.
function press(digit) {
  if (!canPlay()) return;
  if (isGiven(selected)) return say(t('partOfPuzzle'));
  if (digit === 0) eraseCell(selected);
  else if (!notesOn) {
    const result = enterDigit(selected, digit);
    if (game.mode === 'endless' && result === 'wrong') say(t('wrongLivesLeft', { lives: t('lives', { n: game.run.lives }) }));
    if (game.mode === 'timed' && result === 'wrong') say(t('wrongTimeLost', { n: TIME_STEP }));
    if (game.mode === 'timed' && result === 'paid') say(t('timeWon', { n: TIME_STEP }));
  }
  else if (game.digits[selected]) return say(t('eraseFirst'));
  else toggleNote(selected, digit);
  afterMove();
}

// Redraws, then checks if the game has ended or the board is full.
function afterMove() {
  draw();
  if (hasEnded()) return showResult();
  if (isFull() && !game.run) {
    const wrongCount = game.digits.filter((_, cell) => isWrong(cell)).length;
    say(t('fullButWrong', { n: wrongCount }));
  }
}

const canPlay = () => view !== 'home' && game && !hasEnded() && !paused && !making;

function askHint() {
  if (!canPlay()) return;
  if (hintsLeft() === 0) return say(t('noHintsLeft'));
  if (giveHint(selected)) afterMove();
  else say(t('alreadyRight'));
}

function undoMove() {
  if (!canPlay()) return;
  const cell = undo();
  if (cell !== null) selected = cell;   // show the player what changed
  draw();
  if (cell !== null && cellSize) showSelected();
}

function toggleNotesMode() {
  if (!canPlay()) return;
  notesOn = !notesOn;
  draw();
}

function setPaused(value) {
  if (!game || hasEnded() || making) return;
  paused = value;
  saveGame();
  draw();
}

// Makes a puzzle and starts it. `extra` says which mode and board it is for, see startGame().
async function makeAndStart(target, extra) {
  const myNumber = ++makeNumber;
  making = true;
  paused = false;
  say('');
  boardShown = extra.board;
  resetZoom();
  show(extra.mode);
  // A short wait gives the browser time to show "Making your puzzle" first.
  await new Promise(resolve => setTimeout(resolve, 50));
  const { shape, puzzle, solution } = await makePuzzle(extra.board, target, extra.date);
  if (myNumber !== makeNumber) return;  // the player went back in the meantime
  startGame(puzzle, solution, { ...extra, ...ownPart(extra.board, shape) });
  making = false;
  notesOn = false;
  selected = puzzle.indexOf(0);         // start on the first empty cell
  draw();
}

const newLevelGame = (mode, board, level) => makeAndStart(levelsFor(board)[level], { mode, board, level });
const newDaily = () => makeAndStart(LEVELS.nine[dailyLevel()], { mode: 'daily', board: PLAIN, level: dailyLevel(), date: today() });
const newRun = mode => makeAndStart(runTarget(1), { mode, board: PLAIN, run: freshRun(mode) });

// The next puzzle of a run keeps the lives, hints and time.
function nextPuzzle() {
  const { mode, board, seconds } = game, number = game.run.number + 1;
  makeAndStart(runTarget(number), { mode, board, seconds, run: { ...game.run, number } });
}

// What "Next", "New run" and "New" do, depending on where you are
function goOn() {
  if (making) return;
  if (game.mode === 'daily') show('home');
  else if (!game.run) openNewDialog(game.mode);
  else if (game.run.over) newRun(game.mode);
  else nextPuzzle();
}

/* ---------- The New game pop-up ---------- */

let dialogMode, dialogBoard;  // what is chosen in it right now

// Classic only asks for a level. Variants also asks for a size and a rule, and starts with
// the ones you played last.
function openNewDialog(mode) {
  if (view !== 'home') saveGame();      // so that "Continue" shows the right time
  dialogMode = mode;
  dialogBoard = lastBoard(mode);
  drawNewDialog();
  find('new-dialog').showModal();
}

function drawNewDialog() {
  const { size, rule } = dialogBoard, { boards } = MODES[dialogMode];
  const saved = readSavedGame(dialogMode, dialogBoard), goesOn = canContinue(saved);
  find('new-title').textContent = boards ? t('variants') : t('newGameIn', { name: t(dialogMode) });
  find('board-choice').hidden = !boards;
  if (boards) {
    // A radio button per size. The browser makes sure that only one is on.
    if (!find('size-list').children.length) {
      find('size-list').innerHTML = Object.keys(SIZES).map(name =>
        `<label><input type="radio" name="size" value="${name}"><span>${t(name)}</span></label>`).join('');
    }
    find('size-list').querySelector(`[value=${size}]`).checked = true;
    find('rule-select').innerHTML = variantRules(size).map(name => `<option value="${name}">${t(name)}</option>`).join('');
    find('rule-select').value = rule;
    find('rule-about').textContent = t(ruleText('about', rule));
    find('go-on-button').hidden = !goesOn;
    if (goesOn) find('go-on-button').textContent = t('goOnWith', { where: describeProgress(saved) });
  }
  // Only warn when there is something to lose
  find('new-warning').textContent = t(boards ? 'orStartNew' : 'replacesGame');
  find('new-warning').hidden = !goesOn || !(boards || saved.history.length);
  find('level-list').innerHTML = Object.entries(levelsFor(dialogBoard)).map(([id, level]) =>
    `<button data-level="${id}"><b>${t(id)}</b><small>${t(level.about)}</small></button>`).join('');
}

find('size-list').addEventListener('change', event => {
  const size = event.target.value, rules = variantRules(size);
  // Keep the chosen rule if it also works on this size
  dialogBoard = { size, rule: rules.includes(dialogBoard.rule) ? dialogBoard.rule : rules[0] };
  drawNewDialog();
});

find('rule-select').addEventListener('change', event => {
  dialogBoard = { ...dialogBoard, rule: event.target.value };
  drawNewDialog();
});

// One listener for all buttons that start a game: the levels and "Continue"
find('new-dialog').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || 'close' in button.dataset || button.id === 'explain-button') return;
  find('new-dialog').close();
  if (MODES[dialogMode].boards) rememberVariant(dialogBoard);
  if (button.id === 'go-on-button') continueGame(dialogMode);
  else newLevelGame(dialogMode, dialogBoard, button.dataset.level);
});

// The pop-up after a solved puzzle or a lost run
function showResult() {
  const run = game.run, best = bestRun(game.mode);
  if (run?.over) {
    find('win-title').textContent = t(run.timeLeft === 0 ? 'timeIsUp' : 'runOver');
    find('win-text').textContent = t('runResult', { n: run.solved, time: formatTime(game.seconds) }) + ' ' +
      (!best ? '' : run.solved === best ? t('isBestRun') : t('yourBestRun', { n: best }));
    find('again-button').textContent = t('newRun');
  } else if (run) {
    find('win-title').textContent = t('puzzleSolved', { n: run.number });
    const hints = t('hints', { n: run.hints });
    find('win-text').textContent = (game.mode === 'timed' ? t('clockAndHints', { time: formatTime(run.timeLeft), hints })
      : t('livesAndHints', { lives: t('lives', { n: run.lives }), hints })) + ' ' +
      t(run.number < ENDLESS_STEPS.length ? 'nextIsHarder' : 'hardestReached');
    find('again-button').textContent = t('nextPuzzle');
  } else {
    find('win-title').textContent = t('solved');
    find('win-text').textContent = levelResult();
    find('again-button').textContent = t(game.mode === 'daily' ? 'backToStart' : 'playAnother');
  }
  const lost = Boolean(run?.over);
  find('win-mark').setAttribute('d', lost ? 'M34 34L66 66M66 34L34 66' : 'M28 52L44 68L73 34');
  find('win-picture').classList.toggle('still', lost);
  find('win-dialog').showModal();
}

function levelResult() {
  const best = updateBest();
  const parts = [t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) })];
  if (settings.showMistakes) parts.push(t('mistakes', { n: game.mistakes }));
  if (game.hints) parts.push(t('hints', { n: game.hints }));
  const text = parts.join(', ') + '.' + (game.mode === 'daily' ? ' ' + t('newPuzzleTomorrow') : '');
  if (best === game.seconds && !game.hints) return text + ' ' + t('yourBestTime');
  return best === undefined ? text : `${text} ${t('yourBest', { time: formatTime(best) })}`;
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#endless.
   That makes the Back button of the phone go to the start screen instead of
   closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    if (name === 'home') {                      // leaving a game: save it, forget unfinished work
      if (!making) saveGame();
      making = false;
      paused = false;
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

// Opens the saved game of a mode. In Variants the one you played last.
function continueGame(mode) {
  const saved = readSavedGame(mode, lastBoard(mode));
  if (!saved) return show('home');
  game = saved;
  boardShown = saved.board;
  resetZoom();
  paused = false;
  notesOn = false;
  selected = Math.max(0, game.digits.indexOf(0));
  if (game.run && game.finished && !game.run.over) nextPuzzle();
  else show(mode);
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Taps ---------- */

// One listener on the whole board instead of 81: we look up which cell was tapped.
find('board').addEventListener('click', event => {
  const cell = cells.indexOf(event.target.closest('button'));
  if (cell === -1) return;
  finishTyping();
  selected = cell;
  draw();
});

find('keypad').addEventListener('click', event => {
  const key = event.target.closest('button');
  if (key) press(Number(key.dataset.digit));
});

find('undo-button').addEventListener('click', undoMove);
find('notes-button').addEventListener('click', toggleNotesMode);
find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', goOn);
find('home-button').addEventListener('click', () => show('home'));
find('pause-button').addEventListener('click', () => setPaused(!paused));
find('resume-button').addEventListener('click', () => setPaused(false));
find('menu-button').addEventListener('click', () => {
  resetRestartButton();
  if (view === 'timed') setPaused(true);      // covers the board, so you cannot study it for free
  find('mistakes-option').hidden = Boolean(MODES[view].start);   // in a run it is always on
  find('menu-dialog').showModal();
});

/* ---------- Pop-up windows ---------- */

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

find('again-button').addEventListener('click', () => {
  find('win-dialog').close();
  goOn();
});

// Some buttons throw work away, so they ask for a second tap. The first tap only
// changes the text. Returns true when this was the second tap.
function tappedTwice(button, question) {
  if (button.textContent === question) return true;
  button.textContent = question;
  return false;
}

// The buttons on the start screen
find('home').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.id === 'home-rules-button') return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return openNewDialog('variants');
  const mode = button.dataset.play || button.dataset.new;
  if (mode === 'daily') {
    if (readSavedGame(mode, PLAIN)) continueGame(mode);        // also to look back at today's solved board
    else newDaily();
  } else if (button.dataset.play && canContinue(readSavedGame(mode, PLAIN))) continueGame(mode);
  else if (!MODES[mode].start) openNewDialog(mode);     // pick a level first
  else if (!button.dataset.new || tappedTwice(button, t('dropRun'))) newRun(mode);
});

function resetRestartButton() {
  find('restart-button').textContent = t(game?.run ? 'endRun' : 'restartPuzzle');
  find('restart-button').disabled = making || !game || ((game.run || game.mode === 'daily') && hasEnded());
}

find('restart-button').addEventListener('click', () => {
  if (!tappedTwice(find('restart-button'), t(game.run ? 'endRunSure' : 'clearSure'))) return;
  find('menu-dialog').close();
  paused = false;
  if (game.run) {
    endRun();
    draw();
    showResult();
  } else {
    startGame(game.puzzle, game.solution, {
      mode: game.mode, board: game.board, level: game.level, date: game.date, ...ownPart(game.board, game)
    });
    draw();
  }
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
connectOption('show-mistakes', 'showMistakes');
connectOption('highlight-same', 'highlightSame');

/* ---------- Keyboard, for playing on a computer ---------- */

// On a big board a typed 1 can be the start of 10 to 16. So it waits a moment for a second digit.
let typedOne = null;   // the timer of a 1 that is still waiting

// Enters the waiting 1, if there is one
function finishTyping() {
  if (typedOne === null) return;
  clearTimeout(typedOne);
  typedOne = null;
  press(1);
}

function typeDigit(digit) {
  const { size } = shapeNow();
  if (typedOne !== null && 10 + digit <= size) {
    clearTimeout(typedOne);
    typedOne = null;
    press(10 + digit);
  } else {
    finishTyping();
    if (digit === 1 && size > 9) typedOne = setTimeout(finishTyping, 700);
    else if (digit <= size) press(digit);      // 0 erases
  }
}

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay()) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === 'z') { event.preventDefault(); undoMove(); }
    return;
  }
  if (/^[0-9]$/.test(event.key)) return typeDigit(Number(event.key));
  finishTyping();
  const { size, rowOf } = shapeNow();
  const steps = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1 };
  if (event.key in steps) {
    event.preventDefault();                              // stops the page from scrolling
    const sideways = Math.abs(steps[event.key]) === 1;
    const next = selected + steps[event.key];
    // Stay on the board, and do not jump to another row at the left and right edge
    if (next < 0 || next >= cells.length || (sideways && rowOf[next] !== rowOf[selected])) return;
    selected = next;
    draw();
    cells[selected].focus();
  } else if (['Backspace', 'Delete'].includes(event.key)) press(0);
  else if (event.key.toLowerCase() === 'n') toggleNotesMode();
});

/* ---------- The clock ---------- */

// Counts only while you can really play: not paused, no pop-up, page visible.
setInterval(() => {
  if (!canPlay() || document.hidden || document.querySelector('dialog[open]')) return;
  tick();
  if (hasEnded()) { draw(); showResult(); }   // Timed: the clock ran out
  else drawTime();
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
