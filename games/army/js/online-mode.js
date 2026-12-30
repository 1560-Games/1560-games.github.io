/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-mode.js: a friend on another phone, for a game with a game.js and screen.js of its own, such as checkers. It joins
  those two to online-games.js and online-screen.js. (Games with board-match.js have board-match-online.js for this, and
  chess was first and does it by itself.)
  This file is the same in every game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to the games that load it.

  index.html loads css/online.css after common.css, and these files in this order:
    online-texts.js, online.js, online-games.js, online-push.js, online-screen.js    after texts.js
    online-mode.js                                                                   after game.js, before screen.js
  It also has an empty <div data-online-menu> in the menu, for two buttons, the id "promise" on the last line there, and
  <p id="new-problem"> above the start button of the pop-up for a new game.

  How it works: both phones share a list of lines, see online.js. A line is a move as text, or
     'resign'  this player gives up
     'draw'    offers a draw, or accepts the offer of the other player. Only in a game that has this.
  The rest of the game follows from those lines. An online game is saved like any other, with `mode` 'online', and with:
     human     your side
     ended     null, or { winner, reason } for every end, also an ordinary one
     turn      whose turn it is
     offer     the side that offers a draw now, or 0
     place, isOver, isAsking, isTheirs, seen    see online-games.js

  game.js has a mode 'online' in MODES, replay() that works out the board from `game`, and an object onlineRules:
     game                the name of its folder, such as 'four-in-a-row'
     sides               the two sides, such as [WHITE, BLACK]
     read(setup, luck)   what the game saves for these rules, such as { variant }. Null when the setup is wrong, because it
                         comes from another phone. A setup also has `side`: that of the player who asks for the round.
                         `luck` is a number from the server for whatever is random, see online.js.
     begin(saved)        the position before the first move. It has a `turn`.
     play(position, text, side)    plays a move and gives what to keep in saved.moves. Null when it is not allowed.
     findEnd(position)   null, or { winner, reason }. The winner is a side, or 0 for a draw.
     hasOffers           may you offer a draw?
     turnFor(position, side)    may be left out. Whose turn it is, seen from this side: sometimes both can do something
     answer()            may be left out. For a game with secrets (../army): a line that this phone has to say in the open
                         game without asking the player, or null
     detailsOf(saved)    what to remember about a round that is over, for describeResult() below
     onResult(saved)     for the statistics of the game
  screen.js calls onlineMode.start({ ... }) before useLanguage(), with:
     startCursor()       may be left out. Puts the keyboard at the place where a game starts.
     drawMove()          draws the screen, and lets you see how the last move goes. Gives how many milliseconds that takes.
     showEnd(wait)       shows the end of the game after a while. It must call onlineScreen.sawEnd().
     drawEnd()           may be left out. Fills in the pop-up of the end again: the score comes a moment later.
     openNew(friend)     opens the pop-up for a new game, see openNew() in online-screen.js
     nextSetup(saved)    the setup of "Play another"
     isFirst(setup)      does the player who asks for the round begin?
     describeRules(setup)    such as "Russian, 8×8"
     describeSaved(saved)    where you were, such as "Russian, 8×8. 12 moves played"
     describeResult({ result, reason, moves, ...details })   one line about a round that is over, see detailsOf() above
  Those functions use what every screen.js here has: view, draw(), clearPlans(), continueGame() and find().
*/

// For a name that goes into HTML: a player can type any character
const asHtml = text => text.replace(/[&<>"]/g, sign => `&#${sign.charCodeAt()};`);

const onlineMode = (() => {
  const other = side => onlineRules.sides.find(one => one !== side);
  const isMyTurn = ({ isOver, turn, human }) => !isOver && turn === human;

  const turnFor = (position, side) => (onlineRules.turnFor ? onlineRules.turnFor(position, side) : position.turn);

  /* ---------- From the lines to the game ---------- */

  // Skips every line that is not allowed at that moment. The other phone does exactly the same, so both show the same game.
  function follow(saved, lines) {
    const position = onlineRules.begin(saved), moves = [];
    let ended = null, offer = 0;
    const last = lines.findIndex(({ seat, text }) => {
      const side = seat === saved.place.seat ? saved.human : other(saved.human);
      if (text === 'resign') ended = { winner: other(side), reason: 'resign' };
      else if (text === 'draw') {
        if (!onlineRules.hasOffers) return false;
        if (offer === other(side)) ended = { winner: 0, reason: 'agreed' };
        else offer = side;
      } else {
        const move = side === turnFor(position, side) ? onlineRules.play(position, text, side) : null;
        if (move === null) return false;
        moves.push(move);
        if (offer === other(side)) offer = 0;              // playing on means: no draw
        ended = onlineRules.findEnd(position);
      }
      return ended;
    });
    Object.assign(saved, { moves, ended, offer, turn: turnFor(position, saved.human) });
    return last;
  }

  onlineGames.start({
    game: onlineRules.game,
    key: STORAGE_NAME + '.online',                         // do not change after release, see STORAGE_NAME
    deal(setup, { seat, mySeat, luck }) {
      const chosen = onlineRules.sides.includes(setup.side) && onlineRules.read(setup, luck);
      if (!chosen) return null;
      return { mode: 'online', level: null, ...chosen, human: seat === mySeat ? setup.side : other(setup.side), moves: [], ended: null, offer: 0, help: false, counted: false };
    },
    follow,
    resultOf(saved) {
      const { ended: { winner, reason }, human, moves } = saved;
      return { result: !winner ? 0 : winner === human ? 1 : -1, reason, moves: moves.length, ...onlineRules.detailsOf(saved) };
    },
    onResult: onlineRules.onResult
  });

  /* ---------- The open game ---------- */

  let screen = null;                                       // what screen.js gave to start()
  let drawn = { moves: 0, isOver: false };                 // what the player saw last

  let refused = '';                                        // where an answer was not allowed. Then we don't try again and again

  // Returns how many lines this phone said by itself
  function update() {
    replay();
    let answers = 0;
    for (let line; !game.isOver && (line = onlineRules.answer?.()); answers++) {
      const { place, moves } = game, now = [place.table, place.round, moves.length].join();
      if (now === refused) break;
      onlineScreen.say(line);
      replay();
      if (game.moves.length === moves.length) refused = now;
    }
    drawn = { moves: game.moves.length, isOver: game.isOver };
    return answers;
  }

  // Says a line, and brings the board up to date. Draw it afterwards.
  function say(text) {
    onlineScreen.say(text);
    update();
  }

  function closeDialogs() {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  }

  // Something changed: a move of the friend, an offer, a new round, or the connection itself
  function hearNews({ isNewRound }) {
    const before = drawn, answers = update();
    const fresh = game.moves.length - before.moves - answers, isEnd = game.isOver && (isNewRound || !before.isOver);
    if (isNewRound || isEnd || fresh) clearPlans();
    if (isNewRound) screen.startCursor?.();
    let time = 0;
    if (!isNewRound && fresh === 1) time = screen.drawMove(); else draw();
    if (isEnd) {
      closeDialogs();
      screen.showEnd(time);
    } else if (game.isOver && find('end-dialog')?.open) screen.drawEnd?.();     // now the server knows the result too
  }

  function openOnline(saved) {
    clearPlans();
    game = saved;
    update();
    screen.startCursor?.();
    show('online');
    if (game.isOver && onlineGames.hasMissedEnd(game)) screen.showEnd(0);
  }

  function giveUp() {
    find('menu-dialog').close();
    if (game.isOver) return;                               // your friend was faster
    clearPlans();
    say('resign');
    draw();
    screen.showEnd(0);
  }

  /* ---------- Words ---------- */

  const friendLabel = () => (online.status.here ? t('onlineHere', { name: friendName(game) }) : friendName(game));

  function endTitle({ ended: { winner }, human, place } = game) {
    if (!winner) return t('draw');
    return winner === human ? t('youWin') : t('onlineWins', { name: friendName({ place }) });
  }

  // For the line below the board: what comes before everything else, or null
  function problem() {
    if (game.isOver && !game.isAsking) return null;
    return onlineScreen.trouble() ?? (game.place.full || isMyTurn(game) ? null : t('onlineWaiting'));
  }

  function turnText() {
    const { place, moves, isTheirs } = game, name = friendName(game);
    const turn = isMyTurn(game) ? t('yourTurn') : t('onlineTurnFriend', { name });
    return !moves.length && isTheirs && place.round > 0 ? `${t('onlineAgain', { name })}. ${turn}` : turn;
  }

  const gaveUpText = isYou => t(isYou ? 'onlineYouGaveUp' : 'onlineFriendGaveUp');

  function noteOf(saved) {
    if (saved.isOver) return saved.isAsking ? 'again' : 'over';
    if (saved.offer === saved.human) return 'offer';
    return isMyTurn(saved) ? null : 'turn';                // we go on ourselves, so the friend has nothing to do yet
  }

  /* ---------- The pop-ups of the game ---------- */

  let friend = null;       // the saved game with the friend that the pop-up for a new game is open for, or null

  function drawStartButton({ isBusy = false, trouble = null } = {}) {
    find('start-button').disabled = isBusy;
    find('start-button').textContent = t(isBusy ? 'onlineMaking' : trouble ? 'onlineTryAgain' : 'start');
    find('new-problem').hidden = !trouble;
    find('new-problem').textContent = trouble ? t(trouble) : '';
  }

  // Call this when the pop-up for a new game opens, in every mode
  function drawNew(mode, forFriend = null) {
    friend = mode === 'online' ? forFriend : null;
    find('new-title').textContent = friend ? t('onlineOpen', { name: friendName(friend) }) : t(mode === 'online' ? 'onlineInvite' : 'newGame');
    drawStartButton();
  }

  // The start button
  async function startRound(setup) {
    drawStartButton({ isBusy: true });
    try {
      if (friend) await onlineScreen.askRound(friend, setup); else await onlineScreen.invite(setup);
      find('new-dialog').close();
    } catch (trouble) { drawStartButton({ trouble: trouble.message }); }
  }

  // Call this when the menu opens, in every mode
  function drawMenu() {
    find('names-button').hidden = !game.place;
    find('give-up-button').hidden = !game.place || game.isOver || !game.moves.length;
    find('give-up-button').textContent = t('onlineGiveUp');
    find('promise').textContent = t(game.place ? 'onlinePromise' : 'promise');
  }

  function makeMenu() {
    document.querySelector('[data-online-menu]').innerHTML = `
      <button id="names-button" class="plain-button end-button" data-text="onlineNames"></button>
      <button id="give-up-button" class="plain-button end-button"></button>`;
    find('names-button').addEventListener('click', () => {
      find('menu-dialog').close();
      onlineScreen.openNames(game);
    });
    find('give-up-button').addEventListener('click', ({ target }) => {
      if (target.textContent === t('onlineGiveUpSure')) giveUp();
      else target.textContent = t('onlineGiveUpSure');       // this cannot be undone, so it asks for a second tap
    });
  }

  /* ---------- Start ---------- */

  function start(given) {
    screen = given;
    makeMenu();
    onlineScreen.start({
      show: openOnline,
      news: hearNews,
      draw,
      // Keeps the address: that is the invitation
      goHome() {
        clearPlans();
        onlineScreen.leave();
        view = 'home';
        draw();
      },
      openNew: screen.openNew,
      nextSetup: screen.nextSetup,
      isMyTurn,
      describe(saved) {
        if (saved.isOver) return endTitle(saved);
        return `${isMyTurn(saved) ? t('yourTurn') : t('onlineTurnFriend', { name: friendName(saved) })}. ${screen.describeSaved(saved)}`;
      },
      describeSetup: setup => `${screen.describeRules(setup)}. ${t(screen.isFirst(setup) ? 'onlineFriendStarts' : 'onlineYouStart')}.`,
      describeResult: screen.describeResult,
      noteOf
    });
  }

  return { start, say, friendLabel, endTitle, gaveUpText, problem, turnText, drawNew, startRound, drawMenu };
})();

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#friend.
   That makes the Back button of the phone go to the start screen instead of
   closing the game. An online game has its own address, which is also the invitation for the friend. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

const addressOf = name => (name === 'home' ? '' : name === 'online' ? `#online-${game.place.table}` : '#' + name);

function show(name) {
  const hash = addressOf(name);
  if (name !== 'online') onlineScreen.leave();
  else if (view === name && location.hash !== hash) location.replace(hash);    // from one online game to the next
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
  if (name === 'home') onlineScreen.refresh();
}

// Opens the screen that the address asks for. Normally that is the start screen.
function openAddress() {
  const name = location.hash.slice(1), table = invitedTable();
  if (table) onlineScreen.openTable(table);
  else if (name === 'online') { show('home'); onlineScreen.openList(); }      // a shortcut on the home screen can ask for this
  else if (isMode(name)) continueGame(name);
  else show('home');
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  if (location.hash !== addressOf(view)) openAddress();    // otherwise we did this ourselves
});
