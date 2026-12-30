/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  push.js: sends a notification to a phone, for tables.js.
  Every browser has a push service of its maker, for example of Google for Chrome. The phone gives us an address
  there and two keys. We lock the message with those keys, so the push service cannot read it, and sign it with our
  own key, so nobody else can send something to that address.
  Written after RFC 8291 (locking), RFC 8188 (the shape of the message) and RFC 8292 (signing).
*/

const bytesOf = text => new TextEncoder().encode(text);
const toText = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const fromText = text => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), letter => letter.charCodeAt(0));

function join(...parts) {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let place = 0;
  for (const part of parts) { all.set(part, place); place += part.length; }
  return all;
}

/* ---------- The address of a phone ---------- */

// `hosts` is PUSH_HOSTS in wrangler.jsonc. Without that list, somebody could make us send messages to any website.
export function isSubscription(sent, hosts) {
  const { endpoint, p256dh, auth } = sent ?? {};
  if (typeof endpoint !== 'string' || endpoint.length > 800 || !URL.canParse(endpoint)) return false;
  const { origin } = new URL(endpoint);
  const isKnown = hosts.split(' ').some(host => {
    const [start, end] = host.split('*');                  // "https://*.push.apple.com"
    return end === undefined ? origin === host : origin.startsWith(start) && origin.endsWith(end);
  });
  return isKnown && /^[A-Za-z0-9_-]{87}$/.test(p256dh) && /^[A-Za-z0-9_-]{22}$/.test(auth);
}

/* ---------- Our own key ---------- */

// Made once, see Doorman in tables.js. The public half goes to the phones, the private half never leaves Cloudflare.
export async function makeSigningKey() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return {
    publicKey: toText(await crypto.subtle.exportKey('raw', pair.publicKey)),
    privateKey: await crypto.subtle.exportKey('jwk', pair.privateKey)
  };
}

async function sign(endpoint, { publicKey, privateKey }, contact) {
  const key = await crypto.subtle.importKey('jwk', privateKey, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const part = object => toText(bytesOf(JSON.stringify(object)));
  const claims = { aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contact };
  const text = `${part({ typ: 'JWT', alg: 'ES256' })}.${part(claims)}`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, bytesOf(text));
  return `vapid t=${text}.${toText(signature)}, k=${publicKey}`;
}

/* ---------- Locking the message ---------- */

async function derive(salt, secret, info, length) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

async function lock(text, { p256dh, auth }) {
  const curve = { name: 'ECDH', namedCurve: 'P-256' }, phoneKey = fromText(p256dh);
  const pair = await crypto.subtle.generateKey(curve, true, ['deriveBits']);
  const ourKey = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'ECDH', public: await crypto.subtle.importKey('raw', phoneKey, curve, false, []) }, pair.privateKey, 256));

  const secret = await derive(fromText(auth), shared, join(bytesOf('WebPush: info\0'), phoneKey, ourKey), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', await derive(salt, secret, bytesOf('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const nonce = await derive(salt, secret, bytesOf('Content-Encoding: nonce\0'), 12);
  const locked = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, join(bytesOf(text), [2]));   // 2: the last part

  const size = [0, 0, 16, 0];                              // 4096, the largest size of a part
  return join(salt, size, [ourKey.length], ourKey, new Uint8Array(locked));
}

/* ---------- Sending ---------- */

// Gives false when the address no longer exists, for example because the player turned notifications off.
// `topic` replaces an older message with the same topic that the phone did not get yet.
export async function sendPush(subscription, message, topic, signingKey, contact) {
  const { status } = await fetch(subscription.endpoint, {
    method: 'POST',
    headers: {
      'Authorization': await sign(subscription.endpoint, signingKey, contact),
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      'TTL': String(7 * 24 * 3600),                        // how long they keep it while the phone is off, in seconds
      'Urgency': 'high',
      'Topic': topic
    },
    body: await lock(JSON.stringify(message), subscription)
  });
  return status !== 404 && status !== 410;
}
