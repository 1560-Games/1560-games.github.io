/*
  Mahjong, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Mahjong', nl: 'Mahjong', fr: 'Mahjong', de: 'Mahjong' },
  aboutClassic: { en: 'Take away pairs until the board is empty', nl: 'Neem paren weg tot het bord leeg is', fr: 'Retirez les paires jusqu’à vider la table', de: 'Nimm Paare weg, bis das Feld leer ist' },
  legend: {
    en: 'Tap two free tiles that are the same.',
    nl: 'Tik op twee vrije stenen die gelijk zijn.',
    fr: 'Touchez deux tuiles libres identiques.',
    de: 'Tippe auf zwei freie, gleiche Steine.'
  },
  tilesLeft: { en: 'Tiles: {n}', nl: 'Stenen: {n}', fr: 'Tuiles : {n}', de: 'Steine: {n}' },
  tiles: { en: '{n} tiles', nl: '{n} stenen', fr: '{n} tuiles', de: '{n} Steine' },
  dimmed: { en: 'Darken tiles that are stuck', nl: 'Stenen die vastzitten donkerder maken', fr: 'Assombrir les tuiles bloquées', de: 'Blockierte Steine abdunkeln' },
  rule1: {
    en: 'Take away two tiles with the same drawing. The board must become empty.',
    nl: 'Neem twee stenen met dezelfde tekening weg. Het bord moet leeg worden.',
    fr: 'Retirez deux tuiles avec le même dessin. La table doit devenir vide.',
    de: 'Nimm zwei Steine mit dem gleichen Bild weg. Das Feld muss leer werden.'
  },
  rule2: {
    en: 'You can only take a tile that is free: nothing on top of it, and nothing against its left or its right side.',
    nl: 'Je kunt alleen een vrije steen nemen: er ligt niets bovenop, en links of rechts ligt er niets tegenaan.',
    fr: 'Une tuile est libre si rien n’est posé dessus et si son côté gauche ou son côté droit est dégagé.',
    de: 'Du kannst nur freie Steine nehmen: Nichts liegt darauf, und links oder rechts liegt nichts daneben.'
  },
  rule3: {
    en: 'Any two flowers are a pair. So are any two seasons: the sprout, the sun, the leaf and the snowflake.',
    nl: 'Elke twee bloemen zijn een paar. Ook elke twee seizoenen: het kiempje, de zon, het blad en de sneeuwvlok.',
    fr: 'Deux fleurs forment toujours une paire. Deux saisons aussi : la pousse, le soleil, la feuille et le flocon.',
    de: 'Zwei Blumen sind immer ein Paar. Auch zwei Jahreszeiten: der Keimling, die Sonne, das Blatt und die Schneeflocke.'
  },
  touchRule: {
    en: 'A red edge means that this tile cannot go yet.',
    nl: 'Een rode rand betekent dat deze steen nog niet weg kan.',
    fr: 'Un bord rouge veut dire que cette tuile est encore bloquée.',
    de: 'Ein roter Rand heißt, dass dieser Stein noch nicht weg kann.'
  },
  hintRule: {
    en: 'Every board can be cleared, but you can get stuck. A hint shows a good tile to take, or tells you how many moves to take back. Tap it again to do that step.',
    nl: 'Elk bord kan leeg, maar je kunt vastlopen. Een hint toont een goede steen, of zegt hoeveel zetten je moet terugnemen. Tik er nog eens op om die stap te zetten.',
    fr: 'On peut vider chaque table, mais on peut aussi se bloquer. Un indice montre une bonne tuile, ou dit combien de coups annuler. Touchez-le encore pour appliquer cette étape.',
    de: 'Jedes Feld lässt sich leeren, aber du kannst dich festspielen. Ein Tipp zeigt einen guten Stein oder sagt, wie viele Züge du zurücknehmen musst. Tippe noch einmal darauf, um den Schritt auszuführen.'
  },
  hintStep: {
    en: 'This tile has a partner that is free. Tap again to take them away.',
    nl: 'Deze steen heeft een vrije partner. Tik nog eens om ze weg te nemen.',
    fr: 'Cette tuile a une partenaire libre. Touchez encore pour les retirer.',
    de: 'Zu diesem Stein gibt es einen freien Partner. Tippe noch einmal, um beide wegzunehmen.'
  },
  stuckAbout: {
    en: 'There are still tiles left, but no two of them can go.',
    nl: 'Er liggen nog stenen, maar er kunnen er geen twee meer weg.',
    fr: 'Il reste des tuiles, mais aucune paire ne peut partir.',
    de: 'Es liegen noch Steine da, aber kein Paar kann mehr weg.'
  },
  clearSure: { en: 'Tap again to put all tiles back', nl: 'Tik nog eens om alle stenen terug te leggen', fr: 'Touchez encore pour remettre toutes les tuiles', de: 'Noch einmal tippen, um alle Steine zurückzulegen' },
  ten: { en: 'Make ten', nl: 'Samen tien', fr: 'Faire dix', de: 'Summe zehn' },
  aboutTen: { en: 'Two tiles that are ten together', nl: 'Twee stenen die samen tien zijn', fr: 'Deux tuiles qui font dix', de: 'Zwei Steine, die zusammen zehn sind' },
  ruleTen: {
    en: 'In this variant two tiles are a pair when they are ten together, such as 3 and 7. Count the dots or sticks. The kind of tile does not matter.',
    nl: 'In deze variant vormen twee stenen een paar als ze samen tien zijn, zoals 3 en 7. Tel de stippen of stokjes. De soort steen maakt niet uit.',
    fr: 'Dans cette variante, deux tuiles forment une paire si elles font dix, comme 3 et 7. Comptez les ronds ou les bâtons. La sorte de tuile ne compte pas.',
    de: 'In dieser Variante sind zwei Steine ein Paar, wenn sie zusammen zehn ergeben, wie 3 und 7. Zähle die Punkte oder Stäbe. Die Art des Steins ist egal.'
  },
  paths: { en: 'Paths', nl: 'Paden', fr: 'Chemins', de: 'Wege' },
  aboutPaths: { en: 'Join two tiles with a line', nl: 'Verbind twee stenen met een lijn', fr: 'Reliez deux tuiles par une ligne', de: 'Verbinde zwei Steine mit einer Linie' },
  rulePaths: {
    en: 'In this variant all tiles lie flat, and it does not matter if they are free. Two tiles can go when a line can join them that turns at most twice. The line may go around the outside, but not over other tiles.',
    nl: 'In deze variant liggen alle stenen plat, en vrij zijn is niet nodig. Twee stenen kunnen weg als je ze kunt verbinden met een lijn die hoogstens twee keer afslaat. De lijn mag buitenom, maar niet over andere stenen.',
    fr: 'Dans cette variante, toutes les tuiles sont à plat et n’ont pas besoin d’être libres. Deux tuiles partent si une ligne avec deux virages au plus peut les relier. La ligne peut passer par l’extérieur, mais pas sur d’autres tuiles.',
    de: 'In dieser Variante liegen alle Steine flach und müssen nicht frei sein. Zwei Steine können weg, wenn eine Linie mit höchstens zwei Ecken sie verbindet. Die Linie darf außen herum gehen, aber nicht über andere Steine.'
  },
  hidden: { en: 'Face down', nl: 'Omgekeerd', fr: 'Face cachée', de: 'Verdeckt' },
  aboutHidden: { en: 'You only see the free tiles', nl: 'Je ziet alleen de vrije stenen', fr: 'Vous ne voyez que les tuiles libres', de: 'Du siehst nur die freien Steine' },
  ruleHidden: { en: 'In this variant a tile only turns over when it is free.', nl: 'In deze variant draait een steen pas om als hij vrij is.', fr: 'Dans cette variante, une tuile ne se retourne que quand elle est libre.', de: 'In dieser Variante dreht sich ein Stein erst um, wenn er frei ist.' },
  aboutTurtle: { en: 'The well-known turtle, 144 tiles', nl: 'De bekende schildpad, 144 stenen', fr: 'La célèbre tortue, 144 tuiles', de: 'Die bekannte Schildkröte, 144 Steine' }
};
