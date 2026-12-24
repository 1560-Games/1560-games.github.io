/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  card-match-screen.js: what you see and touch around the table of a card game in rounds: the start screen,
  the pop-ups, whose turn it is, hints, and going from screen to screen.
  The pattern is always the same: a tap does a move with act(), and then draw() brings the whole screen up to date.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  The game's own screen.js comes after this file. It has these functions, and calls startScreen() at the end:
    drawTable()          puts the cards on the table with layCards(), and the players with drawSeats()
    messageNow()         the line below the table
    describeHint(move)   what a hint says
    showMove(player)     optional: lets cards fly for the last move, after drawTable()
    forgetTaps()         optional: puts back everything the player had picked up
    rulesText()          a list of texts for "How to play"
*/

const find = id => document.getElementById(id);
const wait = time => new Promise(resolve => setTimeout(resolve, time));

let view = 'home';       // 'home' or the name of a mode, see MODES in modes.js
let viewer = 0;          // the player who looks at the screen now. Always 0 against the computer.
let covered = false;     // true while the phone goes from hand to hand: then no cards are shown
let hint = null;         // the move that the hint shows
let loop = 0;            // goes up when something else happens, so that a computer player who waits can stop

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();
  const { table, goal, rounds, level, finished } = game, { daily } = MODES[view];

  find('mode-title').textContent = t(view);
  find('level-text').textContent = t(level);
  find('round-text').textContent = goal ? t('roundNumber', { n: rounds.length + (table.over ? 0 : 1) }) : '';
  find('goal-text').textContent = daily ? weekdayName() : goal ? t('scoreOf', { name: nameOf(shownPlayer()), n: totals()[shownPlayer()], goal }) : t('oneRound');
  find('undo-button').hidden = game.people > 1;
  find('undo-button').disabled = !canUndo();
  find('hint-button').hidden = game.people > 1;
  find('hint-button').disabled = !isPersonsTurn();
  find('hint-button').setAttribute('aria-pressed', hint !== null);
  find('hint-text').textContent = t(hint === null ? 'hint' : 'doIt');
  find('new-button').hidden = Boolean(daily);
  find('go-on-button').hidden = !table.over || Boolean(finished && daily);
  find('go-on-button').textContent = t(finished ? 'playAnother' : 'nextRound');
  find('table').classList.toggle('four-colours', settings.fourColours);
  drawTable();
  const text = hint !== null ? describeHint(hint) : messageNow();
  if (find('message').textContent !== text) find('message').textContent = text;
  find('message').hidden = !find('go-on-button').hidden;
}

// The other players, in the order in which they play after the viewer
const opponents = () => Array.from({ length: game.players - 1 }, (_, i) => (shownPlayer() + 1 + i) % game.players);
const nameOf = player => playerName(player, game.people);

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
  find('mode-list').innerHTML = rows(Object.keys(MODES).filter(mode => !MODES[mode].variant));
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
}

// For example "Medium, Round 3"
const describeSaved = ({ level, rounds }) => `${t(level)}, ${t('roundNumber', { n: rounds.length + 1 })}`;

function describeDaily(saved) {
  if (saved?.finished) return t(saved.winner === 0 ? 'dailyWon' : 'dailyLost');
  return `${weekdayName()}, ${t(saved?.level ?? levelToday())}`;
}

/* ---------- Taking turns ---------- */

const pause = () => (settings.fast ? 450 : 950);

// Forgets the hint and what was picked up, and stops the computer player who was about to move
function clearPlans() {
  loop++;
  hint = null;
  if (typeof forgetTaps === 'function') forgetTaps();
}

// Every move goes through here, of a person and of the computer. Returns false if it is not allowed.
function doMove(move) {
  const { turn } = game.table;
  if (!playMove(move)) return false;
  clearPlans();
  draw();
  if (typeof showMove === 'function') showMove(turn);
  return true;
}

// A move of the person who holds the phone
function act(move) {
  if (view === 'home' || covered || !isPersonsTurn() || game.table.turn !== viewer || !doMove(move)) return false;
  goOn();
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
  if (!goneOn()) showRound();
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
  if (view === 'home' || !isPersonsTurn() || game.people > 1) return;
  if (hint !== null) return act(hint);
  clearPlans();
  hint = findHint();
  game.hints++;
  saveGame();
  draw();
}

function takeBack() {
  if (view === 'home' || !canUndo()) return;
  clearPlans();
  undoMove();
  draw();
}

function nextRound() {
  if (!game.table.over) return;
  if (game.finished) return openNewDialog(game.mode);
  clearPlans();
  dealRound();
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

let dialogMode;  // the mode the New game pop-up is open for

// A row of buttons of which one is chosen. choices is a list of [value, text].
function drawChoice(id, name, choices) {
  const chosen = choices.some(([value]) => value === settings[name]) ? settings[name] : choices[0][0];
  find(id).hidden = choices.length < 2;
  find(id).querySelector('div').innerHTML = choices.map(([value, text]) =>
    `<label><input type="radio" name="${name}" value="${value}" ${value === chosen ? 'checked' : ''}><span>${text}</span></label>`).join('');
}
const chosen = name => Number(find('new-dialog').querySelector(`[name="${name}"]:checked`).value);

function openNewDialog(mode) {
  dialogMode = mode;
  const { players, goals } = MODES[mode];
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  drawChoice('people-choice', 'people', [[1, t('computers')], [2, t('friends')]]);
  drawChoice('players-choice', 'players', players.map(n => [n, n]));
  drawChoice('goal-choice', 'goal', goals.map(n => [n, n ? t('points', { n }) : t('oneRound')]));
  find('level-list').innerHTML = Object.keys(LEVELS).map(level =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(level + 'Info')}</small></button>`).join('');
  const old = readSavedGame(mode);
  find('new-warning').hidden = !isUnfinished(old) || (!old.past.length && !old.rounds.length && old.people === 1);
  showChoices();
  if (!find('new-dialog').open) find('new-dialog').showModal();
}

function showChoices() {
  const friends = chosen('people') > 1;
  find('level-list').hidden = find('fair-play').hidden = friends;
  find('friend-choices').hidden = !friends;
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
  startAndShow({ mode, level: levelToday(), players: MODES[mode].players[0] });
}

function showRound() {
  if (view === 'home' || !game.table.over || document.querySelector('dialog[open]')) return;
  const { finished, table, rounds, goal, people } = game, winner = finished ? game.winner : table.over.winner;
  const you = people === 1 && winner === 0, kind = finished ? 'Game' : 'Round';
  find('round-title').textContent = winner === -1 ? t('nobodyWinsRound') : you ? t(`youWin${kind}`) : t(`someoneWins${kind}`, { name: nameOf(winner) });
  find('round-info').textContent = [describeEnd(), finished && MODES[game.mode].daily ? t('newCardsTomorrow') : ''].filter(Boolean).join(' ');
  find('round-scores').innerHTML = goal ? scoreTable(Array.from({ length: game.players }, (_, player) => nameOf(player)), rounds) : '';
  find('next-button').textContent = t(!finished ? 'nextRound' : MODES[game.mode].daily ? 'backToStart' : 'playAnother');
  find('round-dialog').showModal();
  find('round-scores').firstElementChild?.scrollTo(0, 1e6);
}

function openMenu() {
  find('rules-title').textContent = `${t('howToPlay')}: ${t(MODES[view].daily ? 'classic' : view)}`;
  find('rules-list').innerHTML = rulesText().map(text => `<p>${text}</p>`).join('');
  find('menu-dialog').showModal();
  find('menu-dialog').scrollTop = 0;
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#classic.
   That makes the Back button of the phone go to the start screen instead of closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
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
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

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
  find('undo-button').addEventListener('click', takeBack);
  find('hint-button').addEventListener('click', askHint);
  find('new-button').addEventListener('click', () => openNewDialog(game.mode));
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
      if (readSavedGame(mode) && (isUnfinished(readSavedGame(mode)) || MODES[mode].daily)) continueGame(mode);
      else if (MODES[mode].daily) startDaily(mode);
      else openNewDialog(mode);
    });
    connectList(id, 'new', openNewDialog);
  }

  find('new-dialog').addEventListener('change', event => {
    changeSetting(event.target.name, Number(event.target.value));
    showChoices();
  });
  connectList('level-list', 'level', startNew);
  find('start-button').addEventListener('click', () => startNew('friends'));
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
  // Normally the start screen, or straight into a game when the address says so
  const wanted = location.hash.slice(1);
  if (isMode(wanted)) continueGame(wanted);
  else draw();
}
