/*
  Hoisting works, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words of this game, in four languages. Words that all games share are in language.js, and those
  of the physics games for school in lab-texts.js. Names between braces are filled in by the game: keep them.
  F_A is shown as an F with a small A below it.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Hoisting works', nl: 'Hijswerk', fr: 'Au treuil', de: 'Hebewerk' },

  // The topics
  power: { en: 'Power', nl: 'Vermogen', fr: 'Puissance', de: 'Leistung' },
  yield: { en: 'Efficiency', nl: 'Rendement', fr: 'Rendement', de: 'Wirkungsgrad' },
  gears: { en: 'Gears', nl: 'Tandwielen', fr: 'Engrenages', de: 'Zahnräder' },
  pulleys: { en: 'Pulleys', nl: 'Katrollen', fr: 'Poulies', de: 'Rollen' },
  build: { en: 'Build your hoist', nl: 'Bouw je takel', fr: 'Montez votre treuil', de: 'Baue dein Hebezeug' },

  ruleTest: {
    en: 'Work out the answer or choose the parts, and tap Test it. The machine then works with exactly what you chose.',
    nl: 'Bereken het antwoord of kies de onderdelen, en tik op Test het. De machine werkt dan met precies wat jij koos.',
    fr: 'Calculez la réponse ou choisissez les pièces, puis touchez Tester. La machine marche alors avec exactement ce que vous avez choisi.',
    de: 'Berechne die Antwort oder wähle die Teile und tippe auf Testen. Die Maschine arbeitet dann genau mit dem, was du gewählt hast.'
  },

  // Power
  powerLift: {
    en: 'A motor must lift {m} kg over {h} m in {t} s. How much power does it need? (g = {g} N/kg)',
    nl: 'Een motor moet {m} kg {h} m omhoog hijsen in {t} s. Welk vermogen heeft hij nodig? (g = {g} N/kg)',
    fr: 'Un moteur doit lever {m} kg de {h} m en {t} s. De quelle puissance a-t-il besoin ? (g = {g} N/kg)',
    de: 'Ein Motor soll {m} kg in {t} s um {h} m heben. Welche Leistung braucht er? (g = {g} N/kg)'
  },
  powerLiftHint: {
    en: 'First the work, m × g × h. Then divide it by the time.',
    nl: 'Eerst de arbeid, m × g × h. Deel die dan door de tijd.',
    fr: 'D’abord le travail, m × g × h. Divisez-le ensuite par le temps.',
    de: 'Zuerst die Arbeit, m × g × h. Teile sie dann durch die Zeit.'
  },
  powerTime: {
    en: 'A motor of {P} W lifts {m} kg over {h} m. How long does that take? (g = {g} N/kg)',
    nl: 'Een motor van {P} W hijst {m} kg {h} m omhoog. Hoelang duurt dat? (g = {g} N/kg)',
    fr: 'Un moteur de {P} W lève {m} kg de {h} m. Combien de temps faut-il ? (g = {g} N/kg)',
    de: 'Ein Motor mit {P} W hebt {m} kg um {h} m. Wie lange dauert das? (g = {g} N/kg)'
  },
  powerTimeHint: {
    en: 'P = W ÷ t, so t = W ÷ P. The work W is m × g × h.',
    nl: 'P = W ÷ t, dus t = W ÷ P. De arbeid W is m × g × h.',
    fr: 'P = W ÷ t, donc t = W ÷ P. Le travail W vaut m × g × h.',
    de: 'P = W ÷ t, also t = W ÷ P. Die Arbeit W ist m × g × h.'
  },
  powerSpeed: {
    en: 'A crane lifts {m} kg at a steady {v} m/s. How much power is that? (g = {g} N/kg)',
    nl: 'Een kraan hijst {m} kg met een constante snelheid van {v} m/s. Welk vermogen is dat? (g = {g} N/kg)',
    fr: 'Une grue lève {m} kg à la vitesse constante de {v} m/s. Quelle est la puissance ? (g = {g} N/kg)',
    de: 'Ein Kran hebt {m} kg mit konstant {v} m/s. Welche Leistung ist das? (g = {g} N/kg)'
  },
  powerSpeedHint: {
    en: 'P = F × v, and F is the weight m × g. The answer is asked in kW.',
    nl: 'P = F × v, en F is het gewicht m × g. Het antwoord is in kW gevraagd.',
    fr: 'P = F × v, et F est le poids m × g. La réponse est en kW.',
    de: 'P = F × v, und F ist das Gewicht m × g. Die Antwort ist in kW gefragt.'
  },
  powerFast: {
    en: 'A crane motor delivers {P} kW. How fast can it lift {m} kg? (g = {g} N/kg)',
    nl: 'Een kraanmotor levert {P} kW. Hoe snel kan hij {m} kg omhoog hijsen? (g = {g} N/kg)',
    fr: 'Le moteur d’une grue fournit {P} kW. À quelle vitesse peut-il lever {m} kg ? (g = {g} N/kg)',
    de: 'Ein Kranmotor liefert {P} kW. Wie schnell kann er {m} kg heben? (g = {g} N/kg)'
  },
  powerFastHint: {
    en: 'P = F × v, so v = P ÷ F. Turn the kW into W first.',
    nl: 'P = F × v, dus v = P ÷ F. Zet de kW eerst om naar W.',
    fr: 'P = F × v, donc v = P ÷ F. Convertissez d’abord les kW en W.',
    de: 'P = F × v, also v = P ÷ F. Rechne die kW zuerst in W um.'
  },
  powerSlope: {
    en: 'A car of {m} kg drives at {km} km/h up a slope of {angle}°. Friction and air resistance are {f} N together. How much power do the wheels need? (g = {g} N/kg)',
    nl: 'Een auto van {m} kg rijdt met {km} km/h een helling van {angle}° op. Wrijving en luchtweerstand zijn samen {f} N. Welk vermogen hebben de wielen nodig? (g = {g} N/kg)',
    fr: 'Une voiture de {m} kg monte à {km} km/h une pente de {angle}°. Frottements et résistance de l’air font {f} N. Quelle puissance faut-il aux roues ? (g = {g} N/kg)',
    de: 'Ein Auto von {m} kg fährt mit {km} km/h eine Steigung von {angle}° hinauf. Reibung und Luftwiderstand sind zusammen {f} N. Welche Leistung brauchen die Räder? (g = {g} N/kg)'
  },
  powerSlopeHint: {
    en: 'The force is m × g × sin α plus the friction. Then P = F × v, with v in m/s.',
    nl: 'De kracht is m × g × sin α plus de wrijving. Dan is P = F × v, met v in m/s.',
    fr: 'La force est m × g × sin α plus les frottements. Ensuite P = F × v, avec v en m/s.',
    de: 'Die Kraft ist m × g × sin α plus die Reibung. Dann ist P = F × v, mit v in m/s.'
  },
  powerPump: {
    en: 'A pump lifts {l} litres of water per second to {h} m. Its efficiency is {y}%. How much power does it draw? (g = {g} N/kg)',
    nl: 'Een pomp brengt {l} liter water per seconde {h} m omhoog. Haar rendement is {y}%. Welk vermogen neemt ze op? (g = {g} N/kg)',
    fr: 'Une pompe élève {l} litres d’eau par seconde de {h} m. Son rendement est de {y} %. Quelle puissance absorbe-t-elle ? (g = {g} N/kg)',
    de: 'Eine Pumpe hebt {l} Liter Wasser pro Sekunde um {h} m. Ihr Wirkungsgrad ist {y} %. Welche Leistung nimmt sie auf? (g = {g} N/kg)'
  },
  powerPumpHint: {
    en: 'One litre of water is 1 kg. So the useful power is m × g × h for one second. Divide by the efficiency.',
    nl: 'Eén liter water is 1 kg. Het nuttige vermogen is dus m × g × h voor één seconde. Deel door het rendement.',
    fr: 'Un litre d’eau pèse 1 kg. La puissance utile est donc m × g × h pour une seconde. Divisez par le rendement.',
    de: 'Ein Liter Wasser wiegt 1 kg. Die Nutzleistung ist also m × g × h für eine Sekunde. Teile durch den Wirkungsgrad.'
  },
  motorHigh: {
    en: 'More than enough: this motor is stronger than needed.',
    nl: 'Meer dan genoeg: deze motor is sterker dan nodig.',
    fr: 'Plus qu’il n’en faut : ce moteur est trop puissant.',
    de: 'Mehr als genug: Dieser Motor ist stärker als nötig.'
  },
  motorLow: {
    en: 'Too weak: this motor can’t manage it.',
    nl: 'Te zwak: deze motor haalt het niet.',
    fr: 'Trop faible : ce moteur n’y arrive pas.',
    de: 'Zu schwach: Dieser Motor schafft es nicht.'
  },
  clockTimeHigh: { en: 'The load is already up earlier than that.', nl: 'De last is al eerder boven.', fr: 'La charge est en haut plus tôt.', de: 'Die Last ist schon früher oben.' },
  clockTimeLow: {
    en: 'At that moment the load is still on its way.',
    nl: 'Op dat moment is de last nog onderweg.',
    fr: 'À ce moment, la charge est encore en route.',
    de: 'Zu diesem Zeitpunkt ist die Last noch unterwegs.'
  },
  hookSpeedHigh: { en: 'The motor can’t go that fast.', nl: 'Zo snel kan de motor niet.', fr: 'Le moteur ne va pas aussi vite.', de: 'So schnell schafft es der Motor nicht.' },
  hookSpeedLow: { en: 'The motor can go faster than that.', nl: 'De motor kan sneller dan dat.', fr: 'Le moteur peut aller plus vite.', de: 'Der Motor schafft mehr.' },

  // Efficiency
  yieldUseful: {
    en: 'A motor draws {P} W and has an efficiency of {y}%. How much useful power comes out?',
    nl: 'Een motor neemt {P} W op en heeft een rendement van {y}%. Hoeveel nuttig vermogen komt eruit?',
    fr: 'Un moteur absorbe {P} W et a un rendement de {y} %. Quelle puissance utile en sort ?',
    de: 'Ein Motor nimmt {P} W auf und hat einen Wirkungsgrad von {y} %. Wie viel Nutzleistung kommt heraus?'
  },
  yieldUsefulHint: {
    en: 'The efficiency is the useful part. Take that percentage of what goes in.',
    nl: 'Het rendement is het nuttige deel. Neem dat percentage van wat erin gaat.',
    fr: 'Le rendement est la part utile. Prenez ce pourcentage de ce qui entre.',
    de: 'Der Wirkungsgrad ist der nützliche Teil. Nimm diesen Prozentsatz von dem, was hineingeht.'
  },
  yieldPercent: {
    en: 'A motor draws {P} W and delivers {U} W of useful power. What is its efficiency?',
    nl: 'Een motor neemt {P} W op en levert {U} W nuttig vermogen. Hoe groot is zijn rendement?',
    fr: 'Un moteur absorbe {P} W et fournit {U} W de puissance utile. Quel est son rendement ?',
    de: 'Ein Motor nimmt {P} W auf und liefert {U} W Nutzleistung. Wie groß ist sein Wirkungsgrad?'
  },
  yieldPercentHint: {
    en: 'Divide what comes out usefully by what goes in. Times 100 gives per cent.',
    nl: 'Deel wat er nuttig uitkomt door wat erin gaat. Maal 100 geeft procent.',
    fr: 'Divisez ce qui sort d’utile par ce qui entre. Fois 100, vous avez des pour cent.',
    de: 'Teile das, was nützlich herauskommt, durch das, was hineingeht. Mal 100 gibt Prozent.'
  },
  yieldChain: {
    en: 'A hoist lifts {m} kg at {v} m/s. The motor has an efficiency of {y}%, the gearbox {z}%. How much power does the motor draw? (g = {g} N/kg)',
    nl: 'Een takel hijst {m} kg met {v} m/s. De motor heeft een rendement van {y}%, de tandwielkast {z}%. Welk vermogen neemt de motor op? (g = {g} N/kg)',
    fr: 'Un treuil lève {m} kg à {v} m/s. Le moteur a un rendement de {y} %, le réducteur {z} %. Quelle puissance le moteur absorbe-t-il ? (g = {g} N/kg)',
    de: 'Ein Hebezeug hebt {m} kg mit {v} m/s. Der Motor hat einen Wirkungsgrad von {y} %, das Getriebe {z} %. Welche Leistung nimmt der Motor auf? (g = {g} N/kg)'
  },
  yieldChainHint: {
    en: 'Behind each other, efficiencies are multiplied. Divide the useful power m × g × v by both.',
    nl: 'Rendementen achter elkaar vermenigvuldig je. Deel het nuttige vermogen m × g × v door allebei.',
    fr: 'Les rendements en série se multiplient. Divisez la puissance utile m × g × v par les deux.',
    de: 'Hintereinander werden Wirkungsgrade multipliziert. Teile die Nutzleistung m × g × v durch beide.'
  },
  yieldDay: {
    en: 'A goods lift takes {m} kg up over {h} m, {n} times a day. The efficiency is {y}%. How much electricity does it use per day? (g = {g} N/kg)',
    nl: 'Een goederenlift brengt {n} keer per dag {m} kg {h} m omhoog. Het rendement is {y}%. Hoeveel elektriciteit verbruikt hij per dag? (g = {g} N/kg)',
    fr: 'Un monte-charge élève {n} fois par jour {m} kg de {h} m. Le rendement est de {y} %. Combien d’électricité consomme-t-il par jour ? (g = {g} N/kg)',
    de: 'Ein Lastenaufzug bringt {n}-mal am Tag {m} kg um {h} m nach oben. Der Wirkungsgrad ist {y} %. Wie viel Strom braucht er pro Tag? (g = {g} N/kg)'
  },
  yieldDayHint: {
    en: 'Work out the useful work of one trip, times the number of trips, divided by the efficiency. 1 kWh = 3 600 000 J.',
    nl: 'Bereken de nuttige arbeid van één rit, maal het aantal ritten, gedeeld door het rendement. 1 kWh = 3 600 000 J.',
    fr: 'Calculez le travail utile d’un trajet, fois le nombre de trajets, divisé par le rendement. 1 kWh = 3 600 000 J.',
    de: 'Berechne die Nutzarbeit einer Fahrt, mal die Zahl der Fahrten, geteilt durch den Wirkungsgrad. 1 kWh = 3 600 000 J.'
  },
  yieldLake: {
    en: 'With {E} kWh you pump water {h} m up into a lake (efficiency {y}%). Later it drives a turbine ({z}%). How much water V is that, and how much energy E do you get back? (g = {g} N/kg)',
    nl: 'Met {E} kWh pomp je water {h} m omhoog naar een meer (rendement {y}%). Later drijft het een turbine aan ({z}%). Hoeveel water V is dat, en hoeveel energie E krijg je terug? (g = {g} N/kg)',
    fr: 'Avec {E} kWh, vous pompez de l’eau {h} m plus haut dans un lac (rendement {y} %). Plus tard, elle entraîne une turbine ({z} %). Quel volume V d’eau, et quelle énergie E récupérée ? (g = {g} N/kg)',
    de: 'Mit {E} kWh pumpst du Wasser {h} m hoch in einen See (Wirkungsgrad {y} %). Später treibt es eine Turbine an ({z} %). Wie viel Wasser V ist das, und wie viel Energie E bekommst du zurück? (g = {g} N/kg)'
  },
  yieldLakeHint: {
    en: 'The useful part of the pump energy becomes m × g × h. One m³ of water is 1000 kg. For the way back you multiply by both efficiencies.',
    nl: 'Het nuttige deel van de pompenergie wordt m × g × h. Eén m³ water is 1000 kg. Voor heen en terug vermenigvuldig je met beide rendementen.',
    fr: 'La part utile de l’énergie de pompage devient m × g × h. Un m³ d’eau pèse 1000 kg. Pour l’aller-retour, multipliez par les deux rendements.',
    de: 'Der nützliche Teil der Pumpenergie wird zu m × g × h. Ein m³ Wasser wiegt 1000 kg. Für hin und zurück multiplizierst du mit beiden Wirkungsgraden.'
  },
  shareHigh: {
    en: 'That is more than really comes out.',
    nl: 'Dat is meer dan er echt uitkomt.',
    fr: 'C’est plus que ce qui sort vraiment.',
    de: 'Das ist mehr, als wirklich herauskommt.'
  },
  shareLow: { en: 'More comes out than that.', nl: 'Er komt meer uit dan dat.', fr: 'Il en sort davantage.', de: 'Es kommt mehr heraus.' },
  meterHigh: {
    en: 'The electricity meter shows less.',
    nl: 'De elektriciteitsmeter geeft minder aan.',
    fr: 'Le compteur électrique indique moins.',
    de: 'Der Stromzähler zeigt weniger an.'
  },
  meterLow: { en: 'The electricity meter shows more.', nl: 'De elektriciteitsmeter geeft meer aan.', fr: 'Le compteur électrique indique plus.', de: 'Der Stromzähler zeigt mehr an.' },

  // Gears and belts
  gearOne: {
    en: 'The left gear has {a} teeth and turns at {n} min⁻¹. The right one must turn at {m} min⁻¹. How many teeth does it need?',
    nl: 'Het linkse tandwiel heeft {a} tanden en draait met {n} min⁻¹. Het rechtse moet met {m} min⁻¹ draaien. Hoeveel tanden heeft het nodig?',
    fr: 'La roue de gauche a {a} dents et tourne à {n} min⁻¹. Celle de droite doit tourner à {m} min⁻¹. Combien de dents lui faut-il ?',
    de: 'Das linke Zahnrad hat {a} Zähne und dreht sich mit {n} min⁻¹. Das rechte soll sich mit {m} min⁻¹ drehen. Wie viele Zähne braucht es?'
  },
  gearOneHint: {
    en: 'Just as many teeth pass on both sides: z₁ × n₁ = z₂ × n₂.',
    nl: 'Aan beide kanten komen evenveel tanden voorbij: z₁ × n₁ = z₂ × n₂.',
    fr: 'Autant de dents passent des deux côtés : z₁ × n₁ = z₂ × n₂.',
    de: 'Auf beiden Seiten laufen gleich viele Zähne vorbei: z₁ × n₁ = z₂ × n₂.'
  },
  beltOne: {
    en: 'A motor pulley of {a} mm turns at {n} min⁻¹. Which pulley makes the machine turn at {m} min⁻¹?',
    nl: 'Een riemschijf van {a} mm op de motor draait met {n} min⁻¹. Met welke schijf draait de machine aan {m} min⁻¹?',
    fr: 'Une poulie moteur de {a} mm tourne à {n} min⁻¹. Quelle poulie fait tourner la machine à {m} min⁻¹ ?',
    de: 'Eine Riemenscheibe von {a} mm am Motor dreht sich mit {n} min⁻¹. Mit welcher Scheibe dreht sich die Maschine mit {m} min⁻¹?'
  },
  beltOneHint: {
    en: 'The belt goes equally fast everywhere: d₁ × n₁ = d₂ × n₂.',
    nl: 'De riem gaat overal even snel: d₁ × n₁ = d₂ × n₂.',
    fr: 'La courroie va partout à la même vitesse : d₁ × n₁ = d₂ × n₂.',
    de: 'Der Riemen läuft überall gleich schnell: d₁ × n₁ = d₂ × n₂.'
  },
  gearTwo: {
    en: 'Gear 1 ({a} teeth, {n} min⁻¹) drives gear 2 ({b} teeth). On the same shaft sits gear 3 ({c} teeth), which drives gear 4. How many teeth must gear 4 have for {m} min⁻¹?',
    nl: 'Tandwiel 1 ({a} tanden, {n} min⁻¹) drijft tandwiel 2 aan ({b} tanden). Op dezelfde as zit tandwiel 3 ({c} tanden), dat tandwiel 4 aandrijft. Hoeveel tanden heeft wiel 4 nodig voor {m} min⁻¹?',
    fr: 'La roue 1 ({a} dents, {n} min⁻¹) entraîne la roue 2 ({b} dents). Sur le même arbre, la roue 3 ({c} dents) entraîne la roue 4. Combien de dents faut-il à la roue 4 pour {m} min⁻¹ ?',
    de: 'Zahnrad 1 ({a} Zähne, {n} min⁻¹) treibt Zahnrad 2 an ({b} Zähne). Auf derselben Welle sitzt Zahnrad 3 ({c} Zähne), das Zahnrad 4 antreibt. Wie viele Zähne braucht Rad 4 für {m} min⁻¹?'
  },
  gearTwoHint: {
    en: 'Take it in two steps. Gears 2 and 3 sit on one shaft, so they turn equally fast.',
    nl: 'Doe het in twee stappen. Tandwielen 2 en 3 zitten op één as en draaien dus even snel.',
    fr: 'Procédez en deux étapes. Les roues 2 et 3 sont sur le même arbre et tournent donc à la même vitesse.',
    de: 'Rechne in zwei Schritten. Die Räder 2 und 3 sitzen auf einer Welle, drehen sich also gleich schnell.'
  },
  gearDrum: {
    en: 'A motor turns at {n} min⁻¹ and drives a drum of {d} mm through a gearbox. Which ratio i makes the rope go {v} m/s?',
    nl: 'Een motor draait met {n} min⁻¹ en drijft via een tandwielkast een trommel van {d} mm aan. Met welke overbrenging i gaat de kabel {v} m/s?',
    fr: 'Un moteur tourne à {n} min⁻¹ et entraîne, par un réducteur, un tambour de {d} mm. Avec quel rapport i le câble va-t-il à {v} m/s ?',
    de: 'Ein Motor dreht mit {n} min⁻¹ und treibt über ein Getriebe eine Trommel von {d} mm an. Mit welcher Übersetzung i läuft das Seil mit {v} m/s?'
  },
  gearDrumHint: {
    en: 'In one turn the drum winds up π × d of rope. Find the speed of the drum first, then i = motor ÷ drum.',
    nl: 'In één toer windt de trommel π × d kabel op. Zoek eerst het toerental van de trommel, dan is i = motor ÷ trommel.',
    fr: 'En un tour, le tambour enroule π × d de câble. Cherchez d’abord la vitesse du tambour, puis i = moteur ÷ tambour.',
    de: 'In einer Umdrehung wickelt die Trommel π × d Seil auf. Suche zuerst die Drehzahl der Trommel, dann ist i = Motor ÷ Trommel.'
  },
  gearHigh: { en: 'Too big: it turns too slowly.', nl: 'Te groot: het draait te traag.', fr: 'Trop grand : ça tourne trop lentement.', de: 'Zu groß: Es dreht sich zu langsam.' },
  gearLow: { en: 'Too small: it turns too fast.', nl: 'Te klein: het draait te snel.', fr: 'Trop petit : ça tourne trop vite.', de: 'Zu klein: Es dreht sich zu schnell.' },

  // Pulley blocks
  blockForce: {
    en: 'A load of {m} kg hangs from {n} pieces of rope. How hard do you have to pull? (g = {g} N/kg, no friction)',
    nl: 'Een last van {m} kg hangt aan {n} stukken touw. Hoe hard moet je trekken? (g = {g} N/kg, geen wrijving)',
    fr: 'Une charge de {m} kg pend à {n} brins de corde. Avec quelle force faut-il tirer ? (g = {g} N/kg, sans frottement)',
    de: 'Eine Last von {m} kg hängt an {n} Seilstücken. Wie stark musst du ziehen? (g = {g} N/kg, ohne Reibung)'
  },
  blockForceHint: {
    en: 'Every piece of rope at the load carries an equal part. The last pulley only changes the direction.',
    nl: 'Elk stuk touw aan de last draagt een even groot deel. De laatste katrol verandert alleen de richting.',
    fr: 'Chaque brin porte une part égale de la charge. La dernière poulie ne change que la direction.',
    de: 'Jedes Seilstück an der Last trägt gleich viel. Die letzte Rolle ändert nur die Richtung.'
  },
  blockRope: {
    en: 'A load hangs from {n} pieces of rope. How much rope must you pull in to lift it {h} m?',
    nl: 'Een last hangt aan {n} stukken touw. Hoeveel touw moet je inhalen om ze {h} m op te tillen?',
    fr: 'Une charge pend à {n} brins de corde. Quelle longueur de corde tirer pour la lever de {h} m ?',
    de: 'Eine Last hängt an {n} Seilstücken. Wie viel Seil musst du einholen, um sie {h} m zu heben?'
  },
  blockRopeHint: {
    en: 'Each of the pieces of rope must become shorter by the whole height.',
    nl: 'Elk stuk touw moet over de hele hoogte korter worden.',
    fr: 'Chaque brin doit raccourcir de toute la hauteur.',
    de: 'Jedes Seilstück muss um die ganze Höhe kürzer werden.'
  },
  blockBoth: {
    en: 'You lift {m} kg over {h} m with {n} pieces of rope. How hard do you pull (F), and how much rope do you pull in (s)? (g = {g} N/kg, no friction)',
    nl: 'Je tilt {m} kg {h} m op met {n} stukken touw. Hoe hard trek je (F), en hoeveel touw haal je in (s)? (g = {g} N/kg, geen wrijving)',
    fr: 'Vous levez {m} kg de {h} m avec {n} brins. Avec quelle force tirez-vous (F), et quelle longueur de corde (s) ? (g = {g} N/kg, sans frottement)',
    de: 'Du hebst {m} kg um {h} m mit {n} Seilstücken. Wie stark ziehst du (F), und wie viel Seil holst du ein (s)? (g = {g} N/kg, ohne Reibung)'
  },
  blockBothHint: {
    en: 'You pull {n} times less hard and {n} times as far. The work stays the same.',
    nl: 'Je trekt {n} keer minder hard en {n} keer zo ver. De arbeid blijft gelijk.',
    fr: 'Vous tirez {n} fois moins fort et {n} fois plus loin. Le travail reste le même.',
    de: 'Du ziehst {n}-mal weniger stark und {n}-mal so weit. Die Arbeit bleibt gleich.'
  },
  blockYield: {
    en: 'A block and tackle with {n} pieces of rope has an efficiency of {y}%. How hard do you pull to lift {m} kg? (g = {g} N/kg)',
    nl: 'Een takel met {n} stukken touw heeft een rendement van {y}%. Hoe hard trek je om {m} kg op te tillen? (g = {g} N/kg)',
    fr: 'Un palan à {n} brins a un rendement de {y} %. Avec quelle force tirer pour lever {m} kg ? (g = {g} N/kg)',
    de: 'Ein Flaschenzug mit {n} Seilstücken hat einen Wirkungsgrad von {y} %. Wie stark ziehst du, um {m} kg zu heben? (g = {g} N/kg)'
  },
  blockYieldHint: {
    en: 'First without friction: m × g ÷ n. Because of the losses you must pull harder, so divide by the efficiency.',
    nl: 'Eerst zonder wrijving: m × g ÷ n. Door de verliezen moet je harder trekken, dus deel door het rendement.',
    fr: 'D’abord sans frottement : m × g ÷ n. À cause des pertes il faut tirer plus fort, donc divisez par le rendement.',
    de: 'Zuerst ohne Reibung: m × g ÷ n. Wegen der Verluste musst du stärker ziehen, also teile durch den Wirkungsgrad.'
  },
  blockChain: {
    en: 'In a chain hoist two wheels (R = {R} mm and r = {r} mm) sit on one shaft. The efficiency is {y}%. How hard do you pull to lift {m} kg? (g = {g} N/kg)',
    nl: 'In een kettingtakel zitten twee schijven (R = {R} mm en r = {r} mm) op één as. Het rendement is {y}%. Hoe hard trek je om {m} kg op te tillen? (g = {g} N/kg)',
    fr: 'Dans un palan différentiel, deux roues (R = {R} mm et r = {r} mm) sont sur un arbre. Le rendement est de {y} %. Avec quelle force tirer pour lever {m} kg ? (g = {g} N/kg)',
    de: 'In einem Differenzialflaschenzug sitzen zwei Räder (R = {R} mm und r = {r} mm) auf einer Welle. Der Wirkungsgrad ist {y} %. Wie stark ziehst du, um {m} kg zu heben? (g = {g} N/kg)'
  },
  blockChainHint: {
    en: 'In one turn you pull 2 × π × R of chain. The big wheel winds up 2 × π × R and the small one lets out 2 × π × r, so the load rises half the difference.',
    nl: 'In één toer trek je 2 × π × R ketting. De grote schijf haalt 2 × π × R op en de kleine laat 2 × π × r los, dus de last stijgt het halve verschil.',
    fr: 'En un tour, vous tirez 2 × π × R de chaîne. La grande roue remonte 2 × π × R et la petite lâche 2 × π × r : la charge monte de la moitié de la différence.',
    de: 'In einer Umdrehung ziehst du 2 × π × R Kette. Das große Rad holt 2 × π × R ein, das kleine lässt 2 × π × r los. Die Last steigt also um den halben Unterschied.'
  },
  pullHigh: {
    en: 'It goes up, but you pull harder than needed.',
    nl: 'Ze gaat omhoog, maar je trekt harder dan nodig.',
    fr: 'Elle monte, mais vous tirez trop fort.',
    de: 'Sie geht hoch, aber du ziehst stärker als nötig.'
  },
  pullLow: { en: 'Too little: the load stays where it is.', nl: 'Te weinig: de last blijft staan.', fr: 'Trop peu : la charge ne bouge pas.', de: 'Zu wenig: Die Last bleibt stehen.' },
  ropeHigh: {
    en: 'Too much rope: the load goes too high.',
    nl: 'Te veel touw: de last gaat te hoog.',
    fr: 'Trop de corde : la charge monte trop haut.',
    de: 'Zu viel Seil: Die Last geht zu hoch.'
  },
  ropeLow: {
    en: 'Too little rope: the load does not get there.',
    nl: 'Te weinig touw: de last komt er niet.',
    fr: 'Trop peu de corde : la charge n’y arrive pas.',
    de: 'Zu wenig Seil: Die Last kommt nicht an.'
  },

  // Your own hoist
  motorName: { en: 'Motor', nl: 'Motor', fr: 'Moteur', de: 'Motor' },
  ropesName: { en: 'Ropes', nl: 'Kabels', fr: 'Câbles', de: 'Seile' },
  ratioName: { en: 'Gear\u00ADbox i', nl: 'Over\u00ADbrenging i', fr: 'Réduc\u00ADteur i', de: 'Getriebe i' },
  buildEasy: {
    en: 'Lift {m} kg over {h} m in {t} s. One piece of rope holds {f} kN. Choose the smallest motor and the fewest pieces of rope that can do it. (g = {g} N/kg)',
    nl: 'Hijs {m} kg {h} m omhoog in {t} s. Eén stuk kabel houdt {f} kN. Kies de kleinste motor en het kleinste aantal kabels waarmee het lukt. (g = {g} N/kg)',
    fr: 'Levez {m} kg de {h} m en {t} s. Un brin de câble tient {f} kN. Choisissez le plus petit moteur et le moins de brins possible. (g = {g} N/kg)',
    de: 'Hebe {m} kg in {t} s um {h} m. Ein Seilstück hält {f} kN. Wähle den kleinsten Motor und die wenigsten Seilstücke, mit denen es klappt. (g = {g} N/kg)'
  },
  buildYield: {
    en: 'Lift {m} kg over {h} m in {t} s, with an efficiency of {y}%. One piece of rope holds {f} kN. Choose the smallest motor and the fewest ropes that can do it. (g = {g} N/kg)',
    nl: 'Hijs {m} kg {h} m omhoog in {t} s, met een rendement van {y}%. Eén stuk kabel houdt {f} kN. Kies de kleinste motor en het kleinste aantal kabels. (g = {g} N/kg)',
    fr: 'Levez {m} kg de {h} m en {t} s, avec un rendement de {y} %. Un brin tient {f} kN. Choisissez le plus petit moteur et le moins de brins possible. (g = {g} N/kg)',
    de: 'Hebe {m} kg in {t} s um {h} m, mit einem Wirkungsgrad von {y} %. Ein Seilstück hält {f} kN. Wähle den kleinsten Motor und die wenigsten Seilstücke. (g = {g} N/kg)'
  },
  buildSafe: {
    en: 'Lift {m} kg over {h} m in {t} s, efficiency {y}%. One piece of rope breaks at {f} kN, and the ropes must be {v} times as strong as needed. Choose the smallest motor and the fewest ropes. (g = {g} N/kg)',
    nl: 'Hijs {m} kg {h} m omhoog in {t} s, rendement {y}%. Eén stuk kabel breekt bij {f} kN, en de kabels moeten {v} keer zo sterk zijn als nodig. Kies de kleinste motor en de minste kabels. (g = {g} N/kg)',
    fr: 'Levez {m} kg de {h} m en {t} s, rendement {y} %. Un brin casse à {f} kN, et les câbles doivent être {v} fois plus solides que nécessaire. Choisissez le plus petit moteur et le moins de brins. (g = {g} N/kg)',
    de: 'Hebe {m} kg in {t} s um {h} m, Wirkungsgrad {y} %. Ein Seilstück reißt bei {f} kN, und die Seile müssen {v}-mal so stark sein wie nötig. Wähle den kleinsten Motor und die wenigsten Seile. (g = {g} N/kg)'
  },
  buildAll: {
    en: '{m} kg, {h} m up, in at most {t} s, η = {y}%. Rope breaks at {f} kN, safety {v}. Drum {d} mm, motor {n} min⁻¹. Choose the smallest motor, the fewest ropes and the largest ratio i that is still in time. (g = {g} N/kg)',
    nl: '{m} kg, {h} m omhoog, in hoogstens {t} s, η = {y}%. Kabel breekt bij {f} kN, veiligheid {v}. Trommel {d} mm, motor {n} min⁻¹. Kies de kleinste motor, de minste kabels en de grootste i die nog op tijd is. (g = {g} N/kg)',
    fr: '{m} kg, {h} m plus haut, en {t} s au plus, η = {y} %. Le câble casse à {f} kN, sécurité {v}. Tambour {d} mm, moteur {n} min⁻¹. Choisissez le plus petit moteur, le moins de brins et le plus grand i encore à temps. (g = {g} N/kg)',
    de: '{m} kg, {h} m hoch, in höchstens {t} s, η = {y} %. Seil reißt bei {f} kN, Sicherheit {v}. Trommel {d} mm, Motor {n} min⁻¹. Wähle den kleinsten Motor, die wenigsten Seile und das größte i, das noch rechtzeitig ist. (g = {g} N/kg)'
  },
  buildEasyHint: {
    en: 'Motor: P = m × g × h ÷ t. Ropes: together they must hold the weight m × g.',
    nl: 'Motor: P = m × g × h ÷ t. Kabels: samen moeten ze het gewicht m × g houden.',
    fr: 'Moteur : P = m × g × h ÷ t. Câbles : ensemble ils doivent tenir le poids m × g.',
    de: 'Motor: P = m × g × h ÷ t. Seile: Zusammen müssen sie das Gewicht m × g halten.'
  },
  buildYieldHint: {
    en: 'Divide the useful power m × g × h ÷ t by the efficiency. The ropes together must hold m × g.',
    nl: 'Deel het nuttige vermogen m × g × h ÷ t door het rendement. De kabels moeten samen m × g houden.',
    fr: 'Divisez la puissance utile m × g × h ÷ t par le rendement. Les câbles tiennent ensemble m × g.',
    de: 'Teile die Nutzleistung m × g × h ÷ t durch den Wirkungsgrad. Die Seile müssen zusammen m × g halten.'
  },
  buildSafeHint: {
    en: 'For the ropes you count with {v} × m × g. The motor only lifts the real weight, divided by the efficiency.',
    nl: 'Voor de kabels reken je met {v} × m × g. De motor hijst alleen het echte gewicht, gedeeld door het rendement.',
    fr: 'Pour les câbles, comptez {v} × m × g. Le moteur ne lève que le poids réel, divisé par le rendement.',
    de: 'Für die Seile rechnest du mit {v} × m × g. Der Motor hebt nur das echte Gewicht, geteilt durch den Wirkungsgrad.'
  },
  buildAllHint: {
    en: 'First the motor and the ropes. With n ropes the drum must wind up n times the height in the same time.',
    nl: 'Eerst de motor en de kabels. Met n kabels moet de trommel n keer de hoogte opwinden in dezelfde tijd.',
    fr: 'D’abord le moteur et les câbles. Avec n brins, le tambour doit enrouler n fois la hauteur dans le même temps.',
    de: 'Zuerst Motor und Seile. Mit n Seilen muss die Trommel n-mal die Höhe in derselben Zeit aufwickeln.'
  },
  ropesFew: { en: 'Snap: there are not enough ropes.', nl: 'Krak: er zijn te weinig kabels.', fr: 'Crac : il n’y a pas assez de câbles.', de: 'Knack: Es sind zu wenige Seile.' },
  motorWeak: {
    en: 'The motor stalls: it is too weak.',
    nl: 'De motor valt stil: hij is te zwak.',
    fr: 'Le moteur cale : il est trop faible.',
    de: 'Der Motor bleibt stehen: Er ist zu schwach.'
  },
  ratioSlow: {
    en: 'The hook gets there too late: the ratio is too large.',
    nl: 'De haak is te laat boven: de overbrenging is te groot.',
    fr: 'Le crochet arrive trop tard : le rapport est trop grand.',
    de: 'Der Haken ist zu spät oben: Die Übersetzung ist zu groß.'
  },
  ratioFast: {
    en: 'It works, but a larger ratio is still in time.',
    nl: 'Het lukt, maar een grotere overbrenging is ook nog op tijd.',
    fr: 'Ça marche, mais un rapport plus grand suffit encore.',
    de: 'Es klappt, aber eine größere Übersetzung ist auch noch rechtzeitig.'
  },
  tooBig: {
    en: 'It works, but it can be done with less.',
    nl: 'Het lukt, maar het kan met minder.',
    fr: 'Ça marche, mais on peut faire avec moins.',
    de: 'Es klappt, aber es geht mit weniger.'
  }
};
