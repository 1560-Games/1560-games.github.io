/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tables.js: lets two friends play a game together, each on their own phone. It runs at Cloudflare.
  It has nothing to do with the comments in worker.js. Only its address starts there, so it can move
  to a server of its own later.

  Every pair of friends has its own "table": a small object at Cloudflare that keeps a list of lines, such as "e2e4".
  They can play as many games at it as they like, one after another. See online.js for what the lines look like.
  This script does not know the rules of any game. It only checks who says something, and keeps the order.
  Both phones read the same lines and skip a line that is against the rules, so they always agree.

    POST /play              { game, key, setup }  makes a table. Answer: { table, luck }, see webSocketMessage() for luck
    GET  /play/<table>                            what an invitation shows: { game, setup, full }
    POST /play/<table>      { key }               takes the second seat. Answer: { game, setup, full, luck }
    POST /play/<table>      { key, push }         where to send the notifications for this seat, see push.js
    GET  /play/<table>?from=3   with a key        the lines from number 3: { lines, full }
    GET  /play/push-key                           the public half of the key that signs notifications: { publicKey }
    WebSocket /play/<table>                       the game itself, see webSocketMessage()

  The key is a long random text that the phone made up. Whoever has it, sits on that seat.
  We keep no names and no internet addresses. Only a player who wants notifications leaves the address that the
  browser made for that, and it stands at that one table. A table disappears a year after its last line.
*/
import { DurableObject } from 'cloudflare:workers';
import { isSubscription, makeSigningKey, sendPush } from './push.js';

const TABLES_PER_DAY = 1000;        // from everybody together
const TABLES_PER_SENDER = 100;      // a day from one internet address. A whole school can share one address.
const LARGEST_REQUEST = 1500;       // characters
const LONGEST_SETUP = 300;
const LONGEST_LINE = 200;
const MOST_LINES = 60000;           // at one table, enough for about a thousand games of chess
const MOST_VISITORS = 8;            // connections at one table: two players, and some that broke off
const SILENCE = 70 * 1000;          // milliseconds. A phone says "ping" every 25 seconds, so after this it is gone.
const KEEP = 365 * 24 * 3600 * 1000; // milliseconds after the last line

const isGame = game => typeof game === 'string' && /^[a-z0-9-]{1,30}$/.test(game);
const isKey = key => typeof key === 'string' && /^[A-Za-z0-9_-]{22}$/.test(key);

function randomName() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').slice(0, 22);
}

// A number from 0 to 4294967295 for dice and cards
const drawLuck = () => crypto.getRandomValues(new Uint32Array(1))[0];

/* ---------- The door ---------- */

// Answers every request that starts with /play. `sender` is the internet address, only to count.
export async function onlinePlay(request, env, sender) {
  const headers = {
    'Access-Control-Allow-Origin': env.SITE,
    'Access-Control-Allow-Methods': 'GET, POST',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store',
    'Vary': 'Origin'
  };
  const answer = (status, result = {}) => Response.json(result, { status, headers });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.headers.get('Origin') !== env.SITE) return answer(403);

  const { pathname, searchParams } = new URL(request.url);
  const name = pathname.match(/^\/play\/([A-Za-z0-9_-]{22})$/)?.[1];
  if (pathname === '/play/push-key' && request.method === 'GET') {
    try { return answer(200, { publicKey: (await signingKeyOf(env)).publicKey }); } catch { return answer(503); }
  }
  const table = name && env.TABLE.get(env.TABLE.idFromName(name));

  try {
    if (table && request.headers.get('Upgrade') === 'websocket') return await table.fetch(request);
    if (table && request.method === 'GET') {
      const key = request.headers.get('Authorization')?.replace('Bearer ', '');
      return answer(...await table.look(key, Number(searchParams.get('from')) || 0));
    }
    if (request.method !== 'POST' || (!table && pathname !== '/play')) return answer(404);

    const sent = await readObject(request);
    if (!sent || !isKey(sent.key)) return answer(400);
    if (table && sent.push) {
      if (!isSubscription(sent.push, env.PUSH_HOSTS)) return answer(400);
      const { endpoint, p256dh, auth } = sent.push;
      return answer(...await table.setPush(sent.key, { endpoint, p256dh, auth }));
    }
    if (table) return answer(...await table.join(sent.key));

    const { game, setup, key } = sent;
    if (!isGame(game)) return answer(400);
    if (!setup || typeof setup !== 'object' || JSON.stringify(setup).length > LONGEST_SETUP) return answer(400);
    if (!await env.DOORMAN.get(env.DOORMAN.idFromName('all')).enter(sender)) return answer(429);
    const newName = randomName();
    const luck = await env.TABLE.get(env.TABLE.idFromName(newName)).open({ game, setup, key });
    return answer(201, { table: newName, luck });
  } catch {
    return answer(503);              // the phone tries again later
  }
}

// The key that signs our notifications. There is only one, and the doorman keeps it.
const signingKeyOf = env => env.DOORMAN.get(env.DOORMAN.idFromName('all')).signingKey();

// Returns null when it is too long or not an object
async function readObject(request) {
  if (!(Number(request.headers.get('Content-Length')) <= LARGEST_REQUEST)) return null;
  try {
    const sent = JSON.parse(await request.text());
    return sent && typeof sent === 'object' ? sent : null;
  } catch { return null; }
}

/* ---------- A table ----------
   Cloudflare puts a table to sleep while nobody says anything, and keeps the connections open. That is why
   nothing important may stand in a variable here: everything is in storage, or attached to a connection. */
export class Table extends DurableObject {
  constructor(state, env) {
    super(state, env);
    // The phones say "ping" to notice a broken connection. Cloudflare answers without waking us, for free.
    state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async open({ game, setup, key }) {
    const luck = drawLuck();                               // for the first round. Tables from before 31 December 2026 have none.
    await this.ctx.storage.put('table', { game, setup, luck, keys: [key, null], since: Date.now() });
    await this.ctx.storage.setAlarm(Date.now() + KEEP);
    return luck;
  }

  // These two give [status, result], like the functions in worker.js
  async look(key, from) {
    const table = await this.ctx.storage.get('table');
    if (!table) return [404];
    const { game, setup, keys } = table, full = keys[1] !== null;
    if (!key) return [200, { game, setup, full }];
    if (!keys.includes(key)) return [403];
    return [200, { full, lines: await this.linesFrom(from) }];
  }

  async join(key) {
    const table = await this.ctx.storage.get('table');
    if (!table) return [404];
    if (table.keys[0] === key) return [400];
    if (table.keys[1] === null) {
      table.keys[1] = key;
      await this.ctx.storage.put('table', table);
      this.tellWhoIsHere();
      this.ctx.waitUntil(this.notify(0, 'joined'));
    }
    // The same key again: our first answer got lost
    return table.keys[1] === key ? [200, { game: table.game, setup: table.setup, full: true, luck: table.luck }] : [409];
  }

  async setPush(key, subscription) {
    const table = await this.ctx.storage.get('table'), seat = table?.keys.indexOf(key) ?? -1;
    if (seat < 0) return [404];
    await this.ctx.storage.put('push ' + seat, subscription);
    return [200];
  }

  // Sends a notification to a player who wants them and is not looking at the game now.
  // `game` is the one that the line was about. Without it, it is the game that the table was made for.
  async notify(seat, note, game) {
    if (this.isHere(seat)) return;
    const name = 'push ' + seat, subscription = await this.ctx.storage.get(name);
    if (!subscription) return;
    try {
      game ??= (await this.ctx.storage.get('table')).game;
      const table = this.ctx.id.name;
      if (!await sendPush(subscription, { game, table, note }, table, await signingKeyOf(this.env), this.env.SITE)) await this.ctx.storage.delete(name);
    } catch { /* then this one does not arrive */ }
  }

  // A phone without internet cannot say goodbye. Then its connection still seems open, but it is silent.
  isHere(seat, leaving) {
    return this.ctx.getWebSockets().some(phone => {
      const { seat: place, since } = phone.deserializeAttachment() ?? {};
      if (phone === leaving || place !== seat || phone.readyState !== WebSocket.OPEN) return false;
      return Date.now() - Math.max(since, this.ctx.getWebSocketAutoResponseTimestamp(phone)?.getTime() ?? 0) < SILENCE;
    });
  }

  async fetch() {
    if (!await this.ctx.storage.get('table')) return new Response(null, { status: 404 });
    if (this.ctx.getWebSockets().length >= MOST_VISITORS) return new Response(null, { status: 429 });
    const [phone, ours] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(ours);
    return new Response(null, { status: 101, webSocket: phone });
  }

  /* What a phone may say:
       { key, from }   first: who it is, and how many lines it has
       { n, text, game, note }
                       a new line, which must be number n. If the phone missed a line, it gets that first.
                       The note is one word that goes into the notification for the other player, such as "check".
     What we say:
       { from, lines }  the lines from that number on, each { seat, text, luck }. Luck is a random number that we add to
                        every line, for games with dice or cards. Nobody can know it before.
       { full, here }   is the second seat taken, and is the other player connected now? */
  async webSocketMessage(phone, message) {
    let sent;
    try { sent = JSON.parse(message.length <= LARGEST_REQUEST ? message : ''); } catch { /* not for us */ }
    if (!sent || typeof sent !== 'object') return phone.close(4400, 'not a message');

    const { seat } = phone.deserializeAttachment() ?? {};
    if (seat === undefined) {
      const table = await this.ctx.storage.get('table');
      const place = table && isKey(sent.key) ? table.keys.indexOf(sent.key) : -1;
      if (place < 0) return phone.close(4403, 'no seat');
      phone.serializeAttachment({ seat: place, since: Date.now() });
      const from = Number.isInteger(sent.from) && sent.from > 0 ? sent.from : 0;
      phone.send(JSON.stringify({ from, lines: await this.linesFrom(from) }));
      return this.tellWhoIsHere();
    }

    const { n, text, game, note } = sent;
    if (!Number.isInteger(n) || n < 0 || typeof text !== 'string' || !text || text.length > LONGEST_LINE) return phone.close(4400, 'not a line');
    const count = await this.countLines();
    if (n !== count) return phone.send(JSON.stringify({ from: n, lines: await this.linesFrom(n) }));
    if (count >= MOST_LINES) return phone.close(4400, 'table is full');
    const line = { seat, text, luck: drawLuck() };
    await this.ctx.storage.put(nameOfLine(n), { ...line, at: Date.now() });
    this.tell(() => ({ from: n, lines: [line] }));
    if (typeof note === 'string' && /^[a-z]{1,12}$/.test(note)) this.ctx.waitUntil(this.notify(1 - seat, note, isGame(game) ? game : undefined));
  }

  webSocketClose(phone) { return this.leave(phone); }
  webSocketError(phone) { return this.leave(phone); }

  async leave(phone) {
    if (phone.deserializeAttachment()) await this.tellWhoIsHere(phone);
  }

  // Sends something to every player that is connected. `make` gets their seat.
  tell(make, except) {
    for (const phone of this.ctx.getWebSockets()) {
      const seat = phone.deserializeAttachment()?.seat;
      if (phone === except || seat === undefined) continue;
      try { phone.send(JSON.stringify(make(seat))); } catch { /* it just left */ }
    }
  }

  async tellWhoIsHere(leaving) {
    const table = await this.ctx.storage.get('table');
    if (!table) return;
    this.tell(seat => ({ full: table.keys[1] !== null, here: this.isHere(1 - seat, leaving) }), leaving);
  }

  async lastLine() {
    const [last] = await this.ctx.storage.list({ prefix: 'line ', reverse: true, limit: 1 });
    return last;                                          // [name, line], or undefined
  }

  async countLines() {
    const last = await this.lastLine();
    return last ? Number(last[0].slice(5)) + 1 : 0;
  }

  async linesFrom(from) {
    const lines = await this.ctx.storage.list({ prefix: 'line ', start: nameOfLine(Math.min(from, 99999)) });
    return [...lines.values()].map(({ seat, text, luck }) => ({ seat, text, luck }));
  }

  // A year after the start we look when the last line came. Setting the alarm again with every line
  // would cost a write each time, and the number of writes a day is limited.
  async alarm() {
    const table = await this.ctx.storage.get('table'), last = await this.lastLine();
    const end = (last?.[1].at ?? table?.since ?? 0) + KEEP;
    if (end > Date.now()) return this.ctx.storage.setAlarm(end);
    for (const phone of this.ctx.getWebSockets()) phone.close(4404, 'gone');
    await this.ctx.storage.deleteAll();
  }
}

// With zeros in front, so that the names stand in the right order: "line 00012"
const nameOfLine = n => 'line ' + String(n).padStart(5, '0');

/* ---------- The doorman ----------
   Counts the new tables of today, so that nobody can use up our free share of Cloudflare. Internet addresses
   are only in its working memory and are never stored. It also keeps the key that signs the notifications. */
export class Doorman extends DurableObject {
  senders = new Map();

  async enter(sender) {
    const day = new Date().toISOString().slice(0, 10);
    let today = await this.ctx.storage.get('today');
    if (today?.day !== day) {
      today = { day, count: 0 };
      this.senders.clear();
    }
    const fromSender = this.senders.get(sender) ?? 0;
    if (today.count >= TABLES_PER_DAY || fromSender >= TABLES_PER_SENDER) return false;
    this.senders.set(sender, fromSender + 1);
    await this.ctx.storage.put('today', { day, count: today.count + 1 });
    return true;
  }

  // Never throw this key away: the phones that want notifications know it, and accept no other.
  async signingKey() {
    return this.ctx.blockConcurrencyWhile(async () => {
      const saved = await this.ctx.storage.get('signing key');
      if (saved) return saved;
      const key = await makeSigningKey();
      await this.ctx.storage.put('signing key', key);
      return key;
    });
  }
}
