/*
  Dunes and Dikes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the island, your goods and the buttons below it, and what is said about them.
  Everything around it is in board-match-screen.js. The top of that file says what these functions are for.
  The drawings are in draw.js.

  Building takes two taps: first a button such as Farm, then one of the places that light up on the island.
*/

const { GOODS, COSTS } = rules;
const variantNow = () => rules.VARIANTS[game.mode];
const nameHtml = player => asHtml(nameOf(player));
const goodName = good => t(GOODS[good]);
const goodsText = list => list.map((n, good) => (n ? t('someGoods', { n, good: goodName(good) }) : '')).filter(Boolean).join(', ');

/* ---------- What you have tapped ---------- */

let placing = null;          // 'dike', 'farm' or 'town' while you look for a place
let asked = null;            // the button you want to read about, because you cannot use it now
let stormAt = null;          // the field you picked for the storm, while you pick a player
const deal = { give: 0, get: 1 };                          // what is chosen in the pop-up for trading

const forgetTaps = () => { placing = asked = stormAt = null; };
const movesNow = () => (canAct() ? allowedMoves() : []);

// The person whose goods are shown: whoever has to do something, otherwise the last person who had a turn
function personNow() {
  const { turn, active } = game.table;
  return isPerson(turn) ? turn : isPerson(active) ? active : me();
}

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

// The part of the island that is on the screen, in the measures of draw.js
function frameOf(table) {
  const { fields } = rules.islandOf(table), xs = fields.map(({ x }) => x), ys = fields.map(({ y }) => y), room = 72, aside = 92;
  const left = Math.min(...xs) * 100 - 87 - aside, top = Math.min(...ys) * 100 - 100 - room;
  return { left, top, width: Math.max(...xs) * 100 + 87 + aside - left, height: Math.max(...ys) * 100 + 100 + room - top };
}

function drawTable() {
  const { table } = game, moves = movesNow(), island = rules.islandOf(table), { left, top, width, height } = frameOf(table);
  if (hint !== null) { const [what] = hint.split('.'); placing = ['dike', 'farm', 'town'].includes(what) ? what : null; asked = stormAt = null; }
  const board = find('board'), size = `${left.toFixed(0)} ${top.toFixed(0)} ${width.toFixed(0)} ${height.toFixed(0)}`;
  board.style.setProperty('--wide', Math.round(width));
  board.style.setProperty('--high', Math.round(height));
  for (const id of ['land', 'pieces']) if (find(id).getAttribute('viewBox') !== size) find(id).setAttribute('viewBox', size);

  // The coast is a thick line around all fields, below them
  const outline = island.fields.map(({ x, y }) => `<path transform="translate(${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)})" d="M${HEXAGON}Z"/>`).join('');
  fill('land', `<g class="shallow">${outline}</g><g class="beach">${outline}</g>${table.harbours.map(harbour => harbourSvg(table, harbour)).join('')}${island.fields.map((_, field) => fieldSvg(table, field)).join('')}`);
  const dikes = table.sides.map((owner, side) => { const { x, y, turn } = island.sides[side]; return owner < 0 ? '' : `<g data-side="${side}" transform="translate(${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}) rotate(${turn})">${dikeSvg(owner)}</g>`; }).join('');
  const built = table.corners.map((value, corner) => { const { x, y } = island.corners[corner]; return value < 0 ? '' : `<g data-corner="${corner}" transform="translate(${(x * 100).toFixed(1)} ${(y * 100 - 4).toFixed(1)}) scale(1.08)">${buildingSvg(value)}</g>`; }).join('');
  fill('pieces', dikes + built);

  fill('spots', spotsHtml(table, moves, island, { left, top, width, height }));
  drawDice(table);
  drawPanel(table, moves);
}

// The places you can tap now
function spotsHtml(table, moves, island, { left, top, width, height }) {
  const { phase } = table, at = ({ x, y }) => `left:${((x * 100 - left) / width * 100).toFixed(2)}%;top:${((y * 100 - top) / height * 100).toFixed(2)}%`;
  const unseen = settings.showMoves ? '' : 'unseen';
  if (phase === 'storm') {
    const fields = [...new Set(moves.map(move => Number(move.split('.')[1])))], wanted = hint?.startsWith('storm') ? Number(hint.split('.')[1]) : stormAt;
    return fields.map(field => `<button class="spot field-spot ${unseen} ${field === wanted ? 'wanted' : ''}" style="${at(island.fields[field])}" data-storm="${field}" aria-label="${fieldLabel(table, field)}"></button>`).join('');
  }
  const what = phase === 'farm' ? 'farm' : phase === 'dike' || phase === 'free' ? 'dike' : placing;
  if (!what) return '';
  return moves.filter(move => move.startsWith(what + '.')).map(move => {
    const number = Number(move.split('.')[1]), place = island[what === 'dike' ? 'sides' : 'corners'][number];
    const label = t('placeLabel', { what: t(what), fields: place.fields.map(field => fieldLabel(table, field)).join('; ') });
    return `<button class="spot ${what}-spot ${unseen} ${move === hint ? 'wanted' : ''}" style="${at(place)};--turn:${what === 'dike' ? place.turn : 0}deg" data-move="${move}" aria-label="${label}"></button>`;
  }).join('');
}

const fieldLabel = (table, field) => (table.hidden[field] ? t('mistField') : table.land[field] === rules.DUNE ? t('dune') : `${goodName(table.land[field])} ${table.numbers[field]}`);

function drawDice({ dice }) {
  find('dice').hidden = !dice;
  if (dice) { fill('dice', dice.map(dieSvg).join('')); find('dice').setAttribute('aria-label', t('dice', { n: dice[0] + dice[1] })); }
}

// Your goods, and the buttons below them
function drawPanel(table, moves) {
  const player = personNow(), goods = table.goods[player], { phase, turn, offer } = table, isTurn = moves.length > 0;
  // In some phases a tap on a good means something
  const wanted = isTurn && ['lose', 'gain', 'fair'].includes(phase) ? phase : null;
  fill('goods', goods.map((n, good) => {
    const move = `${wanted}.${good}`, isOpen = wanted && moves.includes(move);
    return `<button class="chip ${isOpen ? 'open' : ''} ${move === hint ? 'wanted' : ''}" ${isOpen ? `data-move="${move}"` : 'disabled'} aria-label="${t('someGoods', { n, good: goodName(good) })}">${goodSvg(good)}<b>${n}</b></button>`;
  }).join(''));

  const actions = find('actions');
  let html = '', kind = 'choices';
  if (isTurn && phase === 'answer') {
    html = `<button class="choice-button ${hint === 'yes' ? 'wanted' : ''}" data-move="yes" ${moves.includes('yes') ? '' : 'disabled'}>${t('yes')}</button><button class="choice-button ${hint === 'no' ? 'wanted' : ''}" data-move="no">${t('no')}</button>`;
  } else if (isTurn && phase === 'storm' && stormAt !== null) {
    html = moves.filter(move => move.startsWith(`storm.${stormAt}.`)).map(move => { const victim = Number(move.split('.')[2]); return `<button class="choice-button" data-move="${move}">${t('takeFrom', { name: nameHtml(victim) })}</button>`; }).join('');
  } else {
    kind = 'builds';
    const isMain = isTurn && phase === 'main';
    const button = (what, icon, name) => {
      const isOpen = isMain && canStart(moves, what), isWanted = hint !== null && (what === 'trade' ? /^(bank|offer)/.test(hint) : hint.split('.')[0] === what);
      const cost = COSTS[what] ? `<span class="cost" aria-hidden="true">${COSTS[what].map((n, good) => goodSvg(good).repeat(n)).join('')}</span>` : '';
      return `<button class="${isOpen ? 'can' : ''} ${isWanted ? 'wanted' : ''} ${what === 'end' && isMain ? 'end' : ''}" data-build="${what}" aria-pressed="${placing === what}" ${isMain ? '' : 'disabled'}>${icon}<span>${name}</span>${cost}</button>`;
    };
    html = button('dike', iconOf('dike', player), t('dike')) + button('farm', iconOf('farm', player), t('farm')) + button('town', iconOf('town', player), t('town')) +
      button('luck', LUCK_ICON, t('luck')) + button('trade', TRADE_ICON, t('trade')) + button('end', END_ICON, t('endTurn'));
  }
  actions.className = kind;
  fill('actions', html);
}

const canStart = (moves, what) => what === 'end' || moves.some(move => (what === 'trade' ? /^(bank|offer)/.test(move) : move === what || move.startsWith(what + '.')));

/* ---------- Tapping ---------- */

function tapBuild(what) {
  if (!canAct()) return;
  const moves = movesNow();
  if (hint !== null) forget();
  if (what === 'end') return act('end');
  if (!canStart(moves, what)) { placing = null; asked = what; return draw(); }
  if (what === 'luck') return act('luck');
  if (what === 'trade') return openTrade();
  asked = null;
  placing = placing === what ? null : what;
  draw();
}

function tapStorm(field) {
  if (!canAct()) return;
  const moves = movesNow().filter(move => move.startsWith(`storm.${field}.`));
  if (moves.length === 1) return act(moves[0]);
  hint = null;
  stormAt = Number(field);
  draw();
}

/* ---------- Trading ---------- */

function openTrade() {
  const own = game.table.goods[game.table.turn];
  if (!own[deal.give]) deal.give = own.indexOf(Math.max(...own));
  if (deal.get === deal.give) deal.get = (deal.give + 1) % 5;
  drawTrade();
  find('trade-dialog').showModal();
}

function drawTrade() {
  const { table } = game, player = table.turn, moves = allowedMoves(), { give, get } = deal, price = rules.rates(table, player);
  const row = (name, isOpen) => GOODS.map((_, good) => `<button class="chip" data-${name}="${good}" aria-pressed="${deal[name] === good}" ${isOpen(good) ? '' : 'disabled'} aria-label="${goodName(good)}">${goodSvg(good)}${name === 'give' ? `<b>${table.goods[player][good]}</b>` : ''}</button>`).join('');
  fill('give-row', row('give', good => table.goods[player][good] > 0));
  fill('get-row', row('get', good => good !== give));
  const deals = [[`bank.${give}.${get}`, price[give], 1, 'marketPrice'], ...[[1, 1], [2, 1], [1, 2]].map(([n, m]) => [`offer.${give}.${n}.${get}.${m}`, n, m, 'askOthers'])];
  fill('deal-list', deals.map(([move, n, m, text]) => `<button class="deal" data-move="${move}" ${moves.includes(move) ? '' : 'disabled'}>
    <span>${n} ${goodSvg(give)} <i aria-hidden="true">→</i> ${m} ${goodSvg(get)}</span><small>${t(text)}</small></button>`).join(''));
  find('offers-left').textContent = t('offersLeft', { n: table.offers });
  // What everybody has is no secret
  fill('everyone', `<thead><tr><td></td>${GOODS.map((_, good) => `<th scope="col" aria-label="${goodName(good)}">${goodSvg(good)}</th>`).join('')}</tr></thead>
    <tbody>${table.goods.map((goods, i) => `<tr><th scope="row">${nameHtml(i)}</th>${goods.map(n => `<td>${n}</td>`).join('')}</tr>`).join('')}</tbody>`);
}

function pickDeal(name, good) {
  deal[name] = Number(good);
  if (deal.give === deal.get) deal.get = (deal.give + 1) % 5;
  drawTrade();
}

/* ---------- Seeing a move happen ---------- */

async function showMove(move, before, isGone) {
  drawTable();
  const { last } = game.table, news = tellEvent(last), isOwn = isPerson(last.player);
  fill('news', asHtml(news));
  find('news').hidden = !news;
  drawPlayers();
  if (!prefersStill()) {
    if (last.what === 'dike') find('pieces').querySelector(`[data-side="${last.one}"] .dike`)?.classList.add('new');
    if (last.what === 'farm' || last.what === 'town') find('pieces').querySelector(`[data-corner="${last.one}"] .built`)?.classList.add('new');
    if (last.what === 'throw') find('dice').querySelectorAll('svg').forEach(die => die.classList.add('thrown'));
  }
  if (last.what === 'throw') {
    const lit = game.table.numbers.map((n, field) => (n === last.number && !game.table.hidden[field] && field !== game.table.storm ? field : -1)).filter(field => field >= 0);
    for (const field of lit) find('land').querySelector(`[data-field="${field}"]`)?.classList.add('lit');
    await wait(settings.fast ? 500 : isOwn ? 900 : 1200);
    for (const field of find('land').querySelectorAll('.lit')) field.classList.remove('lit');
  } else if (['no', 'lose', 'end'].includes(last.what)) await wait(isOwn ? 60 : 250);
  else await wait((settings.fast ? 300 : 800) * (isOwn && !['luck', 'yes', 'storm', 'fair', 'offer'].includes(last.what) ? .4 : 1) + (last.what === 'luck' ? 600 : 0));
}

const pauseBefore = move => (move === 'throw' ? 300 : settings.fast ? 120 : 450);
// Throwing the dice, and saying no when you do not have what is asked
const playsItself = ([move]) => move === 'throw' || move === 'no';

/* ---------- Words ---------- */

const markOf = player => 'm' + player;

function playerText(player) {
  const { score, goods, long, brave } = game.table, n = rules.sum(goods[player]);
  const titles = (long === player ? `<i class="title">${t('longShort')}</i>` : '') + (brave === player ? `<i class="title">${t('braveShort')}</i>` : '');
  return { text: `${titles}${score[player]} <small>${BARN_ICON}${n}</small>`, label: t('playerLabel', { points: score[player], n }) + (long === player ? ', ' + t('longTitle') : '') + (brave === player ? ', ' + t('braveTitle') : '') };
}
const BARN_ICON = '<svg class="barn" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 11V5l5-4 5 4v6Z"/></svg>';

// What just happened, as a short sentence
function tellEvent({ what, player, one, two, got, number, card, n, m, give, get, good, found, none }) {
  const name = nameOf(player), found1 = found === undefined ? '' : ' ' + t('didFind', { good: goodName(found) });
  if (what === 'throw') {
    const own = personNow(), mine = got ? goodsText(got[own]) : '';
    if (number === 7) return t(variantNow().calm ? 'didCalm' : 'didSeven', { name });
    return `${t('didThrow', { name, number })} ${mine ? t(game.people > 1 ? 'getsGoods' : 'youGet', { name: nameOf(own), goods: mine }) : ''}`.trim();
  }
  if (['dike', 'farm', 'town'].includes(what)) return t('didBuild', { name, what: t(what) }) + found1;
  if (what === 'luck') return `${name}: ${t(card)}. ${t(variantNow().calm && card === 'warden' ? 'wardenCalm' : card + 'Info')}`;
  if (what === 'gain') return t('didGain', { name, good: goodName(one) });
  if (what === 'fair') return t('didFair', { name, n, good: goodName(one) });
  if (what === 'storm') return two < 0 ? t('didStorm', { name }) : t('didSteal', { name, victim: nameOf(two), good: goodName(good) });
  if (what === 'bank') return t('didBank', { name, n, one: goodName(one), two: goodName(two) });
  if (what === 'offer') return t('didOffer', { name, one: t('someGoods', { n, good: goodName(give) }), two: t('someGoods', { n: m, good: goodName(get) }) }) + (none ? ' ' + t('nobodyHas') : '');
  if (what === 'yes') return t('didYes', { name });
  if (what === 'no') return t('didNo', { name });
  return '';
}

function messageNow() {
  const text = tellTurn();
  return game.people > 1 ? t('someoneDoes', { name: nameOf(game.table.turn), what: text }) : text;
}

// Online, when your friend has something to do in your turn
function messageWaiting() {
  const { phase, turn, active } = game.table, name = nameOf(turn);
  return t(turn === active ? 'hisTurn' : phase === 'answer' ? 'waitAnswer' : 'waitLose', { name });
}

function tellTurn() {
  const { table } = game, { phase, turn, offer, gain, free, losing } = table;
  if (phase === 'farm') return t(rules.countOf(table, turn, 'farm') ? 'secondFarm' : 'firstFarm');
  if (phase === 'dike') return t('firstDike');
  if (phase === 'lose') return t('loseGoods', { n: losing[turn] });
  if (phase === 'gain') return t('pickGoods', { n: gain });
  if (phase === 'fair') return t('pickFair');
  if (phase === 'free') return t('freeDikes', { n: free });
  if (phase === 'storm') return t(stormAt === null ? 'pickField' : 'pickVictim');
  if (phase === 'answer') return t('theyOffer', { name: nameOf(table.active), one: t('someGoods', { n: offer.n, good: goodName(offer.give) }), two: t('someGoods', { n: offer.m, good: goodName(offer.get) }) });
  if (phase !== 'main') return '';
  if (placing) return t('tapPlace', { what: t(placing) });
  if (asked) return whyNot(table, turn, asked);
  return t(movesNow().some(move => /^(dike|farm|town|luck)/.test(move)) ? 'buildOrEnd' : 'nothingToBuild');
}

// Why a button does nothing now
function whyNot(table, player, what) {
  if (what === 'trade') return t('noTrade');
  if (!rules.canPay(table.goods[player], COSTS[what])) return t('itCosts', { what: t(what), goods: goodsText(COSTS[what]) });
  if (what === 'luck') return t('noCards');
  return t(rules.countOf(table, player, what) >= rules.MOST[what] ? 'allUsed' : 'no' + what[0].toUpperCase() + what.slice(1) + 'Place');
}

function describeHint(move) {
  const [what, ...rest] = move.split('.'), [one, two, three, four] = rest.map(Number), { table } = game;
  if (['dike', 'farm', 'town'].includes(what)) return t('tryBuild', { what: t(what) });
  if (what === 'luck') return t('tryLuck');
  if (what === 'bank') return t('tryDeal', { one: t('someGoods', { n: rules.rates(table, table.turn)[one], good: goodName(one) }), two: t('someGoods', { n: 1, good: goodName(two) }) });
  if (what === 'offer') return t('tryOffer', { one: t('someGoods', { n: two, good: goodName(one) }), two: t('someGoods', { n: four, good: goodName(three) }) });
  if (what === 'lose' || what === 'gain' || what === 'fair') return t('tryGood', { good: goodName(one) });
  if (what === 'storm') return two < 0 ? t('tryStorm') : t('tryStormAt', { name: nameOf(two) });
  return t({ yes: 'tryYes', no: 'tryNo', end: 'tryEnd' }[what]);
}

const describeEnd = () => t(game.table.over.reason === 'points' ? 'endPoints' : 'endTime', { n: variantNow().points });

function endDetails() {
  const { table } = game, players = table.score.map((_, player) => player);
  const row = (title, values) => `<tr><th scope="row">${title}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`;
  return `<table class="results scores"><thead><tr><td></td>${players.map(player => `<th scope="col">${nameHtml(player)}</th>`).join('')}</tr></thead>
    <tbody>${row(t('endFarms'), players.map(player => rules.countOf(table, player, 'farm')))}${row(t('endTowns'), players.map(player => 2 * rules.countOf(table, player, 'town')))}
    ${row(t('feast'), table.feasts)}${row(t('longTitle'), players.map(player => (table.long === player ? rules.TITLE : 0)))}${table.wardens.some(Boolean) ? row(t('braveTitle'), players.map(player => (table.brave === player ? rules.TITLE : 0))) : ''}</tbody>
    <tfoot>${row(t('total'), table.score)}</tfoot></table>`;
}

function rulesText() {
  const { points, calm, steady, mist } = variantNow();
  const costs = ['dike', 'farm', 'town', 'luck'].map(what => `<span class="rule-cost">${what === 'luck' ? LUCK_ICON : iconOf(what, 0)}<span><b>${t(what)}</b> ${goodsText(COSTS[what])}. ${t(what + 'Rule')}</span></span>`).join('');
  const cards = ['warden', 'feast', 'dikes', 'harvest', 'fair'].map(card => `<span class="rule-cost">${LUCK_ICON}<span><b>${t(card)}</b> ${t(calm && card === 'warden' ? 'wardenCalm' : card + 'Info')}</span></span>`).join('');
  return [
    t('ruleGoal', { n: points }), ...(calm ? [t('ruleCalm')] : []), ...(steady ? [t('ruleSteady')] : []), ...(mist ? [t('ruleMist')] : []),
    t('ruleStart'), t('ruleThrow'), `<b>${t('ruleBuild')}</b>${costs}`, t('ruleTrade'), ...(calm ? [] : [t('ruleStorm', { n: rules.FULL_BARN })]),
    `<b>${t('ruleCards')}</b>${cards}`, t('ruleTitles', { long: rules.LONG_DIKE, brave: rules.MANY_WARDENS, n: rules.TITLE }), t('ruleTip')
  ];
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ rounds: game.table.round, dike: game.table.longest[me()] });

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends'), won = wonOf(alone).map(({ rounds }) => rounds ?? 0).filter(Boolean);
  return [[t('statFastest'), won.length ? t('statRounds', { n: Math.min(...won) }) : '–'], [t('statDike'), Math.max(0, ...alone.map(({ dike }) => dike ?? 0))]];
}

/* ---------- Start ---------- */

for (const id of ['spots', 'goods', 'actions']) connectList(id, 'move', act);
connectList('spots', 'storm', tapStorm);
connectList('actions', 'build', tapBuild);
connectList('give-row', 'give', good => pickDeal('give', good));
connectList('get-row', 'get', good => pickDeal('get', good));
connectList('deal-list', 'move', move => { find('trade-dialog').close(); act(move); });

startScreen();
