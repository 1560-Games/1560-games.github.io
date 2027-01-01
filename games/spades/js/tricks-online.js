/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tricks-online.js: a trick-taking game with friends, each on their own phone, and computer players on the other seats. It
  joins tricks-game.js and tricks-screen.js to online.js and online-group.js.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  To bring a game online, index.html loads css/online.css after css/common.css and css/online-group.css after css/tricks.css,
  and these files in this order:
    online-texts.js, online-group-texts.js                                      after tricks-texts.js
    online.js, online-group.js, online-games.js, online-push.js, online-screen.js, online-group-screen.js
                                                                                before tricks-game.js
    tricks-online.js                                                            after tricks-game.js, before tricks-screen.js
  The last line of its menu has the id "promise". Every variant can then be played online, by two people or more.

  How it works: all phones share a list of lines, see online.js and online-group.js. A line about the game is an action,
  just as rules.js knows it, and "bot " with an action is one of a computer player. All phones play the same lines from the
  first one on, and skip what is not allowed. The first cards come from the number that the server gave to the round,
  and the next ones from that of the last line but one. So nobody has to deal, and whoever plays the last card already knows
  who begins the next deal, for the notification.
  A phone could work out the hands of the others, because it deals them too. It just doesn't show them.

  Everybody sees themselves at the bottom of the table. So there are two kinds of tables:
  - the real one: player 0 has the same place on all phones. `group.order` says which seat (which phone) that player is.
  - the one on the screen: turned, so that you are seat 0, as everywhere in tricks-screen.js. See turnTable().

  A saved online game has, besides what online-games.js needs:
    mode, level, length, begin, luck    the setup: how the round starts
    state      the situation after the last line, see nextState()
    group      see online-group.js. The same as state.group
    shown      how many steps you have seen. A step is a card, a bid, or new cards
*/

const LONGEST_REPLAY = 24;                                 // after a long time you only see the last steps

/* ---------- The table from another chair ---------- */

const SEAT_NUMBERS = ['turn', 'leader', 'first', 'dealer', 'maker', 'out'];        // parts of a table that are a seat, or -1
const turnSeatNumber = (seat, me, players) => (seat < 0 ? seat : (seat - me + players) % players);
// A list with something for every player, or for every side: with partners, sides 0 and 1 change places for an odd seat
const turnList = (list, me) => list.map((_, i) => list[(i + me) % list.length]);

function turnTable(table, me) {
  const turn = seat => turnSeatNumber(seat, me, table.hands.length), turned = { ...table };
  for (const [name, value] of Object.entries(table)) {
    if (SEAT_NUMBERS.includes(name)) turned[name] = turn(value);
    else if (Array.isArray(value)) turned[name] = turnList(value, me);
  }
  turned.known = table.known.map(({ cards, seat, by }) => ({ cards, seat: turn(seat), by: turn(by) }));
  turned.last = table.last && { ...table.last, leader: turn(table.last.leader), winner: turn(table.last.winner) };
  // Everybody passes cards at the same time, so it is your turn until you did
  if (table.phase === 'pass' && !turned.given[0]) turned.turn = 0;
  return turned;
}

/* ---------- Who is on turn? ---------- */

const waitingPlayers = ({ table, closed, finished }) => (closed || finished ? [] : table.phase === 'pass' ? table.given.flatMap((cards, player) => (cards ? [] : [player])) : [table.turn]);
const isPlayedByPerson = ({ group }, player) => onlineGroup.isPerson(group, group.order[player]);
// The last card is played by itself. Then nobody has to wait for a player who can't choose anything.
const isLastCard = ({ table }) => table.phase === 'play' && table.hands[table.turn].length === 1;

// The player for whom a phone has to do the next move, or -1
function computerPlayer(state) {
  if (!state.group.isStarted) return -1;
  return waitingPlayers(state).find(player => !isPlayedByPerson(state, player) || isLastCard(state)) ?? -1;
}

// The seats of the people who have to choose something now. Before the start: of everybody who will begin.
const seatsToPlay = state => (isLastCard(state) ? [] : waitingPlayers(state).filter(player => !state.group.isStarted || isPlayedByPerson(state, player)).map(player => state.group.order[player]));

// The one seat that the others can vote about
const seatOnTurn = ({ state }) => seatsToPlay(state)[0] ?? null;

/* ---------- From the lines to the table ----------
   A state is never changed, only followed by a new one:
     { table, dealt, dealer, number, carry, rounds, closed, finished, isEmpty, group, luck }
       dealt      the table just after dealing
       luck       the number of the last line that counted. Null while that line is on its way to the server
       isEmpty    the game stopped because nobody plays any more
     The others are as in tricks-game.js. */

function dealOnline(mode, state) {
  const { dealer, number, carry, luck } = state, table = RULES.deal({ variant: mode, dealer, number, carry }, makeSeededRandom(luck));
  return { ...state, table, dealt: copyTable(table), closed: false };
}

const firstState = ({ mode, begin, luck }) => dealOnline(mode, { dealer: begin.dealer, number: 0, carry: null, rounds: [], finished: false, isEmpty: false, group: onlineGroup.begin(begin), luck });

// Who does what this line says? { player, action }, or null when nobody may do it now
function whoActs(state, { seat, text }) {
  const { group } = state;
  if (text.startsWith('bot ')) {
    const player = computerPlayer(state);
    return player < 0 ? null : { player, action: text.slice(4) };
  }
  const player = group.order.indexOf(seat);
  return onlineGroup.isPerson(group, seat) && waitingPlayers(state).includes(player) ? { player, action: text } : null;
}

// What a line does: { state, steps, counts }. The steps are what there is to see: { state, player, action }, where new
// cards have no player.
function nextState(mode, length, before, line) {
  const group = structuredClone(before.group), state = { ...before, group }, skipped = { state, steps: [], counts: false };
  if (state.finished) return skipped;
  const isAboutGroup = onlineGroup.hear(group, line, seatOnTurn({ state }));
  if (isAboutGroup !== null) {
    if (!isAboutGroup || !group.isStarted || onlineGroup.hasPeople(group)) return { ...skipped, counts: isAboutGroup };
    Object.assign(state, { finished: true, isEmpty: true });
    return { state, steps: [{ state }], counts: true };
  }
  const { player, action } = whoActs(state, line) ?? {}, table = copyTable(state.table);
  table.turn = player;
  if (player === undefined || !isLegal(table, action)) return skipped;
  doAction(table, action);
  onlineGroup.moved(group, line.at ?? online.now(), group.order[player]);
  Object.assign(state, { table, luck: line.isWaiting ? null : line.luck ?? 0 });
  if (table.phase !== 'done') return { state, steps: [{ state, player, action }], counts: true };

  state.closed = true;
  state.dealer = (state.dealer + 1) % GAME.seats(mode);
  if (!RULES.isVoid?.(table)) {
    state.number++;
    state.rounds = [...state.rounds, RULES.pointsOf(table)];
    state.carry = RULES.carry?.(table) ?? null;
    state.finished = GAME.isOver(mode, length, scoresOf({ mode, rounds: state.rounds }));
  }
  const steps = [{ state, player, action }];
  if (state.finished || before.luck === null) return { state, steps, counts: true };
  const next = dealOnline(mode, { ...state, luck: before.luck });
  return { state: next, steps: [...steps, { state: next }], counts: true };
}

// What every line did, starting with the first cards. We remember this for the round that was played last, so that a long
// game does not start all over with every card.
let heard = { name: '', results: [] };

function playLines({ mode, length, begin, luck, place }, lines) {
  const name = `${place.table}/${place.round}`, sure = lines.filter(({ isWaiting }) => !isWaiting).length;
  if (heard.name !== name) {
    const state = firstState({ mode, begin, luck });
    heard = { name, results: [{ state, steps: [{ state }] }] };
  }
  const results = heard.results.slice(0, sure + 1);
  for (const line of lines.slice(results.length - 1)) {
    const result = nextState(mode, length, results.at(-1).state, line);
    results.push(result);
    if (!line.isWaiting) heard.results.push(result);
  }
  return results;
}

const linesOf = saved => onlineLines(saved.place).filter(({ setup }) => !setup);
const stepsOf = saved => playLines(saved, linesOf(saved)).flatMap(({ steps }) => steps);
// The newest state. `text` is a line that we could say.
const stateAfter = (saved, text) => playLines(saved, [...linesOf(saved), ...(text ? [{ seat: saved.place.seat, text, isWaiting: true }] : [])]).at(-1).state;

const winningSeats = ({ mode, state: { rounds, isEmpty, group } }) => {
  const places = placesOf({ mode, rounds });
  return isEmpty ? [] : group.order.filter((_, player) => places[GAME.sideOf(mode, player)] === 1);
};
const endsOf = saved => onlineGroup.outcomes(saved.group, winningSeats(saved));

onlineGames.start({
  game: STORAGE_NAME,
  key: STORAGE_NAME + '.online',                           // do not change after release, see STORAGE_NAME
  mostSeats: 4,
  // Gives null when the setup is wrong, because it comes from another phone
  deal({ mode, level, length, dealer, order, people }, { luck, at, seats }) {
    if (!isMode(mode) || !Object.hasOwn(COMPUTER_LEVELS, level) || !['short', 'long'].includes(length)) return null;
    const players = GAME.seats(mode);
    if (players < seats || !Number.isInteger(dealer) || dealer < 0 || dealer >= players) return null;
    if (!onlineGroup.isOrder(order, players) || (people !== null && !onlineGroup.isSeats(people, seats))) return null;
    return { mode, level, length, luck: luck ?? 0, begin: { dealer, order, people, seats, at }, state: null, group: null, shown: 0 };
  },
  follow(saved, lines) {
    const results = playLines(saved, lines), { state } = results.at(-1);
    Object.assign(saved, { state, group: state.group });
    return results.findIndex(result => result.state.finished) - 1;
  },
  resultOf(saved) {
    const ends = endsOf(saved), { place: { seat }, mode } = saved, mine = ends[seat];
    return { result: isGroupTable(saved.place) ? (mine === 'won' ? 1 : mine === 'lost' || mine === 'left' ? -1 : null) : onlineGroup.between(ends, seat), mode, ends };
  },
  // A game that the computer finished for you after a vote, is not one of yours
  onResult(saved) {
    const { group, place: { seat }, state } = saved, me = myPlayer(saved), tally = {};
    if (!['person', 'left'].includes(group.state[seat])) return;
    for (const { state: { closed, table } } of stepsOf(saved)) if (closed && !RULES.isVoid?.(table)) addToTally(tally, turnTable(table, me));
    countThisGame({ ...onlineView(saved, state), tally }, { level: 'online', won: endsOf(saved)[seat] === 'won' });
  }
});

/* ---------- The open game ----------
   `game` and `table` are what you see: one of the steps, from your own side. game.online is the saved game. */

// Your number at the real table
const myPlayer = ({ group, place }) => group.order.indexOf(place.seat);

function onlineView(saved, { rounds, dealer, number, closed, finished, isEmpty, dealt }) {
  const { mode, level, length } = saved, me = myPlayer(saved);
  // A state that is closed already has the next dealer
  const dealtBy = (dealer - closed + GAME.seats(mode)) % GAME.seats(mode);
  return {
    mode, level, length, number, closed, finished, isEmpty, online: saved, rounds: rounds.map(points => turnList(points, me)),
    dealer: turnSeatNumber(dealtBy, me, GAME.seats(mode)), dealt: turnTable(dealt, me), actions: [], carry: null, help: 0, tally: {}
  };
}

function lookAt(saved, state) {
  game = onlineView(saved, state);
  table = turnTable(state.table, myPlayer(saved));
}

let showing = 0;         // the `run` of the loop below while it is busy, see tricks-screen.js
let passedOn = -1;       // the number of steps you saw when you went on from the score sheet to the next cards

// Can you choose something now? Not while you still see what happened before, or when the computer plays for you.
function mayActOnline() {
  const { group, shown, place } = game.online;
  return onlineGroup.isPerson(group, place.seat) && showing !== run && shown >= stepsOf(game.online).length && !game.finished;
}

// Lets you see what is new, one step after another: your own cards, and those of the others
async function showNews() {
  const saved = game.online;
  onlineGroupScreen.tend(saved);
  playComputers(saved);
  if (showing === run) return;                             // the loop below also takes what comes in now
  const mine = showing = ++run, isOutdated = () => mine !== run;
  for (let isFirst = true; ; isFirst = false) {
    const steps = stepsOf(saved);
    if (steps.length - saved.shown > LONGEST_REPLAY) saved.shown = steps.length - LONGEST_REPLAY;
    const { shown } = saved, step = steps[shown];
    if (!step || !saved.group.isStarted) break;
    // First look at the score of the last deal
    if (shown && steps[shown - 1].state.closed && !RULES.isVoid?.(steps[shown - 1].state.table) && passedOn !== shown) break;
    if (!isFirst && step.player !== undefined && table.turn !== 0 && table.phase !== 'pass') await wait(SPEEDS[settings.speed].card);
    if (isOutdated()) return;
    const before = table, player = step.player === undefined ? -1 : turnSeatNumber(step.player, myPlayer(saved), GAME.seats(saved.mode));
    lookAt(saved, step.state);
    saved.shown++;
    onlineGames.update(saved);
    if (player < 0) {
      note = news = '';
      draw();
    } else if (!await showAction(before, player, step.action, isOutdated)) return;
    if (game.closed || game.finished) await endDeal(isOutdated);
    if (isOutdated()) return;
  }
  showing = 0;
  draw();
}

function showOnline(saved) {
  clearPlans();
  const steps = stepsOf(saved);
  // Somebody who comes back sees where they were. The first cards are always new.
  lookAt(saved, steps[Math.min(Math.max(saved.shown, 1), steps.length) - 1].state);
  passedOn = -1;
  onlineGroupScreen.restart();
  show('online');
  if (game.finished ? onlineGames.hasMissedEnd(saved) : game.closed && !RULES.isVoid?.(table)) openScore();
  showNews();
}

function actOnline(action) {
  onlineScreen.say(action);
  showNews();
}

// On from the score sheet
function nextOnline() {
  const { online: saved, finished } = game;
  if (finished) return find('rematch-button').click();
  passedOn = saved.shown;
  showNews();
}

/* ---------- The computer players ---------- */

function playComputers(saved) {
  onlineGroupScreen.playComputers(saved, {
    isOpen: () => view === 'online' && game.online === saved,
    isTurn: () => computerPlayer(stateAfter(saved)) >= 0,
    async choose() {
      const state = stateAfter(saved), player = computerPlayer(state), table = copyTable(state.table);
      table.turn = player;
      const action = isLastCard(state) ? table.hands[player] : await askComputer(table, levelOnline(saved, state, player));
      return { line: 'bot ' + action, note: noteAfter(saved, 'bot ' + action) };
    }
  });
}

// The partner of a person never plays below Hard, just as against the computer
function levelOnline({ mode, level }, state, player) {
  const partner = partnerOf(mode, player), isWeak = ['easy', 'medium'].includes(level);
  return COMPUTER_LEVELS[isWeak && partner >= 0 && isPlayedByPerson(state, partner) ? 'hard' : level];
}

/* ---------- Notifications ---------- */

// Who gets one after the last of these lines? Only who did not have to do something already.
function noteAfter(saved, text) {
  const lines = [...linesOf(saved).filter(({ isWaiting }) => !isWaiting), { seat: saved.place.seat, text, isWaiting: true }];
  const [before, after] = playLines(saved, lines).slice(-2).map(({ state }) => state);
  if (after.finished) return { note: 'over', to: after.group.order };
  const known = before.group.isStarted && before.dealt === after.dealt ? seatsToPlay(before) : [];
  const to = seatsToPlay(after).filter(seat => seat !== saved.place.seat && !known.includes(seat));
  return to.length ? { note: 'turn', to } : null;
}

// The same for the line that we are saying now
function noteOnline(saved) {
  const { place, group, isOver, isAsking } = saved, text = place.queue[0].replace(/^\d+:/, '');
  if (isOver && isAsking) return { note: 'again', to: group.order };
  if (text.startsWith('vote ')) return onlineGroup.noteOfVote(group, place.seat);
  return onlineGroup.isLine(text) && !text.startsWith('start') ? null : noteAfter(saved, text);
}

/* ---------- Words ---------- */

const nameOnline = seat => onlineGroupScreen.nameOf(game.online, game.online.group.order[realPlayer(seat)]);
const realPlayer = seat => (seat + myPlayer(game.online)) % GAME.seats(game.mode);

// Next to a name: somebody is away, or the computer plays on for them
function seatNote(seat) {
  const { group } = game.online, number = group.order[realPlayer(seat)];
  return group.awayUntil[number] > online.now() || ['left', 'out'].includes(group.state[number]) ? onlineGroupScreen.noteOf(game.online, number) : '';
}
const isHere = seat => Boolean(online.status.seatsHere[game.online.group.order[realPlayer(seat)]]);

// For words in the middle of a sentence
const small = text => text[0].toLowerCase() + text.slice(1);
const describeOnline = ({ mode, level, length }) =>
  `${t(mode)}, ${small(t('toPoints', { n: GAME.target(mode, length) }))}, ${t('groupPlayers', { n: GAME.seats(mode) })}, ${t('groupComputerLevel', { level: small(t(level)) })}.`;

function describeSavedOnline(saved) {
  const { mode, state, group, place } = saved, seats = seatsToPlay(state);
  let what;
  if (!group.isStarted) what = t('groupWaiting', { n: group.order.filter(seat => onlineGroupScreen.isTaken(saved, seat)).length, all: place.seats ?? 2 });
  else if (state.finished) what = onlineGroupScreen.describeWinners(saved, { ends: endsOf(saved) });
  else what = seats.includes(place.seat) ? t('onlineYourTurn') : t('roundNumber', { n: state.rounds.length + 1 });
  return `${t(mode)}: ${what}`;
}

// What is wrong with the connection, for the line below the table. Or null
function onlineTrouble() {
  const { isOver, isAsking } = game.online;
  return isOver && !isAsking ? null : onlineScreen.trouble();
}

function waitingText() {
  const { group } = game.online;
  return !group.isStarted || game.finished ? '' : t('playersTurn', { name: nameOf(table.turn) });
}

/* ---------- On the screen ----------
   tricks-screen.js calls these. */

const onlineRow = () => `<li class="mode">
    <div><h2>${t('online')}</h2><p>${onlineScreen.describeAll()}</p></div>
    <button class="play" data-play="online" aria-label="${t('playMode', { name: t('online') })}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
    </button>
  </li>`;

/* The pop-up for a new game online */

let onlineFriend = null;   // the saved game with the friends that it is open for, or null for a new table

const radios = (name, text, choices, chosen) => `<legend>${t(text)}</legend>${choices.map(([value, label]) =>
  `<label><input type="radio" name="online-${name}" value="${value}" ${value === chosen ? 'checked' : ''}><span>${label}</span></label>`).join('')}`;
const chosenOnline = name => find('friends-dialog').querySelector(`[name="online-${name}"]:checked`)?.value;

const modesOnline = () => Object.keys(MODES).filter(mode => GAME.seats(mode) >= (onlineFriend?.place.seats ?? 2));
const hasPartners = mode => partnerOf(mode, 0) >= 0;

function openFriendsDialog(friend = null, mode = friend?.mode) {
  onlineFriend = friend;
  const modes = modesOnline();
  find('friends-title').textContent = friend ? t('onlineOpen', { name: friendName(friend) }) : t('onlineInvite');
  find('online-mode').innerHTML = modes.map(mode => `<option value="${mode}">${t(mode)}</option>`).join('');
  find('online-mode').value = modes.includes(mode) ? mode : modes[0];
  find('my-name').value = onlineGroupScreen.readMyName();
  drawFriendsDialog();
  drawStartButton();
  find('friends-dialog').showModal();
}

// Again after every change, because the choices depend on each other
function drawFriendsDialog() {
  const mode = find('online-mode').value, seats = GAME.seats(mode), people = Math.min(settings.people, seats);
  const fill = (id, isShown, html) => { find(id).hidden = !isShown; find(id).innerHTML = isShown ? html() : ''; };
  find('online-mode-about').textContent = t(mode + 'About');
  fill('friends-people', !onlineFriend, () => radios('people', 'groupPeople', Array.from({ length: seats - 1 }, (_, i) => [i + 2, i + 2]), people));
  fill('friends-length', true, () => radios('length', 'gameLength', ['short', 'long'].map(length => [length, t('toPoints', { n: GAME.target(mode, length) })]), settings.length));
  fill('friends-level', true, () => radios('level', 'groupLevel', Object.keys(COMPUTER_LEVELS).map(level => [level, t(level)]), settings.onlineLevel));
  fill('friends-partner', onlineFriend && hasPartners(mode), () => {
    const { place } = onlineFriend, mine = place.seat, friends = Array.from({ length: place.seats ?? 2 }, (_, seat) => seat).filter(seat => seat !== mine);
    const names = friends.map(seat => [seat, asHtml(isGroupTable(place) ? onlineGroupScreen.nameOfSeat(place, seat) : friendName(onlineFriend))]);
    return radios('partner', 'groupPartner', names.length < seats - 1 ? [...names, [place.seats ?? 2, t('computer')]] : names, friends[0]);
  });
  find('friends-name').hidden = Boolean(onlineFriend) || people < 3;
}

// `problem` is a key in online-texts.js
function drawStartButton({ isBusy = false, problem = null } = {}) {
  find('start-button').disabled = isBusy;
  find('start-button').textContent = t(isBusy ? 'onlineMaking' : problem ? 'onlineTryAgain' : 'start');
  find('new-problem').hidden = !problem;
  find('new-problem').textContent = problem ? t(problem) : '';
}

function chosenSetup() {
  const mode = find('online-mode').value, players = GAME.seats(mode), everyone = Array.from({ length: players }, (_, seat) => seat);
  let order = everyone, people = null;
  if (onlineFriend) {
    const { place } = onlineFriend;
    people = everyone.filter(seat => seat < (place.seats ?? 2) && (!isGroupTable(place) || onlineGroupScreen.isTaken(onlineFriend, seat)));
    if (hasPartners(mode)) {
      const partner = Number(chosenOnline('partner')), [left, right] = everyone.filter(seat => seat !== place.seat && seat !== partner);
      order = [place.seat, left, partner, right];
    }
  } else if (hasPartners(mode) && Number(chosenOnline('people')) === 2) order = [0, 2, 1, 3];      // two friends play together
  return { mode, level: chosenOnline('level'), length: chosenOnline('length'), dealer: Math.floor(Math.random() * players), order, people };
}

async function startOnline() {
  const setup = chosenSetup(), seats = Number(chosenOnline('people')), isGroup = !onlineFriend && seats > 2;
  drawStartButton({ isBusy: true });
  try {
    if (onlineFriend) await onlineScreen.askRound(onlineFriend, setup);
    else await onlineScreen.invite(setup, isGroup ? { seats, name: onlineGroupScreen.typedName(find('friends-name')) } : undefined);
    find('friends-dialog').close();
  } catch (problem) { drawStartButton({ problem: problem.message }); }
}

// "Play another": with everybody who took part until the end, and the next dealer. The others come in when they look.
function nextSetup({ mode, level, length, begin, group, place }) {
  const people = group.state.flatMap((kind, seat) => (kind === 'person' || seat === place.seat ? [seat] : []));
  return { mode, level, length, dealer: (begin.dealer + 1) % GAME.seats(mode), order: group.order, people };
}

function drawOnlineMenu() {
  const saved = game.online ?? null;
  find('names-button').hidden = find('resign-button').hidden = !saved;
  find('resign-button').textContent = t('onlineGiveUp');
  find('promise').textContent = t('promise');
  if (saved) onlineGroupScreen.drawMenu(saved); else find('away-button').hidden = true;
}

// Call this before useLanguage(): it makes the pop-ups
function startOnlineScreen() {
  settings.people ??= 4;
  settings.onlineLevel ??= 'medium';
  find('promise').insertAdjacentHTML('beforebegin', `
    <button id="names-button" class="plain-button" data-text="onlineNames"></button>
    <button id="resign-button" class="plain-button"></button>`);
  find('next-button').insertAdjacentHTML('beforebegin', '<p id="end-online" hidden></p>');
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="friends-dialog" aria-labelledby="friends-title">
      <h2 id="friends-title"></h2>
      <label id="online-mode-option" class="name-option"><span data-text="onlineKind"></span>
        <select id="online-mode" class="text-field"></select><small id="online-mode-about"></small></label>
      <fieldset id="friends-people" class="choice"></fieldset>
      <fieldset id="friends-length" class="choice"></fieldset>
      <fieldset id="friends-level" class="choice small"></fieldset>
      <fieldset id="friends-partner" class="choice small"></fieldset>
      <div id="friends-name">${onlineGroupScreen.nameField('my-name')}</div>
      <p id="new-problem" role="status" hidden></p>
      <button id="start-button" class="main-button"></button>
      <button class="plain-button" data-close data-text="cancel"></button>
    </dialog>`);
  find('names-button').addEventListener('click', () => {
    find('menu-dialog').close();
    onlineScreen.openNames(game.online);
  });
  find('resign-button').addEventListener('click', () => {
    const button = find('resign-button'), sure = t('groupGiveUpSure');
    if (button.textContent !== sure) { button.textContent = sure; return; }
    find('menu-dialog').close();
    actOnline('resign');
  });
  find('start-button').addEventListener('click', startOnline);
  find('friends-dialog').addEventListener('change', ({ target }) => {
    const setting = { 'online-people': 'people', 'online-length': 'length', 'online-level': 'onlineLevel' }[target.name];
    if (setting) changeSetting(setting, setting === 'people' ? Number(target.value) : target.value);
    // Another partner changes nothing else
    if (target.id === 'online-mode' || setting === 'people') drawFriendsDialog();
  });

  onlineGroupScreen.start({
    say: actOnline,
    turnSeat: seatOnTurn,
    turnSeats: ({ state }) => seatsToPlay(state),
    labelOf: ({ group, place: { seats = 2 } }, seat) => (group.isStarted && group.state[seat] !== 'person' ? PLAYER_NAMES[(seat + 2) % 3] : seat >= seats ? t('computer') : t('playerNumber', { n: seat + 1 })),
    markOf: () => '',
    hasTeams: ({ mode }) => hasPartners(mode)
  });
  onlineScreen.start({
    show: showOnline,
    news({ isNewRound }) {
      if (isNewRound) showOnline(game.online); else showNews();
    },
    draw,
    // Keeps the address: that is the invitation
    goHome() {
      clearPlans();
      onlineScreen.leave();
      view = 'home';
      draw();
    },
    openNew: openFriendsDialog,
    nextSetup,
    isMyTurn: ({ state, group, place, isOver }) => !isOver && group.isStarted && seatsToPlay(state).includes(place.seat),
    hasComputers: saved => Boolean(saved.group) && computerPlayer(stateAfter(saved)) >= 0,
    describe: describeSavedOnline,
    describeSetup: describeOnline,
    describeResult: ({ mode }) => t(mode),
    noteOf: noteOnline
  });
}
