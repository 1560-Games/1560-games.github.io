/*
  Banners and Borders, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the map, the buttons below it, and what is said about them.
  Everything around it is in board-match-screen.js. The top of that file says what these functions are for.
  The drawings are in draw.js.

  You can tap anywhere in a region. For an attack you tap your own region and then the other one, or only the other one:
  then your strongest neighbour attacks.
*/

const adviser = makeComputer(rules);                       // only for the chances
const variantNow = () => rules.VARIANTS[game.mode];
const nameHtml = player => asHtml(nameOf(player));
const landName = land => t(game.table.map ? 'newLands' + land : 'land' + land);

// "Ghent", or in a new land "Fox land 3"
function regionName(region) {
  const { regions, lands } = rules.mapOf(game.table), { name, land } = regions[region];
  return name ? t(name) : `${landName(land)} ${lands[land].regions.indexOf(region) + 1}`;
}

/* ---------- What you have tapped ---------- */

let from = null, target = null;      // the regions for an attack or a march
let isMarching = false;              // after a tap on March
let looking = null;                  // a region you only want to read about
let count = null;                    // how many soldiers move, from the slider
let chooseNext = null;               // what stays chosen after your move, see goOnWith()

const forgetTaps = () => { from = target = looking = count = null; isMarching = false; };
const isEnemy = (table, region) => !rules.areTogether(table, table.turn, table.owner[region]);
const linksOf = (table, region) => rules.mapOf(table).regions[region].links;

// After a fight you often want to go on with the same soldiers. The move can take a while, because online the dice come from
// the server. So we remember what to choose, and drawTable() does it as soon as you can play again.
function goOnWith(move, choose) {
  chooseNext = choose;
  act(move);
}

// When the last person is out, the computers finish the game quickly
const isOnlyWatching = () => !game.table.score.some((n, player) => n > 0 && isPerson(player));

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
  const { table } = game, { regions, lands, frame: [left, top, right, bottom] } = rules.mapOf(table), isTurn = canAct(), { owner, army, capitals, walls, phase } = table;
  if (chooseNext && (isTurn || !isPersonsTurn())) {
    if (isTurn && phase === 'main') chooseNext(table);
    chooseNext = null;
  }
  if (hint !== null) showHint();
  const board = find('board'), size = `${left} ${top} ${right - left} ${bottom - top}`;
  board.style.setProperty('--wide', right - left);
  board.style.setProperty('--high', bottom - top);
  for (const id of ['land', 'pieces']) if (find(id).getAttribute('viewBox') !== size) find(id).setAttribute('viewBox', size);
  fill('land', mapSvg(table));

  // In a new land only the lands have a name, written in their middle
  const middles = table.map ? lands.map(({ regions: list }) => { const x = list.reduce((sum, i) => sum + regions[i].x, 0) / list.length, y = list.reduce((sum, i) => sum + regions[i].y, 0) / list.length; return list.reduce((a, b) => (Math.hypot(regions[b].x - x, regions[b].y - y) < Math.hypot(regions[a].x - x, regions[a].y - y) ? b : a)); }) : [];
  fill('pieces', regions.map(({ x, y, land }, region) => {
    const isLand = middles.includes(region), name = table.map ? (isLand ? landName(land) : '') : regionName(region);
    return `<g data-badge="${region}" transform="translate(${x.toFixed(1)} ${(y - 5).toFixed(1)})"><g class="standing ${phase === 'advance' && table.fallen.to === region ? 'empty' : ''}">${walls.includes(region) ? WALLS : ''}${capitals?.includes(region) && owner[region] >= 0 ? CROWN : ''}${badgeSvg(owner[region], army[region])}</g><text class="name ${isLand ? 'land-name' : ''}" y="28">${name}</text></g>`;
  }).join(''));

  const at = region => `left:${((regions[region].x - left) / (right - left) * 100).toFixed(2)}%;top:${((regions[region].y - 5 - top) / (bottom - top) * 100).toFixed(2)}%`;
  const open = isTurn ? openRegions(table) : new Map();
  fill('spots', [...open].map(([region, kind]) => `<button class="spot ${kind} ${settings.showMoves || kind !== 'can' ? '' : 'unseen'}" style="${at(region)}" data-region="${region}" aria-label="${asHtml(regionLabel(table, region))}"></button>`).join(''));
  drawDice(table);
  drawPanel(table, isTurn);
}

const regionLabel = ({ owner, army }, region) => t('regionLabel', { region: regionName(region), name: owner[region] < 0 ? t('nobody') : nameOf(owner[region]), n: army[region] });

// The regions with a ring: what you can tap now, and what you have tapped
function openRegions(table) {
  const { phase, turn, owner, army } = table, open = new Map(), own = rules.regionsOf(table, turn);
  if (phase === 'muster') own.forEach(region => open.set(region, 'can'));
  if (phase !== 'main') { if (hint !== null && from !== null) open.set(from, 'chosen'); return open; }
  if (from === null) {
    own.filter(region => army[region] > 1 && (isMarching ? rules.reachOf(table, region).length : linksOf(table, region).some(next => isEnemy(table, next)))).forEach(region => open.set(region, 'can'));
    return open;
  }
  (isMarching ? rules.reachOf(table, from) : linksOf(table, from).filter(next => isEnemy(table, next))).forEach(region => open.set(region, isMarching ? 'can' : 'can enemy'));
  open.set(from, 'chosen');
  if (target !== null) open.set(target, owner[target] === turn ? 'chosen' : 'chosen enemy');
  return open;
}

function drawDice({ dice, last, owner }) {
  const isFight = dice && last?.lost;
  find('dice').hidden = !isFight;
  if (!isFight) return;
  const defender = last.fell ? last.loser : owner[last.two];
  fill('dice', `<span>${dice.attack.map(n => dieSvg(n, last.player)).join('')}</span><span>${dice.defence.map(n => dieSvg(n, defender)).join('')}</span>`);
  find('dice').setAttribute('aria-label', t('dice', { one: dice.attack.join(', '), two: dice.defence.join(', ') }));
}

const button = (attributes, text, name = '') => `<button class="choice-button ${name}" ${attributes}>${text}</button>`;
const slider = (least, most) => `<label class="slider"><input id="count" type="range" min="${least}" max="${most}" value="${count}" aria-label="${t('howManySoldiers')}"><b id="count-text">${count}</b></label>`;

// The buttons below the map
function drawPanel(table, isTurn) {
  const { phase, turn, left, drums, army, fallen } = table;
  let html = '', more = '';
  if (!isTurn) html = '';
  else if (phase === 'muster') {
    const amounts = [...new Set([1, 5, left])].filter(n => n <= left);
    html = amounts.map(n => button(`data-amount="${n}" aria-pressed="${n === amountNow(left)}"`, n === left && n > 1 ? t('allOf', { n }) : n, 'amount')).join('');
    if (drums[turn] >= 3) html += button('data-do="call"', `${DRUM} +${rules.DRUMS[drums[turn]]}`, hint === 'call' ? 'main wanted' : 'main');
  } else if (phase === 'advance') {
    const most = army[fallen.from] - 1;
    count = Math.max(fallen.least, Math.min(most, count ?? most));
    if (fallen.least < most) more = slider(fallen.least, most);
    html = button('data-do="go"', t('moveIn'), 'main');
  } else if (isMarching) {
    if (from !== null && target !== null) {
      count = Math.max(1, Math.min(army[from] - 1, count ?? army[from] - 1));
      if (army[from] > 2) more = slider(1, army[from] - 1);
      html = button('data-do="march"', t('marchAndEnd'), 'main');
    }
    html += button('data-do="back"', t('back'));
  } else if (from !== null && target !== null) html = button('data-do="hit"', t('oneThrow')) + button('data-do="storm"', t('storm'), 'main') + button('data-do="back"', t('back'));
  else html = button('data-do="marching"', t('march'), rules.regionsOf(table, turn).some(region => army[region] > 1 && rules.reachOf(table, region).length) ? '' : 'off') + button('data-do="end"', t('endTurn'), hint === 'end' ? 'main wanted' : 'main');
  // The slider stays the same element while you drag it
  fill('more', more);
  fill('actions', html);
}

let amount = Infinity;                                     // how many soldiers a tap puts down: 1, 5 or all of them
const amountNow = left => (amount === 1 ? 1 : amount === 5 && left > 5 ? 5 : left);

/* ---------- Tapping ---------- */

function tapRegion(region) {
  region = Number(region);
  if (!canAct()) return;
  const { table } = game, { phase, turn, owner, army, left } = table, isOwn = owner[region] === turn;
  if (hint !== null) { forget(); }
  looking = null;
  if (phase === 'muster' && isOwn) return act(`add.${region}.${amountNow(left)}`);
  if (phase === 'main' && isMarching) {
    if (region === from) from = target = null;
    else if (isOwn && from !== null && rules.reachOf(table, from).includes(region)) target = region;
    else if (isOwn && army[region] > 1) { from = region; target = null; }
    else looking = region;
    count = null;
  } else if (phase === 'main') {
    if (region === from) from = target = null;
    else if (isOwn) { target = null; from = army[region] > 1 && linksOf(table, region).some(next => isEnemy(table, next)) ? region : null; if (from === null) looking = region; }
    else {
      // The neighbour you picked, or else the strongest one
      const near = linksOf(table, region).filter(next => owner[next] === turn && army[next] > 1).sort((a, b) => army[b] - army[a]);
      if (!near.length || !isEnemy(table, region)) { from = target = null; looking = region; }
      else { from = near.includes(from) ? from : near[0]; target = region; }
    }
  } else looking = region;
  draw();
}

function tapDo(what) {
  if (!canAct()) return;
  const { table } = game;
  if (what === 'back') { forget(); return draw(); }
  if (what === 'marching') { forget(); isMarching = true; return draw(); }
  if (what === 'hit' || what === 'storm') {
    const one = from, two = target;
    return goOnWith(`${what}.${one}.${two}`, now => { if (now.army[one] > 1 && isEnemy(now, two)) { from = one; target = two; } });
  }
  if (what === 'go') {
    const { to } = table.fallen;
    return goOnWith('go.' + count, now => { if (now.army[to] > 1 && linksOf(now, to).some(next => isEnemy(now, next))) from = to; });
  }
  act(what === 'march' ? `march.${from}.${target}.${count}` : what);
}

// Puts the hint on the map as if you had tapped it yourself
function showHint() {
  const [what, one, two, n] = hint.split('.');
  from = target = looking = null; isMarching = what === 'march';
  if (what === 'add') from = Number(one);
  if (what === 'hit' || what === 'storm' || what === 'march') { from = Number(one); target = Number(two); }
  if (what === 'march') count = Number(n);
  if (what === 'go') count = Number(one);
}

/* ---------- Seeing a move happen ---------- */

async function showMove(move, before, isGone) {
  const { table } = game, { last } = table, { what, player, one, two } = last, isOwn = isPerson(player);
  if (isOnlyWatching()) { if (what === 'end' || what === 'march') { drawTable(); drawPlayers(); await wait(30); } return; }
  drawTable();
  drawPlayers();
  const news = tellEvent(last, before);
  fill('news', asHtml(news));
  find('news').hidden = !news;
  const { regions } = rules.mapOf(table), isStill = prefersStill();
  const pop = region => { if (!isStill) find('pieces').querySelector(`[data-badge="${region}"] .standing`)?.classList.add('new'); };
  if (what === 'add') { pop(one); return wait(isOwn ? 120 : settings.fast ? 150 : 550); }
  if (what === 'go') { pop(last.to); return wait(isOwn ? 100 : settings.fast ? 60 : 250); }
  if (what === 'end') return wait(80);
  if (what === 'call') return wait(settings.fast ? 300 : 900);
  const a = regions[one], b = regions[two];
  find('pieces').insertAdjacentHTML('beforeend', `<path class="arrow ${what} k${player}" d="M${point([a.x, a.y - 5])}L${point([b.x, b.y - 5])}"/>`);
  find('pieces').dataset.shown = '';
  pop(two);
  await wait(settings.fast ? 350 : isOwn ? 700 : 1100);
}

const pauseBefore = () => (isOnlyWatching() ? 0 : settings.fast ? 60 : 250);
// When a single soldier can only go one way
const playsItself = ([move]) => move.startsWith('go.');

/* ---------- Words ---------- */

const markOf = player => 'm' + player;

function playerText(player) {
  const { score, drums } = game.table;
  return { text: `${score[player]}${drums[player] ? ` <small>${DRUM}${drums[player]}</small>` : ''}`, label: t('playerLabel', { n: score[player], drums: drums[player] }) };
}

// What just happened, as a short sentence
function tellEvent({ what, player, one, two, lost, fell, loser, out, n }) {
  const name = nameOf(player);
  if (what === 'call') return t('didCall', { name, n: one });
  if (what === 'add') return t('didAdd', { name, n: two, region: regionName(one) });
  if (what === 'march') return t('didMarch', { name, n, region: regionName(two) });
  if (what === 'hit' || what === 'storm') {
    const text = t(fell ? 'didTake' : 'didFight', { name, region: regionName(two), one: lost[0], two: lost[1] });
    return out ? `${text} ${t('isOut', { name: nameOf(loser) })}` : text;
  }
  return '';
}

function messageNow() {
  const text = tellTurn();
  return game.people > 1 ? t('someoneDoes', { name: nameOf(game.table.turn), what: text }) : text;
}

const percentOf = (a, b) => { const { win } = adviser.fightOf(game.table, a, b); return win > .99 && win < 1 ? 99 : win > 0 && win < .01 ? 1 : Math.round(win * 100); };

function tellTurn() {
  const { table } = game, { phase, left, fallen } = table;
  if (looking !== null) {
    const { regions, lands } = rules.mapOf(table), { land } = regions[looking];
    return `${regionLabel(table, looking)}. ${t('landBonus', { land: landName(land), n: lands[land].bonus })}`;
  }
  if (phase === 'muster') return t('putSoldiers', { n: left });
  if (phase === 'advance') return t('howManyIn', { region: regionName(fallen.to) });
  if (isMarching) return t(from === null ? 'marchFrom' : target === null ? 'marchTo' : 'marchHow', { one: regionName(from ?? 0), two: regionName(target ?? 0) });
  if (from !== null && target !== null) return t('chance', { one: regionName(from), two: regionName(target), n: percentOf(from, target) });
  if (from !== null) return t('pickTarget', { region: regionName(from) });
  return t('attackOrEnd');
}

function describeHint(move) {
  const [what, one, two, n] = move.split('.');
  if (what === 'call') return t('tryCall');
  if (what === 'add') return t('tryAdd', { n: two, region: regionName(one) });
  if (what === 'hit' || what === 'storm') return t('tryAttack', { one: regionName(one), two: regionName(two), n: percentOf(Number(one), Number(two)) });
  if (what === 'go') return t('tryGo', { n: one });
  if (what === 'march') return t('tryMarch', { n, one: regionName(one), two: regionName(two) });
  return t('tryEnd');
}

function describeEnd() {
  const { over, owner } = game.table;
  return t({ alone: 'endAlone', share: 'endShare', time: 'endTime' }[over.reason], { n: rules.goalOf(game.table), all: owner.length, rounds: variantNow().rounds });
}

function endDetails() {
  const { table } = game, players = table.score.map((_, player) => player);
  const row = (title, values) => `<tr><th scope="row">${title}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`;
  return `<table class="results scores"><thead><tr><td></td>${players.map(player => `<th scope="col">${nameHtml(player)}</th>`).join('')}</tr></thead>
    <tbody>${row(t('regions'), table.score)}${row(t('wholeLands'), players.map(player => rules.landsOf(table, player).length))}${row(t('soldiers'), players.map(player => rules.regionsOf(table, player).reduce((sum, region) => sum + table.army[region], 0)))}</tbody></table>`;
}

// The pop-up with the lands: what they bring, and who has how much of them
function openLands() {
  const { table } = game, { lands } = rules.mapOf(table), players = table.score.map((_, player) => player);
  const own = (land, player) => land.regions.filter(region => table.owner[region] === player).length;
  find('lands-table').innerHTML = `<thead><tr><td></td>${players.map(player => `<th scope="col"><i class="mark m${player}"></i><span class="for-readers">${nameHtml(player)}</span></th>`).join('')}<th scope="col">${t('bonus')}</th></tr></thead>
    <tbody>${lands.map((land, i) => `<tr><th scope="row">${landName(i)}<small>${t('regionCount', { n: land.regions.length })}</small></th>${players.map(player => { const n = own(land, player); return `<td class="${n === land.regions.length ? 'whole' : ''}">${n || '–'}</td>`; }).join('')}<td><b>+${land.bonus}</b></td></tr>`).join('')}</tbody>
    <tfoot><tr><th scope="row">${t('newSoldiers')}</th>${players.map(player => `<td>${rules.isIn(table, player) ? rules.incomeOf(table, player) : '–'}</td>`).join('')}<td></td></tr></tfoot>`;
  find('lands-dialog').showModal();
}

function rulesText() {
  const { capitals, walls, partners, random, rounds } = variantNow(), { mode } = game, goal = rules.goalOf(game.table), all = game.table.owner.length;
  return [
    t(mode === 'conquest' ? 'ruleAll' : capitals ? 'ruleCapitals' : mode === 'short' ? 'ruleShort' : 'ruleGoal', { n: goal, all, rounds }),
    ...(partners ? [t('rulePartners')] : []), ...(walls || capitals ? [t('ruleWalls')] : []), ...(random ? [t('ruleNew')] : []),
    t('ruleMuster', { n: rules.LEAST }), t('ruleLands'), t('ruleAttack'), t('ruleAdvance'),
    `${t('ruleDrums', { n: rules.MOST_DRUMS })} ${[3, 4, 5].map(n => `${n} ${DRUM} = ${rules.DRUMS[n]}`).join(', ')}.`,
    t('ruleMarch'), ...(game.players === 2 ? [t('ruleNobody')] : []), ...(rounds < 40 || mode === 'conquest' ? [] : [t('ruleTime', { n: rounds })]), t('ruleTip')
  ];
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ rounds: game.table.round, regions: game.table.score[me()] });

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends'), won = wonOf(alone).map(({ rounds }) => rounds ?? 0).filter(Boolean);
  return [[t('statFastest'), won.length ? t('statRounds', { n: Math.min(...won) }) : '–'], [t('statRegions'), Math.max(0, ...alone.map(({ regions }) => regions ?? 0))]];
}

/* ---------- Start ---------- */

connectList('spots', 'region', tapRegion);
find('land').addEventListener('click', event => { const { region } = event.target.dataset; if (region !== undefined) tapRegion(region); });
connectList('actions', 'do', tapDo);
connectList('actions', 'amount', n => { amount = Number(n) === game.table.left && Number(n) !== 1 ? Infinity : Number(n); draw(); });
find('more').addEventListener('input', event => { count = Number(event.target.value); find('count-text').textContent = count; });
find('lands-button').addEventListener('click', openLands);

startScreen();
