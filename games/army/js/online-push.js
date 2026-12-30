/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-push.js: a notification when your friend has moved, while the game is closed. Load it after online.js.
  This file is the same in every game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to the games that load it.

  It only starts when the player asks for it. The browser then makes an address at the push service of its maker, and
  our server gets that address for every table where this player sits. The message holds no words, only the table and
  a note such as "check". The words come from this device: remember() stores them where sw.js can read them.

    onlinePush.canUse          can this browser do it? On an iPhone only from the home screen.
    onlinePush.isOn            are the notifications on? Right after start() is done.
    await onlinePush.start()   call it once at the start
    await onlinePush.turnOn()  asks the player for permission. Throws an error with a key of online-texts.js.
    await onlinePush.turnOff()
    await onlinePush.sync(place)              tells the server where to send them, if it doesn't know yet. True if it was new.
    onlinePush.remember(table, title, words)  words: { turn: 'It is your turn', check: ... }, a text for every note
    onlinePush.forget(table)                  the game was removed
    onlinePush.clear(table)                   takes a notification away, because the player opened the game
*/

const onlinePush = (() => {
  const canUse = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let subscription = null;

  // Whoever has all games already has the worker. Otherwise it only stores this game, just like in add-to-home.js.
  async function startWorker() {
    const id = location.pathname.split('/').at(-2);
    await navigator.serviceWorker.getRegistration() ?? await navigator.serviceWorker.register(`../../sw.js?only=${id}`, { scope: './' });
    // Storing the files can fail, and then this would never be ready
    return Promise.race([navigator.serviceWorker.ready, new Promise((_, reject) => setTimeout(reject, 60000))]);
  }

  async function start() {
    if (!canUse || Notification.permission !== 'granted') return;
    const worker = await navigator.serviceWorker.getRegistration().catch(() => null);
    subscription = await worker?.pushManager.getSubscription().catch(() => null) ?? null;
  }

  async function turnOn() {
    if (await Notification.requestPermission() !== 'granted') throw new Error('pushRefused');
    try {
      const answer = await fetch(ONLINE_SERVER + '/push-key', { signal: AbortSignal.timeout(10000) });
      const { publicKey } = await answer.json(), worker = await startWorker();
      subscription = await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
    } catch { throw new Error('pushFailed'); }
  }

  // The server notices by itself that the address no longer exists
  async function turnOff() {
    await subscription?.unsubscribe().catch(() => { /* no internet: it is gone here anyway */ });
    subscription = null;
  }

  // place.push is the address that the server knows for this table
  async function sync(place) {
    if (!subscription || place.push === subscription.endpoint) return false;
    const { endpoint, keys: { p256dh, auth } } = subscription.toJSON();
    try { await online.setPush(place, { endpoint, p256dh, auth }); } catch { return false; }   // next time
    place.push = endpoint;
    return true;
  }

  /* ---------- What sw.js needs ---------- */

  const openStore = () => caches.open('1560-games-online');
  const addressOf = table => new URL(`../../online/${table}`, location.href).href;
  const known = {};                      // what we stored already

  async function remember(table, title, words) {
    const text = JSON.stringify({ title, words });
    if (!subscription || known[table] === text) return;
    known[table] = text;
    try { await (await openStore()).put(addressOf(table), new Response(text)); } catch { /* then it has less words */ }
  }

  async function forget(table) {
    delete known[table];
    try { await (await openStore()).delete(addressOf(table)); } catch { /* no storage */ }
  }

  async function clear(table) {
    if (!subscription) return;
    try {
      const worker = await navigator.serviceWorker.getRegistration();
      for (const notification of await worker.getNotifications({ tag: table })) notification.close();
    } catch { /* it stays until you swipe it away */ }
  }

  // Somebody tapped a notification while a page of this game was open, see sw.js
  if (canUse) navigator.serviceWorker.addEventListener('message', ({ data }) => { if (data?.openTable) location.hash = `online-${data.openTable}`; });

  return { canUse, get isOn() { return Boolean(subscription); }, start, turnOn, turnOff, sync, remember, forget, clear };
})();
