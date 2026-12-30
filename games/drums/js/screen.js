/*
  Drums at Dawn, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the map, the buttons below it, and what is said about them.
  Everything around it is in board-match-screen.js. The top of that file says what these functions are for.
  The drawings are in draw.js.

  You tap your soldiers, and then where they go. A tap on an enemy first shows what a hit would do, a second tap does it.
  A tap on a town of yours shows what you can buy there.
*/

const variantNow = () => rules.VARIANTS[game.mode];
const nameHtml = player => asHtml(nameOf(player));

/* ---------- What you have tapped ---------- */

let from = null;                     // the square of your soldiers
let target = null;                   // the enemy they may hit
let town = null;                     // the square of your town
let looking = null;                  // a square you only want to read about
let walkedTo = null;                 // where your soldiers just went, see drawTable()

const forgetTaps = () => { from = target = town = looking = null; };
const isAwake = (table, unit) => unit.owner === table.turn && !unit.done && (rules.targetsOf(table, unit).length > 0 || (!unit.walked && rules.walksOf(table, unit).length > 0));
const awakeUnits = table => table.units.filter(unit => isAwake(table, unit));
// When the last person is out, the computers finish the game quickly
const isOnlyWatching = () => !game.table.out.some((isOut, player) => !isOut && isPerson(player));

/* ---------- Drawing ---------- */

// Only replaces the HTML when it is different, so that nothing flickers
function fill(id, html) {
  const element = find(id);
  if (element.dataset.shown === html) return false;
  const focus = element.contains(document.activeElement) ? document.activeElement.dataset : null;
  element.innerHTML = element.dataset.shown = html;
  if (focus) for (const name of Object.keys(focus)) [...element.querySelectorAll('button')].find(button => button.dataset[name] === focus[name])?.focus();
  return true;
}

function drawTable() {
  const { table } = game, map = rules.mapOf(table), isTurn = canAct();
  // After a walk the soldiers stay chosen when they can still hit something
  if (walkedTo !== null && (isTurn || !isPersonsTurn())) {
    const unit = isTurn && rules.unitAt(table, walkedTo);
    if (unit && isAwake(table, unit)) from = walkedTo;
    walkedTo = null;
  }
  if (hint !== null) showHint();
  const board = find('board'), size = `0 0 ${map.wide * SQUARE} ${map.high * SQUARE}`;
  board.style.setProperty('--wide', map.wide * SQUARE);
  board.style.setProperty('--high', map.high * SQUARE);
  for (const id of ['land', 'pieces']) if (find(id).getAttribute('viewBox') !== size) find(id).setAttribute('viewBox', size);
  find('stage').classList.toggle('snow', Boolean(variantNow().ice));
  fill('land', mapSvg(table));
  fill('pieces', soldiersSvg(table) + flagsSvg(table));
  const open = isTurn ? openSquares(table) : new Map();
  fill('spots', [...open].map(([at, kind]) => {
    const [x, y] = placeOf(map, at);
    return `<button class="spot ${kind} ${settings.showMoves || !['awake', 'walk'].includes(kind) ? '' : 'unseen'}" style="left:${x / map.wide / SQUARE * 100}%;top:${y / map.high / SQUARE * 100}%" data-square="${at}" aria-label="${asHtml(squareLabel(table, at))}"></button>`;
  }).join(''));
  drawPanel(table, isTurn);
}

// The squares with a mark: { square: kind }
function openSquares(table) {
  const open = new Map(), unit = from === null ? null : rules.unitAt(table, from);
  if (town !== null) open.set(town, 'chosen');
  if (!unit) awakeUnits(table).forEach(({ at }) => { if (at !== town) open.set(at, 'awake'); });
  else {
    open.set(from, 'chosen');
    if (!unit.walked) rules.walksOf(table, unit).forEach(at => open.set(at, 'walk'));
    rules.targetsOf(table, unit).forEach(({ at }) => open.set(at, at === target ? 'enemy chosen' : 'enemy'));
    if (hint?.startsWith('go.')) open.set(Number(hint.split('.')[2]), 'walk wanted');
  }
  return open;
}

const button = (attributes, text, name = '') => `<button class="choice-button ${name}" ${attributes}>${text}</button>`;

function drawPanel(table, isTurn) {
  const { turn, gold } = table;
  let more = '', html = '';
  if (isTurn && town !== null) {
    const allowed = rules.allowedMoves(table), one = rules.townAt(table, town);
    const buy = (move, picture, price, name) => `<button class="buy ${hint === move ? 'wanted' : ''}" data-buy="${move}" aria-disabled="${!allowed.includes(move)}" aria-label="${name}, ${t('price', { n: price })}">${picture}<span>${price}${COIN}</span></button>`;
    more = Object.entries(rules.KINDS).map(([kind, { price }]) => buy(`train.${town}.${kind}`, kindIcon(kind, turn), price, t(kind))).join('') + (one.market ? '' : buy(`market.${town}`, MARKET_ICON, rules.MARKET.price, t('market')));
    html = button('data-do="back"', t('back'));
  } else if (isTurn) {
    const awake = awakeUnits(table);
    if (target !== null) html = button('data-do="hit"', t('attack'), 'main') + button('data-do="back"', t('back'));
    else html = button('data-do="next"', t('nextSoldiers'), awake.length ? '' : 'off') + button('data-do="end"', t('endTurn'), hint === 'end' ? 'main wanted' : awake.length || gold[turn] >= 7 ? '' : 'main');
  }
  fill('more', more);
  fill('actions', html);
}

/* ---------- Tapping ---------- */

let reading = '';                    // what you just wanted to know about something to buy

function tapSquare(at) {
  at = Number(at);
  if (!canAct()) return;
  const { table } = game, unit = rules.unitAt(table, at), place = rules.townAt(table, at), isOwnTown = place?.owner === table.turn, own = from === null ? null : rules.unitAt(table, from);
  hint = null;                                             // what the hint put on the map stays chosen
  reading = '';
  if (own && target === at) return act(`hit.${from}.${at}`);
  if (own && rules.targetsOf(table, own).some(other => other.at === at)) { target = at; town = looking = null; return draw(); }
  if (own && !own.walked && rules.walksOf(table, own).includes(at)) return walk(from, at);
  const isAgain = at === from, wasTown = town;
  forgetTaps();
  // The second tap on soldiers in a town opens the town
  if (unit && isAwake(table, unit) && !isAgain) from = at;
  else if (isOwnTown && wasTown !== at) town = at;
  else if (!isAgain && wasTown !== at) looking = at;
  draw();
}

function walk(one, two) {
  walkedTo = two;
  act(`go.${one}.${two}`);
}

function tapDo(what) {
  if (!canAct()) return;
  if (what === 'hit') return act(`hit.${from}.${target}`);
  if (what === 'end') return act('end');
  const { table } = game, awake = awakeUnits(table), now = awake.findIndex(({ at }) => at === from);
  reading = '';
  forget();
  if (what === 'next' && awake.length) from = awake[(now + 1) % awake.length].at;
  draw();
}

async function tapBuy(move) {
  if (!canAct()) return;
  const { table } = game, [what, , kind = 'market'] = move.split('.');
  hint = null;
  // When you cannot buy it, you read what it does
  if (!rules.allowedMoves(table).includes(move)) { reading = `${whyNot(table, what, kind)} ${t(kind + 'About')}`; return draw(); }
  reading = '';
  act(move);
}

function whyNot(table, what, kind) {
  const { turn, gold } = table, price = what === 'market' ? rules.MARKET.price : rules.KINDS[kind].price;
  if (gold[turn] < price) return t('tooExpensive', { n: price });
  return t(rules.unitAt(table, town) ? 'townFull' : 'tooMany', { n: rules.mostUnits(table, turn) });
}

// Puts the hint on the map as if you had tapped it yourself
function showHint() {
  const [what, one, two] = hint.split('.');
  forgetTaps();
  if (what === 'go' || what === 'hit') from = Number(one);
  if (what === 'hit') target = Number(two);
  if (what === 'train' || what === 'market') town = Number(one);
}

/* ---------- Seeing a move happen ---------- */

async function showMove(move, before) {
  const { table } = game, { last } = table, { what, player, one, two } = last, isOwn = isPerson(player), map = rules.mapOf(table), isStill = prefersStill();
  reading = '';
  if (isOnlyWatching()) { if (what === 'end') { drawTable(); drawPlayers(); await wait(30); } return; }
  const pieces = find('pieces'), speed = settings.fast ? .4 : isOwn ? .7 : 1;
  const showNumber = (at, n) => { const [x, y] = placeOf(map, at); pieces.insertAdjacentHTML('beforeend', `<text class="lost" x="${x}" y="${y + 7}">−${n}</text>`); pieces.dataset.shown = ''; };
  if (what === 'hit') {
    // First the hit on the old picture, then the map without who has fallen
    const [x1, y1] = placeOf(map, one), [x2, y2] = placeOf(map, two), unit = pieces.querySelector(`[data-unit="${one}"] > g`);
    if (!isStill) unit?.animate([{ transform: 'none' }, { transform: `translate(${(x2 - x1) * .35}px, ${(y2 - y1) * .35}px)` }, { transform: 'none' }], { duration: 300 * speed + 60 });
    showNumber(two, last.lost);
    if (last.back) showNumber(one, last.back);
    await wait(750 * speed);
  }
  drawTable();
  drawPlayers();
  const news = tellEvent(last);
  fill('news', asHtml(news));
  find('news').hidden = !news;
  const shown = at => pieces.querySelector(`[data-unit="${at}"] > g`);
  if (what === 'go') {
    const [x1, y1] = placeOf(map, one), [x2, y2] = placeOf(map, two);
    if (!isStill) shown(two)?.animate([{ transform: `translate(${x1 - x2}px, ${y1 - y2}px)` }, { transform: 'none' }], { duration: 330 * speed, easing: 'ease-out' });
    return wait(400 * speed);
  }
  if (what === 'train') { if (!isStill) shown(one)?.classList.add('new'); return wait(isOwn ? 100 : 450 * speed); }
  if (what === 'market') return wait(isOwn ? 100 : 500 * speed);
  if (what === 'end') return wait(news ? (last.dawn?.towns.length || last.dawn?.castle ? 1300 : 700) * (settings.fast ? .5 : 1) : 60);
}

const pauseBefore = () => (isOnlyWatching() ? 0 : settings.fast ? 30 : 120);
const playsItself = () => false;

/* ---------- Words ---------- */

const markOf = player => 'm' + player;

function playerText(player) {
  const { score, gold, out } = game.table, { castle, soldiers } = variantNow();
  if (out[player]) return { text: '–', label: t('isOut', { name: nameOf(player) }) };
  const label = t(castle ? 'castleLabel' : soldiers ? 'soldiersLabel' : 'townsLabel', { n: score[player] });
  return { text: `${score[player]}${soldiers ? '' : ` <small>${COIN}${gold[player]}</small>`}`, label: soldiers ? label : `${label}, ${t('goldLabel', { n: gold[player] })}` };
}

// What just happened, as a short sentence
function tellEvent({ what, player, kind, fell, died, target: fallen, loser, out, dawn }) {
  const name = nameOf(player), text = [];
  if (what === 'train') return t('didTrain', { name, what: t(kind) });
  if (what === 'market') return t('didTrain', { name, what: t('market') });
  if (fell) text.push(t('didBeat', { name, what: t(fallen) }));
  if (died) text.push(t('didBeat', { name: nameOf(loser), what: t(kind) }));
  if (out !== undefined) text.push(t('isOut', { name: nameOf(out) }));
  if (dawn && !game.table.over) {
    const { towns, castle, gold, out: gone } = dawn, who = nameOf(dawn.player);
    if (gone !== undefined) text.push(t('didTakeCapital', { name: who, loser: nameOf(gone) }));
    else if (towns.length) text.push(t('didTakeTowns', { name: who, n: towns.length }));
    if (castle && variantNow().castle) text.push(t('didHoldCastle', { name: who, n: game.table.score[dawn.player] }));
    if (!text.length && gold && isPerson(dawn.player)) text.push(t('didDawn', { name: who, n: gold }));
  }
  return text.join(' ');
}

function messageNow() {
  const text = tellTurn();
  return game.people > 1 ? t('someoneDoes', { name: nameOf(game.table.turn), what: text }) : text;
}

const landText = (table, at) => {
  const map = rules.mapOf(table), place = rules.townAt(table, at);
  if (place) return place.owner === map.towns.indexOf(at) ? 'capital' : 'town';
  return at === map.castle ? 'castleHere' : ['grass', 'wood', 'hill', variantNow().ice ? 'ice' : 'water'][map.land[at]];
};

const unitText = ({ owner, kind, health }) => t('unitLabel', { what: t(kind), name: nameOf(owner), n: health });

function squareLabel(table, at) {
  const { wide } = rules.mapOf(table), unit = rules.unitAt(table, at), place = rules.townAt(table, at);
  return [t('squareLabel', { row: Math.floor(at / wide) + 1, column: at % wide + 1 }), t(landText(table, at)), ...(place ? [place.owner < 0 ? t('nobody') : nameOf(place.owner)] : []), ...(unit ? [unitText(unit)] : [])].join(', ');
}

function tellTurn() {
  const { table } = game, { turn, gold } = table, unit = from === null ? null : rules.unitAt(table, from);
  if (reading) return reading;
  if (looking !== null) {
    const other = rules.unitAt(table, looking), text = t(landText(table, looking) + 'About');
    return other ? `${unitText(other)}. ${t(other.kind + 'About')}` : text;
  }
  if (town !== null) return t('buyHere', { n: gold[turn], more: rules.incomeOf(table, turn), have: table.units.filter(({ owner }) => owner === turn).length, most: rules.mostUnits(table, turn) });
  if (unit && target !== null) {
    const { hit, back } = rules.resultOf(table, unit, rules.unitAt(table, target)), other = rules.unitAt(table, target);
    return `${t(hit >= other.health ? 'willBeat' : 'willHit', { what: t(other.kind), n: hit, left: other.health - hit })} ${t(back >= unit.health ? 'willDie' : back ? 'willCost' : 'willBeSafe', { n: back })}`;
  }
  if (unit) return t(rules.targetsOf(table, unit).length ? 'walkOrHit' : 'walkWhere', { what: t(unit.kind) });
  return t(awakeUnits(table).length ? 'yourTurn' : variantNow().soldiers ? 'allDoneBattle' : 'allDone');
}

function describeHint(move) {
  const [what, one, two] = move.split('.'), { table } = game;
  if (what === 'go') return t('tryGo', { what: t(rules.unitAt(table, Number(one)).kind) });
  if (what === 'hit') return t('tryHit', { what: t(rules.unitAt(table, Number(one)).kind), other: t(rules.unitAt(table, Number(two)).kind) });
  if (what === 'train') return t('tryBuy', { what: t(two) });
  if (what === 'market') return t('tryBuy', { what: t('market') });
  return t('tryEnd');
}

function describeEnd() {
  const { over, towns, mode } = game.table, { rounds, castle, soldiers } = rules.VARIANTS[mode];
  return t({ alone: 'endAlone', share: 'endShare', castle: 'endCastle', time: castle ? 'endTimeCastle' : soldiers ? 'endTimeBattle' : 'endTime' }[over.reason], { n: over.reason === 'castle' ? castle : towns.length ? rules.goalOf(game.table) : 0, all: towns.length, rounds });
}

function endDetails() {
  const { table } = game, players = table.score.map((_, player) => player), { castle, soldiers } = variantNow();
  const row = (title, values) => `<tr><th scope="row">${title}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`;
  return `<table class="results scores"><thead><tr><td></td>${players.map(player => `<th scope="col">${nameHtml(player)}</th>`).join('')}</tr></thead>
    <tbody>${castle ? row(t('dawnsInCastle'), table.score) : ''}${soldiers ? '' : row(t('towns'), players.map(player => rules.townsOf(table, player)))}${row(t('soldiers'), players.map(player => table.units.filter(({ owner }) => owner === player).length))}${row(t('beaten'), table.beaten)}</tbody></table>`;
}

// The pop-up with all soldiers and what they can do
function openKinds() {
  const { table } = game;
  find('kinds-list').innerHTML = Object.entries(rules.KINDS).map(([kind, { price, power, steps, near, far }]) => `<li>${kindIcon(kind, table.turn)}<div><b>${t(kind)}</b>
    <small>${[...(variantNow().soldiers ? [] : [t('price', { n: price })]), t('steps', { n: steps }), ...(power ? [t('power', { n: power }), ...(far > 1 ? [t('distance', { one: near, two: far })] : [])] : [])].join(', ')}</small><p>${t(kind + 'About')}</p></div></li>`).join('');
  find('kinds-dialog').showModal();
}

function rulesText() {
  const { castle, soldiers, partners, ice, rounds } = variantNow(), { table } = game, goal = soldiers ? 0 : rules.goalOf(table);
  return [
    castle ? t('ruleCastle', { n: castle }) : soldiers ? t('ruleBattle', { rounds }) : game.mode === 'short' ? t('ruleShort', { rounds, n: goal }) : t('ruleGoal', { n: goal, all: table.towns.length }),
    ...(partners ? [t('rulePartners')] : []), ...(ice ? [t('ruleIce')] : []),
    t('ruleTurn'), t('ruleWalk'), t('ruleHit'), t('ruleCover'), t('ruleKinds'),
    ...(soldiers ? [] : [t('ruleDawn'), t('ruleCapital'), t('ruleGold'), t('ruleBuy')]), t('ruleRest'),
    ...(soldiers || game.mode === 'short' ? [] : [t(castle ? 'ruleTimeCastle' : 'ruleTime', { n: rounds })]), t('ruleTip')
  ];
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ rounds: game.table.round, beaten: game.table.beaten[me()] });

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends'), won = wonOf(alone).map(({ rounds }) => rounds ?? 0).filter(Boolean);
  return [[t('statFastest'), won.length ? t('statRounds', { n: Math.min(...won) }) : '–'], [t('beaten'), alone.reduce((sum, { beaten }) => sum + (beaten ?? 0), 0)]];
}

/* ---------- Start ---------- */

connectList('spots', 'square', tapSquare);
// A tap anywhere else on the map
find('land').addEventListener('click', event => {
  const { left, top, width, height } = find('land').getBoundingClientRect(), { wide, high } = rules.mapOf(game.table);
  tapSquare(Math.min(high - 1, Math.floor((event.clientY - top) / height * high)) * wide + Math.min(wide - 1, Math.floor((event.clientX - left) / width * wide)));
});
connectList('actions', 'do', tapDo);
connectList('more', 'buy', tapBuy);
find('kinds-button').addEventListener('click', openKinds);

startScreen();
