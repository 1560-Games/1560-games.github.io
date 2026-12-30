/*
  Conspirateurs, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the board: drawing it, tapping it, and what is said about it.
  Everything around the board is in board-match-screen.js. The top of that file says what these functions are for.
  A big board can be enlarged, see zoom.js.
*/

const SMALLEST_CELL = 26;    // pixels. On a board with smaller points the zoom button is there
const COLOURS = ['white', 'black', 'red', 'green'];

settings.cellSize ??= HANDY_CELL;

/* ---------- Building the board ---------- */

let buttons = [];            // one button per point
let builtFor = null;         // the board that they were made for

const boardNow = () => rules.boardOf(game.table);

function buildBoard() {
  const board = boardNow();
  if (builtFor === board) return;
  builtFor = board;
  const { size, meeting, isShelter, names } = board, end = size - .5, at = point => [point % size, Math.floor(point / size)];
  const [left, top] = at(meeting[0]), [right, bottom] = at(meeting.at(-1));
  let lines = '';
  for (let i = 0; i < size; i++) lines += `M.5 ${i + .5}H${end}M${i + .5} .5V${end}`;
  find('lines').setAttribute('viewBox', `0 0 ${size} ${size}`);
  find('lines').innerHTML = `<rect class="meeting" x="${left}" y="${top}" width="${right - left + 1}" height="${bottom - top + 1}" rx=".5"/><path d="${lines}"/>`;
  find('board').style.setProperty('--count', size);
  buttons = names.map((_, point) => {
    const button = document.createElement('button');
    button.className = isShelter[point] ? 'point shelter' : 'point';
    return button;
  });
  find('points').replaceChildren(...buttons);
}

function drawSize() {
  const { width, height } = find('stage').getBoundingClientRect();
  if (width) setCellSize(Math.min(width, height, 720) / boardNow().size, SMALLEST_CELL);
}

/* ---------- Tapping ---------- */

let picked = -1;             // the point of the man that you picked up
let aim = -1;                // online, on small points: the point that you tapped once, see needsAim()

function forgetTaps() { picked = aim = -1; }

// A move to a friend cannot be taken back. So when the points are small, the first tap only shows where the man
// would go. Placing a man goes at once: one point beside it hardly matters
const needsAim = () => Boolean(game.place) && picked >= 0 && cellSize < SMALLEST_CELL;

// The points you can tap now, and what a tap there means
function meanings() {
  const meaning = new Map();
  if (!canAct()) return meaning;
  for (const text of allowedMoves()) {
    if (text === 'pass') continue;
    const { from, to } = rules.textToMove(game.table, text);
    if (from >= 0) meaning.set(from, 'pick');
    if (from === picked) meaning.set(to, 'goal');          // picked is -1 when nothing is, and so is `from` of a new man
  }
  return meaning;
}

// The points are smaller than a finger, so a tap just beside something useful counts too
function nearestPoint({ clientX, clientY }, meaning) {
  const { left, top } = find('board').getBoundingClientRect(), { size } = boardNow();
  const x = (clientX - left) / cellSize - .5, y = (clientY - top) / cellSize - .5, exact = Math.round(y) * size + Math.round(x);
  if (meaning.has(exact)) return exact;
  let best = -1, shortest = 1.3;
  for (const point of meaning.keys()) {
    const far = Math.hypot(point % size - x, Math.floor(point / size) - y);
    if (far < shortest) { shortest = far; best = point; }
  }
  return best;
}

function tap(point, meaning) {
  if (meaning.get(point) === 'goal') {
    if (!needsAim() || aim === point) return act(rules.moveToText(game.table, { from: picked, to: point }));
    aim = point;
  } else {
    const isOff = point === picked || point < 0;
    forgetTaps();
    if (!isOff) picked = point;
  }
  hint = null;
  draw();
}

/* ---------- Drawing ---------- */

const manHtml = player => `<i class="man mark p${player}"></i>`;

function drawTable() {
  buildBoard();
  drawSize();
  const { table } = game, { last } = table, { names, isShelter } = boardNow(), cells = rules.cellsOf(table), meaning = meanings();
  const shown = hint === null || hint === 'pass' ? null : rules.textToMove(table, hint);
  buttons.forEach((button, point) => {
    const player = cells[point], isGoal = meaning.get(point) === 'goal' && picked >= 0 && settings.showMoves;
    if (button.dataset.player !== String(player)) {
      button.dataset.player = player;
      button.innerHTML = player < 0 ? '' : manHtml(player);
    }
    const states = {
      picked: point === picked,
      last: point === last?.to,
      left: point === last?.from,
      goal: isGoal,
      aim: point === aim,
      hinted: Boolean(shown) && (point === shown.from || point === shown.to)
    };
    for (const [name, isOn] of Object.entries(states)) button.classList.toggle(name, isOn);
    const label = [names[point], t(player < 0 ? 'empty' : COLOURS[player]), isShelter[point] && t('shelter'), isGoal && t('canGoHere')].filter(Boolean).join(', ');
    if (button.dataset.words !== label) button.setAttribute('aria-label', button.dataset.words = label);
  });
  find('board').classList.toggle('placing', rules.isPlacing(table));
}

// The man walks and leaps along all the points on the way
async function showMove(text, before, isGone) {
  if (text === 'pass') return;
  const move = rules.textToMove(before, text), end = buttons[move.to];
  drawPlayers();
  drawTable();
  if (!prefersStill()) {
    const way = move.from < 0 ? [] : rules.wayOf(before, move).map(point => buttons[point]);
    const frames = way.length ? way.map(({ offsetLeft, offsetTop }) => ({ translate: `${offsetLeft - end.offsetLeft}px ${offsetTop - end.offsetTop}px` })) :
      [{ scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1 }];
    end.classList.add('moving-man');
    await end.firstChild.animate(frames, { duration: way.length ? 120 + 180 * (way.length - 1) : 180, easing: 'ease-in-out' }).finished.catch(() => null);
    end.classList.remove('moving-man');
  }
  if (rules.isPlacing(before) && !rules.isPlacing(game.table) && !isGone()) await soundTheAlarm();
}

// Everyone has a place: the owl, who is on the lookout, saw somebody coming
async function soundTheAlarm() {
  find('alarm').hidden = false;
  await wait(settings.fast ? 900 : 1700);
  find('alarm').hidden = true;
}

const pauseBefore = () => (rules.isPlacing(game.table) ? 1 : 2) * (settings.fast ? 100 : 260);

/* ---------- Words ---------- */

function playerText(player) {
  const { hand } = game.table, { men } = boardNow(), n = rules.safeOf(game.table, player);
  if (hand[player]) return { text: t('toPlace', { n: hand[player] }) };
  return { text: `${n}/${men}`, label: t('safeCount', { n, men }) };
}

function messageNow() {
  const { table, people } = game;
  const text = t(aim >= 0 ? 'tapAgain' : picked >= 0 ? 'tapGoal' : rules.isPlacing(table) ? 'placeOne' : 'pickOne');
  return people > 1 ? t('someoneDoes', { name: nameOf(table.turn), what: text }) : text;
}

const describeHint = move => t(move.includes('-') ? 'hintMove' : 'hintPlace');

function describeEnd() {
  const { table } = game, { winner, reason } = table.over;
  if (winner < 0) return t(reason === 'stuck' ? 'endStuck' : 'endQuiet');
  const { men } = boardNow(), others = table.men.map((_, player) => player).filter(player => !rules.areTogether(table, player, winner));
  return t('endHome', { list: others.map(player => `${nameOf(player)}\u00a0${men - rules.safeOf(table, player)}`).join(', ') });
}

function rulesText() {
  const { men, shelters, partners, size } = boardNow(), { players, mayLeave } = game.table, { scatter } = game.extra;
  return [
    t('ruleGoal'), t(scatter ? 'ruleScatter' : 'rulePlace', { men }), t('ruleMove'), t('ruleLeap'),
    t(mayLeave ? 'ruleMayLeave' : 'ruleStay'), t('ruleShelters', { men: men * players, shelters: shelters.length }),
    ...(partners ? [t('rulePartners')] : []), t('ruleDraw'), t('ruleTip'), ...(size > 11 ? [t('zoomRule')] : [])
  ];
}

/* ---------- Statistics ---------- */

function extraDetails() {
  const { table } = game, { men } = boardNow();
  return {
    turns: Math.ceil(table.turns / table.players), scatter: Boolean(game.extra.scatter),
    outside: table.men.reduce((sum, _, player) => sum + (areTogether(me(), player) ? 0 : men - rules.safeOf(table, player)), 0)
  };
}

function extraFacts(games) {
  const wins = wonOf(games.filter(({ level }) => level !== 'friends')), turns = wins.filter(({ mode, scatter }) => mode === 'classic' && !scatter).map(({ turns }) => turns);
  return [[t('statOutside'), Math.max(0, ...wins.map(({ outside }) => outside))], [t('statFastest'), turns.length ? Math.min(...turns) : '-']];
}

/* ---------- Start ---------- */

find('points').addEventListener('click', event => {
  if (!canAct()) return;
  const meaning = meanings(), own = buttons.indexOf(event.target.closest('button'));
  // A click with the keyboard has no place on the screen
  tap(event.detail === 0 ? (meaning.has(own) ? own : -1) : nearestPoint(event, meaning), meaning);
});

connectZoom({
  canZoom: () => view !== 'home' && Boolean(game),
  drawSize,
  onPinch: () => { if (picked >= 0) { forgetTaps(); draw(); } },
  onButton: () => showInMiddle(buttons[picked >= 0 ? picked : game.table.last?.to ?? boardNow().meeting[Math.floor(boardNow().meeting.length / 2)]])
});

startScreen();
