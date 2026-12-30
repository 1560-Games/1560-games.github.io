/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-turns.js: a friend on another phone, for games with word-screen.js or arcade-screen.js. It has what those two kinds
  of games have in common: the row on the start screen, the pop-up that asks for the way to play and the level, the menu,
  and the words. word-online.js and arcade-online.js do the rest, and start it.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  To bring a game online, index.html has a <div class="tools"> under the board, css/online.css after common.css, and:
    online-texts.js, online-turns-texts.js                          after texts.js
    online.js, online-games.js, online-push.js, online-screen.js    after those
    online-turns.js                                                 before word-screen.js or arcade-screen.js
    word-online.js or arcade-online.js                              after that file, before screen.js
  In game.js the ways to play that two friends can play online get `online: true` in MODES, and makeStatistics() adds
  onlineTurns.table(). The top of word-online.js and arcade-online.js says what else a game needs. With `online: ['two']`
  only those levels can be played online.

  A setup is { mode, level, ... }. A saved online game has besides what online-games.js needs:
    ended   null, or { winner, reason }. The winner is a seat, or -1 when nobody wins. The reason is 'resign' when
            somebody gave up.
*/

const onlineTurns = (() => {
  let kind = null;         // what word-online.js or arcade-online.js gave to start()
  let friend = null;       // the saved game that the pop-up for a new game is open for, or null for a new friend
  let mode = null;         // the way to play that is chosen there

  const modes = () => Object.keys(MODES).filter(name => MODES[name].online);
  const levelsOf = name => (Array.isArray(MODES[name].online) ? MODES[name].online : Object.keys(MODES[name].levels));

  /* ---------- Words ---------- */

  // Where the levels are different rules, the name of the rules says enough
  const describeRules = ({ mode, level }) => (levelsOf(mode).length === 1 ? t(mode) : MODES[mode].picksRules ? t(level) : `${t(mode)}, ${t(level)}`);

  function endTitle(saved) {
    const { winner } = saved.ended;
    if (winner < 0) return t('onlineDraw');
    return winner === saved.place.seat ? t('onlineYouWin') : t('onlineWins', { name: friendName(saved) });
  }

  const gaveUpText = isFriend => t(isFriend ? 'onlineFriendGaveUp' : 'onlineYouGaveUp');
  const whyText = ({ ended: { winner, reason }, place }) => (reason === 'resign' ? gaveUpText(winner === place.seat) : '');

  // Your points and those of your friend
  const pointsText = points => points.map(kind.showPoints ?? String).join(' \u2013 ');

  /* ---------- The start screen and the address ---------- */

  const homeRow = () => `<li class="mode">
      <div><h2>${t('online')}</h2><p>${onlineScreen.describeAll()}</p></div>
      <button class="play" data-play="online" aria-label="${t('playMode', { name: t('online') })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;

  // An online game has its own address, and that is also the invitation for the friend
  const address = () => `#online-${game.place.table}`;

  // Call this first in show()
  function beforeShow(name) {
    if (name !== 'online') onlineScreen.leave();
    else if (view === name && location.hash !== address()) location.replace(address());     // from one friend to the next
  }

  // Returns true when the address asks for an online game, or for the list of friends
  function openAddress() {
    const table = invitedTable();
    if (table) onlineScreen.openTable(table);
    else if (location.hash === '#online') { show('home'); onlineScreen.openList(); }        // a shortcut on the home screen can ask for this
    else return false;
    return true;
  }

  /* ---------- The pop-up for a new game ---------- */

  function openChoice(forFriend = null) {
    friend = forFriend;
    mode = friend?.mode && modes().includes(friend.mode) ? friend.mode : modes()[0];
    drawChoice();
    find('online-choice').showModal();
  }

  function drawChoice() {
    find('online-choice-title').textContent = friend ? t('onlineOpen', { name: friendName(friend) }) : t('onlineInvite');
    find('online-mode-option').hidden = modes().length === 1;
    find('online-mode').innerHTML = modes().map(name => `<option value="${name}" ${name === mode ? 'selected' : ''}>${t(name)}</option>`).join('');
    find('online-mode-about').textContent = kind.aboutMode(mode);
    find('online-levels').innerHTML = levelsOf(mode).map(level =>
      `<button data-level="${level}"><b>${t(levelsOf(mode).length > 1 ? level : 'onlineStart')}</b><small>${levelsOf(mode).length > 1 ? kind.aboutLevel(mode, level) : ''}</small></button>`).join('');
    showProblem('');
  }

  function showProblem(text) {
    find('online-problem').textContent = text;
    find('online-problem').hidden = !text;
  }

  async function startRound(level) {
    const setup = kind.makeSetup({ mode, level }, friend), buttons = find('online-levels').querySelectorAll('button');
    showProblem(t('onlineMaking'));
    for (const button of buttons) button.disabled = true;
    try {
      if (friend) await onlineScreen.askRound(friend, setup); else await onlineScreen.invite(setup);
      find('online-choice').close();
    } catch (problem) {
      showProblem(t(problem.message));
      for (const button of buttons) button.disabled = false;
    }
  }

  /* ---------- The menu ---------- */

  function drawMenu() {
    const { place, isOver } = game;
    find('names-button').hidden = !place;
    find('give-up-button').hidden = !place || isOver;
    find('give-up-button').textContent = t('onlineGiveUp');
    find('online-how').hidden = !place;
    find('online-how').textContent = place ? kind.howTo(game) : '';
    document.querySelector('#menu-dialog .promise').textContent = t(place ? 'onlinePromise' : 'promise');
    // Some rules are only for two people with one phone (data-phone="one"), others for each their own ("two")
    for (const rule of document.querySelectorAll('#menu-dialog [data-phone]')) if (rule.dataset.phone !== (place ? 'two' : 'one')) rule.hidden = true;
  }

  function addToPage() {
    document.body.insertAdjacentHTML('beforeend', `
      <dialog id="online-choice" aria-labelledby="online-choice-title">
        <h2 id="online-choice-title"></h2>
        <label id="online-mode-option" class="name-option"><span data-text="onlineKind"></span>
          <select id="online-mode" class="text-field"></select></label>
        <small id="online-mode-about"></small>
        <div id="online-levels" class="level-list"></div>
        <p id="online-problem" role="status" hidden></p>
        <button class="plain-button" data-text="cancel"></button>
      </dialog>`);
    document.querySelector('#menu-dialog .promise').insertAdjacentHTML('beforebegin', `
      <p id="online-how"></p>
      <div data-online-menu><button id="names-button" class="plain-button" data-text="onlineNames"></button>
        <button id="give-up-button" class="plain-button"></button></div>`);
    find('online-mode').addEventListener('change', ({ target }) => { mode = target.value; drawChoice(); });
    find('online-levels').addEventListener('click', ({ target }) => {
      const button = target.closest('button');
      if (button) startRound(button.dataset.level);
    });
    find('online-choice').querySelector('.plain-button').addEventListener('click', () => find('online-choice').close());
    find('menu-button').addEventListener('click', drawMenu);
    find('names-button').addEventListener('click', () => {
      find('menu-dialog').close();
      onlineScreen.openNames(game);
    });
    find('give-up-button').addEventListener('click', ({ target }) => {
      if (target.textContent !== t('onlineGiveUpSure')) { target.textContent = t('onlineGiveUpSure'); return; }
      find('menu-dialog').close();
      if (game.isOver) return;                             // your friend was faster
      onlineScreen.say('resign');
      kind.news({ isNewRound: false });
    });
  }

  /* ---------- Statistics ---------- */

  function countResult({ mode, ended: { winner }, place: { seat } }) {
    const result = winner < 0 ? 'drawn' : winner === seat ? 'won' : 'lost';
    save(STATISTICS_KEY, [...readStatistics(), { mode: 'online', level: mode, result, date: new Date().toISOString() }]);
  }

  // The finished games that were not online. The totals of the statistics page are about those.
  const otherGames = () => readStatistics().filter(({ mode }) => mode !== 'online');

  // For the statistics page: how the games with friends online ended
  function table() {
    const games = readStatistics().filter(({ mode }) => mode === 'online');
    return {
      title: t('online'), columns: ['won', 'drawn', 'lost'],
      rows: modes().map(name => {
        const count = { won: 0, drawn: 0, lost: 0 };
        for (const { level, result } of games) if (level === name) count[result]++;
        return { name: t(name), count };
      })
    };
  }

  /* ---------- Start ----------
     word-online.js and arcade-online.js give:
       game                   the name of the folder of the game
       deal(setup, { seat, mySeat, luck })     as in online-games.js. The mode and the level are already right
       follow(saved, lines)   as in online-games.js. It also sets `ended`
       pointsOf(saved)        [yours, those of your friend]
       showPoints(points)     may be left out: how to write a number of points
       show(saved)            opens this game, and shows it
       news({ isNewRound })   something changed in the open game
       clear()                stops everything that would still move or happen
       makeSetup({ mode, level }, saved)       the setup of a new round, after the round `saved` if there was one
       howTo(setup)           a sentence for the menu and the invitation
       aboutMode(mode), aboutLevel(mode, level)
       isMyTurn(saved), waitText(saved)        and what it says when it is not your turn
       noteOf(saved)          for a line in the middle of a round, see online-screen.js */
  function start(given) {
    kind = given;
    addToPage();
    onlineGames.start({
      game: kind.game,
      key: STORAGE_NAME + '.online',                       // do not change after release, see STORAGE_NAME
      deal(setup, info) {
        if (!modes().includes(setup.mode) || !levelsOf(setup.mode).includes(setup.level)) return null;
        const own = kind.deal(setup, info);
        return own && { mode: setup.mode, level: setup.level, ended: null, ...own };
      },
      follow: kind.follow,
      resultOf(saved) {
        const { ended: { winner, reason }, place: { seat }, mode, level } = saved;
        return { result: winner < 0 ? 0 : winner === seat ? 1 : -1, mode, level, reason, points: kind.pointsOf(saved) };
      },
      onResult: countResult
    });
    onlineScreen.start({
      show: kind.show,
      news: kind.news,
      draw,
      // Keeps the address: that is the invitation
      goHome() {
        kind.clear();
        onlineScreen.leave();
        view = 'home';
        draw();
      },
      openNew: openChoice,
      nextSetup: saved => kind.makeSetup(saved, saved),
      isMyTurn: kind.isMyTurn,
      describe: saved => `${describeRules(saved)}: ${saved.isOver ? endTitle(saved) : kind.isMyTurn(saved) ? t('onlineYourMove') : kind.waitText(saved)}`,
      describeSetup: setup => `${describeRules(setup)}. ${kind.howTo(setup)}`,
      describeResult: ({ mode, level, result, reason, points }) =>
        `${describeRules({ mode, level })}. ${reason === 'resign' ? gaveUpText(result > 0) : pointsText(points)}`,
      noteOf(saved) {
        if (saved.isOver) return saved.isAsking ? 'again' : 'over';
        return kind.noteOf(saved);
      }
    });
  }

  return { start, homeRow, address, beforeShow, openAddress, openChoice, endTitle, whyText, pointsText, table, otherGames };
})();
