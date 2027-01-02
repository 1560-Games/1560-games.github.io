/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  board-match-screen.js: what you see and touch around the board of a board game for two to four players: the start
  screen, the pop-ups, whose turn it is, hints, and going from screen to screen.
  The pattern is always the same: a tap does a move with act(), and then draw() brings the whole screen up to date.
  Every game loads this file from games/shared/, so a change here works in all of them.

  The game's own screen.js comes after this file. It has these functions, and calls startScreen() at the end:
    drawTable()             brings the board up to date with game.table
    messageNow()            the line below the board, when a person has to play
    describeHint(move)      what a hint says
    describeEnd()           a sentence about how the round ended
    rulesText()             a list of texts for "How to play"
  And if it needs them:
    playerText(player)      a short text next to a player's name, such as the number of seeds: { text, label }. text can be HTML
    playerName(player)      if the names are not "You" and "Computer"
    markOf(player)          the CSS class with the player's colour, if that is not p0, p1, p2 or p3
    showMove(move, before, isGone)   lets you see a move happen. before is the table as it was. It is an async
                            function, and stops when isGone() is true. drawTable() comes after it.
    forgetTaps()            puts back everything the player had picked up
    playsItself(moves)      true when the game should do the only move there is without a tap. 'pass' always does
    endDetails()            HTML to show below that sentence at the end, for a game of one round, such as a table of points
    pauseBefore(move)       milliseconds to wait before such a move, or before a move of the computer
    messageWaiting()        only online: the line below the board while your friend has to play
  Where a player sits on the screen: ask me() for your own number, because online you can be player 1.
  Extra options are in OPTIONS in modes.js: a list of { name, only }. The texts are called name and nameInfo.
*/

const find = id => document.getElementById(id);
const wait = time => new Promise(resolve => setTimeout(resolve, time));
const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let view = 'home';       // 'home', 'online' or the name of a mode, see MODES in modes.js
let viewer = 0;          // the player who looks at the screen now. Only changes in games with something hidden
let covered = false;     // true while the phone goes from hand to hand: then nothing secret is shown
let hint = null;         // the move that the hint shows
let busy = null;         // null, 'thinking', 'hint', or 'moving' while you see a move happen
let loop = 0;            // goes up when something else happens, so that whoever is still waiting can stop

// Only replaces the HTML when it is different, so that nothing flickers
function fill(id, html) {
  const element = find(id);
  if (element.dataset.shown === html) return false;
  const focus = element.contains(document.activeElement) ? document.activeElement.dataset : null;
  element.innerHTML = element.dataset.shown = html;
  if (focus) for (const name of Object.keys(focus)) [...element.querySelectorAll('button')].find(button => button.dataset[name] === focus[name])?.focus();
  return true;
}

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();
  const { table, finished, place } = game, isTurn = isPersonsTurn() && !busy;

  find('mode-title').textContent = place && titleOf(game) || t(game.mode);
  drawPlayers();
  drawTable();
  find('undo-button').hidden = !hasUndo();
  find('undo-button').disabled = !canUndo();
  find('hint-button').hidden = game.people > 1 || Boolean(place);      // no secret help against a friend
  find('hint-button').disabled = !isTurn || allowedMoves().length < 2;
  find('hint-button').setAttribute('aria-pressed', hint !== null);
  find('hint-text').textContent = t(hint === null ? 'hint' : 'doIt');
  find('new-button').hidden = Boolean(place) && !finished;             // first finish this one, or give up
  if (hasOnline) onlineScreen.drawButtons();                           // among them is one for the next game
  if (hasGroups) onlineGroupScreen.draw(place ? game : null);
  find('go-on-button').hidden = !table.over || busy === 'moving' || (Boolean(place) && finished);
  find('go-on-button').textContent = t(finished ? 'playAnother' : 'nextRound');
  say(messageText());
}

// The line below the board. Changing it only when it is different keeps screen readers quiet.
function say(text) {
  if (find('message').textContent !== text) find('message').textContent = text;
  find('message').hidden = !find('go-on-button').hidden;
}

function messageText() {
  if (game.place) return onlineMessage();
  if (game.table.over) return endTitle();
  if (covered) return '';
  if (busy === 'hint') return t('searchingHint');
  if (hint !== null) return describeHint(hint);
  if (busy === 'thinking' || !isPersonsTurn()) return t(game.players === 2 ? 'thinking' : 'hisTurn', { name: nameOf(game.table.turn) });
  return messageNow();
}

const COMPUTER_NAMES = ['Nora', 'Emil', 'Lina'];
function nameOf(player) {
  if (game.people === 1 && player === me()) return t('you');
  if (game.group) return onlineGroupScreen.nameOf(game, game.group.order[player]);
  if (game.place) return friendName(game);
  if (typeof playerName === 'function') return playerName(player);
  if (isPerson(player)) return t('playerNumber', { n: player + 1 });
  return game.players === 2 ? t('computer') : COMPUTER_NAMES[player - 1];
}

// For a name inside HTML: a friend can have any name
const asHtml = text => text.replace(/[&<>"]/g, sign => `&#${sign.charCodeAt()};`);

// The names, with a mark in the player's colour. With FEATURES.facing there is one above and one below the board.
function drawPlayers() {
  const { table, goal } = game, scores = goal ? totals() : [];
  const noteOf = player => (game.group ? onlineGroupScreen.noteOf(game, game.group.order[player]) : isHere(player) ? t('onlineNow') : '');
  const line = player => {
    const { text = '', label = text } = typeof playerText === 'function' ? playerText(player) : {};
    const isOn = !table.over && table.turn === player, note = noteOf(player);
    return `<li class="player ${isOn ? 'on-turn' : ''}" ${isOn ? 'aria-current="true"' : ''}><i class="mark ${typeof markOf === 'function' ? markOf(player) : 'p' + player}"></i>
      <b>${asHtml(nameOf(player))}${note ? `<small>${note}</small>` : ''}${goal ? `<small>${t('scoreOf', { n: scores[player], goal })}</small>` : ''}</b>${text === '' ? '' : `<span class="count" aria-label="${label}">${text}</span>`}</li>`;
  };
  const isHere = player => game.place && player !== me() && online.status.here;
  const show = (id, players) => {
    const html = players.map(line).join('');
    if (find(id).dataset.shown !== html) find(id).innerHTML = find(id).dataset.shown = html;
  };
  const everyone = Array.from({ length: game.players }, (_, player) => player);
  show('players-top', FEATURES.facing ? [1 - me()] : everyone);
  show('players-bottom', FEATURES.facing ? [me()] : []);
  find('game').classList.toggle('turned', Boolean(FEATURES.facing) && game.people === 2 && settings.faceEachOther);
}

function endTitle() {
  const { finished, table, people } = game, winner = finished ? game.winner : table.over.winner, kind = finished ? 'Game' : 'Round';
  if (winner === -1) return t(finished ? 'draw' : 'nobodyWinsRound');
  if (game.group && ['out', 'left'].includes(game.group.state[game.group.order[winner]])) return t('someoneWins' + kind, { name: t('computer') });
  if (people === 1 && isPerson(me()) && areTogether(me(), winner)) return t('youWin' + kind);
  const partner = Array.from({ length: game.players }, (_, player) => player).find(player => player !== winner && areTogether(winner, player));
  const name = partner === undefined ? nameOf(winner) : t('twoNames', { one: nameOf(Math.min(winner, partner)), two: nameOf(Math.max(winner, partner)) });
  return t('someoneWins' + kind, { name });
}

// The start screen: one row per mode, with a play button that continues or starts.
// "New" is only there when a saved game would be replaced.
// The variants get the same rows in a pop-up, so that the start screen stays short.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const name = t(mode), saved = readSavedGame(mode), goesOn = isUnfinished(saved);
    return `<li class="mode">
      <div><h2>${name}</h2><p>${goesOn ? describeSaved(saved) : t(mode + 'About')}</p></div>
      ${goesOn ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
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

// For example "Your game: Medium" or "Your game: with friends, round 3"
function describeSaved({ level, people, goal, rounds }) {
  const parts = [people > 1 ? t('withFriends') : t(level)];
  if (goal) parts.push(t('roundNumber', { n: rounds.length + 1 }));
  return t('savedGame', { what: parts.join(', ') });
}

/* ---------- Taking turns ---------- */

const pause = () => (settings.fast ? 350 : 800);

// Forgets the hint and what was picked up
function forget() {
  hint = null;
  if (typeof forgetTaps === 'function') forgetTaps();
}

// Also stops the computer, and a move that is being shown
function clearPlans() {
  loop++;
  busy = null;
  stopComputer();
  forget();
}

// Every move goes through here, of a person and of the computer.
// Returns false if the move is not allowed, or if something else happened while it was shown.
async function doMove(move) {
  const mine = loop, before = structuredClone(game.table);
  if (!playMove(move)) return false;
  forget();
  if (game.place) {
    showNews();                                            // the same way as the moves of your friend
    return false;
  }
  if (typeof showMove === 'function') {
    busy = 'moving';
    find('hint-button').disabled = true;
    say('');
    await showMove(move, before, () => mine !== loop);
    if (mine !== loop) return false;
  }
  busy = null;
  draw();
  return true;
}

const canAct = () => view !== 'home' && !covered && !busy && !game.isRolling && isPersonsTurn() && (!FEATURES.hidden || game.table.turn === viewer);

// A move of the person who holds the phone
async function act(move) {
  if (!canAct()) return;
  loop++;
  if (await doMove(move)) goOn();
}

// Lets the computers play until it is a person's turn, or until the round is over.
async function goOn() {
  const mine = ++loop, isGone = () => mine !== loop || view === 'home';
  while (!game.table.over) {
    const moves = allowedMoves(), only = moves.length === 1 ? moves[0] : null;
    let move = null;
    if (isPersonsTurn()) {
      if (FEATURES.hidden && viewer !== game.table.turn) {
        await wait(pause());                               // first look at what you did yourself
        if (isGone()) return;
        await handOver();
        if (isGone()) return;
      }
      const isAutomatic = only !== null && (only === 'pass' || (typeof playsItself === 'function' && playsItself(moves)));
      if (!isAutomatic) return;
      draw();
      await wait(typeof pauseBefore === 'function' ? pauseBefore(only) : pause());
      move = only;
    } else {
      busy = 'thinking';
      draw();
      const time = typeof pauseBefore === 'function' ? pauseBefore(only) : pause();
      [move] = await Promise.all([only ?? askForMove(), wait(time)]);
      if (isGone()) return;
      busy = null;
    }
    if (isGone() || !await doMove(move)) return;
  }
  covered = false;
  draw();
  await wait(settings.fast ? 700 : 1300);
  if (!isGone()) showEnd();
}

// With friends and something hidden: the next player takes the phone
async function handOver() {
  covered = true;
  draw();
  const mine = loop, { turn } = game.table, dialog = find('pass-dialog'), name = nameOf(turn);
  find('pass-title').textContent = t('passPhone', { name });
  find('pass-button').textContent = t('passReady', { name });
  dialog.showModal();
  await new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
  if (mine !== loop || view === 'home') return;
  viewer = turn;
  covered = false;
  draw();
}

// The first tap shows a good move, the second tap does it.
async function askHint() {
  if (!canAct() || game.people > 1 || game.place) return;
  if (hint !== null) return act(hint);
  clearPlans();
  const mine = loop;
  busy = 'hint';
  draw();
  const [move] = await Promise.all([askForHint(), wait(300)]);
  if (mine !== loop) return;
  busy = null;
  hint = move;
  game.hints++;
  saveGame();
  draw();
}

function takeBack() {
  if (view === 'home' || !hasUndo() || !canUndo()) return;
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
  covered = Boolean(FEATURES.hidden) && game.people > 1;
  viewer = covered ? -1 : 0;                               // -1: the first player is asked to take the phone
  draw();
  goOn();
}

/* ---------- Pop-ups ----------
   <dialog> is the browser's own pop-up window. We open it with showModal(), and the phone's Back button closes it.
   All board games have the same ones, so they are here and not in every index.html. */

const choiceHtml = (id, text) => `<fieldset id="${id}-choice" class="choice"><legend data-text="${text}"></legend><div></div></fieldset>`;
const optionHtml = ({ name }) => `<label class="option" id="${name}-option">
    <input type="checkbox" data-setting="${name}">
    <span><span data-text="${name}"></span><small data-text="${name}Info"></small></span>
  </label>`;

function makeDialogs() {
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="new-dialog" aria-labelledby="new-title">
      <h2 id="new-title"></h2>
      <p id="new-warning" data-text="replacesGame"></p>
      ${hasOnline ? onlineChoiceHtml : ''}
      ${choiceHtml('people', isForTwo() ? 'against' : 'howManyPeople')}
      ${choiceHtml('players', 'howMany')}
      ${choiceHtml('goal', 'howLong')}
      ${choiceHtml('start', 'whoStarts')}
      ${hasGroups ? groupChoicesHtml : ''}
      ${extraRules().map(optionHtml).join('')}
      <!-- A tap on a level starts the game -->
      <div id="level-list" class="level-list"></div>
      ${TEXTS.fairPlay ? '<p id="fair-play" class="promise" data-text="fairPlay"></p>' : ''}
      <p id="new-problem" role="status" hidden></p>
      <button id="start-button" class="main-button" data-text="start"></button>
      <button class="plain-button" data-close data-text="cancel"></button>
    </dialog>
    <dialog id="variants-dialog" aria-labelledby="variants-title">
      <h2 id="variants-title" data-text="variants"></h2>
      <ul id="variant-list" class="mode-list"></ul>
      <button class="plain-button" data-close data-text="cancel"></button>
    </dialog>
    <dialog id="menu-dialog" aria-labelledby="menu-title">
      <h2 id="menu-title" data-text="options" tabindex="-1" autofocus></h2>
      ${allOptions().map(optionHtml).join('')}
      <h2 id="rules-title"></h2>
      <!-- The rules of the variant you are playing, see rulesText() in screen.js -->
      <div id="rules-list"></div>
      <p id="promise" class="promise" data-text="promise"></p>
      <button class="main-button" data-close data-text="backToGame"></button>
    </dialog>
    <!-- The end of a round and of the game -->
    <dialog id="end-dialog" aria-labelledby="end-title">
      <h2 id="end-title"></h2>
      <p id="end-text"></p>
      <div id="end-scores"></div>
      <p id="end-online" hidden></p>
      <button id="next-button" class="main-button"></button>
      <button class="plain-button" data-close data-text="lookAtBoard"></button>
    </dialog>
    <dialog id="pass-dialog" aria-labelledby="pass-title">
      <h2 id="pass-title"></h2>
      <p data-text="passPhoneInfo"></p>
      <button id="pass-button" class="main-button" data-close></button>
    </dialog>`);
}

const isForTwo = () => Object.values(MODES).every(({ players }) => Math.max(...players) === 2);

// `only` tells when an option is of any use
const allOptions = () => [
  { name: 'showMoves' },
  ...(typeof OPTIONS === 'undefined' ? [] : OPTIONS),
  ...(FEATURES.facing ? [{ name: 'faceEachOther', only: () => game.people === 2 }] : []),
  { name: 'fast', only: () => game.people < game.players && (!game.place || Boolean(game.group)) }
];

const extraRules = () => (typeof EXTRA_RULES === 'undefined' ? [] : EXTRA_RULES);

let dialogMode;          // the mode the New game pop-up is open for
let dialogOnline = null; // { friend } when it is for a game online, see board-match-online.js

// A row of buttons of which one is chosen. choices is a list of [value, text].
function drawChoice(name, choices) {
  const chosen = choices.some(([value]) => value === settings[name]) ? settings[name] : choices[0][0];
  find(name + '-choice').hidden = choices.length < 2;
  find(name + '-choice').querySelector('div').innerHTML = choices.map(([value, text]) =>
    `<label><input type="radio" name="${name}" value="${value}" ${value === chosen ? 'checked' : ''}><span>${text}</span></label>`).join('');
}
const chosen = name => Number(find('new-dialog').querySelector(`[name="${name}"]:checked`).value);

function openNewDialog(mode, forOnline = null) {
  dialogMode = mode;
  dialogOnline = forOnline;
  const { goals = [0] } = MODES[mode], most = Math.max(...MODES[mode].players);
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  if (hasOnline) drawOnlineChoice();
  drawChoice('people', dialogOnline ? onlinePeople(most) : isForTwo() ? [[1, t('computer')], [2, t('aFriend')]] : Array.from({ length: most }, (_, i) => [i + 1, i + 1]));
  drawChoice('goal', goals.map(n => [n, n ? t('points', { n }) : t('oneRound')]));
  drawChoice('start', [[0, t('you')], [1, dialogOnline ? t('onlineFriend') : t('computer')], [2, t('random')]]);
  find('level-list').innerHTML = Object.keys(LEVELS).map(level =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(level + 'Info')}</small></button>`).join('');
  const old = readSavedGame(mode);
  find('new-warning').hidden = Boolean(dialogOnline) || !isUnfinished(old) || (!FEATURES.noUndo && !old.past.length && !old.rounds.length && old.people === 1);
  showChoices();
  if (!find('new-dialog').open) find('new-dialog').showModal();
}

// Not every choice makes sense together with the others
function showChoices() {
  const people = chosen('people');
  drawChoice('players', MODES[dialogMode].players.filter(n => (dialogOnline && !hasGroups ? n === people : n >= people)).map(n => [n, n]));
  const isFull = chosen('players') === people;             // no computer players
  find('level-list').hidden = isFull || Boolean(dialogOnline);
  if (find('fair-play')) find('fair-play').hidden = isFull;
  find('start-button').hidden = !isFull && !dialogOnline;
  for (const { name, fits } of extraRules()) find(name + '-option').hidden = !fits({ mode: dialogMode, players: chosen('players') });
  // In a group chance decides who starts
  find('start-choice').hidden = !FEATURES.asksStart || (dialogOnline ? chosen('players') > 2 : people > 1);
  if (hasGroups) drawGroupChoices();
}

// The ticked extra rules
const chosenExtra = players => Object.fromEntries(extraRules()
  .filter(({ name, fits }) => settings[name] && fits({ mode: dialogMode, players })).map(({ name }) => [name, true]));

function startNew(level = null) {
  const people = chosen('people'), players = chosen('players'), anyone = Math.floor(Math.random() * players);
  // Friends take turns to start: player 1 begins the first game, player 2 the next one
  const last = readSavedGame(dialogMode);
  const starter = !FEATURES.asksStart ? anyone : people > 1 ? (last?.finished && last.people > 1 ? (last.starter + 1) % players : 0) :
    chosen('start') === 2 ? anyone : chosen('start');
  clearPlans();
  startGame({ mode: dialogMode, level, players, people, goal: chosen('goal'), starter, extra: chosenExtra(players) });
  show(dialogMode);
  beginRound();
}

function showEnd() {
  if (view === 'home' || !game.table.over || document.querySelector('dialog[open]')) return;
  const { finished, rounds, goal, players } = game;
  find('end-title').textContent = endTitle();
  find('end-text').textContent = game.table.over.resigned ? t(game.group ? 'groupNobody' : isWon() ? 'onlineFriendGaveUp' : 'onlineYouGaveUp') : describeEnd();
  find('end-scores').innerHTML = goal ? scoreTable(Array.from({ length: players }, (_, player) => asHtml(nameOf(player))), rounds) : typeof endDetails === 'function' ? endDetails() : '';
  find('next-button').textContent = t(finished ? 'playAnother' : 'nextRound');
  if (hasOnline) drawOnlineEnd();
  find('end-dialog').showModal();
  find('end-scores').firstElementChild?.scrollTo(0, 1e6);
}

// The points per round. rounds is a list with the points of every player: [[0, 12], [31, 0]]
function scoreTable(names, rounds) {
  const row = (title, points) => `<tr><th scope="row">${title}</th>${points.map(value => `<td>${value}</td>`).join('')}</tr>`;
  return `<div class="score-scroll"><table class="results scores">
    <thead><tr><td></td>${names.map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead>
    <tbody>${rounds.map((points, i) => row(t('roundNumber', { n: i + 1 }), points)).join('')}</tbody>
    <tfoot>${row(t('total'), totals())}</tfoot></table></div>`;
}

function openMenu() {
  for (const { name, only } of allOptions()) find(name + '-option').hidden = only ? !only() : false;
  find('rules-title').textContent = `${t('howToPlay')}: ${t(game.mode)}`;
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
  if (!saved) return show('home');
  clearPlans();
  game = saved;
  covered = Boolean(FEATURES.hidden) && game.people > 1 && !game.table.over;
  viewer = covered ? -1 : 0;
  show(mode);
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

// The arrow keys go to the nearest button on the board in that direction
const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
function moveFocus([right, down]) {
  const middle = element => { const { left, top, width, height } = element.getBoundingClientRect(); return [left + width / 2, top + height / 2]; };
  const buttons = [...find('stage').querySelectorAll('button:not(:disabled)')].filter(button => button.offsetParent);
  if (!buttons.includes(document.activeElement)) return buttons[0]?.focus();
  const [x, y] = middle(document.activeElement);
  let best = null, shortest = Infinity;
  for (const button of buttons) {
    const [toX, toY] = middle(button), ahead = (toX - x) * right + (toY - y) * down, aside = Math.abs((toX - x) * down) + Math.abs((toY - y) * right);
    if (ahead > 4 && ahead + aside * 3 < shortest) { best = button; shortest = ahead + aside * 3; }
  }
  best?.focus();
}

// Everything starts here, called at the end of the game's screen.js.
function startScreen() {
  makeDialogs();
  if (hasOnline) startOnlineScreen();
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
      else if (isUnfinished(readSavedGame(mode))) continueGame(mode);
      else openNewDialog(mode);
    });
    connectList(id, 'new', mode => openNewDialog(mode));
  }

  find('new-dialog').addEventListener('change', event => {
    if (event.target.type !== 'radio') return;             // the extra rules save themselves, see data-setting below
    changeSetting(event.target.name, Number(event.target.value));
    if (event.target.name === 'people' || event.target.name === 'players') showChoices();
  });
  connectList('level-list', 'level', startNew);
  find('start-button').addEventListener('click', () => (dialogOnline ? startOnline() : startNew()));
  find('next-button').addEventListener('click', () => {
    find('end-dialog').close();
    nextRound();
  });

  for (const box of document.querySelectorAll('[data-setting]')) {
    box.checked = Boolean(settings[box.dataset.setting]);
    box.addEventListener('change', () => { changeSetting(box.dataset.setting, box.checked); draw(); });
  }

  document.addEventListener('keydown', event => {
    if (view === 'home' || document.querySelector('dialog[open]') || event.altKey) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      takeBack();
    } else if (ARROWS[event.key] && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();                              // stops the page from scrolling
      moveFocus(ARROWS[event.key]);
    }
  });

  useLanguage(draw);
  openAddress();
}
