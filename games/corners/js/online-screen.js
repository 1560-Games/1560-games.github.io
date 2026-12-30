/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-screen.js: what every game shows the same way when you play online: your friends, the invitation, names, results,
  and four buttons under the board. It adds the pop-ups to the page by itself. The style is in online.css.
  This file is the same in every game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to the games that load it.

  A game for groups also loads online-group-screen.js. This file asks that one for everything that is different then.

  Call onlineScreen.start({ ... }) before useLanguage(), after onlineGames.start(), with:
    show(saved)         put this online game on the screen. From then on `saved` is the open game: online-screen.js
                        changes that same object, so don't make a copy.
    news({ isNewRound })  something changed in the open game: a line, the connection, or a new round. Draw it.
    goHome()            show the start screen
    draw()              draw the page again, for example because a name changed
    openNew(saved)      let the player choose the rules of a new round with this friend, and then call askRound(). Without
                        `saved` it is for a new friend: then call invite()
    nextSetup(saved)    the setup when the player taps "Play another", for example with the colours the other way round
    isMyTurn(saved)
    describe(saved)     one short line for the list, such as "Your turn, 12 moves played"
    describeSetup(setup)    for who got an invitation, such as "Normal chess, and you play black"
    describeResult(result)  one line about a round that is over, such as "Checkmate". See resultOf() in online-games.js.
    noteOf(saved)       one word about our last line, for the notification: 'turn', 'offer', 'over', or your own, see words
    hasComputers(saved) only for groups: is a computer player on turn?
    words(name)         may be left out. Your own notifications: { check: 'CHECK! Anna attacks your king.' }

  The game can use:
    onlineScreen.openList()          your friends and games. For who has none yet, openNew().
    onlineScreen.openTable(table)    for an address with an invitation, see invitedTable() in online.js
    onlineScreen.open(saved)         opens a saved game
    onlineScreen.leave()             call it when another screen comes
    await onlineScreen.invite(setup, options)   makes a table, and shows the link. Throws an error with a key of a text.
                                                options are only for a group, see open() in online.js
    await onlineScreen.askRound(saved, setup)   starts a new round with a friend. Throws one too.
    onlineScreen.say(text)           says a line in the open game
    onlineScreen.drawButtons()       call it when you draw the game
    onlineScreen.trouble()           what is wrong with the connection, as text, or null. Show it instead of the turn.
    onlineScreen.describeAll()       for the start screen: "2 games going on, your turn in 1"
    onlineScreen.refresh()           asks for news about all games. Call it when the start screen opens.
    onlineScreen.sawEnd()            call it when you show the end of a round
    onlineScreen.score(saved)        "You against Anna: 3 won, 1 drawn, 2 lost"
    onlineScreen.openNames(saved)    the pop-up to change the names
*/

document.body.insertAdjacentHTML('beforeend', `
  <dialog id="online-dialog" aria-labelledby="online-title">
    <h2 id="online-title" data-text="onlineList"></h2>
    <ul id="online-list" class="mode-list online-list"></ul>
    <label id="push-option" class="option">
      <input type="checkbox" id="push-on">
      <span><span data-text="pushOption"></span><small data-text="pushOptionAbout"></small></span>
    </label>
    <p id="push-problem" role="status" hidden></p>
    <button id="online-new-button" class="main-button" data-text="onlineInvite"></button>
    <button class="plain-button" data-close-online data-text="onlineClose"></button>
  </dialog>
  <dialog id="names-dialog" aria-labelledby="names-title">
    <h2 id="names-title" data-text="onlineNames"></h2>
    <form id="names-form" method="dialog">
      <label class="name-option"><span id="friend-name-label" data-text="onlineFriendName"></span>
        <input id="friend-name" class="text-field" maxlength="20" autocomplete="off" enterkeyhint="done">
      </label>
      <label class="name-option"><span data-text="onlineGameName"></span>
        <input id="game-name" class="text-field" maxlength="24" autocomplete="off" enterkeyhint="done">
      </label>
      <p id="friend-name-about" class="promise" data-text="onlineFriendNameAbout"></p>
      <button class="main-button" data-text="onlineSave"></button>
    </form>
    <button class="plain-button" data-close-online data-text="onlineClose"></button>
  </dialog>
  <dialog id="invite-dialog" aria-labelledby="invite-title">
    <h2 id="invite-title" data-text="onlineInviteTitle"></h2>
    <p id="invite-about" data-text="onlineInviteAbout"></p>
    <input id="invite-link" class="text-field" readonly data-label="onlineInviteTitle">
    <button id="send-button" class="main-button" autofocus><span role="status" data-text="onlineSend"></span></button>
    <button class="plain-button" data-close-online data-text="onlineClose"></button>
  </dialog>
  <dialog id="join-dialog" aria-labelledby="join-title">
    <h2 id="join-title" data-text="onlineInvited"></h2>
    <p id="join-text" role="status"></p>
    <div id="join-group" hidden></div>
    <button id="join-button" class="main-button"></button>
    <button class="plain-button" data-close-online data-text="onlineClose"></button>
  </dialog>
  <dialog id="together-dialog" aria-labelledby="together-title">
    <h2 id="together-title"></h2>
    <p id="together-news" role="status" hidden></p>
    <dl id="together-facts" class="facts"></dl>
    <div id="together-ranking" hidden></div>
    <p id="together-all" hidden></p>
    <h3 id="together-last" data-text="onlineLast"></h3>
    <ul id="together-list" class="together-list"></ul>
    <p id="together-about" class="promise" data-text="onlineResultsAbout"></p>
    <button class="main-button" data-close-online data-text="onlineClose"></button>
  </dialog>`);

// The buttons come first in the row of buttons under the board
document.querySelector('.tools').insertAdjacentHTML('afterbegin', `
  <button id="invite-button" hidden>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg><span data-text="onlineSend"></span>
  </button>
  <button id="notify-button" hidden>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17v-6a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21.500h4"/></svg><span data-text="pushMe"></span>
  </button>
  <button id="rematch-button" hidden>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/></svg><span data-text="playAnother"></span>
  </button>
  <button id="together-button" hidden>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-7M12 20V4M19 20v-11"/></svg><span data-text="onlineScore"></span>
  </button>`);

const onlineScreen = (() => {
  const part = id => document.getElementById(id);
  const tableOf = saved => saved.place.table;
  const isGroup = saved => isGroupTable(saved.place);
  // Another text in a pop-up. It stays right when the player changes the language.
  function setText(id, key) {
    part(id).dataset.text = key;
    part(id).textContent = t(key);
  }
  let game = null;                                         // what the game gave to start()
  let open = null;                                         // the saved game on the screen, or null
  let shownRound = -1;                                     // the round that the game drew last

  function start(given) {
    game = given;
    onlinePush.start().then(() => {
      if (!onlinePush.isOn) return;
      storeAllWords();                                     // the browser can change its address, and the player the language
      game.draw();
    });
  }

  /* ---------- The open game ---------- */

  function openGame(saved) {
    onlineGames.catchUp(saved);
    onlineGames.keep(saved);
    open = saved;
    shownRound = saved.place.round;
    online.connect(saved.place, hearNews, () => {
      onlineGames.catchUp(saved);                          // the line that goes now has to count already
      return game.noteOf(saved);
    }, () => game.hasComputers?.(saved) ?? false);
    game.show(saved);
    showMissedEnd();
    storeWords(saved);
    onlinePush.clear(tableOf(saved));
  }

  function leave() {
    open = null;
    online.leave();
  }

  function hearNews() {
    keepNames(open.place);
    onlineGames.catchUp(open);
    onlineGames.keep(open);
    const isNewRound = open.place.round !== shownRound;
    shownRound = open.place.round;
    game.news({ isNewRound });
    showMissedEnd();
    if (part('together-dialog').open) drawTogether();
  }

  // Your friend ended the last round, for example by giving up, and started a new one before you looked.
  // When the last round is still on the screen, the game itself shows the end.
  function showMissedEnd() {
    if (open && !open.isOver && onlineGames.hasMissedEnd(open)) openTogether(true);
  }

  function sawEnd() {
    open.seen = open.place.round;
    onlineGames.keep(open);
  }

  function say(text) {
    online.say(text);
    onlineGames.catchUp(open);
    onlineGames.keep(open);
  }

  function drawButtons() {
    const { place, isOver, isAsking } = open ?? {};
    part('invite-button').hidden = !open || place.full || isOver || online.status.gone;
    part('notify-button').hidden = !open || isOver || !onlinePush.canUse || onlinePush.isOn;
    part('rematch-button').hidden = !open || !isOver;
    part('rematch-button').disabled = Boolean(isAsking) || online.status.gone;
    part('together-button').hidden = !open;
  }

  function trouble() {
    const { place, isAsking } = open, { gone, lost } = online.status;
    if (gone) return t('onlineGone');
    if (lost) return t(place.queue.length && !isAsking ? 'onlineUnsent' : 'onlineLost');
    return isAsking ? t('onlineMaking') : null;
  }

  /* ---------- A new round ---------- */

  async function invite(setup, options) {
    openGame(onlineGames.create(await online.open(onlineGames.name, setup, options), setup));
    openInvite();
  }

  // In the open game the new round comes in like any other news. From the list we first wait for the server.
  async function askRound(saved, setup) {
    if (saved === open) {
      // Your friend may have been faster. Then the new round is already there.
      if (!open.isOver || open.isAsking) return;
      online.askRound(setup);
      onlineGames.catchUp(open);
      onlineGames.keep(open);
      return game.draw();
    }
    const { place } = saved;
    try {
      await new Promise((resolve, reject) => {
        online.connect(place, () => {
          onlineGames.catchUp(saved);
          if (!saved.isOver) resolve();
          else if (online.status.lost) reject(new Error(online.status.gone ? 'onlineGone' : 'onlineNoConnection'));
        }, () => 'again');
        online.askRound(setup);
      });
    } catch (problem) {
      online.leave();
      place.queue = [];                                    // the player can try again
      throw problem;
    }
    openGame(saved);
  }

  /* ---------- Invitations ---------- */

  function openInvite() {
    setText('invite-title', isGroup(open) ? 'groupInviteTitle' : 'onlineInviteTitle');
    setText('invite-about', isGroup(open) ? 'groupInviteAbout' : 'onlineInviteAbout');
    part('invite-link').value = inviteLink(tableOf(open));
    part('send-button').firstElementChild.textContent = t('onlineSend');
    part('invite-dialog').showModal();
  }

  let invitation = null;   // { table, setup, people } while the pop-up of an invitation is open. No setup yet: still asking.

  // The table from a link or a notification: one of ours, or an invitation
  async function openTable(table) {
    let saved = onlineGames.find(table);
    if (saved?.place.round >= 0) return openGame(saved);
    game.goHome();
    if (!saved) return showInvitation(table);
    // A friend from another game started this one
    await fetchNews(saved);
    if (saved.place.round >= 0) openGame(saved); else openList();
  }

  async function showInvitation(table) {
    invitation = { table };
    part('join-text').textContent = t('onlineMaking');
    part('join-button').hidden = true;
    if (!part('join-dialog').open) part('join-dialog').showModal();
    try {
      const { game: name, setup, full, people } = await online.ask(table);
      if (invitation?.table !== table) return;             // closed in the meantime
      if (full) throw new Error('onlineFull');
      if (name !== onlineGames.name || !onlineGames.isRight(setup, people?.length)) throw new Error('onlineGone');
      Object.assign(invitation, { setup, people });
      drawInvitation();
    } catch (problem) {
      if (invitation?.table === table) drawInvitation(problem.message);
    }
  }

  // `problem` is a key in online-texts.js
  function drawInvitation(problem = null) {
    const button = part('join-button'), isForGroup = !problem && invitation.people?.length > 2;
    part('join-group').hidden = !isForGroup;
    if (isForGroup) onlineGroupScreen.drawInvitation(part('join-group'), invitation.people);
    part('join-text').textContent = problem ? t(problem) : game.describeSetup(invitation.setup);
    button.hidden = ['onlineFull', 'onlineGone'].includes(problem);
    button.disabled = false;
    button.textContent = t(problem ? 'onlineTryAgain' : 'onlineAccept');
    button.focus();
  }

  async function acceptInvitation() {
    const { table, setup, people } = invitation;
    if (!setup) return showInvitation(table);
    part('join-button').disabled = true;
    try {
      const { place } = await online.join(table, people?.length > 2 ? onlineGroupScreen.typedName(part('join-group')) : undefined), saved = onlineGames.create(place, setup);
      invitation = null;
      part('join-dialog').close();
      openGame(saved);
    } catch (problem) {
      if (invitation) drawInvitation(problem.message);
    }
  }

  /* ---------- Your friends ---------- */

  let removing = null;                                     // the table that disappears after a second tap

  function openList() {
    if (!onlineGames.read().length) return game.openNew();
    removing = null;
    showPushProblem(null);
    drawList();
    if (!part('online-dialog').open) part('online-dialog').showModal();
  }

  const isGoing = ({ isOver }) => !isOver;

  function describeAll() {
    const all = onlineGames.read(), going = all.filter(isGoing), turns = going.filter(game.isMyTurn).length;
    if (!all.length) return t('onlineAbout');
    if (!going.length) return t('onlineFriends', { n: all.length });
    return t('onlineGames', { n: going.length }) + (turns ? ', ' + t('onlineYourTurns', { n: turns }) : '');
  }

  function describe(saved) {
    if (saved.place.round < 0) return t('onlineNotYet');
    if (isGoing(saved) && !saved.group && !saved.place.full && !game.isMyTurn(saved)) return t('onlineWaiting');
    return game.describe(saved);
  }

  const countWords = results => t('onlineCount', countTogether(results));
  const countWordsOf = saved => (isGroup(saved) ? onlineGroupScreen.countWords(saved) : countWords(onlineGames.resultsOf(saved)));
  const score = saved => (isGroup(saved) ? onlineGroupScreen.score(saved) : t('onlineAgainst', { name: friendName(saved), score: countWords(onlineGames.resultsOf(saved)) }));

  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

  function drawList() {
    const games = onlineGames.read();
    part('online-list').innerHTML = games.map(saved => {
      const table = tableOf(saved);
      // Give up first if you want to remove a game that is still going on. Otherwise your friend keeps waiting.
      const canGo = saved.isOver || !saved.place.full || (saved.group && onlineGroupScreen.hasLeft(saved));
      return `<li class="mode ${isGoing(saved) && game.isMyTurn(saved) ? 'my-turn' : ''}">
        <div><h2></h2><p></p><small></small></div>
        <button class="small-button" data-rename="${table}">${icon('M5 19l1-4L16 5l3 3L9 18zM14 7l3 3')}</button>
        ${canGo ? `<button class="small-button" data-remove="${table}">${icon('M5 7h14M10 4h4M7 7l1 13h8l1-13')}</button>` : ''}
        <button class="play" data-table="${table}">${icon('M8 5l11 7-11 7z')}</button>
      </li>`;
    }).join('');
    // A name can hold any character, so it goes in as text and never as HTML
    games.forEach((saved, i) => {
      const row = part('online-list').children[i], name = titleOf(saved) || friendName(saved), results = onlineGames.resultsOf(saved);
      const find = selector => row.querySelector(selector), isRemoving = removing === tableOf(saved);
      find('h2').textContent = name;
      find('p').textContent = isRemoving ? t(isGroup(saved) ? 'groupRemoveSure' : 'onlineRemoveSure') : describe(saved);
      find('small').textContent = results.length && !isRemoving ? countWordsOf(saved) : '';
      find('.play').setAttribute('aria-label', t('onlineOpen', { name }));
      find('[data-rename]').setAttribute('aria-label', t('onlineRename', { name }));
      find('[data-remove]')?.setAttribute('aria-label', t('onlineRemove', { name }));
      find('[data-remove]')?.classList.toggle('sure', isRemoving);
    });
    part('push-option').hidden = !onlinePush.canUse;
    part('push-on').checked = onlinePush.isOn;
    // Browsers on an iPhone can only do this from the home screen
    if (!onlinePush.canUse && /iPhone|iPad/.test(navigator.userAgent)) showPushProblem('pushIPhone');
  }

  function tapList({ target }) {
    const { table, rename, remove } = target.closest('button')?.dataset ?? {}, name = table ?? rename ?? remove;
    if (!name) return;
    const saved = onlineGames.find(name), isSure = removing === remove;
    removing = null;
    if (rename) openNames(saved);
    else if (table) {
      part('online-dialog').close();
      return saved.place.round < 0 ? game.openNew(saved) : openGame(saved);
    } else if (!isSure) removing = remove;                 // the results go too, so we ask for a second tap
    else {
      onlineGames.remove(saved);
      onlinePush.forget(name);
      game.draw();
      if (!onlineGames.read().length) return part('online-dialog').close();
    }
    drawList();
    if (removing) document.querySelector(`[data-remove="${removing}"]`).focus();
  }

  /* ---------- Names ---------- */

  let renamed = null;      // the table that the pop-up is open for

  // In a group you change your own name, and everybody sees it
  function openNames(saved) {
    renamed = tableOf(saved);
    part('game-name').value = titleOf(saved);
    part('friend-name').value = isGroup(saved) ? findPair(renamed).names[saved.place.seat] ?? '' : findPair(renamed).friend;
    setText('friend-name-label', isGroup(saved) ? 'groupMyName' : 'onlineFriendName');
    setText('friend-name-about', isGroup(saved) ? 'groupMyNameAbout' : 'onlineFriendNameAbout');
    part('names-dialog').showModal();
  }

  function saveNames() {
    const pair = findPair(renamed), name = part('friend-name').value.trim();
    if (!pair) return;
    savePair(renamed, { title: part('game-name').value.trim(), ...(!isGroupTable(pair) && { friend: name }) });
    if (isGroupTable(pair)) changeMyName(open && tableOf(open) === renamed ? open : onlineGames.find(renamed), name);
    storeWords(onlineGames.find(renamed));
    if (part('online-dialog').open) drawList();
    game.draw();
  }

  async function changeMyName({ place }, name) {
    if (name === place.names[place.seat]) return;
    try { await online.setName(place, name); } catch { return; }       // no connection: it stays as it was
    onlineGroupScreen.rememberName(name);
    keepNames(place);
    if (part('online-dialog').open) drawList();
    game.draw();
  }

  /* ---------- The results between you ---------- */

  function openTogether(isNews = false) {
    part('together-news').hidden = !isNews;
    drawTogether();
    if (isNews) {
      open.seen = onlineGames.resultsOf(open).at(-1).round;
      onlineGames.keep(open);
    }
    if (!part('together-dialog').open) part('together-dialog').showModal();
  }

  const MOST_SHOWN = 10;
  const askerName = saved => (isGroup(saved) ? onlineGroupScreen.nameOfSeat(saved.place, saved.askedBy) : friendName(saved));

  function drawTogether() {
    const inGroup = isGroup(open), name = friendName(open), results = onlineGames.resultsOf(open), all = findPair(tableOf(open))?.results ?? [];
    const { played, won, drawn, lost, streak, bestStreak } = countTogether(results);
    part('together-title').textContent = inGroup ? name : t('onlineTogether', { name });
    part('together-news').textContent = t('onlineAgain', { name: askerName(open) });
    part('together-facts').hidden = inGroup;
    part('together-ranking').hidden = !inGroup;
    if (inGroup) onlineGroupScreen.drawRanking(part('together-ranking'), open);
    part('together-facts').replaceChildren(...[
      [t('onlineYouWon'), won], [t('onlineDrawn'), drawn], [t('onlineFriendWon', { name }), lost],
      [t('onlinePlayed'), played], [t('onlineStreak'), streak], [t('onlineBestStreak'), bestStreak]
    ].map(([label, value]) => {
      const row = document.createElement('div'), [term, number] = ['dt', 'dd'].map(tag => document.createElement(tag));
      term.textContent = label;
      number.textContent = value;
      row.append(term, number);
      return row;
    }));
    part('together-all').hidden = inGroup || all.length === results.length;
    part('together-all').textContent = t('onlineAllGames', { score: countWords(all) });
    part('together-last').hidden = !results.length;
    setText('together-about', inGroup ? 'groupResultsAbout' : 'onlineResultsAbout');
    const day = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' });
    part('together-list').replaceChildren(...results.slice(-MOST_SHOWN).reverse().map(result => {
      const row = document.createElement('li'), [when, who, how] = ['time', 'b', 'span'].map(tag => document.createElement(tag));
      when.textContent = day.format(new Date(result.date));
      who.textContent = result.ends ? onlineGroupScreen.describeWinners(open, result) : result.result ? t(result.result > 0 ? 'onlineYouWon' : 'onlineFriendWon', { name }) : t('onlineDrawn');
      how.textContent = game.describeResult(result);
      row.append(when, who, how);
      return row;
    }));
  }

  /* ---------- Notifications, see online-push.js ---------- */

  // The words of the notifications, with your own names in them. Does nothing while notifications are off.
  async function storeWords(saved) {
    const name = friendName(saved), table = tableOf(saved);
    const words = Object.fromEntries([['turn', 'pushTurn'], ['offer', 'pushOffer'], ['over', 'pushOver'], ['again', 'onlineAgain'], ['joined', 'pushJoined']]
      .map(([note, key]) => [note, t(key, { name })]));
    const forGroup = typeof onlineGroupScreen === 'undefined' ? {} : onlineGroupScreen.words(saved);
    onlinePush.remember(table, `${t('gameName')}: ${titleOf(saved) || name}`, { ...words, ...forGroup, ...game.words?.(name) });
    if (!await onlinePush.sync(saved.place)) return;
    // The game may have changed in the meantime, so we take the newest version
    const newest = open && tableOf(open) === table ? open : onlineGames.find(table);
    if (!newest) return;
    newest.place.push = saved.place.push;
    onlineGames.update(newest);
  }

  const storeAllWords = () => Promise.all(onlineGames.read()
    .map(saved => storeWords(open && tableOf(open) === tableOf(saved) ? open : saved)));

  // Returns the key of a text when it did not work
  async function switchPush(isWanted) {
    try {
      if (isWanted) await onlinePush.turnOn(); else await onlinePush.turnOff();
    } catch (problem) { return problem.message; }
    storeAllWords();
    return null;
  }

  function showPushProblem(key) {
    part('push-problem').hidden = !key;
    part('push-problem').textContent = key ? t(key) : '';
  }

  /* ---------- News about the games that are not open ---------- */

  const MOST_ASKED = 20;                                   // every question counts for the daily limit of our server
  let lastRefresh = -Infinity;

  async function fetchNews(saved) {
    try {
      if (!await online.look(saved.place) || open) return;
      onlineGames.catchUp(saved);
      onlineGames.update(saved);
    } catch { /* no connection: the list shows what we knew */ }
  }

  // At most once a minute. Also games that are over: your friend may have started a new round.
  async function refresh() {
    const games = onlineGames.read().slice(0, MOST_ASKED);
    if (!games.length || performance.now() - lastRefresh < 60000) return;
    lastRefresh = performance.now();
    await Promise.all(games.map(fetchNews));
    if (open) return;
    if (part('online-dialog').open) drawList();
    game.draw();
  }

  /* ---------- Buttons ---------- */

  for (const button of document.querySelectorAll('[data-close-online]')) {
    button.addEventListener('click', () => button.closest('dialog').close());
  }
  const tap = (id, action) => part(id).addEventListener('click', action);
  tap('online-list', tapList);
  tap('online-new-button', () => { part('online-dialog').close(); game.openNew(); });
  tap('invite-button', openInvite);
  tap('rematch-button', () => askRound(open, game.nextSetup(open)));
  tap('together-button', () => openTogether());
  tap('invite-link', () => part('invite-link').select());
  tap('send-button', async () => {
    if (await sendInvite(tableOf(open), isGroup(open) ? 'groupInviteText' : undefined)) part('send-button').firstElementChild.textContent = t('onlineCopied');
  });
  tap('join-button', acceptInvitation);
  part('join-dialog').addEventListener('close', () => {
    if (!invitation) return;                               // the game started
    invitation = null;
    history.replaceState(null, '', location.pathname + location.search);
  });
  part('names-form').addEventListener('submit', saveNames);
  tap('notify-button', async () => {
    part('notify-button').disabled = true;
    const problem = await switchPush(true);
    part('notify-button').disabled = false;
    if (!open) return;
    game.draw();
    part('message').textContent = t(problem ?? 'pushIsOn');
  });
  part('push-on').addEventListener('change', async () => {
    const box = part('push-on');
    box.disabled = true;
    showPushProblem(await switchPush(box.checked));
    box.disabled = false;
    box.checked = onlinePush.isOn;
  });

  return { start, open: openGame, leave, say, sawEnd, drawButtons, trouble, invite, askRound, openTable, openList, openNames, describeAll, refresh, score, askerName };
})();
