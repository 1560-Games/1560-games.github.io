/*
  Arrow puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Hint and Easy, are in language.js.
  {n}, {time} and so on are filled in by the game: keep them as they are.
  A pair [..., ...] is the text for one and the text for more.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Arrow puzzle', nl: 'Pijlenpuzzel', fr: 'Puzzle de flèches', de: 'Pfeilpuzzle' },

  // The modes. The key is the mode's name in MODES (js/game.js). Daily and Classic are in language.js.
  shapes: { en: 'Shapes', nl: 'Vormen', fr: 'Formes', de: 'Formen' },
  aboutClassic: { en: 'A full board of arrows', nl: 'Een bord vol pijlen', fr: 'Une grille pleine de flèches', de: 'Ein Feld voller Pfeile' },
  aboutShapes: { en: 'A heart, a cat, a house and more', nl: 'Een hart, een kat, een huis en meer', fr: 'Un cœur, un chat, une maison et plus', de: 'Herz, Katze, Haus und mehr' },

  mistakes: { en: 'Three mistakes', nl: 'Drie fouten', fr: 'Trois erreurs', de: 'Drei Fehler' },
  aboutMistakes: { en: 'The third wrong tap ends the game', nl: 'Na de derde fout is het voorbij', fr: 'La troisième erreur met fin à la partie', de: 'Der dritte Fehler beendet das Spiel' },

  // One line about each level
  levelEasy: { en: '{cols} by {rows}, short arrows', nl: '{cols} bij {rows}, korte pijlen', fr: '{cols} sur {rows}, flèches courtes', de: '{cols} mal {rows}, kurze Pfeile' },
  levelMedium: { en: '{cols} by {rows}, arrows with bends', nl: '{cols} bij {rows}, pijlen met bochten', fr: '{cols} sur {rows}, flèches coudées', de: '{cols} mal {rows}, Pfeile mit Kurven' },
  levelHard: { en: '{cols} by {rows}, long and winding', nl: '{cols} bij {rows}, lang en bochtig', fr: '{cols} sur {rows}, longues et sinueuses', de: '{cols} mal {rows}, lang und verschlungen' },
  levelExpert: { en: '{cols} by {rows}, a real tangle', nl: '{cols} bij {rows}, een echte warboel', fr: '{cols} sur {rows}, un vrai labyrinthe', de: '{cols} mal {rows}, ein echtes Knäuel' },
  levelGiant: { en: '{cols} by {rows}, a sea of arrows', nl: '{cols} bij {rows}, een zee van pijlen', fr: '{cols} sur {rows}, une mer de flèches', de: '{cols} mal {rows}, ein Meer von Pfeilen' },

  // While playing
  arrowsLeft: { en: ['{n} arrow left', '{n} arrows left'], nl: ['nog {n} pijl', 'nog {n} pijlen'], fr: ['{n} flèche', '{n} flèches'], de: ['noch {n} Pfeil', 'noch {n} Pfeile'] },
  tapToStart: { en: 'Tap an arrow with nothing in front of it.', nl: 'Tik op een pijl waar niets voor staat.', fr: 'Touchez une flèche dont la voie est libre.', de: 'Tippe auf einen Pfeil, vor dem nichts liegt.' },
  blockedMessage: { en: 'Another arrow is in the way. {n} seconds extra.', nl: 'Er staat een andere pijl in de weg. {n} seconden extra.', fr: 'Une autre flèche bloque la voie. {n} secondes de plus.', de: 'Ein anderer Pfeil ist im Weg. {n} Sekunden extra.' },
  mistakeMessage: { en: 'Another arrow is in the way. Mistake {n} of {total}.', nl: 'Er staat een andere pijl in de weg. Fout {n} van {total}.', fr: 'Une autre flèche bloque la voie. Erreur {n} sur {total}.', de: 'Ein anderer Pfeil ist im Weg. Fehler {n} von {total}.' },
  mistakesOf: { en: '{n} of {total} mistakes', nl: '{n} van {total} fouten', fr: '{n} erreurs sur {total}', de: '{n} von {total} Fehlern' },
  lostTitle: { en: 'Three mistakes', nl: 'Drie fouten', fr: 'Trois erreurs', de: 'Drei Fehler' },
  lostText: {
    en: ['Only {n} arrow was left. Try again, now you know the board.', 'There were {n} arrows left. Try again, now you know the board.'],
    nl: ['Er was nog maar {n} pijl over. Probeer het opnieuw, je kent het bord nu.', 'Er waren nog {n} pijlen over. Probeer het opnieuw, je kent het bord nu.'],
    fr: ['Il ne restait que {n} flèche. Réessayez, vous connaissez déjà la grille.', 'Il restait {n} flèches. Réessayez, vous connaissez déjà la grille.'],
    de: ['Es war nur noch {n} Pfeil übrig. Versuche es noch einmal, du kennst das Feld jetzt.', 'Es waren noch {n} Pfeile übrig. Versuche es noch einmal, du kennst das Feld jetzt.']
  },
  hintFree: { en: 'Nothing is in front of this arrow, so it can leave.', nl: 'Voor deze pijl staat niets, dus hij kan weg.', fr: 'Rien ne bloque cette flèche, elle peut donc partir.', de: 'Vor diesem Pfeil liegt nichts, also kann er weg.' },
  doIt: { en: 'Do it', nl: 'Doe het', fr: 'Appliquer', de: 'Ausführen' },
  bumps: { en: ['{n} wrong tap', '{n} wrong taps'], nl: ['{n} keer mis', '{n} keer mis'], fr: ['{n} erreur', '{n} erreurs'], de: ['{n} Fehler', '{n} Fehler'] },

  // For screen readers
  arrow0: { en: 'arrow up', nl: 'pijl omhoog', fr: 'flèche vers le haut', de: 'Pfeil nach oben' },
  arrow1: { en: 'arrow right', nl: 'pijl naar rechts', fr: 'flèche vers la droite', de: 'Pfeil nach rechts' },
  arrow2: { en: 'arrow down', nl: 'pijl omlaag', fr: 'flèche vers le bas', de: 'Pfeil nach unten' },
  arrow3: { en: 'arrow left', nl: 'pijl naar links', fr: 'flèche vers la gauche', de: 'Pfeil nach links' },
  wayFree: { en: 'way free', nl: 'weg vrij', fr: 'voie libre', de: 'Weg frei' },
  wayBlocked: { en: 'blocked', nl: 'geblokkeerd', fr: 'bloquée', de: 'blockiert' },
  markedByHint: { en: 'marked by the hint', nl: 'gemarkeerd door de hint', fr: 'marquée par l’indice', de: 'vom Tipp markiert' },

  // Options
  showWay: { en: 'Show the way out', nl: 'De weg naar buiten tonen', fr: 'Montrer la voie de sortie', de: 'Den Weg nach draußen zeigen' },
  showWayInfo: { en: 'A dotted line while you hold an arrow', nl: 'Een stippellijn zolang je een pijl vasthoudt', fr: 'Une ligne pointillée tant que votre doigt reste sur une flèche', de: 'Eine gepunktete Linie, solange du einen Pfeil gedrückt hältst' },
  restartSure: { en: 'Tap again to put all arrows back', nl: 'Tik nog eens om alle pijlen terug te zetten', fr: 'Touchez encore pour remettre toutes les flèches', de: 'Noch einmal tippen, um alle Pfeile zurückzulegen' },

  // How to play
  mainRule: {
    en: 'Get every arrow off the board. Tap an arrow and it slides away, following its own tip.',
    nl: 'Haal alle pijlen van het bord. Tik op een pijl en hij glijdt weg, achter zijn eigen punt aan.',
    fr: 'Faites sortir toutes les flèches de la grille. Touchez une flèche : elle glisse en suivant sa pointe.',
    de: 'Bringe alle Pfeile vom Spielfeld. Tippe auf einen Pfeil, und er gleitet seiner Spitze nach davon.'
  },
  blockRule: {
    en: 'An arrow only leaves when no other arrow is straight in front of its tip. Otherwise it bumps and comes back, which adds {n} seconds to your time.',
    nl: 'Een pijl kan alleen weg als er recht voor zijn punt geen andere pijl staat. Anders botst hij en komt hij terug, en dat kost je {n} seconden extra.',
    fr: 'Une flèche ne part que si aucune autre ne se trouve droit devant sa pointe. Sinon elle rebondit, et votre temps augmente de {n} secondes.',
    de: 'Ein Pfeil kommt nur weg, wenn gerade vor seiner Spitze kein anderer liegt. Sonst prallt er ab und kommt zurück, und das kostet dich {n} Sekunden extra.'
  },
  mistakesRule: {
    en: 'An arrow only leaves when no other arrow is straight in front of its tip. Otherwise it bumps and comes back, and that is a mistake. After {n} mistakes the game is over.',
    nl: 'Een pijl kan alleen weg als er recht voor zijn punt geen andere pijl staat. Anders botst hij en komt hij terug, en dat is een fout. Na {n} fouten is het spel voorbij.',
    fr: 'Une flèche ne part que si aucune autre ne se trouve droit devant sa pointe. Sinon elle rebondit, et c’est une erreur. Après {n} erreurs, la partie est finie.',
    de: 'Ein Pfeil kommt nur weg, wenn gerade vor seiner Spitze kein anderer liegt. Sonst prallt er ab und kommt zurück, und das ist ein Fehler. Nach {n} Fehlern ist das Spiel vorbei.'
  },
  holdRule: {
    en: 'Not sure? Hold an arrow to see its way out. Slide your finger off the arrow to leave it where it is.',
    nl: 'Twijfel je? Houd een pijl vast om zijn weg naar buiten te zien. Schuif je vinger van de pijl af om hem te laten staan.',
    fr: 'Un doute ? Gardez le doigt sur une flèche pour voir sa voie de sortie. Écartez le doigt de la flèche pour la laisser en place.',
    de: 'Unsicher? Halte einen Pfeil gedrückt, um seinen Weg nach draußen zu sehen. Schiebe den Finger vom Pfeil weg, um ihn liegen zu lassen.'
  },
  stuckRule: {
    en: 'Every puzzle can be solved, and you can never get stuck: an arrow that leaves only makes more room.',
    nl: 'Elke puzzel is oplosbaar en je kunt nooit vastlopen: een pijl die vertrekt, maakt alleen maar meer plaats.',
    fr: 'Chaque grille a une solution et vous ne pouvez jamais rester bloqué : une flèche qui part ne fait que libérer de la place.',
    de: 'Jedes Rätsel ist lösbar, und du kannst nie stecken bleiben: Ein Pfeil, der geht, macht nur mehr Platz.'
  }
};
