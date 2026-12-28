/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  logic-screen.js: everything you see and touch in a logic puzzle.
  This file is the same in every logic puzzle. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  The board is one picture (a <canvas>) that the engine draws, see logic-board.js for the puzzles of Simon Tatham and
  logic-own-board.js for our own. Everything around it is
  ordinary HTML that draw() brings up to date.

  What a game chooses, in its js/levels.js:
  INPUT.drag      true if you can drag from one square to another
  INPUT.edges     [left, top, right, bottom]: how wide the edge around the squares is, counted in squares. A drag
                  that goes past the squares then stops at the last one. Without it, letting go there cancels the drag.
  INPUT.afterTap  keys to press after every tap (only Towers needs this)
  INPUT.oneButton true if a puzzle only knows one button: a long press is then an ordinary tap
  INPUT.swipe     true if a short swipe counts as a tap on the square where it started
  INPUT.between   true if a short swipe from one square to the next counts as a tap on the line between them
  INPUT.dragSecond  true if a drag is the second button, held down, and only a tap is the main one
  INPUT.digits    gives the highest digit, for a puzzle that can light up all squares with the same digit
  INPUT.refused   gives the key of a message when a tap did nothing, from its place on the picture: (x, y). Or null
  INPUT.pick      true if you can also tap a square and then the square to go to, instead of dragging
  INPUT.dragOnly  true if a tap does nothing
  INPUT.numbers   gives how many number buttons there are, for a puzzle where you fill in numbers
  INPUT.noNotes   true if such a puzzle has no small notes
  INPUT.eraseKey  the key that empties a square. Usually Backspace
  INPUT.colours   gives how many colour buttons there are, for a puzzle where you choose colours. See logic-colours.js
  INPUT.numberPicture  gives the HTML of a picture for a number button, for a puzzle that fills in something else than numbers
  INPUT.numberName     gives the key of its word
  INPUT.check     true if there is also a button to have your row or board checked. Without INPUT.colours it is a wide
                  button with the word "check" on it (Beams and balls)
  INPUT.checkedWrong   the key of the message when that check finds a mistake
  INPUT.flick     true if a swipe anywhere on the board moves something in that direction, one of eight (only Inertia)
  INPUT.startKeys keys to press as soon as a puzzle is on the screen
  INPUT.tools     for our own puzzles: gives the tools of a mode, such as "fill" and "cross". Each is { name, picture }:
                  the key of its word and the HTML of its picture. They become buttons below the board, and the
                  number of the chosen one goes to engine.chooseTool(). A puzzle of Simon Tatham gets the key 1, 2, ... instead
  LOOK.colours    the colours of the puzzle, in the order of its own list (COL_... in the C code)
  LOOK.smallest   a board with smaller squares than this can be enlarged, in pixels. 0 is never. With INPUT.drag the zoom
                  button then chooses if one finger moves the board or draws on it, see zoom.js
  LOOK.enlarged   how big the squares of an enlarged board are at first, in pixels. Usually 42
  LOOK.options    choices for the player: { name: { env, on, off, standard } }. The C code reads `env`. Without
                  an env the board gets the name as a class, for style.css.
  LOOK.count      what stands above the board: 'moves', or the text for the number of count_of() in the C code
  LOOK.countInfo  gives more to fill in in that text, from the id of the level
  LOOK.crop       how much of the empty edge on every side of the picture stays hidden, counted in squares
  LOOK.unit       how many pixels of the page one pixel of the puzzle is. Usually the puzzle draws in the real pixels
                  of the screen. Untangle needs this, because its points have a fixed size.
  LOOK.textScale  makes the texts on the board larger or smaller
  LOOK.outline    how wide the edge around shapes is, as a part of a square. Usually it is one pixel
  LOOK.line       the same for thin lines
  LOOK.follow     true if the picture must be drawn again when an enlarged board moves, see paper.scrolled
  LOOK.result     gives one more sentence for the pop-up at the end
  LOOK.rect       draws a rectangle its own way: (context, x, y, width, height, colour) => true, or false for the usual way
  LOOK.circle     the same for a circle: (context, x, y, radius, fill, outline)
  LOOK.text       the same for a text around the middle x, y: (context, x, y, size, text, colour, align)
  LOOK.hideLeft   how much of the left side of the picture stays hidden, counted in squares
  LOOK.hintText   gives the key of the words for a hint, from the number `kind` in the C code (only Quarter turn)
  LOOK.drawn      called when the board may have changed, for drawings of the game's own on top of it (only Tracks)
  LOOK.finish     called when the puzzle is solved, with a function that shows the result. For a small show before it
  LOOK.slower     how many times longer things that move or flash take than the puzzle asks. With LOOK.finish the result
                  can wait for that (only Colour the map)
  LOOK.fixedEdge  gives how many pixels at the top and the right of an enlarged board stay in place: [top, right]
  LOOK.canLose    true if a game is lost when there are no moves left. Then there is no undo, because every answer
                  tells something (only Colour code)
*/

const find = id => document.getElementById(id);

// The buttons and keys of the puzzle, with their numbers from puzzles.h
const BUTTONS = {
  main:   { down: 0x200, drag: 0x203, up: 0x206 },   // the left mouse button, or a tap
  second: { down: 0x202, drag: 0x205, up: 0x208 }    // the right mouse button, or a long press
};
const KEYS = { ArrowUp: 0x209, ArrowDown: 0x20A, ArrowLeft: 0x20B, ArrowRight: 0x20C, Enter: 0x20D, ' ': 0x20E, Backspace: 8, Delete: 8 };
const WITH_CTRL = 0x1000, WITH_SHIFT = 0x2000;

let view = 'home';       // 'home' or the name of a mode, see MODES in levels.js
let making = false;      // true while a puzzle is being made or opened
let makeNumber = 0;      // goes up with every request, so an outdated puzzle can be ignored
let hint = null;         // the hint on the screen, see askEngineForHint() in logic-game.js
let notes = false;       // do the number buttons write small notes?

/* ---------- The picture ---------- */

let pixelsPerPoint = 1;  // a sharp screen has 2 or 3 real pixels for every pixel of the page
let puzzlePixel = 1;     // how big one pixel of the puzzle is on the page, see LOOK.unit
let hiddenLeft = 0;      // how many pixels of the puzzle are hidden at the left, see LOOK.hideLeft and LOOK.crop
let hiddenTop = 0;       // and at the top

// The colours are names from the CSS, such as var(--paper). A canvas does not know those, so the browser
// works them out for us on an invisible element. Returns true if a colour changed, for example to dark mode.
function readColours() {
  const probe = find('probe');
  const colours = LOOK.colours.map(colour => {
    probe.style.color = colour;
    return getComputedStyle(probe).color;
  });
  const font = getComputedStyle(find('board')).fontFamily;
  if (paper.font === font && colours.join() === paper.colours.join()) return false;
  Object.assign(paper, { colours, font });
  return true;
}

// Makes the picture as big as the place on the screen allows, and draws it. zoom.js decides if it is enlarged.
function drawSize() {
  const stage = find('stage'), picture = find('picture');
  const width = stage.clientWidth, height = stage.clientHeight;
  if (making || !game || !width || !height) return;
  pixelsPerPoint = Math.min(3, window.devicePixelRatio || 1);
  puzzlePixel = LOOK.unit ?? 1 / pixelsPerPoint;
  const askSize = (...space) => {
    const size = engine.fitPuzzle(...space.map(pixels => Math.floor(pixels)));
    return [size >> 16, size & 0xFFFF];
  };
  const fit = scale => {
    const space = [width / puzzlePixel * scale, height / puzzlePixel * scale], size = askSize(...space);
    if (!LOOK.crop) return size;
    // Without its edge the picture has fewer squares, so they can be larger
    const counts = size.map(pixels => pixels / engine.squareSize());
    const square = Math.min(...counts.map((count, i) => space[i] / (count - 2 * LOOK.crop)));
    return askSize(...counts.map(count => count * square));
  };
  let size = fit(1);
  const fitting = engine.squareSize() * puzzlePixel;
  if (!LOOK.smallest) pinchedHere = false;        // see zoom.js
  setCellSize(fitting, LOOK.smallest);
  if (isZoomed()) size = fit(cellSize / fitting);
  hiddenLeft = Math.round((LOOK.hideLeft ?? 0) * engine.squareSize());
  size[0] -= hiddenLeft;
  hiddenTop = Math.round((LOOK.crop ?? 0) * engine.squareSize());
  if (LOOK.crop) {
    hiddenLeft = hiddenTop;
    size = size.map(pixels => pixels - 2 * hiddenTop);
  }
  // Setting the size also wipes the picture
  const sharpness = puzzlePixel * pixelsPerPoint;
  [picture.width, picture.height] = size.map(pixels => Math.round(pixels * sharpness));
  paper.context.setTransform(sharpness, 0, 0, sharpness, -hiddenLeft * sharpness, -hiddenTop * sharpness);
  find('board').style.width = size[0] * puzzlePixel + 'px';
  find('board').style.height = size[1] * puzzlePixel + 'px';
  if (LOOK.outline) paper.outline = LOOK.outline * engine.squareSize();
  if (LOOK.line) paper.line = LOOK.line * engine.squareSize();
  readColours();
  dropPicked();
  engine.drawPuzzle();
  if (hint && !hint.back) {   // the place of the hint has moved
    hint.place = placeOfHint();
    placeRing(find('hint-ring'), hint.place);
  }
  LOOK.drawn?.();
}

// Things that move or flash: the puzzle asks for time to pass, until it says that it is ready.
let lastFrame = null;
function nextFrame(now) {
  if (lastFrame === null) return;
  engine.passTime(Math.min(.1, (now - lastFrame) / 1000) / (LOOK.slower ?? 1));
  if (lastFrame === null) return;                 // it became ready just now
  lastFrame = now;
  requestAnimationFrame(nextFrame);
}
paper.setTimer = on => {
  if (on && lastFrame === null) {
    lastFrame = performance.now();
    requestAnimationFrame(nextFrame);
  } else if (!on) lastFrame = null;
};

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  find('mode-title').textContent = t(view);
  find('cover').hidden = !making;
  find('board').hidden = making;
  for (const id of ['undo-button', 'again-from-start', 'hint-button', 'new-button', 'menu-button', 'zoom-button', 'points-button']) find(id).disabled = making;
  find('new-button').hidden = Boolean(MODES[view].daily);
  drawNumbers();
  drawColours();
  drawCheck();
  drawDigits();
  drawTools();
  if (making) {
    find('level-text').textContent = find('time-text').textContent = '';
    if (LOOK.count) find('count-text').textContent = '';
    return;
  }
  if (readColours()) engine.drawPuzzle();
  find('undo-button').disabled = game.finished || !engine.canUndo();
  find('undo-button').hidden = Boolean(LOOK.canLose);
  drawSavePoints();
  find('again-from-start').disabled = game.finished || !engine.canUndo();
  // The small notes already have the fifth place in the row of buttons. There it is only in the menu
  find('again-from-start').hidden = Boolean(LOOK.canLose) || !find('notes-button').hidden;
  find('hint-button').disabled = game.finished;
  find('hint-button').hidden = Boolean(MODES[view].points);     // a hint shows how to clear the board, not how to score
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
  find('level-text').textContent = t(game.level);
  if (LOOK.count) find('count-text').textContent = t(LOOK.count, { n: LOOK.count === 'moves' ? engine.moveNumber() - 1 : engine.countNow(), ...LOOK.countInfo?.(MODES[game.mode].levels[game.level]) });
  drawTime();
  LOOK.drawn?.();
}

function drawTime() {
  find('time-text').textContent = formatTime(game.seconds);
  find('time-text').setAttribute('aria-label', t('timePlayed', { time: formatTime(game.seconds) }));
}

// The number buttons below the board, only for a puzzle with INPUT.numbers
function drawNumbers() {
  const row = find('numbers');
  row.hidden = !INPUT.numbers;
  if (!INPUT.numbers) return;
  const count = making || !game ? 0 : INPUT.numbers(MODES[game.mode].levels[game.level]);
  if (Number(row.dataset.count) !== count) {
    row.dataset.count = count;
    putInRows(row, count + 1);
    row.innerHTML = Array.from({ length: count }, (_, i) => `<button data-number="${i + 1}">${INPUT.numberPicture?.(i + 1) ?? i + 1}</button>`).join('') +
      `<button data-number="0"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-6-6zM12 9.5l5 5M17 9.5l-5 5"/></svg></button>`;
  }
  row.querySelector('[data-number="0"]').setAttribute('aria-label', t('erase'));
  if (INPUT.numberName) for (let i = 1; i <= count; i++) row.querySelector(`[data-number="${i}"]`).setAttribute('aria-label', t(INPUT.numberName(i)));
  row.classList.toggle('small', notes);
  for (const button of row.children) button.disabled = making || Boolean(game?.finished);
  find('notes-button').hidden = Boolean(INPUT.noNotes);
  find('notes-button').disabled = making || Boolean(game?.finished);
  find('notes-button').setAttribute('aria-pressed', notes);
}

// More than eight buttons are too narrow for a finger, so they get two rows
function putInRows(row, count) {
  row.classList.toggle('two-rows', count > 8);
  row.style.setProperty('--half', Math.ceil(count / 2));
}

// The colour buttons below the board, only for a puzzle with INPUT.colours
function drawColours() {
  if (!INPUT.colours) return;
  const row = find('numbers'), count = making || !game ? 0 : INPUT.colours(MODES[game.mode].levels[game.level]);
  row.hidden = false;
  if (Number(row.dataset.count) !== count) {
    row.dataset.count = count;
    putInRows(row, count + (INPUT.check ? 1 : 0));
    row.innerHTML = Array.from({ length: count }, (_, i) => `<button class="colour" data-number="${i + 1}">${colourPicture(i)}</button>`).join('') +
      (INPUT.check && count ? `<button class="check" data-check><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l5 5L19.5 7"/></svg></button>` : '');
  }
  row.querySelector('[data-check]')?.setAttribute('aria-label', t('check'));
  for (const [i, button] of [...row.querySelectorAll('.colour')].entries()) button.setAttribute('aria-label', t(COLOURS[i].name));
  for (const button of row.children) button.disabled = making || Boolean(game?.finished);
}

// Only a button to have the board checked, for a puzzle with INPUT.check but without colours
function drawCheck() {
  if (!INPUT.check || INPUT.colours) return;
  const row = find('numbers');
  row.hidden = false;
  if (!row.children.length) row.innerHTML = '<button class="check wide" data-check></button>';
  row.firstChild.textContent = t('check');
  row.firstChild.disabled = making || Boolean(game?.finished);
}

// Has the row checked that you filled in. The puzzle does nothing if it is not ready.
function checkRow() {
  if (!canPlay()) return;
  const before = engine.moveNumber();
  pressKey(75);                                     // the letter K, see before_press() in guess.c
  if (engine.moveNumber() === before) say(t(MODES[view].notReady ?? 'notReady'));
  else if (!game.finished) say(INPUT.checkedWrong ? t(INPUT.checkedWrong) : '');
}

// The digit buttons below the board, only for a puzzle with INPUT.digits. The puzzle lights up at most two digits.
let litDigits = [];

function drawDigits() {
  if (!INPUT.digits) return;
  const row = find('numbers'), highest = making || !game ? -1 : INPUT.digits(MODES[game.mode].levels[game.level]);
  row.hidden = false;
  if (Number(row.dataset.highest ?? -1) !== highest) {
    row.dataset.highest = highest;
    row.innerHTML = Array.from({ length: highest + 1 }, (_, digit) => `<button data-digit="${digit}">${digit}</button>`).join('');
  }
  if (game?.finished) litDigits = [];                // the puzzle also puts them out
  for (const [digit, button] of [...row.children].entries()) {
    button.setAttribute('aria-label', t('lightDigit', { n: digit }));
    button.setAttribute('aria-pressed', litDigits.includes(digit));
    button.disabled = making || Boolean(game?.finished);
  }
}

// Lights up a digit or puts it out again. A third digit takes the place of the oldest one.
function lightDigit(digit) {
  if (!canPlay() || digit > INPUT.digits(MODES[game.mode].levels[game.level])) return;
  const isLit = litDigits.includes(digit);
  if (!isLit && litDigits.length === 2) press(0, 0, 48 + litDigits.shift());
  press(0, 0, 48 + digit);                          // 48 is the key 0
  litDigits = isLit ? litDigits.filter(other => other !== digit) : [...litDigits, digit];
  drawDigits();
}

// The buttons to choose a tool, only for a puzzle with INPUT.tools
let tool = 0;            // the number of the chosen one

function drawTools() {
  if (!INPUT.tools) return;
  const row = find('numbers'), tools = INPUT.tools(view);
  if (tool >= tools.length) chooseTool(0);
  row.hidden = tools.length < 2;
  if (row.dataset.mode !== view) {
    row.dataset.mode = view;
    row.innerHTML = tools.map(({ picture }, number) => `<button data-tool="${number}">${picture}</button>`).join('');
  }
  for (const [number, button] of [...row.children].entries()) {
    button.setAttribute('aria-label', t(tools[number].name));
    button.setAttribute('aria-pressed', number === tool);
    button.disabled = making || Boolean(game?.finished);
  }
}

function chooseTool(number) {
  tool = number;
  if (engine?.chooseTool) engine.chooseTool(number);
  else if (engine && game) press(0, 0, 49 + number);     // 49 is the key 1. See before_press() in map.c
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
  find('variants-button').hidden = !variants.length;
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
  find('hint-ring').hidden = true;
  say('');
}

// Does something with the engine, and shows the result if that was a move.
function play(work) {
  if (!canPlay()) return;
  const before = engine.moveNumber();
  work();
  if (engine.moveNumber() === before) return;       // only a square was picked, or a drag is still going on
  dropHint();
  dropPicked();
  afterMove();
  draw();
  if (game.finished && LOOK.finish) {
    seesAll = true;                                 // see zoom.js
    drawSize();
    LOOK.finish(showResult);
  } else if (game.finished) setTimeout(showResult, 700);   // first a look at the finished board
  else if (isStuck()) setTimeout(showStuck, 700);
}

const press = (x, y, button) => engine.press(Math.round(x), Math.round(y), button);
const pressKey = key => play(() => press(0, 0, key));

// The first tap shows where the next step is, the second tap does it.
function askHint() {
  if (!canPlay()) return;
  if (hint) return play(() => engine.doHint());
  hint = askEngineForHint();
  if (!hint) return say(t('noHint'));
  saveGame();
  dropPicked();
  if (!hint.back) {
    placeRing(find('hint-ring'), hint.place);
    showInMiddle(find('hint-ring'));
  }
  say(hint.back ? t('hintBack', { n: hint.back }) : t(hint.mistake ? 'hintMistake' : LOOK.hintText?.(hint.kind) ?? 'hintStep'), true);
  draw();
}

// Puts a ring around a place on the picture, given in pixels of the puzzle
function placeRing(ring, place) {
  const [left, top, width, height] = [place[0] - hiddenLeft, place[1] - hiddenTop, ...place.slice(2)].map(pixels => pixels * puzzlePixel + 'px');
  Object.assign(ring.style, { left, top, width, height });
  ring.hidden = false;
}

// One move, so Undo brings it all back. The clock goes on, so it is no trick for a best time.
function restart() {
  if (!canPlay()) return;
  play(() => engine.restartPuzzle());
  say(t('restarted'));
}

function undoMove() {
  play(() => press(0, 0, 0x213));
}

// Shows "Making your puzzle", does the work, and shows the game. `work` may return false if it failed.
async function prepare(mode, work) {
  const myNumber = ++makeNumber;
  making = true;
  dropHint();
  say('');
  show(mode);
  // A short wait gives the browser time to show the text first.
  await Promise.all([startEngine(), new Promise(resolve => setTimeout(resolve, 50))]);
  if (myNumber !== makeNumber) return;              // the player went back in the meantime
  for (const name of Object.keys(LOOK.options ?? {})) useOption(name);
  const done = work();
  making = seesAll = false;
  litDigits = [];
  if (done === false) return show('home');
  if (INPUT.tools) chooseTool(tool);
  engine.fitPuzzle(500, 500);                       // some puzzles cannot draw or work with keys before they have a size
  for (const key of INPUT.startKeys ?? []) press(0, 0, key);
  draw();                                           // makes the place for the board visible
  drawSize();
  draw();
  if (!game.finished && isStuck()) showStuck();
}

const makeAndStart = (mode, level, date) => prepare(mode, () => startGame(mode, level, date));

function setEngineOption(name, value) {
  giveText(name, first => giveText(value, second => engine.setOption(first, second)));
}

function useOption(name) {
  const { env, on, off } = LOOK.options[name];
  if (env) setEngineOption(env, settings[name] ? on : off);
  else find('board').classList.toggle(name, settings[name]);
}

let dialogMode;  // the mode the New game pop-up is open for

// "7x9..." -> "7 by 9". Only for puzzles made of squares.
const sizeOf = id => { const [, n, m = n] = id.match(/^(\d+)(?:x(\d+))?/); return t('sizeBy', { n, m }); };
const ABOUT_LEVEL = { easy: 'aboutEasy', medium: 'aboutMedium', hard: 'aboutHard', expert: 'aboutExpert', giant: 'aboutGiant' };

function openNewDialog(mode) {
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  const { levels, sizes, noSize, describe } = MODES[mode];
  const aboutLevel = (level, id) => (describe ? describe(level, id) : (noSize ? '' : sizeOf(id) + ', ') + t(ABOUT_LEVEL[level]));
  if (sizes) drawChoices();
  else find('level-list').innerHTML = Object.entries(levels).map(([level, id]) =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${aboutLevel(level, id)}</small></button>`).join('');
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !old || old.finished || !old.moves;
  find('new-dialog').showModal();
}

// The New game pop-up of a mode with sizes: a row of sizes, a row of difficulties, and a button to start
function drawChoices() {
  const { sizes, difficulties, choices = [] } = MODES[dialogMode];
  const row = (name, title, choices, textOf) => {
    const keys = Object.keys(choices);
    const chosen = keys.includes(settings[name]) ? settings[name] : keys[0];
    return `<fieldset class="choice" ${keys.length < 2 ? 'hidden' : ''}><legend>${title}</legend>${keys.map(key =>
      `<label><input type="radio" name="${name}" value="${key}" ${key === chosen ? 'checked' : ''}><span>${textOf(key)}</span></label>`).join('')}</fieldset>`;
  };
  find('level-list').innerHTML = row('size', t('size'), sizes, key => t('size-' + key)) +
    row('difficulty', t('difficulty'), difficulties, key => t(key)) +
    '<p id="choice-text" role="status"></p>' +
    choices.map(name => `<label class="option"><input type="checkbox" data-choice="${name}" ${settings[name] === false ? '' : 'checked'}><span>${t(name)}</span></label>`).join('') +
    `<button class="main-button" data-start>${t('start')}</button>`;
  describeChoice();
}

const chosenIn = name => find('level-list').querySelector(`[name="${name}"]:checked`).value;
const chosenLevel = () => `${chosenIn('size')}-${chosenIn('difficulty')}`;

function describeChoice() {
  const { levels, describe } = MODES[dialogMode], difficulty = chosenIn('difficulty'), id = levels[chosenLevel()];
  find('choice-text').textContent = describe ? describe(difficulty, id) : `${sizeOf(id)}, ${t(ABOUT_LEVEL[difficulty])}`;
}

function showResult() {
  if (view !== game?.mode || !game.finished || document.querySelector('dialog[open]')) return;
  const { daily, points } = MODES[game.mode];
  find('again-button').textContent = t(daily ? 'backToStart' : 'playAnother');
  find('win-title').textContent = t(game.stuck ? 'stuck' : 'solved');
  if (points) {
    const best = bestScoreOf(game.mode, game.level);
    find('win-text').textContent = t('levelScore', { level: t(game.level), n: game.score }) + ' ' +
      (game.score >= best ? t('bestScore') : t('yourBestScore', { n: best }));
    return find('win-dialog').showModal();
  }
  if (game.stuck) {
    find('win-text').textContent = t('lostAbout');
    return find('win-dialog').showModal();
  }
  const best = updateBest();
  let text = t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) }) +
    (game.hints ? `, ${t('hints', { n: game.hints })}.` : '.') + (daily ? ' ' + t('newPuzzleTomorrow') : '');
  if (best === game.seconds && !game.hints) text += ' ' + t('yourBestTime');
  else if (best !== undefined) text += ' ' + t('yourBest', { time: formatTime(best) });
  if (LOOK.result) text += ' ' + LOOK.result();
  find('win-text').textContent = text.trim();
  find('win-dialog').showModal();
}

// No moves left, but not solved. Only for puzzles that have a pop-up for this.
function showStuck() {
  if (view !== game?.mode || making || game.finished || !isStuck() || !find('stuck-dialog') || document.querySelector('dialog[open]')) return;
  find('stuck-dialog').showModal();
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#classic.
   That makes the Back button of the phone go to the start screen instead of closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    dropHint();
    if (name === 'home') {                      // leaving a game: save it, forget unfinished work
      cancelTouch();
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
  if (saved) prepare(mode, () => openGame(saved));
  else show('home');
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Touching the board ----------
   The puzzles were made for a mouse with two buttons. On a phone we do this:
     a tap                    the main button
     a long press             the second button
     a drag                   the main button, held down (only with INPUT.drag)
     a long press and a drag  the second button, held down (only with INPUT.drag)
   So a touch starts undecided. It becomes one of these as soon as the finger moves, waits or lets go. */

const LONG_PRESS = 450;  // milliseconds
const STILL = 9;         // a finger that moves less than this many pixels stays where it is

let touch = null;        // { x, y, id, timer, buttons } while a finger or a mouse button is down

// From a place on the screen to a place on the picture
function onPicture(x, y) {
  const box = find('picture').getBoundingClientRect();
  return [(x - box.left) / puzzlePixel + hiddenLeft, (y - box.top) / puzzlePixel + hiddenTop];
}

const pressAt = (x, y, button) => press(...onPicture(x, y), button);

// The same while dragging, but never outside the squares, see INPUT.edges
function dragTo(x, y, button) {
  if (!INPUT.edges) return pressAt(x, y, button);
  const square = engine.squareSize(), box = find('picture').getBoundingClientRect();
  const width = box.width / puzzlePixel, height = box.height / puzzlePixel;
  const [left, top, right, bottom] = INPUT.edges.map(part => part * square + 2);
  const [pictureX, pictureY] = onPicture(x, y);
  press(Math.max(left, Math.min(width - right, pictureX)), Math.max(top, Math.min(height - bottom, pictureY)), button);
}

// The touch is now sure to be this button. Presses it at the place where the finger came down.
function decide(buttons) {
  clearTimeout(touch.timer);
  touch.buttons = buttons;
  play(() => pressAt(touch.x, touch.y, buttons.down));
}

// Lets go somewhere. The keys come after it, see INPUT.afterTap.
function letGo(x, y) {
  const { buttons, moved } = touch, before = engine.moveNumber();
  touch = null;
  play(() => {
    (moved ? dragTo : pressAt)(x, y, buttons.up);
    for (const key of INPUT.afterTap ?? []) press(0, 0, key);
  });
  if (moved || buttons !== BUTTONS.main || engine.moveNumber() !== before || !canPlay()) return;
  const why = INPUT.refused?.(...onPicture(x, y));
  if (why) say(t(why));
}

// A swipe in one of eight directions. The puzzle knows them as the keys around the 5 of the number keys on a computer.
const NUMBER_KEYS = 0x4000;
const flick = (dx, dy) => pressKey(NUMBER_KEYS + '63214789'.charCodeAt(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7));

// Forgets the touch. A drag that already started ends outside the board, where it does nothing.
function cancelTouch() {
  if (!touch) return;
  clearTimeout(touch.timer);
  if (touch.buttons && canPlay()) {
    const before = engine.moveNumber();
    press(-9999, -9999, touch.buttons.up);
    if (engine.moveNumber() > before) press(0, 0, 0x213);     // in some puzzles that is a move: take it back
  }
  touch = null;
}

/* Tapping a square and then the square to go to, only with INPUT.pick. For the puzzle this is an ordinary drag. */

let picked = null;       // the place on the screen of the first tap, or null

function dropPicked() {
  picked = null;
  if (find('pick-ring')) find('pick-ring').hidden = true;
}

function pickSquare(x, y) {
  if (picked) {
    const from = picked, before = engine.moveNumber();
    play(() => {
      pressAt(from.x, from.y, BUTTONS.main.down);
      pressAt(x, y, BUTTONS.main.drag);
      pressAt(x, y, BUTTONS.main.up);
    });
    dropPicked();
    if (engine.moveNumber() !== before) return;
  }
  // Not a move, so this may be the first tap. The puzzle only answers if there is something to pick up.
  const works = pressAt(x, y, BUTTONS.main.down);
  if (!works) return;
  pressAt(x, y, BUTTONS.main.up);
  picked = { x, y };
  const square = engine.squareSize(), [left, top] = onPicture(x, y).map(place => (Math.floor(place / square - .5) + .5) * square);
  placeRing(find('pick-ring'), [left, top, square, square]);
}

find('picture').addEventListener('pointerdown', event => {
  if (!event.isPrimary) return cancelTouch();       // a second finger: this is no tap
  cancelTouch();
  if (!canPlay() || event.button > (INPUT.oneButton ? 0 : 2)) return;
  touch = { x: event.clientX, y: event.clientY, id: event.pointerId };
  if (event.button === 2) decide(BUTTONS.second);
  else if (!INPUT.oneButton) touch.timer = setTimeout(() => { touch.held = true; decide(BUTTONS.second); }, LONG_PRESS);
});

window.addEventListener('pointermove', event => {
  if (!touch || event.pointerId !== touch.id || !canPlay()) return;
  if (!touch.buttons) {
    if (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) < STILL) return;
    if (INPUT.flick) { touch.flicked = true; clearTimeout(touch.timer); return; }
    if (INPUT.between) { touch.swiped = true; clearTimeout(touch.timer); return; }
    if (!INPUT.drag) { if (event.pointerType !== 'mouse' && !INPUT.swipe) cancelTouch(); return; }
    if (fingerMoves() && event.pointerType !== 'mouse') return cancelTouch();     // the browser moves the board
    dropPicked();
    decide(INPUT.dragSecond ? BUTTONS.second : BUTTONS.main);
  }
  touch.moved = true;
  if (!INPUT.drag) return;
  Object.assign(touch, { nowX: event.clientX, nowY: event.clientY });
  play(() => dragTo(event.clientX, event.clientY, touch.buttons.drag));
  if (isZoomed() && !touch.scrolling) { touch.scrolling = true; requestAnimationFrame(scrollAtEdge); }
});

// Dragging to the edge of an enlarged board: the board moves on by itself, so that you can draw a long line.
const SCROLL_EDGE = 34;         // pixels: how close to the edge that starts

function scrollAtEdge() {
  if (!touch?.moved || !canPlay() || !isZoomed()) return;
  const stage = find('stage'), box = stage.getBoundingClientRect(), [top, right] = LOOK.fixedEdge?.() ?? [0, 0];
  // How far the finger is into the zone at the low or the high side. Only if it went that way: a line may also start there.
  const speed = (now, start, low, high) => Math.max(-SCROLL_EDGE, Math.min(SCROLL_EDGE,
    now < start ? Math.min(0, now - low - SCROLL_EDGE) : Math.max(0, now - high + SCROLL_EDGE))) / 4;
  const before = [stage.scrollLeft, stage.scrollTop];
  stage.scrollLeft += speed(touch.nowX, touch.x, box.left, box.right - right);
  stage.scrollTop += speed(touch.nowY, touch.y, box.top + top, box.bottom);
  if (stage.scrollLeft !== before[0] || stage.scrollTop !== before[1]) play(() => dragTo(touch.nowX, touch.nowY, touch.buttons.drag));
  requestAnimationFrame(scrollAtEdge);
}

window.addEventListener('pointerup', event => {
  if (!touch || event.pointerId !== touch.id) return;
  clearTimeout(touch.timer);
  if (!canPlay()) { touch = null; return; }
  if (!touch.buttons && (INPUT.pick || INPUT.dragOnly)) {
    touch = null;
    if (INPUT.pick) pickSquare(event.clientX, event.clientY);
    return;
  }
  if (touch.flicked) {
    const dx = event.clientX - touch.x, dy = event.clientY - touch.y;
    touch = null;
    if (Math.hypot(dx, dy) >= STILL) flick(dx, dy);
    return;
  }
  if (touch.swiped) {
    if (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 1.7 * engine.squareSize() * puzzlePixel) return cancelTouch();
    touch.x = (touch.x + event.clientX) / 2;
    touch.y = (touch.y + event.clientY) / 2;
  }
  // With notes on, a tap picks a square for notes. That is what the second button does.
  if (!touch.buttons) decide(notes ? BUTTONS.second : BUTTONS.main);
  if (!touch) return;
  if (INPUT.drag) letGo(event.clientX, event.clientY);
  else letGo(touch.x, touch.y);
});
window.addEventListener('pointercancel', cancelTouch);      // the browser started to scroll an enlarged board
find('picture').addEventListener('contextmenu', event => event.preventDefault());
// Without this, Chrome on Android ignores the first tap after a quick swipe. An enlarged board must scroll,
// but not when the finger already draws: after a long press.
find('picture').addEventListener('touchmove', event => { if ((!fingerMoves() || touch?.held) && event.cancelable) event.preventDefault(); }, { passive: false });

/* ---------- Buttons ---------- */

find('hint-button').insertAdjacentHTML('beforebegin', `<button id="again-from-start">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.5-5.4M8 2.5L7 7l4.5 1"/></svg><span data-text="restart"></span></button>`);

find('undo-button').addEventListener('click', undoMove);
find('hint-button').addEventListener('click', askHint);
find('again-from-start').addEventListener('click', restart);
find('new-button').addEventListener('click', () => openNewDialog(game.mode));
find('home-button').addEventListener('click', () => show('home'));
find('notes-button').addEventListener('click', () => setNotes(!notes));
find('numbers').addEventListener('click', event => {
  const { number, digit, tool: chosen, check } = event.target.closest('button')?.dataset ?? {};
  if (check !== undefined) checkRow();
  if (digit !== undefined) lightDigit(Number(digit));
  if (chosen !== undefined) { chooseTool(Number(chosen)); drawTools(); }
  if (number !== undefined) typeNumber(Number(number));
});

// 48 is the key 0. The tenth colour also has that key.
const typeNumber = number => pressKey(number ? 48 + number % 10 : INPUT.eraseKey ?? KEYS.Backspace);

// Also changes the square that is picked now, which is what the Enter key does in the puzzle
function setNotes(on) {
  if (!canPlay()) return;
  notes = on;
  pressKey(KEYS.Enter);
  draw();
}

find('menu-button').addEventListener('click', () => {
  find('restart-button').textContent = t('restartPuzzle');
  find('restart-button').hidden = Boolean(LOOK.canLose);
  find('restart-button').disabled = game.finished || !engine.canUndo();
  find('extra-rule').hidden = !MODES[view].rule;
  // The short text of the start screen may be the rule too, but there it has no full stop
  if (MODES[view].rule) find('extra-rule').textContent = t(MODES[view].rule).replace(/[^.!?]$/, '$&.');
  find('zoom-rule').textContent = t(INPUT.drag ? 'zoomDrawRule' : 'zoomRule');
  find('zoom-rule').hidden = find('zoom-button').hidden;
  find('menu-dialog').showModal();
  find('menu-dialog').scrollTop = 0;               // the browser scrolls to the first button that works, below the rules
});

find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const level = button.dataset.level ?? chosenLevel();
  find('new-dialog').close();
  makeAndStart(dialogMode, level);
});
find('level-list').addEventListener('change', ({ target }) => {
  if (target.type === 'radio') settings[target.name] = target.value;        // the next time this is chosen already
  else if (target.dataset.choice) settings[target.dataset.choice] = target.checked;
  else return;
  save(SETTINGS_KEY, settings);
  describeChoice();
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

// The pop-up for when there are no moves left
find('stuck-undo')?.addEventListener('click', () => { find('stuck-dialog').close(); undoMove(); });
find('stuck-restart')?.addEventListener('click', () => {
  find('stuck-dialog').close();
  restart();
});

// This throws work away, so it asks for a second tap.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('clearSure');
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  restart();
});

// A tick box for every choice in LOOK.options
for (const [name, { standard }] of Object.entries(LOOK.options ?? {})) {
  settings[name] ??= standard;
  const label = document.createElement('label');
  label.className = 'option';
  label.innerHTML = `<input type="checkbox"><span data-text="${name}"></span>`;
  const box = label.querySelector('input');
  box.checked = settings[name];
  box.addEventListener('change', () => {
    settings[name] = box.checked;
    save(SETTINGS_KEY, settings);
    useOption(name);
    drawSize();                                     // the puzzle looks at its options when the size is set
  });
  find('option-list').append(label);
}

/* ---------- Keyboard, for playing on a computer ---------- */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay()) return;
  const onButton = event.target.closest?.('button');
  if ((event.ctrlKey || event.metaKey) && !(event.key in KEYS)) {
    if (LOOK.canLose) return;
    if (event.key.toLowerCase() === 'z') { event.preventDefault(); undoMove(); }
    else if (event.key.toLowerCase() === 'y') { event.preventDefault(); play(() => press(0, 0, 0x214)); }
  } else if (event.key in KEYS && !(onButton && [' ', 'Enter'].includes(event.key))) {
    event.preventDefault();                         // stops the page from scrolling
    pressKey(KEYS[event.key] + (event.key.startsWith('Arrow') ? (event.ctrlKey ? WITH_CTRL : 0) + (event.shiftKey ? WITH_SHIFT : 0) : 0));
  } else if (INPUT.numbers && /^[0-9]$/.test(event.key)) typeNumber(Number(event.key));
  else if (INPUT.colours && /^[0-9]$/.test(event.key)) typeNumber(Number(event.key) || 10);
  else if (INPUT.numbers && !INPUT.noNotes && event.key.toLowerCase() === 'n') setNotes(!notes);
  else if (INPUT.digits && /^[0-9]$/.test(event.key)) lightDigit(Number(event.key));
  else if (INPUT.flick && /^[1-9]$/.test(event.key)) pressKey(NUMBER_KEYS + event.key.charCodeAt());
  else if (INPUT.tools && /^[1-9]$/.test(event.key) && event.key <= INPUT.tools(view).length) { chooseTool(event.key - 1); drawTools(); }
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
  if (!document.hidden && view === 'home') draw();  // there may be a new Daily puzzle
});

/* ---------- Save points ----------
   See save-points.js */

// The picture of the board, but tiny
function drawTiny() {
  const picture = find('picture'), tiny = tinyCanvas(picture.width, picture.height), context = tiny.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(picture, 0, 0, tiny.width, tiny.height);
  return tinyAddress(tiny);
}

connectSavePoints({
  canPlay,
  readBoard: saveBoard,
  countMoves: () => engine.moveNumber() - 1,
  drawTiny,
  openBoard: (text, done) => prepare(game.mode, () => openBoard(text) && done())
});
find('points-button').hidden = Boolean(LOOK.canLose);        // there every answer tells something

/* ---------- Start ---------- */

paper.context = find('picture').getContext('2d');
paper.textScale = LOOK.textScale ?? 1;
paper.paintRect = LOOK.rect ?? null;
paper.paintCircle = LOOK.circle ?? null;
paper.paintText = LOOK.text ?? null;
paper.scrolled = () => [find('stage').scrollLeft / puzzlePixel, find('stage').scrollTop / puzzlePixel];
if (LOOK.follow) find('stage').addEventListener('scroll', () => { if (canPlay() || game?.finished) engine.drawPuzzle(); });
if (INPUT.pick) find('hint-ring').insertAdjacentHTML('afterend', '<div id="pick-ring" hidden></div>');
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
document.fonts.addEventListener('loadingdone', () => { if (view !== 'home') drawSize(); });
// Two fingers and the zoom button, see zoom.js
connectZoom({ handy: LOOK.enlarged, canZoom: () => view !== 'home' && !making && Boolean(game), drawSize, onPinch: cancelTouch, canDraw: Boolean(INPUT.drag && LOOK.smallest), onButton: () => {
  draw();
  if (INPUT.drag && isZoomed()) say(t(fingerMoves() ? 'fingerMoves' : 'fingerDraws'));
} });

useLanguage(draw);      // see language.js; every text is ready after this
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
