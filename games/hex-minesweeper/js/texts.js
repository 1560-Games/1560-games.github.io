/*
  Hexagon Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as New and Easy, are in language.js.
  {n}, {time} and so on are filled in by the game: keep them as they are.
  A pair [..., ...] is the text for one and the text for more.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Hexagon Minesweeper', nl: 'Zeshoekige mijnenveger', fr: 'Démineur hexagonal', de: 'Sechseck-Minesweeper' },

  // The modes. The names Daily and Classic are in language.js.
  aboutClassic: { en: 'Clear the field, no guessing', nl: 'Maak het veld vrij, zonder gokken', fr: 'Dégagez le terrain, sans deviner', de: 'Räume das Feld, ohne zu raten' },
  noEdges: { en: 'No edges', nl: 'Zonder randen', fr: 'Sans bords', de: 'Ohne Ränder' },
  aboutNoEdges: { en: 'The left joins the right, the top joins the bottom', nl: 'Links sluit aan op rechts, boven op onder', fr: 'La gauche rejoint la droite, le haut rejoint le bas', de: 'Links grenzt an rechts, oben an unten' },
  gaps: { en: 'Gaps', nl: 'Gaten', fr: 'Trous', de: 'Lücken' },
  aboutGaps: { en: 'A new shape with gaps every time', nl: 'Elke keer een nieuwe vorm met gaten', fr: 'Une nouvelle forme avec des trous à chaque fois', de: 'Jedes Mal eine neue Form mit Lücken' },
  twoRings: { en: 'Two rings', nl: 'Twee ringen', fr: 'Deux anneaux', de: 'Zwei Ringe' },
  aboutTwoRings: { en: 'Numbers look two cells far', nl: 'Getallen kijken twee vakjes ver', fr: 'Les chiffres voient à deux cases', de: 'Zahlen blicken zwei Felder weit' },

  // One line about each level. {field} is "112 cells, 22 mines", from one of the two texts below.
  fieldSize: { en: '{cells} cells, {n} mines', nl: '{cells} vakjes, {n} mijnen', fr: '{cells} cases, {n} mines', de: '{cells} Felder, {n} Minen' },
  aboutSize: { en: 'About {cells} cells and {n} mines', nl: 'Ongeveer {cells} vakjes en {n} mijnen', fr: 'Environ {cells} cases et {n} mines', de: 'Etwa {cells} Felder und {n} Minen' },
  oneNumber: { en: '{field}. Look at one number at a time', nl: '{field}. Kijk naar één getal tegelijk', fr: '{field}. Un chiffre à la fois', de: '{field}. Eine Zahl nach der anderen' },
  twoNumbers: { en: '{field}. Compare two numbers', nl: '{field}. Vergelijk twee getallen', fr: '{field}. Comparez deux chiffres', de: '{field}. Vergleiche zwei Zahlen' },
  thinkAhead: { en: '{field}. Think a few steps ahead', nl: '{field}. Denk een paar stappen vooruit', fr: '{field}. Réfléchissez avec quelques coups d’avance', de: '{field}. Denk ein paar Schritte voraus' },
  bigField: { en: '{field}. Big and crowded', nl: '{field}. Groot en vol', fr: '{field}. Grand et bien rempli', de: '{field}. Groß und dicht belegt' },

  // While playing
  minesLeft: { en: ['{n} mine left', '{n} mines left'], nl: ['nog {n} mijn', 'nog {n} mijnen'], fr: ['{n} mine restante', '{n} mines restantes'], de: ['noch {n} Mine', 'noch {n} Minen'] },
  zoom: { en: 'Enlarge the field', nl: 'Veld vergroten', fr: 'Agrandir le terrain', de: 'Feld vergrößern' },
  flags: { en: 'Flags', nl: 'Vlaggen', fr: 'Drapeaux', de: 'Flaggen' },
  tapOpens: { en: 'Tap: open', nl: 'Tik: openen', fr: 'Toucher : ouvrir', de: 'Tippen: öffnen' },
  holdFlags: { en: 'Hold: flag', nl: 'Vasthouden: vlag', fr: 'Maintenir : drapeau', de: 'Halten: Flagge' },
  tapFlags: { en: 'Tap: flag', nl: 'Tik: vlag', fr: 'Toucher : drapeau', de: 'Tippen: Flagge' },
  holdOpens: { en: 'Hold: open', nl: 'Vasthouden: openen', fr: 'Maintenir : ouvrir', de: 'Halten: öffnen' },
  flagProtects: { en: 'The flag protects this cell. Take it away first.', nl: 'De vlag beschermt dit vakje. Haal ze eerst weg.', fr: 'Le drapeau protège cette case. Retirez-le d’abord.', de: 'Die Flagge schützt dieses Feld. Nimm sie zuerst weg.' },
  doIt: { en: 'Do it', nl: 'Doe het', fr: 'Appliquer', de: 'Ausführen' },

  // After a mine
  hitMine: { en: 'That was a mine', nl: 'Dat was een mijn', fr: 'C’était une mine', de: 'Das war eine Mine' },
  hitMineInfo: {
    en: 'You can take this step back and play on. The time then no longer counts as a best time.',
    nl: 'Je kunt deze stap terugnemen en verder spelen. De tijd telt dan niet meer als beste tijd.',
    fr: 'Vous pouvez reprendre ce coup et continuer. Le temps ne comptera plus comme record.',
    de: 'Du kannst diesen Zug zurücknehmen und weiterspielen. Die Zeit zählt dann nicht mehr als Bestzeit.'
  },
  takeBack: { en: 'Take it back', nl: 'Stap terugnemen', fr: 'Reprendre le coup', de: 'Zug zurücknehmen' },
  minesHit: { en: ['{n} mine hit', '{n} mines hit'], nl: ['{n} mijn geraakt', '{n} mijnen geraakt'], fr: ['{n} mine touchée', '{n} mines touchées'], de: ['{n} Mine getroffen', '{n} Minen getroffen'] },

  // Hints. {n} is the number of marked cells, which picks the text for one or for more.
  wrongFlag: { en: 'This flag is wrong. There is no mine here.', nl: 'Deze vlag staat fout. Hier ligt geen mijn.', fr: 'Ce drapeau est mal placé. Il n’y a pas de mine ici.', de: 'Diese Flagge ist falsch. Hier liegt keine Mine.' },
  safeHere: { en: 'This cell is safe.', nl: 'Dit vakje is veilig.', fr: 'Cette case est sûre.', de: 'Dieses Feld ist sicher.' },
  hintOneSafe: {
    en: ['The ringed number has all its mines, so the marked cell is safe.', 'The ringed number has all its mines, so the marked cells are safe.'],
    nl: ['Het omrande getal heeft al zijn mijnen, dus het gemarkeerde vakje is veilig.', 'Het omrande getal heeft al zijn mijnen, dus de gemarkeerde vakjes zijn veilig.'],
    fr: ['Le chiffre entouré a toutes ses mines, donc la case marquée est sûre.', 'Le chiffre entouré a toutes ses mines, donc les cases marquées sont sûres.'],
    de: ['Die umrandete Zahl hat alle ihre Minen, also ist das markierte Feld sicher.', 'Die umrandete Zahl hat alle ihre Minen, also sind die markierten Felder sicher.']
  },
  hintOneMine: {
    en: ['The ringed number needs every closed cell around it, so the marked cell is a mine.', 'The ringed number needs every closed cell around it, so the marked cells are mines.'],
    nl: ['Het omrande getal heeft elk gesloten vakje eromheen nodig, dus het gemarkeerde vakje is een mijn.', 'Het omrande getal heeft elk gesloten vakje eromheen nodig, dus de gemarkeerde vakjes zijn mijnen.'],
    fr: ['Le chiffre entouré a besoin de toutes les cases fermées autour de lui, donc la case marquée est une mine.', 'Le chiffre entouré a besoin de toutes les cases fermées autour de lui, donc les cases marquées sont des mines.'],
    de: ['Die umrandete Zahl braucht jedes geschlossene Feld um sich herum, also ist das markierte Feld eine Mine.', 'Die umrandete Zahl braucht jedes geschlossene Feld um sich herum, also sind die markierten Felder Minen.']
  },
  hintTwoSafe: {
    en: ['Compare the two ringed numbers. Together they show that the marked cell is safe.', 'Compare the two ringed numbers. Together they show that the marked cells are safe.'],
    nl: ['Vergelijk de twee omrande getallen. Samen tonen ze dat het gemarkeerde vakje veilig is.', 'Vergelijk de twee omrande getallen. Samen tonen ze dat de gemarkeerde vakjes veilig zijn.'],
    fr: ['Comparez les deux chiffres entourés. Ensemble, ils montrent que la case marquée est sûre.', 'Comparez les deux chiffres entourés. Ensemble, ils montrent que les cases marquées sont sûres.'],
    de: ['Vergleiche die zwei umrandeten Zahlen. Zusammen zeigen sie, dass das markierte Feld sicher ist.', 'Vergleiche die zwei umrandeten Zahlen. Zusammen zeigen sie, dass die markierten Felder sicher sind.']
  },
  hintTwoMine: {
    en: ['Compare the two ringed numbers. Together they show that the marked cell is a mine.', 'Compare the two ringed numbers. Together they show that the marked cells are mines.'],
    nl: ['Vergelijk de twee omrande getallen. Samen tonen ze dat het gemarkeerde vakje een mijn is.', 'Vergelijk de twee omrande getallen. Samen tonen ze dat de gemarkeerde vakjes mijnen zijn.'],
    fr: ['Comparez les deux chiffres entourés. Ensemble, ils montrent que la case marquée est une mine.', 'Comparez les deux chiffres entourés. Ensemble, ils montrent que les cases marquées sont des mines.'],
    de: ['Vergleiche die zwei umrandeten Zahlen. Zusammen zeigen sie, dass das markierte Feld eine Mine ist.', 'Vergleiche die zwei umrandeten Zahlen. Zusammen zeigen sie, dass die markierten Felder Minen sind.']
  },
  hintSupposeSafe: {
    en: ['If the marked cell were a mine, the ringed numbers could not all be right. So it is safe.', 'If a marked cell were a mine, the ringed numbers could not all be right. So they are safe.'],
    nl: ['Als het gemarkeerde vakje een mijn was, konden de omrande getallen niet allemaal kloppen. Het is dus veilig.', 'Als een gemarkeerd vakje een mijn was, konden de omrande getallen niet allemaal kloppen. Ze zijn dus veilig.'],
    fr: ['Si la case marquée était une mine, les chiffres entourés ne pourraient pas tous être justes. Elle est donc sûre.', 'Si une case marquée était une mine, les chiffres entourés ne pourraient pas tous être justes. Elles sont donc sûres.'],
    de: ['Wäre das markierte Feld eine Mine, könnten die umrandeten Zahlen nicht alle stimmen. Es ist also sicher.', 'Wäre ein markiertes Feld eine Mine, könnten die umrandeten Zahlen nicht alle stimmen. Sie sind also sicher.']
  },
  hintSupposeMine: {
    en: ['If the marked cell were safe, the ringed numbers could not all be right. So it is a mine.', 'If a marked cell were safe, the ringed numbers could not all be right. So they are mines.'],
    nl: ['Als het gemarkeerde vakje veilig was, konden de omrande getallen niet allemaal kloppen. Het is dus een mijn.', 'Als een gemarkeerd vakje veilig was, konden de omrande getallen niet allemaal kloppen. Het zijn dus mijnen.'],
    fr: ['Si la case marquée était sûre, les chiffres entourés ne pourraient pas tous être justes. C’est donc une mine.', 'Si une case marquée était sûre, les chiffres entourés ne pourraient pas tous être justes. Ce sont donc des mines.'],
    de: ['Wäre das markierte Feld sicher, könnten die umrandeten Zahlen nicht alle stimmen. Es ist also eine Mine.', 'Wäre ein markiertes Feld sicher, könnten die umrandeten Zahlen nicht alle stimmen. Es sind also Minen.']
  },
  hintCountToo: { en: 'Count the mines that are left too.', nl: 'Tel ook hoeveel mijnen er nog zijn.', fr: 'Comptez aussi les mines restantes.', de: 'Zähle auch die übrigen Minen.' },
  hintCountSafe: {
    en: ['All mines have a flag, so the last cell is safe.', 'All mines have a flag, so all other cells are safe.'],
    nl: ['Alle mijnen hebben een vlag, dus het laatste vakje is veilig.', 'Alle mijnen hebben een vlag, dus alle andere vakjes zijn veilig.'],
    fr: ['Toutes les mines ont un drapeau, donc la dernière case est sûre.', 'Toutes les mines ont un drapeau, donc toutes les autres cases sont sûres.'],
    de: ['Alle Minen haben eine Flagge, also ist das letzte Feld sicher.', 'Alle Minen haben eine Flagge, also sind alle anderen Felder sicher.']
  },
  hintCountMine: {
    en: ['There is one mine left and one closed cell, so that is the mine.', 'There are as many mines left as closed cells, so they are all mines.'],
    nl: ['Er is nog één mijn en één gesloten vakje, dus daar ligt ze.', 'Er zijn nog evenveel mijnen als gesloten vakjes, dus het zijn allemaal mijnen.'],
    fr: ['Il reste une mine et une case fermée, donc la mine est là.', 'Il reste autant de mines que de cases fermées, donc ce sont toutes des mines.'],
    de: ['Es gibt noch eine Mine und ein geschlossenes Feld, also liegt sie dort.', 'Es gibt noch so viele Minen wie geschlossene Felder, also sind es alles Minen.']
  },

  // For screen readers
  closed: { en: 'closed', nl: 'gesloten', fr: 'fermée', de: 'geschlossen' },
  flag: { en: 'flag', nl: 'vlag', fr: 'drapeau', de: 'Flagge' },
  mine: { en: 'mine', nl: 'mijn', fr: 'mine', de: 'Mine' },
  wrongFlagLabel: { en: 'wrong flag', nl: 'foute vlag', fr: 'drapeau mal placé', de: 'falsche Flagge' },
  markedByHint: { en: 'marked by the hint', nl: 'gemarkeerd door de hint', fr: 'marquée par l’indice', de: 'vom Tipp markiert' },

  // Options
  openAround: { en: 'Tap a number to open around it', nl: 'Tik op een getal om errond te openen', fr: 'Toucher un chiffre pour ouvrir autour', de: 'Zahl antippen, um ringsum zu öffnen' },
  openAroundInfo: { en: 'Only when all its flags are placed', nl: 'Alleen als al zijn vlaggen er staan', fr: 'Seulement si tous ses drapeaux sont posés', de: 'Nur wenn alle ihre Flaggen stehen' },
  tapOpensOption: { en: 'Tap opens, hold places a flag', nl: 'Tikken opent, vasthouden zet een vlag', fr: 'Toucher ouvre, maintenir pose un drapeau', de: 'Tippen öffnet, Halten setzt eine Flagge' },
  tapOpensInfo: { en: 'Off: a tap places a flag, and holding opens', nl: 'Uit: tikken zet een vlag, vasthouden opent', fr: 'Sinon, toucher pose un drapeau et maintenir ouvre', de: 'Aus: Tippen setzt eine Flagge, Halten öffnet' },
  clearSure: { en: 'Tap again to close the field', nl: 'Tik nog eens om het veld te sluiten', fr: 'Touchez encore pour tout refermer', de: 'Zum Schließen noch einmal tippen' },

  // How to play
  mainRule: {
    en: 'Open every cell that has no mine. A number tells how many mines there are in the six cells around it.',
    nl: 'Open alle vakjes zonder mijn. Een getal zegt hoeveel mijnen er in de zes vakjes eromheen liggen.',
    fr: 'Ouvrez toutes les cases sans mine. Un chiffre indique combien de mines se cachent dans les six cases autour.',
    de: 'Öffne alle Felder ohne Mine. Eine Zahl sagt, wie viele Minen in den sechs Feldern ringsum liegen.'
  },
  edgeRule: {
    en: 'This field has no edges: the left side joins the right side, and the top joins the bottom. The faded cells around the field are copies of the other side. You can tap them too.',
    nl: 'Dit veld heeft geen randen: links sluit aan op rechts, en boven op onder. De vage vakjes rond het veld zijn kopieën van de overkant. Je kunt er ook op tikken.',
    fr: 'Ce terrain n’a pas de bords : la gauche rejoint la droite et le haut rejoint le bas. Les cases pâles autour du terrain sont des copies du côté opposé. Vous pouvez aussi les toucher.',
    de: 'Dieses Feld hat keine Ränder: Links grenzt an rechts und oben an unten. Die blassen Felder am Rand sind Kopien der anderen Seite. Du kannst sie auch antippen.'
  },
  gapsRule: {
    en: 'This field has gaps. There is nothing in a gap, so a number beside it has fewer cells to count.',
    nl: 'Dit veld heeft gaten. In een gat ligt niets, dus een getal ernaast heeft minder vakjes om te tellen.',
    fr: 'Ce terrain a des trous. Il n’y a rien dans un trou, donc un chiffre à côté compte moins de cases.',
    de: 'Dieses Feld hat Lücken. In einer Lücke liegt nichts, also zählt eine Zahl daneben weniger Felder.'
  },
  twoRingsRule: {
    en: 'In this game a number does not count six cells but eighteen: the ring around it, and the ring around that one. Tap a number to see which cells it counts.',
    nl: 'In dit spel telt een getal geen zes vakjes maar achttien: de ring eromheen, en de ring daar weer omheen. Tik op een getal om te zien welke vakjes het telt.',
    fr: 'Dans ce jeu, un chiffre ne compte pas six cases mais dix-huit : l’anneau autour de lui, puis l’anneau suivant. Touchez un chiffre pour voir quelles cases il compte.',
    de: 'In diesem Spiel zählt eine Zahl nicht sechs Felder, sondern achtzehn: den Ring um sie herum und den Ring darum. Tippe auf eine Zahl, um zu sehen, welche Felder sie zählt.'
  },
  tapRule: {
    en: 'On a phone, tap a cell to place a flag where you think there is a mine, and hold a cell to open it. The Flags button swaps the two, and in the options you choose which one a game starts with. With a mouse, the left button opens and the right button places a flag.',
    nl: 'Op een telefoon tik je op een vakje om een vlag te zetten waar je een mijn verwacht, en houd je een vakje vast om het te openen. De knop Vlaggen wisselt die twee om, en bij de opties kies je waarmee een spel begint. Met een muis opent de linkerknop en zet de rechterknop een vlag.',
    fr: 'Sur un téléphone, touchez une case pour poser un drapeau là où vous pensez qu’il y a une mine, et maintenez le doigt sur une case pour l’ouvrir. Le bouton Drapeaux inverse les deux, et dans les options vous choisissez le réglage de départ. Avec une souris, le bouton gauche ouvre et le bouton droit pose un drapeau.',
    de: 'Tippe auf dem Handy auf ein Feld, um eine Flagge zu setzen, wo du eine Mine vermutest, und halte ein Feld gedrückt, um es zu öffnen. Der Knopf Flaggen tauscht beides, und in den Optionen wählst du, womit ein Spiel beginnt. Mit der Maus öffnet die linke Taste und die rechte setzt eine Flagge.'
  },
  zoomRule: {
    en: 'On a big field, spread two fingers or tap the magnifying glass to enlarge the cells. Move the field with one finger.',
    nl: 'Bij een groot veld spreid je twee vingers of tik je op het vergrootglas om de vakjes groter te maken. Verschuif het veld met één vinger.',
    fr: 'Sur un grand terrain, écartez deux doigts ou touchez la loupe pour agrandir les cases. Déplacez le terrain avec un doigt.',
    de: 'Ziehe auf einem großen Feld zwei Finger auseinander oder tippe auf die Lupe, um die Felder zu vergrößern. Verschiebe alles mit einem Finger.'
  },
  hintRule: {
    en: 'You never need to guess: every field can be cleared by thinking. A hint explains the next step. Tap it again to let it do that step.',
    nl: 'Je hoeft nooit te gokken: elk veld kun je met nadenken vrijmaken. Een hint legt de volgende stap uit. Tik er nog eens op om die stap te laten zetten.',
    fr: 'Vous n’avez jamais besoin de deviner : chaque terrain se dégage par la logique. Un indice explique l’étape suivante. Touchez-le encore pour appliquer cette étape.',
    de: 'Du musst nie raten: Jedes Feld lässt sich durch Nachdenken räumen. Ein Tipp erklärt den nächsten Schritt. Tippe noch einmal darauf, um ihn auszuführen.'
  },

  // The statistics page
  statAbout: {
    en: 'A mine counts as lost, unless you go on and clear the field after all. Help means a hint or going on after a mine. The numbers stay on this device.',
    nl: 'Een mijn telt als verloren, tenzij je verdergaat en het veld toch nog leegmaakt. Hulp is een hint of verdergaan na een mijn. De cijfers blijven op dit toestel.',
    fr: 'Une mine compte comme une défaite, sauf si vous continuez et terminez quand même la grille. Une aide est un indice, ou continuer après une mine. Les chiffres restent sur cet appareil.',
    de: 'Eine Mine zählt als verloren, außer du machst weiter und räumst das Feld doch noch. Hilfe heißt: ein Tipp oder Weitermachen nach einer Mine. Die Zahlen bleiben auf diesem Gerät.'
  }
};
