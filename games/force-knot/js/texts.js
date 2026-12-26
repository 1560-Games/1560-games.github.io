/*
  Knot of forces, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words of this game, in four languages. Words that all games share are in language.js, and those
  of the physics games for school in lab-texts.js. Names between braces are filled in by the game: keep them.
  F_A is shown as an F with a small A below it.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Knot of forces', nl: 'Krachtenknoop', fr: 'Nœud de forces', de: 'Kräfteknoten' },

  // The topics
  sum: { en: 'Adding', nl: 'Optellen', fr: 'Additionner', de: 'Addieren' },
  balance: { en: 'Balance', nl: 'Evenwicht', fr: 'Équilibre', de: 'Gleichgewicht' },
  split: { en: 'Splitting', nl: 'Ontbinden', fr: 'Décomposer', de: 'Zerlegen' },
  cables: { en: 'Cables', nl: 'Kabels', fr: 'Câbles', de: 'Seile' },
  grip: { en: 'Friction', nl: 'Wrijving', fr: 'Frottement', de: 'Reibung' },

  ruleTest: {
    en: 'Drag the arrow or work out the answer, and tap Test it. The forces then really pull, and you see what moves.',
    nl: 'Versleep de pijl of bereken het antwoord, en tik op Test het. De krachten trekken dan echt, en je ziet wat er beweegt.',
    fr: 'Faites glisser la flèche ou calculez la réponse, puis touchez Tester. Les forces tirent alors vraiment, et vous voyez ce qui bouge.',
    de: 'Ziehe den Pfeil oder berechne die Antwort und tippe auf Testen. Die Kräfte ziehen dann wirklich, und du siehst, was sich bewegt.'
  },

  // Adding
  sumTwo: {
    en: 'Drag the green arrow until it is the resultant of the two forces. One square is 10 N.',
    nl: 'Sleep de groene pijl tot hij de resultante van de twee krachten is. Eén vakje is 10 N.',
    fr: 'Faites glisser la flèche verte pour qu’elle soit la résultante des deux forces. Un carreau vaut 10 N.',
    de: 'Ziehe den grünen Pfeil, bis er die Resultierende der zwei Kräfte ist. Ein Kästchen ist 10 N.'
  },
  sumTwoHint: {
    en: 'Put the second arrow at the tip of the first one. The resultant goes from the start to the end.',
    nl: 'Leg de tweede pijl aan de punt van de eerste. De resultante gaat van het begin naar het einde.',
    fr: 'Placez la deuxième flèche au bout de la première. La résultante va du début à la fin.',
    de: 'Lege den zweiten Pfeil an die Spitze des ersten. Die Resultierende geht vom Anfang zum Ende.'
  },
  sumThree: {
    en: 'Drag the green arrow until it is the resultant of the three forces. One square is 10 N.',
    nl: 'Sleep de groene pijl tot hij de resultante van de drie krachten is. Eén vakje is 10 N.',
    fr: 'Faites glisser la flèche verte pour qu’elle soit la résultante des trois forces. Un carreau vaut 10 N.',
    de: 'Ziehe den grünen Pfeil, bis er die Resultierende der drei Kräfte ist. Ein Kästchen ist 10 N.'
  },
  sumThreeHint: {
    en: 'Add everything to the right and take off everything to the left. Then do the same up and down.',
    nl: 'Tel alles naar rechts op en trek alles naar links af. Doe daarna hetzelfde voor omhoog en omlaag.',
    fr: 'Additionnez tout vers la droite et retirez tout vers la gauche. Faites de même vers le haut et le bas.',
    de: 'Addiere alles nach rechts und ziehe alles nach links ab. Mach dann dasselbe für oben und unten.'
  },
  sumAngles: {
    en: 'A force of {f} N pulls at {a}° and one of {k} N at {b}°, both measured from the right. How large is the resultant (F_R) and what is its angle (α)?',
    nl: 'Een kracht van {f} N trekt onder {a}° en een van {k} N onder {b}°, allebei gemeten vanaf rechts. Hoe groot is de resultante (F_R) en onder welke hoek (α)?',
    fr: 'Une force de {f} N tire à {a}° et une autre de {k} N à {b}°, mesurés depuis la droite. Quelle est la résultante (F_R) et son angle (α) ?',
    de: 'Eine Kraft von {f} N zieht unter {a}° und eine von {k} N unter {b}°, beide von rechts gemessen. Wie groß ist die Resultierende (F_R) und ihr Winkel (α)?'
  },
  sumAnglesHint: {
    en: 'Split both forces with cos and sin, add the parts, and make one force of them again.',
    nl: 'Ontbind beide krachten met cos en sin, tel de delen op en maak er weer één kracht van.',
    fr: 'Décomposez les deux forces avec cos et sin, additionnez les parties, puis recomposez une seule force.',
    de: 'Zerlege beide Kräfte mit cos und sin, addiere die Teile und mach daraus wieder eine Kraft.'
  },
  thatHolds: {
    en: 'This is the force that holds the others. The resultant points the other way.',
    nl: 'Dit is de kracht die de andere tegenhoudt. De resultante wijst de andere kant op.',
    fr: 'C’est la force qui retient les autres. La résultante va dans l’autre sens.',
    de: 'Das ist die Kraft, die die anderen hält. Die Resultierende zeigt andersherum.'
  },

  // Balance
  balanceTwo: {
    en: 'Drag the green arrow so that the ring stays where it is. One square is 10 N.',
    nl: 'Sleep de groene pijl zo dat de ring blijft hangen waar hij is. Eén vakje is 10 N.',
    fr: 'Faites glisser la flèche verte pour que l’anneau reste en place. Un carreau vaut 10 N.',
    de: 'Ziehe den grünen Pfeil so, dass der Ring an seinem Platz bleibt. Ein Kästchen ist 10 N.'
  },
  balanceTwoHint: {
    en: 'Together the forces must be zero. Your force points exactly against the resultant of the others.',
    nl: 'Samen moeten de krachten nul zijn. Jouw kracht wijst precies tegen de resultante van de andere in.',
    fr: 'Ensemble, les forces doivent s’annuler. La vôtre est exactement opposée à la résultante des autres.',
    de: 'Zusammen müssen die Kräfte null sein. Deine Kraft zeigt genau gegen die Resultierende der anderen.'
  },
  balanceThree: {
    en: 'Three ropes pull on the ring. Drag the green arrow so that it stays where it is. One square is 10 N.',
    nl: 'Drie touwen trekken aan de ring. Sleep de groene pijl zo dat hij blijft hangen waar hij is. Eén vakje is 10 N.',
    fr: 'Trois cordes tirent sur l’anneau. Faites glisser la flèche verte pour qu’il reste en place. Un carreau vaut 10 N.',
    de: 'Drei Seile ziehen am Ring. Ziehe den grünen Pfeil so, dass er an seinem Platz bleibt. Ein Kästchen ist 10 N.'
  },
  balanceThreeHint: {
    en: 'Add everything to the right and to the left, and up and down. Your force takes away what is left.',
    nl: 'Tel alles naar rechts en links op, en naar boven en onder. Jouw kracht neemt weg wat overblijft.',
    fr: 'Additionnez à droite et à gauche, puis en haut et en bas. Votre force annule ce qui reste.',
    de: 'Addiere alles nach rechts und links, dann nach oben und unten. Deine Kraft hebt auf, was übrig bleibt.'
  },
  balanceAngles: {
    en: 'One rope pulls the ring with {f} N to the right, {a}° up. Another pulls with {k} N to the right, {b}° down. How large must F_3 be, and at which angle α below the horizontal must it pull to the left?',
    nl: 'Een touw trekt met {f} N naar rechts, {a}° omhoog. Een ander trekt met {k} N naar rechts, {b}° omlaag. Hoe groot moet F_3 zijn, en onder welke hoek α onder de horizontale trekt ze naar links?',
    fr: 'Une corde tire avec {f} N vers la droite, {a}° vers le haut. Une autre avec {k} N vers la droite, {b}° vers le bas. Quelle doit être F_3, et à quel angle α sous l’horizontale tire-t-elle vers la gauche ?',
    de: 'Ein Seil zieht mit {f} N nach rechts, {a}° nach oben. Ein anderes mit {k} N nach rechts, {b}° nach unten. Wie groß muss F_3 sein, und unter welchem Winkel α unter der Waagrechten zieht sie nach links?'
  },
  balanceAnglesHint: {
    en: 'Horizontally both ropes help each other, vertically they work against each other. F_3 must cancel out both.',
    nl: 'Horizontaal helpen de touwen elkaar, verticaal werken ze elkaar tegen. F_3 moet allebei opheffen.',
    fr: 'À l’horizontale les cordes s’aident, à la verticale elles s’opposent. F_3 doit annuler les deux.',
    de: 'Waagrecht helfen sich die Seile, senkrecht arbeiten sie gegeneinander. F_3 muss beides aufheben.'
  },
  thatPulls: {
    en: 'This is the resultant itself. The force that holds it points the other way.',
    nl: 'Dit is de resultante zelf. De kracht die ze tegenhoudt, wijst de andere kant op.',
    fr: 'C’est la résultante elle-même. La force qui la retient va dans l’autre sens.',
    de: 'Das ist die Resultierende selbst. Die Kraft, die sie hält, zeigt andersherum.'
  },

  // Splitting
  splitFlat: {
    en: 'A force of {f} N pulls at {a}° above the horizontal. How large are its horizontal part (F_x) and its vertical part (F_y)?',
    nl: 'Een kracht van {f} N trekt onder {a}° met de horizontale. Hoe groot zijn het horizontale deel (F_x) en het verticale deel (F_y)?',
    fr: 'Une force de {f} N tire à {a}° de l’horizontale. Que valent sa partie horizontale (F_x) et sa partie verticale (F_y) ?',
    de: 'Eine Kraft von {f} N zieht unter {a}° zur Waagrechten. Wie groß sind ihr waagrechter Teil (F_x) und ihr senkrechter Teil (F_y)?'
  },
  splitFlatHint: {
    en: 'The part next to the angle goes with cos, the part across from it with sin.',
    nl: 'Het deel naast de hoek gaat met cos, het deel ertegenover met sin.',
    fr: 'La partie le long de l’angle va avec cos, celle en face avec sin.',
    de: 'Der Teil am Winkel geht mit cos, der Teil gegenüber mit sin.'
  },
  splitSlope: {
    en: 'A box of {m} kg lies on a slope of {a}°. How large are the part of its weight along the slope (F_1) and the part into the slope (F_2)? (g = {g} N/kg)',
    nl: 'Een doos van {m} kg ligt op een helling van {a}°. Hoe groot zijn het deel van het gewicht langs de helling (F_1) en het deel loodrecht erop (F_2)? (g = {g} N/kg)',
    fr: 'Une caisse de {m} kg est sur une pente de {a}°. Que valent la partie de son poids le long de la pente (F_1) et celle perpendiculaire (F_2) ? (g = {g} N/kg)',
    de: 'Eine Kiste von {m} kg liegt auf einer Schräge von {a}°. Wie groß sind der Teil ihres Gewichts entlang der Schräge (F_1) und der Teil senkrecht darauf (F_2)? (g = {g} N/kg)'
  },
  splitSlopeHint: {
    en: 'On a flat floor nothing pulls along it: sin 0° = 0. So along the slope goes with sin.',
    nl: 'Op een vlakke vloer trekt er niets langs: sin 0° = 0. Langs de helling gaat dus met sin.',
    fr: 'Sur un sol plat, rien ne tire le long : sin 0° = 0. Le long de la pente, c’est donc sin.',
    de: 'Auf ebenem Boden zieht nichts entlang: sin 0° = 0. Entlang der Schräge geht also mit sin.'
  },
  splitBack: {
    en: 'A force has a horizontal part of {x} N and a vertical part of {y} N. How large is the whole force (F), and at which angle with the horizontal (α)?',
    nl: 'Een kracht heeft een horizontaal deel van {x} N en een verticaal deel van {y} N. Hoe groot is de hele kracht (F), en onder welke hoek met de horizontale (α)?',
    fr: 'Une force a une partie horizontale de {x} N et une partie verticale de {y} N. Que vaut la force entière (F), et quel est son angle avec l’horizontale (α) ?',
    de: 'Eine Kraft hat einen waagrechten Teil von {x} N und einen senkrechten Teil von {y} N. Wie groß ist die ganze Kraft (F), und welchen Winkel hat sie zur Waagrechten (α)?'
  },
  splitBackHint: {
    en: 'Pythagoras gives the size, and tan α = vertical ÷ horizontal gives the angle.',
    nl: 'Pythagoras geeft de grootte, en tan α = verticaal ÷ horizontaal geeft de hoek.',
    fr: 'Pythagore donne la grandeur, et tan α = vertical ÷ horizontal donne l’angle.',
    de: 'Pythagoras gibt die Größe, und tan α = senkrecht ÷ waagrecht gibt den Winkel.'
  },
  splitSpace: {
    en: 'A cable pulls with {f} N on a mast of {h} m. It is fixed to the ground {a} m to the right and {b} m to the back. How large are the parts to the right (F_x), to the back (F_y) and down (F_z)?',
    nl: 'Een kabel trekt met {f} N aan een mast van {h} m. Hij zit {a} m naar rechts en {b} m naar achter aan de grond vast. Hoe groot zijn de delen naar rechts (F_x), naar achter (F_y) en omlaag (F_z)?',
    fr: 'Un câble tire avec {f} N sur un mât de {h} m. Il est fixé au sol {a} m à droite et {b} m en arrière. Que valent les parties vers la droite (F_x), vers l’arrière (F_y) et vers le bas (F_z) ?',
    de: 'Ein Seil zieht mit {f} N an einem Mast von {h} m. Es ist {a} m rechts und {b} m weiter hinten am Boden befestigt. Wie groß sind die Teile nach rechts (F_x), nach hinten (F_y) und nach unten (F_z)?'
  },
  splitSpaceHint: {
    en: 'Find the length of the cable with Pythagoras in three directions. The force splits in the same way as the length.',
    nl: 'Zoek de lengte van de kabel met Pythagoras in drie richtingen. De kracht verdeelt zich zoals de lengte.',
    fr: 'Trouvez la longueur du câble avec Pythagore dans trois directions. La force se répartit comme la longueur.',
    de: 'Suche die Länge des Seils mit Pythagoras in drei Richtungen. Die Kraft teilt sich so auf wie die Länge.'
  },

  // Cables
  cableSame: {
    en: 'A load of {m} kg hangs from two equal cables, each at {a}° with the horizontal. How hard does each cable pull? (g = {g} N/kg)',
    nl: 'Een last van {m} kg hangt aan twee gelijke kabels, elk onder {a}° met de horizontale. Hoe hard trekt elke kabel? (g = {g} N/kg)',
    fr: 'Une charge de {m} kg pend à deux câbles égaux, chacun à {a}° de l’horizontale. Avec quelle force tire chaque câble ? (g = {g} N/kg)',
    de: 'Eine Last von {m} kg hängt an zwei gleichen Seilen, jedes unter {a}° zur Waagrechten. Wie stark zieht jedes Seil? (g = {g} N/kg)'
  },
  cableSameHint: {
    en: 'Each cable carries half of the weight with its vertical part, F × sin α.',
    nl: 'Elke kabel draagt met zijn verticale deel, F × sin α, de helft van het gewicht.',
    fr: 'Chaque câble porte la moitié du poids avec sa partie verticale, F × sin α.',
    de: 'Jedes Seil trägt mit seinem senkrechten Teil, F × sin α, die Hälfte des Gewichts.'
  },
  cableWall: {
    en: 'A load of {m} kg hangs from a slanted cable ({a}° with the horizontal, F_1) and is pulled aside by a horizontal cable (F_2). How hard do they pull? (g = {g} N/kg)',
    nl: 'Een last van {m} kg hangt aan een schuine kabel ({a}° met de horizontale, F_1) en wordt opzij getrokken door een horizontale kabel (F_2). Hoe hard trekken ze? (g = {g} N/kg)',
    fr: 'Une charge de {m} kg pend à un câble incliné ({a}° de l’horizontale, F_1) et est tirée de côté par un câble horizontal (F_2). Avec quelles forces tirent-ils ? (g = {g} N/kg)',
    de: 'Eine Last von {m} kg hängt an einem schrägen Seil ({a}° zur Waagrechten, F_1) und wird von einem waagrechten Seil (F_2) zur Seite gezogen. Wie stark ziehen sie? (g = {g} N/kg)'
  },
  cableWallHint: {
    en: 'Only the slanted cable can carry the weight: F_1 × sin α = m × g. The horizontal one balances the sideways part.',
    nl: 'Alleen de schuine kabel kan het gewicht dragen: F_1 × sin α = m × g. De horizontale houdt het zijwaartse deel tegen.',
    fr: 'Seul le câble incliné peut porter le poids : F_1 × sin α = m × g. Le câble horizontal équilibre la partie latérale.',
    de: 'Nur das schräge Seil kann das Gewicht tragen: F_1 × sin α = m × g. Das waagrechte hält den seitlichen Teil.'
  },
  cableAngles: {
    en: 'A load of {m} kg hangs from two cables: the left one at {a}° with the horizontal (F_1), the right one at {b}° (F_2). How hard do they pull? (g = {g} N/kg)',
    nl: 'Een last van {m} kg hangt aan twee kabels: de linkse onder {a}° met de horizontale (F_1), de rechtse onder {b}° (F_2). Hoe hard trekken ze? (g = {g} N/kg)',
    fr: 'Une charge de {m} kg pend à deux câbles : celui de gauche à {a}° de l’horizontale (F_1), celui de droite à {b}° (F_2). Avec quelles forces tirent-ils ? (g = {g} N/kg)',
    de: 'Eine Last von {m} kg hängt an zwei Seilen: das linke unter {a}° zur Waagrechten (F_1), das rechte unter {b}° (F_2). Wie stark ziehen sie? (g = {g} N/kg)'
  },
  cableAnglesHint: {
    en: 'Two equations: to the left as much as to the right, and together as much up as the weight.',
    nl: 'Twee vergelijkingen: evenveel naar links als naar rechts, en samen evenveel omhoog als het gewicht.',
    fr: 'Deux équations : autant à gauche qu’à droite, et ensemble autant vers le haut que le poids.',
    de: 'Zwei Gleichungen: links so viel wie rechts, und zusammen so viel nach oben wie das Gewicht.'
  },
  cableWeights: {
    en: 'Weights of {p} kg (left) and {q} kg (right) hang over smooth pulleys and hold {w} kg between them. At which angles with the horizontal does everything hang still: α_1 left, α_2 right?',
    nl: 'Gewichten van {p} kg (links) en {q} kg (rechts) hangen over gladde katrollen en houden daartussen {w} kg. Bij welke hoeken met de horizontale hangt alles stil: α_1 links, α_2 rechts?',
    fr: 'Des poids de {p} kg (gauche) et {q} kg (droite) passent sur des poulies lisses et tiennent {w} kg entre eux. À quels angles de l’horizontale tout est-il immobile : α_1 à gauche, α_2 à droite ?',
    de: 'Gewichte von {p} kg (links) und {q} kg (rechts) hängen über glatte Rollen und halten dazwischen {w} kg. Bei welchen Winkeln zur Waagrechten hängt alles still: α_1 links, α_2 rechts?'
  },
  cableWeightsHint: {
    en: 'The three forces make a closed triangle with sides {p}, {q} and {w}. The cosine rule gives its angles.',
    nl: 'De drie krachten vormen een gesloten driehoek met zijden {p}, {q} en {w}. De cosinusregel geeft de hoeken.',
    fr: 'Les trois forces forment un triangle fermé de côtés {p}, {q} et {w}. Le théorème d’Al-Kashi donne les angles.',
    de: 'Die drei Kräfte bilden ein geschlossenes Dreieck mit den Seiten {p}, {q} und {w}. Der Kosinussatz gibt die Winkel.'
  },
  cableHigh: { en: 'Too much: the load goes up.', nl: 'Te veel: de last gaat omhoog.', fr: 'Trop : la charge monte.', de: 'Zu viel: Die Last geht nach oben.' },
  cableLow: { en: 'Too little: the load sinks.', nl: 'Te weinig: de last zakt.', fr: 'Trop peu : la charge descend.', de: 'Zu wenig: Die Last sinkt.' },

  // Friction
  gripFlat: {
    en: 'A box of {m} kg stands on a flat floor, μ = {u}. How hard must you push to get it moving? (g = {g} N/kg)',
    nl: 'Een doos van {m} kg staat op een vlakke vloer, μ = {u}. Hoe hard moet je duwen om ze in beweging te krijgen? (g = {g} N/kg)',
    fr: 'Une caisse de {m} kg est sur un sol plat, μ = {u}. Avec quelle force faut-il pousser pour la mettre en mouvement ? (g = {g} N/kg)',
    de: 'Eine Kiste von {m} kg steht auf ebenem Boden, μ = {u}. Wie stark musst du schieben, damit sie sich bewegt? (g = {g} N/kg)'
  },
  gripFlatHint: {
    en: 'Friction is at most μ × F_n, and on a flat floor F_n is the weight.',
    nl: 'De wrijving is hoogstens μ × F_n, en op een vlakke vloer is F_n het gewicht.',
    fr: 'Le frottement vaut au plus μ × F_n, et sur un sol plat F_n est le poids.',
    de: 'Die Reibung ist höchstens μ × F_n, und auf ebenem Boden ist F_n das Gewicht.'
  },
  gripAngle: {
    en: 'A box lies on a plank, μ = {u}. You slowly tilt the plank. At which angle does the box start to slide?',
    nl: 'Een doos ligt op een plank, μ = {u}. Je kantelt de plank langzaam. Bij welke hoek begint de doos te schuiven?',
    fr: 'Une caisse est posée sur une planche, μ = {u}. Vous inclinez lentement la planche. À quel angle la caisse commence-t-elle à glisser ?',
    de: 'Eine Kiste liegt auf einem Brett, μ = {u}. Du kippst das Brett langsam. Bei welchem Winkel beginnt die Kiste zu rutschen?'
  },
  gripAngleHint: {
    en: 'It slides when m × g × sin α gets larger than μ × m × g × cos α. The mass drops out.',
    nl: 'Ze schuift als m × g × sin α groter wordt dan μ × m × g × cos α. De massa valt weg.',
    fr: 'Elle glisse quand m × g × sin α dépasse μ × m × g × cos α. La masse disparaît.',
    de: 'Sie rutscht, wenn m × g × sin α größer wird als μ × m × g × cos α. Die Masse fällt weg.'
  },
  gripUp: {
    en: 'You pull a box of {m} kg up a slope of {a}° at a steady speed, μ = {u}. How hard do you pull, along the slope? (g = {g} N/kg)',
    nl: 'Je trekt een doos van {m} kg met constante snelheid een helling van {a}° op, μ = {u}. Hoe hard trek je, langs de helling? (g = {g} N/kg)',
    fr: 'Vous tirez une caisse de {m} kg à vitesse constante sur une pente de {a}°, μ = {u}. Avec quelle force tirez-vous, le long de la pente ? (g = {g} N/kg)',
    de: 'Du ziehst eine Kiste von {m} kg mit gleichbleibender Geschwindigkeit eine Schräge von {a}° hinauf, μ = {u}. Wie stark ziehst du, entlang der Schräge? (g = {g} N/kg)'
  },
  gripUpHint: {
    en: 'You pull against two things: the weight along the slope and the friction.',
    nl: 'Je trekt tegen twee dingen in: het gewicht langs de helling en de wrijving.',
    fr: 'Vous tirez contre deux choses : le poids le long de la pente et le frottement.',
    de: 'Du ziehst gegen zwei Dinge: das Gewicht entlang der Schräge und die Reibung.'
  },
  gripRope: {
    en: 'You pull a box of {m} kg over a flat floor at a steady speed, with a rope at {a}°, μ = {u}. How hard do you pull? (g = {g} N/kg)',
    nl: 'Je trekt een doos van {m} kg met constante snelheid over een vlakke vloer, met een touw onder {a}°, μ = {u}. Hoe hard trek je? (g = {g} N/kg)',
    fr: 'Vous tirez une caisse de {m} kg à vitesse constante sur un sol plat, avec une corde à {a}°, μ = {u}. Avec quelle force tirez-vous ? (g = {g} N/kg)',
    de: 'Du ziehst eine Kiste von {m} kg mit gleichbleibender Geschwindigkeit über ebenen Boden, mit einem Seil unter {a}°, μ = {u}. Wie stark ziehst du? (g = {g} N/kg)'
  },
  gripRopeHint: {
    en: 'The rope also lifts a little, so F_n = m × g − F × sin α. Put that in F × cos α = μ × F_n and find F.',
    nl: 'Het touw tilt ook een beetje, dus F_n = m × g − F × sin α. Vul dat in in F × cos α = μ × F_n en zoek F.',
    fr: 'La corde soulève aussi un peu, donc F_n = m × g − F × sin α. Mettez cela dans F × cos α = μ × F_n et cherchez F.',
    de: 'Das Seil hebt auch ein wenig, also F_n = m × g − F × sin α. Setze das in F × cos α = μ × F_n ein und suche F.'
  },
  gripHigh: {
    en: 'It moves, but you pull harder than needed.',
    nl: 'Ze beweegt, maar je trekt harder dan nodig.',
    fr: 'Elle bouge, mais vous tirez trop fort.',
    de: 'Sie bewegt sich, aber du ziehst stärker als nötig.'
  },
  gripLow: { en: 'Too little: the box does not move.', nl: 'Te weinig: de doos beweegt niet.', fr: 'Trop peu : la caisse ne bouge pas.', de: 'Zu wenig: Die Kiste bewegt sich nicht.' },
  gripAngleHigh: {
    en: 'Too steep: it was sliding before that.',
    nl: 'Te steil: ze schoof al eerder.',
    fr: 'Trop raide : elle glissait déjà avant.',
    de: 'Zu steil: Sie rutschte schon vorher.'
  },
  gripAngleLow: {
    en: 'At that angle the box still stays where it is.',
    nl: 'Bij die hoek blijft de doos nog liggen.',
    fr: 'À cet angle, la caisse reste encore en place.',
    de: 'Bei diesem Winkel bleibt die Kiste noch liegen.'
  }
};
