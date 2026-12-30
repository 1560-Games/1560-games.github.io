/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  all-games.js: puts an "All games" link at the top of a game's start screen and the credits at the bottom, a way back to
  the start screen in every pop-up at the end of a game, and remembers for the home screen what you played last.
  build.sh adds this file to every game, so the games themselves stay unchanged and
  still work on their own. It expects the start screen to have id="home".
*/
{
  const link = document.createElement('a');
  link.href = '../../index.html';
  link.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span data-text="allGames"></span>`;
  link.style.cssText = `justify-self: start; margin-top: -4px; grid-column: 1 / -1; display: flex; align-items: center; gap: 4px;
    min-height: 44px; padding: 0 16px 0 8px; border-radius: 22px; background: var(--ground-deep, #32225f);
    color: var(--on-ground, #fff); font-weight: 600; text-decoration: none;`;

  // Coming from the list, we step back to it. A normal link would put the list in the
  // browser's history a second time, and the phone's Back button would then go in circles.
  // Somebody who opened the game itself, from a shared link or the home screen, has no list to step back to.
  link.addEventListener('click', event => {
    if (history.length < 2 || document.referrer.split(/[?#]/)[0].replace(/index\.html$/, '') !== new URL('./', link.href).href) return;
    event.preventDefault();
    history.back();
  });
  const home = document.getElementById('home');
  home.style.alignContent = 'start';   // the link is at the same height in every game
  home.prepend(link);

  // A game can have its own button in that corner, such as "How to play". Then ours is only
  // the arrow, and the other button moves aside. The words stay for screen readers.
  const corner = home.querySelector('.rules-button');
  if (corner) {
    link.querySelector('span').remove();
    link.dataset.label = 'allGames';
    link.style.width = '44px';
    link.style.padding = '0 9px';
    corner.style.left = 'calc(max(16px, env(safe-area-inset-left)) + 52px)';
  }

  // At the bottom: who made the game, when it came out and what others made, see credits.js. The words change along
  // with the language, which language.js also writes in <html lang="...">.
  const id = location.pathname.split('/').at(-2);
  const credits = document.createElement('dl');
  credits.className = 'credits';
  home.querySelector('.home-text').append(credits);
  new MutationObserver(() => { credits.innerHTML = creditRows(id); })
    .observe(document.documentElement, { attributeFilter: ['lang'] });
  translatePage();                     // from the game's language.js: fills in the words, also those of the credits

  // The pop-up at the end of a game always has a way back to the start screen. Many games only offer another game there,
  // or a look at the board. They make some of their pop-ups only when they need them, so we wait until one opens.
  const END_DIALOGS = ['end-dialog', 'win-dialog', 'score-dialog', 'round-dialog', 'result-dialog', 'lost-dialog', 'mine-dialog', 'stuck-dialog'];
  function addWayBack(dialog) {
    if (!END_DIALOGS.includes(dialog.id) || dialog.querySelector('[data-text="backToGame"], [data-text="startRound"]')) return;
    let button = dialog.querySelector('.way-back');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'plain-button way-back';
      button.dataset.text = 'backToStart';
      button.addEventListener('click', event => {
        event.stopPropagation();         // some games listen to every tap in their pop-ups
        dialog.close();
        document.getElementById('home-button').click();
      });
      dialog.append(button);
    }
    button.textContent = t('backToStart');
    // After a Daily puzzle, for example, the game's own large button already goes there
    const others = [...dialog.querySelectorAll('button:not(.way-back)')].filter(other => other.getClientRects().length);
    button.hidden = others.some(other => /home|leave/.test(other.id) || other.textContent.trim() === t('backToStart'));
  }
  new MutationObserver(changes => {
    for (const { target } of changes) if (target.matches('dialog[open]')) addWayBack(target);
  }).observe(document.body, { subtree: true, attributeFilter: ['open'] });

  // During a game the address ends in its mode, such as #daily. The home screen uses this
  // for "Continue playing", for the order of the daily puzzles and for sorting on most played.
  // Loading the page again in the middle of a game does not count as playing it once more.
  let playing = performance.getEntriesByType('navigation')[0]?.type === 'reload' && location.hash.length > 1;
  const rememberGame = () => {
    const mode = location.hash.slice(1);
    const starts = mode && !playing;   // from the start screen into a game, not from one mode or pop-up to the next
    playing = Boolean(mode);
    if (!mode) return;
    try {
      localStorage.setItem('playfield.last', JSON.stringify({ id, mode }));
      const recent = JSON.parse(localStorage.getItem('playfield.recent')) ?? [];     // the last one first
      localStorage.setItem('playfield.recent', JSON.stringify([id, ...recent.filter(other => other !== id)].slice(0, 20)));
      // How often you played each game, for example { chess: 3 }. Only for sorting the list, and it stays on this device.
      if (!starts) return;
      const plays = JSON.parse(localStorage.getItem('playfield.plays')) ?? {};
      localStorage.setItem('playfield.plays', JSON.stringify({ ...plays, [id]: (plays[id] ?? 0) + 1 }));
    } catch { /* no storage */ }
  };
  rememberGame();
  window.addEventListener('hashchange', rememberGame);

  // "Today" on the home screen opens a game with ?play=daily. Then we press that play button.
  // The address loses that part first, so Back and a restart show the ordinary start screen.
  const wantedMode = new URLSearchParams(location.search).get('play');
  if (wantedMode) {
    history.replaceState(null, '', location.pathname + location.hash);
    // Once the page is loaded: before that, the browser would forget the start screen for Back
    if (!location.hash) window.addEventListener('load', () => setTimeout(() => {
      document.querySelector(`[data-play="${CSS.escape(wantedMode)}"]`)?.click();
    }));
  }
}
