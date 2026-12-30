/*
  1560 Games Four in a Row, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in game.js
let cursor = 0;          // the column for the keyboard
let hint = null;         // the suggested move as text, such as '4' or 'x4'
let busy = null;         // null, 'thinking' (the computer's move) or 'hint'
let questionNumber = 0;  // goes up when we stop waiting, so a late answer can be ignored
let endTimer = 0;        // waits a moment before the pop-up at the end

/* ---------- Drawing the board ----------
   In these drawings one square is 1 by 1, and the top left square is at 0, 0.
   They come in layers: the holes, the discs, the front of the board, and the marks on top.
   A falling disc passes behind the front, just like in a real one. */

const FRAME = .15;       // the edge around the squares, also in style.css
const colorOf = player => (player === YELLOW ? 'yellow' : 'pink');

// A disc. x and y are the top left of its square.
function discPicture(player, x, y, extra = '') {
  const color = colorOf(player), cx = x + .5, cy = y + .5;
  const mark = player === YELLOW
    ? `<circle class="yellow-mark" cx="${cx}" cy="${cy}" r=".23"/>`
    : `<path class="pink-mark" d="M${cx} ${cy - .25}l.25 .25l-.25 .25l-.25 -.25z"/>`;
  return `<g ${extra}><circle class="${color}" cx="${cx}" cy="${cy}" r=".44"/>${mark}</g>`;
}

// The front: one shape with round holes. fill-rule="evenodd" is what makes them holes.
function frontPicture(columns, rows) {
  const width = columns + 2 * FRAME, height = rows + 2 * FRAME, corner = .3;
  let shape = `M${corner - FRAME} ${-FRAME}h${width - 2 * corner}a${corner} ${corner} 0 0 1 ${corner} ${corner}v${height - 2 * corner}` +
    `a${corner} ${corner} 0 0 1 ${-corner} ${corner}h${2 * corner - width}a${corner} ${corner} 0 0 1 ${-corner} ${-corner}v${2 * corner - height}a${corner} ${corner} 0 0 1 ${corner} ${-corner}z`;
  for (let x = 0; x < columns; x++) {
    for (let y = 0; y < rows; y++) shape += `M${x + .1} ${y + .5}a.4 .4 0 1 0 .8 0a.4 .4 0 1 0 -.8 0z`;
  }
  return `<path class="front" fill-rule="evenodd" d="${shape}"/>`;
}

const holesPicture = (columns, rows) => `<rect class="hole" width="${columns}" height="${rows}"/>`;

// Where a square is in the drawing: rules.js counts from the bottom, a drawing from the top
function placeOf(square) {
  const { rows } = position.shape;
  return { x: Math.floor(square / rows), y: rows - 1 - square % rows };
}

const ring = (square, name) => {
  const { x, y } = placeOf(square);
  return `<circle class="${name}" cx="${x + .5}" cy="${y + .5}" r=".4"/>`;
};

/* ---------- Building the board ---------- */

let builtFor = null;     // the variant for which the buttons are there now
let shownDiscs = '';     // the discs that are drawn now

function buildBoard() {
  const { variant, shape: { columns, rows, takeOut, round } } = position;
  if (builtFor === variant) return;
  builtFor = variant;
  shownDiscs = '';
  const board = find('board'), picture = find('board-picture');
  board.style.setProperty('--columns', columns);
  board.style.setProperty('--rows', rows);
  board.style.setProperty('--below', takeOut ? .9 : 0);
  picture.setAttribute('viewBox', [-FRAME - .03, -FRAME - .03, columns + 2 * FRAME + .06, rows + 2 * FRAME + .06].join(' '));
  const joined = round ? `<path class="joined" d="M${-FRAME / 2} .1V${rows - .1}M${columns + FRAME / 2} .1V${rows - .1}"/>` : '';
  picture.innerHTML = holesPicture(columns, rows) + '<g id="discs"></g>' + frontPicture(columns, rows) + joined + '<g id="marks"></g>';

  const numbers = Array.from({ length: columns }, (_, column) => column);
  find('columns').innerHTML = numbers.map(column => `<button data-column="${column}"><i></i></button>`).join('');
  find('take-outs').hidden = !takeOut;
  find('take-outs').innerHTML = takeOut ? numbers.map(column => `<button data-take-out="${column}" aria-label="${t('takeOutColumn', { n: column + 1 })}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg></button>`).join('') : '';
  cursor = Math.floor(columns / 2);
}

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  buildBoard();
  const { shape, board, heights, turn } = position, humanTurn = isHumanTurn();
  find('variant-title').textContent = [t(game.variant), game.place && titleOf(game)].filter(Boolean).join(': ');

  // Only draw the discs again when one changed. Otherwise a falling disc would stop halfway.
  if (shownDiscs !== board.join()) {
    shownDiscs = board.join();
    find('discs').innerHTML = [...board].map((player, square) => {
      if (!player) return '';
      const { x, y } = placeOf(square);
      return discPicture(player, x, y, `data-square="${square}"`);
    }).join('');
  }
  find('marks').innerHTML = marksPicture();

  for (const button of find('columns').children) {
    const column = Number(button.dataset.column), height = heights[column];
    // Not `disabled` for a full column: then the keyboard and a screen reader could no longer reach it
    button.setAttribute('aria-disabled', !humanTurn || height === shape.rows);
    button.tabIndex = column === cursor ? 0 : -1;
    button.style.setProperty('--height', height);
    button.firstElementChild.hidden = !humanTurn || height === shape.rows;
    const discs = [...board.slice(column * shape.rows, column * shape.rows + height)].map(player => t(colorOf(player)).toLowerCase()).join(', ');
    button.setAttribute('aria-label', t(discs ? 'columnDiscs' : 'columnEmpty', { n: column + 1, discs }));
  }
  find('columns').style.setProperty('--next', `var(--${colorOf(turn)})`);
  for (const button of find('take-outs').children) {
    const column = Number(button.dataset.takeOut);
    button.disabled = !humanTurn || board[column * shape.rows] !== turn;
    button.classList.toggle('hinted-button', hint === 'x' + (column + 1));
    button.setAttribute('aria-label', t('takeOutColumn', { n: column + 1 }));
  }

  drawPlayer('player-yellow', YELLOW);
  drawPlayer('player-pink', PINK);
  find('message').textContent = messageNow();

  onlineScreen.drawButtons();
  find('new-button').hidden = Boolean(game.place && !result);   // first finish this one, or give up
  find('undo-button').hidden = Boolean(game.place);
  find('undo-button').disabled = !canUndo();
  find('hint-button').hidden = !game.level;                // no secret help against a friend
  find('hint-button').disabled = !humanTurn || busy === 'hint';
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
}

// The rings on top: the completed row, the last disc, the hint
function marksPicture() {
  const { shape, heights, past, turn } = position;
  if (result?.reason === 'row') return rules.rowSquares(position).map(square => ring(square, 'done')).join('');
  let marks = '';
  const last = past.at(-1);
  if (last !== undefined && !rules.isTakeOut(position, last)) marks += ring(last * shape.rows + heights[last] - 1, 'last');
  if (hint) {
    const move = rules.textToMove(position, hint), bottom = rules.columnOf(position, move) * shape.rows;
    if (rules.isTakeOut(position, move)) marks += ring(bottom, 'last hinted');
    else marks += ring(bottom + heights[move], 'hinted ' + colorOf(turn));
  }
  return marks;
}

function drawPlayer(id, player) {
  let name = t(colorOf(player)), extra = '';
  if (player === yourSide()) name = t('you');
  else if (game.place) [name, extra] = [asHtml(friendName(game)), online.status.here ? t('onlineNow') : ''];
  else if (game.level) [name, extra] = [t('againstComputer'), t(game.level)];
  find(id).innerHTML = `<svg viewBox="0 0 1 1" aria-hidden="true">${discPicture(player, 0, 0)}</svg><span>${name}${extra ? `<small>${extra}</small>` : ''}</span>`;
  find(id).classList.toggle('on-turn', !result && position.turn === player);
}

// The line below the board
function messageNow() {
  const problem = game.place && onlineMode.problem();
  if (problem) return problem;
  if (result) return endTitle();
  if (busy === 'hint') return t('searchingHint');
  if (hint) return hint[0] === 'x' ? t('tryTakeOut', { n: hint.slice(1) }) : t('tryDrop', { n: hint });
  if (game.place) return onlineMode.turnText();
  if (!isHumanTurn()) return t('thinking');
  if (game.moves.length < 2 && game.level) return t('firstTurn');
  if (game.level) return t('yourTurn');
  return t(colorOf(position.turn) + 'Turn');
}

function endTitle() {
  if (game.place) return onlineMode.endTitle();
  const { winner } = result;
  if (!winner) return t('draw');
  if (game.level) return t(winner === YELLOW ? 'youWin' : 'computerWins');
  return t(colorOf(winner) + 'Wins');
}

// The start screen: one row per mode, with a play button that continues or starts.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  find('mode-list').innerHTML = Object.entries(MODES).map(([mode, { name, about }]) => {
    const saved = mode === 'online' ? null : readSavedGame(mode, settings.variant), goesOn = isUnfinished(saved);
    const label = { name: t(name) };
    return `<li class="mode">
      <div><h2>${t(name)}</h2><p>${goesOn ? describeSaved(saved) : mode === 'online' ? onlineScreen.describeAll() : t(about)}</p></div>
      ${goesOn ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', label)}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', label)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');
  drawVariantButton('variant-button', settings.variant);
}

// For example "Medium, 12 turns played"
function describeSaved({ level, moves }) {
  const count = t('savedMoves', { n: moves.length });
  return level ? `${t(level)}, ${count}` : count;
}

function drawVariantButton(id, variant) {
  find(id).innerHTML = `<span><b>${t('variantNow', { name: t(variant) })}</b><small>${t(variant + 'About')}</small></span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
}

/* ---------- Falling ---------- */

// Lets the discs of the last move fall to their place. Call this right after draw().
function fall() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { shape, heights } = position, move = position.past.at(-1);
  const column = rules.columnOf(position, move), bottom = column * shape.rows;
  const discs = [...find('discs').children];
  if (rules.isTakeOut(position, move)) {
    // The whole column drops one place
    for (const disc of discs) {
      const square = Number(disc.dataset.square);
      if (square >= bottom && square < bottom + shape.rows) dropFrom(disc, 1);
    }
  } else {
    const square = bottom + heights[column] - 1;
    dropFrom(discs.find(disc => Number(disc.dataset.square) === square), placeOf(square).y + 1.2);
  }
}

// Faster and faster on the way down, and a small bounce at the end. In an svg, 1px is one square here.
function dropFrom(disc, distance) {
  const bounce = Math.min(distance * .05, .2);
  disc.animate([
    { transform: `translateY(${-distance}px)`, easing: 'cubic-bezier(.5, 0, .9, .6)' },
    { transform: 'translateY(0)', offset: .68, easing: 'ease-out' },
    { transform: `translateY(${-bounce}px)`, offset: .84, easing: 'ease-in' },
    { transform: 'translateY(0)' }
  ], { duration: 220 + 130 * Math.sqrt(distance) });
}

/* ---------- Actions ---------- */

// Forgets the hint, the pop-up that is about to come, and an answer of the computer that we no longer need
function clearPlans() {
  hint = null;
  if (busy) stopComputer();
  busy = null;
  questionNumber++;
  clearTimeout(endTimer);
}

let lastMoveAt = -Infinity;   // also set when a game starts, see tapMove()

// Every move goes through here, of a person and of the computer.
function play(text) {
  clearPlans();
  playMove(text);
  lastMoveAt = performance.now();
  const time = drawMove();
  if (result) showEndAfter(time);
  else letComputerPlay();
}

// Draws the screen with the last disc falling. Returns how long to wait for the pop-up at the end: first show the row.
function drawMove() {
  draw();
  fall();
  return 1400;
}

function showEndAfter(milliseconds) {
  clearTimeout(endTimer);
  endTimer = setTimeout(showEnd, milliseconds);
}

// Asks the computer for a move. Returns null when nobody waits for the answer any more.
async function ask(what, settings, wait) {
  const myNumber = ++questionNumber;
  busy = what;
  draw();
  // Answers come at once at the easy levels. A short wait lets your own disc land first.
  const [answer] = await Promise.all([askComputer(game, settings), new Promise(resolve => setTimeout(resolve, wait))]);
  if (myNumber !== questionNumber) return null;
  busy = null;
  return answer;
}

// Does nothing when it is a person's turn.
async function letComputerPlay() {
  if (!game.level || result || isHumanTurn()) return;
  const answer = await ask('thinking', COMPUTER_LEVELS[game.level], 800);
  if (answer) play(answer);
}

// The first tap shows a good move, the second tap plays it.
async function askHint() {
  if (!isHumanTurn() || busy) return;
  if (hint) return play(hint);
  const answer = await ask('hint', { ...COMPUTER_LEVELS.expert, seconds: 1, vary: false }, 300);
  if (!answer) return;
  hint = answer;
  draw();
}

// A tap on a column or an arrow. `text` is the move, such as '4' or 'x4'.
function tapMove(text) {
  if (view === 'home' || !isHumanTurn()) return;
  // A double tap must not also play for the other player, or drop a disc when it was meant to start the game
  if (performance.now() - lastMoveAt < 350) return;
  if (rules.textToMove(position, text) !== null) play(text);
}

function undoMove() {
  if (view === 'home' || !canUndo()) return;
  clearPlans();
  undo();
  draw();
}

/* ---------- Pop-ups ---------- */

let dialogMode, dialogVariant, dialogFriend;   // what the New game pop-up is going to start

// `friend` is only for a new online game: the saved game with this friend
function openNewDialog(mode, variant, friend) {
  dialogMode = mode;
  dialogVariant = variant;
  dialogFriend = friend;
  onlineMode.drawNew(mode, friend);
  drawNewDialog();
  find('new-dialog').showModal();
}

function drawNewDialog() {
  const { levels } = MODES[dialogMode], isOnline = dialogMode === 'online', saved = isOnline ? null : readSavedGame(dialogMode, dialogVariant);
  find('new-warning').hidden = !isUnfinished(saved) || !saved.moves.length;
  drawVariantButton('new-variant', dialogVariant);
  find('computer-choices').hidden = !levels && !isOnline;
  find('other-starter').textContent = t(isOnline ? 'onlineFriend' : 'againstComputer');
  find('friend-choices').hidden = Boolean(levels);
  find('level-list').innerHTML = Object.keys(levels ?? {}).map(level =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(level + 'About')}</small></button>`).join('');
  find('starter-choice').querySelector(`[value="${settings.starter}"]`).checked = true;
  find('take-turns').hidden = isOnline;
  find('take-turns').textContent = t('takeTurns', { color: t(colorOf(nextToStart(dialogVariant))).toLowerCase() });
}

function startOnline() {
  changeSetting('variant', dialogVariant);
  const side = dialogFriend?.human ?? YELLOW;               // with a friend you both keep your colour
  onlineMode.startRound({ variant: dialogVariant, first: chooseFirst() === YELLOW ? side : -side, side });
}

function startNew(mode, variant, level) {
  clearPlans();
  changeSetting('variant', variant);
  startGame(mode, variant, level);
  lastMoveAt = performance.now();
  show(mode);
  letComputerPlay();
}

// The list of variants, for the start screen and for the New game pop-up. `choose` gets the one you tap.
let chooseVariant;
function openVariants(current, choose) {
  chooseVariant = choose;
  find('variant-list').innerHTML = Object.keys(VARIANTS).map(variant =>
    `<button data-variant="${variant}" ${variant === current ? 'aria-current="true"' : ''}><b>${t(variant)}</b><small>${t(variant + 'About')}</small></button>`).join('');
  find('variant-dialog').showModal();
}

function showEnd() {
  if (view === 'home' || !result || document.querySelector('dialog[open]')) return;
  drawEnd();
  find('end-dialog').showModal();
  if (game.place) onlineScreen.sawEnd();
}

// How it ended, for example "4 in a row after 21 turns."
function describeEnd({ reason, variant, moves, isLost }) {
  const { avoid, goal } = VARIANTS[variant];
  if (reason === 'resign') return onlineMode.gaveUpText(isLost);
  if (reason === 'full') return t('endFull');
  if (reason === 'repeat') return t('endRepeat');
  return avoid ? t(isLost ? 'endAvoidYou' : 'endAvoid') : t('endRow', { goal, n: moves });
}

function drawEnd() {
  const { winner, reason } = result, score = readScore(game);
  find('end-title').textContent = endTitle();
  find('end-text').textContent = describeEnd({ reason, variant: game.variant, moves: game.moves.length, isLost: winner === -yourSide() });
  if (game.place) find('end-score').textContent = onlineScreen.score(game);
  else find('end-score').textContent = game.level ? t('scoreLevel', { level: t(game.level), ...score }) : t('scoreFriends', score);
  // One disc for the winner, or both after a draw
  find('end-picture').innerHTML = winner ? discPicture(winner, 0, 0) : discPicture(YELLOW, -.05, -.05) + discPicture(PINK, .2, .05);
}

// The rules of the variant you are playing
function openMenu() {
  const { goal, avoid, round, takeOut } = position.shape;
  const lines = [avoid ? t('rulesAvoid') : t('rulesGoal', { goal })];
  if (round) lines.push(t('rulesRound'));
  if (takeOut) lines.push(t('rulesTakeout'));
  onlineMode.drawMenu();
  find('variant-rules').innerHTML = lines.map(line => `<p>${line}</p>`).join('');
  find('menu-dialog').showModal();
}

/* ---------- Going from screen to screen ----------
   show() and openAddress() are in online-mode.js, because the address can also be that of an online game. */

// Opens the saved game of a mode, in the variant you played last.
function continueGame(mode) {
  const saved = readSavedGame(mode, settings.variant);
  if (!saved) return show('home');
  clearPlans();
  openGame(saved);
  show(mode);
  letComputerPlay();
}

/* ---------- Buttons ---------- */

// Calls action(value) for a tap on a button with this data attribute, also one that is made later
function connectList(id, name, action) {
  find(id).addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.dataset[name] !== undefined) action(button.dataset[name]);
  });
}

connectList('columns', 'column', column => {
  cursor = Number(column);
  tapMove(String(cursor + 1));
});
connectList('take-outs', 'takeOut', column => tapMove('x' + (Number(column) + 1)));

find('undo-button').addEventListener('click', undoMove);
find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', () => openNewDialog(game.mode, game.variant, game));
find('home-button').addEventListener('click', () => show('home'));
find('statistics-button').addEventListener('click', () => openStatistics(draw));     // in statistics-page.js
find('menu-button').addEventListener('click', openMenu);
for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

// The start screen. Two players have nothing to choose, so that game starts at once.
connectList('mode-list', 'play', mode => {
  if (mode === 'online') onlineScreen.openList();
  else if (isUnfinished(readSavedGame(mode, settings.variant))) continueGame(mode);
  else if (MODES[mode].levels) openNewDialog(mode, settings.variant);
  else startNew(mode, settings.variant);
});
connectList('mode-list', 'new', mode => openNewDialog(mode, settings.variant));
find('variant-button').addEventListener('click', () => openVariants(settings.variant, variant => {
  changeSetting('variant', variant);
  draw();
}));

// The pop-ups
connectList('variant-list', 'variant', variant => {
  find('variant-dialog').close();
  chooseVariant(variant);
});
find('new-variant').addEventListener('click', () => openVariants(dialogVariant, variant => {
  dialogVariant = variant;
  drawNewDialog();
}));
find('starter-choice').addEventListener('change', event => changeSetting('starter', event.target.value));
connectList('level-list', 'level', level => {
  find('new-dialog').close();
  startNew(dialogMode, dialogVariant, level);
});
find('start-button').addEventListener('click', () => {
  if (dialogMode === 'online') return startOnline();
  find('new-dialog').close();
  startNew(dialogMode, dialogVariant);
});
find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (game.place) find('rematch-button').click();
  else startNew(game.mode, game.variant, game.level ?? undefined);
});

/* ---------- Keyboard, for playing on a computer ----------
   The left and right arrows walk over the columns, Enter or the space bar drops a disc.
   The number keys drop one straight away. */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || view === 'home') return;
  if (event.ctrlKey || event.metaKey || event.altKey) {
    if (event.key.toLowerCase() !== 'z' || event.altKey) return;
    event.preventDefault();
    return undoMove();
  }
  if (/^[1-9]$/.test(event.key)) return tapMove(event.key);
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step || document.activeElement.closest('#take-outs')) return;
  event.preventDefault();                                  // stops the page from scrolling
  const { columns } = position.shape;
  cursor = (cursor + step + columns) % columns;
  draw();
  find('columns').children[cursor].focus();
});

/* ---------- Start ---------- */

// The picture on the start screen: a board with a mint row, and the next disc above it.
// Each text is a column, from the bottom up.
{
  const columns = ['p', 'yp', 'pyy', 'ypyp', 'ppyy', 'yp', 'y'], rows = 5;
  const player = letter => (letter === 'y' ? YELLOW : PINK);
  const discs = columns.flatMap((letters, x) => [...letters].map((letter, i) => discPicture(player(letter), x, rows - 1 - i)));
  const row = [[1, 0], [2, 1], [3, 2], [4, 3]].map(([x, height]) => `<circle class="done" cx="${x + .5}" cy="${rows - .5 - height}" r=".4"/>`);
  find('picture').innerHTML = `<g transform="rotate(5 3.5 2.5)">
    <rect class="shadow" x="${-FRAME}" y="${-FRAME + .12}" width="${7 + 2 * FRAME}" height="${rows + 2 * FRAME}" rx=".3"/>
    ${holesPicture(7, rows)}${discs.join('')}${frontPicture(7, rows)}${row.join('')}${discPicture(PINK, 1, -1.25)}
    <g class="owl" transform="translate(3.75 -2.22) scale(.0085)">${owl()}</g></g>`;
}

onlineMode.start({
  drawMove, drawEnd,
  showEnd: showEndAfter,
  openNew: friend => openNewDialog('online', friend?.variant ?? settings.variant, friend),
  nextSetup: ({ variant, first, human }) => ({ variant, first: -first, side: human }),       // the other player starts
  isFirst: ({ first, side }) => first === side,
  describeRules: ({ variant }) => t(variant),
  describeSaved: ({ variant, moves }) => `${t(variant)}, ${t('savedMoves', { n: moves.length })}`,
  describeResult: ({ result, ...details }) => `${t(details.variant)}. ${describeEnd({ ...details, isLost: result < 0 })}`
});
useLanguage(draw);

// Normally the start screen, or straight into a game when the address says so
openAddress();
