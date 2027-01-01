/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  solitaire-texts.js: the words that all solitaire games share, in four languages.
  This file is the same in every solitaire game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  // While playing
  moves: { en: ['{n} move', '{n} moves'], nl: ['{n} zet', '{n} zetten'], fr: ['{n} coup', '{n} coups'], de: ['{n} Zug', '{n} Züge'] },
  doIt: { en: 'Do it', nl: 'Doe het', fr: 'Appliquer', de: 'Ausführen' },
  finish: { en: 'Finish the game', nl: 'Speel het uit', fr: 'Terminer la partie', de: 'Spiel beenden' },
  thinking: { en: 'Looking for a way to win…', nl: 'Ik zoek een manier om te winnen…', fr: 'Je cherche comment gagner…', de: 'Ich suche einen Weg zum Sieg…' },
  stuck: { en: 'No moves left. Take back a few, or start again.', nl: 'Er zijn geen zetten meer. Neem er een paar terug of begin opnieuw.', fr: 'Plus aucun coup possible. Annulez-en quelques-uns ou recommencez.', de: 'Kein Zug mehr möglich. Nimm ein paar zurück oder fang neu an.' },
  stockEmpty: { en: 'The draw pile is empty.', nl: 'De trekstapel is leeg.', fr: 'La pioche est vide.', de: 'Der Nachziehstapel ist leer.' },
  noTurns: { en: 'You cannot go through the draw pile again.', nl: 'Je mag de trekstapel niet nog een keer omdraaien.', fr: 'Vous ne pouvez plus retourner la pioche.', de: 'Du darfst den Nachziehstapel nicht noch einmal umdrehen.' },
  fillColumns: { en: 'First put a card in every empty column.', nl: 'Leg eerst een kaart in elke lege kolom.', fr: 'Placez d’abord une carte dans chaque colonne vide.', de: 'Leg zuerst eine Karte in jede leere Spalte.' },
  notTogether: { en: 'These cards cannot move together.', nl: 'Deze kaarten kunnen niet samen weg.', fr: 'Ces cartes ne se déplacent pas ensemble.', de: 'Diese Karten lassen sich nicht zusammen bewegen.' },
  isDown: { en: 'This card is still face down.', nl: 'Deze kaart ligt nog dicht.', fr: 'Cette carte est encore cachée.', de: 'Diese Karte ist noch verdeckt.' },
  tooMany: { en: ['You can move 1 card now. Free a cell first.', 'You can move {n} cards together now. Free a cell first.'], nl: ['Je kunt nu 1 kaart verplaatsen. Maak eerst een cel vrij.', 'Je kunt nu {n} kaarten samen verplaatsen. Maak eerst een cel vrij.'], fr: ['Vous pouvez déplacer 1 carte. Libérez d’abord une cellule.', 'Vous pouvez déplacer {n} cartes ensemble. Libérez d’abord une cellule.'], de: ['Du kannst jetzt 1 Karte bewegen. Mach zuerst eine Zelle frei.', 'Du kannst jetzt {n} Karten zusammen bewegen. Mach zuerst eine Zelle frei.'] },

  // Hints
  hintUp: { en: 'This card can go up.', nl: 'Deze kaart kan naar boven.', fr: 'Cette carte peut monter.', de: 'Diese Karte kann nach oben.' },
  hintOpens: { en: 'This turns up a face-down card.', nl: 'Zo draai je een dichte kaart om.', fr: 'Vous découvrez ainsi une carte cachée.', de: 'So deckst du eine verdeckte Karte auf.' },
  hintEmpties: { en: 'This frees a place.', nl: 'Zo komt er een plaats vrij.', fr: 'Cela libère une place.', de: 'So wird ein Platz frei.' },
  hintJoin: { en: 'This brings you closer to the cards you need.', nl: 'Zo kom je dichter bij de kaarten die je nodig hebt.', fr: 'Cela vous rapproche des cartes utiles.', de: 'So kommst du näher an die Karten, die du brauchst.' },
  hintSpace: { en: 'Use the empty column.', nl: 'Gebruik de lege kolom.', fr: 'Utilisez la colonne vide.', de: 'Nutze die leere Spalte.' },
  hintCell: { en: 'Park this card in a free cell for a while.', nl: 'Zet deze kaart even in een vrije cel.', fr: 'Gardez cette carte un moment dans une cellule libre.', de: 'Leg diese Karte kurz in eine freie Zelle.' },
  hintWaste: { en: 'This card fits on a column.', nl: 'Deze kaart past op een kolom.', fr: 'Cette carte va sur une colonne.', de: 'Diese Karte passt auf eine Spalte.' },
  hintDraw: { en: 'Go on in the draw pile.', nl: 'Ga verder in de trekstapel.', fr: 'Continuez dans la pioche.', de: 'Mach mit dem Nachziehstapel weiter.' },
  hintTurn: { en: 'Turn the draw pile over.', nl: 'Draai de trekstapel om.', fr: 'Retournez la pioche.', de: 'Dreh den Nachziehstapel um.' },
  hintRow: { en: 'Deal new cards on the columns.', nl: 'Deel nieuwe kaarten op de kolommen.', fr: 'Distribuez de nouvelles cartes sur les colonnes.', de: 'Teile neue Karten auf die Spalten aus.' },
  hintMaybe: { en: 'I see no sure way to win from here, but this move could help.', nl: 'Ik zie van hier geen zekere manier om te winnen, maar deze zet kan helpen.', fr: 'Je ne vois pas de victoire certaine, mais ce coup peut aider.', de: 'Ich sehe von hier keinen sicheren Sieg, aber dieser Zug kann helfen.' },
  hintDeadEnd: { en: 'This leads nowhere. Take back a move first.', nl: 'Dit loopt dood. Neem eerst een zet terug.', fr: 'C’est une impasse. Annulez d’abord un coup.', de: 'Hier geht es nicht weiter. Nimm zuerst einen Zug zurück.' },
  hintBack: {
    en: ['I see no way to win from here, but I do from 1 move back.', 'I see no way to win from here, but I do from {n} moves back.'],
    nl: ['Van hier zie ik geen manier om te winnen, van 1 zet terug wel.', 'Van hier zie ik geen manier om te winnen, van {n} zetten terug wel.'],
    fr: ['Je ne vois pas comment gagner d’ici, mais bien 1 coup plus tôt.', 'Je ne vois pas comment gagner d’ici, mais bien {n} coups plus tôt.'],
    de: ['Von hier sehe ich keinen Weg zum Sieg, 1 Zug vorher schon.', 'Von hier sehe ich keinen Weg zum Sieg, {n} Züge vorher schon.']
  },

  // The start screen and the end of a game
  wonNextTomorrow: { en: 'Won in {time}, next one tomorrow', nl: 'Gewonnen in {time}, morgen een nieuw', fr: 'Gagné en {time}, la suite demain', de: 'Gewonnen in {time}, morgen gibt es ein neues' },
  newDealTomorrow: { en: 'New cards are ready tomorrow.', nl: 'Morgen liggen er nieuwe kaarten klaar.', fr: 'De nouvelles cartes vous attendent demain.', de: 'Morgen liegen neue Karten bereit.' },
  won: { en: 'You won!', nl: 'Gewonnen!', fr: 'Gagné !', de: 'Gewonnen!' },
  lookAtTable: { en: 'Look at the table', nl: 'Bekijk de tafel', fr: 'Voir la table', de: 'Tisch ansehen' },
  pickDeal: { en: 'Every deal can be won: the computer has won them all.', nl: 'Elk spel kun je winnen: de computer won ze allemaal.', fr: 'Toutes les parties sont gagnables : l’ordinateur les a toutes gagnées.', de: 'Jedes Spiel ist zu gewinnen: Der Computer hat alle gewonnen.' },
  table: { en: 'Table', nl: 'Tafel', fr: 'Table', de: 'Tisch' },
  restartDeal: { en: 'Start this deal again', nl: 'Met dezelfde kaarten opnieuw beginnen', fr: 'Recommencer avec les mêmes cartes', de: 'Mit denselben Karten neu beginnen' },
  restartSure: { en: 'Tap again to take back all moves', nl: 'Tik nog eens om alle zetten terug te nemen', fr: 'Touchez encore pour annuler tous les coups', de: 'Tippe noch einmal, um alle Züge zurückzunehmen' },
  dealNumber: { en: 'This is deal number {n}.', nl: 'Dit is spel nummer {n}.', fr: 'C’est la partie numéro {n}.', de: 'Das ist Spiel Nummer {n}.' },

  // Options
  oneTap: { en: 'One tap moves a card', nl: 'Eén tik verplaatst een kaart', fr: 'Toucher une carte la déplace', de: 'Einmal tippen bewegt die Karte' },
  oneTapInfo: { en: 'Off: tap a card, then the place where it goes', nl: 'Uit: tik op een kaart en dan op de plaats waar ze heen gaat', fr: 'Désactivé : touchez une carte, puis sa destination', de: 'Aus: Tippe auf eine Karte und dann auf ihr Ziel' },
  autoUp: { en: 'Send cards up by themselves', nl: 'Kaarten gaan vanzelf naar boven', fr: 'Les cartes montent toutes seules', de: 'Karten gehen von selbst nach oben' },
  autoUpInfo: { en: 'Only cards that nothing else can use', nl: 'Alleen kaarten waar je niets anders meer mee kunt', fr: 'Seulement celles qui ne servent plus ailleurs', de: 'Nur Karten, die sonst nicht mehr gebraucht werden' },
  fourColours: { en: 'A colour for every suit', nl: 'Elke soort een eigen kleur', fr: 'Une couleur par enseigne', de: 'Jede Kartenfarbe in eigener Farbe' },
  fourColoursInfo: { en: 'Clubs green, diamonds blue', nl: 'Klaveren groen, ruiten blauw', fr: 'Trèfle vert, carreau bleu', de: 'Kreuz grün, Karo blau' },
  mirror: { en: 'Mirror the table', nl: 'Spiegel de tafel', fr: 'Inverser la table', de: 'Tisch spiegeln' },
  mirrorInfo: { en: 'Easier with your left hand', nl: 'Makkelijker met je linkerhand', fr: 'Plus facile de la main gauche', de: 'Leichter mit der linken Hand' },

  // The rules. games.js says which ones a level has.
  helpGoalUp: { en: 'Build four piles at the top, one for each suit, from ace to king.', nl: 'Maak bovenaan voor elke soort een stapel, van aas tot heer.', fr: 'Formez en haut une pile par enseigne, de l’as au roi.', de: 'Baue oben für jede Kartenfarbe einen Stapel, vom Ass bis zum König.' },
  helpGoalRuns: { en: 'Make runs from king down to ace in one suit. A finished run leaves the table.', nl: 'Maak rijen van heer tot aas in één soort. Een volledige rij gaat van tafel.', fr: 'Formez des suites du roi à l’as d’une même enseigne. Une suite complète quitte la table.', de: 'Bilde Reihen vom König bis zum Ass in einer Kartenfarbe. Eine fertige Reihe verlässt den Tisch.' },
  helpColour: { en: 'In the columns you count down and switch colour: a red 6 goes on a black 7.', nl: 'In de kolommen tel je af en wissel je van kleur: een rode 6 gaat op een zwarte 7.', fr: 'Dans les colonnes, on descend en alternant les couleurs : un 6 rouge va sur un 7 noir.', de: 'In den Spalten zählst du abwärts und wechselst die Farbe: Eine rote 6 kommt auf eine schwarze 7.' },
  helpSuit: { en: 'In the columns you count down in the same suit: the 6 of hearts goes on the 7 of hearts.', nl: 'In de kolommen tel je af in dezelfde soort: harten 6 gaat op harten 7.', fr: 'Dans les colonnes, on descend dans la même enseigne : le 6 de cœur va sur le 7 de cœur.', de: 'In den Spalten zählst du in derselben Kartenfarbe abwärts: Herz 6 kommt auf Herz 7.' },
  helpAnySuit: { en: 'In the columns you count down, and the suit does not matter: any 6 goes on any 7.', nl: 'In de kolommen tel je af, en de soort maakt niet uit: elke 6 past op elke 7.', fr: 'Dans les colonnes, on descend sans tenir compte de l’enseigne : tout 6 va sur tout 7.', de: 'In den Spalten zählst du abwärts, die Kartenfarbe ist egal: Jede 6 passt auf jede 7.' },
  helpLiftSuit: { en: 'You can only move cards together if they are in order and of one suit.', nl: 'Kaarten kunnen alleen samen weg als ze op volgorde liggen en van één soort zijn.', fr: 'Seules des cartes qui se suivent dans la même enseigne se déplacent ensemble.', de: 'Zusammen bewegen kannst du nur Karten, die in der richtigen Reihenfolge liegen und dieselbe Kartenfarbe haben.' },
  helpAll: { en: 'You can take any face-up card, together with everything on top of it.', nl: 'Je mag elke open kaart nemen, samen met alles wat erop ligt.', fr: 'Vous pouvez prendre toute carte visible, avec tout ce qui est posé dessus.', de: 'Du darfst jede offene Karte nehmen, zusammen mit allem, was darauf liegt.' },
  helpKing: { en: 'Only a king can go in an empty column.', nl: 'In een lege kolom mag alleen een heer.', fr: 'Seul un roi peut aller dans une colonne vide.', de: 'In eine leere Spalte darf nur ein König.' },
  helpAnyEmpty: { en: 'Any card can go in an empty column.', nl: 'In een lege kolom mag elke kaart.', fr: 'Toute carte peut aller dans une colonne vide.', de: 'In eine leere Spalte darf jede Karte.' },
  helpOpen: { en: 'All cards on the table lie face up from the start, so you can plan ahead.', nl: 'Alle kaarten op tafel liggen meteen open, dus je kunt vooruitdenken.', fr: 'Toutes les cartes de la table sont visibles dès le début : vous pouvez anticiper.', de: 'Alle Karten auf dem Tisch liegen von Anfang an offen. So kannst du vorausplanen.' },
  helpNoStock: { en: 'There is no draw pile: all cards are on the table.', nl: 'Er is geen trekstapel: alle kaarten liggen op tafel.', fr: 'Il n’y a pas de pioche : toutes les cartes sont sur la table.', de: 'Es gibt keinen Nachziehstapel: Alle Karten liegen auf dem Tisch.' },
  tapOrDrag: { en: 'Tap a card and it goes to the best place, or drag it where you want.', nl: 'Tik op een kaart en ze gaat naar de beste plaats, of sleep ze waar je wilt.', fr: 'Touchez une carte et elle va à la meilleure place, ou faites-la glisser où vous voulez.', de: 'Tippe auf eine Karte und sie geht an den besten Platz, oder zieh sie, wohin du willst.' },
  hintRule: { en: 'Undo and hints are free. A hint also looks at the face-down cards. Games with hints do not count for your best time.', nl: 'Ongedaan maken en hints zijn gratis. Een hint kijkt ook naar de dichte kaarten. Spellen met hints tellen niet voor je beste tijd.', fr: 'Annulations et indices sont gratuits. Un indice regarde aussi les cartes cachées. Les parties avec indices ne comptent pas pour votre meilleur temps.', de: 'Zurücknehmen und Tipps sind kostenlos. Ein Tipp schaut auch unter die verdeckten Karten. Spiele mit Tipps zählen nicht für deine Bestzeit.' },

  // For screen readers. For example "Column 3: 8 of hearts, 9 of clubs, 2 face down"
  pileColumn: { en: 'Column {n}', nl: 'Kolom {n}', fr: 'Colonne {n}', de: 'Spalte {n}' },
  pileGoal: { en: 'Goal {n}', nl: 'Doel {n}', fr: 'Base {n}', de: 'Ziel {n}' },
  pileCell: { en: 'Free cell {n}', nl: 'Vrije cel {n}', fr: 'Cellule libre {n}', de: 'Freie Zelle {n}' },
  pileStock: { en: 'Draw pile', nl: 'Trekstapel', fr: 'Pioche', de: 'Nachziehstapel' },
  pileWaste: { en: 'Drawn cards', nl: 'Getrokken kaarten', fr: 'Cartes piochées', de: 'Gezogene Karten' },
  cardsLeft: { en: ['{n} card left', '{n} cards left'], nl: ['nog {n} kaart', 'nog {n} kaarten'], fr: ['encore {n} carte', 'encore {n} cartes'], de: ['noch {n} Karte', 'noch {n} Karten'] },
  facedown: { en: '{n} face down', nl: '{n} dicht', fr: '{n} cachées', de: '{n} verdeckt' }
});
