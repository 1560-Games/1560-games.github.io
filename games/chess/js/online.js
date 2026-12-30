/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online.js: playing against a friend on another phone. Any game in turns can use it.
  This file is the same in every game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to the games that load it.

  How it works: every game has a "table" on our server (source/relay/tables.js on GitHub). That is a list of
  lines, such as "e2e4", in the order in which they were said. Both phones read the same list and work out
  the game from it. The server doesn't know the rules. So a game must skip every line that is not allowed at
  that moment: then both phones always show the same, and cheating with a wrong move does not work.

  A game keeps this object with its saved game:
    { table, key, seat, lines, queue, full }
      table   the name of the table, also the last part of the link you send to your friend
      key     proves that this seat is ours. Never show it.
      seat    0 for who made the table, 1 for the friend
      lines   everything said so far: [{ seat, text }]
      queue   what we said and the server did not confirm yet, for example without internet
      full    did the friend take the second seat?

  The functions:
    await online.open('chess', setup)      makes a table. `setup` is a small object that the friend gets too.
    await online.ask(table)                what an invitation is about: { game, setup, full }
    await online.join(table)               takes the second seat: { place, setup }, where place is the object above
    await online.look(place)               fetches new lines once, for a list of games. True if there was something new.
    online.connect(place, onNews, noteOf)  stays connected. Calls onNews() after every change, then you save and draw.
                                           noteOf() gives one word about our last line, such as 'turn' or 'check'. The
                                           notification of the friend uses it, see online-push.js. Null: no notification.
    online.say(text)                       adds a line at the table we are connected to
    online.leave()                         stops the connection
    onlineLines(place)                     all lines, with our own waiting ones at the end
    await online.setPush(place, push)      where to send our notifications, only for online-push.js
  When something goes wrong, the first four throw an error whose `message` is a key in online-texts.js.
*/

const ONLINE_SERVER = 'https://1560-comments.1560-games.workers.dev/play';

const onlineLines = ({ lines, queue, seat }) => [...lines, ...queue.map(text => ({ seat, text }))];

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

  async function open(game, setup) {
    const key = makeKey(), { table } = await request('', { body: { game, setup, key } });
    return { table, key, seat: 0, lines: [], queue: [], full: false };
  }

  const setPush = ({ table, key }, push) => request('/' + table, { body: { key, push } });

  const ask = table => request('/' + table);

  // When the answer gets lost, a second try with the same key still works. So we remember the key.
  const triedKeys = {};
  async function join(table) {
    const key = triedKeys[table] ??= makeKey();
    const { setup } = await request('/' + table, { body: { key } });
    return { place: { table, key, seat: 1, lines: [], queue: [], full: true }, setup };
  }

  async function look(place) {
    const from = place.lines.length, { lines, full } = await request(`/${place.table}?from=${from}`, { key: place.key });
    const isNews = full !== place.full;
    place.full = full;
    return addLines(place, from, lines) || isNews;
  }

  // Puts lines from the server behind the ones we have. A line of our own is then no longer waiting.
  function addLines(place, from, lines) {
    const fresh = lines.slice(place.lines.length - from);
    for (const { seat, text } of fresh) {
      if (seat === place.seat && place.queue[0] === text) place.queue.shift();
      place.lines.push({ seat, text });
    }
    return fresh.length > 0;
  }

  /* ---------- The connection ---------- */

  const PING_EVERY = 25000, PATIENCE = 6000, SLOWEST_RETRY = 30000;   // milliseconds
  let place = null, onNews = null, noteOf = null;     // where we are, and whom to tell
  let socket = null, isReady = false;    // ready: the server sent the lines we missed
  let retry = 0, retryTimer = 0, pingTimer = 0, patienceTimer = 0;

  const status = {
    here: false,                         // is the friend looking at this game now?
    lost: false,                         // is there no connection at the moment?
    gone: false                          // the server doesn't know this table any more
  };

  function connect(newPlace, tell, makeNote = () => null) {
    leave();
    place = newPlace;
    onNews = tell;
    noteOf = makeNote;
    openSocket();
  }

  function leave() {
    place = onNews = noteOf = null;
    Object.assign(status, { here: false, lost: false, gone: false });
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
    mine.onopen = () => { if (mine === socket) mine.send(JSON.stringify({ key: place.key, from: place.lines.length })); };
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
    status.here = false;
    status.lost = true;
    status.gone = code === 4403 || code === 4404;
    if (!status.gone) retryTimer = setTimeout(openSocket, Math.min(1000 * 2 ** retry++, SLOWEST_RETRY));
    onNews();
  }

  function hear(data) {
    clearTimeout(patienceTimer);
    if (data === 'pong') return;
    const { from, lines, full, here } = JSON.parse(data);
    if (lines) {
      addLines(place, from, lines);
      isReady = true;
      retry = 0;
      status.lost = false;
      sendQueue();
    } else {
      place.full = full;
      status.here = here;
    }
    onNews();
  }

  // One line at a time: the next one goes when this one came back.
  function sendQueue() {
    if (isReady && place.queue.length) socket.send(JSON.stringify({ n: place.lines.length, text: place.queue[0], note: noteOf() }));
  }

  function say(text) {
    place.queue.push(text);
    if (place.queue.length === 1) sendQueue();
  }

  // Coming back to the page, or getting internet back: don't wait for the timer.
  // Leaving the page breaks the connection. So "here" means that somebody is really looking, and the server
  // knows when to send a notification.
  function wakeUp() {
    if (!place || status.gone) return;
    if (document.hidden) {
      status.here = false;
      return closeSocket();
    }
    retry = 0;
    if (!socket) openSocket(); else checkConnection();
  }
  window.addEventListener('online', wakeUp);
  document.addEventListener('visibilitychange', wakeUp);

  return { open, ask, join, look, connect, leave, say, setPush, status };
})();

/* ---------- The invitation ---------- */

// The link to a table: the page of the game, with the name of the table behind the #
const inviteLink = table => `${location.href.split(/[?#]/)[0]}#online-${table}`;

// The other way round: gives the name of the table, or null when the address holds no invitation
const invitedTable = (hash = location.hash) => hash.match(/^#online-([A-Za-z0-9_-]{22})$/)?.[1] ?? null;

// Sends the link with the phone's own list of apps. A computer copies it. Returns true when it was copied.
async function sendInvite(table) {
  const text = `${t('onlineInviteText', { game: t('gameName') })}\n${inviteLink(table)}`;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ text }); return false; } catch (error) {
      if (error.name === 'AbortError') return false;       // the player changed their mind
    }
  }
  return navigator.clipboard.writeText(inviteLink(table)).then(() => true, () => false);
}
