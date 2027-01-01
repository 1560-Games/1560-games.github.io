/*
  Conspirateurs, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Who starts" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Conspirateurs', nl: 'Samenzweerders', fr: 'Conspirateurs', de: 'Verschwörer' },

  // Ways to play
  classicAbout: { en: 'The old big board, for two to four', nl: 'Het oude grote bord, voor twee tot vier', fr: 'Le grand plateau d’origine, de deux à quatre', de: 'Das alte große Brett, für zwei bis vier' },
  small: { en: 'Small board', nl: 'Klein bord', fr: 'Petit plateau', de: 'Kleines Brett' },
  smallAbout: { en: 'Half the pieces, and done much sooner', nl: 'Half zoveel pionnen, en veel sneller klaar', fr: 'Deux fois moins de pions, bien plus rapide', de: 'Halb so viele Figuren und viel schneller fertig' },
  partners: { en: 'Partners', nl: 'Bondgenoten', fr: 'Alliés', de: 'Verbündete' },
  partnersAbout: { en: 'Two against two, on the big board', nl: 'Twee tegen twee, op het grote bord', fr: 'Deux contre deux, sur le grand plateau', de: 'Zwei gegen zwei auf dem großen Brett' },
  smallPartners: { en: 'Small partners', nl: 'Klein verbond', fr: 'Petite alliance', de: 'Kleines Bündnis' },
  smallPartnersAbout: { en: 'Two against two, with five pieces each', nl: 'Twee tegen twee, met elk vijf pionnen', fr: 'Deux contre deux, avec cinq pions chacun', de: 'Zwei gegen zwei mit je fünf Figuren' },

  // Extra rules
  scatter: { en: 'Everyone is there already', nl: 'Iedereen staat er al', fr: 'Tout le monde est déjà là', de: 'Alle sind schon da' },
  scatterInfo: { en: 'The pieces start in random places, so you move at once', nl: 'De pionnen staan willekeurig klaar, je mag meteen vluchten', fr: 'Les pions sont placés au hasard, on fuit tout de suite', de: 'Die Figuren stehen zufällig bereit, die Flucht beginnt sofort' },
  mayLeave: { en: 'Out again', nl: 'Weer naar buiten', fr: 'Ressortir', de: 'Wieder hinaus' },
  mayLeaveInfo: { en: 'A piece may leave its shelter', nl: 'Een pion mag zijn schuilplaats verlaten', fr: 'Un pion peut quitter son refuge', de: 'Eine Figur darf ihr Versteck verlassen' },

  // Levels
  easyInfo: { en: 'Runs about without much of a plan', nl: 'Loopt rond zonder veel plan', fr: 'Court sans vraiment de plan', de: 'Läuft ohne rechten Plan umher' },
  mediumInfo: { en: 'Goes for a shelter, but misses good leaps', nl: 'Zoekt een schuilplaats, maar mist goede sprongen', fr: 'Cherche un refuge, mais rate de bons sauts', de: 'Sucht ein Versteck, übersieht aber gute Sprünge' },
  hardInfo: { en: 'Sees every leap', nl: 'Ziet elke sprong', fr: 'Voit tous les sauts', de: 'Sieht jeden Sprung' },
  expertInfo: { en: 'Prepares its leaps and gets in your way', nl: 'Bereidt sprongen voor en loopt je in de weg', fr: 'Prépare ses sauts et vous gêne', de: 'Bereitet Sprünge vor und steht dir im Weg' },

  // While you play
  white: { en: 'White', nl: 'Wit', fr: 'Blanc', de: 'Weiß' },
  black: { en: 'Black', nl: 'Zwart', fr: 'Noir', de: 'Schwarz' },
  red: { en: 'Red', nl: 'Rood', fr: 'Rouge', de: 'Rot' },
  green: { en: 'Green', nl: 'Groen', fr: 'Vert', de: 'Grün' },
  shelter: { en: 'shelter', nl: 'schuilplaats', fr: 'refuge', de: 'Versteck' },
  canGoHere: { en: 'can go here', nl: 'kan hierheen', fr: 'peut aller ici', de: 'kann hierher' },
  toPlace: { en: '{n} to go', nl: 'nog {n}', fr: 'reste {n}', de: 'noch {n}' },
  safeCount: { en: '{n} of {men} in a shelter', nl: '{n} van {men} in een schuilplaats', fr: '{n} sur {men} dans un refuge', de: '{n} von {men} im Versteck' },
  placeOne: { en: 'Place a piece in the dark area in the middle', nl: 'Zet een pion in het donkere vak in het midden', fr: 'Placez un pion dans la zone foncée au centre', de: 'Setz eine Figur in das dunkle Feld in der Mitte' },
  pickOne: { en: 'Pick a piece and bring it closer to a shelter', nl: 'Kies een pion en breng hem dichter bij een schuilplaats', fr: 'Choisissez un pion et rapprochez-le d’un refuge', de: 'Wähl eine Figur und bring sie näher an ein Versteck' },
  tapGoal: { en: 'Tap where it should go', nl: 'Tik waar hij heen moet', fr: 'Touchez sa destination', de: 'Tippe an, wohin sie soll' },
  tapAgain: { en: 'Tap there again to move', nl: 'Tik daar nog eens om te zetten', fr: 'Touchez encore pour jouer', de: 'Tippe noch einmal dort, um zu ziehen' },
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  hintPlace: { en: 'This is a good place to start from', nl: 'Dit is een goede plek om te beginnen', fr: 'Voici une bonne place de départ', de: 'Das ist ein guter Platz für den Anfang' },
  hintMove: { en: 'Try this move', nl: 'Probeer deze zet', fr: 'Essayez ce coup', de: 'Versuch diesen Zug' },
  discovered: { en: 'Discovered!', nl: 'Ontdekt!', fr: 'Découverts !', de: 'Entdeckt!' },
  runForIt: { en: 'Everyone to a shelter', nl: 'Allemaal naar een schuilplaats', fr: 'Tous aux refuges', de: 'Alle in ein Versteck' },

  // The end
  endHome: { en: 'Everyone is safe inside. Still outside: {list}', nl: 'Iedereen zit veilig binnen. Nog buiten: {list}', fr: 'Tout le monde est à l’abri. Encore dehors : {list}', de: 'Alle sind in Sicherheit. Noch draußen: {list}' },
  endQuiet: { en: 'For a very long time nobody reached a shelter.', nl: 'Heel lang bereikte niemand een schuilplaats.', fr: 'Depuis très longtemps, personne n’a atteint de refuge.', de: 'Sehr lange hat niemand ein Versteck erreicht.' },
  endStuck: { en: 'Nobody can move any more.', nl: 'Niemand kan nog een zet doen.', fr: 'Plus personne ne peut jouer.', de: 'Niemand kann mehr ziehen.' },

  // Statistics
  statOutside: { en: 'Most left outside', nl: 'Meeste nog buiten', fr: 'Le plus de pions dehors', de: 'Meiste noch draußen' },
  statFastest: { en: 'Fewest turns, Classic', nl: 'Minste beurten, Klassiek', fr: 'Le moins de tours, Classique', de: 'Wenigste Züge, Klassisch' },

  // How to play
  ruleGoal: {
    en: 'A secret meeting has been discovered. Be the first to get all your pieces into a shelter, the green squares along the edge.',
    nl: 'Een geheime vergadering is ontdekt. Breng als eerste al je pionnen in een schuilplaats, de groene vakjes langs de rand.',
    fr: 'Une réunion secrète est découverte. Mettez le premier tous vos pions dans un refuge, les cases vertes au bord.',
    de: 'Ein geheimes Treffen ist aufgeflogen. Bring als Erster alle deine Figuren in ein Versteck, die grünen Felder am Rand.'
  },
  rulePlace: {
    en: 'First everyone takes turns to place {men} pieces in the dark area in the middle. Nobody moves before all pieces are there.',
    nl: 'Eerst zet iedereen om de beurt {men} pionnen in het donkere vak in het midden. Niemand verplaatst iets voor alle pionnen er staan.',
    fr: 'D’abord, chacun place à tour de rôle {men} pions dans la zone foncée au centre. Personne ne bouge avant que tous y soient.',
    de: 'Zuerst setzen alle abwechselnd {men} Figuren in das dunkle Feld in der Mitte. Niemand zieht, bevor alle Figuren stehen.'
  },
  ruleScatter: {
    en: 'Everyone has {men} pieces, in random places in the dark area in the middle.',
    nl: 'Iedereen heeft {men} pionnen, op willekeurige plekken in het donkere vak in het midden.',
    fr: 'Chacun a {men} pions, placés au hasard dans la zone foncée au centre.',
    de: 'Alle haben {men} Figuren an zufälligen Stellen im dunklen Feld in der Mitte.'
  },
  ruleMove: {
    en: 'In your turn you move one piece a single step, in any direction, also slanted.',
    nl: 'In je beurt zet je één pion één stap, in elke richting, ook schuin.',
    fr: 'À votre tour, avancez un pion d’un pas, dans n’importe quelle direction, même en diagonale.',
    de: 'Wenn du dran bist, ziehst du eine Figur einen Schritt weit, in jede Richtung, auch schräg.'
  },
  ruleLeap: {
    en: 'Or you leap over a piece next to it, of anyone, to the empty point right behind. From there you may leap on, as often as you can. Nobody is taken.',
    nl: 'Of je springt over een pion ernaast, van wie dan ook, naar het lege punt er vlak achter. Van daar mag je verder springen, zo vaak het kan. Niemand wordt geslagen.',
    fr: 'Ou bien sautez par-dessus un pion voisin, de n’importe qui, vers le point libre juste derrière. De là, vous pouvez sauter encore, tant que c’est possible. Aucun pion n’est pris.',
    de: 'Oder du springst über eine Figur daneben, egal von wem, auf den freien Punkt direkt dahinter. Von dort darfst du weiterspringen, so oft es geht. Niemand wird geschlagen.'
  },
  ruleStay: {
    en: 'One piece fits in each shelter. Whoever ends a turn in a shelter stays there. You may leap through an empty one, and over a full one.',
    nl: 'In elke schuilplaats past één pion. Wie een beurt eindigt in een schuilplaats, blijft daar. Je mag wel door een lege en over een volle springen.',
    fr: 'Chaque refuge accueille un seul pion. Un pion qui y termine son tour y reste. On peut passer par un refuge vide et sauter par-dessus un refuge occupé.',
    de: 'In jedes Versteck passt eine Figur. Wer seinen Zug in einem Versteck beendet, bleibt dort. Du darfst durch ein leeres und über ein volles springen.'
  },
  ruleMayLeave: {
    en: 'One piece fits in each shelter. With the extra rule you chose, a piece may also come out again.',
    nl: 'In elke schuilplaats past één pion. Met de extra regel die je koos, mag een pion er ook weer uit.',
    fr: 'Chaque refuge accueille un seul pion. Avec la règle que vous avez choisie, un pion peut aussi en ressortir.',
    de: 'In jedes Versteck passt eine Figur. Mit der gewählten Zusatzregel darf eine Figur auch wieder hinaus.'
  },
  ruleShelters: {
    en: 'There are {men} pieces and only {shelters} shelters, so not everyone finds a place.',
    nl: 'Er zijn {men} pionnen en maar {shelters} schuilplaatsen, dus niet iedereen vindt een plek.',
    fr: 'Il y a {men} pions et seulement {shelters} refuges : il n’y a pas de place pour tous.',
    de: 'Es gibt {men} Figuren und nur {shelters} Verstecke, also findet nicht jeder einen Platz.'
  },
  rulePartners: {
    en: 'White plays with red, and black with green. You win together when the pieces of both are inside. Whoever is done waits.',
    nl: 'Wit speelt samen met rood, en zwart met groen. Je wint samen als de pionnen van allebei binnen zijn. Wie klaar is, wacht.',
    fr: 'Blanc joue avec rouge, et noir avec vert. Vous gagnez ensemble quand les pions des deux sont à l’abri. Celui qui a fini attend.',
    de: 'Weiß spielt mit Rot, Schwarz mit Grün. Ihr gewinnt zusammen, wenn die Figuren von beiden drinnen sind. Wer fertig ist, wartet.'
  },
  ruleDraw: {
    en: 'When nobody reaches a shelter for a hundred turns each, it is a draw.',
    nl: 'Bereikt honderd beurten lang niemand een schuilplaats, dan is het gelijkspel.',
    fr: 'Si personne n’atteint de refuge pendant cent tours chacun, la partie est nulle.',
    de: 'Erreicht hundert Runden lang niemand ein Versteck, endet das Spiel unentschieden.'
  },
  ruleTip: {
    en: 'Tip: leave pieces standing in a row with gaps. The ones behind can then cross half the board in one turn.',
    nl: 'Tip: laat pionnen in een rij staan met telkens een gat ertussen. Wie achterblijft, springt dan in één beurt het halve bord over.',
    fr: 'Astuce : laissez des pions en ligne avec des vides entre eux. Ceux de derrière traversent alors la moitié du plateau en un tour.',
    de: 'Tipp: Lass Figuren in einer Reihe mit Lücken stehen. Die hinteren springen dann in einem Zug über das halbe Brett.'
  }
};
