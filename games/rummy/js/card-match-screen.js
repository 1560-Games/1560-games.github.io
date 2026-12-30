/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  card-match-screen.js: what you see and touch around the table of a card game in rounds: the start screen,
  the pop-ups, whose turn it is, hints, and going from screen to screen.
  The pattern is always the same: a tap does a move with act(), and then draw() brings the whole screen up to date.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  The game's own screen.js comes after this file. It has these functions, and calls startScreen() at the end:
    drawTable()          puts the cards on the table with layCards(), and the players with drawSeats() and seatName()
    messageNow()         the line below the table
    describeHint(move)   what a hint says
    flyMove(player)      optional: lets cards fly for the last move, after drawTable()
    forgetTaps()         optional: puts back everything the player had picked up
    rulesText()          a list of texts for "How to play"
  They ask canAct() whether the player may do something now, and shownPlayer() whose cards to show: online you can be player 1.
*/

const find = id => document.getElementById(id);
const wait = time => new Promise(resolve => setTimeout(resolve, time));

let view = 'home';       // 'home', 'online' or the name of a mode, see MODES in modes.js
let viewer = 0;          // the player who looks at the screen now. Always 0 against the computer, and me() online.
let covered = false;     // true while the phone goes from hand to hand: then no cards are shown
let hint = null;         // the move that the hint shows
let busy = null;         // null, or 'moving' while you see a move happen in an online game
let loop = 0;            // goes up when something else happens, so that a computer player who waits can stop

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();
  const { table, goal, rounds, level, finished, place } = game, { daily } = MODES[game.mode];

  find('mode-title').textContent = place && titleOf(game) || t(game.mode);
  find('level-text').textContent = t(place ? 'online' : level);
  find('round-text').textContent = goal ? t('roundNumber', { n: rounds.length + (table.over ? 0 : 1) }) : '';
  find('goal-text').textContent = daily ? weekdayName() : goal ? t('scoreOf', { name: nameOf(shownPlayer()), n: totals()[shownPlayer()], goal }) : t('oneRound');
  find('undo-button').hidden = game.people > 1 || Boolean(place);
  find('undo-button').disabled = !canUndo();
  find('hint-button').hidden = game.people > 1 || Boolean(place);      // no secret help against a friend
  find('hint-button').disabled = !isPersonsTurn();
  find('hint-button').setAttribute('aria-pressed', hint !== null);
  find('hint-text').textContent = t(hint === null ? 'hint' : 'doIt');
  find('new-button').hidden = Boolean(daily) || (Boolean(place) && !finished);     // first finish this one, or give up
  if (hasOnline) onlineScreen.drawButtons();                           // among them is one for the next game
  find('go-on-button').hidden = !table.over || busy === 'moving' || Boolean(finished && (daily || place));
  find('go-on-button').textContent = t(finished ? 'playAnother' : 'nextRound');
  find('table').classList.toggle('four-colours', settings.fourColours);
  drawTable();
  const text = place ? onlineMessage() : hint !== null ? describeHint(hint) : messageNow();
  if (find('message').textContent !== text) find('message').textContent = text;
  find('message').hidden = !find('go-on-button').hidden;
}

// The other players, in the order in which they play after the viewer
const opponents = () => Array.from({ length: game.players - 1 }, (_, i) => (shownPlayer() + 1 + i) % game.players);
const nameOf = player => (!game.place ? playerName(player, game.people) : player === me() ? t('you') : friendName(game));

// For a name inside HTML: a friend can have any name
const asHtml = text => text.replace(/[&<>"]/g, sign => `&#${sign.charCodeAt()};`);

// For drawSeats(): online you also see whether your friend is there
const seatName = player => asHtml(nameOf(player)) + (game.place && online.status.here ? `<small class="here">${t('onlineNow')}</small>` : '');

// The start screen: one row per mode, with a play button that continues or starts.
// "New" is only there when a saved game would be replaced.
// The variants get the same rows in a pop-up, so that the start screen stays short.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const { daily } = MODES[mode], name = t(mode), saved = readSavedGame(mode), goesOn = isUnfinished(saved);
    const text = daily ? describeDaily(saved) : goesOn ? describeSaved(saved) : t(mode + 'About');
    return `<li class="mode">
      <div><h2>${name}</h2><p>${text}</p></div>
      ${goesOn && !daily ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');
  const variants = Object.keys(MODES).filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(Object.keys(MODES).filter(mode => !MODES[mode].variant)) + (hasOnline ? onlineRow() : '');
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
}

// For example "Medium, Round 3"
const describeSaved = ({ level, rounds }) => `${t(level)}, ${t('roundNumber', { n: rounds.length + 1 })}`;

function describeDaily(saved) {
  if (saved?.finished) return t(saved.winner === 0 ? 'dailyWon' : 'dailyLost');
  return `${weekdayName()}, ${t(saved?.level ?? dailyLevel())}`;
}

/* ---------- Taking turns ---------- */

const pause = () => (settings.fast ? 450 : 950);

// Forgets the hint and what was picked up
function forget() {
  hint = null;
  if (typeof forgetTaps === 'function') forgetTaps();
}

// Also stops the computer player who was about to move, and a move that is being shown
function clearPlans() {
  loop++;
  busy = null;
  forget();
}

// Every move goes through here, of a person and of the computer. Returns false if it is not allowed.
function doMove(move) {
  const { turn } = game.table;
  if (!playMove(move)) return false;
  if (game.place) {
    forget();
    showNews();                                            // the same way as the moves of your friend
    return true;
  }
  clearPlans();
  draw();
  if (typeof flyMove === 'function') flyMove(turn);
  return true;
}

// Only online: lets you see a move that is already in game.table. board-match-online.js calls this for every move.
async function showMove(move, before) {
  const { turn } = before, isDeal = move === 'next';
  dealing = isDeal;
  draw();
  dealing = false;
  if (!isDeal && typeof flyMove === 'function') flyMove(turn);
  // You know what you did yourself
  await wait(!isDeal && isPerson(turn) ? SLIDE : pause());
}

// May the person who holds the phone do something now?
const canAct = () => view !== 'home' && !covered && !busy && !game.isRolling && isPersonsTurn() && game.table.turn === viewer;

// A move of that person
function act(move) {
  if (!canAct() || !doMove(move)) return false;
  if (!game.place) goOn();
  return true;
}

// Lets the computers play until it is a person's turn, or until the round is over.
async function goOn() {
  const mine = ++loop, goneOn = () => mine !== loop || view === 'home';
  while (!game.table.over) {
    if (isPersonsTurn()) {
      if (viewer !== game.table.turn) {
        await wait(pause());                               // first look at what you did yourself
        if (goneOn()) return;
        await handOver();
      }
      return;
    }
    draw();
    // A turn of several moves goes a little faster
    await wait(pause() * (game.table.last?.player === game.table.turn ? .7 : 1));
    if (goneOn()) return;
    const move = chooseMove(game.table, game.level, thinkingDice());
    // doMove() raises the counter, so give this loop its number back
    if (!doMove(move)) return;
    loop = mine;
  }
  covered = false;
  draw();
  await wait(settings.fast ? 700 : 1300);
  if (!goneOn()) showEnd();
}

// With friends: the next player takes the phone
async function handOver() {
  covered = true;
  draw();
  const mine = loop, { turn } = game.table;
  await passPhone(nameOf(turn));
  if (mine !== loop || view === 'home') return;
  viewer = turn;
  covered = false;
  draw();
}

// The first tap shows a good move, the second tap does it.
function askHint() {
  if (view === 'home' || !isPersonsTurn() || game.people > 1 || game.place) return;
  if (hint !== null) return act(hint);
  clearPlans();
  hint = findHint();
  game.hints++;
  saveGame();
  draw();
}

function takeBack() {
  if (view === 'home' || game.place || !canUndo()) return;
  clearPlans();
  undoMove();
  draw();
}

function nextRound() {
  if (!game.table.over) return;
  if (game.place) return nextOnline();
  if (game.finished) return openNewDialog(game.mode);
  clearPlans();
  startRound();
  beginRound();
}

function beginRound() {
  viewer = 0;
  covered = game.people > 1;
  dealing = true;
  draw();
  dealing = false;
  if (covered) viewer = -1;                                // so that the first player is asked to take the phone
  goOn();
}

let dealing = false;     // true while drawTable() draws a new round, so that it can deal the cards one by one

// Which hand is shown: also right between two players
const shownPlayer = () => Math.max(viewer, 0);

/* ---------- Pop-ups ---------- */

let dialogMode;          // the mode the New game pop-up is open for
let dialogOnline = null; // { friend } when it is for a game online, see board-match-online.js

// A row of buttons of which one is chosen. choices is a list of [value, text].
function drawChoice(id, name, choices) {
  const chosen = choices.some(([value]) => value === settings[name]) ? settings[name] : choices[0][0];
  find(id).hidden = choices.length < 2;
  find(id).querySelector('div').innerHTML = choices.map(([value, text]) =>
    `<label><input type="radio" name="${name}" value="${value}" ${value === chosen ? 'checked' : ''}><span>${text}</span></label>`).join('');
}
const chosen = name => Number(find('new-dialog').querySelector(`[name="${name}"]:checked`).value);

const chosenExtra = () => ({});

function openNewDialog(mode, forOnline = null) {
  dialogMode = mode;
  dialogOnline = forOnline;
  const { players, goals } = MODES[mode];
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  if (hasOnline) drawOnlineChoice();
  drawChoice('people-choice', 'people', dialogOnline ? [[2, '']] : [[1, t('computers')], [2, t('friends')]]);
  drawChoice('players-choice', 'players', dialogOnline ? [[2, 2]] : players.map(n => [n, n]));
  drawChoice('goal-choice', 'goal', goals.map(n => [n, n ? t('points', { n }) : t('oneRound')]));
  find('level-list').innerHTML = Object.keys(LEVELS).map(level =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(level + 'Info')}</small></button>`).join('');
  const old = readSavedGame(mode);
  find('new-warning').hidden = Boolean(dialogOnline) || !isUnfinished(old) || (!old.past.length && !old.rounds.length && old.people === 1);
  showChoices();
  if (!find('new-dialog').open) find('new-dialog').showModal();
}

function showChoices() {
  const friends = chosen('people') > 1;
  find('level-list').hidden = find('fair-play').hidden = friends;
  find('friend-choices').hidden = !friends;
  find('friends-info').hidden = Boolean(dialogOnline);     // about passing the phone around
}

function startNew(level) {
  const people = chosen('people') > 1, players = chosen('players');
  startAndShow({ mode: dialogMode, level, players, people: people ? players : 1, goal: chosen('goal') });
}

function startAndShow(choices) {
  clearPlans();
  startGame(choices);
  show(choices.mode);
  beginRound();
}

function startDaily(mode) {
  startAndShow({ mode, level: dailyLevel(), players: MODES[mode].players[0] });
}

function endTitle() {
  const { finished, table, people } = game, winner = finished ? game.winner : table.over.winner, kind = finished ? 'Game' : 'Round';
  if (winner === -1) return t('nobodyWinsRound');
  return people === 1 && winner === me() ? t(`youWin${kind}`) : t(`someoneWins${kind}`, { name: nameOf(winner) });
}

function showEnd() {
  if (view === 'home' || !game.table.over || document.querySelector('dialog[open]')) return;
  const { finished, table, rounds, goal } = game;
  find('round-title').textContent = endTitle();
  find('round-info').textContent = table.over.resigned ? t(isWon() ? 'onlineFriendGaveUp' : 'onlineYouGaveUp') :
    [describeEnd(), finished && MODES[game.mode].daily ? t('newCardsTomorrow') : ''].filter(Boolean).join(' ');
  find('round-scores').innerHTML = goal ? scoreTable(Array.from({ length: game.players }, (_, player) => asHtml(nameOf(player))), rounds) : '';
  find('next-button').textContent = t(!finished ? 'nextRound' : MODES[game.mode].daily ? 'backToStart' : 'playAnother');
  if (hasOnline) drawOnlineEnd();
  find('round-dialog').showModal();
  find('round-scores').firstElementChild?.scrollTo(0, 1e6);
}

function openMenu() {
  find('rules-title').textContent = `${t('howToPlay')}: ${t(MODES[game.mode].daily ? 'classic' : game.mode)}`;
  find('menu-dialog').querySelector('[data-setting="fast"]').closest('label').hidden = Boolean(game.place);
  if (hasOnline) drawOnlineMenu();
  find('rules-list').innerHTML = rulesText().map(text => `<p>${text}</p>`).join('');
  find('menu-dialog').showModal();
  find('menu-dialog').scrollTop = 0;
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#classic.
   That makes the Back button of the phone go to the start screen instead of closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

// What stands after the # for the screen that is open now. An online game has its own address, and that is
// also the invitation for the friend.
const placeInAddress = name => (name === 'home' ? '' : name === 'online' ? `online-${game.place.table}` : name);

function show(name) {
  const hash = name === 'home' ? '' : '#' + placeInAddress(name);
  if (hasOnline && name !== 'online') onlineScreen.leave();
  if (view === name && name === 'online' && location.hash !== hash) location.replace(hash);   // from one friend to the next
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    if (name === 'home') clearPlans();
    const cameFromHome = view === 'home';
    view = name;
    scrollTo(0, 0);
    if (location.hash !== hash) {
      if (name === 'home' && openedFromHome) window.history.back();
      else if (name === 'home') location.replace('#');
      else location.hash = hash;
      openedFromHome = name !== 'home' && cameFromHome;
    }
  }
  draw();
  if (hasOnline && name === 'home') onlineScreen.refresh();
}

function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return MODES[mode].daily ? startDaily(mode) : show('home');
  clearPlans();
  game = saved;
  covered = game.people > 1 && !game.table.over;
  viewer = 0;
  show(mode);
  if (covered) viewer = -1;
  if (!game.table.over) goOn();
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  if (location.hash.slice(1) !== placeInAddress(view)) openAddress();      // otherwise we did this ourselves
});

// Opens the screen that the address asks for. Normally that is the start screen.
function openAddress() {
  const name = location.hash.slice(1), table = hasOnline ? invitedTable() : null;
  if (table) onlineScreen.openTable(table);
  else if (isMode(name)) continueGame(name);
  else show('home');
  if (hasOnline && name === 'online') onlineScreen.openList();             // a shortcut on the home screen can ask for this
}

/* ---------- Buttons ---------- */

// Calls action(value) for a tap on a button with this data attribute, also one that is made later
function connectList(id, name, action) {
  find(id).addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.dataset[name] !== undefined) action(button.dataset[name]);
  });
}

// Everything starts here, called at the end of the game's screen.js.
function startScreen() {
  document.body.insertAdjacentHTML('beforeend', CARD_SHAPES);
  if (hasOnline) {
    find('new-warning').insertAdjacentHTML('afterend', onlineChoiceHtml);
    startOnlineScreen();
  }
  find('undo-button').addEventListener('click', takeBack);
  find('hint-button').addEventListener('click', askHint);
  find('new-button').addEventListener('click', () => openNewDialog(game.mode, game.place ? { friend: game } : null));
  find('go-on-button').addEventListener('click', nextRound);
  find('home-button').addEventListener('click', () => show('home'));
  find('menu-button').addEventListener('click', openMenu);
  find('statistics-button').addEventListener('click', () => openStatistics(draw));   // in statistics-page.js
  find('variants-button').addEventListener('click', () => find('variants-dialog').showModal());
  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close());
  }

  for (const id of ['mode-list', 'variant-list']) {
    connectList(id, 'play', mode => {
      if (mode === 'online') onlineScreen.openList();
      else if (readSavedGame(mode) && (isUnfinished(readSavedGame(mode)) || MODES[mode].daily)) continueGame(mode);
      else if (MODES[mode].daily) startDaily(mode);
      else openNewDialog(mode);
    });
    connectList(id, 'new', mode => openNewDialog(mode));
  }

  find('new-dialog').addEventListener('change', event => {
    if (event.target.type !== 'radio') return;             // the choice of a mode online is not a setting
    changeSetting(event.target.name, Number(event.target.value));
    showChoices();
  });
  connectList('level-list', 'level', startNew);
  find('start-button').addEventListener('click', () => (dialogOnline ? startOnline() : startNew('friends')));
  find('next-button').addEventListener('click', () => {
    find('round-dialog').close();
    if (game.finished && MODES[game.mode].daily) show('home');
    else nextRound();
  });

  for (const box of document.querySelectorAll('[data-setting]')) {
    box.checked = settings[box.dataset.setting];
    box.addEventListener('change', () => { changeSetting(box.dataset.setting, box.checked); draw(); });
  }

  document.addEventListener('keydown', event => {
    if (view === 'home' || document.querySelector('dialog[open]')) return;
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 'z') return;
    event.preventDefault();
    if (game.people === 1) takeBack();
  });

  // The cards get another size when the screen does, for example when you turn the phone
  new ResizeObserver(() => { if (view !== 'home') draw(); }).observe(find('stage'));

  useLanguage(draw);
  openAddress();
}
