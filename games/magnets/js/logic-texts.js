/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  logic-texts.js: the words that all logic puzzles share, in four languages.
  This file is the same in every logic puzzle. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js. A text that the game has too stays
  as it is in the game.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
for (const [key, versions] of Object.entries({
  // One line about each level
  sizeBy: { en: '{n} by {m}', nl: '{n} bij {m}', fr: '{n} sur {m}', de: '{n} mal {m}' },
  aboutEasy: { en: 'to learn the puzzle', nl: 'om de puzzel te leren', fr: 'pour apprendre', de: 'zum Kennenlernen' },
  aboutMedium: { en: 'a bit of thinking', nl: 'even nadenken', fr: 'un peu de réflexion', de: 'ein wenig nachdenken' },
  aboutHard: { en: 'combine several clues', nl: 'combineer meerdere aanwijzingen', fr: 'combinez plusieurs indices', de: 'mehrere Hinweise verbinden' },
  aboutExpert: { en: 'for when Hard is too easy', nl: 'voor wie Moeilijk te makkelijk is', fr: 'si Difficile est trop facile', de: 'wenn Schwer zu leicht ist' },
  aboutGiant: { en: 'take your time', nl: 'neem je tijd', fr: 'prenez votre temps', de: 'nimm dir Zeit' },
  aboutGiantMode: { en: 'One big board', nl: 'Eén groot bord', fr: 'Une grande grille', de: 'Ein großes Spielfeld' },

  // For a mode where you choose a size and a difficulty
  size: { en: 'Size', nl: 'Formaat', fr: 'Taille', de: 'Größe' },
  difficulty: { en: 'Difficulty', nl: 'Moeilijkheid', fr: 'Difficulté', de: 'Schwierigkeit' },
  'size-small': { en: 'Small', nl: 'Klein', fr: 'Petite', de: 'Klein' },
  'size-medium': { en: 'Medium', nl: 'Middel', fr: 'Moyenne', de: 'Mittelgroß' },
  'size-large': { en: 'Large', nl: 'Groot', fr: 'Grande', de: 'Groß' },
  'size-giant': { en: 'Giant', nl: 'Reuzegroot', fr: 'Géante', de: 'Riesig' },
  start: { en: 'Start', nl: 'Start', fr: 'Commencer', de: 'Start' },
  pickSizeNewPuzzle: {
    en: 'You get a brand new puzzle every time. A small one can be just as hard as a large one.',
    nl: 'Je krijgt elke keer een nieuwe puzzel. Een kleine kan even moeilijk zijn als een grote.',
    fr: 'La grille est nouvelle à chaque fois. Une petite peut être aussi difficile qu’une grande.',
    de: 'Du bekommst jedes Mal ein neues Rätsel. Ein kleines kann so schwer sein wie ein großes.'
  },

  // While playing
  doIt: { en: 'Do it', nl: 'Doe het', fr: 'Appliquer', de: 'Ausführen' },
  notes: { en: 'Notes', nl: 'Notities', fr: 'Notes', de: 'Notizen' },
  restart: { en: 'Restart', nl: 'Opnieuw', fr: 'À zéro', de: 'Neustart' },
  restarted: { en: 'The board is as it was at the start. Undo brings everything back.', nl: 'Het bord is weer zoals in het begin. Met Ongedaan komt alles terug.', fr: 'La grille est comme au début. Annuler rétablit tout.', de: 'Das Spielfeld ist wieder wie am Anfang. Mit „Zurück“ kommt alles wieder.' },
  wholeBoard: { en: 'Show the whole board', nl: 'Hele bord tonen', fr: 'Voir toute la grille', de: 'Ganzes Spielfeld zeigen' },
  moveBoard: { en: 'Move the board with one finger', nl: 'Bord verschuiven met één vinger', fr: 'Déplacer la grille avec un doigt', de: 'Spielfeld mit einem Finger verschieben' },
  fingerMoves: { en: 'One finger now moves the board.', nl: 'Eén vinger verschuift nu het bord.', fr: 'Un doigt déplace maintenant la grille.', de: 'Ein Finger verschiebt jetzt das Spielfeld.' },
  fingerDraws: { en: 'One finger now draws. Two fingers move the board.', nl: 'Eén vinger tekent nu. Twee vingers verschuiven het bord.', fr: 'Un doigt dessine maintenant. Deux doigts déplacent la grille.', de: 'Ein Finger zeichnet jetzt. Zwei Finger verschieben das Spielfeld.' },
  zoomDrawRule: {
    en: 'On a big board, spread two fingers or tap the magnifying glass to enlarge it. While the magnifying glass is lit, one finger moves the board. Tap it again to draw with one finger; two fingers then move the board. The button with four corners shows the whole board.',
    nl: 'Bij een groot bord spreid je twee vingers of tik je op het vergrootglas om het te vergroten. Zolang het vergrootglas oplicht, verschuif je het bord met één vinger. Tik er nog eens op om met één vinger te tekenen; dan verschuif je het bord met twee vingers. De knop met vier hoeken toont het hele bord.',
    fr: 'Sur une grande grille, écartez deux doigts ou touchez la loupe pour l’agrandir. Tant que la loupe est allumée, un doigt déplace la grille. Touchez-la encore pour dessiner avec un doigt ; deux doigts déplacent alors la grille. Le bouton aux quatre coins montre toute la grille.',
    de: 'Ziehe auf einem großen Spielfeld zwei Finger auseinander oder tippe auf die Lupe, um es zu vergrößern. Solange die Lupe leuchtet, verschiebt ein Finger das Spielfeld. Tippe noch einmal darauf, um mit einem Finger zu zeichnen; dann verschieben zwei Finger das Spielfeld. Die Taste mit vier Ecken zeigt das ganze Spielfeld.'
  },
  lightDigit: { en: 'Light up {n}', nl: '{n} laten oplichten', fr: 'Mettre {n} en évidence', de: '{n} hervorheben' },
  erase: { en: 'Erase', nl: 'Wissen', fr: 'Effacer', de: 'Löschen' },
  hintStep: { en: 'You can go on here. Tap again to do it.', nl: 'Hier kun je verder. Tik nog eens om het te doen.', fr: 'Vous pouvez continuer ici. Touchez encore pour l’appliquer.', de: 'Hier geht es weiter. Tippe noch einmal, um es auszuführen.' },
  hintMistake: { en: 'Something is wrong here. Tap again to take it away.', nl: 'Hier klopt iets niet. Tik nog eens om het weg te halen.', fr: 'Il y a une erreur ici. Touchez encore pour l’enlever.', de: 'Hier stimmt etwas nicht. Tippe noch einmal, um es zu entfernen.' },
  hintBack: {
    en: ['No way found to solve it from here. Tap again to take back {n} move.', 'No way found to solve it from here. Tap again to take back {n} moves.'],
    nl: ['Geen oplossing gevonden vanaf hier. Tik nog eens om {n} zet terug te nemen.', 'Geen oplossing gevonden vanaf hier. Tik nog eens om {n} zetten terug te nemen.'],
    fr: ['Aucune solution trouvée à partir d’ici. Touchez encore pour annuler {n} coup.', 'Aucune solution trouvée à partir d’ici. Touchez encore pour annuler {n} coups.'],
    de: ['Von hier aus keine Lösung gefunden. Tippe noch einmal, um {n} Zug zurückzunehmen.', 'Von hier aus keine Lösung gefunden. Tippe noch einmal, um {n} Züge zurückzunehmen.']
  },
  noHint: { en: 'No hint found for this board.', nl: 'Geen hint gevonden voor dit bord.', fr: 'Aucun indice trouvé pour cette grille.', de: 'Kein Tipp für dieses Spielfeld gefunden.' },
  moves: { en: 'Moves: {n}', nl: 'Zetten: {n}', fr: 'Coups : {n}', de: 'Züge: {n}' },
  score: { en: 'Score: {n}', nl: 'Score: {n}', fr: 'Score : {n}', de: 'Punkte: {n}' },
  stuck: { en: 'No moves left', nl: 'Geen zetten meer', fr: 'Plus aucun coup', de: 'Keine Züge mehr' },
  check: { en: 'Check the row', nl: 'Rij controleren', fr: 'Vérifier la ligne', de: 'Reihe prüfen' },
  notReady: { en: 'Fill the whole row first.', nl: 'Vul eerst de hele rij.', fr: 'Remplissez d’abord toute la ligne.', de: 'Fülle zuerst die ganze Reihe.' },
  lostAbout: { en: 'You can see the solution on the board.', nl: 'Je ziet de oplossing op het bord.', fr: 'La solution est affichée sur la grille.', de: 'Die Lösung steht auf dem Spielfeld.' },
  undoLast: { en: 'Undo the last move', nl: 'Laatste zet terugnemen', fr: 'Annuler le dernier coup', de: 'Letzten Zug zurücknehmen' },
  levelScore: { en: '{level}, score {n}.', nl: '{level}, score {n}.', fr: '{level}, score {n}.', de: '{level}, {n} Punkte.' },
  bestScore: { en: 'Your highest score at this level.', nl: 'Je hoogste score op dit niveau.', fr: 'Votre meilleur score à ce niveau.', de: 'Deine höchste Punktzahl auf dieser Stufe.' },
  yourBestScore: { en: 'Your best is {n}.', nl: 'Je beste score is {n}.', fr: 'Votre record est de {n}.', de: 'Dein Rekord ist {n}.' },
  board: { en: 'Board', nl: 'Bord', fr: 'Grille', de: 'Spielfeld' },
  clearSure: { en: 'Tap again to clear the board', nl: 'Tik nog eens om het bord te wissen', fr: 'Touchez encore pour tout effacer', de: 'Zum Löschen noch einmal tippen' },

  // How to play
  hintRule: {
    en: 'Every puzzle has exactly one solution, and you never need to guess. A hint shows where you can go on, or where something is wrong. Tap it again to do that step.',
    nl: 'Elke puzzel heeft precies één oplossing en je hoeft nooit te gokken. Een hint toont waar je verder kunt, of waar iets niet klopt. Tik er nog eens op om die stap te zetten.',
    fr: 'Chaque grille a une seule solution, et vous n’avez jamais besoin de deviner. Un indice montre où continuer, ou ce qui est faux. Touchez-le encore pour appliquer cette étape.',
    de: 'Jedes Rätsel hat genau eine Lösung, und du musst nie raten. Ein Tipp zeigt, wo es weitergeht oder wo etwas nicht stimmt. Tippe noch einmal darauf, um den Schritt auszuführen.'
  },
  madeBy: {
    en: 'The puzzles come from Simon Tatham’s Portable Puzzle Collection (MIT licence).',
    nl: 'De puzzels komen uit Simon Tathams Portable Puzzle Collection (MIT-licentie).',
    fr: 'Les grilles viennent de la Portable Puzzle Collection de Simon Tatham (licence MIT).',
    de: 'Die Rätsel stammen aus Simon Tathams Portable Puzzle Collection (MIT-Lizenz).'
  }
})) TEXTS[key] ??= versions;
