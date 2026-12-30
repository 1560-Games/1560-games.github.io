/*
  Beams and balls, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Beams and balls', nl: 'Stralen en ballen', fr: 'Rayons et billes', de: 'Strahlen und Kugeln' },
  aboutClassic: { en: 'Find the hidden balls', nl: 'Vind de verborgen ballen', fr: 'Trouvez les billes cachées', de: 'Finde die versteckten Kugeln' },
  legend: {
    en: 'Tap around the box: send a beam. In the box: place a ball.',
    nl: 'Tik rond de doos: straal sturen. In de doos: bal leggen.',
    fr: 'Autour de la boîte : un rayon. Dans la boîte : une bille.',
    de: 'Um die Kiste: Strahl senden. In der Kiste: Kugel legen.'
  },
  rule1: {
    en: 'Balls are hidden in the box. Tap a square around it to send a beam in.',
    nl: 'In de doos zitten ballen verborgen. Tik op een vakje eromheen om een straal naar binnen te sturen.',
    fr: 'Des billes sont cachées dans la boîte. Touchez une case autour pour y envoyer un rayon.',
    de: 'In der Kiste sind Kugeln versteckt. Tippe auf ein Feld am Rand, um einen Strahl hineinzuschicken.'
  },
  rule2: {
    en: 'A beam that hits a ball stops there: you see a dot. A beam that would pass right beside a ball turns away from it.',
    nl: 'Een straal die een bal raakt stopt daar: je ziet een stip. Een straal die vlak langs een bal zou gaan, buigt ervan weg.',
    fr: 'Un rayon qui touche une bille s’arrête : vous voyez un point. Un rayon qui passerait juste à côté d’une bille s’en écarte.',
    de: 'Ein Strahl, der eine Kugel trifft, endet dort: Du siehst einen Punkt. Ein Strahl, der dicht an einer Kugel vorbeikäme, biegt von ihr weg.'
  },
  rule3: {
    en: 'If the beam comes out somewhere else, both places get the same number. If it comes out where it went in, or never gets in, you see an arrow that turns around.',
    nl: 'Komt de straal ergens anders naar buiten, dan krijgen beide plaatsen hetzelfde nummer. Komt hij terug waar hij begon, of raakt hij niet binnen, dan zie je een pijl die omkeert.',
    fr: 'Si le rayon sort ailleurs, les deux endroits portent le même numéro. S’il revient à son point de départ ou ne peut pas entrer, vous voyez une flèche en demi-tour.',
    de: 'Kommt der Strahl woanders heraus, bekommen beide Stellen dieselbe Nummer. Kommt er am Anfang wieder heraus oder gar nicht hinein, siehst du einen Pfeil, der umkehrt.'
  },
  rule4: {
    en: 'Place all the balls, and then check the box. You win when your balls give exactly the same beams. The number of beams is not limited.',
    nl: 'Leg alle ballen en controleer dan de doos. Je wint als jouw ballen precies dezelfde stralen geven. Je mag zoveel stralen sturen als je wilt.',
    fr: 'Placez toutes les billes, puis vérifiez la boîte. Vous gagnez si vos billes donnent exactement les mêmes rayons. Le nombre de rayons est illimité.',
    de: 'Lege alle Kugeln und prüfe dann die Kiste. Du gewinnst, wenn deine Kugeln genau dieselben Strahlen ergeben. Du darfst beliebig viele Strahlen senden.'
  },
  touchRule: {
    en: 'Hold a square in the box to mark that no ball is there. Tap a beam again to light up both its ends.',
    nl: 'Hou een vakje in de doos ingedrukt om te onthouden dat er geen bal ligt. Tik een straal nog eens aan om de twee uiteinden te laten oplichten.',
    fr: 'Appui long dans la boîte : aucune bille ici. Touchez encore un rayon pour en éclairer les deux bouts.',
    de: 'Halte ein Feld in der Kiste gedrückt, um dir zu merken: keine Kugel. Tippe einen Strahl noch einmal an, damit beide Enden aufleuchten.'
  },
  hintRule: {
    en: 'Sometimes more than one placing is right. That does not matter: only the beams count. A hint takes away a ball that is wrong, or places one that is missing.',
    nl: 'Soms kunnen de ballen op meer dan één manier liggen. Dat geeft niet: alleen de stralen tellen. Een hint haalt een bal weg die fout ligt, of legt er een die ontbreekt.',
    fr: 'Parfois, plusieurs dispositions sont justes. Peu importe : seuls les rayons comptent. Un indice retire une bille mal placée ou en place une qui manque.',
    de: 'Manchmal passen mehrere Lagen der Kugeln. Das macht nichts: Nur die Strahlen zählen. Ein Tipp entfernt eine falsche Kugel oder legt eine fehlende.'
  },
  check: { en: 'Check the box', nl: 'Doos controleren', fr: 'Vérifier la boîte', de: 'Kiste prüfen' },
  notReady: {
    en: 'Place the right number of balls first.',
    nl: 'Leg eerst het juiste aantal ballen.',
    fr: 'Placez d’abord le bon nombre de billes.',
    de: 'Lege zuerst die richtige Zahl Kugeln.'
  },
  notYet: {
    en: 'Not right yet: look at the beam in red.',
    nl: 'Nog niet juist: kijk naar de rode straal.',
    fr: 'Pas encore : regardez le rayon en rouge.',
    de: 'Noch nicht richtig: Sieh dir den roten Strahl an.'
  },
  ballsPlaced: { en: 'Balls: {n} of {m}', nl: 'Ballen: {n} van {m}', fr: 'Billes : {n} sur {m}', de: 'Kugeln: {n} von {m}' },
  ballCount: { en: '{n} balls', nl: '{n} ballen', fr: '{n} billes', de: '{n} Kugeln' },
  unknown: { en: 'Unknown number', nl: 'Onbekend aantal', fr: 'Nombre inconnu', de: 'Unbekannte Anzahl' },
  aboutUnknown: {
    en: 'You do not know exactly how many balls there are',
    nl: 'Je weet niet precies hoeveel ballen er zijn',
    fr: 'Vous ne savez pas exactement combien il y a de billes',
    de: 'Du weißt nicht genau, wie viele Kugeln es sind'
  },
  // The moving light, see beams.js
  howBeamsGo: { en: 'How a beam goes', nl: 'Hoe een straal loopt', fr: 'Le chemin d’un rayon', de: 'So läuft ein Strahl' },
  showLessons: { en: 'See how a beam goes', nl: 'Bekijk hoe een straal loopt', fr: 'Voir le chemin d’un rayon', de: 'Ansehen, wie ein Strahl läuft' },
  lessonNumber: { en: 'Example {n} of {m}', nl: 'Voorbeeld {n} van {m}', fr: 'Exemple {n} sur {m}', de: 'Beispiel {n} von {m}' },
  next: { en: 'Next', nl: 'Volgende', fr: 'Suivant', de: 'Weiter' },
  gotIt: { en: 'Got it', nl: 'Begrepen', fr: 'Compris', de: 'Verstanden' },
  beamStraight: {
    en: 'No ball nearby: the beam goes straight through. Both ends get the same number.',
    nl: 'Geen bal in de buurt: de straal gaat rechtdoor. Beide uiteinden krijgen hetzelfde nummer.',
    fr: 'Aucune bille à côté : le rayon va tout droit. Les deux bouts portent le même numéro.',
    de: 'Keine Kugel in der Nähe: Der Strahl geht geradeaus. Beide Enden bekommen dieselbe Nummer.'
  },
  beamHit: {
    en: 'A ball right in its way: the beam stops there. You see a dot.',
    nl: 'Een bal recht op zijn weg: de straal stopt daar. Je ziet een stip.',
    fr: 'Une bille droit devant : le rayon s’arrête là. Vous voyez un point.',
    de: 'Eine Kugel genau im Weg: Der Strahl endet dort. Du siehst einen Punkt.'
  },
  beamTurn: {
    en: 'A ball diagonally ahead: the beam turns away from it, one square before the ball.',
    nl: 'Een bal schuin voor hem: de straal buigt ervan weg, één vakje voor de bal.',
    fr: 'Une bille en diagonale devant : le rayon s’en écarte, une case avant la bille.',
    de: 'Eine Kugel schräg voraus: Der Strahl biegt von ihr weg, ein Feld vor der Kugel.'
  },
  beamBack: {
    en: 'A ball diagonally ahead on both sides: the beam turns around and comes back. You see an arrow.',
    nl: 'Schuin voor hem aan beide kanten een bal: de straal keert om en komt terug. Je ziet een pijl.',
    fr: 'Une bille en diagonale de chaque côté : le rayon fait demi-tour et revient. Vous voyez une flèche.',
    de: 'Auf beiden Seiten eine Kugel schräg voraus: Der Strahl kehrt um und kommt zurück. Du siehst einen Pfeil.'
  },
  beamBlocked: {
    en: 'A ball at the edge, right beside the way in: the beam cannot enter. You see the same arrow.',
    nl: 'Een bal aan de rand, vlak naast de ingang: de straal raakt niet binnen. Je ziet dezelfde pijl.',
    fr: 'Une bille au bord, juste à côté de l’entrée : le rayon ne peut pas entrer. Vous voyez la même flèche.',
    de: 'Eine Kugel am Rand, direkt neben dem Eingang: Der Strahl kommt nicht hinein. Du siehst denselben Pfeil.'
  },
  seeBeams: {
    en: 'Tap a square around the box to see the way of that beam.',
    nl: 'Tik op een vakje rond de doos om de weg van die straal te zien.',
    fr: 'Touchez une case autour de la boîte pour voir le chemin de ce rayon.',
    de: 'Tippe auf ein Feld rund um die Kiste, um den Weg dieses Strahls zu sehen.'
  }
};
