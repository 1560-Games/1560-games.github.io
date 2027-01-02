/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online.js: playing with one or more friends, each on their own phone. Any game in turns can use it.
  This file is the same in every game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to the games that load it.

  The parts, in the order in which a game loads them after its own texts.js:
    online-texts.js   the words
    online.js         the conversation with our server
    online-games.js   the saved online games, your friends, and the results between the two of you
    online-push.js    the notifications
    online-screen.js  the list, the invitation, the names and the results on the screen. Its style is online.css.
  A new game starts at the top of online-games.js and online-screen.js. Chess is the example. A game with board-match.js
  needs much less, see the top of board-match-online.js.
  A table can also have three or more seats. Then we call it a group. A game for groups loads these too:
    online-group.js, online-group-texts.js, online-group-screen.js and online-group.css, see the top of online-group.js.

  How it works: every pair or group of friends has a "table" on our server (source/relay/tables.js on GitHub). That is a list of
  lines, such as "e2e4", in the order in which they were said. All phones read the same list and work out
  the game from it. The server doesn't know the rules. So a game must skip every line that is not allowed at
  that moment: then all phones always show the same, and cheating with a wrong move does not work.

  One link is enough for ever: the table stays, and the friends play one round after another there. A round is one
  game from start to end. Round 0 begins with the table. This line starts the next one:
    new chess {"color":1}    the game, and its setup: who begins, which rules...
  The lines of round 3 look like "3:e2e4", and those of round 0 like "e2e4". So a line that comes too late never lands
  in the wrong round. Because the game stands in the line too, one pair can play different games at one table: every game
  keeps its own copy of the place, and only gets the rounds of its own.

  A game keeps this object, its "place", with its saved game:
    { table, key, seat, seats, names, game, lines, queue, full, round, opened, skipped, luck }
      table   the name of the table, also the last part of the link you send to your friend
      key     proves that this seat is ours. Never show it.
      seat    0 for who made the table, 1 for the friend, and so on
      seats   how many there are. Tables from before 31 December 2026 don't have it, and those are for two.
      names   for every seat the name that this player typed, or null when nobody sits there. Only for groups.
      game    the name of this game, such as 'chess'
      lines   what was said, without what this game no longer needs: [{ seat, text, luck, at }]
              `luck` is a number from 0 to 4294967295 that the server drew when it got the line, for dice and cards.
              Nobody knows it before. Lines from before 30 December 2026 don't have it.
              `at` is when the server got the line, in milliseconds. Lines that this phone got before 31 December 2026 don't
              have it.
      queue   what we said and the server did not confirm yet, for example without internet
      full    are all seats taken?
      round   the number of the round that we play now. -1: the pair did not play this game yet.
      skipped, opened   how many lines we threw away, and how many rounds were started in those
      luck    the number that the server drew for round 0. Later rounds have the one of the line that started them.

  The functions:
    await online.open('chess', setup, { seats, name })   makes a table. `setup` is a small object that the friend gets too.
                                           `seats` is for how many people, normally 2. `name` is your name for a group.
    await online.ask(table)                what an invitation is about: { game, setup, full, people }, see tables.js
    await online.join(table, name)         takes the next free seat: { place, setup }, where place is the object above
    await online.setName(place, name)      changes your name in a group
    await online.look(place)               fetches new lines once, for a list of games. True if there was something new.
    online.connect(place, onNews, noteOf, hasComputers)
                                           stays connected. Calls onNews() after every change, then you save and draw.
                                           noteOf() gives one word about our last line, such as 'turn' or 'check'. The
                                           notification of the friend uses it, see online-push.js. Null: no notification.
                                           In a group it gives { note, to }, where `to` is a list of seats.
                                           hasComputers() is only for groups: is a computer player on turn?
    online.say(text)                       adds a line to our round, at the table we are connected to
    online.askRound(setup)                 asks for a new round there
    online.trySay(count, text, note)       adds a line only if the table has `count` lines at that moment, and forgets it when
                                           somebody was faster. For the computer players: every phone can do their moves.
    online.countLines(place)               how many lines the table has, as far as we know
    online.now()                           the time of the server. Our own clock can be wrong.
    online.leave()                         stops the connection
    await online.setPush(place, push)      where to send our notifications, only for online-push.js
  When something goes wrong, those with `await` throw an error whose `message` is a key in online-texts.js.
*/

const ONLINE_SERVER = 'https://1560-comments.1560-games.workers.dev/play';

/* ---------- Rounds ---------- */

const makePlace = known => ({ full: true, seats: 2, names: [], lines: [], queue: [], round: 0, opened: 0, skipped: 0, ...known });

// Reads "new chess {...}". Returns null for any other line.
function readNewRound(text) {
  const [, game, data] = text.match(/^new ([a-z0-9-]{1,30}) (\{.*\})$/) ?? [];
  if (!game) return null;
  try { return { game, setup: JSON.parse(data) }; } catch { return null; }
}

// The lines that matter for this game, our own waiting ones at the end. There are two kinds:
//   { seat, text, luck, isWaiting }          something said in this round
//   { seat, setup, luck, isWaiting, round }  a player wants to start a new round of this game
// `before` is how many lines the table had before this one.
function onlineLines({ lines, queue, seat, game, round, opened, skipped }) {
  const all = [...lines, ...queue.map(text => ({ seat, text, isWaiting: true }))], ours = [];
  all.forEach(({ text, isWaiting = false, ...line }, i) => {
    const asked = readNewRound(text), before = skipped + i;
    if (asked) {
      opened++;                                            // also for another game: both phones must count the same
      if (asked.game === game) ours.push({ ...line, isWaiting, before, setup: asked.setup, round: opened });
      return;
    }
    const [, number = 0, said] = text.match(/^(?:(\d{1,5}):)?(.*)$/s);
    if (Number(number) === round) ours.push({ ...line, isWaiting, before, text: said });
  });
  return ours;
}

// Throws away the first lines of a place, until the table has `count` lines before the ones that stay
function dropLines(place, count) {
  const dropped = place.lines.splice(0, count - place.skipped);
  place.skipped += dropped.length;
  place.opened += dropped.filter(({ text }) => readNewRound(text)).length;
}

// Goes on to a new round. `line` is one of the second kind above, and must not be waiting any more.
function enterRound(place, { round, before }) {
  dropLines(place, before + 1);
  place.round = round;
  place.queue = place.queue.filter(text => readNewRound(text)?.game !== place.game);   // we both asked: one is enough
}

const online = (() => {
  // 22 random characters: nobody can guess them
  const makeKey = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))))
    .replaceAll('+', '-').replaceAll('/', '_').slice(0, 22);

  const PROBLEMS = { 403: 'onlineGone', 404: 'onlineGone', 409: 'onlineFull', 429: 'onlineBusy' };

  async function request(address, { body, key } = {}) {
    let answer, result;
    try {
      answer = await fetch(ONLINE_SERVER + address, {
        method: body ? 'POST' : 'GET',
        headers: { ...(body && { 'Content-Type': 'application/json' }), ...(key && { Authorization: `Bearer ${key}` }) },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(10000)
      });
      result = await answer.json();
    } catch { throw new Error('onlineNoConnection'); }
    if (!answer.ok) throw new Error(PROBLEMS[answer.status] ?? 'onlineNoConnection');
    return result;
  }

  // How many lines does the table have, as far as we know?
  const countLines = ({ skipped, lines }) => skipped + lines.length;

  // Takes over who sits at the table. Returns true if that is news.
  function meet(place, { full, people }) {
    const names = people?.length > 2 ? people.map(one => one && one.name) : [];
    const isNews = full !== place.full || names.join('\n') !== (place.names ?? []).join('\n');
    Object.assign(place, { full, names });
    return isNews;
  }

  async function open(game, setup, { seats = 2, name } = {}) {
    const key = makeKey(), { table, luck } = await request('', { body: { game, setup, key, seats, name } });
    const names = seats > 2 ? Array.from({ length: seats }, (_, seat) => (seat ? null : name ?? '')) : [];
    return makePlace({ table, key, seat: 0, seats, names, game, luck, full: false });
  }

  const setPush = ({ table, key }, push) => request('/' + table, { body: { key, push } });

  const ask = table => request('/' + table);

  // When the answer gets lost, a second try with the same key still works. So we remember the key.
  const triedKeys = {};
  async function join(table, name) {
    const key = triedKeys[table] ??= makeKey();
    const { game, setup, luck, full = true, seat = 1, people } = await request('/' + table, { body: { key, name } });
    const place = makePlace({ table, key, seat, seats: people?.length ?? 2, game, luck });
    meet(place, { full, people });
    return { place, setup };
  }

  async function setName(place, name) {
    meet(place, await request('/' + place.table, { body: { key: place.key, name } }));
  }

  async function look(place) {
    const from = countLines(place), { lines, full, people } = await request(`/${place.table}?from=${from}`, { key: place.key });
    const isNews = meet(place, { full, people });
    return addLines(place, from, lines) || isNews;
  }

  // Puts lines from the server behind the ones we have. A line of our own is then no longer waiting.
  function addLines(place, from, lines) {
    const fresh = lines.slice(countLines(place) - from);
    for (const line of fresh) {
      if (line.seat === place.seat && place.queue[0] === line.text) place.queue.shift();
      place.lines.push(line);
    }
    return fresh.length > 0;
  }

  /* ---------- The connection ---------- */

  const PING_EVERY = 25000, PATIENCE = 6000, SLOWEST_RETRY = 30000;   // milliseconds
  let place = null, onNews = null, noteOf = null;     // where we are, and whom to tell
  let hasComputers = () => false;        // is a computer player on turn now? See wakeUp()
  let socket = null, isReady = false;    // ready: the server sent the lines we missed
  let retry = 0, retryTimer = 0, pingTimer = 0, patienceTimer = 0, goodbyeTimer = 0;
  let clockDifference = 0;               // how many milliseconds the clock of the server is ahead of ours

  const now = () => Date.now() + clockDifference;

  const status = {
    here: false,                         // is somebody else looking at this game now?
    seatsHere: [],                       // who are, for every seat
    lost: false,                         // is there no connection at the moment?
    gone: false                          // the server doesn't know this table any more
  };

  function connect(newPlace, tell, makeNote = () => null, isPlayingForComputers = () => false) {
    leave();
    place = newPlace;
    onNews = tell;
    noteOf = makeNote;
    hasComputers = isPlayingForComputers;
    openSocket();
  }

  function leave() {
    clearTimeout(goodbyeTimer);
    place = onNews = noteOf = null;
    Object.assign(status, { here: false, seatsHere: [], lost: false, gone: false });
    retry = 0;
    closeSocket();
  }

  function closeSocket() {
    clearTimeout(retryTimer);
    clearTimeout(patienceTimer);
    clearInterval(pingTimer);
    const old = socket;
    socket = null;                       // so its last events are ignored
    isReady = false;
    old?.close();
  }

  function openSocket() {
    closeSocket();
    const mine = socket = new WebSocket(`${ONLINE_SERVER.replace('http', 'ws')}/${place.table}`);
    waitForAnswer();
    mine.onopen = () => { if (mine === socket) mine.send(JSON.stringify({ key: place.key, from: countLines(place) })); };
    mine.onmessage = ({ data }) => { if (mine === socket) hear(data); };
    mine.onclose = ({ code }) => { if (mine === socket) lose(code); };
    pingTimer = setInterval(checkConnection, PING_EVERY);
  }

  // A phone does not always notice that the connection is broken. So we ask for a sign of life.
  function checkConnection() {
    if (!isReady || socket.readyState !== WebSocket.OPEN) return;
    socket.send('ping');
    waitForAnswer();
  }

  function waitForAnswer() {
    clearTimeout(patienceTimer);
    patienceTimer = setTimeout(lose, PATIENCE);
  }

  function lose(code) {
    closeSocket();
    Object.assign(status, { here: false, seatsHere: [] });
    status.lost = true;
    status.gone = code === 4403 || code === 4404;
    if (!status.gone) retryTimer = setTimeout(openSocket, Math.min(1000 * 2 ** retry++, SLOWEST_RETRY));
    onNews();
  }

  function hear(data) {
    clearTimeout(patienceTimer);
    if (data === 'pong') return;
    const { from, lines, now: time, full, here, people } = JSON.parse(data);
    if (lines) {
      if (time) clockDifference = time - Date.now();
      addLines(place, from, lines);
      isReady = true;
      retry = 0;
      status.lost = false;
      sendQueue();
    } else {
      meet(place, { full, people });
      status.here = here;
      status.seatsHere = people?.map(one => Boolean(one?.here)) ?? [];
    }
    onNews();
  }

  // One line at a time: the next one goes when this one came back.
  function sendQueue() {
    if (isReady && place.queue.length) send(countLines(place), place.queue[0], noteOf());
  }

  const send = (n, text, note) => socket.send(JSON.stringify({ n, text, game: place.game, ...(note?.to ? note : { note }) }));

  function trySay(count, text, note = null) {
    if (isReady && !place.queue.length && count === countLines(place)) send(count, inRound(text), note);
  }

  function add(text) {
    place.queue.push(text);
    if (place.queue.length === 1) sendQueue();
  }

  const inRound = text => (place.round ? `${place.round}:${text}` : text);
  const say = text => add(inRound(text));
  const askRound = setup => add(`new ${place.game} ${JSON.stringify(setup)}`);

  // Coming back to the page, or getting internet back: don't wait for the timer.
  // Leaving the page breaks the connection. So "here" means that somebody is really looking, and the server
  // knows when to send a notification.
  // After your last move the computer players still have to do theirs. For that we stay a moment longer.
  const TIME_FOR_COMPUTERS = 5000;
  function wakeUp() {
    clearTimeout(goodbyeTimer);
    if (!place || status.gone) return;
    if (document.hidden) {
      const goodbye = () => {
        Object.assign(status, { here: false, seatsHere: [] });
        closeSocket();
      };
      if (hasComputers()) goodbyeTimer = setTimeout(goodbye, TIME_FOR_COMPUTERS); else goodbye();
      return;
    }
    retry = 0;
    if (!socket) openSocket(); else checkConnection();
  }
  window.addEventListener('online', wakeUp);
  document.addEventListener('visibilitychange', wakeUp);

  return { open, ask, join, setName, look, connect, leave, say, trySay, askRound, setPush, countLines, now, status };
})();

/* ---------- The invitation ---------- */

// The link to a table: the page of the game, with the name of the table behind the #
const inviteLink = table => `${location.href.split(/[?#]/)[0]}#online-${table}`;

// The other way round: gives the name of the table, or null when the address holds no invitation
const invitedTable = (hash = location.hash) => hash.match(/^#online-([A-Za-z0-9_-]{22})$/)?.[1] ?? null;

// Sends the link with the phone's own list of apps. A computer copies it. Returns true when it was copied.
// `key` is another text for the invitation, for a group
async function sendInvite(table, key = 'onlineInviteText') {
  const text = `${t(key, { game: t('gameName') })}\n${inviteLink(table)}`;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ text }); return false; } catch (error) {
      if (error.name === 'AbortError') return false;       // the player changed their mind
    }
  }
  return navigator.clipboard.writeText(inviteLink(table)).then(() => true, () => false);
}
