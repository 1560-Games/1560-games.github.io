/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  share.js: sends a game to somebody else, with your result and the link to that game.
  collect.sh adds this file to every game, so the games themselves stay unchanged. There are three buttons:
  - on the start screen: the link to the game
  - in the pop-up at the end of a game: your result and the link
  - on the statistics page: your best scores and the link
  A phone shows its own list of apps to share with. A computer copies the message, ready to paste.
  Nothing goes to us, and nothing is sent before the player picks somebody.
*/
// Everything is inside one function, so our names never clash with those of a game
(() => {
  // The link follows from the address of this page. So it stays right when the website moves to another address.
  const GAME_LINK = new URL('./', location.href).href;

  // Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
  Object.assign(TEXTS, {
    shareGame: { en: 'Share this game', nl: 'Deel dit spel', fr: 'Partager ce jeu', de: 'Spiel teilen' },
    shareResult: { en: 'Share your result', nl: 'Deel je resultaat', fr: 'Partager votre résultat', de: 'Ergebnis teilen' },
    shareBest: { en: 'Share your best scores', nl: 'Deel je beste scores', fr: 'Partager vos records', de: 'Bestwerte teilen' },
    shareCopied: { en: 'Copied, paste it anywhere', nl: 'Gekopieerd, plak het waar je wilt', fr: 'Copié, à coller où vous voulez', de: 'Kopiert, füge es ein, wo du willst' },
    shareFailed: { en: 'Copying did not work', nl: 'Kopiëren is niet gelukt', fr: 'La copie a échoué', de: 'Kopieren hat nicht geklappt' },
    // The messages themselves. {game} is for example "Snake (Classic, Easy)".
    shareTextGame: { en: 'A free game without ads: {game}', nl: 'Een gratis spel zonder reclame: {game}', fr: 'Un jeu gratuit et sans publicité : {game}', de: 'Ein kostenloses Spiel ohne Werbung: {game}' },
    shareTextResult: { en: '{game}: {result}. Can you do better?', nl: '{game}: {result}. Kun jij beter?', fr: '{game} : {result}. Qui fait mieux ?', de: '{game}: {result}. Kannst du das besser?' },
    shareTextWon: { en: '{game}: I won! Can you do it too?', nl: '{game}: gewonnen! Lukt het jou ook?', fr: '{game} : gagné ! Et vous ?', de: '{game}: gewonnen! Schaffst du das auch?' },
    shareTextBest: { en: 'My best scores in {game}:', nl: 'Mijn beste scores in {game}:', fr: 'Mes records à {game} :', de: 'Meine Bestwerte in {game}:' },
    shareTime: { en: 'done in {time}', nl: 'klaar in {time}', fr: 'terminé en {time}', de: 'geschafft in {time}' },
    shareTimeHelp: { en: 'done in {time} with hints', nl: 'klaar in {time} met hints', fr: 'terminé en {time} avec des indices', de: 'geschafft in {time} mit Tipps' },
    shareScore: { en: 'score {n}', nl: 'score {n}', fr: 'score {n}', de: 'Ergebnis {n}' }
  });

  /* ---------- What to say ---------- */

  const hasText = key => Object.hasOwn(TEXTS, key) || Object.hasOwn(COMMON_TEXTS, key);

  const isWithFriends = ({ mode, people }) => /^(friends?|together)$/.test(mode) || people > 1;

  // The game with the way it was played, for example "Snake (Classic, Easy)".
  // A level only counts if there was something to choose. The Daily puzzle picks its own.
  // Board games have no list of levels per mode, there the level is that of the computer.
  function describeGame({ mode, level, number }) {
    const { name = mode, levels, daily } = MODES[mode] ?? {};
    const parts = [name];
    if (!daily && (!levels || Object.keys(levels).length > 1) && !isWithFriends(game)) parts.push(level);
    const words = parts.filter(part => part && hasText(part)).map(part => t(part));
    if (number) words.push(number);
    return t('gameName') + (words.length ? ` (${words.join(', ')})` : '');
  }

  // Your result in the game that just ended, from its line in the statistics. Gives { won: true }, { result: '3:12' }
  // or null when there is nothing to be proud of, for example after losing.
  function findResult(dialog) {
    // Chess, Checkers, Reversi and Four in a Row count in their own way
    if (typeof game.counted !== 'string') return isChampion() ? { won: true } : null;
    const line = readStatistics().find(({ date }) => date === game.counted);
    if (!line) return null;                               // the statistics were cleared after this game
    const { won, score, place, seconds, stars, help } = line, big = dialog.querySelector('.big-score');
    if (place) return won ? { won } : null;               // card games: the place counts, not the points
    if (score > 0 || stars > 0) {
      if (!big || big.hidden) return score > 0 ? { result: t('shareScore', { n: score }) } : null;
      return /[\d★]/.test(big.textContent) ? { result: big.textContent.trim() } : null;    // with its own unit, such as "12 m"
    }
    if (!won || isWithFriends(game)) return null;
    return seconds && !big ? { result: t(help ? 'shareTimeHelp' : 'shareTime', { time: formatTime(seconds) }) } : { won };
  }

  function isChampion() {
    if (typeof result === 'undefined' || !result?.winner || isWithFriends(game)) return false;
    return result.winner === (game.human ?? 1);           // in Four in a Row you are always player 1
  }

  function resultMessage(dialog) {
    const found = findResult(dialog);
    if (!found) return gameMessage();
    const text = t(found.won ? 'shareTextWon' : 'shareTextResult', { game: describeGame(game), result: found.result });
    // Everybody gets the same Daily puzzle on the same day, so that link opens it right away
    return `${text}\n${GAME_LINK}${MODES[game.mode]?.daily ? '?play=' + game.mode : ''}`;
  }

  const gameMessage = () => `${t('shareTextGame', { game: t('gameName') })}\n${GAME_LINK}`;

  // One line for every best score on the statistics page, for example "Classic, Easy: 3:12"
  function bestScores() {
    if (typeof COLUMNS === 'undefined') return [];        // Chess, Checkers and Reversi have no best scores
    return makeStatistics().tables.flatMap(({ title, columns, rows }) => {
      const column = columns.find(name => COLUMNS[name]?.text === 'statBest');
      if (!column) return [];
      return rows.map(row => [row.name, COLUMNS[column].show(row)]).filter(([, best]) => best)
        .map(([name, best]) => `${title === t('variants') ? '' : title + ', '}${name}: ${best}`);
    });
  }

  const bestMessage = () => `${t('shareTextBest', { game: t('gameName') })}\n${bestScores().join('\n')}\n${GAME_LINK}`;

  /* ---------- Sending ---------- */

  // The link is part of the text: some apps drop the text when they get a separate link.
  async function send(message, button) {
    const text = message.replaceAll('\u00ad', '');        // hyphens for long names on a narrow screen
    // The share window of a computer offers little, there it is easier to paste the message yourself
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { return await navigator.share({ text }); } catch (error) {
        if (error.name === 'AbortError') return;          // the player changed their mind
      }
    }
    const words = button.querySelector('span'), before = words.dataset.text;
    const answer = await navigator.clipboard.writeText(text).then(() => 'shareCopied', () => 'shareFailed');
    words.textContent = t(answer);
    setTimeout(() => { words.textContent = t(before); }, 2500);
  }

  /* ---------- The buttons ---------- */

  function makeButton(key, className, message) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'share-button ' + className;
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.7l7.4-4.4M8.3 13.3l7.4 4.4"/></svg><span role="status" data-text="${key}"></span>`;
    // Many games listen to every tap on their start screen or in their pop-ups. This tap is not for them.
    button.addEventListener('click', event => { event.stopPropagation(); send(message(), button); });
    return button;
  }

  function relabel(button, key) {
    const words = button.querySelector('span');
    words.dataset.text = key;
    words.textContent = t(key);
  }

  document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${new URL('share.css', document.currentScript.src).href}">`);
  const homeButton = makeButton('shareGame', 'statistics-button', gameMessage);
  const statistics = document.getElementById('statistics-button');
  if (statistics) statistics.after(homeButton); else document.getElementById('home').append(homeButton);

  // Games make some of their pop-ups only when they need them. So we wait until one opens.
  const END_DIALOGS = ['end-dialog', 'win-dialog', 'score-dialog', 'round-dialog'];
  function prepareDialog(dialog) {
    const isStatistics = dialog.id === 'statistics-dialog';
    if (!isStatistics && !END_DIALOGS.includes(dialog.id)) return;
    let button = dialog.querySelector('.share-button');
    if (!button) {
      button = makeButton(isStatistics ? 'shareBest' : 'shareResult', 'plain-button', () => (isStatistics ? bestMessage() : resultMessage(dialog)));
      dialog.querySelector('.main-button').after(button);
    }
    if (isStatistics) {
      relabel(button, 'shareBest');
      button.hidden = !bestScores().length;
    } else {
      relabel(button, findResult(dialog) ? 'shareResult' : 'shareGame');
      button.hidden = game.finished === false && !game.won;      // only a round is over, not the game
    }
  }
  new MutationObserver(changes => {
    for (const { target } of changes) if (target.matches('dialog[open]')) prepareDialog(target);
  }).observe(document.body, { subtree: true, attributeFilter: ['open'] });

  translatePage();                     // from language.js: fills in the words of the button
})();
