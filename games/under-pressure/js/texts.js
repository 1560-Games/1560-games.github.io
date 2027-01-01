/*
  Under pressure, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words of this game, in four languages. Words that all games share are in language.js, and those
  of the physics games for school in lab-texts.js. Names between braces are filled in by the game: keep them.
  F_A is shown as an F with a small A below it.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Under pressure', nl: 'Onder druk', fr: 'Sous pression', de: 'Unter Druck' },

  // The topics
  press: { en: 'Press', nl: 'Hydraulica', fr: 'Presse', de: 'Hydraulik' },
  column: { en: 'Liquids', nl: 'Vloeistoffen', fr: 'Liquides', de: 'Flüssigkeiten' },
  gas: { en: 'Gases', nl: 'Gassen', fr: 'Gaz', de: 'Gase' },
  cylinder: { en: 'Air cylinders', nl: 'Luchtcilinders', fr: 'Vérins', de: 'Luftzylinder' },
  float: { en: 'Floating', nl: 'Drijven', fr: 'Flotter', de: 'Schwimmen' },

  // Liquids and materials
  water: { en: 'water', nl: 'water', fr: 'eau', de: 'Wasser' },
  seaWater: { en: 'sea water', nl: 'zeewater', fr: 'eau de mer', de: 'Meerwasser' },
  oilLiquid: { en: 'oil', nl: 'olie', fr: 'huile', de: 'Öl' },
  petrol: { en: 'petrol', nl: 'benzine', fr: 'essence', de: 'Benzin' },
  glycerine: { en: 'glycerine', nl: 'glycerine', fr: 'glycérine', de: 'Glyzerin' },
  spruce: { en: 'spruce', nl: 'vurenhout', fr: 'épicéa', de: 'Fichte' },
  pine: { en: 'pine', nl: 'grenenhout', fr: 'pin', de: 'Kiefer' },
  oak: { en: 'oak', nl: 'eikenhout', fr: 'chêne', de: 'Eiche' },
  ice: { en: 'ice', nl: 'ijs', fr: 'glace', de: 'Eis' },

  ruleTest: {
    en: 'Work out the answer and tap Test it. The gauge, the press or the boat then shows what really happens.',
    nl: 'Bereken het antwoord en tik op Test het. De manometer, de pers of de boot toont dan wat er echt gebeurt.',
    fr: 'Calculez la réponse et touchez Tester. Le manomètre, la presse ou le bateau montre alors ce qui se passe vraiment.',
    de: 'Berechne die Antwort und tippe auf Testen. Das Manometer, die Presse oder das Boot zeigt dann, was wirklich passiert.'
  },

  // The press
  pressFloor: {
    en: 'A machine of {m} kg stands on feet of {A} cm² in total. How much pressure is there on the floor? (g = {g} N/kg)',
    nl: 'Een machine van {m} kg staat op voeten van samen {A} cm². Hoe groot is de druk op de vloer? (g = {g} N/kg)',
    fr: 'Une machine de {m} kg repose sur des pieds de {A} cm² au total. Quelle est la pression sur le sol ? (g = {g} N/kg)',
    de: 'Eine Maschine von {m} kg steht auf Füßen von zusammen {A} cm². Wie groß ist der Druck auf den Boden? (g = {g} N/kg)'
  },
  pressFloorHint: {
    en: 'p = F ÷ A, with A in m². There are 10 000 cm² in 1 m², and 1 kPa is 1000 Pa.',
    nl: 'p = F ÷ A, met A in m². In 1 m² gaan 10 000 cm², en 1 kPa is 1000 Pa.',
    fr: 'p = F ÷ A, avec A en m². 1 m² vaut 10 000 cm², et 1 kPa vaut 1000 Pa.',
    de: 'p = F ÷ A, mit A in m². 1 m² sind 10 000 cm², und 1 kPa sind 1000 Pa.'
  },
  pressForce: {
    en: 'You push with {f} N on a piston of {a} cm². How hard does the piston of {b} cm² push?',
    nl: 'Je duwt met {f} N op een zuiger van {a} cm². Hoe hard duwt de zuiger van {b} cm²?',
    fr: 'Vous poussez avec {f} N sur un piston de {a} cm². Avec quelle force pousse le piston de {b} cm² ?',
    de: 'Du drückst mit {f} N auf einen Kolben von {a} cm². Wie stark drückt der Kolben von {b} cm²?'
  },
  pressForceHint: {
    en: 'The pressure is the same on both sides. How many times larger is the second piston?',
    nl: 'De druk is aan beide kanten gelijk. Hoeveel keer groter is de tweede zuiger?',
    fr: 'La pression est la même des deux côtés. Combien de fois le second piston est-il plus grand ?',
    de: 'Der Druck ist auf beiden Seiten gleich. Wievielmal größer ist der zweite Kolben?'
  },
  pressDiameter: {
    en: 'The pistons of a press are {d} mm and {D} mm wide. You push with {f} N on the small one. How hard does the big one push?',
    nl: 'De zuigers van een pers hebben een diameter van {d} mm en {D} mm. Je duwt met {f} N op de kleine. Hoe hard duwt de grote?',
    fr: 'Les pistons d’une presse ont un diamètre de {d} mm et {D} mm. Vous poussez avec {f} N sur le petit. Avec quelle force pousse le grand ?',
    de: 'Die Kolben einer Presse haben {d} mm und {D} mm Durchmesser. Du drückst mit {f} N auf den kleinen. Wie stark drückt der große?'
  },
  pressDiameterHint: {
    en: 'The area grows with the square of the diameter: twice as wide is four times the area.',
    nl: 'De oppervlakte groeit met het kwadraat van de diameter: dubbel zo breed is vier keer de oppervlakte.',
    fr: 'L’aire croît avec le carré du diamètre : deux fois plus large, quatre fois plus d’aire.',
    de: 'Die Fläche wächst mit dem Quadrat des Durchmessers: doppelt so breit ist viermal die Fläche.'
  },
  pressStroke: {
    en: 'A press (diameters {d} mm and {D} mm) lifts {m} kg. How hard must you push on the small piston (F_1)? You push it down {s} cm. How far does the load rise (h)? (g = {g} N/kg)',
    nl: 'Een pers (diameters {d} mm en {D} mm) tilt {m} kg op. Hoe hard moet je op de kleine zuiger duwen (F_1)? Je duwt hem {s} cm in. Hoeveel stijgt de last (h)? (g = {g} N/kg)',
    fr: 'Une presse (diamètres {d} mm et {D} mm) lève {m} kg. Avec quelle force pousser le petit piston (F_1) ? Vous l’enfoncez de {s} cm. De combien monte la charge (h) ? (g = {g} N/kg)',
    de: 'Eine Presse (Durchmesser {d} mm und {D} mm) hebt {m} kg. Wie stark musst du auf den kleinen Kolben drücken (F_1)? Du drückst ihn {s} cm hinein. Wie weit steigt die Last (h)? (g = {g} N/kg)'
  },
  pressStrokeHint: {
    en: 'The force gets smaller by (d ÷ D)². What you win in force you lose in distance, so the height gets smaller just as much.',
    nl: 'De kracht wordt (d ÷ D)² keer zo groot. Wat je wint aan kracht, verlies je aan weg, dus de hoogte wordt evenveel kleiner.',
    fr: 'La force est multipliée par (d ÷ D)². Ce qu’on gagne en force, on le perd en chemin : la hauteur diminue autant.',
    de: 'Die Kraft wird mit (d ÷ D)² kleiner. Was du an Kraft gewinnst, verlierst du an Weg, also wird die Höhe genauso viel kleiner.'
  },
  pressJack: {
    en: 'A jack (pistons {d} mm and {D} mm, efficiency {y}%) lifts {m} kg. The handle is {b} mm long, the small piston sits {a} mm from the pivot. How hard do you push on the handle? (g = {g} N/kg)',
    nl: 'Een krik (zuigers {d} mm en {D} mm, rendement {y}%) tilt {m} kg op. De hefboom is {b} mm lang, de kleine zuiger zit op {a} mm van het draaipunt. Hoe hard duw je op de hefboom? (g = {g} N/kg)',
    fr: 'Un cric (pistons de {d} mm et {D} mm, rendement {y} %) lève {m} kg. Le levier mesure {b} mm, le petit piston est à {a} mm du pivot. Avec quelle force poussez-vous sur le levier ? (g = {g} N/kg)',
    de: 'Ein Wagenheber (Kolben {d} mm und {D} mm, Wirkungsgrad {y} %) hebt {m} kg. Der Hebel ist {b} mm lang, der kleine Kolben sitzt {a} mm vom Drehpunkt. Wie stark drückst du auf den Hebel? (g = {g} N/kg)'
  },
  pressJackHint: {
    en: 'First the force on the small piston. Then the lever: F × b = F_1 × a. Divide by the efficiency at the end.',
    nl: 'Eerst de kracht op de kleine zuiger. Dan de hefboom: F × b = F_1 × a. Deel op het einde door het rendement.',
    fr: 'D’abord la force sur le petit piston. Puis le levier : F × b = F_1 × a. Divisez à la fin par le rendement.',
    de: 'Zuerst die Kraft auf den kleinen Kolben. Dann der Hebel: F × b = F_1 × a. Teile am Ende durch den Wirkungsgrad.'
  },
  pressHigh: { en: 'The gauge shows less.', nl: 'De manometer geeft minder aan.', fr: 'Le manomètre indique moins.', de: 'Das Manometer zeigt weniger an.' },
  pressLow: { en: 'The gauge shows more.', nl: 'De manometer geeft meer aan.', fr: 'Le manomètre indique plus.', de: 'Das Manometer zeigt mehr an.' },
  pressForceHigh: { en: 'That is too much force.', nl: 'Dat is te veel kracht.', fr: 'C’est trop de force.', de: 'Das ist zu viel Kraft.' },
  pressForceLow: { en: 'That is too little force.', nl: 'Dat is te weinig kracht.', fr: 'C’est trop peu de force.', de: 'Das ist zu wenig Kraft.' },

  // Liquids
  columnPressure: {
    en: 'A sensor hangs {h} m deep (liquid: {l}, {r} kg/m³). How much pressure does the liquid give there? (g = {g} N/kg)',
    nl: 'Een sensor hangt {h} m diep (vloeistof: {l}, {r} kg/m³). Hoeveel druk geeft de vloeistof daar? (g = {g} N/kg)',
    fr: 'Un capteur est à {h} m de profondeur (liquide : {l}, {r} kg/m³). Quelle pression le liquide y exerce-t-il ? (g = {g} N/kg)',
    de: 'Ein Sensor hängt {h} m tief (Flüssigkeit: {l}, {r} kg/m³). Welchen Druck erzeugt die Flüssigkeit dort? (g = {g} N/kg)'
  },
  columnPressureHint: {
    en: 'p = ρ × g × h gives pascal. Divide by 1000 for kPa.',
    nl: 'p = ρ × g × h geeft pascal. Deel door 1000 voor kPa.',
    fr: 'p = ρ × g × h donne des pascals. Divisez par 1000 pour des kPa.',
    de: 'p = ρ × g × h gibt Pascal. Teile durch 1000 für kPa.'
  },
  columnDepth: {
    en: 'A sensor in a tank measures {p} kPa of liquid pressure (liquid: {l}, {r} kg/m³). How deep does it hang? (g = {g} N/kg)',
    nl: 'Een sensor in een tank meet {p} kPa vloeistofdruk (vloeistof: {l}, {r} kg/m³). Hoe diep hangt hij? (g = {g} N/kg)',
    fr: 'Un capteur dans une cuve mesure {p} kPa de pression du liquide ({l}, {r} kg/m³). À quelle profondeur est-il ? (g = {g} N/kg)',
    de: 'Ein Sensor in einem Tank misst {p} kPa Flüssigkeitsdruck (Flüssigkeit: {l}, {r} kg/m³). Wie tief hängt er? (g = {g} N/kg)'
  },
  columnDepthHint: { en: 'h = p ÷ (ρ × g), with p in pascal.', nl: 'h = p ÷ (ρ × g), met p in pascal.', fr: 'h = p ÷ (ρ × g), avec p en pascals.', de: 'h = p ÷ (ρ × g), mit p in Pascal.' },
  columnTotal: {
    en: 'A sensor hangs {h} m deep (liquid: {l}, {r} kg/m³). The air above presses with {o} hPa. What is the total pressure on the sensor? (g = {g} N/kg)',
    nl: 'Een sensor hangt {h} m diep (vloeistof: {l}, {r} kg/m³). De lucht erboven drukt met {o} hPa. Hoe groot is de totale druk op de sensor? (g = {g} N/kg)',
    fr: 'Un capteur est à {h} m de profondeur (liquide : {l}, {r} kg/m³). L’air au-dessus appuie avec {o} hPa. Quelle est la pression totale sur le capteur ? (g = {g} N/kg)',
    de: 'Ein Sensor hängt {h} m tief (Flüssigkeit: {l}, {r} kg/m³). Die Luft darüber drückt mit {o} hPa. Wie groß ist der Gesamtdruck auf den Sensor? (g = {g} N/kg)'
  },
  columnTotalHint: {
    en: 'Add the pressure of the air: 10 hPa is 1 kPa.',
    nl: 'Tel de luchtdruk erbij: 10 hPa is 1 kPa.',
    fr: 'Ajoutez la pression de l’air : 10 hPa valent 1 kPa.',
    de: 'Zähle den Luftdruck dazu: 10 hPa sind 1 kPa.'
  },
  columnTube: {
    en: 'In a U-shaped tube with water stands a layer of another liquid, {h} cm high ({k}, {n} kg/m³). How high does the water stand on the other side, above the line?',
    nl: 'In een U-buis met water staat een laag van een andere vloeistof, {h} cm hoog ({k}, {n} kg/m³). Hoe hoog staat het water aan de andere kant boven de lijn?',
    fr: 'Dans un tube en U avec de l’eau se trouve une couche d’un autre liquide, haute de {h} cm ({k}, {n} kg/m³). À quelle hauteur est l’eau de l’autre côté, au-dessus de la ligne ?',
    de: 'In einem U-Rohr mit Wasser steht eine Schicht einer anderen Flüssigkeit, {h} cm hoch ({k}, {n} kg/m³). Wie hoch steht das Wasser auf der anderen Seite über der Linie?'
  },
  columnTubeHint: {
    en: 'At the line both sides press equally hard: ρ₁ × h₁ = ρ₂ × h₂. Water is 1000 kg/m³.',
    nl: 'Op de lijn drukken beide kanten even hard: ρ₁ × h₁ = ρ₂ × h₂. Water is 1000 kg/m³.',
    fr: 'À la ligne, les deux côtés appuient autant : ρ₁ × h₁ = ρ₂ × h₂. L’eau : 1000 kg/m³.',
    de: 'An der Linie drücken beide Seiten gleich stark: ρ₁ × h₁ = ρ₂ × h₂. Wasser hat 1000 kg/m³.'
  },
  columnGate: {
    en: 'Water stands {h} m high against a lock gate that is {b} m wide. How hard does the water push on the whole gate? (g = {g} N/kg)',
    nl: 'Tegen een sluisdeur van {b} m breed staat het water {h} m hoog. Hoe hard duwt het water op de hele deur? (g = {g} N/kg)',
    fr: 'L’eau monte à {h} m contre une porte d’écluse large de {b} m. Avec quelle force l’eau pousse-t-elle sur toute la porte ? (g = {g} N/kg)',
    de: 'Das Wasser steht {h} m hoch an einem {b} m breiten Schleusentor. Wie stark drückt das Wasser auf das ganze Tor? (g = {g} N/kg)'
  },
  columnGateHint: {
    en: 'The pressure grows evenly from 0 at the top to ρ × g × h at the bottom. So calculate with the average.',
    nl: 'De druk groeit gelijkmatig van 0 bovenaan tot ρ × g × h onderaan. Reken dus met het gemiddelde.',
    fr: 'La pression croît régulièrement de 0 en haut à ρ × g × h en bas. Calculez donc avec la moyenne.',
    de: 'Der Druck wächst gleichmäßig von 0 oben bis ρ × g × h unten. Rechne also mit dem Mittelwert.'
  },
  gaugeHigh: { en: 'The gauge shows less than that.', nl: 'De manometer geeft minder aan dan dat.', fr: 'Le manomètre indique moins que cela.', de: 'Das Manometer zeigt weniger als das.' },
  gaugeLow: { en: 'The gauge shows more than that.', nl: 'De manometer geeft meer aan dan dat.', fr: 'Le manomètre indique plus que cela.', de: 'Das Manometer zeigt mehr als das.' },
  depthHigh: {
    en: 'Too deep: there the pressure is higher.',
    nl: 'Te diep: daar is de druk groter.',
    fr: 'Trop profond : la pression y est plus forte.',
    de: 'Zu tief: Dort ist der Druck größer.'
  },
  depthLow: {
    en: 'Not deep enough: there the pressure is lower.',
    nl: 'Niet diep genoeg: daar is de druk kleiner.',
    fr: 'Pas assez profond : la pression y est plus faible.',
    de: 'Nicht tief genug: Dort ist der Druck kleiner.'
  },
  tubeHigh: { en: 'The water stands lower.', nl: 'Het water staat lager.', fr: 'L’eau est plus bas.', de: 'Das Wasser steht niedriger.' },
  tubeLow: { en: 'The water stands higher.', nl: 'Het water staat hoger.', fr: 'L’eau est plus haut.', de: 'Das Wasser steht höher.' },
  gateHigh: { en: 'The water pushes less hard than that.', nl: 'Het water duwt minder hard dan dat.', fr: 'L’eau pousse moins fort que cela.', de: 'Das Wasser drückt weniger stark.' },
  gateLow: { en: 'The water pushes harder than that.', nl: 'Het water duwt harder dan dat.', fr: 'L’eau pousse plus fort que cela.', de: 'Das Wasser drückt stärker.' },

  // Gases
  gasPressure: {
    en: '{V} litres of air at {p} bar is pushed into {W} litres. What does the pressure become? The temperature stays the same. (Real pressure, not overpressure.)',
    nl: '{V} liter lucht van {p} bar gaat naar {W} liter. Hoe groot wordt de druk? De temperatuur blijft gelijk. (Absolute druk, geen overdruk.)',
    fr: '{V} litres d’air à {p} bar passent à {W} litres. Quelle est la nouvelle pression ? La température reste la même. (Pression absolue.)',
    de: '{V} Liter Luft mit {p} bar kommen auf {W} Liter. Wie groß wird der Druck? Die Temperatur bleibt gleich. (Absoluter Druck, kein Überdruck.)'
  },
  gasPressureHint: {
    en: 'Pressure times volume stays the same: p₁ × V₁ = p₂ × V₂.',
    nl: 'Druk maal volume blijft gelijk: p₁ × V₁ = p₂ × V₂.',
    fr: 'La pression fois le volume reste constante : p₁ × V₁ = p₂ × V₂.',
    de: 'Druck mal Volumen bleibt gleich: p₁ × V₁ = p₂ × V₂.'
  },
  gasVolume: {
    en: '{V} litres of air at {p} bar changes to {q} bar. What does the volume become? The temperature stays the same. (Real pressure, not overpressure.)',
    nl: '{V} liter lucht van {p} bar gaat naar {q} bar. Hoe groot wordt het volume? De temperatuur blijft gelijk. (Absolute druk, geen overdruk.)',
    fr: '{V} litres d’air passent de {p} bar à {q} bar. Quel est le nouveau volume ? La température reste la même. (Pression absolue.)',
    de: '{V} Liter Luft gehen von {p} bar auf {q} bar. Wie groß wird das Volumen? Die Temperatur bleibt gleich. (Absoluter Druck, kein Überdruck.)'
  },
  gasVolumeHint: {
    en: 'Pressure times volume stays the same: p₁ × V₁ = p₂ × V₂.',
    nl: 'Druk maal volume blijft gelijk: p₁ × V₁ = p₂ × V₂.',
    fr: 'La pression fois le volume reste constante : p₁ × V₁ = p₂ × V₂.',
    de: 'Druck mal Volumen bleibt gleich: p₁ × V₁ = p₂ × V₂.'
  },
  gasGauge: {
    en: 'The gauge shows {p} bar of overpressure at {V} litres. You press the air into {W} litres. What does the gauge show then? (The air outside is 1 bar.)',
    nl: 'De manometer toont {p} bar overdruk bij {V} liter. Je drukt de lucht samen tot {W} liter. Wat toont de manometer dan? (De buitenlucht is 1 bar.)',
    fr: 'Le manomètre indique {p} bar de surpression pour {V} litres. Vous comprimez l’air à {W} litres. Qu’indique-t-il alors ? (L’air extérieur est à 1 bar.)',
    de: 'Das Manometer zeigt {p} bar Überdruck bei {V} Litern. Du drückst die Luft auf {W} Liter zusammen. Was zeigt es dann? (Die Außenluft hat 1 bar.)'
  },
  gasGaugeHint: {
    en: 'The gas law needs the real pressure: add the 1 bar of the outside air first, and take it off again at the end.',
    nl: 'De gaswet werkt met absolute druk: tel eerst de 1 bar van de buitenlucht erbij, en trek die op het einde weer af.',
    fr: 'La loi des gaz veut la pression absolue : ajoutez d’abord 1 bar pour l’air extérieur, et retirez-le à la fin.',
    de: 'Das Gasgesetz braucht den absoluten Druck: Zähle zuerst das 1 bar der Außenluft dazu und zieh es am Ende wieder ab.'
  },
  gasDiver: {
    en: 'A diver lets go of a balloon with {V} litres of air, {h} m deep in fresh water. How big is it at the surface? (air 101.3 kPa, g = {g} N/kg)',
    nl: 'Een duiker laat op {h} m diep in zoet water een ballon met {V} liter lucht los. Hoe groot is die aan de oppervlakte? (lucht 101,3 kPa, g = {g} N/kg)',
    fr: 'À {h} m sous l’eau douce, un plongeur lâche un ballon de {V} litres d’air. Quel est son volume à la surface ? (air 101,3 kPa, g = {g} N/kg)',
    de: 'Ein Taucher lässt {h} m tief im Süßwasser einen Ballon mit {V} Litern Luft los. Wie groß ist er an der Oberfläche? (Luft 101,3 kPa, g = {g} N/kg)'
  },
  gasDiverHint: {
    en: 'Deep down the pressure is that of the air plus ρ × g × h. At the surface only the air is left.',
    nl: 'Onderaan is de druk die van de lucht plus ρ × g × h. Aan de oppervlakte blijft alleen de luchtdruk over.',
    fr: 'En bas, la pression est celle de l’air plus ρ × g × h. À la surface, il ne reste que l’air.',
    de: 'Unten herrscht der Luftdruck plus ρ × g × h. An der Oberfläche bleibt nur der Luftdruck.'
  },
  gasPump: {
    en: 'A tyre of {T} litres goes from {p} to {q} bar overpressure. Every stroke of the pump brings {v} litres of outside air (1 bar). How many strokes do you need?',
    nl: 'Een band van {T} liter gaat van {p} naar {q} bar overdruk. Elke pompslag brengt {v} liter buitenlucht (1 bar) binnen. Hoeveel slagen heb je nodig?',
    fr: 'Un pneu de {T} litres passe de {p} à {q} bar de surpression. Chaque coup de pompe apporte {v} litre d’air extérieur (1 bar). Combien de coups faut-il ?',
    de: 'Ein Reifen mit {T} Litern geht von {p} auf {q} bar Überdruck. Jeder Pumpenhub bringt {v} Liter Außenluft (1 bar). Wie viele Hübe brauchst du?'
  },
  gasPumpHint: {
    en: 'For every bar extra, the tyre needs its own volume once more in outside air.',
    nl: 'Voor elke bar extra heeft de band nog eens zijn eigen volume aan buitenlucht nodig.',
    fr: 'Pour chaque bar en plus, il faut encore une fois le volume du pneu en air extérieur.',
    de: 'Für jedes bar mehr braucht der Reifen noch einmal sein eigenes Volumen an Außenluft.'
  },
  gasHeat: {
    en: '{V} litres of gas at {p} bar and {s} °C goes to {W} litres and {t} °C. What does the pressure become? (Real pressure, not overpressure.)',
    nl: '{V} liter gas van {p} bar en {s} °C gaat naar {W} liter en {t} °C. Hoe groot wordt de druk? (Absolute druk, geen overdruk.)',
    fr: '{V} litres de gaz à {p} bar et {s} °C passent à {W} litres et {t} °C. Quelle est la nouvelle pression ? (Pression absolue.)',
    de: '{V} Liter Gas mit {p} bar und {s} °C kommen auf {W} Liter und {t} °C. Wie groß wird der Druck? (Absoluter Druck, kein Überdruck.)'
  },
  gasHeatHint: {
    en: 'Calculate in kelvin: add 273 to the degrees Celsius. p × V ÷ T stays the same.',
    nl: 'Reken in kelvin: tel 273 bij de graden Celsius. p × V ÷ T blijft gelijk.',
    fr: 'Calculez en kelvins : ajoutez 273 aux degrés Celsius. p × V ÷ T reste constant.',
    de: 'Rechne in Kelvin: Zähle 273 zu den Grad Celsius. p × V ÷ T bleibt gleich.'
  },
  gasPressureHigh: { en: 'The gauge stays lower.', nl: 'De manometer blijft lager.', fr: 'Le manomètre reste plus bas.', de: 'Das Manometer bleibt niedriger.' },
  gasPressureLow: { en: 'The gauge goes higher.', nl: 'De manometer gaat hoger.', fr: 'Le manomètre monte plus haut.', de: 'Das Manometer geht höher.' },
  gasVolumeHigh: { en: 'The gas takes up less room.', nl: 'Het gas neemt minder plaats in.', fr: 'Le gaz prend moins de place.', de: 'Das Gas braucht weniger Platz.' },
  gasVolumeLow: { en: 'The gas takes up more room.', nl: 'Het gas neemt meer plaats in.', fr: 'Le gaz prend plus de place.', de: 'Das Gas braucht mehr Platz.' },
  strokesHigh: { en: 'Too many: the tyre gets too hard.', nl: 'Te veel: de band wordt te hard.', fr: 'Trop : le pneu devient trop dur.', de: 'Zu viele: Der Reifen wird zu hart.' },
  strokesLow: { en: 'Too few: the tyre stays too soft.', nl: 'Te weinig: de band blijft te zacht.', fr: 'Trop peu : le pneu reste trop mou.', de: 'Zu wenige: Der Reifen bleibt zu weich.' },

  // Air cylinders
  cylinderArea: {
    en: 'Compressed air of {p} bar pushes on a piston of {A} cm². How hard does it push?',
    nl: 'Perslucht van {p} bar duwt op een zuiger van {A} cm². Hoe groot is de kracht?',
    fr: 'De l’air comprimé à {p} bar pousse sur un piston de {A} cm². Quelle est la force ?',
    de: 'Druckluft mit {p} bar drückt auf einen Kolben von {A} cm². Wie groß ist die Kraft?'
  },
  cylinderAreaHint: {
    en: 'F = p × A. Handy: 1 bar gives 10 N on every cm².',
    nl: 'F = p × A. Handig: 1 bar geeft 10 N op elke cm².',
    fr: 'F = p × A. Pratique : 1 bar donne 10 N sur chaque cm².',
    de: 'F = p × A. Praktisch: 1 bar gibt 10 N auf jeden cm².'
  },
  cylinderBore: {
    en: 'An air cylinder with a diameter of {d} mm works at {p} bar. How hard does it push?',
    nl: 'Een luchtcilinder met een diameter van {d} mm werkt op {p} bar. Hoe hard duwt hij?',
    fr: 'Un vérin de {d} mm de diamètre fonctionne à {p} bar. Avec quelle force pousse-t-il ?',
    de: 'Ein Luftzylinder mit {d} mm Durchmesser arbeitet mit {p} bar. Wie stark drückt er?'
  },
  cylinderBoreHint: {
    en: 'A = π × d² ÷ 4. With 1 bar = 0.1 N/mm² you can calculate in mm.',
    nl: 'A = π × d² ÷ 4. Met 1 bar = 0,1 N/mm² kun je in mm rekenen.',
    fr: 'A = π × d² ÷ 4. Avec 1 bar = 0,1 N/mm², vous pouvez calculer en mm.',
    de: 'A = π × d² ÷ 4. Mit 1 bar = 0,1 N/mm² kannst du in mm rechnen.'
  },
  cylinderChoose: {
    en: 'A cylinder must push with {f} N at {p} bar. Its efficiency is {y}%. Which is the smallest diameter that is enough?',
    nl: 'Een cilinder moet {f} N duwen bij {p} bar. Zijn rendement is {y}%. Welke diameter is de kleinste die volstaat?',
    fr: 'Un vérin doit pousser {f} N à {p} bar. Son rendement est de {y} %. Quel est le plus petit diamètre suffisant ?',
    de: 'Ein Zylinder soll bei {p} bar mit {f} N drücken. Sein Wirkungsgrad ist {y} %. Welcher kleinste Durchmesser reicht?'
  },
  cylinderChooseHint: {
    en: 'First the area: F ÷ (η × p), with 1 bar = 0.1 N/mm². Then d = √(4 × A ÷ π), and take the next size up.',
    nl: 'Eerst de oppervlakte: F ÷ (η × p), met 1 bar = 0,1 N/mm². Dan d = √(4 × A ÷ π), en neem de eerstvolgende grotere maat.',
    fr: 'D’abord l’aire : F ÷ (η × p), avec 1 bar = 0,1 N/mm². Puis d = √(4 × A ÷ π), et prenez la taille juste au-dessus.',
    de: 'Zuerst die Fläche: F ÷ (η × p), mit 1 bar = 0,1 N/mm². Dann d = √(4 × A ÷ π), und nimm die nächstgrößere Größe.'
  },
  cylinderBoth: {
    en: 'A cylinder ({D} mm) has a piston rod of {d} mm, {p} bar and an efficiency of {y}%. How hard does it push going out (F_1), and pull going in (F_2)?',
    nl: 'Een cilinder ({D} mm) heeft een zuigerstang van {d} mm, {p} bar en een rendement van {y}%. Hoe hard duwt hij bij het uitgaan (F_1), en trekt hij bij het ingaan (F_2)?',
    fr: 'Un vérin ({D} mm) a une tige de {d} mm, {p} bar et un rendement de {y} %. Avec quelle force pousse-t-il en sortant (F_1) et tire-t-il en rentrant (F_2) ?',
    de: 'Ein Zylinder ({D} mm) hat eine Kolbenstange von {d} mm, {p} bar und einen Wirkungsgrad von {y} %. Wie stark drückt er beim Ausfahren (F_1) und zieht er beim Einfahren (F_2)?'
  },
  cylinderBothHint: {
    en: 'On the way in, the air can’t push where the rod sits: A = π × (D² − d²) ÷ 4.',
    nl: 'Bij het ingaan kan de lucht niet duwen waar de stang zit: A = π × (D² − d²) ÷ 4.',
    fr: 'En rentrant, l’air ne pousse pas là où se trouve la tige : A = π × (D² − d²) ÷ 4.',
    de: 'Beim Einfahren kann die Luft dort nicht drücken, wo die Stange sitzt: A = π × (D² − d²) ÷ 4.'
  },
  boreHigh: {
    en: 'It works, but a smaller cylinder is enough.',
    nl: 'Het lukt, maar een kleinere cilinder volstaat.',
    fr: 'Ça marche, mais un vérin plus petit suffit.',
    de: 'Es klappt, aber ein kleinerer Zylinder reicht.'
  },
  boreLow: {
    en: 'Too weak: the cylinder doesn’t move the load.',
    nl: 'Te zwak: de cilinder krijgt de last niet weg.',
    fr: 'Trop faible : le vérin ne déplace pas la charge.',
    de: 'Zu schwach: Der Zylinder bewegt die Last nicht.'
  },

  // Floating
  floatPush: {
    en: 'A ball with a volume of {V} litres is held under (liquid: {l}, {r} kg/m³). How hard does the liquid push it up? (g = {g} N/kg)',
    nl: 'Een bal met een volume van {V} liter hangt helemaal onder (vloeistof: {l}, {r} kg/m³). Hoe hard duwt de vloeistof hem omhoog? (g = {g} N/kg)',
    fr: 'Une boule de {V} litres est entièrement plongée (liquide : {l}, {r} kg/m³). Avec quelle force le liquide la pousse-t-il vers le haut ? (g = {g} N/kg)',
    de: 'Eine Kugel mit {V} Litern Volumen ist ganz untergetaucht (Flüssigkeit: {l}, {r} kg/m³). Wie stark drückt die Flüssigkeit sie nach oben? (g = {g} N/kg)'
  },
  floatPushHint: {
    en: 'The push is the weight of the liquid that had to make room. 1000 litres is 1 m³.',
    nl: 'De opwaartse kracht is het gewicht van de vloeistof die plaats moest maken. 1000 liter is 1 m³.',
    fr: 'La poussée est le poids du liquide déplacé. 1000 litres font 1 m³.',
    de: 'Der Auftrieb ist das Gewicht der verdrängten Flüssigkeit. 1000 Liter sind 1 m³.'
  },
  floatCrane: {
    en: 'A crane lifts a block of {m} kg and {V} litres off the bottom of a lake. How hard does the cable pull while the block is still under water? (g = {g} N/kg)',
    nl: 'Een kraan tilt een blok van {m} kg en {V} liter van de bodem van een meer. Hoe hard trekt de kabel zolang het blok onder water is? (g = {g} N/kg)',
    fr: 'Une grue soulève du fond d’un lac un bloc de {m} kg et {V} litres. Avec quelle force le câble tire-t-il tant que le bloc est sous l’eau ? (g = {g} N/kg)',
    de: 'Ein Kran hebt einen Block von {m} kg und {V} Litern vom Grund eines Sees. Wie stark zieht das Seil, solange der Block unter Wasser ist? (g = {g} N/kg)'
  },
  floatCraneHint: {
    en: 'The water helps: take the push of the water off the weight. A litre of water is 1 kg.',
    nl: 'Het water helpt: trek de opwaartse kracht van het gewicht af. Eén liter water is 1 kg.',
    fr: 'L’eau aide : retirez la poussée de l’eau du poids. Un litre d’eau pèse 1 kg.',
    de: 'Das Wasser hilft: Zieh den Auftrieb vom Gewicht ab. Ein Liter Wasser wiegt 1 kg.'
  },
  floatDepth: {
    en: 'A block ({w}, {s} kg/m³) is {h} cm high and floats flat (liquid: {l}, {r} kg/m³). How deep does it lie?',
    nl: 'Een blok ({w}, {s} kg/m³) is {h} cm hoog en drijft plat (vloeistof: {l}, {r} kg/m³). Hoe diep ligt het?',
    fr: 'Un bloc ({w}, {s} kg/m³) haut de {h} cm flotte à plat (liquide : {l}, {r} kg/m³). De combien s’enfonce-t-il ?',
    de: 'Ein Block ({w}, {s} kg/m³) ist {h} cm hoch und schwimmt flach (Flüssigkeit: {l}, {r} kg/m³). Wie tief liegt er?'
  },
  floatDepthHint: {
    en: 'It sinks until the water that made room weighs as much as the block. So the part under water is ρ block ÷ ρ liquid.',
    nl: 'Het zakt tot het weggeduwde water evenveel weegt als het blok. Het deel onder water is dus ρ blok ÷ ρ vloeistof.',
    fr: 'Il s’enfonce jusqu’à ce que l’eau déplacée pèse autant que lui. La part immergée est donc ρ bloc ÷ ρ liquide.',
    de: 'Er sinkt, bis das verdrängte Wasser so viel wiegt wie er. Der Teil unter Wasser ist also ρ Block ÷ ρ Flüssigkeit.'
  },
  floatLoad: {
    en: 'A pontoon of {L} m by {b} m weighs {m} t. In sea water ({r} kg/m³) it may lie at most {t} m deep. How many tonnes can it carry?',
    nl: 'Een ponton van {L} m op {b} m weegt {m} t. In zeewater ({r} kg/m³) mag het hoogstens {t} m diep liggen. Hoeveel ton kan het dragen?',
    fr: 'Un ponton de {L} m sur {b} m pèse {m} t. Dans l’eau de mer ({r} kg/m³), il peut s’enfoncer de {t} m au plus. Combien de tonnes peut-il porter ?',
    de: 'Ein Ponton von {L} m mal {b} m wiegt {m} t. Im Meerwasser ({r} kg/m³) darf er höchstens {t} m tief liegen. Wie viele Tonnen kann er tragen?'
  },
  floatLoadHint: {
    en: 'How much water makes room at {t} m deep? Its mass is that of the pontoon and the load together.',
    nl: 'Hoeveel water maakt plaats bij {t} m diep? De massa daarvan is die van ponton en lading samen.',
    fr: 'Combien d’eau est déplacée à {t} m ? Sa masse est celle du ponton et de la charge ensemble.',
    de: 'Wie viel Wasser wird bei {t} m Tiefe verdrängt? Seine Masse ist die von Ponton und Ladung zusammen.'
  },
  pushHigh: { en: 'The liquid pushes less hard.', nl: 'De vloeistof duwt minder hard.', fr: 'Le liquide pousse moins fort.', de: 'Die Flüssigkeit drückt weniger stark.' },
  pushLow: { en: 'The liquid pushes harder.', nl: 'De vloeistof duwt harder.', fr: 'Le liquide pousse plus fort.', de: 'Die Flüssigkeit drückt stärker.' },
  pullHigh: {
    en: 'That is more than the cable needs.',
    nl: 'Dat is meer dan de kabel nodig heeft.',
    fr: 'C’est plus que ce qu’il faut au câble.',
    de: 'Das ist mehr, als das Seil braucht.'
  },
  pullLow: {
    en: 'Too little: the block stays on the bottom.',
    nl: 'Te weinig: het blok blijft op de bodem.',
    fr: 'Trop peu : le bloc reste au fond.',
    de: 'Zu wenig: Der Block bleibt am Grund.'
  },
  sinkHigh: { en: 'It lies less deep.', nl: 'Het ligt minder diep.', fr: 'Il s’enfonce moins.', de: 'Er liegt weniger tief.' },
  sinkLow: { en: 'It lies deeper.', nl: 'Het ligt dieper.', fr: 'Il s’enfonce davantage.', de: 'Er liegt tiefer.' },
  loadHigh: {
    en: 'Too heavy: the pontoon lies too deep.',
    nl: 'Te zwaar: het ponton ligt te diep.',
    fr: 'Trop lourd : le ponton s’enfonce trop.',
    de: 'Zu schwer: Der Ponton liegt zu tief.'
  },
  loadLow: { en: 'It can carry more.', nl: 'Het kan meer dragen.', fr: 'Il peut porter davantage.', de: 'Er kann mehr tragen.' }
};
