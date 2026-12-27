/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  language.js: shows a game in the player's language.
  This file is the same in every game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  How it works:
  - Every text has a key, such as 'undo'. The texts of one game are in its js/texts.js.
    The texts that all games need are in COMMON_TEXTS at the bottom of this file.
  - In index.html:   <span data-text="undo"></span>          fills in the text
                     <button data-label="undo"></button>     sets the text for screen readers
                     <div data-language-picker></div>        becomes the button to change the language
  - In JavaScript:   t('undo')                               gives the text
                     t('yourBest', { time: '3:12' })         fills in {time}
                     t('hints', { n: 2 })                    a pair ['{n} hint', '{n} hints'] is one and many
                     t({ en: 'Yes', nl: 'Ja', ... })         also works, for a text without a key
  - screen.js calls useLanguage(draw) once, at the start.
*/

const LANGUAGES = { en: 'English', nl: 'Nederlands', fr: 'Français', de: 'Deutsch' };

// The home screen and all games read this same choice. Never rename it.
const LANGUAGE_KEY = 'playfield.language';

// The language of the phone, if we have it. Otherwise English.
// The phone gives a list such as ['nl-BE', 'en'], with the favourite first.
function phoneLanguage() {
  const wanted = (navigator.languages ?? []).map(name => name.slice(0, 2).toLowerCase());
  return wanted.find(name => Object.hasOwn(LANGUAGES, name)) ?? 'en';
}

// What the player chose earlier, or else the language of the phone
function savedLanguage() {
  try {
    const chosen = localStorage.getItem(LANGUAGE_KEY);
    if (Object.hasOwn(LANGUAGES, chosen ?? '')) return chosen;
  } catch { /* no storage: use the phone's language */ }
  return phoneLanguage();
}

let language = 'en';       // useLanguage() sets the real one

// Gives a text in the current language. A game's own text goes before a common one.
function t(key, values = {}) {
  const versions = typeof key === 'object' ? key : TEXTS[key] ?? COMMON_TEXTS[key];
  if (!versions) { console.warn('No text for', key); return key; }
  let text = versions[language] ?? versions.en;
  if (Array.isArray(text)) {
    // "0 hints" in English, but "0 indice" in French
    const isOne = language === 'fr' ? Math.abs(values.n) < 2 : values.n === 1;
    text = text[isOne ? 0 : 1];
  }
  text = text.replace(/\{(\w+)\}/g, (whole, name) => values[name] ?? whole);
  // French has a space before ! ? : and ; that must not end up at the start of a new line
  return language === 'fr' ? text.replace(/ (?=[!?:;»])|(?<=«) /g, '\u00a0') : text;
}

// The name of today, for example "Wednesday" or "Woensdag". The browser knows these itself.
function weekdayName(date = new Date()) {
  const name = new Intl.DateTimeFormat(language, { weekday: 'long' }).format(date);
  return name[0].toUpperCase() + name.slice(1);
}

// Fills in all texts that are fixed in index.html.
function translatePage() {
  document.documentElement.lang = language;
  document.title = t('gameName');
  for (const element of document.querySelectorAll('[data-text]')) element.textContent = t(element.dataset.text);
  for (const element of document.querySelectorAll('[data-label]')) element.setAttribute('aria-label', t(element.dataset.label));
  for (const picker of document.querySelectorAll('[data-language-picker]')) {
    picker.querySelector('b').textContent = language.toUpperCase();
    picker.querySelector('select').value = language;
    picker.querySelector('select').setAttribute('aria-label', t('language'));
  }
}

// Starts everything. `redraw` is the game's own function that brings the screen up to date.
function useLanguage(redraw) {
  const change = name => {
    if (name === language) return;
    language = name;
    translatePage();
    redraw();
  };

  // The button shows "NL". An invisible <select> on top of it opens the phone's own list.
  for (const picker of document.querySelectorAll('[data-language-picker]')) {
    picker.classList.add('language');
    picker.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg>
      <b aria-hidden="true"></b><select>` +
      Object.entries(LANGUAGES).map(([code, name]) => `<option value="${code}" lang="${code}">${name}</option>`).join('') + '</select>';
    picker.querySelector('select').addEventListener('change', event => {
      const name = event.target.value;
      try {
        // Picking the phone's own language means: follow the phone again
        if (name === phoneLanguage()) localStorage.removeItem(LANGUAGE_KEY);
        else localStorage.setItem(LANGUAGE_KEY, name);
      } catch { /* the choice then lasts until you close the page */ }
      change(name);
    });
  }

  // The choice may have changed on another page: in a second tab, or before coming back with the Back button
  window.addEventListener('storage', event => { if (event.key === LANGUAGE_KEY) change(savedLanguage()); });
  window.addEventListener('pageshow', event => { if (event.persisted) change(savedLanguage()); });

  language = savedLanguage();
  translatePage();
}

/* ---------- Texts that all games share ----------
   Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
   Tone: short and friendly. Dutch uses "je", German "du", French "vous". */
const COMMON_TEXTS = {
  language: { en: 'Language', nl: 'Taal', fr: 'Langue', de: 'Sprache' },

  allGames: { en: 'All games', nl: 'Alle spellen', fr: 'Tous les jeux', de: 'Alle Spiele' },

  // Levels and modes that many games have
  easy: { en: 'Easy', nl: 'Makkelijk', fr: 'Facile', de: 'Leicht' },
  medium: { en: 'Medium', nl: 'Gemiddeld', fr: 'Moyen', de: 'Mittel' },
  hard: { en: 'Hard', nl: 'Moeilijk', fr: 'Difficile', de: 'Schwer' },
  expert: { en: 'Expert', nl: 'Expert', fr: 'Expert', de: 'Experte' },
  daily: { en: 'Daily', nl: 'Dagelijks', fr: 'Du jour', de: 'Täglich' },
  classic: { en: 'Classic', nl: 'Klassiek', fr: 'Classique', de: 'Klassisch' },
  zoom: { en: 'Enlarge the board', nl: 'Bord vergroten', fr: 'Agrandir la grille', de: 'Spielfeld vergrößern' },
  zoomRule: {
    en: 'On a big board, spread two fingers or tap the magnifying glass to enlarge it. Move the board with one finger.',
    nl: 'Bij een groot bord spreid je twee vingers of tik je op het vergrootglas om het te vergroten. Verschuif het bord met één vinger.',
    fr: 'Sur une grande grille, écartez deux doigts ou touchez la loupe pour l’agrandir. Déplacez la grille avec un doigt.',
    de: 'Ziehe auf einem großen Spielfeld zwei Finger auseinander oder tippe auf die Lupe, um es zu vergrößern. Verschiebe es mit einem Finger.'
  },
  giant: { en: 'Giant', nl: 'Reuze', fr: 'Géant', de: 'Riesig' },
  variants: { en: 'Variants', nl: 'Varianten', fr: 'Variantes', de: 'Varianten' },

  // Buttons
  undo: { en: 'Undo', nl: 'Ongedaan', fr: 'Annuler', de: 'Zurück' },
  hint: { en: 'Hint', nl: 'Hint', fr: 'Indice', de: 'Tipp' },
  new: { en: 'New', nl: 'Nieuw', fr: 'Nouveau', de: 'Neu' },
  cancel: { en: 'Cancel', nl: 'Annuleren', fr: 'Annuler', de: 'Abbrechen' },
  playAnother: { en: 'Play another', nl: 'Nog een spelen', fr: 'Rejouer', de: 'Noch eins spielen' },
  lookAtBoard: { en: 'Look at the board', nl: 'Bekijk het bord', fr: 'Voir la grille', de: 'Spielfeld ansehen' },
  backToGame: { en: 'Back to the game', nl: 'Terug naar het spel', fr: 'Retour au jeu', de: 'Zurück zum Spiel' },
  backToStart: { en: 'Back to the start screen', nl: 'Terug naar het startscherm', fr: 'Retour à l’accueil', de: 'Zurück zum Startbildschirm' },
  optionsAndRules: { en: 'Options and rules', nl: 'Opties en spelregels', fr: 'Options et règles', de: 'Optionen und Regeln' },
  startAgain: { en: 'Start again', nl: 'Opnieuw beginnen', fr: 'Recommencer', de: 'Neu beginnen' },

  // The start screen, for screen readers. {name} is a mode, such as Classic.
  playMode: { en: 'Play {name}', nl: '{name} spelen', fr: 'Jouer : {name}', de: '{name} spielen' },
  continueMode: { en: 'Continue {name}', nl: '{name} verderspelen', fr: 'Continuer : {name}', de: '{name} fortsetzen' },

  // The pop-up for a new game
  newGame: { en: 'New game', nl: 'Nieuw spel', fr: 'Nouvelle partie', de: 'Neues Spiel' },
  newGameIn: { en: 'New {name} game', nl: 'Nieuw spel: {name}', fr: 'Nouvelle partie : {name}', de: 'Neues Spiel: {name}' },
  pickLevel: { en: 'Pick a difficulty.', nl: 'Kies een niveau.', fr: 'Choisissez un niveau.', de: 'Wähle eine Stufe.' },
  pickLevelNewPuzzle: {
    en: 'Pick a difficulty. You get a brand new puzzle every time.',
    nl: 'Kies een niveau. Je krijgt elke keer een nieuwe puzzel.',
    fr: 'Choisissez un niveau. La grille est nouvelle à chaque fois.',
    de: 'Wähle eine Stufe. Du bekommst jedes Mal ein neues Rätsel.'
  },
  replacesGame: {
    en: 'This replaces the game you are playing.',
    nl: 'Dit vervangt het spel waar je mee bezig bent.',
    fr: 'Votre partie en cours sera remplacée.',
    de: 'Das ersetzt dein laufendes Spiel.'
  },

  // Options and rules
  options: { en: 'Options', nl: 'Opties', fr: 'Options', de: 'Optionen' },
  howToPlay: { en: 'How to play', nl: 'Spelregels', fr: 'Règles du jeu', de: 'Spielregeln' },
  promise: {
    en: 'Free and open source (GPL-3.0). No ads, no purchases, no tracking. Your game is saved only on this device.',
    nl: 'Gratis en open source (GPL-3.0). Geen reclame, geen aankopen, geen tracking. Je spel wordt alleen op dit toestel bewaard.',
    fr: 'Gratuit et open source (GPL-3.0). Sans publicité, sans achats, sans pistage. Votre partie est enregistrée uniquement sur cet appareil.',
    de: 'Kostenlos und Open Source (GPL-3.0). Keine Werbung, keine Käufe, kein Tracking. Dein Spiel wird nur auf diesem Gerät gespeichert.'
  },

  // Puzzles with a clock
  makingPuzzle: { en: 'Making your puzzle', nl: 'Je puzzel wordt gemaakt', fr: 'Création de la grille', de: 'Rätsel wird erstellt' },
  restartPuzzle: { en: 'Start this puzzle again', nl: 'Puzzel opnieuw beginnen', fr: 'Recommencer cette grille', de: 'Rätsel neu beginnen' },
  solved: { en: 'Solved!', nl: 'Opgelost!', fr: 'Résolu !', de: 'Gelöst!' },
  timePlayed: { en: 'Time played {time}', nl: 'Speeltijd {time}', fr: 'Temps de jeu {time}', de: 'Spielzeit {time}' },
  solvedNextTomorrow: { en: 'Solved in {time}, next one tomorrow', nl: 'Opgelost in {time}, morgen een nieuwe', fr: 'Résolu en {time}, la suite demain', de: 'Gelöst in {time}, morgen gibt es ein neues' },
  levelInTime: { en: '{level} in {time}', nl: '{level} in {time}', fr: '{level} en {time}', de: '{level} in {time}' },
  newPuzzleTomorrow: { en: 'A new puzzle is ready tomorrow.', nl: 'Morgen staat er een nieuwe puzzel klaar.', fr: 'Une nouvelle grille vous attend demain.', de: 'Morgen gibt es ein neues Rätsel.' },
  yourBestTime: { en: 'Your best time at this level.', nl: 'Je beste tijd op dit niveau.', fr: 'Votre meilleur temps à ce niveau.', de: 'Deine Bestzeit auf dieser Stufe.' },
  yourBest: { en: 'Your best is {time}.', nl: 'Je beste tijd is {time}.', fr: 'Votre record est de {time}.', de: 'Deine Bestzeit ist {time}.' },
  hints: { en: ['{n} hint', '{n} hints'], nl: ['{n} hint', '{n} hints'], fr: ['{n} indice', '{n} indices'], de: ['{n} Tipp', '{n} Tipps'] },

  // The statistics page, see statistics-page.js. Four of these stand next to each other, so keep them short.
  statistics: { en: 'Statistics', nl: 'Statistieken', fr: 'Statistiques', de: 'Statistik' },
  close: { en: 'Close', nl: 'Sluiten', fr: 'Fermer', de: 'Schließen' },
  statNone: {
    en: 'Nothing here yet. Your finished games will be counted on this page.',
    nl: 'Hier staat nog niets. Op deze pagina worden de spellen geteld die je afmaakt.',
    fr: 'Rien pour l’instant. Vos parties terminées seront comptées sur cette page.',
    de: 'Hier steht noch nichts. Auf dieser Seite werden deine beendeten Spiele gezählt.'
  },
  statAbout: {
    en: 'Only finished games count. The numbers stay on this device.',
    nl: 'Alleen afgemaakte spellen tellen. De cijfers blijven op dit toestel.',
    fr: 'Seules les parties terminées comptent. Les chiffres restent sur cet appareil.',
    de: 'Nur beendete Spiele zählen. Die Zahlen bleiben auf diesem Gerät.'
  },
  statClear: { en: 'Clear the statistics', nl: 'Statistieken wissen', fr: 'Effacer les statistiques', de: 'Statistik löschen' },
  statClearSure: { en: 'Tap again to clear everything on this page', nl: 'Tik nog eens om alles op deze pagina te wissen', fr: 'Touchez encore pour effacer toute cette page', de: 'Noch einmal tippen, um diese Seite zu leeren' },
  statPlayed: { en: 'Games', nl: 'Spellen', fr: 'Parties', de: 'Spiele' },
  statSolved: { en: 'Solved', nl: 'Opgelost', fr: 'Résolus', de: 'Gelöst' },
  statBest: { en: 'Best', nl: 'Beste', fr: 'Record', de: 'Rekord' },
  statAverage: { en: 'Average', nl: 'Gem.', fr: 'Moy.', de: 'Schnitt' },
  statWon: { en: 'Won', nl: 'Winst', fr: 'Gagnées', de: 'Siege' },
  statDrawn: { en: 'Draw', nl: 'Gelijk', fr: 'Nulles', de: 'Remis' },
  statLost: { en: 'Lost', nl: 'Verlies', fr: 'Perdues', de: 'Verluste' },
  statNoHints: { en: 'Without hints', nl: 'Zonder hints', fr: 'Sans indice', de: 'Ohne Tipps' },
  statNoHelp: { en: 'Won without help', nl: 'Gewonnen zonder hulp', fr: 'Gagnées sans aide', de: 'Ohne Hilfe gewonnen' },
  statTime: { en: 'Time played', nl: 'Speeltijd', fr: 'Temps de jeu', de: 'Spielzeit' },
  statMinutes: { en: '{minutes} min', nl: '{minutes} min', fr: '{minutes} min', de: '{minutes} Min.' },
  statHours: { en: '{hours} h {minutes} min', nl: '{hours} u {minutes} min', fr: '{hours} h {minutes} min', de: '{hours} Std. {minutes} Min.' },
  statComputer: { en: 'Against the computer', nl: 'Tegen de computer', fr: 'Contre l’ordinateur', de: 'Gegen den Computer' },
  statTitle: { en: '{mode}: {name}', nl: '{mode}: {name}', fr: '{mode} : {name}', de: '{mode}: {name}' },

  // Boards, for screen readers
  board: { en: 'Board', nl: 'Bord', fr: 'Grille', de: 'Spielfeld' },
  rowColumn: { en: 'Row {row}, column {column}', nl: 'Rij {row}, kolom {column}', fr: 'Ligne {row}, colonne {column}', de: 'Zeile {row}, Spalte {column}' },
  empty: { en: 'empty', nl: 'leeg', fr: 'vide', de: 'leer' }
};
