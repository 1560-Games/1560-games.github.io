/*
  Energy track, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words of this game, in four languages. Words that all games share are in language.js, and those
  of the physics games for school in lab-texts.js. Names between braces are filled in by the game: keep them.
  F_A is shown as an F with a small A below it.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Energy track', nl: 'Energiebaan', fr: 'Piste d’énergie', de: 'Energiebahn' },

  // The topics
  height: { en: 'Height', nl: 'Hoogte', fr: 'Hauteur', de: 'Höhe' },
  spring: { en: 'Springs', nl: 'Veren', fr: 'Ressorts', de: 'Federn' },
  work: { en: 'Work', nl: 'Arbeid', fr: 'Travail', de: 'Arbeit' },
  bars: { en: 'Energy bars', nl: 'Energie\u00ADbalken', fr: 'Barres d’énergie', de: 'Energie\u00ADbalken' },

  ruleTest: {
    en: 'Work out the answer or drag the energy bars, and tap Test it. The cart then rides with exactly the energy you gave it.',
    nl: 'Bereken het antwoord of versleep de energiebalken, en tik op Test het. Het karretje rijdt dan met precies de energie die jij gaf.',
    fr: 'Calculez la réponse ou faites glisser les barres d’énergie, puis touchez Tester. Le chariot roule alors avec exactement l’énergie que vous lui donnez.',
    de: 'Berechne die Antwort oder ziehe die Energiebalken und tippe auf Testen. Der Wagen fährt dann genau mit der Energie, die du ihm gibst.'
  },

  // Height
  dropHeight: {
    en: 'From which height must the cart start, without friction, to pass the sensor at {v} m/s? (g = {g} N/kg)',
    nl: 'Van welke hoogte moet het karretje zonder wrijving vertrekken om met {v} m/s voorbij de sensor te rijden? (g = {g} N/kg)',
    fr: 'De quelle hauteur le chariot doit-il partir, sans frottement, pour passer le capteur à {v} m/s ? (g = {g} N/kg)',
    de: 'Aus welcher Höhe muss der Wagen ohne Reibung starten, um mit {v} m/s am Sensor vorbeizufahren? (g = {g} N/kg)'
  },
  dropHeightHint: {
    en: 'All gravitational energy becomes kinetic energy: m × g × h = ½ × m × v². The mass drops out.',
    nl: 'Alle gravitationele energie wordt kinetische energie: m × g × h = ½ × m × v². De massa valt weg.',
    fr: 'Toute l’énergie potentielle devient cinétique : m × g × h = ½ × m × v². La masse disparaît.',
    de: 'Die ganze Lageenergie wird zu Bewegungsenergie: m × g × h = ½ × m × v². Die Masse fällt weg.'
  },
  arriveHigh: {
    en: 'Too much: it passes the sensor too fast.',
    nl: 'Te veel: het rijdt te snel voorbij de sensor.',
    fr: 'Trop : il passe le capteur trop vite.',
    de: 'Zu viel: Er ist am Sensor zu schnell.'
  },
  arriveLow: {
    en: 'Too little: it passes the sensor too slowly.',
    nl: 'Te weinig: het rijdt te traag voorbij de sensor.',
    fr: 'Trop peu : il passe le capteur trop lentement.',
    de: 'Zu wenig: Er ist am Sensor zu langsam.'
  },
  dropSpeed: {
    en: 'The cart starts from {h} m high, without friction. How fast does it pass the sensor? (g = {g} N/kg)',
    nl: 'Het karretje vertrekt zonder wrijving van {h} m hoog. Hoe snel rijdt het voorbij de sensor? (g = {g} N/kg)',
    fr: 'Le chariot part de {h} m de haut, sans frottement. À quelle vitesse passe-t-il le capteur ? (g = {g} N/kg)',
    de: 'Der Wagen startet ohne Reibung aus {h} m Höhe. Wie schnell fährt er am Sensor vorbei? (g = {g} N/kg)'
  },
  dropSpeedHint: {
    en: 'm × g × h = ½ × m × v², so v = √(2 × g × h).',
    nl: 'm × g × h = ½ × m × v², dus v = √(2 × g × h).',
    fr: 'm × g × h = ½ × m × v², donc v = √(2 × g × h).',
    de: 'm × g × h = ½ × m × v², also v = √(2 × g × h).'
  },
  hillSpeed: {
    en: 'The cart starts at {a} m high and rolls over a hill of {b} m, without friction. How fast is it on the hill? (g = {g} N/kg)',
    nl: 'Het karretje vertrekt op {a} m hoogte en rolt zonder wrijving over een heuvel van {b} m. Hoe snel rijdt het op de heuvel? (g = {g} N/kg)',
    fr: 'Le chariot part à {a} m de haut et passe, sans frottement, une colline de {b} m. Quelle est sa vitesse au sommet ? (g = {g} N/kg)',
    de: 'Der Wagen startet in {a} m Höhe und rollt ohne Reibung über einen Hügel von {b} m. Wie schnell ist er auf dem Hügel? (g = {g} N/kg)'
  },
  hillSpeedHint: {
    en: 'On the hill the cart still has part of its gravitational energy. Only the difference in height became speed.',
    nl: 'Op de heuvel heeft het karretje nog een deel van zijn gravitationele energie. Alleen het hoogteverschil werd snelheid.',
    fr: 'Sur la colline, le chariot garde une partie de son énergie potentielle. Seule la différence de hauteur est devenue vitesse.',
    de: 'Auf dem Hügel hat der Wagen noch einen Teil seiner Lageenergie. Nur der Höhenunterschied wurde zu Geschwindigkeit.'
  },
  sensorHigh: { en: 'The sensor measures less than that.', nl: 'De sensor meet minder dan dat.', fr: 'Le capteur mesure moins.', de: 'Der Sensor misst weniger.' },
  sensorLow: { en: 'The sensor measures more than that.', nl: 'De sensor meet meer dan dat.', fr: 'Le capteur mesure plus.', de: 'Der Sensor misst mehr.' },
  dropFriction: {
    en: 'A cart of {m} kg must pass the sensor at {v} m/s. Along the {s} m of track a friction of {f} N works on it. From which height does it start? (g = {g} N/kg)',
    nl: 'Een karretje van {m} kg moet met {v} m/s voorbij de sensor. Over de {s} m lange baan werkt een wrijving van {f} N. Van welke hoogte vertrekt het? (g = {g} N/kg)',
    fr: 'Un chariot de {m} kg doit passer le capteur à {v} m/s. Sur les {s} m de piste agit un frottement de {f} N. De quelle hauteur part-il ? (g = {g} N/kg)',
    de: 'Ein Wagen von {m} kg soll mit {v} m/s am Sensor vorbeifahren. Auf {s} m Strecke wirkt eine Reibung von {f} N. Aus welcher Höhe startet er? (g = {g} N/kg)'
  },
  dropFrictionHint: {
    en: 'The energy at the start must cover two things: the kinetic energy at the sensor and the friction work F × s.',
    nl: 'De energie bij de start moet twee dingen dekken: de kinetische energie aan de sensor en de wrijvingsarbeid F × s.',
    fr: 'L’énergie du départ doit couvrir deux choses : l’énergie cinétique au capteur et le travail du frottement F × s.',
    de: 'Die Energie am Start muss zwei Dinge decken: die Bewegungsenergie am Sensor und die Reibungsarbeit F × s.'
  },
  loop: {
    en: 'A cart rides through a loop with a radius of {r} m. On the way to the top {q}% of the starting energy is lost. From which height at least must it start to stay on the track?',
    nl: 'Een karretje rijdt door een looping met een straal van {r} m. Tot aan de top gaat {q}% van de startenergie verloren. Van welke hoogte moet het minstens vertrekken om op de baan te blijven?',
    fr: 'Un chariot passe dans un looping de {r} m de rayon. Jusqu’au sommet, {q} % de l’énergie de départ se perd. De quelle hauteur minimale doit-il partir pour rester sur la piste ?',
    de: 'Ein Wagen fährt durch einen Looping mit {r} m Radius. Bis ganz oben gehen {q} % der Startenergie verloren. Aus welcher Höhe muss er mindestens starten, um auf der Bahn zu bleiben?'
  },
  loopHint: {
    en: 'At the top the weight alone must keep it in the circle: g = v² ÷ r. So there it needs a height of 2 × r plus the speed energy, which is worth another r ÷ 2.',
    nl: 'Bovenaan moet het gewicht alleen het in de cirkel houden: g = v² ÷ r. Daar heeft het dus een hoogte van 2 × r nodig, plus de bewegingsenergie, die nog eens r ÷ 2 waard is.',
    fr: 'Au sommet, le poids seul doit le garder dans le cercle : g = v² ÷ r. Il lui faut donc une hauteur de 2 × r, plus l’énergie cinétique, qui vaut encore r ÷ 2.',
    de: 'Ganz oben muss das Gewicht allein ihn im Kreis halten: g = v² ÷ r. Dort braucht er also eine Höhe von 2 × r plus die Bewegungsenergie, die noch einmal r ÷ 2 wert ist.'
  },
  loopHigh: { en: 'It works, but it could start lower.', nl: 'Het lukt, maar het kan lager.', fr: 'Ça marche, mais on peut partir plus bas.', de: 'Es klappt, aber es geht niedriger.' },
  loopLow: {
    en: 'Too low: the cart falls out of the loop.',
    nl: 'Te laag: het karretje valt uit de looping.',
    fr: 'Trop bas : le chariot tombe du looping.',
    de: 'Zu niedrig: Der Wagen fällt aus dem Looping.'
  },

  // Springs
  springPull: {
    en: 'Which force stretches a spring with k = {k} N/m by {x} cm?',
    nl: 'Welke kracht rekt een veer met k = {k} N/m {x} cm uit?',
    fr: 'Quelle force allonge de {x} cm un ressort de raideur k = {k} N/m ?',
    de: 'Welche Kraft dehnt eine Feder mit k = {k} N/m um {x} cm?'
  },
  springPullHint: { en: 'F = k × Δl, with Δl in metres.', nl: 'F = k × Δl, met Δl in meter.', fr: 'F = k × Δl, avec Δl en mètres.', de: 'F = k × Δl, mit Δl in Metern.' },
  springEnergy: {
    en: 'How much energy is there in a spring with k = {k} N/m that is stretched by {x} cm?',
    nl: 'Hoeveel energie zit er in een veer met k = {k} N/m die {x} cm is uitgerekt?',
    fr: 'Quelle énergie contient un ressort de raideur k = {k} N/m allongé de {x} cm ?',
    de: 'Wie viel Energie steckt in einer Feder mit k = {k} N/m, die um {x} cm gedehnt ist?'
  },
  springEnergyHint: {
    en: 'E = ½ × k × Δl², with Δl in metres.',
    nl: 'E = ½ × k × Δl², met Δl in meter.',
    fr: 'E = ½ × k × Δl², avec Δl en mètres.',
    de: 'E = ½ × k × Δl², mit Δl in Metern.'
  },
  springForceHigh: {
    en: 'Too much: the spring goes past the line.',
    nl: 'Te veel: de veer gaat voorbij de streep.',
    fr: 'Trop : le ressort dépasse la ligne.',
    de: 'Zu viel: Die Feder geht über die Linie hinaus.'
  },
  springForceLow: {
    en: 'Too little: the spring does not reach the line.',
    nl: 'Te weinig: de veer haalt de streep niet.',
    fr: 'Trop peu : le ressort n’atteint pas la ligne.',
    de: 'Zu wenig: Die Feder erreicht die Linie nicht.'
  },
  springLaunch: {
    en: 'A spring with k = {k} N/m shoots away a cart of {m} kg. How far do you press the spring in for {v} m/s?',
    nl: 'Een veer met k = {k} N/m schiet een karretje van {m} kg weg. Hoe ver druk je de veer in voor {v} m/s?',
    fr: 'Un ressort de raideur k = {k} N/m lance un chariot de {m} kg. De combien le comprimez-vous pour atteindre {v} m/s ?',
    de: 'Eine Feder mit k = {k} N/m schießt einen Wagen von {m} kg ab. Wie weit drückst du die Feder für {v} m/s zusammen?'
  },
  springLaunchHint: {
    en: 'The elastic energy becomes kinetic energy: ½ × k × Δl² = ½ × m × v². The answer is asked in cm.',
    nl: 'De elastische energie wordt kinetische energie: ½ × k × Δl² = ½ × m × v². Het antwoord is in cm gevraagd.',
    fr: 'L’énergie élastique devient cinétique : ½ × k × Δl² = ½ × m × v². La réponse est en cm.',
    de: 'Die Spannenergie wird zu Bewegungsenergie: ½ × k × Δl² = ½ × m × v². Die Antwort ist in cm gefragt.'
  },
  springCatch: {
    en: 'A cart of {m} kg rolls down from {h} m and is caught by a spring with k = {k} N/m. How far is the spring pressed in? (g = {g} N/kg)',
    nl: 'Een karretje van {m} kg rolt van {h} m hoog naar beneden en wordt gestopt door een veer met k = {k} N/m. Hoe ver wordt de veer ingedrukt? (g = {g} N/kg)',
    fr: 'Un chariot de {m} kg descend de {h} m et est arrêté par un ressort de raideur k = {k} N/m. De combien le ressort est-il comprimé ? (g = {g} N/kg)',
    de: 'Ein Wagen von {m} kg rollt aus {h} m Höhe herunter und wird von einer Feder mit k = {k} N/m gestoppt. Wie weit wird sie zusammengedrückt? (g = {g} N/kg)'
  },
  springCatchHint: {
    en: 'All gravitational energy ends up in the spring: m × g × h = ½ × k × Δl². The answer is asked in cm.',
    nl: 'Alle gravitationele energie komt in de veer terecht: m × g × h = ½ × k × Δl². Het antwoord is in cm gevraagd.',
    fr: 'Toute l’énergie potentielle passe dans le ressort : m × g × h = ½ × k × Δl². La réponse est en cm.',
    de: 'Die ganze Lageenergie landet in der Feder: m × g × h = ½ × k × Δl². Die Antwort ist in cm gefragt.'
  },
  springFall: {
    en: 'A box of {m} kg falls from {h} m above a standing spring with k = {k} N/m. How far is the spring pressed in at most? (g = {g} N/kg)',
    nl: 'Een doos van {m} kg valt van {h} m boven een staande veer met k = {k} N/m. Hoe ver wordt de veer hoogstens ingedrukt? (g = {g} N/kg)',
    fr: 'Une caisse de {m} kg tombe de {h} m au-dessus d’un ressort vertical de raideur k = {k} N/m. De combien est-il comprimé au maximum ? (g = {g} N/kg)',
    de: 'Eine Kiste von {m} kg fällt aus {h} m Höhe auf eine stehende Feder mit k = {k} N/m. Wie weit wird die Feder höchstens zusammengedrückt? (g = {g} N/kg)'
  },
  springFallHint: {
    en: 'While the spring gets shorter, the box goes on falling. So the whole height is h + x: m × g × (h + x) = ½ × k × x².',
    nl: 'Terwijl de veer korter wordt, valt de doos verder. De hele hoogte is dus h + x: m × g × (h + x) = ½ × k × x².',
    fr: 'Pendant que le ressort se comprime, la caisse descend encore. La hauteur totale est donc h + x : m × g × (h + x) = ½ × k × x².',
    de: 'Während die Feder kürzer wird, fällt die Kiste weiter. Die ganze Höhe ist also h + x: m × g × (h + x) = ½ × k × x².'
  },
  bufferHigh: {
    en: 'The spring is pressed in less than that.',
    nl: 'De veer wordt minder ver ingedrukt.',
    fr: 'Le ressort se comprime moins.',
    de: 'Die Feder wird weniger zusammengedrückt.'
  },
  bufferLow: {
    en: 'The spring is pressed in further than that.',
    nl: 'De veer wordt verder ingedrukt.',
    fr: 'Le ressort se comprime davantage.',
    de: 'Die Feder wird weiter zusammengedrückt.'
  },

  // Work
  workPush: {
    en: 'You push a box {x} m along with a force of {f} N. How much work do you do?',
    nl: 'Je duwt een doos {x} m vooruit met een kracht van {f} N. Hoeveel arbeid lever je?',
    fr: 'Vous poussez une caisse sur {x} m avec une force de {f} N. Quel travail fournissez-vous ?',
    de: 'Du schiebst eine Kiste {x} m weit mit einer Kraft von {f} N. Wie viel Arbeit leistest du?'
  },
  workPushHint: {
    en: 'The force points the way the box goes, so W = F × Δx.',
    nl: 'De kracht wijst in de richting van de beweging, dus W = F × Δx.',
    fr: 'La force va dans le sens du mouvement, donc W = F × Δx.',
    de: 'Die Kraft zeigt in Bewegungsrichtung, also W = F × Δx.'
  },
  workForce: {
    en: 'Pushing a box {x} m along takes {W} J of work. With which force do you push?',
    nl: 'Een doos {x} m vooruit duwen kost {W} J arbeid. Met welke kracht duw je?',
    fr: 'Pousser une caisse sur {x} m demande un travail de {W} J. Avec quelle force poussez-vous ?',
    de: 'Eine Kiste {x} m weit zu schieben kostet {W} J Arbeit. Mit welcher Kraft schiebst du?'
  },
  workForceHint: { en: 'W = F × Δx, so F = W ÷ Δx.', nl: 'W = F × Δx, dus F = W ÷ Δx.', fr: 'W = F × Δx, donc F = W ÷ Δx.', de: 'W = F × Δx, also F = W ÷ Δx.' },
  workAngle: {
    en: 'You pull a box {x} m along with {f} N on a rope at {angle}° above the floor. How much work does the pull do?',
    nl: 'Je trekt een doos {x} m vooruit met {f} N aan een touw onder {angle}° met de vloer. Hoeveel arbeid levert de trekkracht?',
    fr: 'Vous tirez une caisse sur {x} m avec {f} N, par une corde à {angle}° du sol. Quel est le travail de la traction ?',
    de: 'Du ziehst eine Kiste {x} m weit mit {f} N an einem Seil unter {angle}° zum Boden. Wie viel Arbeit leistet die Zugkraft?'
  },
  workAngleHint: {
    en: 'Only the part of the force along the floor does work: W = F × Δx × cos α.',
    nl: 'Alleen het deel van de kracht volgens de vloer levert arbeid: W = F × Δx × cos α.',
    fr: 'Seule la partie de la force le long du sol travaille : W = F × Δx × cos α.',
    de: 'Nur der Teil der Kraft entlang des Bodens leistet Arbeit: W = F × Δx × cos α.'
  },
  workGraph: {
    en: 'The force on a box changes along the way. How much work does it do over the whole distance?',
    nl: 'De kracht op een doos verandert onderweg. Hoeveel arbeid levert ze over de hele afstand?',
    fr: 'La force sur une caisse change en chemin. Quel travail fournit-elle sur toute la distance ?',
    de: 'Die Kraft auf eine Kiste ändert sich unterwegs. Wie viel Arbeit leistet sie auf der ganzen Strecke?'
  },
  workGraphHint: {
    en: 'The work is the area under the F(x) graph. Cut it into three pieces: average height × width.',
    nl: 'De arbeid is de oppervlakte onder de F(x)-grafiek. Verdeel ze in drie stukken: gemiddelde hoogte × breedte.',
    fr: 'Le travail est l’aire sous la courbe F(x). Découpez-la en trois : hauteur moyenne × largeur.',
    de: 'Die Arbeit ist die Fläche unter der F(x)-Kurve. Teile sie in drei Stücke: mittlere Höhe × Breite.'
  },
  workHigh: {
    en: 'That is more than the meter shows.',
    nl: 'Dat is meer dan de meter aangeeft.',
    fr: 'C’est plus que ce qu’indique le compteur.',
    de: 'Das ist mehr, als der Zähler anzeigt.'
  },
  workLow: {
    en: 'That is less than the meter shows.',
    nl: 'Dat is minder dan de meter aangeeft.',
    fr: 'C’est moins que ce qu’indique le compteur.',
    de: 'Das ist weniger, als der Zähler anzeigt.'
  },
  workSled: {
    en: 'A sled of {m} kg stands still. You pull with {f} N at {angle}° over {x} m, with μ = {mu} on the floor. How fast does it go then? (g = {g} N/kg)',
    nl: 'Een slee van {m} kg staat stil. Je trekt met {f} N onder {angle}° over {x} m, met μ = {mu} op de vloer. Hoe snel gaat ze dan? (g = {g} N/kg)',
    fr: 'Une luge de {m} kg est à l’arrêt. Vous tirez avec {f} N à {angle}° sur {x} m, avec μ = {mu} au sol. Quelle est alors sa vitesse ? (g = {g} N/kg)',
    de: 'Ein Schlitten von {m} kg steht still. Du ziehst mit {f} N unter {angle}° über {x} m, mit μ = {mu} am Boden. Wie schnell ist er dann? (g = {g} N/kg)'
  },
  workSledHint: {
    en: 'Pulling up makes the normal force smaller: m × g − F × sin α. Pull minus friction, times the distance, becomes ½ × m × v².',
    nl: 'Schuin omhoog trekken maakt de normaalkracht kleiner: m × g − F × sin α. Trekkracht min wrijving, maal de afstand, wordt ½ × m × v².',
    fr: 'Tirer vers le haut réduit la force normale : m × g − F × sin α. La traction moins le frottement, fois la distance, devient ½ × m × v².',
    de: 'Schräg nach oben ziehen verkleinert die Normalkraft: m × g − F × sin α. Zugkraft minus Reibung, mal Strecke, wird ½ × m × v².'
  },

  // Energy bars
  barsPlain: {
    en: 'A cart of {m} kg starts at rest at A, {a} m high. Without friction it reaches B, {b} m high. Set the energy bars for B. (g = {g} N/kg)',
    nl: 'Een karretje van {m} kg vertrekt in rust in A, op {a} m hoogte. Zonder wrijving komt het in B, op {b} m. Stel de energiebalken voor B in. (g = {g} N/kg)',
    fr: 'Un chariot de {m} kg part de A au repos, à {a} m de haut. Sans frottement, il arrive en B, à {b} m. Réglez les barres d’énergie pour B. (g = {g} N/kg)',
    de: 'Ein Wagen von {m} kg startet in A aus der Ruhe, {a} m hoch. Ohne Reibung kommt er nach B, {b} m hoch. Stelle die Energiebalken für B ein. (g = {g} N/kg)'
  },
  barsPlainHint: {
    en: 'At A everything is E_p = m × g × h. At B part of it still is, and the rest became E_k.',
    nl: 'In A is alles E_p = m × g × h. In B is een deel dat nog altijd, en de rest werd E_k.',
    fr: 'En A, tout est E_p = m × g × h. En B, une partie l’est encore, et le reste est devenu E_k.',
    de: 'In A ist alles E_p = m × g × h. In B gilt das nur noch für einen Teil, der Rest wurde zu E_k.'
  },
  barsLoss: {
    en: 'A cart of {m} kg leaves A ({a} m high) at {u} m/s. On its way to B ({b} m high) {q}% of its energy becomes heat Q. Set the bars for B. (g = {g} N/kg)',
    nl: 'Een karretje van {m} kg vertrekt met {u} m/s in A ({a} m hoog). Tot in B ({b} m hoog) wordt {q}% van zijn energie warmte Q. Stel de balken voor B in. (g = {g} N/kg)',
    fr: 'Un chariot de {m} kg quitte A ({a} m de haut) à {u} m/s. Jusqu’en B ({b} m de haut), {q} % de son énergie devient chaleur Q. Réglez les barres pour B. (g = {g} N/kg)',
    de: 'Ein Wagen von {m} kg verlässt A ({a} m hoch) mit {u} m/s. Bis B ({b} m hoch) werden {q} % seiner Energie zu Wärme Q. Stelle die Balken für B ein. (g = {g} N/kg)'
  },
  barsLossHint: {
    en: 'First add up everything at A: m × g × h and ½ × m × v². Take Q and E_p off that. What is left is E_k.',
    nl: 'Tel eerst alles in A op: m × g × h en ½ × m × v². Trek daar Q en E_p van af. Wat overblijft is E_k.',
    fr: 'Additionnez d’abord tout en A : m × g × h et ½ × m × v². Retirez Q et E_p. Le reste est E_k.',
    de: 'Addiere zuerst alles in A: m × g × h und ½ × m × v². Ziehe Q und E_p ab. Der Rest ist E_k.'
  },
  barsSpring: {
    en: 'A cart of {m} kg leaves A ({a} m) at {u} m/s. A friction of {f} N works over {s} m. At B ({b} m) it has already pressed a spring of {k} N/m in by {x} cm. Set the bars. (g = {g} N/kg)',
    nl: 'Een karretje van {m} kg vertrekt met {u} m/s in A ({a} m). Over {s} m werkt een wrijving van {f} N. In B ({b} m) heeft het een veer van {k} N/m al {x} cm ingedrukt. Stel de balken in. (g = {g} N/kg)',
    fr: 'Un chariot de {m} kg quitte A ({a} m) à {u} m/s. Un frottement de {f} N agit sur {s} m. En B ({b} m), il a déjà comprimé de {x} cm un ressort de {k} N/m. Réglez les barres. (g = {g} N/kg)',
    de: 'Ein Wagen von {m} kg verlässt A ({a} m) mit {u} m/s. Auf {s} m wirkt eine Reibung von {f} N. In B ({b} m) hat er eine Feder mit {k} N/m schon um {x} cm zusammengedrückt. Stelle die Balken ein. (g = {g} N/kg)'
  },
  barsSpringHint: {
    en: 'E_v = ½ × k × Δl² with Δl in metres, and Q = F × s. Everything together must be as much as at A.',
    nl: 'E_v = ½ × k × Δl² met Δl in meter, en Q = F × s. Alles samen moet evenveel zijn als in A.',
    fr: 'E_v = ½ × k × Δl² avec Δl en mètres, et Q = F × s. Le tout doit égaler l’énergie en A.',
    de: 'E_v = ½ × k × Δl² mit Δl in Metern, und Q = F × s. Alles zusammen muss so viel sein wie in A.'
  },
  barsMotor: {
    en: 'A cart of {m} kg leaves A ({a} m) at {u} m/s. On the way a motor adds {W} J, and {f} N of friction works over {s} m. At B ({b} m) a spring of {k} N/m is pressed in by {x} cm. Set the bars. (g = {g} N/kg)',
    nl: 'Een karretje van {m} kg vertrekt met {u} m/s in A ({a} m). Onderweg geeft een motor er {W} J bij, en werkt {f} N wrijving over {s} m. In B ({b} m) is een veer van {k} N/m {x} cm ingedrukt. Stel de balken in. (g = {g} N/kg)',
    fr: 'Un chariot de {m} kg quitte A ({a} m) à {u} m/s. En route, un moteur ajoute {W} J, et un frottement de {f} N agit sur {s} m. En B ({b} m), un ressort de {k} N/m est comprimé de {x} cm. Réglez les barres. (g = {g} N/kg)',
    de: 'Ein Wagen von {m} kg verlässt A ({a} m) mit {u} m/s. Unterwegs gibt ein Motor {W} J dazu, und {f} N Reibung wirken auf {s} m. In B ({b} m) ist eine Feder mit {k} N/m um {x} cm zusammengedrückt. Stelle die Balken ein. (g = {g} N/kg)'
  },
  barsMotorHint: {
    en: 'The motor puts energy in, so add {W} J to what the cart has at A. Then share it out: E_p, E_v, Q, and the rest is E_k.',
    nl: 'De motor stopt er energie bij, dus tel {W} J op bij wat het karretje in A heeft. Verdeel dan: E_p, E_v, Q, en de rest is E_k.',
    fr: 'Le moteur ajoute de l’énergie : ajoutez {W} J à ce que le chariot a en A. Répartissez ensuite : E_p, E_v, Q, et le reste est E_k.',
    de: 'Der Motor gibt Energie dazu, also addiere {W} J zu dem, was der Wagen in A hat. Verteile dann: E_p, E_v, Q, und der Rest ist E_k.'
  },
  fromNothing: {
    en: 'Your bars hold more energy than there was at A.',
    nl: 'In jouw balken zit meer energie dan er in A was.',
    fr: 'Vos barres contiennent plus d’énergie qu’il n’y en avait en A.',
    de: 'In deinen Balken steckt mehr Energie, als in A da war.'
  },
  leftOver: {
    en: 'Some of the energy of A has disappeared.',
    nl: 'Er is energie van A verdwenen.',
    fr: 'Une partie de l’énergie de A a disparu.',
    de: 'Ein Teil der Energie von A ist verschwunden.'
  },
  wrongPlaces: {
    en: 'The total is right, but it is not shared out well.',
    nl: 'Het totaal klopt, maar het is niet goed verdeeld.',
    fr: 'Le total est juste, mais mal réparti.',
    de: 'Die Summe stimmt, aber sie ist nicht richtig verteilt.'
  }
};
