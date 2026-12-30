/*
  Go, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the board: drawing it, tapping it, and what is said about it.
  Everything around the board is in board-match-screen.js. The top of that file says what these functions are for.
  A big board can be enlarged, see zoom.js.
*/

const SMALLEST_CELL = 26;    // pixels. On a board with smaller points the zoom button is there
const EASY_CELL = 34;        // smaller than this, the first tap only shows where the stone would come

settings.askFirst ??= true;
settings.cellSize ??= HANDY_CELL;

/* ---------- Building the board ---------- */

let buttons = [];            // one button per point
let ghosts = [];             // on the endless board: pale points around the edge, that show the other side
let builtFor = '';           // the variant the board was made for

const variantNow = () => rules.VARIANTS[game.mode];
const isCounting = () => game.table.phase === 'count';
const canMark = () => game.people > 1 || Boolean(game.place);      // may you say which stones are dead? Not against the computer

function buildBoard() {
  if (builtFor === game.mode) return;
  builtFor = game.mode;
  const { size, endless } = variantNow(), margin = endless ? 1 : 0, wide = size + margin * 2;
  // The lines. On the endless board they run on to the edge
  const from = endless ? 0 : .5, to = endless ? wide : wide - .5;
  let lines = '', dots = '';
  for (let i = margin; i < size + margin; i++) lines += `M${from} ${i + .5}H${to}M${i + .5} ${from}V${to}`;
  if (!endless) {
    const near = size > 9 ? 3 : 2, places = size > 9 ? [near, (size - 1) / 2, size - 1 - near] : [near, size - 1 - near];
    for (const x of places) for (const y of places) dots += `<circle cx="${x + .5}" cy="${y + .5}" r=".11"/>`;
    if (size === 9) dots += '<circle cx="4.5" cy="4.5" r=".11"/>';
  }
  find('lines').setAttribute('viewBox', `0 0 ${wide} ${wide}`);
  find('lines').innerHTML = `<path d="${lines}"/>${dots}`;
  find('board').style.setProperty('--count', wide);
  const place = (element, x, y) => { element.style.gridArea = `${y + 1} / ${x + 1}`; return element; };
  buttons = Array.from({ length: size * size }, (_, point) => {
    const button = place(document.createElement('button'), point % size + margin, Math.floor(point / size) + margin);
    button.className = 'point';
    button.addEventListener('click', () => tapPoint(point));
    return button;
  });
  ghosts = [];
  if (endless) {
    for (let y = 0; y < wide; y++) for (let x = 0; x < wide; x++) {
      if (x > 0 && y > 0 && x < wide - 1 && y < wide - 1) continue;
      const element = place(document.createElement('i'), x, y);
      ghosts.push({ element, point: (y - 1 + size) % size * size + (x - 1 + size) % size });
    }
  }
  find('points').replaceChildren(...buttons, ...ghosts.map(({ element }) => element));
}

function drawSize() {
  const { width, height } = find('stage').getBoundingClientRect(), { size, endless } = variantNow();
  if (!width) return;
  setCellSize(Math.min(width, height, 720) / (size + (endless ? 2 : 0)), SMALLEST_CELL);
}

/* ---------- Tapping ---------- */

let aim = null;              // the point where the first tap was

const forgetTaps = () => { aim = null; };
const needsAim = () => settings.askFirst && cellSize < EASY_CELL;

function tapPoint(point) {
  if (!canAct()) return;
  if (isCounting()) {
    if (canMark() && game.table.cells[point] !== '0') act('turn-' + point);
    return;
  }
  if (!allowedMoves().includes(String(point))) {
    if (game.table.cells[point] === '0') say(t(rules.putStone(rules.gridFor(game.mode), rules.read(game.table.cells), point, rules.colorOf(game.table, game.table.turn)) ? 'koNow' : 'noAir'));
    return;
  }
  if (needsAim() && aim !== point && hint !== String(point)) {
    aim = point;
    hint = null;
    return draw();
  }
  act(String(point));
}

/* ---------- Drawing ---------- */

const NAMES = 'ABCDEFGHJKLMNOPQRST';                       // Go players leave out the I
const nameOfPoint = point => { const { size } = variantNow(); return NAMES[point % size] + (size - Math.floor(point / size)); };

function drawTable() {
  buildBoard();
  drawSize();
  const { table } = game, { cells, dead, owners, turn, last, phase } = table, isTurn = canAct(), color = rules.colorOf(table, turn);
  const isHidden = variantNow().hidden && phase === 'play';
  const looks = [...cells].map((cell, point) => {
    const names = [];
    if (cell !== '0') names.push(isHidden ? 'one' : cell === '1' ? 'black' : 'white');
    if (dead.includes(point)) names.push('dead');
    if (owners && (cell === '0' || dead.includes(point)) && owners[point] !== '0') names.push(owners[point] === '1' ? 'for-black' : 'for-white');
    if (point === last && phase === 'play') names.push('last');
    if (point === aim || (hint === String(point))) names.push(isHidden ? 'one' : color === rules.BLACK ? 'black' : 'white', 'ghost', hint === String(point) ? 'hinted' : 'aim');
    return names.join(' ');
  });
  buttons.forEach((button, point) => {
    const name = 'point ' + looks[point];
    if (button.className !== name) button.className = name;
    const words = [nameOfPoint(point), cells[point] === '0' ? t('empty') : isHidden ? t('aStone') : t(cells[point] === '1' ? 'black' : 'white'), dead.includes(point) ? t('dead') : ''].filter(Boolean).join(', ');
    if (button.dataset.words !== words) button.setAttribute('aria-label', button.dataset.words = words);
  });
  for (const { element, point } of ghosts) element.className = 'point far ' + looks[point];
  find('board').classList.toggle('can-tap', isTurn && (phase === 'play' || canMark()));
  const cross = aim === null ? 'none' : 'block', { size, endless } = variantNow(), wide = size + (endless ? 2 : 0), margin = endless ? 1 : 0;
  find('cross').style.display = cross;
  if (aim !== null) {
    find('cross').style.setProperty('--x', (aim % size + margin + .5) / wide * 100 + '%');
    find('cross').style.setProperty('--y', (Math.floor(aim / size) + margin + .5) / wide * 100 + '%');
  }
  drawChoices();
}

// The buttons below the board: placing a stone, passing, and what you can do while counting
function drawChoices() {
  const { table } = game, list = [];
  if (!table.over) {
    if (isCounting()) list.push(['resume', t('playOn')], ['agree', t('agree'), 'main']);
    else {
      if (!variantNow().first) list.push(['pass', t('pass'), hint === 'pass' ? 'hinted' : '']);
      if (aim !== null) list.push([String(aim), t('placeHere'), 'main']);
    }
  }
  const isTurn = canAct();
  const html = list.map(([move, text, name = '']) => `<button data-move="${move}" class="${name}" ${isTurn ? '' : 'disabled'}>${text}</button>`).join('');
  if (find('choices').dataset.shown !== html) find('choices').innerHTML = find('choices').dataset.shown = html;
}

// First you see the stone, then the stones it takes disappear
async function showMove(move, before, isGone) {
  const { table } = game, point = Number(move);
  if (move === 'pass') {
    if (!isPerson(before.turn) || game.people > 1) say(t('hasPassed', { name: nameOf(before.turn) }));
    drawTable();
    if (!table.over) await wait(settings.fast ? 500 : 900);
    return;
  }
  if (Number.isNaN(point) || prefersStill()) return;
  const isHidden = variantNow().hidden, look = isHidden ? 'one' : rules.colorOf(before, before.turn) === rules.BLACK ? 'black' : 'white';
  for (const button of buttons) button.classList.remove('last', 'aim', 'ghost', 'hinted');
  find('cross').style.display = 'none';
  buttons[point].className = `point ${look} last fresh`;
  const taken = buttons.filter((_, place) => before.cells[place] !== '0' && table.cells[place] === '0');
  await wait(taken.length ? 180 : 90);
  if (isGone() || !taken.length) return;
  for (const button of taken) button.classList.add('taken');
  await wait(260);
}

const pauseBefore = () => (settings.fast ? 200 : 450);

/* ---------- Words ---------- */

const markOf = player => (rules.colorOf(game.table, player) === rules.BLACK ? 'p1' : 'p0');

const asNumber = value => value.toLocaleString(document.documentElement.lang || 'en');

function playerText(player) {
  const { taken, score } = game.table;
  if (score) return { text: asNumber(score[player]), label: t('points', { n: asNumber(score[player]) }) };
  return { text: taken[player] ? t('takenShort', { n: taken[player] }) : '', label: t('takenCount', { n: taken[player] }) };
}

function messageNow() {
  const { table, people } = game;
  if (isCounting()) return t(table.agreed ? 'friendAgrees' : canMark() ? 'checkTogether' : 'checkCount', { score: scoreText(), name: nameOf(1 - table.turn) });
  let text = t(aim !== null ? 'tapAgain' : table.passes ? 'otherPassed' : variantNow().first ? 'tapFirst' : 'tapPoint');
  return people > 1 ? t('someoneDoes', { name: nameOf(table.turn), what: text }) : text;
}

const messageWaiting = () => t(isCounting() ? 'friendChecks' : 'hisTurn', { name: nameOf(1 - me()), score: isCounting() ? scoreText() : '' });

// For an invitation. With a head start, whoever starts has the three stones
const startText = ({ mode, starter }) => t((rules.VARIANTS[mode].ahead ? ['friendAhead', 'youAhead'] : ['onlineFriendStarts', 'onlineYouStart'])[starter]);

const describeHint = move => t(move === 'pass' ? 'tryPass' : 'tryPoint');

const scoreText = () => [game.table.black, 1 - game.table.black].map(player => `${nameOf(player)} ${asNumber(game.table.score[player])}`).join(', ');

function describeEnd() {
  const { over, score } = game.table, { komi } = variantNow();
  if (over.reason === 'taken') return t('endTaken');
  if (over.reason === 'stuck' || !score) return t('endStuck');
  return `${scoreText()}. ${t('endKomi', { n: asNumber(komi) })}`;
}

function rulesText() {
  const { first, ahead, pairs, hidden, endless, komi } = variantNow();
  const special = [ahead && (game.place ? 'ruleAheadOnline' : 'ruleAhead'), pairs && 'ruleSurprise', hidden && 'ruleOneColour', endless && 'ruleEndless'].filter(Boolean).map(key => t(key));
  if (first) return [t('ruleFirst'), t('ruleAir'), t('ruleSuicide'), t('ruleTipFirst')];
  return [t('ruleStart'), ...special, t('ruleAir'), t('ruleSuicide'), t('ruleKo'), t('ruleEnd'), t(ahead ? 'ruleKomiAhead' : 'ruleKomi', { n: asNumber(komi) }), t('ruleTip'), ...(endless ? [] : [t('ruleComputer')])];
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ taken: game.table.taken[me()], ahead: game.table.score ? game.table.score[me()] - game.table.score[1 - me()] : 0 });

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends');
  return [[t('statTaken'), sumOf(alone, 'taken')], [t('statAhead'), asNumber(Math.max(0, ...alone.map(({ ahead }) => ahead ?? 0)))]];
}

/* ---------- Start ---------- */

connectList('choices', 'move', act);
connectZoom({
  canZoom: () => view !== 'home' && Boolean(game),
  drawSize,
  onPinch: () => { if (aim !== null) { aim = null; draw(); } },
  onButton: () => { if (game.table.last !== null) showInMiddle(buttons[game.table.last]); }
});

startScreen();
