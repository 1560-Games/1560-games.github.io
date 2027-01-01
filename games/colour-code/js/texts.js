/*
  Colour code, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Colour code', nl: 'Kleurcode', fr: 'Code couleur', de: 'Farbcode' },
  aboutClassic: {
    en: 'Find the hidden row of colours',
    nl: 'Zoek de verborgen rij kleuren',
    fr: 'Trouvez la rangée de couleurs cachée',
    de: 'Finde die verborgene Farbreihe'
  },
  legend: {
    en: 'Full dot: right place. Ring: right colour, wrong place.',
    nl: 'Volle stip: juiste plaats. Ring: juiste kleur, verkeerde plaats.',
    fr: 'Point plein : bonne place. Anneau : bonne couleur, mauvaise place.',
    de: 'Punkt: richtiger Platz. Ring: richtige Farbe, falscher Platz.'
  },
  rowsLeft: {
    en: ['{n} row left', '{n} rows left'],
    nl: ['Nog {n} rij', 'Nog {n} rijen'],
    fr: ['Reste {n} ligne', 'Reste {n} lignes'],
    de: ['Noch {n} Reihe', 'Noch {n} Reihen']
  },
  codeSize: {
    en: '{n} of {colours} colours, {rows} rows',
    nl: '{n} van {colours} kleuren, {rows} rijen',
    fr: '{n} sur {colours} couleurs, {rows} lignes',
    de: '{n} von {colours} Farben, {rows} Reihen'
  },
  different: { en: 'All different', nl: 'Allemaal anders', fr: 'Toutes différentes', de: 'Alle verschieden' },
  aboutDifferent: {
    en: 'Every colour is in the code at most once',
    nl: 'Elke kleur zit hoogstens één keer in de code',
    fr: 'Chaque couleur figure au plus une fois dans le code',
    de: 'Jede Farbe kommt höchstens einmal im Code vor'
  },
  notReadyDifferent: {
    en: 'Fill the whole row first, with every colour at most once.',
    nl: 'Vul eerst de hele rij, met elke kleur hoogstens één keer.',
    fr: 'Remplissez d’abord toute la ligne, chaque couleur une fois au plus.',
    de: 'Fülle zuerst die ganze Reihe, jede Farbe höchstens einmal.'
  },
  gaps: { en: 'With gaps', nl: 'Met gaten', fr: 'Avec des trous', de: 'Mit Lücken' },
  aboutGaps: {
    en: 'Leave places empty in a try',
    nl: 'Laat plaatsen leeg in een poging',
    fr: 'Laissez des places vides',
    de: 'Lass Plätze in einem Versuch leer'
  },
  ruleGaps: {
    en: 'You may leave places empty in a try. The code itself has no gaps, and a colour can be in it more than once.',
    nl: 'In een poging mag je plaatsen leeg laten. In de code zelf zitten geen gaten, en een kleur kan er meer dan één keer in zitten.',
    fr: 'Vous pouvez laisser des places vides dans un essai. Le code lui-même n’a pas de trous, et une couleur peut y figurer plusieurs fois.',
    de: 'In einem Versuch darfst du Plätze leer lassen. Der Code selbst hat keine Lücken, und eine Farbe kann mehrmals vorkommen.'
  },
  notReadyGaps: {
    en: 'Pick at least one colour first.',
    nl: 'Kies eerst minstens één kleur.',
    fr: 'Choisissez d’abord au moins une couleur.',
    de: 'Wähle zuerst mindestens eine Farbe.'
  },
  moreThanOnce: {
    en: 'A colour can be in the code more than once.',
    nl: 'Een kleur kan meer dan één keer in de code zitten.',
    fr: 'Une couleur peut figurer plusieurs fois dans le code.',
    de: 'Eine Farbe kann mehrmals im Code vorkommen.'
  },
  aboutGiantCode: {
    en: 'Six places, ten colours',
    nl: 'Zes plaatsen, tien kleuren',
    fr: 'Six places, dix couleurs',
    de: 'Sechs Plätze, zehn Farben'
  },
  solved: { en: 'Code cracked!', nl: 'Code gekraakt!', fr: 'Code trouvé !', de: 'Code geknackt!' },
  stuck: { en: 'Not cracked', nl: 'Niet gekraakt', fr: 'Code non trouvé', de: 'Nicht geknackt' },
  lostAbout: {
    en: 'Your rows are used up. The code is at the bottom of the board.',
    nl: 'Je rijen zijn op. De code staat onderaan op het bord.',
    fr: 'Vous n’avez plus de lignes. Le code est en bas de la grille.',
    de: 'Deine Reihen sind aufgebraucht. Der Code steht unten auf dem Spielfeld.'
  },
  rule1: {
    en: 'Fill a row with colours and tap the tick to have it checked.',
    nl: 'Vul een rij met kleuren en tik op het vinkje om ze te controleren.',
    fr: 'Remplissez une ligne de couleurs et touchez la coche pour la vérifier.',
    de: 'Fülle eine Reihe mit Farben und tippe auf den Haken, um sie zu prüfen.'
  },
  rule2: {
    en: 'A full dot means: one colour is right and in the right place. A ring means: one colour is in the code, but in another place. The dots do not say which colours they are about.',
    nl: 'Een volle stip betekent: één kleur is juist en staat op de juiste plaats. Een ring betekent: één kleur zit in de code, maar op een andere plaats. De stippen zeggen niet over welke kleuren het gaat.',
    fr: 'Un point plein : une couleur est juste et bien placée. Un anneau : une couleur est dans le code, mais à une autre place. Les points ne disent pas de quelles couleurs il s’agit.',
    de: 'Ein voller Punkt heißt: Eine Farbe ist richtig und am richtigen Platz. Ein Ring heißt: Eine Farbe kommt im Code vor, aber an einem anderen Platz. Die Punkte sagen nicht, welche Farben gemeint sind.'
  },
  rule3: {
    en: 'Find the code before your rows run out.',
    nl: 'Vind de code voor je rijen op zijn.',
    fr: 'Trouvez le code avant de manquer de lignes.',
    de: 'Finde den Code, bevor dir die Reihen ausgehen.'
  },
  touchRule: {
    en: 'Tap a colour in your row to take it away, or an empty place to fill that one next. You can also drag colours, even from an earlier row. A row that has been checked cannot be undone.',
    nl: 'Tik op een kleur in je rij om ze weg te halen, of op een lege plaats om die als volgende te vullen. Je kunt kleuren ook slepen, zelfs uit een vorige rij. Een gecontroleerde rij kun je niet terugnemen.',
    fr: 'Touchez une couleur de votre ligne pour l’enlever, ou une place vide pour la remplir ensuite. Vous pouvez aussi faire glisser des couleurs, même depuis une ligne précédente. Une ligne vérifiée ne peut pas être annulée.',
    de: 'Tippe auf eine Farbe in deiner Reihe, um sie zu entfernen, oder auf einen leeren Platz, um ihn als Nächstes zu füllen. Du kannst Farben auch ziehen, sogar aus einer früheren Reihe. Eine geprüfte Reihe lässt sich nicht zurücknehmen.'
  },
  hintStep: {
    en: 'I know a row that fits all answers so far. Tap again to try it.',
    nl: 'Ik weet een rij die bij alle antwoorden past. Tik nog eens om ze te proberen.',
    fr: 'Je connais une ligne qui correspond à toutes les réponses. Touchez encore pour l’essayer.',
    de: 'Ich kenne eine Reihe, die zu allen Antworten passt. Tippe noch einmal, um sie zu probieren.'
  },
  hintRule: {
    en: 'A hint tries a row for you that fits all answers so far. It does not always give the code itself.',
    nl: 'Een hint probeert voor jou een rij die bij alle antwoorden tot nu toe past. Dat is niet altijd de code zelf.',
    fr: 'Un indice essaie pour vous une ligne qui correspond à toutes les réponses. Ce n’est pas toujours le code lui-même.',
    de: 'Ein Tipp probiert für dich eine Reihe, die zu allen bisherigen Antworten passt. Das ist nicht immer der Code selbst.'
  }
};
