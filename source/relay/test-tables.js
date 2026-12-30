/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  Tests tables.js on this computer. Nothing goes to the internet. Needs Node.js 22 or later.
  Use:  npm install wrangler   (once, in a folder outside the project)
        WRANGLER=<that folder>/node_modules/.bin/wrangler node test-tables.js
*/
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const assert = require('assert');

const SITE = 'https://1560-games.github.io', PORT = 8797, PLAY = `http://127.0.0.1:${PORT}/play`;
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'tables-'));
for (const file of ['worker.js', 'tables.js', 'wrangler.jsonc']) fs.copyFileSync(path.join(__dirname, file), path.join(folder, file));

const ask = async (address, { body, key, headers, ...rest } = {}) => {
  const answer = await fetch(PLAY + address, {
    method: body ? 'POST' : 'GET', body: body && JSON.stringify(body),
    headers: { Origin: SITE, 'CF-Connecting-IP': '192.0.2.1', ...(key && { Authorization: `Bearer ${key}` }), ...headers }, ...rest
  });
  return [answer.status, answer.status === 204 ? null : await answer.json().catch(() => null), answer];
};
const makeKey = letter => letter.repeat(22);
const setup = { color: 1 };

// A connection that keeps what it hears. next() waits for the next message.
function connect(table, first) {
  const socket = new WebSocket(`${PLAY.replace('http', 'ws')}/${table}`, { headers: { Origin: SITE } });
  const heard = [], waiting = [];
  const receive = message => (waiting.length ? waiting.shift()(message) : heard.push(message));
  socket.onmessage = ({ data }) => receive(data === 'pong' ? data : JSON.parse(data));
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
  const [status, { table }] = await ask('', { body: { game: 'chess', key: white, setup } });
  assert.equal(status, 201);
  assert.match(table, /^[A-Za-z0-9_-]{22}$/);

  // The invitation shows the game, but not the lines. Only the first friend gets the seat.
  assert.deepEqual((await ask('/' + table)).slice(0, 2), [200, { game: 'chess', setup, full: false }]);
  const one = connect(table, { key: white, from: 0 });
  assert.deepEqual(await one.next(), { from: 0, lines: [] });
  assert.deepEqual(await one.next(), { full: false, here: false });
  assert.equal((await ask('/' + table, { body: { key: white } }))[0], 400);
  assert.equal((await ask('/' + table, { body: { key: black } }))[0], 200);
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
  assert.deepEqual((await ask(`/${table}?from=1`, { key: white })).slice(0, 2), [200, { full: true, lines: reply.lines }]);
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
    { game: 'chess', key: white }, { game: 'chess', key: white, setup: { a: 'x'.repeat(400) } }, { game: 'chess', key: white, setup, more: 'x'.repeat(1000) }]) {
    assert.equal((await ask('', { body: wrong }))[0], 400, JSON.stringify(wrong));
  }
  const [allowed, , { headers }] = await ask('', { method: 'OPTIONS' });
  assert.deepEqual([allowed, headers.get('Access-Control-Allow-Origin')], [204, SITE]);

  // One address can make 100 tables a day, somebody else can still make one after that
  const makeTables = (count, address) => Promise.all(Array.from({ length: count }, () =>
    ask('', { body: { game: 'chess', key: white, setup }, headers: { 'CF-Connecting-IP': address } }).then(([status]) => status)));
  assert.equal((await makeTables(105, '192.0.2.9')).filter(status => status === 201).length, 100);
  assert.deepEqual(await makeTables(1, '192.0.2.10'), [201]);
  console.log('All tests passed.');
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
  fs.rmSync(folder, { recursive: true, force: true });
  process.exit(failed);
})();
