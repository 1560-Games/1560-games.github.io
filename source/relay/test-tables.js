/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  Tests tables.js on this computer. Nothing goes to the internet. Needs Node.js 22 or later.
  Use:  npm install wrangler http_ece   (once, in a folder outside the project)
        WRANGLER=<that folder>/node_modules/.bin/wrangler node test-tables.js
  http_ece is a program of others that opens a locked notification, so it checks if ours are right.
*/
const fs = require('fs'), http = require('http'), crypto = require('crypto'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const assert = require('assert');
const { createRequire } = require('module');
const { decrypt } = createRequire(fs.realpathSync(process.env.WRANGLER ?? __filename))('http_ece');

const SITE = 'https://1560-games.github.io', PORT = 8797, PLAY = `http://127.0.0.1:${PORT}/play`;
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'tables-'));
for (const file of ['worker.js', 'tables.js', 'push.js', 'wrangler.jsonc']) fs.copyFileSync(path.join(__dirname, file), path.join(folder, file));
fs.writeFileSync(path.join(folder, '.dev.vars'), 'PUSH_HOSTS="https://fcm.googleapis.com https://*.push.apple.com http://127.0.0.1:8796"\n');

// An imitation of a push service
const pushed = [];
let pushAnswer = 201;
const pushService = http.createServer(async (request, response) => {
  const parts = [];
  for await (const part of request) parts.push(part);
  pushed.push({ path: request.url, headers: request.headers, body: Buffer.concat(parts) });
  response.writeHead(pushAnswer).end();
}).listen(8796);
async function nextPush() {
  for (let i = 0; i < 50 && !pushed.length; i++) await new Promise(done => setTimeout(done, 100));
  return pushed.shift();
}

const ask = async (address, { body, key, headers, ...rest } = {}) => {
  const answer = await fetch(PLAY + address, {
    method: body ? 'POST' : 'GET', body: body && JSON.stringify(body),
    headers: { Origin: SITE, 'CF-Connecting-IP': '192.0.2.1', ...(key && { Authorization: `Bearer ${key}` }), ...headers }, ...rest
  });
  return [answer.status, answer.status === 204 ? null : await answer.json().catch(() => null), answer];
};
const makeKey = letter => letter.repeat(22);
const setup = { color: 1 };

// Every line has a random number and a time. We check those, and then leave them out, because the tests cannot know them.
const lucks = [], isNow = time => Math.abs(Date.now() - time) < 60000;
function withoutLuck(message) {
  if (message.now !== undefined) { assert(isNow(message.now)); delete message.now; }
  if (message.people?.length === 2) delete message.people;           // only interesting in a group, see testGroup()
  for (const line of message.lines ?? []) {
    assert(Number.isInteger(line.luck) && line.luck >= 0 && line.luck < 2 ** 32);
    lucks.push(line.luck);
    delete line.luck;
    assert(isNow(line.at));
    delete line.at;
  }
  return message;
}

// A connection that keeps what it hears. next() waits for the next message.
function connect(table, first) {
  const socket = new WebSocket(`${PLAY.replace('http', 'ws')}/${table}`, { headers: { Origin: SITE } });
  const heard = [], waiting = [];
  const receive = message => (waiting.length ? waiting.shift()(message) : heard.push(message));
  socket.onmessage = ({ data }) => receive(data === 'pong' ? data : withoutLuck(JSON.parse(data)));
  socket.onclose = ({ code }) => receive({ closed: code });
  socket.onopen = () => first && socket.send(JSON.stringify(first));
  return {
    say: message => socket.send(typeof message === 'string' ? message : JSON.stringify(message)),
    close: () => socket.close(),
    next: () => (heard.length ? Promise.resolve(heard.shift()) : Promise.race([
      new Promise(resolve => waiting.push(resolve)), new Promise((_, reject) => setTimeout(reject, 5000, new Error('heard nothing')))])),
    heard
  };
}

async function test() {
  const white = makeKey('w'), black = makeKey('b');
  const [status, { table, luck }] = await ask('', { body: { game: 'chess', key: white, setup } });
  assert.equal(status, 201);
  assert(Number.isInteger(luck) && luck >= 0 && luck < 2 ** 32);
  assert.match(table, /^[A-Za-z0-9_-]{22}$/);

  // The invitation shows the game, but not the lines. Only the first friend gets the seat.
  assert.deepEqual((await ask('/' + table)).slice(0, 2), [200, { game: 'chess', setup, full: false, people: [{ name: '', here: false }, null] }]);
  const one = connect(table, { key: white, from: 0 });
  assert.deepEqual(await one.next(), { from: 0, lines: [] });
  assert.deepEqual(await one.next(), { full: false, here: false });
  assert.equal((await ask('/' + table, { body: { key: white } }))[0], 400);
  assert.deepEqual((await ask('/' + table, { body: { key: black } }))[1], {
    game: 'chess', setup, full: true, luck, seat: 1, people: [{ name: '', here: true }, { name: '', here: false }]
  });
  assert.deepEqual(await one.next(), { full: true, here: false });
  assert.equal((await ask('/' + table, { body: { key: black } }))[0], 200, 'the same friend again');
  assert.equal((await ask('/' + table, { body: { key: makeKey('x') } }))[0], 409);
  assert.equal((await ask('/' + table))[1].full, true);

  // Playing
  one.say({ n: 0, text: 'e2e4' });
  assert.deepEqual(await one.next(), { from: 0, lines: [{ seat: 0, text: 'e2e4' }] });
  const two = connect(table, { key: black, from: 0 });
  assert.deepEqual(await two.next(), { from: 0, lines: [{ seat: 0, text: 'e2e4' }] });
  assert.deepEqual(await two.next(), { full: true, here: true });
  assert.deepEqual(await one.next(), { full: true, here: true });
  two.say({ n: 1, text: 'e7e5' });
  const reply = { from: 1, lines: [{ seat: 1, text: 'e7e5' }] };
  assert.deepEqual([await one.next(), await two.next()], [reply, reply]);

  // Too late: the phone hears what it missed, and nothing is added
  one.say({ n: 1, text: 'd2d4' });
  assert.deepEqual(await one.next(), reply);
  const [seen, news] = await ask(`/${table}?from=1`, { key: white });
  assert.deepEqual([seen, withoutLuck(news)], [200, { full: true, lines: reply.lines }]);
  assert.equal(new Set(lucks).size, 2, 'two lines, and everybody gets the same two numbers');
  assert.equal((await ask(`/${table}?from=0`, { key: makeKey('x') }))[0], 403);
  two.say('ping');
  assert.equal(await two.next(), 'pong');

  // Leaving and coming back
  two.close();
  assert.deepEqual(await one.next(), { full: true, here: false });
  const again = connect(table, { key: black, from: 1 });
  assert.deepEqual(await again.next(), reply);

  // Strangers and nonsense
  assert.deepEqual(await connect(table, { key: makeKey('x'), from: 0 }).next(), { closed: 4403 });
  assert.deepEqual(await connect(table, { n: 2, text: 'd2d4' }).next(), { closed: 4403 });
  await one.next();                                 // the friend who came back
  one.say({ n: 2, text: 'a'.repeat(201) });
  assert.deepEqual(await one.next(), { closed: 4400 });
  assert.deepEqual(await connect(table, 'no object').next(), { closed: 4400 });
  assert.equal((await ask('/' + makeKey('n')))[0], 404);
  assert.equal((await ask('/' + makeKey('n'), { body: { key: black } }))[0], 404);
  assert.deepEqual(await connect(makeKey('n'), { key: white, from: 0 }).next(), { closed: 1006 });
  assert.equal((await ask('/short'))[0], 404);
  assert.equal((await ask('/' + table, { headers: { Origin: 'https://other.example' } }))[0], 403);
  for (const wrong of [{ game: 'chess', setup }, { game: '../x', key: white, setup }, { game: 'chess', key: 'short', setup },
    { game: 'chess', key: white }, { game: 'chess', key: white, setup, seats: 1 }, { game: 'chess', key: white, setup, seats: 9 }, { game: 'chess', key: white, setup: { a: 'x'.repeat(400) } }, { game: 'chess', key: white, setup, more: 'x'.repeat(1500) }]) {
    assert.equal((await ask('', { body: wrong }))[0], 400, JSON.stringify(wrong));
  }
  const [allowed, , { headers }] = await ask('', { method: 'OPTIONS' });
  assert.deepEqual([allowed, headers.get('Access-Control-Allow-Origin')], [204, SITE]);

  // Notifications: only for who wants them, and only while that player is not there
  const [, { publicKey }] = await ask('/push-key');
  assert.match(publicKey, /^[A-Za-z0-9_-]{87}$/);
  assert.equal((await ask('/push-key'))[1].publicKey, publicKey, 'always the same key');
  const phoneKey = crypto.createECDH('prime256v1'), auth = crypto.randomBytes(16).toString('base64url');
  phoneKey.generateKeys();
  const push = { endpoint: 'http://127.0.0.1:8796/anna', p256dh: phoneKey.getPublicKey('base64url'), auth };
  const [, { table: other }] = await ask('', { body: { game: 'chess', key: white, setup } });
  for (const wrong of ['https://example.com/x', 'https://push.apple.com.example.com/x', 'http://fcm.googleapis.com/x', 'https://127.0.0.1:8796/x', 'x']) {
    assert.equal((await ask('/' + other, { body: { key: white, push: { ...push, endpoint: wrong } } }))[0], 400, wrong);
  }
  assert.equal((await ask('/' + other, { body: { key: white, push: { ...push, auth: 'x' } } }))[0], 400);
  assert.equal((await ask('/' + other, { body: { key: makeKey('x'), push } }))[0], 404);
  assert.equal((await ask('/' + other, { body: { key: white, push } }))[0], 200);
  const open = ({ body }) => JSON.parse(decrypt(body, { version: 'aes128gcm', privateKey: phoneKey, authSecret: auth }));
  await ask('/' + other, { body: { key: black } });
  const first = await nextPush();
  assert.equal(first.path, '/anna');
  assert.equal(first.headers.topic, other);
  assert.deepEqual(open(first), { game: 'chess', table: other, note: 'joined' });
  const [, token, signer] = first.headers.authorization.match(/^vapid t=(.+), k=(.+)$/), [head, claims, signature] = token.split('.');
  assert.equal(signer, publicKey);
  assert.equal(JSON.parse(Buffer.from(claims, 'base64url')).aud, 'http://127.0.0.1:8796');
  const point = Buffer.from(publicKey, 'base64url');
  const checkKey = crypto.createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: point.subarray(1, 33).toString('base64url'), y: point.subarray(33).toString('base64url') } });
  assert(crypto.verify('sha256', Buffer.from(`${head}.${claims}`), { key: checkKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(signature, 'base64url')));

  const friend = connect(other, { key: black, from: 0 });
  await friend.next(); await friend.next();
  friend.say({ n: 0, text: 'x', game: 'checkers', note: 'check' });   // another game at the same table
  assert.deepEqual(open(await nextPush()), { game: 'checkers', table: other, note: 'check' });
  await friend.next();
  friend.say({ n: 1, text: 'x' });                  // no note, no notification
  await friend.next();
  const looking = connect(other, { key: white, from: 0 });
  await looking.next(); await looking.next(); await friend.next();
  friend.say({ n: 2, text: 'x', note: 'turn' });    // the other player is looking at the game
  await friend.next();
  looking.close();
  await friend.next();
  pushAnswer = 410;                                 // notifications were turned off
  friend.say({ n: 3, text: 'x', game: '../x', note: 'over' });
  assert.deepEqual(open(await nextPush()), { game: 'chess', table: other, note: 'over' });
  await friend.next();
  friend.say({ n: 4, text: 'x', note: 'turn' });
  await friend.next();
  await new Promise(done => setTimeout(done, 500));
  assert.equal(pushed.length, 0);

  pushAnswer = 201;
  await testGroup(push, open);

  // One address can make 100 tables a day, somebody else can still make one after that
  const makeTables = (count, address) => Promise.all(Array.from({ length: count }, () =>
    ask('', { body: { game: 'chess', key: white, setup }, headers: { 'CF-Connecting-IP': address } }).then(([status]) => status)));
  assert.equal((await makeTables(105, '192.0.2.9')).filter(status => status === 201).length, 100);
  assert.deepEqual(await makeTables(1, '192.0.2.10'), [201]);
  console.log('All tests passed.');
}

// Four seats: everybody takes the next free one, gives a name, and only hears a notification that is meant for them
async function testGroup(push, open) {
  const keys = ['a', 'b', 'c', 'd'].map(makeKey);
  const [, { table }] = await ask('', { body: { game: 'ludo', key: keys[0], setup, seats: 4, name: '  Anna\n\u202e ' } });
  const names = async () => (await ask('/' + table))[1].people.map(one => one && one.name);
  assert.deepEqual(await names(), ['Anna', null, null, null]);
  const joined = [];
  for (const [i, key] of keys.slice(1).entries()) joined.push((await ask('/' + table, { body: { key, name: ['Bert', 'x'.repeat(50), ''][i] } }))[1]);
  assert.deepEqual(joined.map(({ seat, full }) => [seat, full]), [[1, false], [2, false], [3, true]]);
  assert.equal((await ask('/' + table, { body: { key: makeKey('e'), name: 'Eve' } }))[0], 409);
  assert.equal((await ask('/' + table, { body: { key: keys[1] } }))[1].seat, 1);
  assert.deepEqual(await names(), ['Anna', 'Bert', 'x'.repeat(20), ''], 'who says nothing about the name keeps it');
  assert.equal((await ask('/' + table, { body: { key: keys[0], name: 'An' } }))[1].seat, 0);
  assert.deepEqual(await names(), ['An', 'Bert', 'x'.repeat(20), '']);

  for (const i of [0, 1, 2]) assert.equal((await ask('/' + table, { body: { key: keys[i], push: { ...push, endpoint: 'http://127.0.0.1:8796/' + i } } }))[0], 200);
  const last = connect(table, { key: keys[3], from: 0 });
  await last.next();
  assert.deepEqual((await last.next()).people.map(({ here }) => here), [false, false, false, true]);
  last.say({ n: 0, text: 'x', note: 'turn', to: [2, 3, 7, 'x'] });
  const only = await nextPush();
  assert.equal(only.path, '/2');
  assert.deepEqual(open(only), { game: 'ludo', table, note: 'turn' });
  await last.next();
  last.say({ n: 1, text: 'x', note: 'over' });
  assert.deepEqual([await nextPush(), await nextPush(), await nextPush()].map(({ path }) => path).sort(), ['/0', '/1', '/2']);
  await last.next();
  last.say({ n: 2, text: 'x', note: 'turn', to: [] });
  await last.next();
  last.say({ n: 3, text: 'vote 1', note: 'vote', to: [1], also: { note: 'poll', to: [0, 1, 3] } });
  const both = [await nextPush(), await nextPush()].sort((one, other) => one.path.localeCompare(other.path));
  assert.deepEqual(both.map(push => [push.path, open(push).note]), [['/0', 'poll'], ['/1', 'vote']]);
  await last.next();
  await new Promise(done => setTimeout(done, 300));
  assert.equal(pushed.length, 0);
}

const server = spawn(process.env.WRANGLER ?? 'wrangler', ['dev', '--port', String(PORT), '--ip', '127.0.0.1', '--inspector-port', '0'],
  { cwd: folder, detached: true, env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' } });
let log = '';
server.stdout.on('data', part => log += part);
server.stderr.on('data', part => log += part);
(async () => {
  let failed = 0;
  try {
    for (let i = 0; i < 60; i++) {
      if (await fetch(PLAY).then(() => true, () => false)) break;
      await new Promise(done => setTimeout(done, 1000));
    }
    await test();
  } catch (problem) {
    console.error(problem, '\n', log.slice(-3000));
    failed = 1;
  }
  process.kill(-server.pid);
  pushService.close();
  fs.rmSync(folder, { recursive: true, force: true });
  process.exit(failed);
})();
