/*
  Backgammon, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the board, the checkers, the dice and the cube: drawing them, tapping them, and what is said about them.
  Everything around the board is in board-match-screen.js. The top of that file says what these functions are for.
*/

/* ---------- Where everything lies ----------
   One unit is the width of a point, which is also the size of a checker. The board is 14.2 wide and 15.6 high:
   six points, the bar, six points, and a tray for the checkers that are borne off. All points here are counted
   by the player at the bottom, who goes home at the bottom right. That is player 0, or online always you: me(). */

const WIDE = 14.2, HIGH = 15.6, HALF = 6.6;               // HALF is the height of a row of points
const TRAY = 0, BAR = rules.BAR;

// The column of a point, from 0 to 13. The bar is column 6 and the tray is column 13.
const columnOf = point => (point === TRAY ? 13.1 : point === BAR ? 6 : point <= 6 ? 13 - point : point <= 12 ? 12 - point : point <= 18 ? point - 13 : point - 12);
const isTop = point => point > 12;

// The same point, counted by this player instead of the one at the bottom, or the other way round.
const turnPoint = (point, player) => (point === TRAY || point === BAR || player === me() ? point : BAR - point);

// The middle of checker number i of a pile of n. The board is the same upside down for the other player.
function placeOf(player, point, i, n) {
  const x = columnOf(turnPoint(point, player)) + .5;
  // The bar and the tray have a part for each player
  const atTop = point === TRAY || point === BAR ? player !== me() : isTop(turnPoint(point, player));
  const room = point === TRAY ? .4 : Math.min(.96, (HALF - 1.1) / Math.max(1, n - 1));
  const away = (point === TRAY ? .35 : .55) + i * room;
  return { x: x / WIDE * 100, y: (atTop ? away : HIGH - away) / HIGH * 100 };
}

/* ---------- Building the board ---------- */

let points = null;       // points[p] is the button of point p. 0 and 25 are lists: the button at the bottom, and the one at the top
let checkers = null;     // checkers[player] is a list of { element, point }

function buildBoard() {
  if (points) return;
  const shapes = [];
  points = Array.from({ length: 26 }, (_, point) => {
    if (point === TRAY || point === BAR) return [false, true].map(top => makeButton(columnOf(point), top, point === TRAY ? 'tray' : 'bar'));
    const x = columnOf(point), top = isTop(point), tip = top ? 5.9 : HIGH - 5.9;
    shapes.push(`<path class="${point % 2 ? 'odd' : 'even'}" d="M${x + .04} ${top ? 0 : HIGH}L${x + .96} ${top ? 0 : HIGH}L${x + .5} ${tip}z"/>`);
    const button = makeButton(x, top, 'point');
    button.addEventListener('click', () => tapPoint(point));
    return button;
  });
  for (const point of [TRAY, BAR]) points[point].forEach(button => button.addEventListener('click', () => tapPoint(point)));
  find('drawing').setAttribute('viewBox', `0 0 ${WIDE} ${HIGH}`);
  find('drawing').innerHTML = `<rect class="bar-shape" x="6" width="1" height="${HIGH}"/><rect class="bar-shape" x="13" width="1.2" height="${HIGH}"/>${shapes.join('')}`;
  find('points').replaceChildren(...points.flat());
}

function makeButton(x, top, name) {
  const button = document.createElement('button'), width = name === 'tray' ? 1.2 : 1;
  button.className = name;
  button.style.cssText = `left:${(name === 'tray' ? 13 : x) / WIDE * 100}%;width:${width / WIDE * 100}%;height:${HALF / HIGH * 100}%;${top ? 'top' : 'bottom'}:0`;
  button.innerHTML = '<i class="spot"></i>';
  if (top) button.classList.add('at-top');
  return button;
}

// Brings the checkers to where the table says. Only those that must move get a new place, so you see them slide.
function placeCheckers(count) {
  const total = rules.totalOf(game.mode);
  if (!checkers || checkers[0].length !== total) {
    checkers = [0, 1].map(player => Array.from({ length: total }, () => {
      const element = document.createElement('i');
      element.className = `checker p${player}`;
      return { element, point: null };
    }));
    find('checkers').replaceChildren(...checkers.flat().map(({ element }) => element));
  }
  checkers.forEach((list, player) => {
    const wanted = [...count[player]], homeless = [];
    for (const checker of list) {
      if (checker.point !== null && wanted[checker.point] > 0) wanted[checker.point]--;
      else homeless.push(checker);
    }
    wanted.forEach((n, point) => { for (; n > 0; n--) homeless.pop().point = point; });
    const seen = Array(26).fill(0);
    for (const { element, point } of list) {
      const i = seen[point]++, n = count[player][point];
      // Tapa: whoever holds a checker stands on top of it
      const isAbove = point > 0 && point < BAR && game.table.held[1 - player].includes(BAR - point);
      const { x, y } = placeOf(player, point, i + (isAbove ? .55 : 0), n + (isAbove ? .55 : 0));
      element.style.left = x + '%';
      element.style.top = y + '%';
      element.style.zIndex = i + (isAbove ? 1 : 0);
      element.classList.toggle('off', point === TRAY);
      element.textContent = point !== TRAY && n > 5 && i === n - 1 ? n : '';
    }
  });
}

/* ---------- Tapping ---------- */

let picked = null;       // the point of the checker you want to move, counted by the player whose turn it is

const forgetTaps = () => { picked = null; };

const stepsNow = () => (canAct() && game.table.phase === 'move' ? allowedMoves().filter(move => move !== 'pass').map(move => move.split('-').map(Number)) : []);

// Where can this checker go, with one die or with more? Gives a Map: the point to the moves that lead there.
function targetsOf(from) {
  const targets = new Map();
  const go = (table, at, path) => {
    for (const move of rules.allowedMoves(table)) {
      const [start, die] = move.split('-').map(Number);
      if (start !== at) continue;
      const to = Math.max(0, at - die), next = structuredClone(table), way = [...path, move];
      if (targets.has(to) && targets.get(to).length <= way.length) continue;
      targets.set(to, way);
      rules.play(next, move);
      if (to && !next.over && next.turn === table.turn && next.phase === 'move') go(next, to, way);
    }
  };
  if (from !== null) go(game.table, from, []);
  return targets;
}

function pickedNow(steps) {
  const starts = new Set(steps.map(([from]) => from));
  if (starts.size === 1) return [...starts][0];            // only one checker can move
  return starts.has(picked) ? picked : null;
}

function tapPoint(place) {
  const point = turnPoint(place, game.table.turn), steps = stepsNow(), from = pickedNow(steps), path = targetsOf(from).get(point);
  if (path) return playPath(path);
  if (!steps.some(([start]) => start === point)) return;
  const targets = targetsOf(point);
  if (targets.size === 1) return playPath([...targets.values()][0]);
  picked = picked === point ? null : point;
  hint = null;
  draw();
}

async function playPath(path) {
  if (game.place) {                                        // online all steps go at once, and then you see them one by one
    for (const move of path) onlineScreen.say(move);
    return showNews();
  }
  for (const move of path) await act(move);
}

/* ---------- Drawing ---------- */

const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];   // which of nine places have a dot
const drawDie = (value, isUsed) => `<i class="die ${isUsed ? 'used' : ''}">${Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[value].includes(i) ? 'pip' : ''}"></i>`).join('')}</i>`;

function drawDice(values = game.table.dice) {
  const { table } = game, isDouble = values[0] === values[1], left = [...table.left];
  const shown = isDouble ? [values[0], values[0], values[0], values[0]] : values;
  // The dice that you played already are pale
  const html = shown.map(value => {
    const at = left.indexOf(value);
    if (at >= 0) left.splice(at, 1);
    return drawDie(value, at < 0);
  }).join('');
  if (find('dice').dataset.shown !== html) find('dice').innerHTML = find('dice').dataset.shown = html;
  // Before the throw you still see the dice of the other player
  const thrower = table.phase === 'move' ? table.turn : 1 - table.turn;
  find('dice').classList.toggle('of1', thrower === 1);
  find('dice').classList.toggle('theirs', thrower !== me());
  find('dice').setAttribute('aria-label', t('diceShow', { a: values[0], b: values[1] }));
}

function drawTable() {
  buildBoard();
  const { table } = game, steps = stepsNow(), from = pickedNow(steps), targets = targetsOf(from);
  const [hintFrom, hintDie] = hint?.includes('-') ? hint.split('-').map(Number) : [];
  placeCheckers(table.count);
  drawDice();
  points.forEach((buttons, place) => [buttons].flat().forEach((button, i) => {
    const isShared = place === TRAY || place === BAR, player = i ? 1 - me() : me();
    const isMine = !isShared || player === table.turn, point = turnPoint(place, table.turn);
    const canStart = isMine && steps.some(([start]) => start === point), canEnd = isMine && targets.has(point);
    button.disabled = !canStart && !canEnd;
    button.classList.toggle('movable', canStart && from === null && settings.showMoves);
    button.classList.toggle('picked', isMine && from === point && steps.length > 0);
    button.classList.toggle('target', canEnd && settings.showMoves);
    button.classList.toggle('hinted', isMine && hintFrom !== undefined && (point === hintFrom || point === Math.max(0, hintFrom - hintDie)));
    const mine = isShared ? table.count[player][place] : 0;
    const where = place === BAR ? t('theBar') : place === TRAY ? t('theTray') : t('pointNumber', { n: point });
    const who = isShared ? `${nameOf(player)} ${mine}` : [0, 1].filter(one => table.count[one][turnPoint(place, one)])
      .map(one => `${nameOf(one)} ${table.count[one][turnPoint(place, one)]}`).join(', ') || t('empty');
    button.setAttribute('aria-label', `${where}: ${who}`);
  }));
  drawCube();
  drawChoices();
}

function drawCube() {
  const { cube } = game.table;
  find('cube').hidden = !cube.on;
  find('cube').textContent = cube.value === 1 ? 64 : cube.value;      // a cube has no side with 1
  find('cube').className = `cube ${cube.owner < 0 ? 'shared' : cube.owner === me() ? 'mine' : 'theirs'}`;
  find('cube').setAttribute('aria-label', t('cubeLabel', { n: cube.value }));
}

// The buttons in the middle: throwing, doubling, and the answer to that
function drawChoices() {
  const moves = canAct() && game.table.phase !== 'move' ? allowedMoves() : [];
  const words = { roll: t('throwDice'), double: t('doubleIt'), take: t('takeIt'), drop: t('dropIt') };
  const html = moves.map(move => `<button data-move="${move}" class="${move === hint ? 'hinted' : ''} ${move === 'roll' || move === 'take' ? 'main' : ''}">${words[move]}</button>`).join('');
  if (find('choices').dataset.shown !== html) find('choices').innerHTML = find('choices').dataset.shown = html;
  find('choices').hidden = !html;
  find('dice').hidden = Boolean(html) || !game.table.dice.length;
}

/* ---------- Showing a move ---------- */

const speed = () => (settings.fast ? .55 : 1);

async function showMove(move, before, isGone) {
  for (const button of points.flat()) button.classList.remove('movable', 'picked', 'target', 'hinted');
  if (move === 'roll') {
    find('choices').hidden = true;
    find('dice').hidden = false;
    if (!prefersStill()) {
      for (let i = 0; i < 4; i++) {
        drawDice([1 + (i * 2 + game.table.dice[0]) % 6, 1 + (i * 3 + game.table.dice[1]) % 6]);
        await wait(80 * speed());
        if (isGone()) return;
      }
    }
    drawDice();
  } else if (move.includes('-')) {
    placeCheckers(game.table.count);
    if (!prefersStill()) await wait(330 * speed());
  }
}

// Throwing goes by itself when you may not double, and so does the only step there is, unless you do not want that
const playsItself = () => settings.autoMove;

const pauseBefore = move => (move === 'pass' ? 1100 : game.table.phase === 'move' ? 450 : 500) * speed();

/* ---------- Words ---------- */

const playerText = player => ({ text: rules.pipsOf(game.table, player), label: t('pipCount', { n: rules.pipsOf(game.table, player) }) });

function messageNow() {
  const { table, people } = game, { turn, phase, cube } = table;
  const asker = nameOf(1 - turn);
  let text;
  if (phase === 'answer') text = t('answerDouble', { name: asker, n: cube.value * 2, now: t('points', { n: cube.value }) });
  else if (phase === 'roll') text = t(allowedMoves().length > 1 ? 'throwOrDouble' : 'tapThrow');
  else {
    const steps = stepsNow();
    text = !steps.length ? t('noMove') : t(pickedNow(steps) === null ? 'tapChecker' : 'tapTarget');
  }
  return people > 1 ? t('someoneDoes', { name: nameOf(turn), what: text }) : text;
}

function describeHint(move) {
  if (move.includes('-')) return t('tryStep');
  return t({ roll: 'tryThrow', double: 'tryDouble', take: 'tryTake', drop: 'tryDrop' }[move]);
}

function describeEnd() {
  const { over } = game.table, { winner, reason, points: won = [0, 0] } = over;
  if (winner < 0) return t('endStuck');
  const text = t({ single: 'endSingle', gammon: 'endGammon', backgammon: 'endBackgammon', dropped: 'endDropped' }[reason] ?? 'endSingle');
  return game.goal ? `${text} ${t('endPoints', { points: t('points', { n: won[winner] }) })}` : text;
}

// For an invitation: here nobody chooses who starts
const startText = () => t('diceDecide');

function rulesText() {
  const { enters, pins, cube, start } = rules.VARIANTS[game.mode], hasLongWay = start[24] === 15 || enters;
  return [
    t('ruleGoal', { n: rules.totalOf(game.mode) }), ...(enters ? [t('ruleEnter')] : hasLongWay ? [t('ruleLong')] : []),
    t('ruleDice'), t(pins ? 'rulePin' : 'ruleHit'), ...(enters ? [t('ruleNoHit')] : []), t('ruleMust'), t('ruleOff'),
    t(enters || pins ? 'ruleScoreTwo' : 'ruleScore'), ...(cube ? [t('ruleCube'), t('ruleCrawford')] : [])
  ];
}

/* ---------- Statistics ---------- */

// In rounds, so that a long match counts for more than one short game
function extraDetails() {
  const won = game.rounds.map(points => points[me()]);
  return { rounds: won.filter(points => points > 0).length, best: Math.max(0, ...won) };
}

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends');
  return [[t('statRounds'), sumOf(alone, 'rounds')], [t('statMost'), Math.max(0, ...alone.map(({ best }) => best ?? 0))]];
}

/* ---------- Start ---------- */

connectList('choices', 'move', act);

startScreen();
