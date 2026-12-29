/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  add-to-home.js: puts one game on the home screen of your phone, with its own picture and name.
  Only on the website: make-website.sh adds it to every game, after share.js.
  1. The button "Add to home screen" on the start screen of the game. Chrome and Edge then ask if you are sure. Other
     browsers don't let a page do this, so there we explain where to find it.
  2. A game opened from the home screen stores itself on the device, so it works without internet.
*/
// Everything is inside one function, so our names never clash with those of a game
(() => {
  const id = location.pathname.split('/').at(-2);
  const home = document.getElementById('home');
  const gameLink = new URL('./', location.href).href;

  // Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
  Object.assign(TEXTS, {
    toHome: { en: 'Add to home screen', nl: 'Zet op je startscherm', fr: 'Ajouter à l’écran d’accueil', de: 'Zum Startbildschirm' },
    toHomeAbout: {
      en: 'The game then gets its own picture among your apps, and you can play it without internet.',
      nl: 'Het spel krijgt dan een eigen plaatje tussen je apps, en je kunt het zonder internet spelen.',
      fr: 'Le jeu a alors sa propre image parmi vos applis, et vous pouvez y jouer sans internet.',
      de: 'Das Spiel bekommt dann ein eigenes Bild zwischen deinen Apps, und du kannst es ohne Internet spielen.'
    },
    toHomeIPhone: {
      en: 'Tap the Share button of your browser and choose “Add to Home Screen”. Open the game there once with internet.',
      nl: 'Tik op de deelknop van je browser en kies ‘Zet op beginscherm’. Open het spel daar één keer met internet.',
      fr: 'Touchez le bouton Partager de votre navigateur et choisissez « Sur l’écran d’accueil ». Ouvrez-y le jeu une fois avec internet.',
      de: 'Tippe in deinem Browser auf „Teilen“ und wähle „Zum Home-Bildschirm“. Öffne das Spiel dort einmal mit Internet.'
    },
    toHomeIPhoneProgress: {
      en: 'On an iPhone or iPad the game starts there from zero: it cannot see what you played in the browser.',
      nl: 'Op een iPhone of iPad begint het spel daar van nul: het ziet niet wat je in de browser speelde.',
      fr: 'Sur un iPhone ou un iPad, le jeu y repart de zéro : il ne voit pas vos parties du navigateur.',
      de: 'Auf einem iPhone oder iPad fängt das Spiel dort von vorn an: Es sieht nicht, was du im Browser gespielt hast.'
    },
    toHomeOther: {
      en: 'Open the menu of your browser and choose “Add to Home screen” or “Install app”. If you already have the app 1560 Games, then choose “Create shortcut”.',
      nl: 'Open het menu van je browser en kies ‘Toevoegen aan startscherm’ of ‘App installeren’. Heb je de app 1560 Games al, kies dan ‘Snelkoppeling maken’.',
      fr: 'Ouvrez le menu de votre navigateur et choisissez « Ajouter à l’écran d’accueil » ou « Installer l’application ». Si vous avez déjà l’appli 1560 Games, choisissez « Créer un raccourci ».',
      de: 'Öffne das Menü deines Browsers und wähle „Zum Startbildschirm hinzufügen“ oder „App installieren“. Hast du die App 1560 Games schon, dann wähle „Verknüpfung erstellen“.'
    },
    toHomeInApp: {
      en: 'You are in the app 1560 Games now, and only your browser can do this. Copy the link and open it in your browser, such as Chrome or Safari.',
      nl: 'Je zit nu in de app 1560 Games, en alleen je browser kan dit. Kopieer de link en open die in je browser, zoals Chrome of Safari.',
      fr: 'Vous êtes dans l’appli 1560 Games, et seul votre navigateur peut le faire. Copiez le lien et ouvrez-le dans votre navigateur, comme Chrome ou Safari.',
      de: 'Du bist gerade in der App 1560 Games, und nur dein Browser kann das. Kopiere den Link und öffne ihn in deinem Browser, etwa Chrome oder Safari.'
    },
    toHomeCopy: { en: 'Copy the link', nl: 'Kopieer de link', fr: 'Copier le lien', de: 'Link kopieren' }
  });

  // The name under the picture is in the language of the player, so there is a manifest for each language
  const manifest = document.querySelector('link[rel="manifest"]');
  const pickManifest = () => { manifest.href = `../../manifests/${id}-${document.documentElement.lang}.webmanifest`; };
  pickManifest();
  new MutationObserver(pickManifest).observe(document.documentElement, { attributeFilter: ['lang'] });

  // The picture on the home screen opens the game with ?home-screen, see make-manifests.js. We remember that for as long
  // as this window is open, and take it out of the address.
  const FROM_HOME = '1560.fromHome';
  let fromHome = new URLSearchParams(location.search).has('home-screen');
  try {
    if (fromHome) sessionStorage.setItem(FROM_HOME, id);
    fromHome = sessionStorage.getItem(FROM_HOME) === id;
  } catch { /* no storage */ }
  if (location.search.includes('home-screen')) history.replaceState(history.state, '', location.pathname + location.hash);

  const inApp = matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches || navigator.standalone === true;
  // An iPad says it is a Mac, but a Mac has no touch screen
  const isIPhone = /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  /* ---------- Playing without internet ---------- */

  // Whoever has all games already has this one too. Otherwise sw.js stores only this game.
  async function storeGame() {
    if (!('serviceWorker' in navigator)) return;
    try {
      const worker = await navigator.serviceWorker.getRegistration()
        ?? await navigator.serviceWorker.register(`../../sw.js?only=${id}`, { scope: './' });
      startNewVersion(worker);
    } catch { /* it only works online */ }
  }

  // A new version that is ready starts when you open the game, but never in the middle of one
  function startNewVersion(worker) {
    if (!worker.waiting || home.hidden || document.querySelector('dialog[open]')) return;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!home.hidden) location.reload(); }, { once: true });
    worker.waiting.postMessage('start if alone');
  }

  if (fromHome) window.addEventListener('load', storeGame);   // once the page is ready, so storing does not slow it down

  /* ---------- The button ---------- */

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'share-button to-home-button statistics-button';
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 8v7M8.5 11.5h7"/></svg><span data-text="toHome"></span>`;
  button.hidden = fromHome;
  home.querySelector('.share-button').after(button);

  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'to-home-title');
  const steps = isIPhone ? ['toHomeIPhone', 'toHomeIPhoneProgress'] : ['toHomeOther'];
  dialog.innerHTML = `<h2 id="to-home-title" data-text="toHome"></h2>
    ${['toHomeAbout', ...(inApp ? ['toHomeInApp'] : []), ...steps].map(key => `<p data-text="${key}"></p>`).join('')}
    ${inApp ? '<button type="button" class="main-button" data-copy><span role="status" data-text="toHomeCopy"></span></button>' : ''}
    <button type="button" class="${inApp ? 'plain-button' : 'main-button'}" data-shut data-text="close"></button>`;
  document.body.append(dialog);

  // Chrome and Edge tell us when they can do it. We keep that question for our own button.
  let question = null;
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); question = event; });
  window.addEventListener('appinstalled', () => { button.hidden = true; });

  // Many games listen to every tap on their start screen or in their pop-ups. These taps are not for them.
  button.addEventListener('click', event => {
    event.stopPropagation();
    storeGame();
    if (!question) { dialog.showModal(); return; }
    question.prompt();
    question = null;          // it can be asked only once, after that we show the explanation
  });
  dialog.addEventListener('click', async event => {
    event.stopPropagation();
    if (event.target.closest('[data-shut]')) dialog.close();
    const words = event.target.closest('[data-copy]')?.querySelector('span');
    if (!words) return;
    const answer = await navigator.clipboard.writeText(gameLink).then(() => 'shareCopied', () => 'shareFailed');   // from share.js
    words.textContent = t(answer);
    setTimeout(() => { words.textContent = t('toHomeCopy'); }, 2500);
  });

  translatePage();                     // from language.js: fills in the words
})();
