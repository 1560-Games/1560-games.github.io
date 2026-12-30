/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  Runs the relay on this computer, with an imitation of GitHub next to it. Nothing goes to the internet.
  Use:  npm install wrangler   (once, in a folder outside the project)
        WRANGLER=<that folder>/node_modules/.bin/wrangler node test-relay.js
*/
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const assert = require('assert');

const SITE = 'https://1560-games.github.io', CODE = 'a-developer-code-for-this-test';
const got = [];                    // what the imitation of GitHub received
let nextAnswers = [];              // what it answers first, normally 201
const github = http.createServer((request, response) => {
  let body = '';
  request.on('data', part => body += part).on('end', () => {
    const status = nextAnswers.shift() ?? 201;
    got.push({ method: request.method, path: request.url, key: request.headers.authorization, body: JSON.parse(body), status });
    response.writeHead(status, { 'Content-Type': 'application/json' }).end('{}');
  });
});

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-'));
for (const file of ['worker.js', 'tables.js', 'push.js', 'wrangler.jsonc']) fs.copyFileSync(path.join(__dirname, file), path.join(folder, file));
fs.writeFileSync(path.join(folder, '.dev.vars'), `GITHUB_KEY=test-key\nDEV_CODE=${CODE}\nGITHUB=http://127.0.0.1:8799\n`);

const RELAY = 'http://127.0.0.1:8798';
let number = 0;
const comment = changes => ({
  id: '00000000-0000-4000-8000-' + String(++number).padStart(12, '0'),
  game: 'chess', language: 'nl', difficulty: 4, fun: 5, text: '', ...changes
});
const send = (body, headers = {}) => fetch(RELAY + '/comment', {
  method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body),
  headers: { 'Origin': SITE, 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.1', ...headers }
}).then(answer => answer.status);

async function test() {
  // A rating without words becomes a file
  assert.equal(await send(comment()), 201);
  let last = got.at(-1);
  assert.equal(last.path, '/repos/1560-Games/1560-comments/contents/ratings/chess/00000000-0000-4000-8000-000000000001.json');
  assert.equal(last.key, 'Bearer test-key');
  const rating = JSON.parse(Buffer.from(last.body.content, 'base64'));
  assert.deepEqual(Object.keys(rating), ['game', 'difficulty', 'fun', 'language', 'date']);

  // Words become an issue, and nothing in them works as a link, picture or name
  assert.equal(await send(comment({ text: 'Très leuk! ![x](https://a.example/b.png) @someone <b>#1</b>\nregel 2' })), 201);
  last = got.at(-1);
  assert.equal(last.path, '/repos/1560-Games/1560-comments/issues');
  assert(last.body.body.startsWith('> Très leuk\\! \\!\\[x\\]\\(https\\:\\/\\/a\\.example'), last.body.body);
  assert(last.body.body.includes('\\@\u200bsomeone \\<b\\>\\#\u200b1') && last.body.body.includes('\n> regel 2'));
  assert(last.body.title.startsWith('chess: Très leuk'));

  // Contact details are taken out, ordinary numbers stay
  await send(comment({ text: 'Mail jan@voorbeeld.be of bel 0470 12 34 56 of +32 470/12.34.56. Score 123456789, 10.5 en 2048.' }));
  last = got.at(-1).body.body.replaceAll('\\', '');
  assert(!/voorbeeld|0470|470/.test(last), last);
  assert(last.includes('Score 123456789, 10.5 en 2048.'), last);

  // Extra fields are not passed on
  await send(comment({ text: 'hallo', name: 'Jan Peeters' }));
  assert(!JSON.stringify(got.at(-1).body).includes('Peeters'));

  // The same comment twice arrives once
  let before = got.length;
  const twice = comment({ text: 'twee keer' });
  assert.deepEqual([await send(twice), await send(twice)], [201, 200]);
  assert.equal(got.length, before + 1);

  // A program that fills in the hidden field, and everything that is not a proper comment
  before = got.length;
  assert.equal(await send(comment({ website: 'https://spam.example' })), 200);
  for (const wrong of [
    comment({ difficulty: 6 }), comment({ fun: '5' }), comment({ game: '../../x' }), comment({ language: 'xx' }),
    comment({ id: 'x' }), comment({ text: 'a'.repeat(1001) }), comment({ difficulty: null, fun: null, text: '  ' }), 'no json', 'null'
  ]) assert.equal(await send(wrong), 400, JSON.stringify(wrong));
  assert.equal(await send('x'.repeat(9000)), 413);
  assert.equal(await send(comment(), { Origin: 'https://other.example' }), 403);
  assert.equal(await send(comment(), { Origin: '' }), 403);
  assert.equal((await fetch(RELAY + '/')).status, 404);
  assert.equal(got.length, before);

  // GitHub has a problem: the sender hears "later", and the second try works
  nextAnswers = [500];
  const unlucky = comment({ text: 'pech' });
  assert.deepEqual([await send(unlucky), await send(unlucky)], [502, 201]);
  nextAnswers = [409, 409];                         // two ratings in the same second
  assert.equal(await send(comment()), 201);

  // The browser's question beforehand
  const question = await fetch(RELAY + '/comment', { method: 'OPTIONS', headers: { Origin: SITE } });
  assert.equal(question.status, 204);
  assert.equal(question.headers.get('Access-Control-Allow-Origin'), SITE);

  // The developer version
  const dev = (name, code, body = '{"message":"m","content":"eA=="}') =>
    fetch(`${RELAY}/dev/${name}`, { method: 'PUT', body, headers: { Authorization: `Bearer ${code}` } }).then(answer => answer.status);
  assert.equal(await dev('20261225-1010-chess/screenshot.jpg', CODE), 201);
  assert.equal(got.at(-1).path, '/repos/1560-Games/1560-comments/contents/comments/20261225-1010-chess/screenshot.jpg');
  assert.deepEqual(got.at(-1).body, { message: 'm', content: 'eA==' });
  nextAnswers = [422];                              // it was there already
  assert.equal(await dev('20261225-1010-chess/comment.json', CODE), 201);
  before = got.length;
  assert.equal(await dev('20261225-1010-chess/comment.json', 'wrong'), 401);
  assert.equal(await dev('20261225-1010-chess/other.txt', CODE), 400);
  assert.equal(await dev('..%2f..%2fREADME.md', CODE), 400);
  assert.equal(got.length, before);

  // One sender can send 40 a day, someone else can still send after that
  const answers = [];
  for (let i = 0; i < 45; i++) answers.push(await send(comment(), { 'CF-Connecting-IP': '2001:db8:0:1::' + i }));
  assert.equal(answers.filter(status => status === 201).length, 40);
  assert.equal(answers.at(-1), 429);
  assert.equal(await send(comment(), { 'CF-Connecting-IP': '192.0.2.77' }), 201);

  // Everybody together: 300 a day
  let accepted = 0;
  for (let i = 0; i < 300; i++) if (await send(comment(), { 'CF-Connecting-IP': '198.51.100.' + i % 250 }) === 201) accepted++;
  const all = got.filter(one => !one.path.includes('/contents/comments/') && one.status === 201).length;
  // The unlucky one counted twice, since GitHub was asked twice
  assert.equal(all, 299);
  assert(accepted < 300);
  console.log(`All tests passed, ${got.length} messages reached the imitation of GitHub.`);
}

github.listen(8799, async () => {
  const relay = spawn(process.env.WRANGLER ?? 'wrangler', ['dev', '--port', '8798', '--ip', '127.0.0.1', '--inspector-port', '0'],
    { cwd: folder, detached: true, env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' } });
  let log = '';
  relay.stdout.on('data', part => log += part);
  relay.stderr.on('data', part => log += part);
  let failed = 0;
  try {
    for (let i = 0; i < 60; i++) {
      if (await fetch(RELAY + '/').then(() => true, () => false)) break;
      await new Promise(done => setTimeout(done, 1000));
    }
    await test();
  } catch (problem) {
    console.error(problem, '\n', log.slice(-3000));
    failed = 1;
  }
  process.kill(-relay.pid);
  fs.rmSync(folder, { recursive: true, force: true });
  process.exit(failed);
});
