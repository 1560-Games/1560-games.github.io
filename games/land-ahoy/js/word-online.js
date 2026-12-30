/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  word-online.js: a friend on another phone, for games with word-screen.js. Both players get the same questions or words
  and play them whenever they like, so nobody has to wait for the other. Who has the most points wins.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". The top of online-turns.js says which files index.html loads.

  How it works: both phones make the same game, because the dice come from a number of the server. A line (see online.js) is
  what a player did, such as the answer that they chose. From the lines, both phones work out how far each player is. Next
  to what the game itself says there are two lines:
    time     the clock of this player is at the end
    resign   this player gives up

  game.js has an object onlineWords. Its functions are about `game`, which is then the game of one of the two players:
    game              the name of the folder
    play(text)        does what a line says, also when it is about the next question. Returns false when that is not
                      allowed, because a line can hold anything. After the last answer the game may not be `finished` yet
    isDone()          is there nothing left to do for this player?
    goOn()            goes on to the next question. game.at says which one that is, counted from 0
    countDone()       how many questions this player answered
    pointsAfter(n)    the points for the first n of them
    howTo(setup)      a sentence for the invitation
  And if it needs them:
    hasLanguage       the words are in one language, the one of who asks for the round
    hear(games, seat, text)   for a line that is also about the game of the friend. Returns true when it was such a line.
                      The games are in the order of the seats
    canAct()          can this player do something now? Normally that is as long as they are not done
    onShow()          the game is on the screen now, and something can be put on top of it
    wakes(text)       does this line give the friend something to do?
  Chance after the start comes from diceNow() in word-game.js, never from Math.random. And in screen.js every move also
  goes to wordOnline.say(), if game.place is there.

  An online game is saved like any other one, and has besides that:
    seed      the number from the server
    friend    the game of your friend, as far as your phone knows it
    done, canAct     two answers, in the order of the seats
    finished  you have seen your last answer. The round can still go on for your friend
*/

const wordOnline = (() => {
  // Does something as if this is the game on the screen. Nothing is saved meanwhile.
  function withGame(other, action) {
    const open = game;
    game = other;
    game.isCopy = true;
    try { return action(); } finally { delete other.isCopy; game = open; }
  }

  function begin({ mode, level, language, seed }) {
    const made = { mode, level, language, seed, hints: 0, seconds: 0, finished: false, won: false };
    return withGame(made, () => Object.assign(made, makeGame(mode, level, diceNow(0), language, { isOnline: true })));
  }

  const canActNow = () => (onlineWords.canAct ? onlineWords.canAct() : !onlineWords.isDone());
  const pointsIn = (played, n = Infinity) => withGame(played, () => onlineWords.pointsAfter(n));

  function hearLine(games, { seat, text }) {
    if (onlineWords.hear?.(games, seat, text)) return;
    withGame(games[seat], () => {
      if (onlineWords.isDone()) return;
      if (text !== 'time') onlineWords.play(text);
      else if (MODES[game.mode].timed) timeUp();
    });
  }

  function follow(saved, lines) {
    const { seat } = saved.place, games = [begin(saved), begin(saved)];
    let ended = null;
    const last = lines.findIndex(line => {
      if (line.text === 'resign') ended = { winner: 1 - line.seat, reason: 'resign' };
      else {
        hearLine(games, line);
        if (games.some(played => !withGame(played, onlineWords.isDone))) return false;
        const [one, two] = games.map(played => pointsIn(played));
        ended = { winner: one === two ? -1 : one > two ? 0 : 1, reason: 'points' };
      }
      return true;
    });
    const { at = 0, seconds, finished } = saved, mine = games[seat];
    // What is left of the round before, such as a clue that this word does not have
    for (const part in saved.friend) if (!(part in mine)) delete saved[part];
    Object.assign(saved, mine, {
      seconds, finished: finished || mine.finished || ended?.reason === 'resign', ended, friend: games[1 - seat],
      done: games.map(played => withGame(played, onlineWords.isDone)), canAct: games.map(played => withGame(played, canActNow))
    });
    // You may already look at the next question. There is no line for that.
    withGame(saved, () => {
      for (let before = -1; game.at < at && game.at !== before;) { before = game.at; onlineWords.goOn(); }
    });
    return last;
  }

  // Your points and those of your friend. As long as you play, those are only for the questions that you had too.
  function pointsOf(saved) {
    const count = saved.isOver || saved.done[saved.place.seat] ? Infinity : withGame(saved, onlineWords.countDone);
    return [pointsIn(saved), pointsIn(saved.friend, count)];
  }

  /* ---------- The open game ---------- */

  const tell = text => onlineScreen.say(text);

  function sayTime() {
    tell('time');
    if (!game.finished) game.seconds = 0;                  // the next round has its own clock
  }

  function open(saved) {
    clearTaps();
    say('');
    game = saved;
    show('online');
    onlineWords.onShow?.();
    showEndNow();
  }

  // The end of the round came while you were not looking, or while you looked at your own result
  function showEndNow() {
    if (!game.isOver || !game.finished || !onlineGames.hasMissedEnd(game)) return;
    if (find('win-dialog').open) fillResult(); else showResult(0);
  }

  function hearNews({ isNewRound }) {
    if (isNewRound) {
      for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
      return open(game);
    }
    if (game.finished) say('');
    draw();
    showEndNow();
  }

  // For the pop-up at the end, see resultNow() in word-screen.js
  function resultNow() {
    const points = pointsOf(game), name = friendName(game);
    if (!game.isOver) return { title: t('onlineReady'), word: String(points[0]), text: `${t('onlineStillPlaying', { name })}. ${t('onlineResultLater', { name })}` };
    onlineScreen.sawEnd();
    return { title: onlineTurns.endTitle(game), word: onlineTurns.pointsText(points), text: [onlineTurns.whyText(game), onlineScreen.score(game)].filter(Boolean).join('. ') };
  }

  // The two players with their points, above the message. word-screen.js calls this after every change.
  function drawPlayers() {
    const { place, isOver, done, friend, finished } = game, box = find('versus');
    box.hidden = !place;
    find('new-button').hidden ||= Boolean(place) && !isOver;                                 // first finish this one, or give up
    onlineScreen.drawButtons();
    find('online-message').hidden = true;
    if (!place) return;
    find('hint-button').hidden = true;                                                       // no secret help against a friend
    const seat = place.seat, points = pointsOf(game), count = withGame(friend, onlineWords.countDone);
    const texts = [t('onlineYou'), friendName(game)], small = ['', done[1 - seat] ? t('onlineAllDone') : t('onlineDone', { n: count })];
    // A name can hold any character, so it goes in as text and never as HTML
    [...box.children].forEach((row, i) => {
      row.querySelector('b').textContent = texts[i];
      row.querySelector('small').textContent = small[i];
      row.querySelector('span').textContent = points[i];
    });
    box.children[1].classList.toggle('here', online.status.here);
    const text = isOver ? (finished ? onlineTurns.endTitle(game) : '') : onlineScreen.trouble() ?? (!place.full ? t('onlineWaiting') : finished ? t('onlineStillPlaying', { name: texts[1] }) : '');
    find('online-message').textContent = text;
    find('online-message').hidden = !text;
  }

  // Questions come in the language that you play in. Words stay in the language that they were chosen in.
  function useLanguageNow() {
    if (!onlineWords.hasLanguage) game.language = language;
  }

  /* ---------- Start ---------- */

  function start() {
    document.querySelector('.controls').insertAdjacentHTML('afterbegin', `
      <div id="versus" class="versus" hidden>${'<p><b></b><small></small><span></span></p>'.repeat(2)}</div>
      <p id="online-message" class="online-message" role="status" hidden></p>`);
    onlineTurns.start({
      game: onlineWords.game,
      deal: ({ language: chosen }, { luck }) => (onlineWords.hasLanguage && !Object.hasOwn(LANGUAGES, chosen) ? null
        : { language: onlineWords.hasLanguage ? chosen : language, seed: luck ?? 0, at: 0, seconds: 0, finished: false }),
      follow, pointsOf,
      show: open,
      news: hearNews,
      clear: clearTaps,
      makeSetup: ({ mode, level }) => ({ mode, level, ...(onlineWords.hasLanguage && { language }) }),
      howTo: onlineWords.howTo,
      aboutMode: mode => t(MODES[mode].about),
      aboutLevel,
      isMyTurn: ({ isOver, canAct, place }) => !isOver && canAct[place.seat],
      waitText: saved => t('onlineStillPlaying', { name: friendName(saved) }),
      noteOf({ canAct, place: { seat, queue } }) {
        return canAct[1 - seat] && (!canAct[seat] || onlineWords.wakes?.(queue[0]?.replace(/^\d+:/, '') ?? '')) ? 'turn' : null;
      }
    });
  }

  return { start, say: tell, sayTime, resultNow, drawPlayers, useLanguageNow };
})();
