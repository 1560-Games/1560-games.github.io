/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  install.js: only on the website, not in the Android app.
  1. Starts sw.js, which keeps all games on the device so they work without internet, and lets a new version start.
  2. Adds the button "Install on this device" to the home screen.
  It is loaded after games.js and before menu.js, so menu.js fills in the words.
*/
Object.assign(TEXTS, {
  install: { en: 'Install on this device', nl: 'Op dit toestel installeren', fr: 'Installer sur cet appareil', de: 'Auf diesem Gerät installieren' },
  installIPhone: {
    en: 'Tap the Share button of your browser and choose “Add to Home Screen”. Open it there once with internet, after that you can also play without.',
    nl: 'Tik op de deelknop van je browser en kies ‘Zet op beginscherm’. Open het daar één keer met internet, daarna kun je ook zonder spelen.',
    fr: 'Touchez le bouton Partager de votre navigateur et choisissez « Sur l’écran d’accueil ». Ouvrez-le une fois avec internet, ensuite vous pouvez aussi jouer sans.',
    de: 'Tippe in deinem Browser auf „Teilen“ und wähle „Zum Home-Bildschirm“. Öffne es dort einmal mit Internet, danach kannst du auch ohne spielen.'
  },
  installOther: {
    en: 'Open the menu of your browser and choose “Install app” or “Add to Home screen”. After that you can also play without internet.',
    nl: 'Open het menu van je browser en kies ‘App installeren’ of ‘Toevoegen aan startscherm’. Daarna kun je ook zonder internet spelen.',
    fr: 'Ouvrez le menu de votre navigateur et choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ». Ensuite, vous pouvez aussi jouer sans internet.',
    de: 'Öffne das Menü deines Browsers und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“. Danach kannst du auch ohne Internet spielen.'
  }
});

if ('serviceWorker' in navigator) {
  // Wait until the page is ready, so that storing the games does not slow it down
  window.addEventListener('load', async () => {
    const worker = await navigator.serviceWorker.register('sw.js').catch(() => null);   // null: it only works online
    if (!worker) return;
    // An installed app often stays open in the background for days. So we start a new version that is ready when
    // you open the start screen or come back to it, but not while you are searching or have a pop-up open.
    const startNewVersion = () => {
      if (!worker.waiting || document.querySelector('dialog[open]') || document.getElementById('search').value) return;
      // Not on the settings either: choosing a file also hides this page for a moment. copyBusy is in backup.js.
      if (pageNow() === SETTINGS || copyBusy) return;
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      worker.waiting.postMessage('start if alone');
    };
    startNewVersion();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      startNewVersion();
      worker.update().catch(() => { /* no internet: next time */ });
    });
  });
}

{
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // An iPad says it is a Mac, but a Mac has no touch screen
  const isIPhone = /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  document.getElementById('backup-button').insertAdjacentHTML('beforebegin',
    '<button id="install-button" class="wide-button" style="margin-right: 8px" data-text="install"></button>');
  document.body.insertAdjacentHTML('beforeend', `<dialog id="install-dialog" aria-labelledby="install-title">
    <h2 id="install-title" data-text="install"></h2>
    <p data-text="${isIPhone ? 'installIPhone' : 'installOther'}"></p>
    <button id="install-close" class="main-button" data-text="close"></button>
  </dialog>`);

  const button = document.getElementById('install-button');
  const dialog = document.getElementById('install-dialog');
  button.hidden = installed;

  // Chrome and Edge tell us when they can install. We keep that question for our own button.
  let question = null;
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); question = event; });
  window.addEventListener('appinstalled', () => { button.hidden = true; });

  button.addEventListener('click', () => {
    if (!question) { dialog.showModal(); return; }
    question.prompt();
    question = null;          // it can be asked only once, after that we show the explanation
  });
  document.getElementById('install-close').addEventListener('click', () => dialog.close());
}
