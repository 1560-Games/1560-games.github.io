/*
  Masks and Gables, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the streets, the masks and your cards, and what is said about them.
  Everything around it is in board-match-screen.js. The top of that file says what these functions are for.
  The drawings are in draw.js.

  Choosing always works the same way: you tap something, the line in the middle tells what it does, and the button next to
  that line does it. Only taking coins or cards, collecting coins and ending your turn happen with one tap.
*/

const { HOUSES } = rules;
const variantNow = () => rules.VARIANTS[game.mode];
const nameOfMask = mask => rules.maskName(game.mode, mask);
const coinsText = n => t('coins', { n });
const nameHtml = player => asHtml(nameOf(player));

/* ---------- What you have tapped ---------- */

let picked = null;           // the move that the button will do, such as 'build.12'
let asked = null;            // something you only want to read about: { house } or { mask }
let choosing = null;         // 'arrest', 'rob', 'cards' or 'raze' while you pick somebody for the power of your mask

const forgetTaps = () => { picked = asked = choosing = null; };
const movesNow = () => (canAct() ? allowedMoves() : []);
const movesOf = (moves, what) => moves.filter(move => move.startsWith(what + '.'));

function tapMove(move) {
  if (!canAct()) return;
  hint = null;
  asked = null;
  picked = picked === move ? null : move;
  draw();
}

function ask(about) {
  if (!canAct()) return;
  hint = null;
  picked = null;
  asked = about;
  draw();
}

function openChoice(name) {
  if (!canAct()) return;
  forget();
  choosing = name;
  draw();
}

function doPicked() {
  if (picked && canAct()) act(picked);
}

/* ---------- Drawing ---------- */

const partnerOf = player => (player + 2) % 4;       // in the variant with partners, who sit across from each other
const viewerNow = () => Math.max(viewer, 0);
// With the phone going round, nobody may see anything until the next player has it
const isMine = player => !covered && player === viewerNow() && isPerson(player);

// Only replaces the HTML when it is different, so that nothing flickers and the scrolling stays where it is
function fill(id, html) {
  const element = find(id);
  if (element.dataset.shown === html) return false;
  const focus = element.contains(document.activeElement) ? document.activeElement.dataset : null;
  element.innerHTML = element.dataset.shown = html;
  if (focus) for (const name of Object.keys(focus)) [...element.querySelectorAll('button')].find(button => button.dataset[name] === focus[name])?.focus();
  return true;
}

function drawTable() {
  const { table } = game, moves = movesNow();
  if (hint !== null) { picked = hint; asked = null; choosing = choiceFor(hint); }
  drawStrip(table);
  drawStreets(table, moves);
  drawPanel(table, moves);
  drawHand(table, moves);
  find('do-button').hidden = !picked || !moves.length;
  if (picked) find('do-button').textContent = labelOf(picked);
}

const choiceFor = move => ({ arrest: 'arrest', rob: 'rob', swap: 'cards', fresh: 'cards', spy: 'cards', raze: 'raze' })[rules.parse(move).what] ?? null;

// The eight masks in a row while they are called
function drawStrip({ phase, called, now, out, arrested, robbed, over }) {
  find('strip').hidden = phase === 'pick';
  if (phase === 'pick') return;
  fill('strip', [1, 2, 3, 4, 5, 6, 7, 8].map(mask => {
    const isAway = out.includes(mask), player = called[mask] ?? -1, isNow = mask === now && !over, state = isAway ? 'maskAway' : mask === arrested ? 'maskArrested' : mask === robbed ? 'maskRobbed' : '';
    const label = [`${mask}, ${t(nameOfMask(mask))}`, player >= 0 ? nameHtml(player) : '', state && t(state)].filter(Boolean).join(', ');
    return `<li><button data-about="${mask}" class="${isNow ? 'now' : ''} ${isAway || (mask < now && player < 0) ? 'gone' : ''}" aria-label="${label}">${maskSvg(nameOfMask(mask))}<b>${mask}</b>
      ${mask === arrested ? '<i class="sign">✕</i>' : mask === robbed ? `<i class="sign">${COIN}</i>` : ''}</button></li>`;
  }).join(''));
}

// One street per player. Yours is the lowest, near your cards
function drawStreets(table, moves) {
  const { players, streets, coins, hands, masks, called, score, turn, phase, crown, over, act } = table, me = viewerNow(), { houses, partners } = variantNow();
  const razable = choosing === 'raze' ? movesOf(moves, 'raze') : [];
  const order = Array.from({ length: players }, (_, i) => (me + 1 + i) % players);
  const changed = fill('streets', order.map(player => {
    // Masks of others show their face when they are called, and at the end
    const worn = masks[player].map(mask => {
      const isShown = Boolean(over) || called[mask] === player, isKnown = isShown || isMine(player);
      return isKnown ? `<span class="${isShown ? '' : 'secret'}">${maskSvg(nameOfMask(mask))}</span>` : `<span>${HIDDEN_MASK}</span>`;
    }).join('');
    const isOn = !over && player === turn, label = t('playerState', { name: nameHtml(player), coins: coins[player], cards: hands[player].length, houses: streets[player].length, goal: houses, points: score[player] });
    const lots = Array.from({ length: Math.max(houses, streets[player].length) }, (_, i) => {
      const house = streets[player][i];
      if (house === undefined) return '<i class="lot"></i>';
      const move = `raze.${player}.${house}`, isOpen = razable.includes(move);
      return `<button ${isOpen ? `data-move="${move}" aria-pressed="${picked === move}"` : `data-house="${house}"`} class="${isOpen ? 'open' : ''}" aria-label="${t(HOUSES[house].name)}, ${HOUSES[house].cost}">${houseSvg(house)}</button>`;
    }).join('');
    return `<li class="street ${isOn ? 'on' : ''} ${player === me ? 'mine' : ''}" data-player="${player}" ${isOn ? 'aria-current="true"' : ''}>
      <div class="who" role="group" aria-label="${label}"><b>${nameHtml(player)}${partners ? `<small> + ${nameHtml(partnerOf(player))}</small>` : ''}</b><span class="worn">${worn}</span>${phase === 'pick' && crown === player ? `<span class="first">1</span>` : ''}
        <span class="has">${COIN}${coins[player]}</span><span class="has">${CARD}${hands[player].length + (isOn && act?.drawn ? act.drawn.length : 0)}</span><span class="points">${score[player]}</span></div>
      <div class="lots">${lots}</div></li>`;
  }).join(''));
  // On a small phone not everything fits: show whoever is playing
  const stage = find('stage');
  if (changed && stage.scrollHeight > stage.clientHeight + 4) {
    const row = find('streets').querySelector(choosing === 'raze' ? '.street:has(.open)' : '.on');
    if (row) stage.scrollTop = Math.max(0, row.offsetTop + row.offsetHeight / 2 - stage.clientHeight / 2);
  }
}

const maskButton = (mask, move) => `<button class="mask-choice" data-move="${move}" aria-pressed="${picked === move}">${maskSvg(nameOfMask(mask))}<i>${mask}</i><span>${t(nameOfMask(mask))}</span></button>`;
const plainButton = (attributes, html, name = '') => `<button class="choice-button ${name}" ${attributes}>${html}</button>`;

// What you can do now
function drawPanel(table, moves) {
  const { phase, act, turn, now, hands } = table, panel = find('panel');
  let html = '', kind = 'buttons';
  if (!moves.length) {
    // Others are playing. While they pick, you see which masks lie open
    if (phase === 'pick' && table.out.length && !covered) { kind = 'masks'; html = table.out.map(mask => `<button class="mask-choice gone" data-about="${mask}">${maskSvg(nameOfMask(mask))}<i>${mask}</i><span>${t('maskAway')}</span></button>`).join(''); }
  } else if (phase === 'pick') {
    kind = 'masks';
    const { drop } = table.steps[0];
    html = [1, 2, 3, 4, 5, 6, 7, 8].map(mask => {
      if (table.free.includes(mask)) return maskButton(mask, `${drop ? 'drop' : 'take'}.${mask}`);
      return table.out.includes(mask) || !isMine(turn) ? `<button class="mask-choice gone" data-about="${mask}">${maskSvg(nameOfMask(mask))}<i>${mask}</i><span>${t(nameOfMask(mask))}</span></button>` :
        `<button class="mask-choice gone" data-about="${mask}">${HIDDEN_MASK}<i>${mask}</i><span>${t(nameOfMask(mask))}</span></button>`;
    }).join('');
  } else if (act.drawn) {
    kind = 'cards';
    html = [...new Set(act.drawn)].map(house => cardHtml(house, `data-move="keep.${house}" aria-pressed="${picked === `keep.${house}`}"`)).join('');
  } else if (choosing === 'arrest' || choosing === 'rob') {
    kind = 'masks';
    html = movesOf(moves, choosing).map(move => maskButton(rules.parse(move).one, move)).join('') + plainButton('data-do="back"', t('back'));
  } else if (choosing === 'cards') {
    const isSpy = nameOfMask(now) === 'spy';
    html = movesOf(moves, isSpy ? 'spy' : 'swap').map(move => {
      const { one } = rules.parse(move);
      return plainButton(`data-move="${move}" aria-pressed="${picked === move}"`, t(isSpy ? 'spyFrom' : 'swapWith', { name: nameHtml(one), n: `${CARD}${hands[one].length}` }));
    }).join('') + (moves.includes('fresh') ? plainButton(`data-move="fresh" aria-pressed="${picked === 'fresh'}"`, t('freshButton')) : '') + plainButton('data-do="back"', t('back'));
  } else if (choosing === 'raze') html = plainButton('data-do="back"', t('back'));
  else {
    const has = name => rules.has(table, turn, name), powers = { arrest: 'arrestButton', rob: 'robButton', swap: 'swapButton', spy: 'spyButton', raze: 'razeButton' };
    if (moves.includes('coins')) html += plainButton('data-do="coins"', `${COIN} ${t('coinsButton', { n: has('mint') ? 3 : 2 })}`, 'main');
    if (moves.includes('cards')) html += plainButton('data-do="cards"', `${CARD} ${t('cardsButton', { n: Math.min(has('printer') ? 3 : 2, table.pile.length) })}`, 'main');
    if (moves.includes('income')) html += plainButton('data-do="income"', `${COIN} ${t('incomeButton', { n: rules.incomeOf(table, turn, now) })}`);
    for (const [what, text] of Object.entries(powers)) if (movesOf(moves, what).length) html += plainButton(`data-choose="${choiceFor(what)}"`, `${maskSvg(nameOfMask(now))} ${t(text)}`);
    if (moves.includes('beg')) html += plainButton('data-do="beg"', `${maskSvg('beggar')} ${t('begButton')}`);
    if (moves.includes('end')) html += plainButton('data-do="end"', t('endButton'), movesOf(moves, 'build').length ? '' : 'main');
  }
  panel.className = 'panel ' + kind;
  panel.hidden = Boolean(table.over);
  fill('panel', html);
}

function cardHtml(house, attributes, name = '') {
  const { name: key, colour, cost } = HOUSES[house];
  return `<button class="card ${colour} ${name}" ${attributes} aria-label="${t('houseAbout', { name: t(key), colour: t(colour), cost })}">${houseSvg(house)}<span>${t(key)}</span></button>`;
}

function drawHand(table, moves) {
  const { hands, streets, over } = table, hand = [...hands[viewerNow()]].sort((a, b) => a - b), me = viewerNow();
  find('hand').hidden = Boolean(over);
  fill('hand', covered ? hand.map(() => '<div class="card back"></div>').join('') : hand.map((house, i) => {
    const move = `build.${house}`, isTwin = hand.indexOf(house) !== i;
    if (moves.includes(move) && !isTwin && !choosing) return cardHtml(house, `data-move="${move}" aria-pressed="${picked === move}"`, settings.showMoves ? 'ready' : '');
    return cardHtml(house, `data-house="${house}" aria-pressed="${asked?.house === house && !isTwin}"`, streets[me].includes(house) || isTwin ? 'useless' : '');
  }).join(''));
}

/* ---------- Seeing a move happen ---------- */

async function showMove(move, before, isGone) {
  drawTable();
  const { last, phase, round, crown } = game.table, isOwn = isPerson(before.turn), factor = settings.fast ? .4 : 1, pauseFor = time => wait(time * factor);
  if (move.startsWith('take') || move.startsWith('drop')) {
    // Only your own choice is worth a look, and the first mask that is called
    if (!isOwn) await pauseFor(260);
    if (phase !== 'act' || isGone()) return;
  } else if (move !== 'end') {
    const text = tellEvent(last);
    if (text) {
      say(t('someoneDoes', { name: nameOf(last.player), what: text }));
      flash(last);
      await pauseFor(isOwn ? 450 : ['coins', 'keep', 'income'].includes(last.what) ? 900 : 1500);
    }
    return;
  } else if (last.n && !isOwn) {
    say(t('someoneDoes', { name: nameOf(last.player), what: tellEvent({ what: 'income', n: last.n }) }));
    await pauseFor(700);
    if (isGone()) return;
  }
  // The next mask is called, or a new round begins
  if (last.next) {
    say(t('nowPlays', { n: last.next, mask: t(nameOfMask(last.next)), name: nameOf(game.table.turn) }));
    await pauseFor(isPerson(game.table.turn) ? 700 : 1000);
    if (isGone() || !last.robbed) return;
    say(t('someoneDoes', { name: nameOf(last.robbed.thief), what: tellEvent({ what: 'loot', victim: last.robbed.player, n: last.robbed.n }) }));
    await pauseFor(1600);
    return;
  }
  if (last.caught) {
    say(t('someoneDoes', { name: nameOf(last.caught.player), what: tellEvent({ what: 'caught', ...last.caught }) }));
    await pauseFor(1800);
    if (isGone()) return;
  }
  if (!game.table.over && round !== before.round) {
    say(t('newRound', { name: nameOf(crown) }));
    await pauseFor(1300);
  }
}

// Lets a new house pop up, and a street shake where one is broken down
function flash({ what, player, victim, house }) {
  if (prefersStill()) return;
  const street = find('streets').querySelector(`[data-player="${what === 'raze' ? victim : player}"]`);
  if (what === 'build') [...street.querySelectorAll('.lots button')].at(-1)?.classList.add('new');
  if (what === 'raze') street.classList.add('shaken');
}

const pauseBefore = () => (settings.fast ? 60 : 200);
// When there is nothing left to do, your turn ends by itself
const playsItself = ([move]) => move === 'end';

/* ---------- Words ---------- */

// An event from `told` or `last` in rules.js as a short text, without the name of the player
function tellEvent({ what, n, mask, house, victim, bonus, bonusCards }) {
  const more = [bonus && t('didBonus', { coins: coinsText(bonus) }), bonusCards && t('didBonusCards', { n: bonusCards })].filter(Boolean).map(text => ', ' + text).join('');
  const values = { n, coins: n === undefined ? '' : coinsText(n), mask: mask ? t(nameOfMask(mask)) : '', house: house === undefined ? '' : t(HOUSES[house].name), victim: victim === undefined ? '' : game.people === 1 && victim === me() ? t('toYou') : nameOf(victim) };
  const key = 'did' + what[0].toUpperCase() + what.slice(1);
  return TEXTS[key] ? t(key, values) + more : '';
}

function maskInfo(mask) {
  const name = nameOfMask(mask);
  return `${t(name)}. ${t(variantNow().friendly && TEXTS[name + 'Kind'] ? name + 'Kind' : name + 'Info')}`;
}

function houseInfo(house) {
  const { name, colour, cost } = HOUSES[house], text = t('houseAbout', { name: t(name), colour: t(colour), cost });
  return colour === 'wonder' ? `${text} ${t(name + 'Info')}` : text;
}

// The text on the button that does the move
function labelOf(move) {
  const { what, one, two } = rules.parse(move), { table } = game;
  if (what === 'build') return t('buildFor', { n: rules.costFor(table, table.turn, one) });
  if (what === 'raze') return t('razeFor', { n: rules.razeCost(table, one, two) });
  return t({ take: 'takeIt', drop: 'dropIt', keep: 'keepIt', arrest: 'arrestButton', rob: 'robButton', swap: 'swapButton', fresh: 'freshButton', spy: 'spyButton', beg: 'begButton', coins: 'doIt', cards: 'doIt', income: 'doIt', end: 'endButton' }[what]);
}

function describeMove(move) {
  const { what, one, two } = rules.parse(move);
  if (what === 'take' || what === 'drop' || what === 'arrest' || what === 'rob') return maskInfo(one);
  if (what === 'build' || what === 'keep') return houseInfo(one);
  if (what === 'raze') return houseInfo(two);
  if (what === 'swap' || what === 'spy') return `${t(what + 'Button')}: ${nameOf(one)}`;
  return labelOf(move);
}

function messageNow() {
  const text = tellTurn();
  return game.people > 1 && !picked && !asked ? t('someoneDoes', { name: nameOf(game.table.turn), what: text }) : text;
}

function tellTurn() {
  const { table } = game, { phase, act, now, steps, turn, coins, streets } = table, moves = movesNow();
  if (picked) return describeMove(picked);
  if (asked?.mask) return maskInfo(asked.mask);
  if (asked) {
    const { house } = asked;
    if (phase !== 'act' || !table.hands[turn].includes(house)) return houseInfo(house);
    const why = streets[turn].includes(house) ? 'haveAlready' : !act.taken ? 'takeFirst' : act.built >= act.limit ? 'builtEnough' : coins[turn] < rules.costFor(table, turn, house) ? 'tooExpensive' : null;
    return houseInfo(house) + (why ? ' ' + t(why) : '');
  }
  if (phase === 'pick') return t(steps[0].drop ? 'dropMask' : table.masks[turn].length ? 'pickSecond' : 'pickMask');
  if (act.drawn) return t('keepOne');
  if (choosing) return t({ arrest: 'whoArrest', rob: 'whoRob', cards: 'whoCards', raze: 'tapHouse' }[choosing]);
  if (!act.taken) return t('startTurn', { mask: t(nameOfMask(now)) });
  return t(movesOf(moves, 'build').length ? 'buildOrEnd' : 'nothingToBuild');
}

function describeHint(move) {
  const { what, one, two } = rules.parse(move), { table } = game;
  // The button next to it says what it does, so the name of the mask or the house is enough
  if (['take', 'drop', 'arrest', 'rob'].includes(what)) return t('tryIt', { what: t(nameOfMask(one)) });
  if (['build', 'keep', 'raze'].includes(what)) return t('tryIt', { what: t(HOUSES[what === 'raze' ? two : one].name) });
  const button = { coins: ['coinsButton', { n: rules.has(table, table.turn, 'mint') ? 3 : 2 }], cards: ['cardsButton', { n: rules.has(table, table.turn, 'printer') ? 3 : 2 }], income: ['incomeButton', { n: rules.incomeOf(table, table.turn, table.now) }] }[what];
  return t('tryIt', { what: button ? t(...button) : describeMove(move) });
}

const describeEnd = () => t('endInfo');

function endDetails() {
  const { table } = game, players = table.score.map((_, player) => player), points = players.map(player => rules.pointsOf(table, player));
  const row = (title, values) => `<tr><th scope="row">${title}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`;
  return `<table class="results scores"><thead><tr><td></td>${players.map(player => `<th scope="col">${nameHtml(player)}</th>`).join('')}</tr></thead>
    <tbody>${[['endHouses', 'houses'], ['endColours', 'colours'], ['endFinished', 'finished'], ['endWonders', 'wonders']].map(([key, name]) => row(t(key), points.map(one => one[name]))).join('')}</tbody>
    <tfoot>${row(t('total'), table.score)}${variantNow().partners ? row(t('endTogether'), players.map(player => table.score[player] + table.score[partnerOf(player)])) : ''}</tfoot></table>`;
}

function rulesText() {
  const { houses, partners, friendly } = variantNow(), { players } = game;
  const masks = [1, 2, 3, 4, 5, 6, 7, 8].map(mask => `<span class="rule-mask">${maskSvg(nameOfMask(mask))}<span><b>${mask}. ${t(nameOfMask(mask))}</b> ${maskInfo(mask).slice(t(nameOfMask(mask)).length + 2)}</span></span>`).join('');
  const wonders = HOUSES.map((house, i) => ({ ...house, i })).filter(({ colour }) => colour === 'wonder').map(({ name, cost, i }) => `<span class="rule-mask">${houseSvg(i)}<span><b>${t(name)} (${cost})</b> ${t(name + 'Info')}</span></span>`).join('');
  return [
    t('ruleGoal', { n: houses }), ...(partners ? [t('rulePartners')] : []), `${t('rulePick')} ${t({ 2: 'ruleTwo', 3: 'ruleThree', 4: 'ruleFour' }[players])}`, t('ruleCall'), t('ruleTurn'),
    `<b>${t('ruleMasks')}</b>${masks}`, ...(friendly ? [] : [t('ruleSafe')]), t('rulePoints'), `<b>${t('ruleWonders')}</b>${wonders}`, t('ruleTip')
  ];
}

// The pop-up with everything that happened in this round and the one before
function openStory() {
  const { told, before, phase, players } = game.table, order = Array.from({ length: players }, (_, player) => player);
  const list = (title, events) => {
    const rows = order.filter(player => events[player].length).map(player => `<p><b>${nameHtml(player)}</b>: ${events[player].map(event => asHtml(tellEvent({ ...event, bonus: 0, bonusCards: 0 }))).filter(Boolean).join(', ')}.</p>`).join('');
    return rows ? `<h3>${t(title)}</h3>${rows}` : '';
  };
  find('story-list').innerHTML = (phase === 'act' ? list('thisRound', told) : '') + (before ? list('lastRound', before) : '') || `<p>${t('nothingYet')}</p>`;
  find('story-dialog').showModal();
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ points: game.table.score[me()], first: game.table.first === me() ? 1 : 0 });

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends');
  return [[t('statMost'), Math.max(0, ...alone.map(({ points }) => points ?? 0))], [t('statFirst'), sumOf(alone, 'first')]];
}

/* ---------- Start ---------- */

for (const id of ['panel', 'hand', 'streets']) {
  connectList(id, 'move', tapMove);
  connectList(id, 'house', house => ask({ house: Number(house) }));
}
for (const id of ['panel', 'strip']) connectList(id, 'about', mask => ask({ mask: Number(mask) }));
connectList('panel', 'choose', openChoice);
connectList('panel', 'do', move => {
  if (move !== 'back') return act(move);
  forget();
  draw();
});
find('do-button').addEventListener('click', doPicked);
find('story-button').addEventListener('click', openStory);

startScreen();
