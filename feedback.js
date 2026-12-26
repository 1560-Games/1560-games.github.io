/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  feedback.js: players tell us what they think, without an account. It works on the start screen and in every game.
  It has two parts:
  1. The outbox. A comment first goes into a small store on this device, and from there to our relay
     (see source/relay). Without internet it waits, and goes out the next time a page opens with internet.
  2. The button and the pop-up for players.
  test-mode.js uses the outbox too, through window.feedback.
  It is loaded last, after language.js, the texts, and all-games.js or backup.js.
*/
// Everything is inside one function, so our names never clash with those of a game
(() => {
  // The address of the relay, such as https://1560-comments.example.workers.dev
  // As long as it is empty, players see no button and nothing is sent.
  const RELAY = 'https://1560-comments.1560-games.workers.dev';
  const LONGEST_TEXT = 1000;      // the relay has the same limit

  const folder = new URL('./', document.currentScript.src).href;
  const inGame = location.pathname.match(/\/games\/([a-z0-9-]+)\//)?.[1];   // undefined on the start screen

  /* ---------- 1. The outbox ----------
     IndexedDB is a store in the browser like localStorage, but it also has room for pictures. And what is
     in here does not end up in the backup file of the player. It has two drawers: "waiting" and "settings". */
  let opened = null;
  function openStore() {
    opened ??= new Promise((done, failed) => {
      const question = indexedDB.open('1560-feedback', 1);
      question.onupgradeneeded = () => {
        question.result.createObjectStore('waiting', { keyPath: 'id' });
        question.result.createObjectStore('settings');
      };
      question.onsuccess = () => done(question.result);
      question.onerror = () => { opened = null; failed(question.error); };
    });
    return opened;
  }

  // One action on one drawer, for example inStore('waiting', 'put', comment)
  async function inStore(drawer, action, ...values) {
    const store = await openStore();
    return new Promise((done, failed) => {
      const work = store.transaction(drawer, action.startsWith('get') || action === 'count' ? 'readonly' : 'readwrite');
      const question = work.objectStore(drawer)[action](...values);
      work.oncomplete = () => done(question.result);
      work.onerror = work.onabort = () => failed(work.error);
    });
  }

  const post = (path, method, body, headers = {}) => fetch(RELAY + path, {
    method, body, headers: { 'Content-Type': 'application/json', ...headers },
    credentials: 'omit', referrerPolicy: 'no-referrer'          // nothing goes along that we did not ask for
  }).then(answer => answer.status, () => 0);                    // 0: no internet

  // A text of any language as base64, the form in which GitHub wants a file
  function base64(text) {
    let bytes = '';
    for (const byte of new TextEncoder().encode(text)) bytes += String.fromCharCode(byte);
    return btoa(bytes);
  }

  // Both give 'sent', 'waiting' or, when it can never arrive, 'refused'
  async function sendFromPlayer({ id, game, language, difficulty, fun, text, website }) {
    const status = await post('/comment', 'POST', JSON.stringify({ id, game, language, difficulty, fun, text, website }));
    if (status === 200 || status === 201) return 'sent';
    return status === 0 || status === 429 || status >= 500 ? 'waiting' : 'refused';
  }

  // What the relay answered to the last tester's comment, for the menu of the test mode. 0: not reached.
  let testerStatus = null;

  // A tester's comment is a folder with two files. The picture goes first, so whoever finds the comment
  // also finds the picture. A file that is there already counts as sent.
  async function sendFromTester({ picture, folderName, ...comment }) {
    const code = await inStore('settings', 'get', 'code');
    if (!code) return 'wrong code';
    const files = [['comment.json', base64(JSON.stringify(comment, null, 1))]];
    if (picture) files.unshift(['screenshot.jpg', picture.slice(picture.indexOf(',') + 1)]);
    for (const [name, content] of files) {
      const status = await post(`/dev/${folderName}/${name}`, 'PUT',
        JSON.stringify({ message: `Comment ${folderName}`, content }), { Authorization: `Bearer ${code}` });
      testerStatus = status;
      if (status === 401) return 'wrong code';
      if (status !== 200 && status !== 201) return 'waiting';   // keep it, whatever went wrong
    }
    return 'sent';
  }

  // Sends everything that waits, oldest first. Gives the result per id. Only one round at a time.
  let round = Promise.resolve({});
  function sendAll() {
    round = round.catch(() => {}).then(async () => {
      const results = {};
      if (!RELAY) return results;
      const waiting = (await inStore('waiting', 'getAll')).sort((a, b) => a.written.localeCompare(b.written));
      for (const comment of waiting) {
        const result = await (comment.kind === 'tester' ? sendFromTester(comment) : sendFromPlayer(comment));
        results[comment.id] = result;
        if (result === 'sent' || result === 'refused') await inStore('waiting', 'delete', comment.id);
      }
      return results;
    });
    return round;
  }

  // crypto.randomUUID exists only on https and localhost, which is where the games run
  async function send(comment) {
    const written = new Date().toISOString();
    const full = { ...comment, id: crypto.randomUUID(), written, language };
    // For example 20261225-101502-chess
    if (comment.kind === 'tester') full.folderName = `${written.slice(0, 19).replace(/[-:]/g, '').replace('T', '-')}-${comment.game}`;
    await inStore('waiting', 'put', full);
    return (await sendAll())[full.id] ?? 'waiting';
  }

  window.feedback = {
    send,                                                              // 'sent', 'waiting', 'wrong code' or 'refused'
    waiting: () => inStore('waiting', 'count'),                        // how many still wait
    // An empty code clears it
    useCode: async code => { await inStore('settings', 'put', code.trim(), 'code'); await sendAll(); },
    // For saving a tester's comments as a file: all that wait, and taking them out afterwards
    list: async () => (await inStore('waiting', 'getAll')).filter(comment => comment.kind === 'tester'),
    remove: async ids => { for (const id of ids) await inStore('waiting', 'delete', id); },
    // Tries again now. Then tells how the last try went: 201 is good, 401 is a wrong code, null is no try at all.
    retry: async () => { testerStatus = null; await sendAll(); return testerStatus; },
    hasCode: async () => Boolean(await inStore('settings', 'get', 'code'))
  };

  // What still waits goes out when a page opens, and as soon as there is internet again
  if (RELAY) {
    window.addEventListener('load', () => sendAll().catch(() => { /* no store, so nothing waits */ }));
    window.addEventListener('online', () => sendAll().catch(() => {}));
  }

  /* ---------- 2. The button and the pop-up ---------- */

  // Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
  Object.assign(TEXTS, {
    feedback: { en: 'What do you think?', nl: 'Wat vind je ervan?', fr: 'Votre avis', de: 'Deine Meinung' },
    feedbackGame: { en: 'Which game is it about?', nl: 'Over welk spel gaat het?', fr: 'De quel jeu s’agit-il ?', de: 'Um welches Spiel geht es?' },
    feedbackAll: { en: 'All of 1560 Games', nl: 'Heel 1560 Games', fr: 'Tout 1560 Games', de: '1560 Games insgesamt' },
    feedbackDifficulty: { en: 'How hard is this game?', nl: 'Hoe moeilijk is dit spel?', fr: 'Ce jeu est-il difficile ?', de: 'Wie schwer ist dieses Spiel?' },
    feedbackEasy: { en: 'very easy', nl: 'heel makkelijk', fr: 'très facile', de: 'sehr leicht' },
    feedbackHard: { en: 'very hard', nl: 'heel moeilijk', fr: 'très difficile', de: 'sehr schwer' },
    feedbackFun: { en: 'How much fun is it?', nl: 'Hoe leuk is het?', fr: 'Est-il amusant ?', de: 'Wie viel Spaß macht es?' },
    feedbackNotFun: { en: 'no fun', nl: 'niet leuk', fr: 'pas amusant', de: 'kein Spaß' },
    feedbackGreat: { en: 'great fun', nl: 'superleuk', fr: 'très amusant', de: 'riesiger Spaß' },
    feedbackText: { en: 'What can be better?', nl: 'Wat kan er beter?', fr: 'Que peut-on améliorer ?', de: 'Was kann besser werden?' },
    feedbackTip: {
      en: 'You don’t have to fill in everything. Do not write your name, address or phone number.',
      nl: 'Je hoeft niet alles in te vullen. Schrijf je naam, adres of telefoonnummer er niet bij.',
      fr: 'Vous n’êtes pas obligé de tout remplir. N’écrivez ni votre nom, ni votre adresse, ni votre numéro de téléphone.',
      de: 'Du musst nicht alles ausfüllen. Schreib deinen Namen, deine Adresse oder Telefonnummer nicht dazu.'
    },
    feedbackPrivacy: { en: 'Where does this go?', nl: 'Waar gaat dit naartoe?', fr: 'Où va ce message ?', de: 'Wohin geht das?' },
    feedbackPrivacyText: {
      en: 'Only when you tap Send, we get what you filled in, the game and your language. We don’t know who you are, so we can’t answer you. It travels through Cloudflare to a closed list on GitHub that only the makers of 1560 Games read. As with every website, Cloudflare sees your internet address. We only use it to stop spam and do not keep it.',
      nl: 'Pas als je op Verstuur tikt, krijgen wij wat je invulde, het spel en je taal. We weten niet wie je bent, dus we kunnen je niet antwoorden. Het gaat via Cloudflare naar een gesloten lijst op GitHub, die alleen de makers van 1560 Games lezen. Zoals bij elke website ziet Cloudflare je internetadres. We gebruiken dat alleen om spam tegen te houden en bewaren het niet.',
      fr: 'C’est seulement quand vous touchez Envoyer que nous recevons vos réponses, le jeu et votre langue. Nous ne savons pas qui vous êtes et ne pouvons donc pas vous répondre. Le message passe par Cloudflare et arrive dans une liste fermée sur GitHub, lue uniquement par les créateurs de 1560 Games. Comme pour tout site web, Cloudflare voit votre adresse internet. Nous l’utilisons seulement contre le spam et ne la conservons pas.',
      de: 'Erst wenn du auf Senden tippst, bekommen wir deine Angaben, das Spiel und deine Sprache. Wir wissen nicht, wer du bist, und können dir deshalb nicht antworten. Es geht über Cloudflare in eine geschlossene Liste auf GitHub, die nur die Macher von 1560 Games lesen. Wie bei jeder Website sieht Cloudflare deine Internetadresse. Wir nutzen sie nur gegen Spam und speichern sie nicht.'
    },
    feedbackSend: { en: 'Send', nl: 'Verstuur', fr: 'Envoyer', de: 'Senden' },
    feedbackClose: { en: 'Close', nl: 'Sluiten', fr: 'Fermer', de: 'Schließen' },
    feedbackEmpty: { en: 'Pick a number or write something first.', nl: 'Kies eerst een cijfer of schrijf iets.', fr: 'Choisissez d’abord un chiffre ou écrivez quelque chose.', de: 'Wähle zuerst eine Zahl oder schreib etwas.' },
    feedbackSent: { en: 'Thank you! Your message has been sent.', nl: 'Bedankt! Je bericht is verstuurd.', fr: 'Merci ! Votre message est envoyé.', de: 'Danke! Deine Nachricht ist verschickt.' },
    feedbackWaiting: {
      en: 'Thank you! It can’t be sent right now. It stays on this device and goes out by itself when you play with internet again.',
      nl: 'Bedankt! Versturen lukt nu niet. Je bericht blijft op dit toestel en vertrekt vanzelf als je weer met internet speelt.',
      fr: 'Merci ! L’envoi est impossible pour le moment. Votre message reste sur cet appareil et partira tout seul quand vous jouerez de nouveau avec internet.',
      de: 'Danke! Senden geht gerade nicht. Deine Nachricht bleibt auf diesem Gerät und geht von selbst raus, wenn du wieder mit Internet spielst.'
    },
    feedbackFailed: { en: 'That did not work. Your message was not sent.', nl: 'Dat is niet gelukt. Je bericht is niet verstuurd.', fr: 'Cela n’a pas fonctionné. Votre message n’est pas envoyé.', de: 'Das hat nicht geklappt. Deine Nachricht wurde nicht verschickt.' }
  });

  if (RELAY) {
    document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${folder}feedback.css">`);

    // In a game the button comes below Statistics, on the start screen next to the other wide buttons
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `${inGame ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>' : ''}<span data-text="feedback"></span>`;
    button.className = 'feedback-button ' + (inGame ? 'statistics-button' : 'wide-button');
    if (inGame) {
      const statistics = document.getElementById('statistics-button');
      if (statistics) statistics.after(button); else document.getElementById('home').append(button);
    } else {
      button.style.marginLeft = '8px';
      document.getElementById('backup-button').after(button);
    }

    const scale = (name, low, high) => `
      <fieldset class="feedback-rating"><legend class="feedback-label" data-text="${name === 'fun' ? 'feedbackFun' : 'feedbackDifficulty'}"></legend>
        <div class="feedback-scale">${[1, 2, 3, 4, 5].map(number =>
          `<label><input type="radio" name="${name}" value="${number}"><span>${number}</span></label>`).join('')}</div>
        <div class="feedback-ends"><span data-text="${low}"></span><span data-text="${high}"></span></div>
      </fieldset>`;
    document.body.insertAdjacentHTML('beforeend', `
      <dialog id="feedback-dialog" aria-labelledby="feedback-title"><form method="dialog">
        <h2 id="feedback-title"><span data-text="feedback"></span></h2>
        <div class="feedback-fields">
          ${inGame ? '' : `<label class="feedback-label" for="feedback-game" data-text="feedbackGame"></label>
            <select id="feedback-game" name="game"></select>`}
          ${scale('difficulty', 'feedbackEasy', 'feedbackHard')}
          ${scale('fun', 'feedbackNotFun', 'feedbackGreat')}
          <label class="feedback-label" for="feedback-text" data-text="feedbackText"></label>
          <textarea id="feedback-text" name="text" maxlength="${LONGEST_TEXT}" autocomplete="off"></textarea>
          <p class="feedback-tip" data-text="feedbackTip"></p>
          <div class="feedback-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>
          <details><summary data-text="feedbackPrivacy"></summary><p data-text="feedbackPrivacyText"></p></details>
        </div>
        <p class="feedback-message" role="status"></p>
        <button type="submit" class="feedback-send" data-text="feedbackSend"></button>
        <button type="button" class="feedback-close" data-text="feedbackClose"></button>
      </form></dialog>`);

    const dialog = document.getElementById('feedback-dialog');
    const form = dialog.querySelector('form');
    const message = dialog.querySelector('.feedback-message');
    const sendButton = dialog.querySelector('.feedback-send');

    // "All of 1560 Games" is about the whole site, so then the two questions about one game stay away
    function showRatings() {
      if (inGame) return;
      for (const rating of form.querySelectorAll('.feedback-rating')) rating.hidden = form.elements.game.value === 'home';
    }

    function showForm() {
      form.reset();
      message.textContent = '';
      form.querySelector('.feedback-fields').hidden = sendButton.hidden = false;
      if (!inGame) {
        form.elements.game.innerHTML = `<option value="home">${t('feedbackAll')}</option>` +
          GAMES.map(game => `<option value="${game.id}">${t(game.name)}</option>`).join('');
        showRatings();
      }
      dialog.showModal();
      dialog.scrollTop = 0;
    }

    // Many games listen to every tap on their start screen. This tap is not for them.
    button.addEventListener('click', event => { event.stopPropagation(); showForm(); });
    if (!inGame) form.elements.game.addEventListener('change', showRatings);
    dialog.querySelector('.feedback-close').addEventListener('click', () => dialog.close());

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const filled = new FormData(form), game = inGame ?? filled.get('game');
      const rating = name => game === 'home' || !filled.get(name) ? null : Number(filled.get(name));
      const comment = {
        kind: 'player', game, difficulty: rating('difficulty'), fun: rating('fun'),
        text: form.elements.text.value.trim(), website: filled.get('website')
      };
      if (!comment.text && comment.difficulty === null && comment.fun === null) {
        message.textContent = t('feedbackEmpty');
        return;
      }
      sendButton.disabled = true;
      const result = await send(comment).catch(() => 'refused');
      sendButton.disabled = false;
      message.textContent = t({ sent: 'feedbackSent', waiting: 'feedbackWaiting' }[result] ?? 'feedbackFailed');
      // After a failure the words stay, so nothing has to be typed again
      if (result !== 'refused') form.querySelector('.feedback-fields').hidden = sendButton.hidden = true;
    });

    translatePage();      // from language.js: fills in the words of the button and the pop-up
  }
})();
