/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  board-match-online.js: a board game against a friend on another phone. It joins board-match.js to online.js, and in the
  card games ../crazy-eights and ../rummy it does the same for card-match.js.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  To bring a game online, index.html loads css/online.css after common.css, and these files in this order:
    online-texts.js                                                 after board-match-texts.js
    online.js, online-games.js, online-push.js, online-screen.js    before board-match.js
    board-match-online.js                                           after board-match-screen.js, before screen.js
  That is all for a game where both players see everything, if its screen.js asks me() which player you are, and
  does not think that you are always player 0. Every mode for two players can then be played online.
  screen.js can also have startText(setup): a sentence for the invitation, when "You start" does not say enough.
  With more than two players, or with computer players: see the top of board-match-group.js.
  In a card game the files have other names: card-match.js, card-match-screen.js and card-match-texts.js. Shuffled hands
  follow from the numbers that both phones have, so the screen must not show those of your friend.

  How it works: the lines that both phones share (see online.js) are the moves, just as rules.js knows them, and:
    resign   this player gives up
    next     deal the next round of a game in rounds
  Your player number is your seat. Both phones play all the lines from the first one and skip what is not allowed, so they
  always have the same table. The dice come from the number that the server gave to every line. So a move with
  dice only counts when the server has it. Until then game.isRolling is true.

  A game where players hide something (../caravels is the example) also has an object onlineSecrets, loaded before
  screen.js. Both phones can read every line, so a secret stays on its own phone, see online-secrets.js. It has:
    begin(table)              adds to a new table what it needs to keep
    hear(table, seat, text)   does what a line says. It takes the place of allowedMoves() and play(). It returns false, and
                              changes nothing, when the line is not allowed. It only knows what both phones know.
    look(table, seat)         puts in the table what only this phone knows, just before it is shown
    answer(table, seat)       a line that this phone has to say now without asking the player, or null

  An online game is saved like any other, and has besides that:
    place, isOver, isAsking, isTheirs, seen   see online-games.js
    luck         the number for the dice of the first deal
    heard        how many lines counted
    shown        how many of them you have seen happen
    seenRounds   how many rounds you saw end
    stuckAt      heard, when an answer of this phone was refused. Then we don't try again and again
*/

const secrets = () => (typeof onlineSecrets === 'undefined' ? null : onlineSecrets);

// Does something as if this saved game is the one on the screen
function withGame(saved, action) {
  const open = game;
  game = saved;
  try { return action(); } finally { game = open; }
}

/* ---------- From the lines to the table ---------- */

function useLuck(luck) {
  game.seed = luck ?? 0;
  game.throws = 0;
}

function dealOnline() {
  dealRound();
  secrets()?.begin(game.table);
}

// Does what a line says. Returns false when it is not allowed.
function hearLine(line) {
  const { seat, text, luck, isWaiting } = line, { table, group } = game;
  let player = seat, move = text;                          // for two friends the seat is the player, in a group see whoMoves()
  if (group) {
    const counts = hearGroup(line);
    if (counts !== null) return counts;
    const mover = whoMoves(line);
    if (!mover) return false;
    ({ player, move } = mover);
  } else if (text === 'resign') {
    table.over = { winner: 1 - seat, resigned: true };
    Object.assign(game, { finished: true, winner: 1 - seat });
    return true;
  }
  useLuck(luck);
  const before = isWaiting ? structuredClone(table) : null;
  if (table.over) {
    if (move !== 'next') return false;
    dealOnline();
  } else if (secrets()) {
    if (!secrets().hear(table, player, move)) return false;
  } else {
    if (table.turn !== player || !(rules.isAllowed ? rules.isAllowed(table, move) : rules.allowedMoves(table).includes(move))) return false;
    rules.play(table, move, dice);
  }
  if (before && game.throws) {                             // our own line is on its way, so there are no dice yet
    game.table = before;
    game.isRolling = true;
    return false;
  }
  if (game.table.over) finishRound();
  if (group) onlineGroup.moved(group, line.at ?? online.now());
  return true;
}

// What there is to see of a line: the move, or null when nothing happens on the board
const moveIn = text => (text === 'resign' || (hasGroups && game.group && onlineGroup.isLine(text)) ? null : text.replace(/^bot /, ''));

// The game after every line that the server has: { now, move, counts }. `now` is what the game is at that moment, and
// counts is false for a line that was skipped. The first one is from before the first line. We remember this for the round
// that was played last, so that a long game doesn't start all over with every move.
let history = { name: '', states: [] };

// Gives such a list for these lines, also with our own lines that are still waiting
function playLines(saved, lines) {
  const { place: { table, round }, luck } = saved, name = `${table}/${round}`, sure = lines.filter(({ isWaiting }) => !isWaiting).length;
  if (history.name !== name) history = { name, states: [] };
  const states = history.states.slice(0, sure + 1);
  withGame({ ...saved }, () => {
    const add = (counts, line) => {
      const { table, rounds, finished, winner, isRolling, heard, group } = game;
      states.push({ now: { table, rounds, finished, winner, isRolling, heard, group }, move: line && moveIn(line.text), counts });
      if (!line?.isWaiting) history.states[states.length - 1] = states.at(-1);
    };
    if (!states.length) {
      Object.assign(game, { rounds: [], finished: false, winner: null, isRolling: false, heard: 0, group: game.begin ? onlineGroup.begin(game.begin) : null });
      useLuck(luck);
      dealOnline();
      add(true);
    }
    for (const line of lines.slice(states.length - 1)) {
      Object.assign(game, structuredClone(states.at(-1).now));
      const counts = !game.finished && !game.isRolling && hearLine(line);
      if (counts) game.heard++;
      add(counts, line);
    }
  });
  return states;
}

// Brings a saved game up to date with its lines. Returns the number of the line that ended the game, or -1.
function replay(saved, lines) {
  const states = playLines(saved, lines), end = states.findIndex(({ now }) => now.finished);
  Object.assign(saved, structuredClone(states.at(-1).now));
  withGame(saved, () => secrets()?.look(game.table, me()));
  return end < 0 ? -1 : end - 1;
}

const makeSetup = ({ mode, starter, goal, extra }) => ({ mode, starter, goal, extra: Object.keys(extra) });

onlineGames.start({
  game: STORAGE_NAME.replace('playfield.', ''),
  key: STORAGE_NAME + '.online',                           // do not change after release, see STORAGE_NAME
  mostSeats: hasGroups ? Math.max(...Object.values(MODES).flatMap(({ players }) => players)) : 2,
  deal(setup, line) {
    if (hasGroups && setup.order) return dealGroup(setup, line);
    const { mode, starter, goal, extra } = setup, { luck, seats } = line;
    if (seats > 2) return null;
    const fits = name => extraRules().some(rule => rule.name === name && rule.fits({ mode, players: 2 }));
    if (!onlineModes().includes(mode) || ![0, 1].includes(starter) || !(MODES[mode].goals ?? [0]).includes(goal)) return null;
    if (!Array.isArray(extra) || !extra.every(fits)) return null;
    return {
      mode, starter, goal, extra: Object.fromEntries(extra.map(name => [name, true])), level: null, players: 2, people: 1, group: null, begin: null,
      luck: luck ?? 0, table: null, past: [], hints: 0, undos: 0, counted: false, shown: 0, seenRounds: 0, stuckAt: -1
    };
  },
  follow: replay,
  resultOf: saved => (saved.group ? resultOfGroup(saved) : withGame(saved, () => ({
    result: game.winner < 0 ? 0 : isWon() ? 1 : -1, mode: game.mode, resigned: Boolean(game.table.over.resigned)
  }))),
  // A game that the computer finished for you, is not one of yours
  onResult: saved => { if (!saved.group || didFinish(saved)) withGame(saved, countFinished); }
});

/* ---------- The open game ---------- */

// The tables that you did not see yet, with the one that is on the screen now in front
// After a long time we only show the last moves
const mostShownAgain = () => (game.group ? 6 * (game.players - 1) : FEATURES.mostShown ?? 8);
function newTables() {
  const states = playLines(game, onlineLines(game.place).filter(({ setup }) => !setup));
  return states.filter(({ counts, now }) => counts && now.heard >= game.shown).slice(-1 - mostShownAgain()).map(({ now, move }) => {
    const table = structuredClone(now.table);
    secrets()?.look(table, me());
    return { table, heard: now.heard, move };
  });
}

// What this phone has to say by itself, such as whether a shot was a hit
function answerMyself() {
  while (secrets() && !game.table.over && game.heard !== game.stuckAt) {
    const { heard } = game, line = secrets().answer(game.table, me());
    if (!line) return;
    onlineScreen.say(line);
    if (game.heard === heard) game.stuckAt = heard;
  }
}

// Lets you see what is new, one move after another: yours, and those of your friend.
async function showNews() {
  answerMyself();
  if (game.group) {
    onlineGroupScreen.tend(game);
    playComputers();
  }
  if (busy === 'moving') return;                           // the loop below also takes what comes in now
  const mine = ++loop, played = game, isGone = () => mine !== loop || game !== played || view !== 'online';
  for (;;) {
    const [before, after] = newTables();
    if (!after) break;
    // For a moment the table is the one of this move, and not the newest one
    const newest = game.table;
    game.table = after.table;
    forget();
    busy = 'moving';
    if (typeof showMove === 'function' && after.move) await showMove(after.move, before.table, isGone);
    if (isGone()) return;
    const latest = game.table === after.table ? newest : game.table;       // more may have come in
    game.table = after.table;
    draw();
    game.table = latest;
    game.shown = after.heard;
    onlineGames.update(game);
  }
  busy = null;
  draw();
  const { table, finished, rounds, seenRounds } = game;
  if (table.over) {
    if (finished ? !onlineGames.hasMissedEnd(game) : rounds.length === seenRounds) return;
    await wait(settings.fast ? 700 : 1300);
    if (!isGone()) showEnd();
    return;
  }
  // The only thing that you can do goes by itself, as in goOn()
  const moves = canAct() ? allowedMoves() : [];
  if (moves.length !== 1 || !(moves[0] === 'pass' || (typeof playsItself === 'function' && playsItself(moves)))) return;
  await wait(typeof pauseBefore === 'function' ? pauseBefore(moves[0]) : pause());
  if (!isGone()) act(moves[0]);
}

function showOnline(saved) {
  clearPlans();
  game = saved;
  covered = false;
  viewer = me();
  if (hasGroups) onlineGroupScreen.restart();
  show('online');
  showNews();
}

// After the end of a round
function nextOnline() {
  if (game.finished) return find('rematch-button').click();
  if (game.isRolling) return;                              // you asked already
  onlineScreen.say('next');
  showNews();
}

/* ---------- Words ---------- */

// The line below the board. Problems with the connection come first.
function onlineMessage() {
  const { place, table, finished, isAsking, isTheirs, shown, group } = game, isTurn = isPersonsTurn();
  if (busy === 'moving') return find('message').textContent;
  if (finished && !isAsking) return endTitle();
  const trouble = onlineScreen.trouble();
  if (trouble) return trouble;
  if (group && !group.isStarted) return '';
  if (table.over) return endTitle();
  if (game.isRolling) return find('message').textContent || t('onlineMaking');
  if (!group && !isTurn && !place.full) return t('onlineWaiting');
  const now = isTurn ? messageNow() : typeof messageWaiting === 'function' ? messageWaiting() : t('hisTurn', { name: nameOf(table.turn) });
  return !shown && isTheirs && place.round > 0 ? `${t('onlineAgain', { name: onlineScreen.askerName(game) })}. ${now}` : now;
}

const describeRules = ({ mode, extra, goal }) => [t(mode), ...extra.map(name => t(name)), ...(goal ? [t('points', { n: goal })] : [])].join(', ');

/* ---------- On the screen ----------
   board-match-screen.js calls these. The list of friends, the invitation, the names and the score are in online-screen.js. */

const onlineRow = () => `<li class="mode">
    <div><h2>${t('online')}</h2><p>${onlineScreen.describeAll()}</p></div>
    <button class="play" data-play="online" aria-label="${t('playMode', { name: t('online') })}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
    </button>
  </li>`;

// In the pop-up for a new game: the mode
const onlineChoiceHtml = `<label id="online-mode-option" class="name-option"><span data-text="onlineKind"></span>
    <select id="online-mode" class="text-field"></select><small id="online-mode-about"></small></label>`;

const modesFor = friend => (hasGroups ? groupModes(friend?.place.seats) : onlineModes());

// How many people, each on their own phone? With friends you already have, there is nothing to choose.
const onlinePeople = most => (hasGroups && !dialogOnline.friend ? Array.from({ length: most - 1 }, (_, i) => [i + 2, i + 2]) : [[dialogOnline.friend?.place.seats ?? 2, '']]);

function drawOnlineChoice() {
  find('online-mode-option').hidden = !dialogOnline;
  drawStartButton();
  if (!dialogOnline) return;
  const { friend } = dialogOnline;
  find('new-title').textContent = friend ? t('onlineOpen', { name: friendName(friend) }) : t('onlineInvite');
  find('online-mode').innerHTML = modesFor(friend).map(mode => `<option value="${mode}" ${mode === dialogMode ? 'selected' : ''}>${t(mode)}</option>`).join('');
  find('online-mode-about').textContent = t(dialogMode + 'About');
}

// `problem` is a key in online-texts.js
function drawStartButton({ isBusy = false, problem = null } = {}) {
  find('start-button').disabled = isBusy;
  find('start-button').textContent = t(isBusy ? 'onlineMaking' : problem ? 'onlineTryAgain' : 'start');
  find('new-problem').hidden = !problem;
  find('new-problem').textContent = problem ? t(problem) : '';
}

async function startOnline() {
  const { friend } = dialogOnline, seat = friend?.place.seat ?? 0, choice = FEATURES.asksStart ? chosen('start') : 2;
  const starter = choice === 2 ? Math.floor(Math.random() * 2) : choice === 0 ? seat : 1 - seat;
  const isForGroup = hasGroups && chosen('players') > 2;
  const setup = isForGroup ? makeGroupSetup(friend) : makeSetup({ mode: dialogMode, starter, goal: chosen('goal'), extra: chosenExtra(2) });
  drawStartButton({ isBusy: true });
  try {
    if (friend) await onlineScreen.askRound(friend, setup); else await onlineScreen.invite(setup, isForGroup ? groupOptions() : undefined);
    find('new-dialog').close();
  } catch (problem) { drawStartButton({ problem: problem.message }); }
}

function drawOnlineMenu() {
  const { place, finished } = game;
  find('names-button').hidden = !place;
  find('resign-button').hidden = !place || finished;
  find('resign-button').textContent = t('onlineGiveUp');
  find('promise').textContent = t(place ? 'onlinePromise' : 'promise');
  if (hasGroups) onlineGroupScreen.drawMenu(game);
}

function drawOnlineEnd() {
  const { place, finished, rounds } = game;
  find('end-online').hidden = !place;
  if (!place) return;
  find('end-online').textContent = onlineScreen.score(game);
  game.seenRounds = rounds.length;
  if (finished) onlineScreen.sawEnd(); else onlineGames.update(game);
}

function startOnlineScreen() {
  find('promise').insertAdjacentHTML('beforebegin', `
    <button id="names-button" class="plain-button" data-text="onlineNames"></button>
    <button id="resign-button" class="plain-button"></button>`);
  find('names-button').addEventListener('click', () => {
    find('menu-dialog').close();
    onlineScreen.openNames(game);
  });
  find('resign-button').addEventListener('click', () => {
    const button = find('resign-button'), sure = t(game.group ? 'groupGiveUpSure' : 'onlineGiveUpSure');
    if (button.textContent !== sure) { button.textContent = sure; return; }
    find('menu-dialog').close();
    onlineScreen.say('resign');
    showNews();
  });
  find('online-mode').addEventListener('change', event => openNewDialog(event.target.value, dialogOnline));

  if (hasGroups) startGroupScreen();
  onlineScreen.start({
    show: showOnline,
    news({ isNewRound }) {
      if (isNewRound) clearPlans();
      showNews();
    },
    draw,
    // Keeps the address: that is the invitation
    goHome() {
      clearPlans();
      onlineScreen.leave();
      view = 'home';
      draw();
    },
    openNew: friend => openNewDialog(friend?.mode ?? modesFor(friend)[0], { friend }),
    nextSetup: saved => (saved.group ? nextGroupSetup(saved) : makeSetup({ ...saved, starter: 1 - saved.starter })),
    isMyTurn: saved => (saved.group ? isTurnInGroup(saved) : !saved.finished && (Boolean(saved.table.over) || saved.table.turn === saved.place.seat)),
    hasComputers: saved => Boolean(saved.group) && isComputersTurn(newestState(saved)),
    describe(saved) {
      if (saved.group) return describeGroup(saved);
      const what = saved.finished ? withGame(saved, endTitle) : this.isMyTurn(saved) ? t('onlineYourTurn') : t('hisTurn', { name: friendName(saved) });
      return `${t(saved.mode)}: ${what}`;
    },
    describeSetup: setup => (setup.order ? describeGroupSetup(setup) : `${describeRules(setup)}. ${typeof startText === 'function' ? startText(setup) : t(setup.starter === 1 ? 'onlineYouStart' : 'onlineFriendStarts')}.`),
    describeResult: ({ result, mode, resigned, ends, players }) => t(mode) + (ends ? describeGroupResult(players) : resigned ? `. ${t(result < 0 ? 'onlineYouGaveUp' : 'onlineFriendGaveUp')}` : ''),
    noteOf(saved) {
      if (saved.group) return noteOfGroup(saved);
      if (saved.isOver) return saved.isAsking ? 'again' : 'over';
      return this.isMyTurn(saved) ? null : 'turn';         // we go on ourselves, so the friend has nothing to do yet
    }
  });
}
