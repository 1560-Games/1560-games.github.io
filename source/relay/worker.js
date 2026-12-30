/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  worker.js: the relay between the website and GitHub. It runs at Cloudflare, not in the browser.
  A player has no GitHub account, and the key to our private repository may never be on the website.
  So the website sends a comment here, and this script, which does know the key, puts it on GitHub.

    POST /comment              from a player. With words it becomes an issue, with only a rating a small file.
    PUT  /dev/<comment>/<file> from the developer version, with the developer code: a screenshot or comment.json.

  Everything a player sends is checked here again. The form on the website checks it too, but
  anyone can send something here without that form.

  Addresses that start with /play are for games between two phones. Those have nothing to do with
  the comments and are in tables.js.
*/
import { DurableObject } from 'cloudflare:workers';
import { onlinePlay } from './tables.js';
export { Table, Doorman } from './tables.js';       // Cloudflare wants to find them in this file

const LONGEST_TEXT = 1000;          // characters, the same number as in feedback.js
const LARGEST_COMMENT = 8000;       // bytes
const LARGEST_DEV_FILE = 8000000;   // bytes, a screenshot is about 300,000
const PER_DAY = 300;                // comments a day from everybody together
const PER_SENDER = 40;              // a day from one internet address. A whole school can share one address.
const LANGUAGES = ['en', 'nl', 'fr', 'de'];

export default {
  async fetch(request, env) {
    if (/^\/play(\/|$)/.test(new URL(request.url).pathname)) return onlinePlay(request, env, senderOf(request));

    const headers = {
      'Access-Control-Allow-Origin': env.SITE,   // browsers only let our own website use this relay
      'Access-Control-Allow-Methods': 'POST, PUT',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
      'Cache-Control': 'no-store',
      'Vary': 'Origin'
    };
    const answer = (status, result) => Response.json({ result }, { status, headers });

    // Before a real message, a browser first asks if it may send one
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (!env.GITHUB_KEY) return answer(503, 'not ready');

    const { pathname } = new URL(request.url);
    try {
      if (request.method === 'POST' && pathname === '/comment') return answer(...await fromPlayer(request, env));
      if (request.method === 'PUT' && pathname.startsWith('/dev/')) return answer(...await fromDeveloper(request, env, pathname));
    } catch {
      return answer(502, 'try later');   // the website keeps the comment and tries again
    }
    return answer(404, 'nothing here');
  }
};

/* ---------- From a player ---------- */

// Gives [status, result]. The website keeps a comment for later at 429 and 5xx, and drops it at any other answer.
async function fromPlayer(request, env) {
  if (request.headers.get('Origin') !== env.SITE) return [403, 'not from the website'];
  const body = await readText(request, LARGEST_COMMENT);
  if (body === null) return [413, 'too long'];

  let sent;
  try { sent = JSON.parse(body); } catch { return [400, 'not a comment']; }
  // The form has a field that people cannot see. Only a program fills it in. It gets a normal
  // answer, so it does not learn that it was caught.
  if (sent?.website) return [200, 'thanks'];
  const comment = checkComment(sent);
  if (!comment) return [400, 'not a comment'];

  const guard = env.GUARD.get(env.GUARD.idFromName('all'));
  const verdict = await guard.enter(comment.id, senderOf(request));
  if (verdict === 'known') return [200, 'thanks'];        // sent twice, because our first answer got lost
  if (verdict === 'full') return [429, 'try later'];
  try {
    await (comment.text ? makeIssue(comment, env) : makeRatingFile(comment, env));
  } catch (problem) {
    await guard.forget(comment.id);                       // so the second try is not seen as known
    throw problem;
  }
  return [201, 'thanks'];
}

// Only these fields go on, whatever else was sent. Returns null when something is wrong.
function checkComment(sent) {
  const { id, game, language, difficulty = null, fun = null, text = '' } = sent ?? {};
  const isRating = value => value === null || (Number.isInteger(value) && value >= 1 && value <= 5);
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return null;
  if (typeof game !== 'string' || !/^[a-z0-9-]{1,30}$/.test(game)) return null;
  if (!LANGUAGES.includes(language) || !isRating(difficulty) || !isRating(fun)) return null;
  if (typeof text !== 'string' || text.length > LONGEST_TEXT) return null;
  const clean = withoutContact(text.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').trim());
  if (!clean && difficulty === null && fun === null) return null;
  return { id, game, language, difficulty, fun, text: clean };
}

// Children play here too. What looks like an email address or a phone number never reaches GitHub.
function withoutContact(text) {
  return text
    .replace(/[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}/g, '[email address removed]')
    .replace(/(?<![\d.,])(?:\+|0)\d(?:[ ./()-]{0,2}\d){7,12}(?!\d)/g, '[phone number removed]');
}

// The internet address, only to count per sender. Of a long one (IPv6) the first half is enough:
// one home has all addresses that start with the same half.
function senderOf(request) {
  const address = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (!address.includes(':')) return address;
  const [start, end] = address.split('::');
  const parts = start.split(':').filter(Boolean);
  if (end !== undefined) while (parts.length < 4) parts.push('0');
  return parts.slice(0, 4).join(':');
}

// Stops reading as soon as it is too much, so nobody can keep us busy with a huge message
async function readText(request, most) {
  if (Number(request.headers.get('Content-Length')) > most) return null;
  const decoder = new TextDecoder();
  let text = '', size = 0;
  for await (const part of request.body ?? []) {
    size += part.length;
    if (size > most) return null;
    text += decoder.decode(part, { stream: true });
  }
  return text + decoder.decode();
}

/* ---------- To GitHub ---------- */

function askGitHub(env, method, path, body) {
  return fetch(`${env.GITHUB}/repos/${env.REPOSITORY}/${path}`, {
    method, body,
    headers: {
      'Authorization': `Bearer ${env.GITHUB_KEY}`,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': '1560-games-relay'
    }
  });
}

// Shows the words of a player exactly as typed: no links, pictures, headings or @names that warn someone.
// \u200b is a character without width. After @ and # it stops GitHub from making a link.
const plain = text => text.replace(/[!-/:-@[-`{-~]/g, '\\$&').replace(/([@#])/g, '$1\u200b').replace(/\n/g, '  \n> ');

async function makeIssue({ game, language, difficulty, fun, text }, env) {
  const start = text.replace(/\s+/g, ' ');
  const answer = await askGitHub(env, 'POST', 'issues', JSON.stringify({
    title: `${game}: ${[...start].slice(0, 60).join('')}${[...start].length > 60 ? '…' : ''}`.replace(/([@#])/g, '$1\u200b'),
    body: `> ${plain(text)}\n\n| Game | Difficulty | Fun | Language |\n|---|---|---|---|\n` +
      `| ${game} | ${difficulty ?? '-'} of 5 | ${fun ?? '-'} of 5 | ${language} |\n\nWritten by an anonymous player on the website.`,
    labels: ['player', game]
  }));
  if (answer.status !== 201) throw new Error(`GitHub answered ${answer.status}`);
}

async function makeRatingFile({ id, game, language, difficulty, fun }, env) {
  const rating = JSON.stringify({ game, difficulty, fun, language, date: new Date().toISOString().slice(0, 10) });
  const body = JSON.stringify({ message: `Rating for ${game}`, content: btoa(rating) });
  // Two ratings in the same second get in each other's way at GitHub (409). Then we try again.
  for (let turn = 1; ; turn++) {
    const { status } = await askGitHub(env, 'PUT', `contents/ratings/${game}/${id}.json`, body);
    if (status === 201 || status === 422) return;          // 422: this rating is there already
    if (status !== 409 || turn === 4) throw new Error(`GitHub answered ${status}`);
    await new Promise(done => setTimeout(done, turn * 300 + Math.random() * 300));
  }
}

/* ---------- From the developer version ---------- */

// The body is already what GitHub wants, { message, content }, so it goes straight through. The code only
// allows adding files under comments/. The key to the repository itself stays here.
async function fromDeveloper(request, env, pathname) {
  if (!await sameCode(request.headers.get('Authorization') ?? '', env.DEV_CODE)) return [401, 'wrong code'];
  const name = pathname.match(/^\/dev\/([a-z0-9-]{1,80}\/(?:screenshot\.jpg|comment\.json))$/)?.[1];
  if (!name) return [400, 'wrong name'];
  const size = Number(request.headers.get('Content-Length'));
  if (!size || size > LARGEST_DEV_FILE) return [413, 'too large'];
  const { status } = await askGitHub(env, 'PUT', `contents/comments/${name}`, request.body);
  return status === 201 || status === 422 ? [201, 'thanks'] : [502, 'try later'];
}

// Comparing fingerprints takes equally long for every wrong code, so the time does not give anything away
async function sameCode(header, code) {
  if (!code || code.length < 16) return false;             // no code set: this way in is closed
  const fingerprint = text => crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return crypto.subtle.timingSafeEqual(await fingerprint(header), await fingerprint(`Bearer ${code}`));
}

/* ---------- The guard ----------
   There is one guard for the whole world, so its count is exact. It stores the number of comments of
   today and their random ids. Internet addresses are only in its working memory and are never stored. */
export class Guard extends DurableObject {
  senders = new Map();

  async enter(id, sender) {
    const today = new Date().toISOString().slice(0, 10);
    if (await this.ctx.storage.get('day') !== today) {
      await this.ctx.storage.deleteAll();
      await this.ctx.storage.put({ day: today, count: 0 });
      this.senders.clear();
    }
    if (await this.ctx.storage.get('id ' + id)) return 'known';
    const count = await this.ctx.storage.get('count'), fromSender = this.senders.get(sender) ?? 0;
    if (count >= PER_DAY || fromSender >= PER_SENDER) return 'full';
    this.senders.set(sender, fromSender + 1);
    await this.ctx.storage.put({ count: count + 1, ['id ' + id]: true });
    return 'new';
  }

  async forget(id) {
    await this.ctx.storage.delete('id ' + id);
  }
}
