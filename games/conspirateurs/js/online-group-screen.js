/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-group-screen.js: what you see when more than two players play online: the waiting room, a vote, being away, the names
  and the ranking. The rules are in online-group.js, the words in online-group-texts.js and the style in online-group.css.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after online-screen.js.

  A round has a group when `saved.group` is there. Two friends with computer players also have one. The page needs
  <main id="game"> with .controls and #menu-dialog's #resign-button, as in the games with board-match.js.

  Call onlineGroupScreen.start({ ... }) once, with:
    say(text)              says a line in the open game, and shows what it does
    turnSeat(saved)        the seat that is on turn, or null
    turnSeats(saved)       may be left out: all seats that are on turn, when more players can do something at the same time
    labelOf(saved, seat)   what to call a seat without a name, such as "Red"
    markOf(saved, seat)    the CSS class with the colour of that seat
    hasTeams(saved)        do players 0 and 2 play against 1 and 3?
  Then these are for the game:
    draw(saved)            draws the waiting room and the votes. Call it whenever you draw. Null: no online game.
    tend(saved)            says what this phone must say by itself, such as that everybody is here. Call it after all news.
    nameOf(saved, seat)    "You", the name of a friend, or the label
    noteOf(saved, seat)    a few words next to that name, such as "online now", or ''
    isTaken(saved, seat)   does somebody have this seat?
    readMyName()           the name you typed last time
    playComputers(saved, { isOpen, isTurn, choose })
                           does the moves of the computer players. Call it after all news. isOpen(): is this game still on the
                           screen? isTurn(): is a computer player on turn, after the newest line? choose() promises
                           { line, note }: what to say, and who gets a notification, see online.connect()
    restart()              call it when a game comes on the screen, before playComputers()
*/

const onlineGroupScreen = (() => {
  const part = id => document.getElementById(id);
  const NAME_KEY = 'playfield.online.name';                // do not change after release
  let game = null;                                         // what the game gave to start()

  const nameField = id => `<label class="name-option"><span data-text="groupMyName"></span>
      <input id="${id}" class="text-field" maxlength="20" autocomplete="off" enterkeyhint="done"></label>
    <p class="promise" data-text="groupMyNameAbout"></p>`;

  function start(given) {
    game = given;
    part('game').insertAdjacentHTML('beforeend', '<section id="waiting-room" class="waiting-room" hidden></section>');
    part('game').querySelector('.controls').insertAdjacentHTML('afterbegin', '<section id="vote-panel" class="vote-panel" hidden></section>');
    part('resign-button').insertAdjacentHTML('beforebegin', '<button id="away-button" class="plain-button" data-text="groupAway"></button>');
    document.body.insertAdjacentHTML('beforeend', `
      <dialog id="away-dialog" aria-labelledby="away-title">
        <h2 id="away-title" data-text="groupAway"></h2>
        <p data-text="groupAwayAbout"></p>
        <div id="away-days" class="away-days"></div>
        <button class="plain-button" data-text="onlineClose"></button>
      </dialog>`);
    part('away-dialog').lastElementChild.addEventListener('click', () => part('away-dialog').close());
    part('away-button').addEventListener('click', () => {
      part('menu-dialog').close();
      part('away-days').innerHTML = Array.from({ length: onlineGroup.MOST_DAYS_AWAY }, (_, i) => `<button data-days="${i + 1}">${t('groupDays', { n: i + 1 })}</button>`).join('');
      part('away-dialog').showModal();
    });
    part('away-days').addEventListener('click', ({ target }) => {
      const { days } = target.closest('button')?.dataset ?? {};
      if (!days) return;
      part('away-dialog').close();
      game.say('away ' + days);
    });
    for (const id of ['waiting-room', 'vote-panel']) {
      part(id).addEventListener('click', ({ target }) => {
        const line = target.closest('button')?.dataset.line;
        if (line) game.say(line);
      });
    }
    // The end of a vote comes without news from the server
    setInterval(() => { if (shown?.group && !document.hidden) { tend(shown); draw(shown); } }, 30000);
  }

  /* ---------- Names ---------- */

  const readMyName = () => load(NAME_KEY) ?? '';
  const rememberName = name => save(NAME_KEY, name);

  // The names in a group are known by its table, so also before a round starts
  const givenName = (place, seat) => findPair(place.table)?.names?.[seat] || '';

  function nameOfSeat(place, seat) {
    return seat === place.seat ? t('you') : givenName(place, seat) || t('playerNumber', { n: seat + 1 });
  }

  function nameOfGroup(place) {
    const { title, names = [] } = findPair(place.table) ?? {};
    return title || names.filter((name, seat) => name && seat !== place.seat).join(', ') || t('groupOf', { n: place.seats });
  }

  function nameOf(saved, seat) {
    const { place } = saved, isFriend = seat < (place.seats ?? 2);
    if (seat === place.seat) return t('you');
    if (isFriend && !isGroupTable(place) && saved.group.state[seat] !== 'computer') return friendName(saved);
    return (isFriend && givenName(place, seat)) || game.labelOf(saved, seat);
  }

  const time = (at, options) => new Intl.DateTimeFormat(language, options).format(at);
  const day = at => time(at, { day: 'numeric', month: 'short' });
  const moment = at => time(at, { weekday: 'long', hour: 'numeric', minute: '2-digit' });

  function noteOf({ group, place }, seat) {
    const kind = group.state[seat];
    if (!group.isStarted) return '';
    if (kind !== 'person') return t('groupComputer');
    if (group.awayUntil[seat] > online.now()) return t('groupAwayUntil', { date: day(group.awayUntil[seat]) });
    return seat !== place.seat && online.status.seatsHere[seat] ? t('onlineNow') : '';
  }

  /* ---------- The waiting room and the votes ---------- */

  let shown = null;                                        // the saved game that we drew last

  const isWaiting = saved => Boolean(saved?.group) && !saved.group.isStarted;
  const hasLeft = ({ group, place }) => ['left', 'out'].includes(group.state[place.seat]);
  const isTaken = ({ place }, seat) => seat === place.seat || (isGroupTable(place) ? typeof findPair(place.table)?.names?.[seat] === 'string' : seat < (place.seats ?? 2) && place.full);

  // Only what changed goes on the page, so that a button keeps the focus
  function fill(id, html) {
    const box = part(id);
    if (box.dataset.shown !== html) box.innerHTML = box.dataset.shown = html;
    box.hidden = !html;
  }
  // Names of people go into HTML, so without signs that mean something there
  const safe = text => text.replace(/[&<>"]/g, sign => `&#${sign.charCodeAt()};`);
  const button = (line, text, isMain = true, pressed = null) =>
    `<button class="${isMain ? 'go-on' : 'go-on quiet'}" data-line="${line}" ${pressed === null ? '' : `aria-pressed="${pressed}"`}>${text}</button>`;

  function draw(saved) {
    shown = saved;
    const isOpen = isWaiting(saved);
    part('game').classList.toggle('is-waiting', isOpen);
    fill('waiting-room', isOpen ? waitingHtml(saved) : '');
    fill('vote-panel', saved?.group && !isOpen ? voteHtml(saved) : '');
  }

  function waitingHtml(saved) {
    const { group: { order, seats }, place } = saved, everyone = order.filter(seat => seat < seats).sort((one, other) => one - other);
    const here = everyone.filter(seat => isTaken(saved, seat)), nameIn = seat => (seat >= seats ? t('computer') : isTaken(saved, seat) ? nameOf(saved, seat) : t('groupFree'));
    const two = (one, other) => t('twoNames', { one: nameIn(order[one]), two: nameIn(order[other]) });
    const hasTeams = game.hasTeams(saved);
    // The next order of 0, 1, 2, 3 in which seat 0 has another partner
    const next = { 1: [0, 1, 2, 3], 2: [0, 1, 3, 2], 3: [0, 2, 1, 3] }[order[2]];
    return `<h2>${t('groupWaiting', { n: here.length, all: seats })}</h2>
      <ul>${order.map(seat => `<li class="${seat < seats && isTaken(saved, seat) ? '' : 'free'}"><i class="mark ${game.markOf(saved, seat)}"></i><b>${safe(nameIn(seat))}</b></li>`).join('')}</ul>
      ${hasTeams ? `<p>${safe(t('groupTeams', { one: two(0, 2), two: two(1, 3) }))}</p>` : ''}
      ${hasTeams && place.seat === 0 ? button('order ' + next, t('groupOtherTeams'), false) : ''}
      ${place.seat === 0 ? button('start ' + here, t('groupStart')) + `<p>${t('groupStartLate')}</p>` : `<p>${safe(t('groupStartWait', { name: nameOf(saved, 0) }))}</p>`}`;
  }

  function voteHtml(saved) {
    const { group, place: { seat }, isOver } = saved, { vote, state } = group, now = online.now(), turn = game.turnSeat(saved);
    if (isOver) return '';
    if (state[seat] === 'left') return `<p>${t('groupLeft')}</p>`;
    if (state[seat] === 'out') return group.returned[seat] ? `<p>${t('groupOutForGood')}</p>` : `<p>${t('groupOut')}</p>${button('back', t('groupBack'))}`;
    if (!onlineGroup.isPerson(group, seat)) return '';
    if (vote) {
      const when = moment(onlineGroup.voteEnd(group)), name = nameOf(saved, vote.about), mine = vote.votes[seat];
      if (vote.about === seat) return `<p>${t('groupVoteYou', { when })}</p>`;
      return `<p>${safe(t('groupVoteAbout', { name, when, ...onlineGroup.countVotes(group) }))}</p>
        <div>${button('yes', t('groupYes'), false, mine === true)}${button('no', t('groupNo'), false, mine === false)}</div>`;
    }
    if (turn === null || turn === seat || !onlineGroup.isPerson(group, turn) || now < onlineGroup.voteFrom(group, turn)) return '';
    return `<p>${safe(t('groupSilent', { name: nameOf(saved, turn) }))}</p>${button('vote ' + turn, t('groupVoteStart'), false)}`;
  }

  // Every phone may say these. The server takes only one of them, because they are for one place in the list of lines.
  function tend(saved) {
    const { group, place, isOver } = saved, trySay = (text, note) => online.trySay(online.countLines(place), text, note);
    if (!group || isOver) return;
    const everyone = Array.from({ length: group.seats }, (_, seat) => seat);
    if (!group.isStarted) {
      if (place.full) trySay('start ' + everyone, { note: 'turn', to: game.turnSeats?.(saved) ?? [game.turnSeat(saved)] });
    } else if (group.state[place.seat] === 'computer') trySay('here');
    else if (group.vote && online.now() >= onlineGroup.voteEnd(group)) trySay('time');
  }

  /* ---------- The computer players ----------
     Every phone can do their moves. The one that spoke last goes first, and the others help when it stays silent. */

  const wait = time => new Promise(resolve => setTimeout(resolve, time));
  let busyWith = null;                                     // the table and the number of lines for which we are looking for a move

  async function playComputers(saved, { isOpen, isTurn, choose }) {
    const { place } = saved, count = online.countLines(place), name = `${place.table}/${count}`;
    if (busyWith === name || place.queue.length || !isTurn()) return;
    busyWith = name;
    const isGone = () => busyWith !== name || !isOpen() || count !== online.countLines(place);
    const speaker = place.lines.at(-1)?.seat ?? saved.askedBy;
    if (speaker !== place.seat) await wait(3000 + 1000 * place.seat);
    if (!isGone()) {
      const { line, note } = await choose();
      if (!isGone()) {
        online.trySay(count, line, note);
        await wait(5000);                                  // no answer: we try again
      }
    }
    if (busyWith !== name) return;
    busyWith = null;
    if (isOpen()) playComputers(saved, { isOpen, isTurn, choose });
  }

  // The game comes on the screen again: don't wait for what we did before
  const restart = () => { busyWith = null; };

  function drawMenu(saved) {
    const { group, place } = saved, isMine = Boolean(group) && !saved.isOver && onlineGroup.isPerson(group, place.seat);
    part('away-button').hidden = !isMine || group.awayUntil[place.seat] > 0;
    if (!group) return;
    part('resign-button').hidden = !isMine;
    part('promise').textContent = t(isGroupTable(place) ? 'groupPromise' : 'onlinePromise');
  }

  /* ---------- Invitations ---------- */

  function drawInvitation(box, people) {
    const names = people.filter(Boolean).map(({ name }, i) => name || t('playerNumber', { n: i + 1 }));
    box.innerHTML = `<p>${safe(t('groupAlready', { names: names.join(', ') }))}</p>${nameField('join-name')}`;
    for (const element of box.querySelectorAll('[data-text]')) element.textContent = t(element.dataset.text);
    part('join-name').value = readMyName();
  }

  // The name in the pop-up. We remember it for the next group.
  function typedName(box) {
    const name = box.querySelector('input').value.trim();
    rememberName(name);
    return name;
  }

  /* ---------- Results ---------- */

  const winnersOf = ({ ends }) => ends.map((end, seat) => (end === 'won' ? seat : -1)).filter(seat => seat >= 0);

  // "You won", "Anna and Bert", "The computer won"
  function describeWinners({ place }, result) {
    const winners = winnersOf(result), others = winners.filter(seat => seat !== place.seat);
    const name = isGroupTable(place) ? others.map(seat => nameOfSeat(place, seat)).join(', ') : friendName({ place });
    if (!winners.length) return t(result.ends.includes('drawn') ? 'onlineDrawn' : 'groupComputerWon');
    if (!winners.includes(place.seat)) return t('onlineFriendWon', { name });
    return others.length ? t('groupYouTogether', { name }) : t('onlineYouWon');
  }

  const rankingOf = saved => onlineGroup.rank(onlineGames.resultsOf(saved), saved.place.seats);

  function countWords(saved) {
    const results = onlineGames.resultsOf(saved), { won } = rankingOf(saved).find(({ seat }) => seat === saved.place.seat);
    return t('groupCount', { n: results.length, won });
  }

  const score = saved => t('groupStanding', { list: rankingOf(saved).map(({ seat, won }) => `${nameOfSeat(saved.place, seat)} (${won})`).join(', ') });

  function drawRanking(box, saved) {
    const rows = rankingOf(saved), hasUnfinished = rows.some(({ unfinished }) => unfinished);
    const cells = values => values.map(value => `<td>${value}</td>`).join('');
    box.innerHTML = `<table class="results ranking">
      <thead><tr><td></td>${['groupWon', 'groupPlayed', ...(hasUnfinished ? ['groupUnfinished'] : [])].map(key => `<th scope="col">${t(key)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(({ seat, won, played, unfinished, place }) =>
        `<tr><th scope="row">${place}. ${safe(nameOfSeat(saved.place, seat))}</th>${cells([won, played, ...(hasUnfinished ? [unfinished] : [])])}</tr>`).join('')}</tbody></table>`;
  }

  // The words of the notifications. In a group we don't know which of the others was the last one to play.
  const words = saved => ({
    vote: t('groupPushVote'),
    poll: t('groupPushPoll'),
    ...((isGroupTable(saved.place) || saved.group) && { turn: t('groupPushTurn') }),
    ...(isGroupTable(saved.place) && { again: t('groupPushAgain'), joined: t('groupPushJoined') })
  });

  return { start, draw, tend, playComputers, restart, drawMenu, nameOf, nameOfSeat, nameOfGroup, noteOf, isTaken, hasLeft, nameField, readMyName, rememberName, typedName,
    drawInvitation, describeWinners, countWords, score, drawRanking, words };
})();
