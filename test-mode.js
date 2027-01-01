/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  test-mode.js: a round button to comment on a game while you play. The comment goes along with a
  picture of the screen and the state of the game. Only for testers: look.js loads this file when the
  test mode is on. Tap the name on the start screen seven times to switch it on (see menu.js).

  Tap the button to comment, drag it to move it, hold it for the menu.
  feedback.js keeps the comments on the device and sends them. picture.js makes the picture.
*/
{
  // English and Dutch are enough here. t() gives English in the other languages.
  const WORDS = {
    button: { en: 'Write a comment. Hold for the menu.', nl: 'Schrijf een opmerking. Houd ingedrukt voor het menu.' },
    draw: { en: 'Draw on the picture to point something out', nl: 'Teken op het beeld om iets aan te wijzen' },
    noPicture: { en: 'This browser could not make a picture. You can add a screenshot yourself.', nl: 'Deze browser kon geen beeld maken. Je kunt zelf een schermafdruk toevoegen.' },
    question: { en: 'What should change?', nl: 'Wat moet er anders?' },
    clear: { en: 'Clear drawing', nl: 'Tekening wissen' },
    own: { en: 'Use my own screenshot', nl: 'Eigen schermafdruk kiezen' },
    cancel: { en: 'Cancel', nl: 'Annuleren' },
    send: { en: 'Send', nl: 'Versturen' },
    empty: { en: 'Write or draw something first.', nl: 'Schrijf of teken eerst iets.' },
    sent: { en: 'Sent. Thank you!', nl: 'Verstuurd. Bedankt!' },
    waiting: { en: 'Kept on this device. It goes out later, or hold the button to save it as a file.', nl: 'Bewaard op dit toestel. Het gaat later weg, of houd de knop ingedrukt om het als bestand te bewaren.' },
    'wrong code': { en: 'Kept on this device. Hold the button to enter your test code.', nl: 'Bewaard op dit toestel. Houd de knop ingedrukt om je testcode in te vullen.' },
    failed: { en: 'That did not work. Your comment is still here.', nl: 'Dat is niet gelukt. Je opmerking staat er nog.' },
    menu: { en: 'Test mode', nl: 'Testmodus' },
    count: { en: 'Comments that still wait: {n}', nl: 'Opmerkingen die nog wachten: {n}' },
    file: { en: 'Save them as a file', nl: 'Bewaren als bestand' },
    fileSaved: { en: 'Saved. Send this file to Claude in the chat.', nl: 'Bewaard. Stuur dit bestand naar Claude in de chat.' },
    forget: { en: 'I have the file, clear the list', nl: 'Ik heb het bestand, wis de lijst' },
    retry: { en: 'Send now', nl: 'Nu versturen' },
    busy: { en: 'Sending...', nl: 'Bezig met versturen...' },
    noCode: { en: 'They wait because there is no test code yet. Enter it below.', nl: 'Ze wachten omdat er nog geen testcode is. Vul ze hieronder in.' },
    badCode: {
      en: 'The relay refuses the test code. It must be exactly the same as DEV_CODE at Cloudflare, and at least 16 characters.',
      nl: 'De tussenserver weigert de testcode. Die moet precies gelijk zijn aan DEV_CODE bij Cloudflare, en minstens 16 tekens lang zijn.'
    },
    notReached: { en: 'The relay cannot be reached. Is there internet?', nl: 'De tussenserver is niet bereikbaar. Is er internet?' },
    otherAnswer: { en: 'The relay gives error {n}. Tell Claude this number.', nl: 'De tussenserver geeft fout {n}. Geef dit nummer door aan Claude.' },
    allSent: { en: 'Everything has been sent.', nl: 'Alles is verstuurd.' },
    newest: { en: 'You have the newest version.', nl: 'Je hebt de nieuwste versie.' },
    loading: { en: 'A new version is being loaded...', nl: 'Er wordt een nieuwe versie opgehaald...' },
    ready: { en: 'A new version is ready.', nl: 'Er staat een nieuwe versie klaar.' },
    update: { en: 'Load the new version', nl: 'Nieuwe versie laden' },
    code: { en: 'Test code', nl: 'Testcode' },
    codeSaved: { en: 'A code is saved', nl: 'Er is een code bewaard' },
    useCode: { en: 'Save the code', nl: 'Code bewaren' },
    hide: { en: 'Hide the button on this page', nl: 'Knop verbergen op deze pagina' },
    off: { en: 'Switch off test mode', nl: 'Testmodus uitzetten' },
    close: { en: 'Close', nl: 'Sluiten' }
  };
  const word = (name, values) => t(WORDS[name], values);
  const KEY = 'playfield.testMode';
  const folder = new URL('./', document.currentScript.src).href;

  /* ---------- The state of the game ---------- */

  // The last errors of this page. A page opens afresh with every game, so earlier ones are gone.
  const errors = [];
  const remember = text => { errors.push(String(text).slice(0, 500)); if (errors.length > 20) errors.shift(); };
  window.addEventListener('error', event => remember(`${event.message} (${event.filename}:${event.lineno})`));
  window.addEventListener('unhandledrejection', event => remember(event.reason?.stack ?? event.reason));

  // "game" and "settings" are variables of the game itself. Not every page has them, hence the try.
  const readState = () => {
    const plain = (key, value) => value instanceof Set || value instanceof Map ? [...value] : value;
    const read = ask => { try { return JSON.parse(JSON.stringify(ask(), plain) ?? 'null'); } catch { return null; } };
    return {
      address: location.pathname + location.search + location.hash, title: document.title, language,
      width: innerWidth, height: innerHeight, pixelRatio: devicePixelRatio, scrolled: scrollY,
      openPopups: [...document.querySelectorAll('dialog[open]')].map(popup => popup.id),
      installed: matchMedia('(display-mode: standalone)').matches, browser: navigator.userAgent,
      filesFrom: document.lastModified, errors: [...errors],
      game: read(() => game), settings: read(() => settings), saved: read(() => ({ ...localStorage }))
    };
  };

  /* ---------- The button and the pop-ups ----------
     They live in a "shadow root": the styles of the games do not reach in there, and ours do not get out. */
  const host = document.createElement('test-mode');
  const inside = host.attachShadow({ mode: 'open' });
  const find = id => inside.getElementById(id);
  inside.innerHTML = `
    <style>
      * { box-sizing: border-box; margin: 0; font: 16px/1.35 system-ui, Roboto, sans-serif; }
      [hidden] { display: none !important; }
      #button { position: fixed; z-index: 2147483000; width: 52px; height: 52px; padding: 0; border: 1.5px solid #231744; border-radius: 50%; background: #7ff0c4; color: #231744; opacity: .8; touch-action: none; -webkit-user-select: none; user-select: none; }
      #button svg { display: block; margin: auto; width: 30px; height: 30px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
      dialog { margin: auto; width: min(420px, calc(100vw - 24px)); max-height: calc(100dvh - 24px); overflow-y: auto; padding: 16px; border: 0; border-radius: 16px; background: #fff; color: #231744; color-scheme: light; }
      dialog:focus { outline: none; }
      dialog::backdrop { background: rgb(0 0 0 / .55); }
      h2 { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
      canvas { display: block; margin: 0 auto; max-width: 100%; max-height: 46dvh; border: 1px solid #c9c0e2; border-radius: 6px; touch-action: none; }
      p { margin: 8px 0; color: #56496f; font-size: 14px; }
      textarea, input { display: block; width: 100%; padding: 10px; border: 1.5px solid #8b7fa8; border-radius: 10px; background: #fff; color: #231744; }
      textarea { min-height: 72px; resize: vertical; }
      #code { -webkit-text-security: disc; }
      label { display: block; margin-top: 14px; font-weight: 600; }
      .row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
      dialog button { flex: 1; min-height: 46px; padding: 6px 12px; border: 0; border-radius: 10px; background: #e4dcfa; color: #231744; font-weight: 600; }
      dialog .main { background: #7ff0c4; }
      #menu > button { display: block; width: 100%; margin-top: 8px; }
      :focus-visible { outline: 3px solid #43307a; outline-offset: 2px; }
      #note { position: fixed; z-index: 2147483000; left: 50%; bottom: 72px; translate: -50%; width: max-content; max-width: calc(100vw - 32px); padding: 10px 16px; border-radius: 12px; background: #231744; color: #fff; pointer-events: none; }
    </style>
    <button id="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H12l-5 4v-4H4zM8 9h8M8 12.5h5"/></svg></button>
    <div id="note" role="status" hidden></div>
    <dialog id="comment" tabindex="-1">
      <canvas id="picture"></canvas>
      <p id="picture-text"></p>
      <textarea id="text"></textarea>
      <p id="problem" role="alert" hidden></p>
      <div class="row"><button id="clear"></button><button id="own"></button></div>
      <div class="row"><button id="cancel"></button><button id="send" class="main"></button></div>
      <input id="own-file" type="file" accept="image/*" hidden>
    </dialog>
    <dialog id="menu" tabindex="-1">
      <h2 id="menu-title"></h2>
      <p id="count"></p>
      <button id="retry"></button>
      <button id="file"></button>
      <button id="forget" hidden></button>
      <label id="code-place"><span id="code-label"></span></label>
      <button id="use-code"></button>
      <p id="version"></p>
      <button id="update" hidden></button>
      <button id="hide"></button>
      <button id="off"></button>
      <button id="close" class="main"></button>
    </dialog>`;
  const button = find('button'), comment = find('comment'), menu = find('menu');

  const drawWords = () => {
    button.setAttribute('aria-label', word('button'));
    find('text').placeholder = word('question');
    find('text').setAttribute('aria-label', word('question'));
    find('menu-title').textContent = word('menu');
    find('code-label').textContent = word('code');
    for (const id of ['clear', 'own', 'cancel', 'send', 'retry', 'file', 'forget', 'update', 'hide', 'off', 'close']) find(id).textContent = word(id);
    find('use-code').textContent = word('useCode');
  };

  let noteEnds = 0;
  const say = text => {
    find('note').textContent = text;
    find('note').hidden = false;
    clearTimeout(noteEnds);
    noteEnds = setTimeout(() => { find('note').hidden = true; }, 5000);
  };

  // Games listen to keys and taps on the whole page. What happens in our pop-ups is not for them.
  for (const kind of ['keydown', 'keyup', 'keypress', 'input', 'change', 'click', 'pointerdown', 'pointermove', 'pointerup',
    'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'contextmenu', 'wheel']) {
    host.addEventListener(kind, event => event.stopPropagation());
  }

  // While a pop-up of the game is open, only things inside that pop-up can be tapped. So we move along.
  const takePlace = () => {
    if (comment.open || menu.open) return;
    const place = [...document.querySelectorAll('dialog[open]')].filter(popup => popup.matches(':modal')).at(-1) ?? document.body;
    if (host.parentNode !== place) place.append(host);
  };

  /* ---------- Moving, tapping and holding ---------- */

  // The place is kept as a part of the free room, so it also fits when the phone is turned
  const place = { x: 1, y: .62, ...load(KEY) };
  const roomX = () => innerWidth - 60, roomY = () => innerHeight - 60;
  const showPlace = () => {
    button.style.left = 4 + place.x * roomX() + 'px';
    button.style.top = 4 + place.y * roomY() + 'px';
  };

  // A tap opens the comment only at the click, the very last event of a tap. Opening it earlier hides the
  // button while the tap is still going on, and then the click lands on the game underneath.
  let press = null;      // where the finger went down, and whether it already moved
  let isTap = false;     // false after moving or holding: the click that may still follow is not a tap
  button.addEventListener('pointerdown', event => {
    button.setPointerCapture(event.pointerId);
    isTap = true;
    press = { x: event.clientX, y: event.clientY, startX: place.x, startY: place.y, moved: false };
    press.hold = setTimeout(() => { press = null; isTap = false; openMenu(); }, 550);
  });
  button.addEventListener('pointermove', event => {
    if (!press) return;
    const x = event.clientX - press.x, y = event.clientY - press.y;
    if (!press.moved && Math.hypot(x, y) < 10) return;
    clearTimeout(press.hold);
    press.moved = true;
    isTap = false;
    place.x = Math.max(0, Math.min(1, press.startX + x / roomX()));
    place.y = Math.max(0, Math.min(1, press.startY + y / roomY()));
    showPlace();
  });
  const release = () => {
    if (!press) return;
    clearTimeout(press.hold);
    if (press.moved) save(KEY, place);
    press = null;
  };
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('click', () => { if (isTap) startComment(); });
  button.addEventListener('contextmenu', event => event.preventDefault());
  button.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); startComment(); } });

  /* ---------- Writing a comment ---------- */

  // Games stop their clock when you go to another app. We let them think that you did.
  const pauseGame = isPaused => {
    if (isPaused) Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  };

  const canvas = find('picture'), pen = canvas.getContext('2d');
  let state = null, original = null, isDrawn = false, isBusy = false;

  const showPicture = picture => {
    original = picture;
    isDrawn = false;
    canvas.hidden = find('clear').hidden = !picture;
    find('picture-text').textContent = word(picture ? 'draw' : 'noPicture');
    if (!picture) return;
    canvas.width = picture.width;       // this also makes the canvas empty
    canvas.height = picture.height;
    pen.drawImage(picture, 0, 0);
  };

  // First the state and the picture, then the pop-up. So both show what you saw when you tapped.
  const startComment = async () => {
    if (isBusy) return;
    isBusy = true;
    drawWords();                        // the language may have changed
    button.hidden = true;
    state = readState();
    pauseGame(true);
    let picture = null;
    try {
      if (!window.pictureOfPage) await loadScript('picture.js');
      picture = await Promise.race([window.pictureOfPage(host), new Promise((done, failed) => setTimeout(failed, 8000))]);
    } catch (problem) {
      state.pictureProblem = String(problem);
    }
    showPicture(picture);
    find('text').value = '';
    find('problem').hidden = true;
    comment.showModal();
    comment.focus();                    // not the text box: that would open the keyboard over the picture
    isBusy = false;
  };

  const loadScript = name => {
    return new Promise((done, failed) => {
      document.head.append(Object.assign(document.createElement('script'), { src: folder + name, onload: done, onerror: failed }));
    });
  };

  // Drawing: the canvas has more pixels than you see, so a place on the screen is converted
  const onPicture = event => {
    const edge = canvas.getBoundingClientRect();
    return [(event.clientX - edge.left) * canvas.width / edge.width, (event.clientY - edge.top) * canvas.height / edge.height];
  };
  canvas.addEventListener('pointerdown', event => {
    canvas.setPointerCapture(event.pointerId);
    isDrawn = true;
    Object.assign(pen, { strokeStyle: '#e5202b', lineWidth: canvas.width / 70, lineCap: 'round', lineJoin: 'round' });
    pen.beginPath();
    pen.moveTo(...onPicture(event));
    pen.lineTo(...onPicture(event));    // so a tap gives a dot
    pen.stroke();
  });
  canvas.addEventListener('pointermove', event => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    pen.lineTo(...onPicture(event));
    pen.stroke();
  });
  find('clear').addEventListener('click', () => showPicture(original));

  find('own').addEventListener('click', () => find('own-file').click());
  find('own-file').addEventListener('change', async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      const image = await createImageBitmap(file), scale = Math.min(1, 1600 / Math.max(image.width, image.height));
      const small = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
      small.getContext('2d').drawImage(image, 0, 0, small.width, small.height);
      showPicture(small);
    } catch {
      showPicture(original);
    }
  });

  const problem = name => {
    find('problem').textContent = word(name);
    find('problem').hidden = false;
  };
  find('text').addEventListener('input', () => { find('problem').hidden = true; });
  find('send').addEventListener('click', async () => {
    const text = find('text').value.trim();
    if (!text && !isDrawn) return problem('empty');
    find('send').disabled = true;
    try {
      const result = await window.feedback.send({
        kind: 'tester', game: location.pathname.match(/\/games\/([a-z0-9-]+)\//)?.[1] ?? 'home', text, state,
        picture: original ? canvas.toDataURL('image/jpeg', .8) : null
      });
      comment.close();
      say(word(result in WORDS ? result : 'waiting'));
    } catch {
      problem('failed');
    }
    find('send').disabled = false;
  });
  find('cancel').addEventListener('click', () => comment.close());
  comment.addEventListener('close', () => { button.hidden = false; pauseGame(false); takePlace(); });

  /* ---------- The menu ---------- */

  // The field for the test code. With type="password" browsers offer to save the code, and then take the
  // search field of the start page for the name that goes with it. So it is an ordinary field that shows
  // dots (see #code in the styles), and it is only on the page while the menu is open.
  const code = Object.assign(document.createElement('input'), { id: 'code', type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: false });
  code.setAttribute('autocorrect', 'off');

  const openMenu = async () => {
    if (isBusy) return;
    drawWords();
    pauseGame(true);
    code.value = '';
    find('code-place').append(code);
    menu.showModal();
    menu.focus();
    showCount();
    showVersion();
    const hasCode = await window.feedback.hasCode().catch(() => false);
    code.placeholder = hasCode ? word('codeSaved') : '';
  };

  const showCount = async () => {
    const waiting = await window.feedback.list().catch(() => []);
    find('count').textContent = word('count', { n: waiting.length });
    find('file').hidden = find('retry').hidden = !waiting.length;
    find('forget').hidden = true;
  };

  // Tries again and says in words why something still waits
  const sendWaiting = async () => {
    find('count').textContent = word('busy');
    const status = await window.feedback.retry().catch(() => 0);
    const waiting = await window.feedback.list().catch(() => []);
    await showCount();
    if (!waiting.length) find('count').textContent = word('allSent');
    else if (!await window.feedback.hasCode()) find('count').textContent += '. ' + word('noCode');
    else find('count').textContent += '. ' + word({ 401: 'badCode', 0: 'notReached' }[status ?? 0] ?? 'otherAnswer', { n: status });
  };
  find('retry').addEventListener('click', sendWaiting);

  // The website keeps itself on the device, so you may still see an older version. A new one normally
  // starts when all its pages are closed. Here you can start it at once, see sw.js.
  const showVersion = async () => {
    find('version').textContent = '';
    const worker = await navigator.serviceWorker?.getRegistration().catch(() => null);
    if (!worker) return;
    const show = () => {
      find('update').hidden = !worker.waiting;
      find('version').textContent = word(worker.waiting ? 'ready' : worker.installing ? 'loading' : 'newest');
    };
    worker.onupdatefound = () => { show(); worker.installing?.addEventListener('statechange', show); };
    // Without internet we cannot know whether there is a newer one
    await worker.update().then(show, () => { if (worker.waiting) show(); });
    find('update').onclick = () => {
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      worker.waiting?.postMessage('start now');
    };
  };

  // One file with all comments that wait. The pictures are in it as text.
  find('file').addEventListener('click', async () => {
    const waiting = await window.feedback.list();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(waiting, null, 1)], { type: 'application/json' }));
    link.download = `1560-comments-${new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-')}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    find('count').textContent = word('fileSaved');
    // We cannot see whether the file really arrived, so you say so yourself
    find('forget').hidden = false;
    find('forget').onclick = async () => {
      await window.feedback.remove(waiting.map(comment => comment.id));
      showCount();
    };
  });

  find('use-code').addEventListener('click', async () => {
    if (code.value.trim()) await window.feedback.useCode(code.value);
    code.value = '';
    code.placeholder = await window.feedback.hasCode() ? word('codeSaved') : '';
    sendWaiting();
  });
  find('hide').addEventListener('click', () => { menu.close(); button.hidden = true; });
  find('off').addEventListener('click', () => {
    localStorage.removeItem(KEY);
    location.reload();
  });
  find('close').addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => { code.remove(); pauseGame(false); takePlace(); });

  /* ---------- Start ---------- */
  drawWords();
  showPlace();
  takePlace();
  window.addEventListener('resize', showPlace);
  new MutationObserver(takePlace).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
}
