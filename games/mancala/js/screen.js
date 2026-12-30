/*
  Mancala, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the board: drawing it, tapping it, and what is said about it.
  Everything around the board is in board-match-screen.js. The top of that file says what these functions are for.
*/

/* ---------- Building the board ---------- */

let pits = [];           // one button per pit, in the order of rules.js
let builtFor = '';       // the variant and the player at the bottom that the board was made for

const sideNow = () => rules.VARIANTS[game.mode].side;

// You sit at the bottom, also when you are player 1 online. Your store is on the right.
const storeOf = player => find(player === me() ? 'store0' : 'store1');

function buildBoard() {
  const wanted = game.mode + me();
  if (builtFor === wanted) return;
  builtFor = wanted;
  const side = sideNow();
  pits = Array.from({ length: side * 2 }, (_, pit) => {
    const button = document.createElement('button'), isTop = (pit < side ? 0 : 1) !== me();
    button.className = `pit of${isTop ? 1 : 0}`;
    button.innerHTML = '<span class="seeds"></span><b></b>';
    // At the top the pits go from right to left
    button.style.gridArea = isTop ? `1 / ${side - pit % side + 1}` : `2 / ${pit % side + 2}`;
    return button;
  });
  find('board').style.setProperty('--side', side);
  find('board').replaceChildren(find('store1'), ...pits, find('store0'));
}

// The same place for the same seed every time, in a spiral from the middle, so that only new seeds move.
// Returns the seeds as HTML. The places are percentages of the pit.
function drawSeeds(count) {
  const room = Math.max(count, 9);
  return Array.from({ length: count }, (_, i) => {
    const far = Math.sqrt((i + .4) / room) * 34, turn = i * 2.4;
    return `<i class="seed c${i % 4}" style="left:${(50 + far * Math.cos(turn)).toFixed(1)}%;top:${(50 + far * Math.sin(turn)).toFixed(1)}%"></i>`;
  }).join('');
}

// Fills one pit or store. It only touches the page when the number changed.
function fill(element, count) {
  if (element.dataset.count === String(count)) return;
  element.dataset.count = count;
  element.querySelector('.seeds').innerHTML = drawSeeds(count);
  element.querySelector('b').textContent = count;
}

/* ---------- Drawing ---------- */

function drawTable() {
  buildBoard();
  const { table } = game, moves = canAct() ? allowedMoves() : [], side = sideNow();
  pits.forEach((button, pit) => {
    const canTap = moves.includes(String(pit));
    fill(button, table.pits[pit]);
    button.disabled = !canTap;
    button.classList.toggle('movable', canTap && settings.showMoves);
    button.classList.toggle('last', pit === table.last);
    button.classList.toggle('hinted', String(pit) === hint);
    button.classList.remove('busy', 'taken');
    const player = pit < side ? 0 : 1;
    button.setAttribute('aria-label', t('pitLabel', { name: nameOf(player), pit: pit % side + 1, seeds: t('seeds', { n: table.pits[pit] }) }));
  });
  for (const player of [0, 1]) {
    fill(storeOf(player), table.store[player]);
    storeOf(player).setAttribute('aria-label', t('storeLabel', { name: nameOf(player), seeds: t('seeds', { n: table.store[player] }) }));
  }
}

// Shows how the seeds are sown, one by one
async function showMove(move, before, isGone) {
  if (prefersStill()) return;
  const steps = rules.stepsOf(before, move), shown = { pits: [...before.pits], store: [...before.store] };
  // A long move goes a little faster
  const time = Math.max(55, Math.min(settings.fast ? 110 : 190, 2600 / steps.length));
  for (const { type, pit, pits: taken, store } of steps) {
    if (type === 'lift') {
      shown.pits[pit] = 0;
      for (const button of pits) button.classList.remove('last', 'hinted', 'movable');
      pits[pit].classList.add('last');
    } else if (type === 'drop') {
      if (store === undefined) shown.pits[pit]++; else shown.store[store]++;
    } else {
      for (const each of taken) pits[each].classList.add('taken');
      await wait(time * 3);
      if (isGone()) return;
      for (const each of taken) { shown.store[before.turn] += shown.pits[each]; shown.pits[each] = 0; }
    }
    const target = type === 'take' ? storeOf(before.turn) : store === undefined ? pits[pit] : storeOf(store);
    pits.forEach((button, i) => fill(button, shown.pits[i]));
    for (const player of [0, 1]) fill(storeOf(player), shown.store[player]);
    if (type !== 'lift') target.animate([{ scale: 1.1 }, { scale: 1 }], { duration: 180 });
    await wait(type === 'lift' ? time * 1.6 : time);
    if (isGone()) return;
  }
  // The seeds that are left at the end go to the stores: first look at how it was
  if (game.table.over && shown.pits.some(Boolean)) await wait(700);
}

/* ---------- Words ---------- */

function messageNow() {
  const { again, turn, pits: seeds } = game.table, side = sideNow();
  let text = t(again ? 'againText' : 'tapPit');
  if (game.mode === 'oware' && !rules.sideSum({ pits: seeds }, side, 1 - turn)) text = t('mustFeed');
  return game.people > 1 ? t('someoneDoes', { name: nameOf(turn), what: text }) : text;
}

const describeHint = () => t('tryPit');

function describeEnd() {
  const { store, over } = game.table, one = me(), two = 1 - one;
  const text = t('endScore', { one: nameOf(one), a: store[one], two: nameOf(two), b: store[two] });
  return [over.reason === 'repeated' ? t('endRepeated') : '', text, game.mode === 'fewest' ? t('endFewest') : ''].filter(Boolean).join(' ');
}

function rulesText() {
  const { seeds, oware, goesOn, shuffled, aim, side } = rules.VARIANTS[game.mode];
  if (oware) return [t('ruleSow'), t('ruleOwareSkip'), t('ruleOwareTake'), t('ruleOwareFeed'), t('ruleOwareEnd')];
  return [
    t(shuffled ? 'ruleSurprise' : 'ruleStart', { seeds, side }), t('ruleSow'), t('ruleStore'), t('ruleAgain'),
    t(goesOn ? 'ruleGoOn' : 'ruleTake'), t(aim < 0 ? 'ruleEndFewest' : 'ruleEnd'), ...(aim < 0 ? [] : [t('ruleTip')])
  ];
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ seeds: game.table.store[me()], best: game.table.best[me()] });

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends'), most = name => (alone.length ? Math.max(...alone.map(played => played[name])) : '-');
  return [[t('statSeeds'), sumOf(alone, 'seeds')], [t('statBestMove'), most('best')]];
}

/* ---------- Start ---------- */

find('board').addEventListener('click', event => {
  const pit = pits.indexOf(event.target.closest('button'));
  if (pit >= 0) act(String(pit));
});

startScreen();
