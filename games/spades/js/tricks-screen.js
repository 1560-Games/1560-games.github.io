/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tricks-screen.js: everything you see and touch in a trick-taking game.
  The pattern is always the same: a tap calls a function in tricks-game.js, then draw() brings the whole
  screen up to date. So there is one place that decides how the screen looks.
  This file is the same in every trick-taking game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". The cards and the players around the table are drawn by card-table.js.

  What a game must have in its js/words.js, as WORDS:
    status(table)            the line above the table, on the left: your bid, the trumps, and so on (HTML)
    seatText(table, seat)    a short text at a player
    ask(table)               what you have to do now, for a phase other than 'play'
    panel(table, picked)     the buttons in the middle as HTML, or ''. data-action="..." does that action
    said(before, action, name)   what another player did, for the line below the table, or ''
    whyNot(table, card)      why you may not play this card, or '' when it is because of following suit
    describe(table)          how the deal went, as a list of lines
    help(variant)            the rules, as a list of texts
  and only if needed:
    pickCount(table)         how many cards you choose together, in Hearts when passing
    received(table)          the cards somebody passed to you
    hidden(table)            true when you may not see your own cards yet
    isDecided(table)         true when the rest of the deal does not matter any more
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home', 'online' or the name of a mode, see MODES in tricks-game.js
let note = '';           // what the line below the table says, if it is not about whose turn it is
let news = '';           // what somebody just did, such as a bid. It stands before that
let picked = '';         // the cards you chose to pass
let hint = null;         // the action that the hint shows
let busy = false;        // true while a computer player or the hint is thinking
let resting = null;      // the finished trick that is still on the table: { cards, leader, winner, leaving }
let run = 0;             // goes up when something else starts, so that everything that still waits can stop

const layer = find('layer'), isMyTurn = () => Boolean(game) && !game.closed && !resting && table.turn === 0 && (!game.online || mayActOnline());
const nameOf = seat => (game.online ? nameOnline(seat) : playerName(seat));
// For a name that goes into HTML: a player can type any character
const asHtml = text => text.replace(/[&<>"]/g, sign => `&#${sign.charCodeAt()};`);
const wait = time => new Promise(resolve => setTimeout(resolve, time));
const suitSign = suit => `<svg class="${suit % 2 ? 'red' : ''}" role="img" aria-label="${t('suit' + suit)}"><use href="#suit-${suit}"/></svg>`;

// On which side of the table a seat is. You are at the bottom.
const sideOfSeat = seat => (seat === 0 ? 'bottom' : sidesFor(GAME.seats(game.mode) - 1)[seat - 1]);

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  const { online: saved = null } = game;
  find('mode-title').textContent = (saved && titleOf(saved)) || t(game.mode === 'classic' ? 'gameName' : game.mode);
  find('new-button').hidden = Boolean(saved) && !game.finished;              // first finish this one, or give up
  find('undo-button').hidden = find('hint-button').hidden = Boolean(saved);  // no secret help against friends
  if (hasOnline) {
    onlineScreen.drawButtons();
    onlineGroupScreen.draw(saved);
    if (saved && !saved.group.isStarted) return drawMessage();               // the waiting room takes the place of the table
  }
  find('mine-text').innerHTML = WORDS.status(table);
  find('score-text-line').textContent = scoreLine();
  layer.classList.toggle('four-colours', settings.fourColours);
  drawPanel();
  drawPlayers();
  drawCards();
  drawMessage();

  find('undo-button').disabled = undoPoint() === -1;
  find('hint-button').disabled = !isMyTurn() || busy || Boolean(WORDS.hidden?.(table));
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
  // After looking at the table you go on with the same button that also plays the rest of a decided deal
  const isOver = game.isEmpty || (game.closed && !resting && !RULES.isVoid?.(table));
  find('finish-button').hidden = !isOver && (Boolean(saved) || !isMyTurn() || table.phase !== 'play' || !WORDS.isDecided?.(table));
  find('finish-button').textContent = t(isOver ? 'score' : 'finishRound');
}

// "We 120, They 85" with partners. With everybody for themselves the scores stand at the players, and here is yours.
function scoreLine() {
  const scores = scoresOf(game);
  if (GAME.sides(game.mode) === 2) return `${t('us')} ${scores[0]} · ${t('them')} ${scores[1]}`;
  return t('points', { n: scores[0] });
}

const sideNames = () => (GAME.sides(game.mode) === 2 ? [t('us'), t('them')] : Array.from({ length: GAME.sides(game.mode) }, (_, seat) => nameOf(seat)));

function drawPanel() {
  // The buttons are gone while the others choose, but the place stays, so that the table does not jump
  const html = table.phase === 'play' || table.phase === 'done' ? '' : WORDS.panel(table, picked, isMyTurn() && !busy);
  const panel = find('panel');
  if (panel.shownHtml !== html) panel.innerHTML = panel.shownHtml = html;
  panel.hidden = !html;
  find('stage').classList.toggle('asking', table.phase !== 'play' && table.phase !== 'done');
  for (const button of panel.querySelectorAll('[data-action]')) button.classList.toggle('hinted', button.dataset.action === hint);
}

function drawPlayers() {
  const alone = GAME.sides(game.mode) === GAME.seats(game.mode), scores = scoresOf(game), partner = partnerOf(game.mode, 0);
  const seats = Array.from({ length: GAME.seats(game.mode) - 1 }, (_, i) => i + 1);
  drawSeats(find('seats'), seats.map(seat => ({
    name: (game.online && isHere(seat) ? `<i class="here" role="img" aria-label="${t('onlineNow')}" title="${t('onlineNow')}"></i>` : '') + asHtml(nameOf(seat)), side: sideOfSeat(seat), dealer: game.dealer === seat, turn: !game.closed && !game.finished && !resting && table.turn === seat,
    score: alone ? scores[seat] : undefined,
    text: [seat === partner ? t('partner') : '', WORDS.seatText(table, seat), game.online ? seatNote(seat) : ''].filter(Boolean).join(', ')
  })));
  seats.forEach((seat, i) => find('seats').children[i].classList.toggle('away', table.out === seat));
}

/* Where everything lies on the table, in pixels. Your hand is at the bottom, and the trick is in what is left
   between the hand and the player across. */
let area = null;

function measure() {
  const width = layer.clientWidth, height = layer.clientHeight, full = game.dealt.hands[0].length;
  const max = Math.max(44, Math.min(92, height * .15 + 4));
  // Room for the full hand, also when you have fewer cards left, so that the trick stays in its place
  const handHeight = handPlaces({ count: full, width, max }).height;
  const seats = [...find('seats').children], topSeat = seats.find(seat => seat.dataset.side === 'top');
  // With two others nobody sits at the top, except while there are buttons
  const top = topSeat ? topSeat.offsetHeight + 6 : table.phase === 'play' || table.phase === 'done' ? 0 : seats[0].offsetHeight + 6;
  const room = { x: 0, y: top, width, height: Math.max(60, height - handHeight - top - 4) };
  const seatWidth = Math.max(...seats.filter(seat => seat !== topSeat).map(seat => seat.offsetWidth));
  const middle = { ...room, x: seatWidth, width: width - 2 * seatWidth };
  // The cards of a trick: as large as fits, with some overlap
  const w = Math.min(84, middle.width / 2, room.height / 2.55);
  find('stage').style.setProperty('--middle', room.y + room.height / 2 + 'px');
  Object.assign(find('panel').style, { top: room.y + 'px', height: room.height + 'px' });
  area = { width, height, max, middle, w };
}

function drawCards() {
  measure();
  const places = [], sorted = sortHand(table, table.hands[0]), myTurn = isMyTurn();
  const legal = myTurn && table.phase === 'play' ? legalCards(table) : null;
  const received = WORDS.received?.(table) ?? '', isHidden = WORDS.hidden?.(table);

  // The trick
  const { cards, leader } = resting ?? { cards: table.trick, leader: table.leader };
  [...cards].forEach((card, i) => {
    const seat = seatOf(table, i, leader), front = frontPlace(sideOfSeat(seat), area.w, area.middle);
    const place = resting?.leaving ? placeOfPlayer(resting.winner, area.w * .5) : front;
    places.push({ key: card, card, ...place, from: seat ? placeOfPlayer(seat, area.w) : undefined });
  });

  // Your hand, with some room between the suits
  const suits = [...sorted].map(card => suitIn(table, card)), breaks = isHidden ? [] : suits.map((suit, i) => (i && suit !== suits[i - 1] ? i : 0)).filter(Boolean);
  const hand = handPlaces({ count: sorted.length, width: area.width, max: area.max, breaks }), top = area.height - hand.height;
  const away = table.out === 0;
  [...sorted].forEach((card, i) => {
    const { x, y, w } = hand.places[i], isPicked = picked.includes(card), isHint = hint && (hint === card || (hint.length > 1 && 'pd'.includes(hint[0]) && hint.slice(1).includes(card)));
    const state = isPicked ? 'picked' : isHint ? 'hinted' : [away || (legal && !legal.includes(card)) ? 'dimmed' : '', received.includes(card) ? 'fits' : ''].join(' ').trim();
    places.push({ key: card, card: isHidden ? faceDown(card) : card, x, y: y + top, w, tap: myTurn && !isHidden && !busy && !WORDS.panelOnly?.(table), state,
      from: { x: (area.width - w) / 2, y: -w * 1.4, w }, delay: i * 25 });
  });
  layCards(layer, places);
}

// Where cards go to and come from for a player. For you that is below the table.
function placeOfPlayer(seat, w) {
  if (seat === 0) return { x: (area.width - w) / 2, y: area.height - w, w };
  return seatPlace(layer, find('seats').children[seat - 1], w);
}

function drawMessage() {
  let text = (game.online && !resting && onlineTrouble()) || note;
  if (!text && isMyTurn()) text = `${news} ${table.phase === 'play' ? t(table.trick ? 'yourTurn' : 'yourLead') : WORDS.ask(table)}`.trim();
  if (!text && !game.closed && !resting) text = news || (game.online ? waitingText() : t('waitFor', { name: nameOf(table.turn) }));
  if (find('message').textContent !== text) find('message').textContent = text;
}

// The start screen: Classic, and the variants in a pop-up with the same rows.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const name = t(mode), saved = readSavedGame(mode), goesOn = Boolean(saved) && !saved.finished;
    return `<li class="mode">
      <div><h2>${name}</h2><p>${goesOn ? describeSaved(saved) : t(mode + 'About')}</p></div>
      ${goesOn ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');
  const variants = Object.keys(MODES).filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(['classic']) + (hasOnline ? onlineRow() : '');
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
}

// Where you were, for example "Medium, round 3"
const describeSaved = saved => `${t(saved.level)}, ${t('roundNumber', { n: saved.rounds.length + (saved.closed ? 0 : 1) }).toLowerCase()}`;

/* ---------- Playing ---------- */

// Stops everything that waits: a thinking computer player, a trick that is about to go away
function clearPlans() {
  run++;
  busy = false;
  resting = null;
  hint = null;
  picked = '';
  note = news = '';
}

// Lets the others play until it is your turn. Everything in the game goes through here.
async function goOn() {
  const mine = ++run, isOutdated = () => mine !== run;
  while (!game.closed) {
    const seat = table.turn;
    if (seat === 0 && !(table.phase === 'play' && table.hands[0].length === 1)) break;
    // Your last card is played by itself: there is nothing to choose
    const start = performance.now();
    busy = seat !== 0;
    draw();
    const action = seat === 0 ? table.hands[0] : await askComputer(table, levelOf(seat), isOutdated);
    if (isOutdated()) return;
    // Nobody sees what the others pass, so there is nothing to wait for
    const pause = table.phase === 'pass' ? 0 : SPEEDS[settings.speed].card - (performance.now() - start);
    if (pause > 0) await wait(pause);
    if (isOutdated()) return;
    busy = false;
    if (!await perform(action, isOutdated)) return;
  }
  draw();
  if (game.closed) await endDeal(isOutdated);
}

// Does an action and shows it. After a full trick it waits a moment and lets the cards go to the winner.
// Returns false when something else has started meanwhile.
async function perform(action, isOutdated) {
  const before = table;
  table = copyTable(table);
  doMove(action);
  return showAction(before, before.turn, action, isOutdated);
}

async function showAction(before, seat, action, isOutdated) {
  const wasPlay = before.phase === 'play';
  hint = null;
  if (!seat || table.phase !== before.phase) picked = '';   // online, a friend can pass cards while you still choose yours
  note = '';
  news = wasPlay || !seat ? '' : WORDS.said(before, action, nameOf(seat));
  if (wasPlay && !table.trick) {
    const { cards, leader, winner } = table.last;
    resting = { cards, leader, winner, leaving: false };
    note = winner ? t('takesTrick', { name: nameOf(winner) }) : t('youTake');
    draw();
    await wait(SPEEDS[settings.speed].trick);
    if (isOutdated()) return false;
    resting.leaving = true;
    drawCards();
    await wait(prefersStill() ? 0 : SLIDE);
    if (isOutdated()) return false;
    resting = null;
    note = '';
  }
  draw();
  return true;
}

// You do something
async function act(action) {
  if (!isMyTurn() || busy || !isLegal(table, action)) return;
  if (game.online) return actOnline(action);
  const mine = ++run;
  if (await perform(action, () => mine !== run)) goOn();
}

function tapCard(card) {
  if (!isMyTurn() || busy) return;
  const count = WORDS.pickCount?.(table) ?? 0;
  if (count) {
    // Choosing cards to pass: tap to take one, tap again to put it back
    hint = null;
    if (picked.includes(card)) picked = without(picked, card);
    else if (picked.length < count) picked += card;
    else shakeCard(layer, card);
    return draw();
  }
  if (table.phase === 'discard') return act('d' + card);
  if (table.phase !== 'play') return shakeCard(layer, card);
  if (isLegal(table, card)) return act(card);
  shakeCard(layer, card);
  note = WORDS.whyNot(table, card) || t('mustFollow', { suit: t('suit' + suitIn(table, table.trick[0] ?? card)) });
  draw();
}

// The first tap on Hint shows a good choice, the second tap does it.
async function askHint() {
  if (!isMyTurn() || busy || game.online) return;
  if (hint) return act(hint);
  const mine = ++run;
  busy = true;
  draw();
  const answer = await askComputer(table, HINT_LEVEL, () => mine !== run);
  if (mine !== run) return;
  busy = false;
  hint = answer;
  game.help++;
  saveGame();
  // For passing: the cards of the hint are chosen already, so you can also change one of them
  picked = WORDS.pickCount?.(table) ? hint.slice(1) : '';
  note = table.phase === 'play' ? t('hintCard', { card: cardName(hint) }) : t('hintOther');
  draw();
}

function undoMove() {
  if (view === 'home' || undoPoint() === -1) return;
  clearPlans();
  undo();
  goOn();
}

// Nothing can change any more: the computer plays all cards that are left at once
function finishDeal() {
  if (game.closed) return openScore();
  clearPlans();
  while (!game.closed) doMove(table.phase === 'play' && table.turn === 0 ? legalCards(table)[0] : quickAction(table));
  goOn();
}

// After a deal: the score sheet. When everybody passed, the cards are dealt again right away.
async function endDeal(isOutdated) {
  if (game.closed && RULES.isVoid?.(table)) {
    note = t('everybodyPassed');
    draw();
    await wait(1800);
    if (isOutdated()) return;
    note = '';
    if (game.online) return;                               // the next cards come by themselves
    nextDeal();
    return goOn();
  }
  await wait(250);
  if (!isOutdated() && view !== 'home' && !document.querySelector('dialog[open]')) openScore();
}

/* ---------- Pop-ups ---------- */

function openScore() {
  const { mode, length, rounds, closed, finished, isEmpty } = game;
  find('score-title').textContent = isEmpty ? t('groupNobody') : finished ? winnerText() : closed ? t('roundNumber', { n: rounds.length }) : t('score');
  const lines = closed ? WORDS.describe(table) : [rounds.length ? '' : t('noRounds')];
  if (!finished) lines.push(t('scoreTarget', { n: GAME.target(mode, length) }));
  find('score-text').innerHTML = lines.filter(Boolean).map(line => `<p>${asHtml(line)}</p>`).join('');
  find('score-table').innerHTML = rounds.length ? scoreTable(sideNames().map(asHtml), rounds) : '';
  find('next-button').textContent = t(finished ? 'playAnother' : closed ? 'nextRound' : 'backToGame');
  find('look-button').hidden = !closed && !finished;
  if (hasOnline) {
    if (finished && game.online) onlineScreen.sawEnd();
    find('end-online').hidden = !finished || !game.online;
    find('end-online').textContent = game.online ? onlineScreen.score(game.online) : '';
  }
  find('score-dialog').showModal();
  // The newest round is at the bottom
  const scroll = find('score-table').firstElementChild;
  if (scroll) scroll.scrollTop = scroll.scrollHeight;
}

function winnerText() {
  const places = placesOf(game), partner = partnerOf(game.mode, 0);
  if (places[0] === 1) return partner === -1 ? t('youWin') : t('weWin', { name: nameOf(partner) });
  return partner === -1 ? t('someoneWins', { name: nameOf(places.indexOf(1)) }) : t('theyWin');
}

let dialogMode;  // the mode the New game pop-up is open for

function openNewDialog(mode) {
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  const old = readSavedGame(mode);
  find('new-warning').hidden = !old || old.finished || (!old.rounds.length && !old.actions.length);
  for (const input of find('length-choice').querySelectorAll('input')) {
    input.checked = input.value === settings.length;
    input.nextElementSibling.textContent = t('toPoints', { n: GAME.target(mode, input.value) });
  }
  find('level-list').innerHTML = Object.keys(COMPUTER_LEVELS).map(level =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(level + 'About')}</small></button>`).join('');
  find('new-dialog').showModal();
}

function openMenu() {
  find('speed-choice').querySelector(`[value="${settings.speed}"]`).checked = true;
  find('four-colours').checked = settings.fourColours;
  find('rules-title').textContent = `${t('howToPlay')}: ${t(game.mode === 'classic' ? 'gameName' : game.mode)}`;
  find('rules-list').innerHTML = [...WORDS.help(game.mode), t('scoreTarget', { n: GAME.target(game.mode, game.length) }), ...(game.online ? [] : [t('helpFair')])].map(line => `<p>${line}</p>`).join('');
  if (hasOnline) drawOnlineMenu();
  find('menu-dialog').showModal();
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#classic.
   That makes the Back button of the phone go to the start screen instead of closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

// What stands after the # for a screen. An online game has its own address, and that is also the invitation.
const addressOf = name => (name === 'home' ? '' : name === 'online' ? `online-${game.online.place.table}` : name);

function show(name) {
  const address = addressOf(name), hash = address && '#' + address;
  if (hasOnline && name !== 'online') onlineScreen.leave();
  if (view === name && name === 'online' && location.hash !== hash) location.replace(hash);   // from one table to the next
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    if (name === 'home') clearPlans();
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
  if (hasOnline && name === 'home') onlineScreen.refresh();
}

function startNew(mode, level) {
  clearPlans();
  startGame(mode, level);
  show(mode);
  goOn();
}

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  clearPlans();
  openGame(saved);
  show(mode);
  goOn();
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  if (location.hash.slice(1) !== addressOf(view)) openAddress();           // otherwise we did this ourselves
});

// Opens the screen that the address asks for. Normally that is the start screen.
function openAddress() {
  const name = location.hash.slice(1), invited = hasOnline ? invitedTable() : null;
  if (invited) onlineScreen.openTable(invited);
  else if (isMode(name)) continueGame(name);
  else show('home');
  if (hasOnline && name === 'online') onlineScreen.openList();             // a shortcut on the home screen can ask for this
}

/* ---------- Buttons ---------- */

connectCards(layer, tapCard);
find('panel').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) act(button.dataset.pass === undefined ? button.dataset.action : 'p' + picked);
});
find('undo-button').addEventListener('click', undoMove);
find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', () => (game.online ? openFriendsDialog(game.online) : openNewDialog(game.mode)));
find('finish-button').addEventListener('click', finishDeal);
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', openMenu);
find('score-button').addEventListener('click', openScore);
document.addEventListener('click', ({ target }) => { if (target.closest('[data-close]')) target.closest('dialog').close(); });

find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  startNew(dialogMode, button.dataset.level);
});
find('length-choice').addEventListener('change', event => changeSetting('length', event.target.value));
find('speed-choice').addEventListener('change', event => changeSetting('speed', event.target.value));
find('four-colours').addEventListener('change', event => { changeSetting('fourColours', event.target.checked); draw(); });

// The large button of the score sheet: on to the next round, a new game, or just back
find('next-button').addEventListener('click', () => {
  find('score-dialog').close();
  if (game.online) return nextOnline();
  if (game.finished) return openNewDialog(game.mode);
  if (!game.closed) return;
  clearPlans();
  nextDeal();
  goOn();
});

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  const mode = button.dataset.play || button.dataset.new;
  if (!mode) return;
  if (mode === 'online') return onlineScreen.openList();
  const saved = readSavedGame(mode);
  if (button.dataset.play && saved && !saved.finished) continueGame(mode);
  else openNewDialog(mode);
}
find('home').addEventListener('click', tapHome);
find('variant-list').addEventListener('click', tapHome);

// Ctrl+Z on a computer. The arrow keys and Enter work on the cards by themselves, see card-table.js.
document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || view === 'home') return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); undoMove(); }
});

// The size of the screen changed, for example because the phone was turned
new ResizeObserver(() => { if (view !== 'home') draw(); }).observe(find('stage'));

/* ---------- Start ---------- */

document.body.insertAdjacentHTML('afterbegin', CARD_SHAPES);
if (hasOnline) startOnlineScreen();
useLanguage(draw);
openAddress();
