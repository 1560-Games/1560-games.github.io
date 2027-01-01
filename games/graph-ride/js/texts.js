/*
  Ride the graph, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words of this game, in four languages. Words that all games share are in language.js, and those
  of the physics games for school in lab-texts.js. {v}, {km} and so on are filled in by the game: keep them.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Ride the graph', nl: 'Rijd de grafiek', fr: 'Suivez la courbe', de: 'Fahr die Kurve' },

  // The topics
  gates: { en: 'Gates', nl: 'Poortjes', fr: 'Portes', de: 'Tore' },
  follow: { en: 'From x to v', nl: 'Van x naar v', fr: 'De x à v', de: 'Von x zu v' },
  brake: { en: 'Braking', nl: 'Remmen', fr: 'Freiner', de: 'Bremsen' },
  circle: { en: 'In circles', nl: 'Cirkels', fr: 'En cercle', de: 'Im Kreis' },
  up: { en: 'Straight up', nl: 'Recht omhoog', fr: 'À la verticale', de: 'Senkrecht' },

  ruleTest: {
    en: 'Move the points of the speed graph, or type a number, and tap Test it. The cart then does exactly what you asked.',
    nl: 'Verschuif de punten van de snelheidsgrafiek of typ een getal, en tik op Test het. Het karretje doet dan precies wat jij vroeg.',
    fr: 'Déplacez les points de la courbe de vitesse ou entrez un nombre, puis touchez Tester. Le chariot fait alors exactement ce que vous demandez.',
    de: 'Verschiebe die Punkte der Geschwindigkeitskurve oder gib eine Zahl ein und tippe auf Testen. Der Wagen macht dann genau das, was du willst.'
  },

  /* ---------- The questions. The keys are the types in exercises.js ---------- */

  gatesSteady: {
    en: 'Above every gate stands when the cart must be there. The speed is constant on each stretch. Set the speeds.',
    nl: 'Boven elk poortje staat wanneer het karretje er moet zijn. Op elk stuk is de snelheid constant. Stel de snelheden in.',
    fr: 'Au-dessus de chaque porte est écrit quand le chariot doit y être. La vitesse est constante sur chaque tronçon. Réglez les vitesses.',
    de: 'Über jedem Tor steht, wann der Wagen dort sein muss. Auf jedem Abschnitt ist die Geschwindigkeit konstant. Stelle sie ein.'
  },
  gatesSteadyHint: {
    en: 'v = Δx ÷ Δt. On the first stretch the cart drives {x1} m in {t1} s.',
    nl: 'v = Δx ÷ Δt. Op het eerste stuk rijdt het karretje {x1} m in {t1} s.',
    fr: 'v = Δx ÷ Δt. Sur le premier tronçon, le chariot parcourt {x1} m en {t1} s.',
    de: 'v = Δx ÷ Δt. Auf dem ersten Abschnitt fährt der Wagen {x1} m in {t1} s.'
  },
  gatesRide: {
    en: 'The cart starts at {v0} m/s and must be at every gate on time. Between two points the speed changes evenly. Set the speed at every point.',
    nl: 'Het karretje start met {v0} m/s en moet op tijd aan elk poortje zijn. Tussen twee punten verandert de snelheid gelijkmatig. Stel de snelheid in elk punt in.',
    fr: 'Le chariot part à {v0} m/s et doit être à l’heure à chaque porte. Entre deux points, la vitesse change régulièrement. Réglez la vitesse à chaque point.',
    de: 'Der Wagen startet mit {v0} m/s und muss pünktlich an jedem Tor sein. Zwischen zwei Punkten ändert sich die Geschwindigkeit gleichmäßig. Stelle sie in jedem Punkt ein.'
  },
  gatesRideHint: {
    en: 'The area under the v(t) graph is the distance: Δx = (start speed + end speed) ÷ 2 × Δt. Going back counts as negative.',
    nl: 'De oppervlakte onder de v(t)-grafiek is de verplaatsing: Δx = (beginsnelheid + eindsnelheid) ÷ 2 × Δt. Terugrijden is negatief.',
    fr: 'L’aire sous la courbe v(t) est le déplacement : Δx = (vitesse initiale + vitesse finale) ÷ 2 × Δt. Reculer compte en négatif.',
    de: 'Die Fläche unter der v(t)-Kurve ist der Weg: Δx = (Anfangsgeschwindigkeit + Endgeschwindigkeit) ÷ 2 × Δt. Rückwärts zählt negativ.'
  },
  followSteady: {
    en: 'The upper graph shows the place of a cart. Make the speed graph that belongs to it.',
    nl: 'De bovenste grafiek toont de positie van een karretje. Maak de snelheidsgrafiek die erbij hoort.',
    fr: 'La courbe du haut montre la position d’un chariot. Construisez la courbe de vitesse correspondante.',
    de: 'Die obere Kurve zeigt den Ort eines Wagens. Stelle die passende Geschwindigkeitskurve ein.'
  },
  followSteadyHint: {
    en: 'The speed is the slope of the x(t) graph: how many metres it rises, divided by how many seconds that takes.',
    nl: 'De snelheid is de helling van de x(t)-grafiek: hoeveel meter ze stijgt, gedeeld door hoeveel seconden dat duurt.',
    fr: 'La vitesse est la pente de la courbe x(t) : le nombre de mètres gagnés, divisé par le nombre de secondes.',
    de: 'Die Geschwindigkeit ist die Steigung der x(t)-Kurve: wie viele Meter sie steigt, geteilt durch die Sekunden.'
  },
  followRide: {
    en: 'The upper graph shows the place of a cart that starts at {v0} m/s. Between two points the speed changes evenly. Make its speed graph.',
    nl: 'De bovenste grafiek toont de positie van een karretje dat start met {v0} m/s. Tussen twee punten verandert de snelheid gelijkmatig. Maak de snelheidsgrafiek.',
    fr: 'La courbe du haut montre la position d’un chariot qui part à {v0} m/s. Entre deux points, la vitesse change régulièrement. Construisez la courbe de vitesse.',
    de: 'Die obere Kurve zeigt den Ort eines Wagens, der mit {v0} m/s startet. Zwischen zwei Punkten ändert sich die Geschwindigkeit gleichmäßig. Stelle die Geschwindigkeitskurve ein.'
  },
  followRideHint: {
    en: 'End speed = 2 × Δx ÷ Δt − start speed. Where the x(t) graph is steep the cart is fast, and where it falls the speed is negative.',
    nl: 'Eindsnelheid = 2 × Δx ÷ Δt − beginsnelheid. Waar de x(t)-grafiek steil is, rijdt het karretje snel, en waar ze daalt is de snelheid negatief.',
    fr: 'Vitesse finale = 2 × Δx ÷ Δt − vitesse initiale. Là où la courbe x(t) est raide, le chariot est rapide ; là où elle descend, la vitesse est négative.',
    de: 'Endgeschwindigkeit = 2 × Δx ÷ Δt − Anfangsgeschwindigkeit. Wo die x(t)-Kurve steil ist, ist der Wagen schnell; wo sie fällt, ist die Geschwindigkeit negativ.'
  },

  brakeWay: {
    en: 'A cart drives at {v} m/s and brakes with {a} m/s². How many metres before the wall must it start to brake, to stop just in front of it?',
    nl: 'Een karretje rijdt {v} m/s en remt met {a} m/s². Hoeveel meter voor de muur moet het beginnen remmen om er net voor te stoppen?',
    fr: 'Un chariot roule à {v} m/s et freine à {a} m/s². À combien de mètres du mur doit-il commencer à freiner pour s’arrêter juste devant ?',
    de: 'Ein Wagen fährt {v} m/s und bremst mit {a} m/s². Wie viele Meter vor der Wand muss er anfangen zu bremsen, um knapp davor zu stehen?'
  },
  brakeWayHint: {
    en: 'It takes v ÷ a seconds to stop. On average the cart then drives half of its speed. Together: s = v² ÷ (2 × a).',
    nl: 'Stoppen duurt v ÷ a seconden. Gemiddeld rijdt het karretje dan de helft van zijn snelheid. Samen: s = v² ÷ (2 × a).',
    fr: 'L’arrêt prend v ÷ a secondes, à la moitié de la vitesse en moyenne. Donc : s = v² ÷ (2 × a).',
    de: 'Das Anhalten dauert v ÷ a Sekunden, im Schnitt mit halber Geschwindigkeit. Zusammen: s = v² ÷ (2 × a).'
  },
  brakeReact: {
    en: 'A car drives {km} km/h. The driver reacts after {r} s and then brakes with {a} m/s². How far before the wall must the driver see it, to stop just in time?',
    nl: 'Een auto rijdt {km} km/h. De bestuurder reageert na {r} s en remt dan met {a} m/s². Op hoeveel meter moet de bestuurder de muur zien om net op tijd te stoppen?',
    fr: 'Une voiture roule à {km} km/h. Le conducteur réagit après {r} s, puis freine à {a} m/s². À quelle distance doit-il voir le mur pour s’arrêter juste à temps ?',
    de: 'Ein Auto fährt {km} km/h. Nach {r} s Reaktionszeit bremst es mit {a} m/s². In welcher Entfernung muss man die Wand sehen, um gerade noch anzuhalten?'
  },
  brakeReactHint: {
    en: 'First go to m/s: divide by {k}. While reacting the car drives on at full speed: v × t. Then add the braking distance v² ÷ (2 × a).',
    nl: 'Reken eerst om naar m/s: deel door {k}. Tijdens het reageren rijdt de auto gewoon door: v × t. Tel daar de remweg v² ÷ (2 × a) bij.',
    fr: 'Passez d’abord en m/s : divisez par {k}. Pendant la réaction, la voiture continue : v × t. Ajoutez la distance de freinage v² ÷ (2 × a).',
    de: 'Rechne zuerst in m/s um: Teile durch {k}. In der Reaktionszeit fährt das Auto weiter: v × t. Dazu kommt der Bremsweg v² ÷ (2 × a).'
  },
  brakeHard: {
    en: 'A car drives {km} km/h when the driver sees a wall at {s} m. The driver reacts after {r} s. With which deceleration does the car stop just in front of it?',
    nl: 'Een auto rijdt {km} km/h als de bestuurder op {s} m een muur ziet. De bestuurder reageert na {r} s. Met welke vertraging stopt de auto er net voor?',
    fr: 'Une voiture roule à {km} km/h quand le conducteur voit un mur à {s} m. Il réagit après {r} s. Quelle décélération arrête la voiture juste devant ?',
    de: 'Ein Auto fährt {km} km/h, als in {s} m eine Wand auftaucht. Die Reaktionszeit ist {r} s. Mit welcher Verzögerung hält das Auto knapp davor?'
  },
  brakeHardHint: {
    en: 'Go to m/s and take the distance v × t of the reaction off the {s} m. What is left is the braking distance: a = v² ÷ (2 × s).',
    nl: 'Reken om naar m/s en trek de reactieweg v × t af van de {s} m. Wat overblijft is de remweg: a = v² ÷ (2 × s).',
    fr: 'Passez en m/s et retirez la distance de réaction v × t des {s} m. Le reste est la distance de freinage : a = v² ÷ (2 × s).',
    de: 'Rechne in m/s um und ziehe den Reaktionsweg v × t von den {s} m ab. Der Rest ist der Bremsweg: a = v² ÷ (2 × s).'
  },
  brakeSlope: {
    en: 'A car drives {km} km/h down a road that slopes {angle}°. With locked wheels μ = {mu} (g = {g} m/s²). How many metres before the wall must it brake?',
    nl: 'Een auto rijdt {km} km/h bergaf op een weg met een helling van {angle}°. Met geblokkeerde wielen is μ = {mu} (g = {g} m/s²). Hoeveel meter voor de muur moet hij remmen?',
    fr: 'Une voiture descend à {km} km/h une route inclinée de {angle}°. Roues bloquées, μ = {mu} (g = {g} m/s²). À combien de mètres du mur doit-elle freiner ?',
    de: 'Ein Auto fährt mit {km} km/h eine Straße mit {angle}° Gefälle hinunter. Bei blockierten Rädern ist μ = {mu} (g = {g} m/s²). Wie viele Meter vor der Wand muss es bremsen?'
  },
  brakeSlopeHint: {
    en: 'Friction brakes with μ × g × cos α, but the weight pushes on with g × sin α. The difference is the deceleration. Then s = v² ÷ (2 × a).',
    nl: 'De wrijving remt met μ × g × cos α, maar het gewicht duwt met g × sin α. Het verschil is de vertraging. Daarna s = v² ÷ (2 × a).',
    fr: 'Le frottement freine avec μ × g × cos α, mais le poids pousse avec g × sin α. La différence est la décélération. Ensuite s = v² ÷ (2 × a).',
    de: 'Die Reibung bremst mit μ × g × cos α, aber das Gewicht schiebt mit g × sin α. Der Unterschied ist die Verzögerung. Dann s = v² ÷ (2 × a).'
  },
  stopHigh: { en: 'Too much: it stops too early.', nl: 'Te veel: het stopt te vroeg.', fr: 'Trop : l’arrêt vient trop tôt.', de: 'Zu viel: Es hält zu früh.' },
  stopLow: { en: 'Too little: it hits the wall.', nl: 'Te weinig: het botst tegen de muur.', fr: 'Trop peu : il heurte le mur.', de: 'Zu wenig: Es prallt gegen die Wand.' },

  upHigh: {
    en: 'A ball leaves straight up at {v} m/s (g = {g} m/s²). How high must the bell hang, so that the ball only just touches it?',
    nl: 'Een bal vertrekt recht omhoog met {v} m/s (g = {g} m/s²). Hoe hoog moet de bel hangen zodat de bal ze net raakt?',
    fr: 'Une balle part à la verticale à {v} m/s (g = {g} m/s²). À quelle hauteur accrocher la cloche pour que la balle la touche à peine ?',
    de: 'Ein Ball fliegt mit {v} m/s senkrecht nach oben (g = {g} m/s²). Wie hoch muss die Glocke hängen, damit der Ball sie gerade berührt?'
  },
  upHighHint: {
    en: 'At the top the speed is 0. From v² = 2 × g × h follows h = v² ÷ (2 × g).',
    nl: 'Bovenaan is de snelheid 0. Uit v² = 2 × g × h volgt h = v² ÷ (2 × g).',
    fr: 'Au sommet, la vitesse est nulle. De v² = 2 × g × h vient h = v² ÷ (2 × g).',
    de: 'Ganz oben ist die Geschwindigkeit 0. Aus v² = 2 × g × h folgt h = v² ÷ (2 × g).'
  },
  bellHighHigh: { en: 'Too high: the ball does not reach the bell.', nl: 'Te hoog: de bal haalt de bel niet.', fr: 'Trop haut : la balle n’atteint pas la cloche.', de: 'Zu hoch: Der Ball erreicht die Glocke nicht.' },
  bellHighLow: { en: 'Too low: the ball flies on.', nl: 'Te laag: de bal vliegt verder.', fr: 'Trop bas : la balle continue.', de: 'Zu niedrig: Der Ball fliegt weiter.' },
  upSpeed: {
    en: 'A bell hangs {h} m high (g = {g} m/s²). At which speed must the ball leave straight up to only just touch it?',
    nl: 'Een bel hangt {h} m hoog (g = {g} m/s²). Met welke snelheid moet de bal recht omhoog vertrekken om ze net te raken?',
    fr: 'Une cloche est à {h} m de haut (g = {g} m/s²). À quelle vitesse la balle doit-elle partir vers le haut pour la toucher à peine ?',
    de: 'Eine Glocke hängt {h} m hoch (g = {g} m/s²). Mit welcher Geschwindigkeit muss der Ball senkrecht starten, um sie gerade zu berühren?'
  },
  upSpeedHint: {
    en: 'At the top the speed is 0, so v² = 2 × g × h. Take the square root.',
    nl: 'Bovenaan is de snelheid 0, dus v² = 2 × g × h. Neem daar de wortel van.',
    fr: 'Au sommet, la vitesse est nulle, donc v² = 2 × g × h. Prenez la racine carrée.',
    de: 'Oben ist die Geschwindigkeit 0, also v² = 2 × g × h. Ziehe daraus die Wurzel.'
  },
  bellSpeedHigh: { en: 'Too fast: the ball flies on.', nl: 'Te snel: de bal vliegt verder.', fr: 'Trop vite : la balle continue.', de: 'Zu schnell: Der Ball fliegt weiter.' },
  bellSpeedLow: { en: 'Too slow: the ball does not reach the bell.', nl: 'Te traag: de bal haalt de bel niet.', fr: 'Trop lent : la balle n’atteint pas la cloche.', de: 'Zu langsam: Der Ball erreicht die Glocke nicht.' },
  upLong: {
    en: 'A ball leaves straight up at {v} m/s (g = {g} m/s²). After how many seconds must the glove close to catch it on the ground?',
    nl: 'Een bal vertrekt recht omhoog met {v} m/s (g = {g} m/s²). Na hoeveel seconden moet de handschoen dichtgaan om hem op de grond te vangen?',
    fr: 'Une balle part à la verticale à {v} m/s (g = {g} m/s²). Après combien de secondes le gant doit-il se fermer pour l’attraper au sol ?',
    de: 'Ein Ball fliegt mit {v} m/s senkrecht nach oben (g = {g} m/s²). Nach wie vielen Sekunden muss der Handschuh zugehen, um ihn am Boden zu fangen?'
  },
  upLongHint: {
    en: 'Going up takes v ÷ g seconds. Coming down takes just as long.',
    nl: 'Naar boven duurt v ÷ g seconden. Naar beneden duurt even lang.',
    fr: 'La montée dure v ÷ g secondes. La descente dure autant.',
    de: 'Der Weg nach oben dauert v ÷ g Sekunden. Nach unten dauert es genauso lange.'
  },
  upLongHigh: {
    en: 'A ball goes straight up and reaches {h} m (g = {g} m/s²). After how many seconds must the glove close to catch it on the ground?',
    nl: 'Een bal gaat recht omhoog en haalt {h} m (g = {g} m/s²). Na hoeveel seconden moet de handschoen dichtgaan om hem op de grond te vangen?',
    fr: 'Une balle monte à la verticale jusqu’à {h} m (g = {g} m/s²). Après combien de secondes le gant doit-il se fermer pour l’attraper au sol ?',
    de: 'Ein Ball fliegt senkrecht nach oben und erreicht {h} m (g = {g} m/s²). Nach wie vielen Sekunden muss der Handschuh zugehen, um ihn am Boden zu fangen?'
  },
  upLongHighHint: {
    en: 'Falling from {h} m takes √(2 × h ÷ g) seconds. Going up takes just as long.',
    nl: 'Vallen van {h} m duurt √(2 × h ÷ g) seconden. Naar boven duurt even lang.',
    fr: 'Tomber de {h} m prend √(2 × h ÷ g) secondes. La montée dure autant.',
    de: 'Der Fall aus {h} m dauert √(2 × h ÷ g) Sekunden. Nach oben dauert es genauso lange.'
  },
  upRoof: {
    en: 'From the edge of a roof at {h} m a ball leaves straight up at {v} m/s (g = {g} m/s²). After how many seconds must the glove on the ground close?',
    nl: 'Vanaf de rand van een dak op {h} m vertrekt een bal recht omhoog met {v} m/s (g = {g} m/s²). Na hoeveel seconden moet de handschoen op de grond dichtgaan?',
    fr: 'Du bord d’un toit à {h} m, une balle part vers le haut à {v} m/s (g = {g} m/s²). Après combien de secondes le gant au sol doit-il se fermer ?',
    de: 'Von einer Dachkante in {h} m Höhe fliegt ein Ball mit {v} m/s senkrecht nach oben (g = {g} m/s²). Nach wie vielen Sekunden muss der Handschuh am Boden zugehen?'
  },
  upRoofHint: {
    en: 'The height is h + v × t − ½ × g × t². On the ground that is 0. Solve the quadratic equation.',
    nl: 'De hoogte is h + v × t − ½ × g × t². Op de grond is die 0. Los de vierkantsvergelijking op.',
    fr: 'La hauteur est h + v × t − ½ × g × t². Au sol, elle vaut 0. Résolvez l’équation du second degré.',
    de: 'Die Höhe ist h + v × t − ½ × g × t². Am Boden ist sie 0. Löse die quadratische Gleichung.'
  },

  circleTurn: {
    en: 'The mint dot sits {r} m from the middle and does one turn in {s} s. How fast does it move?',
    nl: 'De munten stip zit op {r} m van het midden en doet één toer in {s} s. Wat is haar omtreksnelheid?',
    fr: 'Le point menthe est à {r} m du centre et fait un tour en {s} s. Quelle est sa vitesse ?',
    de: 'Der mintgrüne Punkt ist {r} m von der Mitte entfernt und braucht für eine Umdrehung {s} s. Wie groß ist seine Bahngeschwindigkeit?'
  },
  circleTurnHint: {
    en: 'In one turn the dot covers the circumference: 2 × π × r. Divide by the time of one turn.',
    nl: 'In één toer legt de stip de omtrek af: 2 × π × r. Deel door de tijd van één toer.',
    fr: 'En un tour, le point parcourt la circonférence : 2 × π × r. Divisez par la durée d’un tour.',
    de: 'Bei einer Umdrehung legt der Punkt den Umfang zurück: 2 × π × r. Teile durch die Umlaufzeit.'
  },
  circleOmega: {
    en: 'A wheel with a radius of {r} m does {n} turns per minute. What is its angular speed?',
    nl: 'Een wiel met een straal van {r} m doet {n} toeren per minuut. Wat is de hoeksnelheid?',
    fr: 'Une roue de {r} m de rayon fait {n} tours par minute. Quelle est sa vitesse angulaire ?',
    de: 'Ein Rad mit {r} m Radius macht {n} Umdrehungen pro Minute. Wie groß ist die Winkelgeschwindigkeit?'
  },
  circleOmegaHint: {
    en: 'One turn is 2 × π rad. First work out how many turns it does per second. You do not need the radius.',
    nl: 'Eén toer is 2 × π rad. Bereken eerst hoeveel toeren het per seconde doet. De straal heb je niet nodig.',
    fr: 'Un tour vaut 2 × π rad. Calculez d’abord le nombre de tours par seconde. Le rayon ne sert pas.',
    de: 'Eine Umdrehung ist 2 × π rad. Berechne zuerst die Umdrehungen pro Sekunde. Den Radius brauchst du nicht.'
  },
  circleSpeed: {
    en: 'A wheel with a radius of {r} m does {n} turns per minute. How fast does a point on the edge move?',
    nl: 'Een wiel met een straal van {r} m doet {n} toeren per minuut. Wat is de omtreksnelheid van een punt op de rand?',
    fr: 'Une roue de {r} m de rayon fait {n} tours par minute. Quelle est la vitesse d’un point du bord ?',
    de: 'Ein Rad mit {r} m Radius macht {n} Umdrehungen pro Minute. Wie schnell bewegt sich ein Punkt am Rand?'
  },
  circleSpeedHint: {
    en: 'First the angular speed: ω = 2 × π × n, with n in turns per second. Then v = ω × r.',
    nl: 'Eerst de hoeksnelheid: ω = 2 × π × n, met n in toeren per seconde. Daarna v = ω × r.',
    fr: 'D’abord la vitesse angulaire : ω = 2 × π × n, avec n en tours par seconde. Ensuite v = ω × r.',
    de: 'Zuerst die Winkelgeschwindigkeit: ω = 2 × π × n, mit n in Umdrehungen pro Sekunde. Dann v = ω × r.'
  },
  circleWheel: {
    en: 'A bicycle rides {km} km/h. Its wheels are {d} cm across. How many turns per minute do they make?',
    nl: 'Een fiets rijdt {km} km/h. De wielen hebben een diameter van {d} cm. Hoeveel toeren per minuut maken ze?',
    fr: 'Un vélo roule à {km} km/h. Ses roues ont un diamètre de {d} cm. Combien de tours par minute font-elles ?',
    de: 'Ein Fahrrad fährt {km} km/h. Die Räder haben {d} cm Durchmesser. Wie viele Umdrehungen pro Minute machen sie?'
  },
  circleWheelHint: {
    en: 'The edge of the wheel goes as fast as the bicycle. Divide the speed in m/s by the circumference π × d in m: that gives turns per second.',
    nl: 'De rand van het wiel gaat even snel als de fiets. Deel de snelheid in m/s door de omtrek π × d in m: dat geeft toeren per seconde.',
    fr: 'Le bord de la roue va aussi vite que le vélo. Divisez la vitesse en m/s par la circonférence π × d en m : cela donne des tours par seconde.',
    de: 'Der Rand des Rades ist so schnell wie das Fahrrad. Teile die Geschwindigkeit in m/s durch den Umfang π × d in m: Das gibt Umdrehungen pro Sekunde.'
  },
  spinHigh: { en: 'Too much: your dot runs ahead.', nl: 'Te veel: jouw stip loopt voorop.', fr: 'Trop : votre point prend de l’avance.', de: 'Zu viel: Dein Punkt läuft voraus.' },
  spinLow: { en: 'Too little: your dot falls behind.', nl: 'Te weinig: jouw stip blijft achter.', fr: 'Trop peu : votre point prend du retard.', de: 'Zu wenig: Dein Punkt bleibt zurück.' },
  circleBend: {
    en: 'A flat bend has a radius of {r} m and μ = {mu} between tyres and road (g = {g} m/s²). What is the highest speed at which a car stays on its line?',
    nl: 'Een vlakke bocht heeft een straal van {r} m en μ = {mu} tussen banden en weg (g = {g} m/s²). Wat is de hoogste snelheid waarbij een auto op zijn lijn blijft?',
    fr: 'Un virage plat a un rayon de {r} m et μ = {mu} entre pneus et route (g = {g} m/s²). À quelle vitesse maximale une voiture garde-t-elle sa trajectoire ?',
    de: 'Eine flache Kurve hat {r} m Radius und μ = {mu} zwischen Reifen und Straße (g = {g} m/s²). Mit welcher Höchstgeschwindigkeit bleibt ein Auto gerade noch in der Spur?'
  },
  circleBendHint: {
    en: 'Going round takes a force m × v² ÷ r towards the middle. Friction can give at most μ × m × g. The mass drops out: v = √(μ × g × r).',
    nl: 'Een bocht vraagt een kracht m × v² ÷ r naar het midden. De wrijving levert hoogstens μ × m × g. De massa valt weg: v = √(μ × g × r).',
    fr: 'Tourner demande une force m × v² ÷ r vers le centre. Le frottement donne au plus μ × m × g. La masse disparaît : v = √(μ × g × r).',
    de: 'Die Kurve braucht eine Kraft m × v² ÷ r zur Mitte. Die Reibung liefert höchstens μ × m × g. Die Masse fällt weg: v = √(μ × g × r).'
  },
  bendHigh: { en: 'Too fast: the car slides out of the bend.', nl: 'Te snel: de auto schuift uit de bocht.', fr: 'Trop vite : la voiture sort du virage.', de: 'Zu schnell: Das Auto rutscht aus der Kurve.' },
  bendLow: { en: 'Safe, but it can go faster.', nl: 'Veilig, maar het kan sneller.', fr: 'C’est sûr, mais on peut aller plus vite.', de: 'Sicher, aber es geht schneller.' },

  gloveHigh: { en: 'Too late: the ball is already on the ground.', nl: 'Te laat: de bal ligt al op de grond.', fr: 'Trop tard : la balle est déjà au sol.', de: 'Zu spät: Der Ball liegt schon am Boden.' },
  gloveLow: { en: 'Too early: the ball is still in the air.', nl: 'Te vroeg: de bal is nog in de lucht.', fr: 'Trop tôt : la balle est encore en l’air.', de: 'Zu früh: Der Ball ist noch in der Luft.' },
  upAt: {
    en: 'A ball leaves straight up at {v} m/s (g = {g} m/s²). How fast does it still go when it passes the sensor at {h} m?',
    nl: 'Een bal vertrekt recht omhoog met {v} m/s (g = {g} m/s²). Hoe snel gaat hij nog als hij voorbij de sensor op {h} m komt?',
    fr: 'Une balle part à la verticale à {v} m/s (g = {g} m/s²). Quelle est encore sa vitesse au passage du capteur, à {h} m ?',
    de: 'Ein Ball fliegt mit {v} m/s senkrecht nach oben (g = {g} m/s²). Wie schnell ist er noch, wenn er am Sensor in {h} m Höhe vorbeikommt?'
  },
  upAtHint: {
    en: 'On the way up, v² gets smaller by 2 × g × h. Take the square root of what is left.',
    nl: 'Op weg naar boven wordt v² kleiner met 2 × g × h. Neem de wortel van wat overblijft.',
    fr: 'En montant, v² diminue de 2 × g × h. Prenez la racine carrée de ce qui reste.',
    de: 'Auf dem Weg nach oben wird v² um 2 × g × h kleiner. Ziehe die Wurzel aus dem Rest.'
  },
  sensorHigh: { en: 'The ball goes slower than that.', nl: 'De bal gaat trager dan dat.', fr: 'La balle va moins vite.', de: 'Der Ball ist langsamer.' },
  sensorLow: { en: 'The ball goes faster than that.', nl: 'De bal gaat sneller dan dat.', fr: 'La balle va plus vite.', de: 'Der Ball ist schneller.' }
};
