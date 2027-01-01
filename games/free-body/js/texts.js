/*
  Set it free, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words of this game, in four languages. Words that all games share are in language.js, and those
  of the physics games for school in lab-texts.js. Names between braces are filled in by the game: keep them.
  F_A is shown as an F with a small A below it.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Set it free', nl: 'Maak het vrij', fr: 'Isolez le corps', de: 'Schneide es frei' },

  // The topics
  isolate: { en: 'Which forces?', nl: 'Vrijmaken', fr: 'Isoler', de: 'Freischneiden' },
  supports: { en: 'Supports', nl: 'Steunpunten', fr: 'Appuis', de: 'Auflager' },
  turn: { en: 'Moment', nl: 'Moment', fr: 'Moment', de: 'Moment' },
  lean: { en: 'Cranes and ladders', nl: 'Kraan en ladder', fr: 'Grue et échelle', de: 'Kran und Leiter' },
  centre: { en: 'Centre of gravity', nl: 'Zwaartepunt', fr: 'Centre de gravité', de: 'Schwerpunkt' },

  ruleTest: {
    en: 'Set a body free from everything around it and replace that by forces. Pick the forces or work them out, and tap Test it. The body then stands only on your forces.',
    nl: 'Maak een voorwerp los van alles eromheen en vervang dat door krachten. Kies de krachten of bereken ze, en tik op Test het. Het voorwerp steunt dan alleen op jouw krachten.',
    fr: 'Isolez un corps de tout ce qui l’entoure et remplacez-le par des forces. Choisissez ou calculez les forces, puis touchez Tester. Le corps ne tient alors que par vos forces.',
    de: 'Löse einen Körper von allem, was ihn umgibt, und ersetze es durch Kräfte. Wähle oder berechne die Kräfte und tippe auf Testen. Der Körper steht dann nur auf deinen Kräften.'
  },

  // Which forces act? A question, and what the right answer is
  isolateHint: {
    en: 'First the weight, always straight down. Then go around the body: everything that touches it can push, pull or rub. Nothing else gives a force, and moving is not a force.',
    nl: 'Eerst het gewicht, altijd recht naar beneden. Ga daarna rond het voorwerp: alles wat het raakt, kan duwen, trekken of wrijven. Iets anders geeft geen kracht, en bewegen is geen kracht.',
    fr: 'D’abord le poids, toujours vers le bas. Faites ensuite le tour du corps : tout ce qui le touche peut pousser, tirer ou frotter. Rien d’autre ne donne de force, et le mouvement n’est pas une force.',
    de: 'Zuerst das Gewicht, immer senkrecht nach unten. Geh dann um den Körper herum: Alles, was ihn berührt, kann drücken, ziehen oder reiben. Sonst gibt es keine Kraft, und Bewegung ist keine Kraft.'
  },
  tooMany: { en: 'There is a force too many.', nl: 'Er staat een kracht te veel.', fr: 'Il y a une force de trop.', de: 'Eine Kraft ist zu viel.' },
  tooFew: { en: 'A force is missing.', nl: 'Er ontbreekt een kracht.', fr: 'Il manque une force.', de: 'Es fehlt eine Kraft.' },
  bothWrong: {
    en: 'One force is missing and another does not belong there.',
    nl: 'Er ontbreekt een kracht en er staat er een te veel.',
    fr: 'Il manque une force et une autre est de trop.',
    de: 'Eine Kraft fehlt und eine andere gehört nicht dazu.'
  },
  freeBox: {
    en: 'A box stands still on the floor. Tap all forces that act on the box.',
    nl: 'Een doos staat stil op de vloer. Tik alle krachten aan die op de doos werken.',
    fr: 'Une caisse est immobile sur le sol. Touchez toutes les forces qui agissent sur la caisse.',
    de: 'Eine Kiste steht still auf dem Boden. Tippe alle Kräfte an, die auf die Kiste wirken.'
  },
  freeBoxWhy: {
    en: 'The weight and the normal force of the floor. Nothing pushes sideways.',
    nl: 'Het gewicht en de normaalkracht van de vloer. Niets duwt opzij.',
    fr: 'Le poids et la force normale du sol. Rien ne pousse de côté.',
    de: 'Das Gewicht und die Normalkraft des Bodens. Nichts drückt zur Seite.'
  },
  freeLamp: {
    en: 'A lamp hangs still on a cable. Tap all forces that act on the lamp.',
    nl: 'Een lamp hangt stil aan een kabel. Tik alle krachten aan die op de lamp werken.',
    fr: 'Une lampe pend, immobile, à un câble. Touchez toutes les forces qui agissent sur la lampe.',
    de: 'Eine Lampe hängt still an einem Kabel. Tippe alle Kräfte an, die auf die Lampe wirken.'
  },
  freeLampWhy: {
    en: 'The weight and the pull of the cable. A cable can only pull.',
    nl: 'Het gewicht en de spankracht van de kabel. Een kabel kan alleen trekken.',
    fr: 'Le poids et la tension du câble. Un câble ne peut que tirer.',
    de: 'Das Gewicht und die Seilkraft. Ein Seil kann nur ziehen.'
  },
  freeSled: {
    en: 'A box is pulled over a rough floor at a constant speed. Tap all forces that act on the box.',
    nl: 'Een doos wordt met constante snelheid over een ruwe vloer getrokken. Tik alle krachten aan die op de doos werken.',
    fr: 'Une caisse est tirée à vitesse constante sur un sol rugueux. Touchez toutes les forces qui agissent sur la caisse.',
    de: 'Eine Kiste wird mit konstanter Geschwindigkeit über rauen Boden gezogen. Tippe alle Kräfte an, die auf die Kiste wirken.'
  },
  freeSledWhy: {
    en: 'Weight, normal force, pull and friction. The speed is constant, so pull and friction are equally large.',
    nl: 'Gewicht, normaalkracht, trekkracht en wrijving. De snelheid is constant, dus trekkracht en wrijving zijn even groot.',
    fr: 'Poids, force normale, traction et frottement. La vitesse est constante, donc traction et frottement sont égaux.',
    de: 'Gewicht, Normalkraft, Zugkraft und Reibung. Die Geschwindigkeit ist konstant, also sind Zugkraft und Reibung gleich groß.'
  },
  freeSlope: {
    en: 'A box stands still on a rough slope. Tap all forces that act on the box.',
    nl: 'Een doos staat stil op een ruwe helling. Tik alle krachten aan die op de doos werken.',
    fr: 'Une caisse est immobile sur une pente rugueuse. Touchez toutes les forces qui agissent sur la caisse.',
    de: 'Eine Kiste steht still auf einer rauen Schräge. Tippe alle Kräfte an, die auf die Kiste wirken.'
  },
  freeSlopeWhy: {
    en: 'The weight straight down, the normal force square to the slope, and the friction up the slope.',
    nl: 'Het gewicht recht naar beneden, de normaalkracht loodrecht op de helling, en de wrijving de helling op.',
    fr: 'Le poids vers le bas, la force normale perpendiculaire à la pente, et le frottement vers le haut de la pente.',
    de: 'Das Gewicht senkrecht nach unten, die Normalkraft senkrecht zur Schräge und die Reibung die Schräge hinauf.'
  },
  freeBeam: {
    en: 'A light beam rests on a hinge and a roller. Its own weight does not count. Tap all forces that act on the beam.',
    nl: 'Een lichte balk ligt op een scharnier en een rol. Zijn eigen gewicht telt niet mee. Tik alle krachten aan die op de balk werken.',
    fr: 'Une poutre légère repose sur une articulation et un rouleau. Son propre poids ne compte pas. Touchez toutes les forces qui agissent sur la poutre.',
    de: 'Ein leichter Balken liegt auf einem Festlager und einem Loslager. Sein Eigengewicht zählt nicht. Tippe alle Kräfte an, die auf den Balken wirken.'
  },
  freeBeamWhy: {
    en: 'The load and two upward forces. A hinge can push sideways, but here nothing asks for it.',
    nl: 'De last en twee krachten naar boven. Een scharnier kan ook opzij duwen, maar hier is dat niet nodig.',
    fr: 'La charge et deux forces vers le haut. Une articulation peut aussi pousser de côté, mais ici rien ne le demande.',
    de: 'Die Last und zwei Kräfte nach oben. Ein Festlager kann auch seitlich drücken, aber hier ist das nicht nötig.'
  },
  freeBeamAngle: {
    en: 'A slanted load pushes on a light beam with a hinge and a roller. Tap all forces that act on the beam.',
    nl: 'Een schuine last duwt op een lichte balk met een scharnier en een rol. Tik alle krachten aan die op de balk werken.',
    fr: 'Une charge oblique pousse sur une poutre légère avec une articulation et un rouleau. Touchez toutes les forces qui agissent sur la poutre.',
    de: 'Eine schräge Last drückt auf einen leichten Balken mit Fest- und Loslager. Tippe alle Kräfte an, die auf den Balken wirken.'
  },
  freeBeamAngleWhy: {
    en: 'The load also pushes sideways. Only the hinge can hold that: a roller just rolls along.',
    nl: 'De last duwt ook opzij. Alleen het scharnier kan dat tegenhouden: een rol rolt gewoon mee.',
    fr: 'La charge pousse aussi de côté. Seule l’articulation peut la retenir : un rouleau roule.',
    de: 'Die Last drückt auch zur Seite. Nur das Festlager kann das halten: Ein Loslager rollt einfach mit.'
  },
  freeWall: {
    en: 'A light beam is fixed in a wall. Tap everything that acts on the beam.',
    nl: 'Een lichte balk is ingeklemd in een muur. Tik alles aan wat op de balk werkt.',
    fr: 'Une poutre légère est encastrée dans un mur. Touchez tout ce qui agit sur la poutre.',
    de: 'Ein leichter Balken ist in einer Wand eingespannt. Tippe alles an, was auf den Balken wirkt.'
  },
  freeWallWhy: {
    en: 'The load, an upward force and a moment. Without that moment the beam would turn down.',
    nl: 'De last, een kracht naar boven en een moment. Zonder dat moment zou de balk naar beneden draaien.',
    fr: 'La charge, une force vers le haut et un moment. Sans ce moment, la poutre basculerait.',
    de: 'Die Last, eine Kraft nach oben und ein Moment. Ohne dieses Moment würde der Balken nach unten kippen.'
  },
  freeWallAngle: {
    en: 'A slanted load pushes on a light beam that is fixed in a wall. Tap everything that acts on the beam.',
    nl: 'Een schuine last duwt op een lichte balk die ingeklemd is in een muur. Tik alles aan wat op de balk werkt.',
    fr: 'Une charge oblique pousse sur une poutre légère encastrée dans un mur. Touchez tout ce qui agit sur la poutre.',
    de: 'Eine schräge Last drückt auf einen leichten Balken, der in einer Wand eingespannt ist. Tippe alles an, was auf den Balken wirkt.'
  },
  freeWallAngleWhy: {
    en: 'The wall gives all three: an upward force, a sideways force against the load, and a moment.',
    nl: 'De muur levert alle drie: een kracht naar boven, een kracht opzij tegen de last in, en een moment.',
    fr: 'Le mur donne les trois : une force vers le haut, une force de côté contre la charge, et un moment.',
    de: 'Die Wand liefert alle drei: eine Kraft nach oben, eine seitliche Kraft gegen die Last und ein Moment.'
  },
  freeLadder: {
    en: 'A ladder leans on a smooth wall and stands on a rough floor. Tap all forces that act on the ladder.',
    nl: 'Een ladder leunt tegen een gladde muur en staat op een ruwe vloer. Tik alle krachten aan die op de ladder werken.',
    fr: 'Une échelle s’appuie contre un mur lisse et sur un sol rugueux. Touchez toutes les forces qui agissent sur l’échelle.',
    de: 'Eine Leiter lehnt an einer glatten Wand und steht auf rauem Boden. Tippe alle Kräfte an, die auf die Leiter wirken.'
  },
  freeLadderWhy: {
    en: 'A smooth wall only pushes square to itself. The friction of the floor pushes the foot towards the wall.',
    nl: 'Een gladde muur duwt alleen loodrecht. De wrijving van de vloer duwt de voet naar de muur toe.',
    fr: 'Un mur lisse ne pousse que perpendiculairement. Le frottement du sol pousse le pied vers le mur.',
    de: 'Eine glatte Wand drückt nur senkrecht zu sich. Die Reibung des Bodens drückt den Fuß zur Wand.'
  },
  freeLadderPerson: {
    en: 'Somebody stands on a ladder against a smooth wall, on a rough floor. Tap all forces that act on the ladder.',
    nl: 'Iemand staat op een ladder tegen een gladde muur, op een ruwe vloer. Tik alle krachten aan die op de ladder werken.',
    fr: 'Quelqu’un se tient sur une échelle contre un mur lisse, sur un sol rugueux. Touchez toutes les forces qui agissent sur l’échelle.',
    de: 'Jemand steht auf einer Leiter an einer glatten Wand, auf rauem Boden. Tippe alle Kräfte an, die auf die Leiter wirken.'
  },
  freeLadderPersonWhy: {
    en: 'The person pushes down on the rung, next to the weight of the ladder. The wall and the floor do the rest.',
    nl: 'De persoon duwt de sport naar beneden, naast het gewicht van de ladder. De muur en de vloer doen de rest.',
    fr: 'La personne pousse l’échelon vers le bas, en plus du poids de l’échelle. Le mur et le sol font le reste.',
    de: 'Die Person drückt die Sprosse nach unten, zusätzlich zum Gewicht der Leiter. Wand und Boden machen den Rest.'
  },
  freeBoom: {
    en: 'A light boom hangs on a slanted cable and turns on a hinge. A load pulls on its end. Tap all forces that act on the boom.',
    nl: 'Een lichte giek hangt aan een schuine kabel en draait om een scharnier. Aan het einde trekt een last. Tik alle krachten aan die op de giek werken.',
    fr: 'Une flèche légère tient par un câble oblique et une articulation. Une charge tire à son extrémité. Touchez toutes les forces qui agissent sur la flèche.',
    de: 'Ein leichter Ausleger hängt an einem schrägen Seil und dreht sich um ein Gelenk. Am Ende zieht eine Last. Tippe alle Kräfte an, die auf den Ausleger wirken.'
  },
  freeBoomWhy: {
    en: 'The load, the pull along the cable, and the hinge that pushes the boom outwards. A hinge gives no moment.',
    nl: 'De last, de trekkracht volgens de kabel, en het scharnier dat de giek naar buiten duwt. Een scharnier geeft geen moment.',
    fr: 'La charge, la traction le long du câble, et l’articulation qui pousse la flèche vers l’extérieur. Une articulation ne donne pas de moment.',
    de: 'Die Last, der Zug entlang des Seils und das Gelenk, das den Ausleger nach außen drückt. Ein Gelenk gibt kein Moment.'
  },
  freeTruck: {
    en: 'A box stands loose on a truck that speeds up. It does not slip. Tap all forces that act on the box.',
    nl: 'Een doos staat los op een vrachtwagen die versnelt. Ze schuift niet. Tik alle krachten aan die op de doos werken.',
    fr: 'Une caisse est posée sur un camion qui accélère. Elle ne glisse pas. Touchez toutes les forces qui agissent sur la caisse.',
    de: 'Eine Kiste steht lose auf einem Lkw, der beschleunigt. Sie rutscht nicht. Tippe alle Kräfte an, die auf die Kiste wirken.'
  },
  freeTruckWhy: {
    en: 'Only the friction pushes the box forwards, so that it speeds up too. Nothing pushes it back.',
    nl: 'Alleen de wrijving duwt de doos vooruit, zodat ze mee versnelt. Niets duwt haar naar achteren.',
    fr: 'Seul le frottement pousse la caisse vers l’avant et la fait accélérer. Rien ne la pousse vers l’arrière.',
    de: 'Nur die Reibung schiebt die Kiste nach vorn, sodass sie mit beschleunigt. Nichts drückt sie nach hinten.'
  },
  freeSwing: {
    en: 'A ball swings on a rope. Tap all forces that act on the ball.',
    nl: 'Een bal slingert aan een touw. Tik alle krachten aan die op de bal werken.',
    fr: 'Une balle se balance au bout d’une corde. Touchez toutes les forces qui agissent sur la balle.',
    de: 'Ein Ball schwingt an einem Seil. Tippe alle Kräfte an, die auf den Ball wirken.'
  },
  freeSwingWhy: {
    en: 'Only the weight and the rope. No force pulls it outwards or along: it moves because it was already moving.',
    nl: 'Alleen het gewicht en het touw. Geen kracht trekt hem naar buiten of vooruit: hij beweegt omdat hij al bewoog.',
    fr: 'Seulement le poids et la corde. Aucune force ne la tire vers l’extérieur ou vers l’avant : elle bouge parce qu’elle bougeait déjà.',
    de: 'Nur das Gewicht und das Seil. Keine Kraft zieht ihn nach außen oder vorwärts: Er bewegt sich, weil er sich schon bewegte.'
  },
  freeLift: {
    en: 'A lamp hangs in a lift that speeds up on its way up. Tap all forces that act on the lamp.',
    nl: 'Een lamp hangt in een lift die naar boven versnelt. Tik alle krachten aan die op de lamp werken.',
    fr: 'Une lampe pend dans un ascenseur qui accélère vers le haut. Touchez toutes les forces qui agissent sur la lampe.',
    de: 'Eine Lampe hängt in einem Aufzug, der nach oben beschleunigt. Tippe alle Kräfte an, die auf die Lampe wirken.'
  },
  freeLiftWhy: {
    en: 'The weight stays the same. The cable pulls harder than the weight, and that makes the lamp speed up.',
    nl: 'Het gewicht blijft gelijk. De kabel trekt harder dan het gewicht, en daardoor versnelt de lamp.',
    fr: 'Le poids reste le même. Le câble tire plus fort que le poids, et c’est ce qui fait accélérer la lampe.',
    de: 'Das Gewicht bleibt gleich. Das Seil zieht stärker als das Gewicht, und dadurch wird die Lampe schneller.'
  },

  // The forces of the supports
  beamOne: {
    en: 'A beam of {l} m rests on A and B. A load of {f} kN pushes at {a} m from A. Work out both reaction forces.',
    nl: 'Een balk van {l} m ligt op A en B. Een last van {f} kN duwt op {a} m van A. Bereken beide reactiekrachten.',
    fr: 'Une poutre de {l} m repose sur A et B. Une charge de {f} kN pousse à {a} m de A. Calculez les deux réactions.',
    de: 'Ein Balken von {l} m liegt auf A und B. Eine Last von {f} kN drückt {a} m von A entfernt. Berechne beide Auflagerkräfte.'
  },
  beamOneHint: {
    en: 'Take the moments around A: F_B × {l} = {f} × {a}. Together the reactions carry the whole load.',
    nl: 'Neem de momenten rond A: F_B × {l} = {f} × {a}. Samen dragen de reacties de hele last.',
    fr: 'Prenez les moments autour de A : F_B × {l} = {f} × {a}. Ensemble, les réactions portent toute la charge.',
    de: 'Nimm die Momente um A: F_B × {l} = {f} × {a}. Zusammen tragen die Auflager die ganze Last.'
  },
  beamTwo: {
    en: 'A beam rests on A (left) and B, {l} m apart. It carries {f} kN at {a} m and {h} kN at {b} m from A. Work out both reaction forces.',
    nl: 'Een balk ligt op A (links) en B, {l} m uit elkaar. Hij draagt {f} kN op {a} m en {h} kN op {b} m van A. Bereken beide reactiekrachten.',
    fr: 'Une poutre repose sur A (à gauche) et B, distants de {l} m. Elle porte {f} kN à {a} m et {h} kN à {b} m de A. Calculez les deux réactions.',
    de: 'Ein Balken liegt auf A (links) und B im Abstand von {l} m. Er trägt {f} kN bei {a} m und {h} kN bei {b} m von A. Berechne beide Auflagerkräfte.'
  },
  beamTwoHint: {
    en: 'Around A every load turns with force × distance. F_B × {l} must be as large as those moments together.',
    nl: 'Rond A draait elke last met kracht × afstand. F_B × {l} moet even groot zijn als die momenten samen.',
    fr: 'Autour de A, chaque charge tourne avec force × distance. F_B × {l} doit égaler la somme de ces moments.',
    de: 'Um A dreht jede Last mit Kraft × Abstand. F_B × {l} muss so groß sein wie diese Momente zusammen.'
  },
  beamSpread: {
    en: 'A beam of {l} m on A and B carries {q} kN/m over its whole length, and {f} kN at {a} m from A. Work out both reaction forces.',
    nl: 'Een balk van {l} m op A en B draagt {q} kN/m over de hele lengte, en {f} kN op {a} m van A. Bereken beide reactiekrachten.',
    fr: 'Une poutre de {l} m sur A et B porte {q} kN/m sur toute sa longueur, et {f} kN à {a} m de A. Calculez les deux réactions.',
    de: 'Ein Balken von {l} m auf A und B trägt {q} kN/m auf der ganzen Länge und {f} kN bei {a} m von A. Berechne beide Auflagerkräfte.'
  },
  beamSpreadHint: {
    en: 'The spread load weighs {q} × {l} kN and works in the middle: each support carries half of it. Then add the single load.',
    nl: 'De verdeelde last weegt {q} × {l} kN en grijpt aan in het midden: elk steunpunt draagt de helft. Tel daar de puntlast bij.',
    fr: 'La charge répartie vaut {q} × {l} kN et agit au milieu : chaque appui en porte la moitié. Ajoutez la charge ponctuelle.',
    de: 'Die Streckenlast beträgt {q} × {l} kN und wirkt in der Mitte: Jedes Auflager trägt die Hälfte. Dazu kommt die Einzellast.'
  },
  beamAngle: {
    en: 'A force of {f} kN pushes at {angle}° on a beam of {l} m, at {a} m from A. A is a hinge, B a roller. Work out the reactions.',
    nl: 'Een kracht van {f} kN duwt onder {angle}° op een balk van {l} m, op {a} m van A. A is een scharnier, B een rol. Bereken de reacties.',
    fr: 'Une force de {f} kN pousse à {angle}° sur une poutre de {l} m, à {a} m de A. A est une articulation, B un rouleau. Calculez les réactions.',
    de: 'Eine Kraft von {f} kN drückt unter {angle}° auf einen Balken von {l} m, {a} m von A entfernt. A ist ein Festlager, B ein Loslager. Berechne die Auflagerkräfte.'
  },
  beamAngleHint: {
    en: 'Split the force: cos for the part along the beam, sin for the part square to it. Only the hinge holds the part along the beam.',
    nl: 'Ontbind de kracht: cos voor het deel volgens de balk, sin voor het deel loodrecht erop. Alleen het scharnier houdt het deel volgens de balk tegen.',
    fr: 'Décomposez la force : cos pour la partie le long de la poutre, sin pour la partie perpendiculaire. Seule l’articulation retient la partie le long de la poutre.',
    de: 'Zerlege die Kraft: cos für den Teil entlang des Balkens, sin für den senkrechten Teil. Nur das Festlager hält den Teil entlang des Balkens.'
  },
  beamWall: {
    en: 'A beam of {l} m is fixed in a wall. It carries {q} kN/m, and {f} kN at {a} m from the wall. Work out the reaction force and the moment in the wall.',
    nl: 'Een balk van {l} m is ingeklemd in een muur. Hij draagt {q} kN/m, en {f} kN op {a} m van de muur. Bereken de reactiekracht en het inklemmingsmoment.',
    fr: 'Une poutre de {l} m est encastrée dans un mur. Elle porte {q} kN/m, et {f} kN à {a} m du mur. Calculez la réaction et le moment d’encastrement.',
    de: 'Ein Balken von {l} m ist in einer Wand eingespannt. Er trägt {q} kN/m und {f} kN bei {a} m von der Wand. Berechne die Auflagerkraft und das Einspannmoment.'
  },
  beamWallHint: {
    en: 'The wall carries everything. For the moment the spread load works in its middle, at half of {l} m.',
    nl: 'De muur draagt alles. Voor het moment grijpt de verdeelde last aan in haar midden, op de helft van {l} m.',
    fr: 'Le mur porte tout. Pour le moment, la charge répartie agit en son milieu, à la moitié de {l} m.',
    de: 'Die Wand trägt alles. Für das Moment wirkt die Streckenlast in ihrer Mitte, bei der Hälfte von {l} m.'
  },

  // Moment
  turnMoment: {
    en: 'You push with {f} N on the end of a spanner of {cm} cm. How large is the moment on the bolt?',
    nl: 'Je duwt met {f} N op het uiteinde van een sleutel van {cm} cm. Hoe groot is het moment op de bout?',
    fr: 'Vous poussez avec {f} N au bout d’une clé de {cm} cm. Quel est le moment sur le boulon ?',
    de: 'Du drückst mit {f} N auf das Ende eines Schraubenschlüssels von {cm} cm. Wie groß ist das Moment auf die Schraube?'
  },
  turnMomentHint: {
    en: 'Moment = force × arm. Put the arm in metres.',
    nl: 'Moment = kracht × arm. Zet de arm om naar meter.',
    fr: 'Moment = force × bras de levier. Convertissez le bras en mètres.',
    de: 'Moment = Kraft × Hebelarm. Rechne den Arm in Meter um.'
  },
  turnForce: {
    en: 'A bolt must be tightened with {M} Nm. Your spanner is {cm} cm long. How hard do you push on the end?',
    nl: 'Een bout moet vast met {M} Nm. Je sleutel is {cm} cm lang. Hoe hard duw je op het uiteinde?',
    fr: 'Un boulon doit être serré à {M} Nm. Votre clé mesure {cm} cm. Avec quelle force poussez-vous au bout ?',
    de: 'Eine Schraube muss mit {M} Nm angezogen werden. Dein Schraubenschlüssel ist {cm} cm lang. Wie stark drückst du auf das Ende?'
  },
  turnForceHint: {
    en: 'Moment = force × arm, so force = moment ÷ arm. Put the arm in metres.',
    nl: 'Moment = kracht × arm, dus kracht = moment ÷ arm. Zet de arm om naar meter.',
    fr: 'Moment = force × bras, donc force = moment ÷ bras. Convertissez le bras en mètres.',
    de: 'Moment = Kraft × Arm, also Kraft = Moment ÷ Arm. Rechne den Arm in Meter um.'
  },
  turnAngle: {
    en: 'A bolt must be tightened with {M} Nm. You pull at an angle of {angle}° on a spanner of {cm} cm. How large must your force be?',
    nl: 'Een bout moet vast met {M} Nm. Je trekt onder een hoek van {angle}° aan een sleutel van {cm} cm. Hoe groot moet je kracht zijn?',
    fr: 'Un boulon doit être serré à {M} Nm. Vous tirez sous un angle de {angle}° sur une clé de {cm} cm. Quelle force faut-il ?',
    de: 'Eine Schraube muss mit {M} Nm angezogen werden. Du ziehst unter {angle}° an einem Schraubenschlüssel von {cm} cm. Wie groß muss deine Kraft sein?'
  },
  turnAngleHint: {
    en: 'Only the part of the force square to the spanner turns: M = r × F × sin α.',
    nl: 'Alleen het deel van de kracht loodrecht op de sleutel doet draaien: M = r × F × sin α.',
    fr: 'Seule la partie de la force perpendiculaire à la clé fait tourner : M = r × F × sin α.',
    de: 'Nur der Teil der Kraft senkrecht zum Schlüssel dreht: M = r × F × sin α.'
  },
  boltHigh: { en: 'Too much: the bolt breaks.', nl: 'Te veel: de bout breekt.', fr: 'Trop : le boulon casse.', de: 'Zu viel: Die Schraube bricht.' },
  boltLow: { en: 'Too little: the bolt stays loose.', nl: 'Te weinig: de bout blijft los.', fr: 'Trop peu : le boulon reste desserré.', de: 'Zu wenig: Die Schraube bleibt locker.' },
  turnSpring: {
    en: 'A torsion spring has C = {C} Nm/rad. Which moment turns it over {angle}°?',
    nl: 'Een torsieveer heeft C = {C} Nm/rad. Welk moment verdraait haar over {angle}°?',
    fr: 'Un ressort de torsion a C = {C} Nm/rad. Quel moment le tourne de {angle}° ?',
    de: 'Eine Drehfeder hat C = {C} Nm/rad. Welches Moment dreht sie um {angle}°?'
  },
  turnSpringHint: {
    en: 'M = C × φ, with φ in radians. 180° is π rad.',
    nl: 'M = C × φ, met φ in radialen. 180° is π rad.',
    fr: 'M = C × φ, avec φ en radians. 180° valent π rad.',
    de: 'M = C × φ, mit φ im Bogenmaß. 180° sind π rad.'
  },
  twistHigh: { en: 'Too much: it turns too far.', nl: 'Te veel: ze draait te ver.', fr: 'Trop : il tourne trop loin.', de: 'Zu viel: Sie dreht zu weit.' },
  twistLow: { en: 'Too little: it does not get that far.', nl: 'Te weinig: ze raakt niet zo ver.', fr: 'Trop peu : il ne va pas jusque-là.', de: 'Zu wenig: Sie kommt nicht so weit.' },
  turnBracket: {
    en: 'A bracket reaches {b} cm out from the wall and {h} cm up. {f} N pulls at {angle}° on its end. Which moment must the wall give?',
    nl: 'Een beugel steekt {b} cm uit de muur en {h} cm omhoog. Aan het uiteinde trekt {f} N onder {angle}°. Welk moment moet de muur leveren?',
    fr: 'Une équerre sort de {b} cm du mur et monte de {h} cm. {f} N tirent à {angle}° sur son extrémité. Quel moment le mur doit-il fournir ?',
    de: 'Ein Winkel ragt {b} cm aus der Wand und {h} cm nach oben. An seinem Ende ziehen {f} N unter {angle}°. Welches Moment muss die Wand liefern?'
  },
  turnBracketHint: {
    en: 'Varignon: split the force and add the moments of both parts. Down works with {b} cm, sideways with {h} cm.',
    nl: 'Varignon: ontbind de kracht en tel de momenten van beide delen op. Naar beneden werkt met {b} cm, opzij met {h} cm.',
    fr: 'Varignon : décomposez la force et ajoutez les moments des deux parties. Vers le bas avec {b} cm, de côté avec {h} cm.',
    de: 'Varignon: Zerlege die Kraft und addiere die Momente beider Teile. Nach unten wirkt mit {b} cm, seitlich mit {h} cm.'
  },
  holdHigh: { en: 'Too much: the bracket turns up.', nl: 'Te veel: de beugel draait omhoog.', fr: 'Trop : l’équerre se relève.', de: 'Zu viel: Der Winkel dreht nach oben.' },
  holdLow: {
    en: 'Too little: the bracket turns down.',
    nl: 'Te weinig: de beugel klapt naar beneden.',
    fr: 'Trop peu : l’équerre bascule vers le bas.',
    de: 'Zu wenig: Der Winkel klappt nach unten.'
  },
  turnDisc: {
    en: 'A clutch plate is squeezed on both sides, at a mean radius of {mm} mm. μ = {mu}. How hard must you squeeze to pass on {M} Nm?',
    nl: 'Een koppelingsplaat wordt langs twee kanten vastgeklemd, op een gemiddelde straal van {mm} mm. μ = {mu}. Hoe hard moet je klemmen om {M} Nm door te geven?',
    fr: 'Un disque d’embrayage est serré des deux côtés, à un rayon moyen de {mm} mm. μ = {mu}. Quelle force de serrage transmet {M} Nm ?',
    de: 'Eine Kupplungsscheibe wird beidseitig geklemmt, bei einem mittleren Radius von {mm} mm. μ = {mu}. Wie stark muss man klemmen, um {M} Nm zu übertragen?'
  },
  turnDiscHint: {
    en: 'Each side rubs with μ × F at the radius r. Two sides give M = 2 × μ × F × r.',
    nl: 'Elke kant wrijft met μ × F op de straal r. Twee kanten geven M = 2 × μ × F × r.',
    fr: 'Chaque côté frotte avec μ × F au rayon r. Les deux côtés donnent M = 2 × μ × F × r.',
    de: 'Jede Seite reibt mit μ × F am Radius r. Zwei Seiten geben M = 2 × μ × F × r.'
  },
  discHigh: {
    en: 'It holds, but you squeeze harder than needed.',
    nl: 'Het houdt, maar je klemt harder dan nodig.',
    fr: 'Ça tient, mais vous serrez plus que nécessaire.',
    de: 'Es hält, aber du klemmst stärker als nötig.'
  },
  discLow: { en: 'Too little: the plate slips.', nl: 'Te weinig: de plaat slipt.', fr: 'Trop peu : le disque patine.', de: 'Zu wenig: Die Scheibe rutscht durch.' },

  // Cranes and ladders
  craneFar: {
    en: 'A crane lifts {m} t at {a} m from the tower. How far on the other side must the counterweight of {c} t hang for balance?',
    nl: 'Een kraan hijst {m} t op {a} m van de toren. Hoe ver aan de andere kant moet het tegengewicht van {c} t hangen voor evenwicht?',
    fr: 'Une grue lève {m} t à {a} m de la tour. À quelle distance de l’autre côté faut-il suspendre le contrepoids de {c} t pour l’équilibre ?',
    de: 'Ein Kran hebt {m} t in {a} m Abstand vom Turm. Wie weit auf der anderen Seite muss das Gegengewicht von {c} t hängen, damit er im Gleichgewicht ist?'
  },
  craneFarHint: {
    en: 'Around the tower both moments must be equal: {m} × {a} = {c} × distance.',
    nl: 'Rond de toren moeten beide momenten gelijk zijn: {m} × {a} = {c} × afstand.',
    fr: 'Autour de la tour, les deux moments doivent être égaux : {m} × {a} = {c} × distance.',
    de: 'Um den Turm müssen beide Momente gleich sein: {m} × {a} = {c} × Abstand.'
  },
  craneMass: {
    en: 'A crane lifts {m} t at {a} m from the tower. The counterweight hangs at {b} m. How heavy must it be for balance?',
    nl: 'Een kraan hijst {m} t op {a} m van de toren. Het tegengewicht hangt op {b} m. Hoe zwaar moet het zijn voor evenwicht?',
    fr: 'Une grue lève {m} t à {a} m de la tour. Le contrepoids est à {b} m. Quelle doit être sa masse pour l’équilibre ?',
    de: 'Ein Kran hebt {m} t in {a} m Abstand vom Turm. Das Gegengewicht hängt bei {b} m. Wie schwer muss es für das Gleichgewicht sein?'
  },
  craneMassHint: {
    en: 'Around the tower both moments must be equal: {m} × {a} = mass × {b}.',
    nl: 'Rond de toren moeten beide momenten gelijk zijn: {m} × {a} = massa × {b}.',
    fr: 'Autour de la tour, les deux moments doivent être égaux : {m} × {a} = masse × {b}.',
    de: 'Um den Turm müssen beide Momente gleich sein: {m} × {a} = Masse × {b}.'
  },
  tipHigh: { en: 'Too much: it tips backwards.', nl: 'Te veel: hij kantelt achterover.', fr: 'Trop : elle bascule en arrière.', de: 'Zu viel: Er kippt nach hinten.' },
  tipLow: { en: 'Too little: it tips towards the load.', nl: 'Te weinig: hij kantelt naar de last.', fr: 'Trop peu : elle bascule vers la charge.', de: 'Zu wenig: Er kippt zur Last.' },
  ladder: {
    en: 'A ladder of {g} N leans on a smooth wall, {h} m high. Its foot stands {b} m from the wall. How hard does the wall push?',
    nl: 'Een ladder van {g} N leunt tegen een gladde muur, op {h} m hoogte. De voet staat {b} m van de muur. Hoe hard duwt de muur?',
    fr: 'Une échelle de {g} N s’appuie à {h} m de haut sur un mur lisse. Son pied est à {b} m du mur. Avec quelle force le mur pousse-t-il ?',
    de: 'Eine Leiter von {g} N lehnt in {h} m Höhe an einer glatten Wand. Ihr Fuß steht {b} m von der Wand. Wie stark drückt die Wand?'
  },
  ladderHint: {
    en: 'Take the moments around the foot. The weight works halfway, at half of {b} m. The wall pushes at {h} m high.',
    nl: 'Neem de momenten rond de voet. Het gewicht grijpt halverwege aan, op de helft van {b} m. De muur duwt op {h} m hoogte.',
    fr: 'Prenez les moments autour du pied. Le poids agit à mi-longueur, à la moitié de {b} m. Le mur pousse à {h} m de haut.',
    de: 'Nimm die Momente um den Fuß. Das Gewicht wirkt auf halber Länge, bei der Hälfte von {b} m. Die Wand drückt in {h} m Höhe.'
  },
  slipHigh: {
    en: 'Too much: the ladder tips off the wall.',
    nl: 'Te veel: de ladder kantelt van de muur weg.',
    fr: 'Trop : l’échelle bascule loin du mur.',
    de: 'Zu viel: Die Leiter kippt von der Wand weg.'
  },
  slipLow: { en: 'Too little: the ladder slides down.', nl: 'Te weinig: de ladder schuift weg.', fr: 'Trop peu : l’échelle glisse.', de: 'Zu wenig: Die Leiter rutscht weg.' },
  ladderPerson: {
    en: 'A ladder of {g} N leans on a smooth wall at {h} m high, foot {b} m from the wall. A person of {p} N stands {x} m from the foot, measured along the floor. How hard does the wall push, and which μ does the floor need at least?',
    nl: 'Een ladder van {g} N leunt op {h} m hoogte tegen een gladde muur, met de voet op {b} m. Een persoon van {p} N staat op {x} m van de voet, gemeten langs de vloer. Hoe hard duwt de muur, en welke μ heeft de vloer minstens nodig?',
    fr: 'Une échelle de {g} N s’appuie à {h} m de haut sur un mur lisse, pied à {b} m. Une personne de {p} N est à {x} m du pied, mesuré au sol. Quelle est la force du mur, et quel μ minimal faut-il au sol ?',
    de: 'Eine Leiter von {g} N lehnt in {h} m Höhe an einer glatten Wand, Fuß bei {b} m. Eine Person von {p} N steht {x} m vom Fuß, am Boden gemessen. Wie stark drückt die Wand, und welches μ braucht der Boden mindestens?'
  },
  ladderPersonHint: {
    en: 'Moments around the foot give the force of the wall. The friction is just as large. The floor carries both weights, and friction is at most μ × that force.',
    nl: 'Momenten rond de voet geven de kracht van de muur. De wrijving is even groot. De vloer draagt beide gewichten, en de wrijving is hoogstens μ × die kracht.',
    fr: 'Les moments autour du pied donnent la force du mur. Le frottement est aussi grand. Le sol porte les deux poids, et le frottement vaut au plus μ × cette force.',
    de: 'Die Momente um den Fuß geben die Kraft der Wand. Die Reibung ist genauso groß. Der Boden trägt beide Gewichte, und die Reibung ist höchstens μ × diese Kraft.'
  },
  boom: {
    en: 'A boom of {g} kN hangs level on a cable at {angle}°, fixed to its end. There hangs a load of {f} kN. How hard does the cable pull, and how hard does the hinge push sideways?',
    nl: 'Een giek van {g} kN hangt horizontaal aan een kabel onder {angle}°, vast aan het uiteinde. Daar hangt een last van {f} kN. Hoe hard trekt de kabel, en hoe hard duwt het scharnier opzij?',
    fr: 'Une flèche de {g} kN tient à l’horizontale par un câble à {angle}°, fixé à son extrémité, où pend une charge de {f} kN. Quelle est la tension du câble, et la poussée horizontale de l’articulation ?',
    de: 'Ein Ausleger von {g} kN hängt waagerecht an einem Seil unter {angle}°, das am Ende befestigt ist. Dort hängt eine Last von {f} kN. Wie stark zieht das Seil, und wie stark drückt das Gelenk seitlich?'
  },
  boomHint: {
    en: 'Take the moments around the hinge. The boom weighs in its middle, so half of it counts at the end. Only T × sin α holds it up, and T × cos α pushes on the hinge.',
    nl: 'Neem de momenten rond het scharnier. De giek weegt in haar midden, dus telt voor de helft aan het uiteinde. Alleen T × sin α houdt haar omhoog, en T × cos α duwt op het scharnier.',
    fr: 'Prenez les moments autour de l’articulation. La flèche pèse en son milieu, donc pour moitié au bout. Seul T × sin α la retient, et T × cos α pousse sur l’articulation.',
    de: 'Nimm die Momente um das Gelenk. Der Ausleger wiegt in seiner Mitte, zählt also am Ende zur Hälfte. Nur T × sin α hält ihn oben, und T × cos α drückt auf das Gelenk.'
  },

  // The centre of gravity
  centreTwo: {
    en: 'On the ends of a light rod of {l} m hang {m} kg (left) and {k} kg (right). How far from the left end must your finger support it?',
    nl: 'Op de uiteinden van een lichte staaf van {l} m staan {m} kg (links) en {k} kg (rechts). Op hoeveel meter van links moet je vinger de staaf steunen?',
    fr: 'Aux bouts d’une barre légère de {l} m se trouvent {m} kg (à gauche) et {k} kg (à droite). À quelle distance de la gauche faut-il la soutenir du doigt ?',
    de: 'Auf den Enden eines leichten Stabs von {l} m stehen {m} kg (links) und {k} kg (rechts). Wie weit vom linken Ende muss dein Finger ihn stützen?'
  },
  centreTwoHint: {
    en: 'Take the moments around the left end: all the mass together at x turns as hard as {k} kg at {l} m.',
    nl: 'Neem de momenten rond het linkeruiteinde: alle massa samen op x draait even hard als {k} kg op {l} m.',
    fr: 'Prenez les moments autour du bout gauche : toute la masse à x tourne autant que {k} kg à {l} m.',
    de: 'Nimm die Momente um das linke Ende: Die ganze Masse bei x dreht so stark wie {k} kg bei {l} m.'
  },
  centreTruck: {
    en: 'A truck carries {m} t at {a} m, {k} t at {b} m and {n} t at {c} m from the front of its bed. Where is the centre of gravity of the load?',
    nl: 'Een vrachtwagen draagt {m} t op {a} m, {k} t op {b} m en {n} t op {c} m van de voorkant van de laadbak. Waar ligt het zwaartepunt van de lading?',
    fr: 'Un camion porte {m} t à {a} m, {k} t à {b} m et {n} t à {c} m de l’avant du plateau. Où est le centre de gravité du chargement ?',
    de: 'Ein Lkw trägt {m} t bei {a} m, {k} t bei {b} m und {n} t bei {c} m von der Vorderkante der Ladefläche. Wo liegt der Schwerpunkt der Ladung?'
  },
  centreTruckHint: {
    en: 'Add up mass × distance for all loads, and divide by the total mass.',
    nl: 'Tel massa × afstand van alle lasten op, en deel door de totale massa.',
    fr: 'Additionnez masse × distance pour toutes les charges, et divisez par la masse totale.',
    de: 'Addiere Masse × Abstand für alle Lasten und teile durch die Gesamtmasse.'
  },
  centrePlate: {
    en: 'A flat plate in an L-shape, sizes in mm. Where is its centre of gravity, measured from the corner at the bottom left?',
    nl: 'Een vlakke plaat in L-vorm, maten in mm. Waar ligt het zwaartepunt, gemeten vanaf de hoek linksonder?',
    fr: 'Une plaque plane en L, cotes en mm. Où est son centre de gravité, mesuré depuis le coin en bas à gauche ?',
    de: 'Eine ebene L-förmige Platte, Maße in mm. Wo liegt ihr Schwerpunkt, gemessen von der Ecke unten links?'
  },
  centrePlateHint: {
    en: 'Cut the plate into two rectangles. Each one has its centre in its middle. Weigh them by their area.',
    nl: 'Verdeel de plaat in twee rechthoeken. Elk heeft zijn zwaartepunt in het midden. Weeg ze met hun oppervlakte.',
    fr: 'Découpez la plaque en deux rectangles. Chacun a son centre au milieu. Pondérez-les par leur aire.',
    de: 'Teile die Platte in zwei Rechtecke. Jedes hat seinen Schwerpunkt in der Mitte. Gewichte sie mit ihrer Fläche.'
  },
  centreHole: {
    en: 'A plate of {b} by {h} mm has a round hole of {d} mm, with its middle at {a} mm from the left. How far from the left is the centre of gravity?',
    nl: 'Een plaat van {b} op {h} mm heeft een rond gat van {d} mm, met het midden op {a} mm van links. Hoe ver van links ligt het zwaartepunt?',
    fr: 'Une plaque de {b} sur {h} mm a un trou rond de {d} mm, centré à {a} mm de la gauche. À quelle distance de la gauche est le centre de gravité ?',
    de: 'Eine Platte von {b} mal {h} mm hat ein rundes Loch von {d} mm mit der Mitte bei {a} mm von links. Wie weit von links liegt der Schwerpunkt?'
  },
  centreHoleHint: {
    en: 'Count the hole as a piece with a negative area: the whole plate minus the circle.',
    nl: 'Tel het gat als een stuk met een negatieve oppervlakte: de hele plaat min de cirkel.',
    fr: 'Comptez le trou comme une aire négative : la plaque entière moins le cercle.',
    de: 'Zähle das Loch als Stück mit negativer Fläche: die ganze Platte minus der Kreis.'
  },
  fingerHigh: { en: 'Too far: the left side tips down.', nl: 'Te ver: links kantelt naar beneden.', fr: 'Trop loin : la gauche bascule.', de: 'Zu weit: Links kippt nach unten.' },
  fingerLow: {
    en: 'Not far enough: the right side tips down.',
    nl: 'Niet ver genoeg: rechts kantelt naar beneden.',
    fr: 'Pas assez loin : la droite bascule.',
    de: 'Nicht weit genug: Rechts kippt nach unten.'
  }
};
