/*
  Nonogram, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.
  The names of the drawings are in pictures.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Nonogram', nl: 'Nonogram', fr: 'Nono­gramme', de: 'Nono­gramm' },
  aboutClassic: { en: 'Fill squares, the numbers tell which', nl: 'Vul vakjes, de getallen zeggen welke', fr: 'Noircissez les cases selon les nombres', de: 'Fülle Felder, die Zahlen sagen welche' },
  legend: {
    en: 'Tap or drag to fill. Hold a square for a cross.',
    nl: 'Tik of sleep om te vullen. Houd een vakje vast voor een kruisje.',
    fr: 'Touchez ou glissez pour remplir. Appui long pour une croix.',
    de: 'Tippe oder ziehe zum Füllen. Halte ein Feld für ein Kreuz.'
  },
  rule1: {
    en: 'The numbers next to a row or above a column say how long the groups of filled squares are, in the right order.',
    nl: 'De getallen naast een rij of boven een kolom zeggen hoe lang de groepjes gevulde vakjes zijn, in de juiste volgorde.',
    fr: 'Les nombres à côté d’une ligne ou au-dessus d’une colonne donnent la longueur des groupes de cases remplies, dans l’ordre.',
    de: 'Die Zahlen neben einer Zeile oder über einer Spalte sagen, wie lang die Gruppen gefüllter Felder sind, in der richtigen Reihenfolge.'
  },
  rule2: {
    en: 'Between two groups there is at least one empty square.',
    nl: 'Tussen twee groepjes is minstens één vakje leeg.',
    fr: 'Il y a au moins une case vide entre deux groupes.',
    de: 'Zwischen zwei Gruppen ist mindestens ein Feld leer.'
  },
  rule3: {
    en: '“3 1” means: three filled squares in a row, and somewhere after them one more.',
    nl: '“3 1” betekent: drie gevulde vakjes na elkaar, en ergens daarna nog één.',
    fr: '« 3 1 » veut dire : trois cases remplies de suite, puis une autre plus loin.',
    de: '„3 1“ bedeutet: drei gefüllte Felder hintereinander, und irgendwo danach noch eins.'
  },
  touchRule: {
    en: 'Put crosses where a square must stay empty. They only help you to remember. The buttons below the board choose what a tap does. Numbers turn grey when a line looks right.',
    nl: 'Zet kruisjes waar een vakje leeg moet blijven. Ze zijn alleen een geheugensteuntje. Met de knoppen onder het bord kies je wat een tik doet. Getallen worden grijs als een lijn lijkt te kloppen.',
    fr: 'Mettez une croix là où une case doit rester vide. C’est un simple aide-mémoire. Les boutons sous la grille changent l’effet du doigt. Les nombres deviennent gris quand une ligne semble juste.',
    de: 'Setze Kreuze, wo ein Feld leer bleiben muss. Sie sind nur eine Gedächtnishilfe. Mit den Tasten unter dem Feld wählst du, was ein Tippen macht. Zahlen werden grau, wenn eine Reihe zu stimmen scheint.'
  },
  hintRule: {
    en: 'You never need to guess: there is always a row or column where you can go on. A hint shows it, or shows a square that is wrong. Tap it again to do that step.',
    nl: 'Je hoeft nooit te gokken: er is altijd een rij of kolom waar je verder kunt. Een hint toont die, of toont een vakje dat fout is. Tik er nog eens op om die stap te zetten.',
    fr: 'Vous n’avez jamais besoin de deviner : une ligne ou une colonne permet toujours de continuer. Un indice la montre, ou montre une case fausse. Touchez-le encore pour appliquer cette étape.',
    de: 'Du musst nie raten: Es gibt immer eine Zeile oder Spalte, in der es weitergeht. Ein Tipp zeigt sie, oder er zeigt ein falsches Feld. Tippe noch einmal darauf, um den Schritt auszuführen.'
  },
  hintStep: {
    en: 'You can work out more in this line. Tap again to do it.',
    nl: 'In deze lijn kun je nog iets afleiden. Tik nog eens om het te doen.',
    fr: 'On peut déduire autre chose ici. Touchez encore pour l’appliquer.',
    de: 'In dieser Reihe lässt sich mehr herausfinden. Tippe noch einmal, um es auszuführen.'
  },
  autoCross: { en: 'Put crosses when a line is ready', nl: 'Kruisjes zetten als een lijn klaar is', fr: 'Mettre les croix quand une ligne est finie', de: 'Kreuze setzen, wenn eine Reihe fertig ist' },
  toolFill: { en: 'Fill', nl: 'Vullen', fr: 'Remplir', de: 'Füllen' },
  toolFirst: { en: 'First colour', nl: 'Eerste kleur', fr: 'Première couleur', de: 'Erste Farbe' },
  toolSecond: { en: 'Second colour', nl: 'Tweede kleur', fr: 'Deuxième couleur', de: 'Zweite Farbe' },
  toolCross: { en: 'Cross', nl: 'Kruisje', fr: 'Croix', de: 'Kreuz' },
  pictures: { en: 'Pictures', nl: 'Teke­ningen', fr: 'Dessins', de: 'Bilder' },
  aboutPictures: { en: 'What will it be?', nl: 'Wat zou het worden?', fr: 'Que va-t-on voir ?', de: 'Was wird es wohl?' },
  rulePictures: { en: 'The filled squares make a drawing. You see what it is at the end.', nl: 'De gevulde vakjes vormen een tekening. Op het einde zie je wat het is.', fr: 'Les cases remplies forment un dessin. Vous le découvrez à la fin.', de: 'Die gefüllten Felder ergeben ein Bild. Am Ende siehst du, was es ist.' },
  youDrew: { en: 'You drew {name}.', nl: 'Je tekende {name}.', fr: 'Vous avez dessiné {name}.', de: 'Dein Bild: {name}.' },
  colours: { en: 'Two colours', nl: 'Twee kleuren', fr: 'Deux couleurs', de: 'Zwei Farben' },
  aboutColours: { en: 'The numbers have a colour too', nl: 'De getallen hebben ook een kleur', fr: 'Les nombres ont aussi une couleur', de: 'Auch die Zahlen haben eine Farbe' },
  ruleColours: {
    en: 'A group has the colour of its number. Between two groups of different colours there may be no empty square at all.',
    nl: 'Een groepje heeft de kleur van zijn getal. Tussen twee groepjes van een andere kleur hoeft geen leeg vakje te zitten.',
    fr: 'Un groupe a la couleur de son nombre. Entre deux groupes de couleurs différentes, il n’y a pas toujours de case vide.',
    de: 'Eine Gruppe hat die Farbe ihrer Zahl. Zwischen zwei Gruppen mit verschiedenen Farben muss kein Feld leer sein.'
  },
  missing: { en: 'Missing numbers', nl: 'Getallen weg', fr: 'Nombres cachés', de: 'Zahlen fehlen' },
  aboutMissing: { en: 'Some lines tell you nothing', nl: 'Sommige lijnen verklappen niets', fr: 'Certaines lignes ne disent rien', de: 'Manche Reihen verraten nichts' },
  ruleMissing: {
    en: 'Lines with a question mark have hidden numbers. You can work them out from the other lines.',
    nl: 'Bij een vraagteken zijn de getallen verborgen. Je kunt die lijnen afleiden uit de andere.',
    fr: 'Un point d’interrogation cache les nombres. Les autres lignes suffisent pour trouver.',
    de: 'Bei einem Fragezeichen sind die Zahlen verborgen. Du kannst diese Reihen aus den anderen ableiten.'
  }
};
